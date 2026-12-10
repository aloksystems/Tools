import { ProviderError } from '../utils/errors.js';

const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const MAX_ATTEMPTS = 4;
const REQUEST_TIMEOUT_MS = 150_000;
const BACKOFF_MS = 1500;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Generic OpenAI-compatible Chat Completions client.
 * Serves both OpenAI and Inception (Mercury), which expose the same API shape.
 */
export class OpenAICompatibleClient {
  constructor({ apiKey, model, baseUrl, temperature, maxTokens }) {
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.temperature = temperature;
    this.maxTokens = maxTokens;
  }

  async request(body) {
    let lastDetail = '';
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      let res;
      try {
        res = await fetch(`${this.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
      } catch (err) {
        if (err.name === 'AbortError') {
          throw new ProviderError('ai_error', `Provider request timed out after ${REQUEST_TIMEOUT_MS / 1000}s.`);
        }
        throw new ProviderError('ai_error', `Provider network error: ${err.message}`);
      } finally {
        clearTimeout(timer);
      }

      if (res.ok) {
        return res.json();
      }

      let detail = '';
      try {
        const j = await res.json();
        detail = j?.error?.message || j?.error?.type || '';
      } catch {
        /* ignore unparseable body */
      }
      lastDetail = detail;

      if (res.status === 429) {
        const err = new ProviderError('rate_limited', 'AI rate limit hit.');
        err.retryable = true;
        throw err;
      }
      if (RETRYABLE.has(res.status) && attempt < MAX_ATTEMPTS) {
        await sleep(BACKOFF_MS * attempt);
        continue;
      }
      throw new ProviderError('ai_error', `Provider API error (${res.status}): ${detail}`);
    }
    throw new ProviderError('ai_error', `Provider API error after ${MAX_ATTEMPTS} attempts: ${lastDetail}`);
  }

  /**
   * Generate a JSON object (OpenAI JSON mode + inline images).
   */
  async generateJSON({ system, prompt, images = [] }) {
    if (!this.apiKey) {
      const err = new ProviderError('ai_not_configured', 'Provider API key is not configured.');
      err.cause = { code: 'NOT_CONFIGURED' };
      throw err;
    }

    const content = [{ type: 'text', text: prompt }];
    for (const img of images) {
      content.push({ type: 'image_url', image_url: { url: `data:${img.mimeType};base64,${img.data}` } });
    }
    const messages = [];
    if (system) messages.push({ role: 'system', content: system });
    messages.push({ role: 'user', content });

    const body = {
      model: this.model,
      messages,
      temperature: this.temperature,
      max_tokens: this.maxTokens,
      response_format: { type: 'json_object' },
    };

    const data = await this.request(body);
    const text = data?.choices?.[0]?.message?.content || '';

    if (!text.trim()) {
      const err = new ProviderError('ai_parse_error', 'Provider returned an empty response.');
      err.cause = { code: 'EMPTY' };
      throw err;
    }

    let json;
    try {
      json = JSON.parse(text);
    } catch {
      const err = new ProviderError('ai_parse_error', 'Provider returned non-JSON despite JSON mode.');
      err.cause = { code: 'INVALID_JSON' };
      throw err;
    }

    return { json, raw: text };
  }
}
