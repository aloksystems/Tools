import { promises as fs } from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';

const MAX_VIDEOS = 500;
const MAX_HISTORY = 100;

/**
 * JSON file store with an in-memory mirror.
 * - Reads load from disk once, then serve from memory.
 * - Writes always update memory; disk writes are best-effort and never
 *   throw (so read-only/serverless platforms like Vercel still work).
 */
export class JsonStore {
  constructor(file = config.store.file) {
    this.file = file;
    this._mem = { videos: [], history: [], settings: {} };
    this._loaded = false;
    this._writeLock = Promise.resolve();
  }

  async _ensureDir() {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
  }

  async _load() {
    if (this._loaded) return;
    this._loaded = true;
    try {
      const raw = await fs.readFile(this.file, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        this._mem.videos = Array.isArray(parsed.videos) ? parsed.videos.slice(0, MAX_VIDEOS) : [];
        this._mem.history = Array.isArray(parsed.history) ? parsed.history.slice(0, MAX_HISTORY) : [];
        this._mem.settings = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};
      }
    } catch (err) {
      if (err.code !== 'ENOENT') {
        // Corrupt file: back up, then continue with empty memory state.
        try { await fs.rename(this.file, `${this.file}.corrupt-${Date.now()}`); } catch { /* ignored */ }
      }
    }
  }

  async readAll() {
    await this._load();
    return {
      videos: [...this._mem.videos],
      history: [...this._mem.history],
      settings: { ...this._mem.settings },
    };
  }

  async writeAll(data) {
    await this._load();
    this._mem.videos = (data.videos || []).slice(0, MAX_VIDEOS);
    this._mem.history = (data.history || []).slice(0, MAX_HISTORY);
    this._mem.settings = data.settings && typeof data.settings === 'object' ? data.settings : {};
    // Best-effort disk persistence (skip silently in read-only environments).
    try {
      await this._ensureDir();
      const tmp = `${this.file}.tmp`;
      const run = async () => {
        await fs.writeFile(tmp, JSON.stringify(this._mem, null, 2), 'utf8');
        await fs.rename(tmp, this.file);
      };
      const prev = this._writeLock;
      let release;
      this._writeLock = new Promise((r) => { release = r; });
      await prev;
      try { await run(); } finally { release(); }
    } catch (err) {
      console.warn(`[store] disk write unavailable (serverless?), using in-memory only: ${err.message}`);
    }
  }

  async getVideos() { return (await this.readAll()).videos; }
  async getHistory() { return (await this.readAll()).history; }
  async getSettings() { return (await this.readAll()).settings; }

  async setVideos(videos) { const d = await this.readAll(); d.videos = videos; await this.writeAll(d); }
  async setHistory(history) { const d = await this.readAll(); d.history = history; await this.writeAll(d); }
  async setSettings(settings) { const d = await this.readAll(); d.settings = settings; await this.writeAll(d); }
}
