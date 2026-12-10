import { config } from '../config.js';
import { ProviderError } from '../utils/errors.js';

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const MAX_ATTEMPTS = 4;
const REQUEST_TIMEOUT_MS = 150_000;
const BACKOFF_MS = 1500;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Thin, dependency-free client for the Google Gemini API.
 * Supports JSON-only responses and inline image parts (vision).
 * Retries transient 429/5xx errors with backoff and enforces a timeout.
 */
export class GeminiClient {
  constructor({ apiKey, model, temperature, maxOutputTokens } = config.ai.gemini) {
    if (!apiKey) {
      this.configured = false;
      return;
    }
    this.configured = true;
    this.apiKey = apiKey;
    this.model = model;
    this.temperature = temperature;
    this.maxOutputTokens = maxOutputTokens;
  }

  async request(body) {
    const url = `${API_BASE}/models/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

    let lastDetail = '';
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      let res;
      try {
        res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
      } catch (err) {
        if (err.name === 'AbortError') {
          throw new ProviderError('ai_error', `Gemini request timed out after ${REQUEST_TIMEOUT_MS / 1000}s.`);
        }
        throw new ProviderError('ai_error', `Gemini network error: ${err.message}`);
      } finally {
        clearTimeout(timer);
      }

      if (res.ok) {
        return res.json();
      }

      let detail = '';
      try {
        const j = await res.json();
        detail = j?.error?.message || j?.error?.status || '';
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

      throw new ProviderError('ai_error', `Gemini API error (${res.status}): ${detail}`);
    }

    throw new ProviderError('ai_error', `Gemini API error after ${MAX_ATTEMPTS} attempts: ${lastDetail}`);
  }

  /**
   * Generate a JSON object.
   * @param {{system?: string, prompt: string, images?: {mimeType:string, data:string}[]}} opts
   * @returns {Promise<{json: object, raw: string}>}
   */
  async generateJSON({ system, prompt, images = [] }) {
    if (!this.configured) {
      const err = new ProviderError('ai_not_configured', 'Gemini API key is not configured.');
      err.cause = { code: 'NOT_CONFIGURED' };
      throw err;
    }

    const parts = [];
    if (system) parts.push({ text: system });
    parts.push({ text: prompt });
    for (const img of images) {
      parts.push({ inline_data: { mime_type: img.mimeType, data: img.data } });
    }

    const body = {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: this.temperature,
        maxOutputTokens: this.maxOutputTokens,
        responseMimeType: 'application/json',
      },
    };

    const data = await this.request(body);

    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    const finishReason = data?.candidates?.[0]?.finishReason;

    if (finishReason === 'SAFETY') {
      const err = new ProviderError('ai_safety', 'Gemini blocked this request for safety.');
      err.cause = { code: 'SAFETY' };
      throw err;
    }
    if (!text.trim()) {
      const err = new ProviderError('ai_parse_error', 'Gemini returned an empty response.');
      err.cause = { code: 'EMPTY' };
      throw err;
    }

    let json;
    try {
      json = JSON.parse(text);
    } catch {
      const err = new ProviderError('ai_parse_error', 'Gemini returned non-JSON despite JSON mode.');
      err.cause = { code: 'INVALID_JSON' };
      throw err;
    }

    return { json, raw: text };
  }
}
