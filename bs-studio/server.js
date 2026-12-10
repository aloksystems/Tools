import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './src/config.js';
import { apiRouter } from './src/routes/api.js';
import { userMessage } from './src/utils/errors.js';

const app = express();

app.disable('x-powered-by');
app.use(helmet());

app.use(express.json({ limit: config.limits.maxBodyBytes }));

// Application-wide baseline rate limit for all API routes (protects disk writes).
const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: config.limits.aiRateMax * 4,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({ error: { code: 'rate_limited', message: userMessage('rate_limited') } }),
});

// Static frontend.
app.use(express.static(path.join(config.rootDir, 'public')));

// Clean URL for the privacy page.
app.get('/privacy', (req, res) => {
  res.sendFile(path.join(config.rootDir, 'public', 'privacy.html'));
});

// Health check.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', provider: config.ai.provider, time: new Date().toISOString() });
});

// API routes (baseline rate limit first).
app.use('/api', globalLimiter);
app.use('/api', apiRouter);

// 404 for unknown API routes.
app.use('/api', (req, res) => {
  res.status(404).json({ error: { code: 'not_found', message: 'सामग्री नहीं मिली।' } });
});

// Explicit per-tool routes serve the same app shell (index.html); the
// frontend activates the matching panel. Explicit routes guarantee these
// URLs always work regardless of middleware order.
const TOOL_SHELL = ['/seo', '/ideas', '/videos', '/settings'];
for (const p of TOOL_SHELL) {
  app.get(p, (req, res) => {
    res.sendFile(path.join(config.rootDir, 'public', 'index.html'));
  });
}

// SPA fallback for any other non-API navigation (deep links, etc.).
app.get('*', (req, res) => {
  res.sendFile(path.join(config.rootDir, 'public', 'index.html'));
});

// Central error handler.
app.use((err, req, res, next) => {
  let status = err.status || 500;
  let code = err.code || 'internal';
  let message = err.message || 'आंतरिक गड़बड़ी।';
  // Malformed JSON body (from express.json()).
  if (err.type === 'entity.parse.failed') {
    status = 400;
    code = 'invalid_input';
    message = userMessage('invalid_input');
  }
  if (status >= 500) console.error(err);
  res.status(status).json({ error: { code, message } });
});

function start() {
  const server = app.listen(config.port, () => {
    console.log(`Smart Bihar Study tool running at http://localhost:${config.port}`);
    if (!config.ai.gemini.apiKey) {
      console.warn('WARNING: GEMINI_API_KEY is not set. AI features will return 503 until you set it in .env');
    }
  });
  return server;
}

// Start only when run directly (not when imported by tests).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  start();
}

export { app, start };
