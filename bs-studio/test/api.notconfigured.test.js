import { describe, it, expect, beforeAll } from 'vitest';
import os from 'node:os';
import path from 'node:path';

// Ensure no API key is configured for this test file.
// (Set to empty string; dotenv won't override an existing env var.)
process.env.GEMINI_API_KEY = '';
process.env.STORE_FILE = path.join(os.tmpdir(), `sbs-nc-${Date.now()}.json`);

const { app } = await import('../server.js');
const request = (await import('supertest')).default;

describe('AI endpoint when no API key is set', () => {
  it('returns 503 with ai_not_configured', async () => {
    const res = await request(app)
      .post('/api/ai/generate')
      .send({ feature: 'seo', topic: 'कुछ भी' });
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('ai_not_configured');
  });

  it('health check still works', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
