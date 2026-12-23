import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Readable } from 'node:stream';
import handler from '../snapshare/api/[...path].ts';

// Isolate the handler from real provider credentials and storage.
for (const name of ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'BLOB_READ_WRITE_TOKEN', 'SNAPSHARE_UPLOADS_PER_MINUTE']) {
  delete process.env[name];
}

async function upload(chunks, headers = {}) {
  const req = Object.assign(Readable.from(chunks), {
    method: 'POST', url: '/api/blob-upload', headers: { 'content-type': 'image/png', ...headers }
  });
  const res = {
    headers: {},
    status(code) { this.code = code; return this; },
    setHeader(key, val) { this.headers[key] = val; },
    json(body) { this.body = body; }
  };
  await handler(req, res);
  return res;
}

test('upload handling with in-memory storage', async () => {
  const small = await upload([Buffer.from('fixture')]);
  assert.equal(small.code, 200);
  assert.equal(small.body.size, 7);
  assert.equal((await upload([])).code, 400);
  assert.equal((await upload([], { 'content-type': 'application/x-test-unsupported' })).code, 415);
  assert.equal((await upload([Buffer.alloc(15 * 1024 * 1024), Buffer.alloc(1)])).code, 413);
  process.env.SNAPSHARE_UPLOADS_PER_MINUTE = '1';
  assert.equal((await upload(['fixture'])).code, 200);
  const limited = await upload(['fixture']);
  assert.equal(limited.code, 429);
  assert.ok(Number(limited.headers['Retry-After']) > 0);
  delete process.env.SNAPSHARE_UPLOADS_PER_MINUTE;
});

test('admission control releases capacity after completion', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  async function* source() { await gate; yield Buffer.from('fixture'); }
  const pending = Array.from({length: 8}, () => upload(source()));
  try { assert.equal((await upload(['fixture'])).code, 503); }
  finally { release(); await Promise.all(pending); }
  assert.equal((await upload(['fixture'])).code, 200);
});

test('mailbox handles empty, offline, throttled and interrupted responses', async () => {
  const page = readFileSync(new URL('../tempmail/index.html', import.meta.url), 'utf8');
  const source = page.slice(page.indexOf('function mailFetch'), page.indexOf('const tempMail ='));
  let calls = 0;
  let reply = () => Response.json({ 'hydra:member': [] });
  const navigator = { onLine: true };
  const box = vm.runInNewContext(source + '\nnew tempmailReceiver()', {
    navigator, AbortSignal, fetch: async () => { calls++; return reply(); }
  });
  Object.assign(box, { email: 'fixture@example.invalid', service: 'MailJS', sessionData: { token: 'test' } });
  assert.equal((await box.checkInbox()).length, 0);
  navigator.onLine = false;
  await assert.rejects(box.checkInbox(), /Offline/);
  navigator.onLine = true;
  reply = () => new Response('', { status: 429, headers: { 'Retry-After': '60' } });
  await assert.rejects(box.checkInbox(), /rate limit/);
  assert.ok(box.retryAt - Date.now() > 58000);
  await assert.rejects(box.checkInbox(), /Retry/);
  assert.equal(calls, 2);
  box.retryAt = 0;
  reply = () => { throw new DOMException('timeout', 'TimeoutError'); };
  await assert.rejects(box.checkInbox(), /timed out/);
  box.retryAt = 0;
  box.service = 'Guerrilla Mail';
  box.sessionData = { sidToken: 'test' };
  reply = () => Response.json({ list: [{ mail_id: 1 }] });
  const [a, b] = await Promise.all([box.checkInbox(), box.checkInbox()]);
  assert.equal(a[0].id, '1');
  assert.equal(a, b);
  assert.equal(calls, 4);
  assert.equal(box.retryAt, 0);
});
