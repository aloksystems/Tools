import { describe, it, expect, afterAll, vi } from 'vitest';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';

// Configure a fake key + temp store BEFORE importing the app.
const storeFile = path.join(os.tmpdir(), `sbs-routes-${Date.now()}.json`);
process.env.GEMINI_API_KEY = 'test-key';
process.env.STORE_FILE = storeFile;

vi.mock('../src/ai/index.js', async (importActual) => {
  const actual = await importActual();
  return {
    ...actual,
    createAIClient: () => ({
      generateJSON: async ({ prompt }) => {
        if (prompt.includes('"ideas"')) {
          return { json: { ideas: [{ topic: 'गणित जादू', angle: 'बच्चों को पसंद आएगा' }] } };
        }
        if (prompt.includes('analytics screenshots')) {
          return { json: { summary: 'वीडियो ठीक चला।', numbers: [{ label: 'Views', value: '500' }], good: ['g'], problems: ['p'], actions: ['a1'], next: ['n1'], tip: 't' } };
        }
        return { json: { titles: ['टाइटल 1', 'टाइटल 2'], tags: ['tag1'], hashtags: ['#study'], description: 'यह वीडियो...' } };
      },
    }),
  };
});

const { app } = await import('../server.js');
const request = (await import('supertest')).default;

afterAll(async () => {
  try { await fs.promises.unlink(storeFile); } catch { /* ignore */ }
});

describe('POST /api/ai/generate', () => {
  it('returns SEO output for feature=seo', async () => {
    const res = await request(app)
      .post('/api/ai/generate')
      .send({ feature: 'seo', topic: 'बिहार का इतिहास' });
    expect(res.status).toBe(200);
    expect(res.body.data.titles).toHaveLength(2);
    expect(res.body.data.description).toBeTruthy();
  });

  it('returns ideas for feature=ideas', async () => {
    const res = await request(app)
      .post('/api/ai/generate')
      .send({ feature: 'ideas', topic: 'गणित' });
    expect(res.status).toBe(200);
    expect(res.body.data.ideas).toHaveLength(1);
  });

  it('returns analysis for feature=analysis', async () => {
    const res = await request(app)
      .post('/api/ai/generate')
      .send({ feature: 'analysis', topic: 'My video', day: 3 });
    expect(res.status).toBe(200);
    expect(res.body.data.summary).toBeTruthy();
    expect(Array.isArray(res.body.data.actions)).toBe(true);
  });

  it('rejects an unknown feature', async () => {
    const res = await request(app).post('/api/ai/generate').send({ feature: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('invalid_input');
  });

  it('rejects a missing topic for seo', async () => {
    const res = await request(app).post('/api/ai/generate').send({ feature: 'seo' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('missing_topic');
  });
});

describe('video store API', () => {
  it('PUT then GET round-trips videos', async () => {
    const put = await request(app).put('/api/videos').send({
      videos: [{ id: 'v1', title: 'परीक्षा की तैयारी', topic: 'Study', start: '2026-01-01' }],
    });
    expect(put.status).toBe(200);

    const get = await request(app).get('/api/videos');
    expect(get.status).toBe(200);
    expect(get.body.videos).toHaveLength(1);
    expect(get.body.videos[0].title).toBe('परीक्षा की तैयारी');
  });

  it('rejects an invalid videos payload', async () => {
    const res = await request(app).put('/api/videos').send({ videos: [{ id: 'x' }] });
    expect(res.status).toBe(400);
  });
});

describe('provider settings API', () => {
  it('GET returns default provider with env key', async () => {
    const res = await request(app).get('/api/settings');
    expect(res.status).toBe(200);
    expect(res.body.settings.provider).toBe('gemini');
    expect(res.body.settings.hasKey).toBe(true);
  });

  it('PUT saves provider settings and GET reflects them', async () => {
    const put = await request(app).put('/api/settings').send({
      provider: 'openai',
      apiKey: 'sk-123',
      model: 'gpt-4o-mini',
    });
    expect(put.status).toBe(200);

    const get = await request(app).get('/api/settings');
    expect(get.body.settings.provider).toBe('openai');
    expect(get.body.settings.model).toBe('gpt-4o-mini');
    expect(get.body.settings.hasKey).toBe(true);

    // restore for other tests
    await request(app).put('/api/settings').send({ provider: 'gemini', apiKey: '', model: '' });
  });

  it('rejects an invalid provider', async () => {
    const res = await request(app).put('/api/settings').send({ provider: 'ghost' });
    expect(res.status).toBe(400);
  });

  it('blocks screenshot analysis on a non-vision provider', async () => {
    await request(app).put('/api/settings').send({ provider: 'openai', apiKey: 'k', model: 'gpt-4o-mini' });
    const img = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const res = await request(app).post('/api/ai/generate').send({
      feature: 'analysis',
      topic: 'V',
      day: 2,
      images: [{ mimeType: 'image/png', data: img }],
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('provider_no_vision');
    // restore
    await request(app).put('/api/settings').send({ provider: 'gemini', apiKey: '', model: '' });
  });
});
