import { describe, it, expect, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { JsonStore } from '../src/services/store.js';

const file = path.join(os.tmpdir(), `sbs-test-${Date.now()}.json`);

afterAll(async () => {
  try { await fs.promises.unlink(file); } catch { /* ignore */ }
  try { await fs.promises.unlink(`${file}.tmp`); } catch { /* ignore */ }
});

describe('JsonStore', () => {
  it('returns empty default data when the file is missing', async () => {
    const s = new JsonStore(path.join(os.tmpdir(), 'does-not-exist-' + Date.now() + '.json'));
    const data = await s.readAll();
    expect(data.videos).toEqual([]);
    expect(data.history).toEqual([]);
  });

  it('round-trips videos', async () => {
    const s = new JsonStore(file);
    await s.setVideos([{ id: '1', title: 'A' }]);
    const videos = await s.getVideos();
    expect(videos).toHaveLength(1);
    expect(videos[0].title).toBe('A');
  });

  it('preserves history across writes', async () => {
    const s = new JsonStore(file);
    await s.setHistory([{ id: 'h1' }]);
    await s.setVideos([{ id: '2', title: 'B' }]);
    const history = await s.getHistory();
    expect(history).toHaveLength(1);
  });

  it('round-trips settings', async () => {
    const s = new JsonStore(file);
    await s.setSettings({ provider: 'inception', apiKey: 'k', model: 'mercury-3' });
    const settings = await s.getSettings();
    expect(settings.provider).toBe('inception');
    expect(settings.model).toBe('mercury-3');
  });

  it('recovers from a corrupt file', async () => {
    const corrupt = path.join(os.tmpdir(), `sbs-corrupt-${Date.now()}.json`);
    await fs.promises.writeFile(corrupt, '{ not valid json');
    const s = new JsonStore(corrupt);
    const data = await s.readAll();
    expect(data.videos).toEqual([]);
    expect(data.history).toEqual([]);
    // Should have backed up the corrupt file.
    const backup = fs.readdirSync(os.tmpdir()).filter((f) => f.startsWith('sbs-corrupt-') && f.includes('.corrupt-'));
    expect(backup.length).toBeGreaterThan(0);
  });
});
