import { config } from '../config.js';
import { GeminiClient } from './gemini.js';
import { OpenAICompatibleClient } from './openaiCompatible.js';

/** Provider registry: label, capability flags, env key, default model, console URL. */
export const PROVIDERS = {
  gemini: {
    label: 'Gemini (Google)',
    supportsVision: true,
    envKey: 'GEMINI_API_KEY',
    defaultModel: () => config.ai.gemini.model,
    baseUrl: null,
    consoleUrl: 'https://aistudio.google.com/apikey',
  },
  openai: {
    label: 'OpenAI',
    supportsVision: false,
    envKey: 'OPENAI_API_KEY',
    defaultModel: () => config.ai.openai.model,
    baseUrl: config.ai.openai.baseUrl,
    consoleUrl: 'https://platform.openai.com/api-keys',
  },
  openrouter: {
    label: 'OpenRouter',
    supportsVision: false,
    envKey: 'OPENROUTER_API_KEY',
    defaultModel: () => config.ai.openrouter.model,
    baseUrl: config.ai.openrouter.baseUrl,
    consoleUrl: 'https://openrouter.ai/keys',
  },
  groq: {
    label: 'Groq',
    supportsVision: false,
    envKey: 'GROQ_API_KEY',
    defaultModel: () => config.ai.groq.model,
    baseUrl: config.ai.groq.baseUrl,
    consoleUrl: 'https://console.groq.com/keys',
  },
  xai: {
    label: 'Grok (xAI)',
    supportsVision: false,
    envKey: 'XAI_API_KEY',
    defaultModel: () => config.ai.xai.model,
    baseUrl: config.ai.xai.baseUrl,
    consoleUrl: 'https://console.x.ai/',
  },
};

/**
 * Resolve effective provider settings, merging stored settings (from the UI)
 * over environment defaults. Returns a normalized resolved object.
 */
export function resolveProvider(settings = {}) {
  const requested = String(settings.provider || '');
  const provider = PROVIDERS[requested] ? requested
    : (PROVIDERS[config.ai.provider] ? config.ai.provider : 'gemini');
  const meta = PROVIDERS[provider];
  const envKey = process.env[meta.envKey] || '';
  const apiKey = (settings.apiKey || '').trim() || envKey;
  const model = (settings.model || '').trim() || meta.defaultModel();
  return {
    provider,
    apiKey,
    model,
    baseUrl: meta.baseUrl,
    supportsVision: meta.supportsVision,
    label: meta.label,
    consoleUrl: meta.consoleUrl,
  };
}

/** Create an AI client for a resolved provider configuration. */
export function createAIClient(resolved) {
  const temp = config.ai[resolved.provider]?.temperature ?? config.ai.gemini.temperature;
  const maxTokens = config.ai[resolved.provider]?.maxOutputTokens ?? config.ai.gemini.maxOutputTokens;

  if (resolved.provider === 'gemini') {
    return new GeminiClient({
      apiKey: resolved.apiKey,
      model: resolved.model,
      temperature: temp,
      maxOutputTokens: maxTokens,
    });
  }

  return new OpenAICompatibleClient({
    apiKey: resolved.apiKey,
    model: resolved.model,
    baseUrl: resolved.baseUrl,
    temperature: temp,
    maxTokens,
  });
}

export { GeminiClient, OpenAICompatibleClient };
