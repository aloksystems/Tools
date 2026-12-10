import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { createAIClient, resolveProvider, PROVIDERS } from '../ai/index.js';
import { buildSeoPrompt, buildIdeasPrompt, buildAnalysisPrompt } from '../services/promptBuilder.js';
import { cleanGenerateBody, cleanVideosBody, cleanSettings } from '../services/validate.js';
import { JsonStore } from '../services/store.js';
import { toAppError, AppError, userMessage } from '../utils/errors.js';

const router = Router();
const store = new JsonStore();

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// AI calls are heavily rate-limited to protect the API key budget.
const aiLimiter = rateLimit({
  windowMs: config.limits.aiRateWindowMs,
  max: config.limits.aiRateMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({ error: { code: 'rate_limited', message: userMessage('rate_limited') } }),
});

function normalize(feature, json) {
  const arr = (v, n = 20) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, n) : []);
  if (feature === 'seo') {
    return {
      titles: arr(json.titles, 10),
      tags: arr(json.tags, 30),
      hashtags: arr(json.hashtags, 3),
      description: typeof json.description === 'string' ? json.description : '',
    };
  }
  if (feature === 'ideas') {
    const ideas = Array.isArray(json.ideas) ? json.ideas : [];
    return {
      ideas: ideas
        .filter((x) => x && typeof x.topic === 'string')
        .slice(0, 10)
        .map((x) => ({ topic: x.topic, angle: typeof x.angle === 'string' ? x.angle : '' })),
    };
  }
  // analysis
  return {
    summary: typeof json.summary === 'string' ? json.summary : '',
    numbers: Array.isArray(json.numbers) ? json.numbers : [],
    good: arr(json.good),
    problems: arr(json.problems),
    actions: arr(json.actions),
    next: arr(json.next),
    tip: typeof json.tip === 'string' ? json.tip : '',
  };
}

router.post(
  '/ai/generate',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const body = cleanGenerateBody(req.body);

    // Resolve effective provider (stored settings override environment).
    const stored = await store.getSettings();
    const resolved = resolveProvider(stored);
    if (!resolved.apiKey) {
      throw new AppError(503, 'ai_not_configured', userMessage('ai_not_configured'));
    }

    // Vision guard: screenshot analysis needs an image-capable provider.
    if (body.images.length && !resolved.supportsVision) {
      throw new AppError(
        400,
        'provider_no_vision',
        'इस provider में स्क्रीनशॉट analysis नहीं चलेगा। Gemini चुनो या बिना फोटो के चलाओ।',
      );
    }

    const client = createAIClient(resolved);

    let promptText;
    let system;
    if (body.feature === 'seo') {
      ({ system, prompt: promptText } = buildSeoPrompt(body));
    } else if (body.feature === 'ideas') {
      ({ system, prompt: promptText } = buildIdeasPrompt(body));
    } else {
      ({ system, prompt: promptText } = buildAnalysisPrompt({
        title: body.topic,
        topic: body.topic,
        day: body.day,
      }));
    }

    const { json } = await client.generateJSON({ system, prompt: promptText, images: body.images });
    res.json({ data: normalize(body.feature, json), provider: resolved.provider });
  }),
);

router.get('/settings', asyncHandler(async (req, res) => {
  const stored = await store.getSettings();
  const resolved = resolveProvider(stored);
  res.json({
    settings: {
      provider: resolved.provider,
      model: resolved.model,
      hasKey: Boolean(resolved.apiKey),
      label: resolved.label,
    },
  });
}));

router.put('/settings', asyncHandler(async (req, res) => {
  await store.setSettings(cleanSettings(req.body));
  res.json({ ok: true });
}));

router.get('/videos', asyncHandler(async (req, res) => {
  res.json({ videos: await store.getVideos() });
}));

router.put('/videos', asyncHandler(async (req, res) => {
  await store.setVideos(cleanVideosBody(req.body.videos));
  res.json({ ok: true });
}));

router.get('/history', asyncHandler(async (req, res) => {
  res.json({ history: await store.getHistory() });
}));

router.put('/history', asyncHandler(async (req, res) => {
  const history = Array.isArray(req.body.history) ? req.body.history : [];
  await store.setHistory(history.slice(0, 100));
  res.json({ ok: true });
}));

router.use((err, req, res, next) => {
  const e = toAppError(err);
  res.status(e.status).json({ error: { code: e.code, message: e.message } });
});

export { router as apiRouter };
