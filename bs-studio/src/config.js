import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Prefer the process working directory (project root) — robust on serverless
// platforms where import.meta.url may point into a different bundle.
const rootDir = path.resolve(process.cwd() || path.join(__dirname, '..'));

function required(name, value) {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

function int(value, fallback, { min, max } = {}) {
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n)) return fallback;
  if (min !== undefined && n < min) return fallback;
  if (max !== undefined && n > max) return fallback;
  return n;
}

export const config = {
  rootDir,
  port: int(process.env.PORT, 3000, { min: 1, max: 65535 }),
  // AI provider: "gemini" (default). Providers supported:
  // gemini | openai | openrouter | groq | xai (Grok)
  ai: {
    provider: process.env.AI_PROVIDER || 'gemini',
    gemini: {
      apiKey: process.env.GEMINI_API_KEY || '',
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
      temperature: Number.parseFloat(process.env.GEMINI_TEMPERATURE) || 0.6,
      maxOutputTokens: int(process.env.GEMINI_MAX_OUTPUT_TOKENS, 4096, { min: 64, max: 32768 }),
    },
    openai: {
      apiKey: process.env.OPENAI_API_KEY || '',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
      temperature: Number.parseFloat(process.env.OPENAI_TEMPERATURE) || 0.6,
      maxOutputTokens: int(process.env.OPENAI_MAX_OUTPUT_TOKENS, 4096, { min: 64, max: 32768 }),
    },
    openrouter: {
      apiKey: process.env.OPENROUTER_API_KEY || '',
      model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
      baseUrl: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
      temperature: Number.parseFloat(process.env.OPENROUTER_TEMPERATURE) || 0.6,
      maxOutputTokens: int(process.env.OPENROUTER_MAX_OUTPUT_TOKENS, 4096, { min: 64, max: 32768 }),
    },
    groq: {
      apiKey: process.env.GROQ_API_KEY || '',
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      baseUrl: process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1',
      temperature: Number.parseFloat(process.env.GROQ_TEMPERATURE) || 0.6,
      maxOutputTokens: int(process.env.GROQ_MAX_OUTPUT_TOKENS, 4096, { min: 64, max: 32768 }),
    },
    xai: {
      apiKey: process.env.XAI_API_KEY || '',
      model: process.env.XAI_MODEL || 'grok-3-mini',
      baseUrl: process.env.XAI_BASE_URL || 'https://api.x.ai/v1',
      temperature: Number.parseFloat(process.env.XAI_TEMPERATURE) || 0.6,
      maxOutputTokens: int(process.env.XAI_MAX_OUTPUT_TOKENS, 4096, { min: 64, max: 32768 }),
    },
  },
  // Local JSON file storage (single-user).
  store: {
    file: process.env.STORE_FILE || path.join(rootDir, 'data', 'sbs.json'),
  },
  // Security / limits.
  limits: {
    maxBodyBytes: int(process.env.MAX_BODY_BYTES, 6 * 1024 * 1024, { min: 1024 }),
    maxImages: int(process.env.MAX_IMAGES, 4, { min: 1, max: 8 }),
    maxImageBytesPer: int(process.env.MAX_IMAGE_BYTES, 1.5 * 1024 * 1024, { min: 1024 }),
    aiRateWindowMs: int(process.env.AI_RATE_WINDOW_MS, 60 * 1000, { min: 1000 }),
    aiRateMax: int(process.env.AI_RATE_MAX, 60, { min: 1 }),
  },
};

/** Validate that an AI provider is configured at startup (fail fast). */
export function ensureAiConfigured() {
  const { provider, gemini } = config.ai;
  if (provider === 'gemini' && !gemini.apiKey) {
    return false;
  }
  return true;
}
