import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Readable } from 'node:stream';
import handler from '../SnapShare/api/[...path].ts';

// Isolate the handler from real provider credentials and storage.
for (const name of ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'BLOB_READ_WRITE_TOKEN', 'SNAPSHARE_UPLOADS_PER_MINUTE']) {
  delete process.env[name];
}

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');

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

test('ElseAI opens the same-origin SnapShare app without losing the share ID', () => {
  const page = readFileSync(new URL('../SnapShare/index.html', import.meta.url), 'utf8');
  const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];
  const destinations = [];
  for (const hostname of ['elseai.in', 'tools-lovat-beta.vercel.app', 'localhost']) {
    vm.runInNewContext(script, { location: {
      hostname, hash: '#/s/demo_123', replace: url => destinations.push(url)
    } });
  }
  assert.deepEqual(destinations, ['https://tools-lovat-beta.vercel.app/#/s/demo_123']);
});

test('upload handling with in-memory storage', async () => {
  const small = await upload([png]);
  assert.equal(small.code, 200);
  assert.equal(small.body.size, png.length);
  assert.equal((await upload([])).code, 400);
  assert.equal((await upload([], { 'content-type': 'application/x-test-unsupported' })).code, 415);
  assert.equal((await upload([Buffer.alloc(15 * 1024 * 1024), Buffer.alloc(1)])).code, 413);
  process.env.SNAPSHARE_UPLOADS_PER_MINUTE = '1';
  assert.equal((await upload([png])).code, 200);
  const limited = await upload([png]);
  assert.equal(limited.code, 429);
  assert.ok(Number(limited.headers['Retry-After']) > 0);
  delete process.env.SNAPSHARE_UPLOADS_PER_MINUTE;
});

test('upload rejects other origins and unknown storage modes before contacting Blob', async () => {
  for (const site of ['same-site', 'cross-site']) {
    assert.equal((await upload([png], { 'sec-fetch-site': site })).code, 403);
  }
  process.env.BLOB_READ_WRITE_TOKEN = 'synthetic';
  process.env.SNAPSHARE_BLOB_ACCESS = 'invalid';
  try {
    assert.equal((await upload([png])).code, 503);
  } finally {
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.SNAPSHARE_BLOB_ACCESS;
  }
});

test('parsed JSON bodies have the same size limit as streamed bodies', async () => {
  const req = Object.assign(Readable.from([]), {
    url: '/api/upload', method: 'POST', headers: {}, body: { padding: 'x'.repeat(21 * 1024 * 1024) }
  });
  const res = {
    status(code) { this.code = code; return this; },
    setHeader() {},
    json() {}
  };
  await handler(req, res);
  assert.equal(res.code, 413);
});

test('admission control releases capacity after completion', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  async function* source() { await gate; yield png; }
  const pending = Array.from({length: 8}, () => upload(source()));
  try { assert.equal((await upload([png])).code, 503); }
  finally { release(); await Promise.all(pending); }
  assert.equal((await upload([png])).code, 200);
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

async function shareRequest(path, body, cookie = '', extra = {}) {
  const req = Object.assign(Readable.from(body ? [JSON.stringify(body)] : []), {
    method: body ? 'POST' : 'GET', url: '/api/' + path, headers: { cookie, ...extra }, query: {}
  });
  const res = {
    headers: {}, code: 200,
    status(code) { this.code = code; return this; },
    setHeader(key, value) { this.headers[key] = value; },
    json(body) { this.body = body; },
    end(bytes) { this.bytes = bytes; }
  };
  await handler(req, res);
  return res;
}

const settings = {
  expiry: '5m', hideFilename: true,
  files: [{ name: 'photo.png', type: 'image/png', data: png.toString('base64') }]
};

function cookieFrom(res) {
  const cookie = res.headers['Set-Cookie'];
  assert.match(cookie, /HttpOnly; Secure; SameSite=Strict/);
  return cookie.split(';')[0];
}

test('creator and reader grants have distinct lifetimes and permissions', async () => {
  const body = { ...settings, customSlug: 'demo-session', password: 'local-test-only' };
  const created = await shareRequest('upload', body);
  assert.equal(created.code, 200);
  const owner = cookieFrom(created);
  const route = 'share/' + created.body.id;
  const view = await shareRequest(route, null, owner);
  assert.equal(view.body.canDelete, true);
  assert.equal(view.body.password, true);
  assert.equal(view.body.files[0].name, 'Asset_1.png');
  assert.equal((await shareRequest(route)).code, 401);
  const reader = cookieFrom(await shareRequest(route + '/verify', { password: body.password }));
  assert.equal((await shareRequest(route, null, reader)).body.canDelete, false);
  const file = await shareRequest(route + '/image/' + view.body.files[0].id, null, reader);
  assert.deepEqual(file.bytes, png);
  assert.match(file.headers['Cache-Control'], /no-store/);
  assert.equal(file.headers['X-Content-Type-Options'], 'nosniff');
  assert.equal((await shareRequest(route + '/delete', {}, reader)).code, 403);
  assert.equal((await shareRequest(route + '/delete', {}, owner)).code, 200);
  assert.equal((await shareRequest(route)).code, 404);
  assert.equal((await shareRequest('upload', body)).code, 200);
  assert.equal((await shareRequest(route, null, reader)).code, 401);
  assert.equal((await shareRequest(route + '/delete', {}, owner)).code, 403);
});

test('unsigned visitors can read public links but only the creator can delete', async () => {
  const created = await shareRequest('upload', settings);
  const route = 'share/' + created.body.id;
  assert.equal((await shareRequest(route)).body.canDelete, false);
  assert.equal((await shareRequest(route + '/delete', {})).code, 403);
  assert.equal((await shareRequest(route + '/delete', {}, cookieFrom(created))).code, 200);
});

test('media and form validation reject mismatches', async () => {
  assert.equal((await upload([png], { 'content-type': 'image/jpeg' })).code, 415);
  assert.equal((await shareRequest('upload', { ...settings, allowDownload: 'false' })).code, 400);
  assert.equal((await shareRequest('upload', settings, '', { 'sec-fetch-site': 'cross-site' })).code, 403);
});

test('Redis storage keeps a salted digest and a per-transfer verification budget', async t => {
  const rows = new Map();
  process.env.UPSTASH_REDIS_REST_URL = 'https://storage.invalid';
  process.env.UPSTASH_REDIS_REST_TOKEN = 'fixture';
  t.after(() => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  });
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const [op, key, value] = JSON.parse(options.body);
    if (op === 'SET') { rows.set(key, value); return Response.json({result: 'OK'}); }
    if (op === 'GET') return Response.json({result: rows.get(key) ?? null});
    if (op === 'EVAL') return Response.json({result: 11});
    throw Error('Unknown storage operation');
  });
  const created = await shareRequest('upload', { ...settings, password: 'local-fixture-password' });
  const record = JSON.parse(rows.get('snapshare:transfer:' + created.body.id));
  assert.equal(record.password, undefined);
  assert.equal(record.passwordHash.salt.length, 32);
  assert.equal(record.passwordHash.digest.length, 128);
  const busy = await shareRequest('share/' + created.body.id + '/verify', { password: 'local-fixture-password' });
  assert.equal(busy.code, 429);
  assert.ok(+busy.headers['Retry-After'] > 0);
});
