import type { IncomingMessage, ServerResponse } from "node:http";
type VercelRequest = IncomingMessage & {
  body?: unknown;
  query: Record<string, string | string[] | undefined>;
};
type VercelResponse = ServerResponse & {
  status(code: number): VercelResponse;
  json(payload: unknown): void;
};
import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);
let activeDerivations = 0;
class PasswordServiceBusy extends Error {}

async function derive(password: string, salt: string, length: number) {
  if (activeDerivations >= 4) throw new PasswordServiceBusy();
  activeDerivations++;
  try {
    return await scrypt(password, salt, length) as Buffer;
  } finally {
    activeDerivations--;
  }
}

async function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = await derive(password, salt, 64);
  return { salt, digest: key.toString("hex") };
}

async function checkPassword(session: TransferSession, password: string) {
  if (session.passwordHash) {
    const { salt, digest } = session.passwordHash;
    const key = await derive(password, salt, 64);
    return crypto.timingSafeEqual(key, Buffer.from(digest, "hex"));
  }
  // Old transfers expire within one hour. Never write plaintext to new records.
  return !!session.password && session.password === password;
}

/**
 * Snapshare API — fully self-contained.
 *
 * Files are uploaded to Vercel Blob when a BLOB_READ_WRITE_TOKEN is present.
 * When it is not, the file bytes are embedded in the transfer record itself
 * (base64) so the tool keeps working with zero extra configuration.
 *
 * Transfer metadata lives in Upstash Redis when its REST URL/token are set,
 * otherwise in an in-memory map (per serverless instance).
 */

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const MAX_EXPIRY_MINUTES = 60;
const ALLOWED_EXPIRY_PRESETS = new Set(["5m", "10m", "30m", "1h", "custom"]);

// Only formats the two sharing clients can display. Keep MIME checks consistent
// on the raw upload and inline transfer paths.
const ALLOWED_UPLOAD_TYPES = new Set([
  "image/png", "image/jpeg", "image/jpg", "image/gif", "image/webp",
  "image/avif", "image/bmp", "image/tiff", "video/mp4", "video/webm",
  "video/quicktime", "video/ogg", "video/x-matroska"
]);

function matchesMedia(type: string, data: Buffer) {
  const header = data.subarray(0, 16).toString("latin1");
  switch (type) {
    case "image/png": return header.startsWith("\x89PNG\r\n\x1a\n");
    case "image/jpeg":
    case "image/jpg": return header.startsWith("\xff\xd8\xff");
    case "image/gif": return /^GIF8[79]a/.test(header);
    case "image/webp": return header.startsWith("RIFF") && header.slice(8, 12) === "WEBP";
    case "image/bmp": return header.startsWith("BM");
    case "image/tiff": return header.startsWith("II*\0") || header.startsWith("MM\0*");
    case "image/avif": return /^ftypavi[fs]/.test(header.slice(4));
    case "video/quicktime":
    case "video/mp4": return header.slice(4, 8) === "ftyp";
    case "video/ogg": return header.startsWith("OggS");
    case "video/webm":
    case "video/x-matroska": return header.startsWith("\x1a\x45\xdf\xa3");
    default: return false;
  }
}

interface StoredFile {
  id: string;
  name: string;
  type: string;
  size: number;
  /** Blob location stays on the server. */
  privateBlob?: boolean;
  blobKey?: string;
  url?: string;
  /** Base64 payload when Blob is not configured. */
  data?: string;
}

interface TransferSession {
  id: string;
  createdAt: number;
  expiresAt: number;
  files: StoredFile[];
  password?: string;
  passwordHash?: { salt: string; digest: string };
  generation?: string;
  oneTimeView: boolean;
  selfDestruct: boolean;
  hideFilename: boolean;
  allowDownload: boolean;
  viewCount: number;
  downloadCount: number;
}

interface ShareAccessGrant {
  transferId: string;
  generation?: string;
  owner?: boolean;
  expiresAt: number;
}

/* ------------------------------------------------------------------ */
/* Storage layer                                                       */
/* ------------------------------------------------------------------ */

const memoryTransfers = new Map<string, TransferSession>();
const memoryGrants = new Map<string, ShareAccessGrant>();

function redisConfig() {
  return {
    url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
  };
}

function hasRedis() {
  const { url, token } = redisConfig();
  return Boolean(url && token);
}

function hasBlob() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function redisCommand(command: unknown[]): Promise<any> {
  const { url, token } = redisConfig();
  if (!url || !token) throw new Error("Redis is not configured");
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const json: any = await res.json();
  if (json?.error) throw new Error("Storage request failed");
  return json?.result;
}

function transferKey(id: string) {
  return `snapshare:transfer:${id}`;
}

function grantKey(token: string) {
  return `snapshare:grant:${token}`;
}

async function getTransfer(id: string): Promise<TransferSession | null> {
  if (hasRedis()) {
    const raw = await redisCommand(["GET", transferKey(id)]);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as TransferSession;
    } catch {
      return null;
    }
  }
  const session = memoryTransfers.get(id);
  if (!session) return null;
  if (Date.now() >= session.expiresAt) {
    memoryTransfers.delete(id);
    return null;
  }
  return session;
}

async function saveTransfer(session: TransferSession) {
  const ttl = Math.max(1, Math.ceil((session.expiresAt - Date.now()) / 1000));
  if (hasRedis()) {
    return await redisCommand(["SET", transferKey(session.id), JSON.stringify(session), "EX", ttl, "NX"]) === "OK";
  }
  if (memoryTransfers.has(session.id)) return false;
  memoryTransfers.set(session.id, session);
  setTimeout(() => {
    if (memoryTransfers.get(session.id) === session) {
      deleteTransferRecord(session).catch(() => console.error("Expired transfer cleanup failed"));
    }
  }, ttl * 1000).unref();
  return true;
}

// A delayed cleanup must never delete a new transfer using the same slug.
async function deleteTransferRecord(session: TransferSession) {
  if (hasRedis()) {
    const script = "local v=redis.call('GET',KEYS[1]); if v and (cjson.decode(v).generation or '')==ARGV[1] then return redis.call('DEL',KEYS[1]) end; return 0";
    await redisCommand(["EVAL", script, 1, transferKey(session.id), session.generation || ""]);
  } else if (memoryTransfers.get(session.id) === session) {
    memoryTransfers.delete(session.id);
  }
  if (hasBlob()) {
    const { del } = await import("@vercel/blob");
    await Promise.all(
      session.files.filter((f) => f.url).map((f) => del(f.url as string).catch(() => console.error("Blob cleanup failed"))),
    );
  }
}

async function saveGrant(token: string, grant: ShareAccessGrant) {
  const ttl = Math.max(1, Math.ceil((grant.expiresAt - Date.now()) / 1000));
  if (hasRedis()) {
    await redisCommand(["SET", grantKey(token), JSON.stringify(grant), "EX", ttl]);
    return;
  }
  memoryGrants.set(token, grant);
  setTimeout(() => memoryGrants.delete(token), ttl * 1000).unref();
}

async function readGrant(token: string): Promise<ShareAccessGrant | null> {
  if (hasRedis()) {
    const raw = await redisCommand(["GET", grantKey(token)]);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as ShareAccessGrant;
    } catch {
      return null;
    }
  }
  const grant = memoryGrants.get(token);
  if (!grant) return null;
  if (Date.now() >= grant.expiresAt) {
    memoryGrants.delete(token);
    return null;
  }
  return grant;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function parseCookies(cookieHeader?: string) {
  if (!cookieHeader) return {} as Record<string, string>;
  return cookieHeader.split(";").reduce((cookies, pair) => {
    const separator = pair.indexOf("=");
    if (separator > -1) {
      const key = pair.slice(0, separator).trim();
      cookies[key] = pair.slice(separator + 1).trim();
    }
    return cookies;
  }, {} as Record<string, string>);
}

function noStore(res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
}

function grantCookieName(id: string) {
  return `snapshare_access_${id}`;
}

function setGrantCookie(res: VercelResponse, id: string, token: string, expiresAt: number) {
  res.setHeader(
    "Set-Cookie",
    `${grantCookieName(id)}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Strict; Expires=${new Date(expiresAt).toUTCString()}`,
  );
}

function clearGrantCookie(res: VercelResponse, id: string) {
  res.setHeader(
    "Set-Cookie",
    `${grantCookieName(id)}=; Path=/; HttpOnly; Secure; SameSite=Strict; Expires=Thu, 01 Jan 1970 00:00:00 GMT`,
  );
}

async function issueGrant(res: VercelResponse, session: TransferSession, owner = false) {
  const { id, expiresAt, generation } = session;
  const token = crypto.randomBytes(24).toString("hex");
  await saveGrant(token, { transferId: id, expiresAt, generation, owner });
  setGrantCookie(res, id, token, expiresAt);
}

async function sessionGrant(req: VercelRequest, session: TransferSession) {
  const token = parseCookies(req.headers.cookie)[grantCookieName(session.id)];
  if (!token || !/^[0-9a-f]{48}$/.test(token)) return null;
  const grant = await readGrant(token);
  return grant && grant.transferId === session.id && grant.generation === session.generation &&
    Date.now() < grant.expiresAt ? grant : null;
}

function expiryMinutes(expiry: unknown, customExpiryMinutes: unknown) {
  if (typeof expiry !== "string" || !ALLOWED_EXPIRY_PRESETS.has(expiry)) return null;
  if (expiry === "5m") return 5;
  if (expiry === "10m") return 10;
  if (expiry === "30m") return 30;
  if (expiry === "1h") return 60;
  const parsed = Number(customExpiryMinutes);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= MAX_EXPIRY_MINUTES ? parsed : null;
}

function getPath(req: VercelRequest) {
  const url = new URL(req.url || "/", `https://${req.headers.host || "localhost"}`);
  const path = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
  if (path[0] === "share" && path.length === 1 && url.searchParams.has("id")) {
    path.push(url.searchParams.get("id") || "");
    const action = url.searchParams.get("action");
    if (action === "verify" || action === "delete") path.push(action);
    if (action === "image") path.push("image", url.searchParams.get("fileId") || "");
  }
  return path;
}

class BodyTooLarge extends Error {}

// Bound simultaneous file buffers in each running instance.
const MAX_ACTIVE_UPLOADS = 8;
let activeUploads = 0;
let windowMinute = -1;
let uploadCount = 0;

async function admitUpload(res: VercelResponse) {
  // Optional deployment budget. Do not guess the provider's paid quota.
  const budget = Number(process.env.SNAPSHARE_UPLOADS_PER_MINUTE);
  if (!Number.isSafeInteger(budget) || budget <= 0) return true;
  const now = Date.now();
  const minute = Math.floor(now / 60000);
  let count: number;
  if (hasRedis()) {
    count = await redisCommand([
      "EVAL", "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],120) end; return n",
      1, "snapshare:uploads:" + minute
    ]);
    if (!Number.isSafeInteger(count)) throw new Error("Upload budget unavailable");
  } else {
    if (minute !== windowMinute) {
      windowMinute = minute;
      uploadCount = 0;
    }
    count = ++uploadCount;
  }
  if (count <= budget) return true;
  res.setHeader("Retry-After", String(60 - Math.floor(now / 1000) % 60));
  res.status(429).json({ error: "Upload limit reached. Try again next minute." });
  return false;
}

const attemptCounts = new Map<string, number>();

async function allowVerification(session: TransferSession, res: VercelResponse) {
  const minute = Math.floor(Date.now() / 60000);
  const key = "snapshare:verify:" + (session.generation || session.id) + ":" + minute;
  let count: number;
  if (hasRedis()) {
    count = await redisCommand(["EVAL",
      "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],120) end; return n",
      1, key]);
    if (!Number.isSafeInteger(count)) throw new Error("Counter unavailable");
  } else {
    count = (attemptCounts.get(key) || 0) + 1;
    attemptCounts.set(key, count);
    if (count === 1) setTimeout(() => attemptCounts.delete(key), 60000).unref();
  }
  if (count <= 10) return true;
  res.setHeader("Retry-After", String(60 - Math.floor(Date.now() / 1000) % 60));
  res.status(429).json({ error: "Too many checks. Please wait a minute." });
  return false;
}

// Bind Blob metadata to a one-use receipt. The browser never chooses a storage URL.
const pendingFiles = new Map<string, StoredFile>();

async function rememberFile(file: StoredFile) {
  const receipt = crypto.randomUUID();
  if (hasRedis()) {
    await redisCommand(["SET", "snapshare:pending:" + receipt, JSON.stringify(file), "EX", 900]);
  } else {
    pendingFiles.set(receipt, file);
    setTimeout(() => pendingFiles.delete(receipt), 900000).unref();
  }
  return receipt;
}

async function takeFile(receipt: string): Promise<StoredFile | undefined> {
  if (!/^[a-f0-9-]{36}$/.test(receipt)) return;
  if (hasRedis()) {
    const value = await redisCommand(["GETDEL", "snapshare:pending:" + receipt]);
    if (value) return JSON.parse(value);
    return;
  }
  const file = pendingFiles.get(receipt);
  pendingFiles.delete(receipt);
  return file;
}

async function readRawBody(req: VercelRequest, limit = MAX_UPLOAD_BYTES): Promise<Buffer> {
  if (Number(req.headers["content-length"]) > limit) throw new BodyTooLarge();
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += bytes.length;
    if (size > limit) throw new BodyTooLarge();
    chunks.push(bytes);
  }
  return Buffer.concat(chunks);
}

async function readJsonBody(req: VercelRequest): Promise<any> {
  // Allow an inline base64 file plus metadata, but bound the whole request.
  const limit = getPath(req)[0] === "upload" ? Math.ceil(MAX_UPLOAD_BYTES * 4 / 3) + 65536 : 65536;
  if (Number(req.headers["content-length"]) > limit) throw new BodyTooLarge();
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    if (Buffer.byteLength(JSON.stringify(req.body)) > limit) throw new BodyTooLarge();
    return Array.isArray(req.body) ? {} : req.body;
  }
  const raw = (await readRawBody(req, limit)).toString("utf8");
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

async function uploadFile(req: VercelRequest, res: VercelResponse) {
  const rawFilename = String(req.headers["x-filename"] || "asset");
  let filename = rawFilename;
  try {
    filename = decodeURIComponent(rawFilename);
  } catch {
    filename = rawFilename;
  }

  const contentType = String(req.headers["content-type"] || "application/octet-stream")
    .split(";")[0]
    .trim()
    .toLowerCase();

  const declaredSize = Number(req.headers["content-length"] || 0);
  if (declaredSize > MAX_UPLOAD_BYTES) {
    return res.status(413).json({ error: "File is too large (max 15 MB)" });
  }
  if (!ALLOWED_UPLOAD_TYPES.has(contentType)) {
    return res.status(415).json({ error: `Unsupported file type: ${contentType}` });
  }

  if (!(await admitUpload(res))) return;
  const buffer = await readRawBody(req);
  if (!buffer.length) return res.status(400).json({ error: "No file body received" });
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return res.status(413).json({ error: "File is too large (max 15 MB)" });
  }

  if (!matchesMedia(contentType, buffer)) {
    return res.status(415).json({ error: "Choose a supported image or video matching its file type." });
  }

  if (hasBlob()) {
    const mode = process.env.SNAPSHARE_BLOB_ACCESS || "private";
    if (mode !== "private" && mode !== "public") {
      return res.status(503).json({ error: "Storage configuration is unavailable." });
    }
    const { put } = await import("@vercel/blob");
    const pathname = "snapshare/" + crypto.randomUUID();
    const privateBlob = mode === "private";
    // Each public object has its own key, stored only with the expiring record.
    const key = privateBlob ? undefined : crypto.randomBytes(32);
    let bytes: Buffer = buffer;
    if (key) {
      const iv = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
      bytes = Buffer.concat([iv, cipher.update(buffer), cipher.final(), cipher.getAuthTag()]);
    }
    const blob = await put(pathname, bytes, {
      access: privateBlob ? "private" : "public",
      abortSignal: AbortSignal.timeout(60000),
      contentType: privateBlob ? contentType : "application/octet-stream",
      addRandomSuffix: false,
    });
    const receipt = await rememberFile({
      id: crypto.randomUUID(), url: blob.url, privateBlob, name: filename.slice(0, 255),
        blobKey: key?.toString("base64"),
      type: contentType, size: buffer.length
    });
    return res.status(200).json({ receipt, size: buffer.length });
  }

  // No Blob token configured — embed the bytes in the transfer record.
  return res.status(200).json({
    data: buffer.toString("base64"),
    name: filename,
    type: contentType,
    size: buffer.length,
  });
}

async function createTransfer(req: VercelRequest, res: VercelResponse) {
  const body = await readJsonBody(req);
  if (!body || typeof body !== "object") return res.status(400).json({ error: "Invalid settings" });
  const { files, expiry, customExpiryMinutes, password, oneTimeView, selfDestruct, hideFilename, allowDownload, customSlug } = body;

  if ([oneTimeView, selfDestruct, hideFilename, allowDownload].some(v => v !== undefined && typeof v !== "boolean")) {
    return res.status(400).json({ error: "Invalid transfer settings" });
  }
  if (!Array.isArray(files) || files.length === 0) {
    return res.status(400).json({ error: "No files provided" });
  }

  const minutes = expiryMinutes(expiry, customExpiryMinutes);
  if (!minutes) return res.status(400).json({ error: "Invalid expiry. Choose between 1 and 60 minutes." });

  if (files.length > 100) return res.status(400).json({ error: "Choose at most 100 files." });
  const stored: StoredFile[] = [];
  let total = 0;
  for (const file of files) {
    if (hasBlob()) {
      const upload = typeof file?.receipt === "string" ? await takeFile(file.receipt) : undefined;
      if (!upload) return res.status(400).json({ error: "Upload expired. Select the files again." });
      stored.push(upload);
    } else {
      if (!ALLOWED_UPLOAD_TYPES.has(file?.type) || typeof file.data !== "string" ||
          typeof file.name !== "string" || file.name.length > 255 || file.url != null) {
        return res.status(400).json({ error: "Invalid uploaded file" });
      }
      const data = Buffer.from(file.data, "base64");
      total += data.length;
      if (total > MAX_UPLOAD_BYTES) throw new BodyTooLarge();
      if (!matchesMedia(file.type, data) || data.toString("base64") !== file.data) {
        return res.status(415).json({ error: "Invalid media content" });
      }
      stored.push({ id: crypto.randomUUID(), name: file.name, type: file.type, size: data.length, data: file.data });
    }
  }

  if (password != null && (typeof password !== "string" || password.length > 256)) {
    return res.status(400).json({ error: "Password must be at most 256 characters." });
  }
  let id = crypto.randomBytes(16).toString("hex");
  if (typeof customSlug === "string") {
    if (!/^[A-Za-z0-9-]{3,32}$/.test(customSlug)) {
      return res.status(400).json({ error: "Invalid link name" });
    }
    id = customSlug;
  }

  if (await getTransfer(id)) return res.status(400).json({ error: "Slug already in use" });

  const expiresAt = Date.now() + minutes * 60 * 1000;
  const session: TransferSession = {
    id,
    createdAt: Date.now(),
    expiresAt,
    files: stored,
    generation: crypto.randomUUID(),
    passwordHash: password?.trim() ? await hashPassword(password.trim()) : undefined,
    oneTimeView: !!oneTimeView,
    selfDestruct: !!selfDestruct,
    hideFilename: !!hideFilename,
    allowDownload: allowDownload !== false,
    viewCount: 0,
    downloadCount: 0,
  };

  if (!(await saveTransfer(session))) return res.status(409).json({ error: "Slug already in use" });
  const savedSession = await getTransfer(id);
  if (!savedSession || savedSession.generation !== session.generation) {
    await deleteTransferRecord(session);
    return res.status(503).json({ error: "Storage could not confirm the transfer. Please try again." });
  }
  await issueGrant(res, session, true);
  return res.json({ id, expiresAt, filesCount: stored.length });
}

function publicFile(file: StoredFile, index: number, hideFilename: boolean) {
  const ext = file.type.split("/")[1] || "bin";
  return {
    id: file.id,
    name: hideFilename ? `Asset_${index + 1}.${ext}` : file.name,
    type: file.type,
    size: file.size,
  };
}

async function getShare(req: VercelRequest, res: VercelResponse, id: string) {
  noStore(res);
  const session = await getTransfer(id);
  if (!session) return res.status(404).json({ error: "Transfer not found" });
  if (Date.now() >= session.expiresAt) {
    await deleteTransferRecord(session);
    clearGrantCookie(res, id);
    return res.status(404).json({ error: "Transfer expired" });
  }

  const access = await sessionGrant(req, session);
  if ((session.passwordHash || session.password) && !access) {
    return res.status(401).json({ passwordRequired: true, expiresAt: session.expiresAt, id });
  }


  return res.json({
    id: session.id,
    expiresAt: session.expiresAt,
    password: !!(session.passwordHash || session.password),
    canDelete: access?.owner === true,
    oneTimeView: session.oneTimeView,
    selfDestruct: session.selfDestruct,
    hideFilename: session.hideFilename,
    allowDownload: session.allowDownload,
    files: session.files.map((file, index) => publicFile(file, index, session.hideFilename)),
  });
}

async function verifyShare(req: VercelRequest, res: VercelResponse, id: string) {
  noStore(res);
  const session = await getTransfer(id);
  if (!session) return res.status(404).json({ error: "Transfer not found" });
  if (Date.now() >= session.expiresAt) return res.status(404).json({ error: "Transfer expired" });

  const body = await readJsonBody(req);
  if (await sessionGrant(req, session)) return res.json({ success: true, expiresAt: session.expiresAt });
  if (!session.passwordHash && !session.password) return res.json({ success: true, expiresAt: session.expiresAt });
  if (!(await allowVerification(session, res))) return;
  if (typeof body?.password !== "string" || body.password.length > 256 || !(await checkPassword(session, body.password.trim()))) {
    clearGrantCookie(res, id);
    return res.status(401).json({ error: "Incorrect password" });
  }
  await issueGrant(res, session);
  return res.json({ success: true, expiresAt: session.expiresAt });
}

async function serveFile(req: VercelRequest, res: VercelResponse, id: string, fileId: string) {
  noStore(res);
  const session = await getTransfer(id);
  if (!session) return res.status(404).json({ error: "Transfer not found" });
  if (Date.now() >= session.expiresAt) {
    await deleteTransferRecord(session);
    return res.status(404).json({ error: "Transfer expired" });
  }
  if ((session.passwordHash || session.password) && !(await sessionGrant(req, session))) {
    return res.status(401).json({ error: "Password required" });
  }

  const file = session.files.find((item) => item.id === fileId);
  if (!file) return res.status(404).json({ error: "File not found" });

  const isDownload = req.query.download === "true";
  if (isDownload && !session.allowDownload) {
    return res.status(403).json({ error: "Download disabled for this transfer" });
  }

  if (!ALLOWED_UPLOAD_TYPES.has(file.type)) return res.status(415).json({ error: "Unsupported media" });
  let payload: Buffer;
  if (file.url && file.privateBlob) {
    const { get } = await import("@vercel/blob");
    const result = await get(file.url, {
      access: "private", useCache: false, abortSignal: AbortSignal.timeout(30000)
    });
    if (!result || result.statusCode !== 200) return res.status(404).json({ error: "File missing" });
    payload = Buffer.from(await new Response(result.stream).arrayBuffer());
  } else if (file.url) {
    const source = new URL(file.url);
    if (source.protocol !== "https:" || !source.hostname.endsWith(".public.blob.vercel-storage.com") ||
        !source.pathname.startsWith("/snapshare/")) return res.status(404).json({ error: "File missing" });
    const upstream = await fetch(file.url, { redirect: "error", signal: AbortSignal.timeout(30000) });
    if (!upstream.ok) return res.status(404).json({ error: "File missing" });
    payload = Buffer.from(await upstream.arrayBuffer());
    if (file.blobKey) {
      const decipher = crypto.createDecipheriv("aes-256-gcm", Buffer.from(file.blobKey, "base64"), payload.subarray(0, 12));
      decipher.setAuthTag(payload.subarray(-16));
      payload = Buffer.concat([decipher.update(payload.subarray(12, -16)), decipher.final()]);
    }
  } else if (file.data) {
    payload = Buffer.from(file.data, "base64");
  } else {
    return res.status(404).json({ error: "File missing" });
  }
  res.setHeader("Content-Type", file.type);
  res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
  if (isDownload) {
    const ext = file.type.split("/")[1] || "bin";
    const name = session.hideFilename ? `asset.${ext}` : file.name;
    res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(name)}"`);
  }

  const shorten = session.oneTimeView || (session.selfDestruct && isDownload);
  if (shorten && hasRedis()) {
    const script = "local v=redis.call('GET',KEYS[1]); if v and (cjson.decode(v).generation or '')==ARGV[1] and redis.call('PTTL',KEYS[1])>15000 then return redis.call('PEXPIRE',KEYS[1],15000) end; return 0";
    await redisCommand(["EVAL", script, 1, transferKey(session.id), session.generation || ""]);
  }
  if (shorten) {
    session.expiresAt = Math.min(session.expiresAt, Date.now() + 15000);
    setTimeout(() => {
      deleteTransferRecord(session).catch(() => console.error("Transfer cleanup failed"));
    }, 15000).unref();
  }
  res.end(payload);
}

async function removeTransfer(req: VercelRequest, res: VercelResponse, id: string) {
  const session = await getTransfer(id);
  if (!session) return res.status(404).json({ error: "Transfer not found" });
  const grant = await sessionGrant(req, session);
  if (!grant?.owner) return res.status(403).json({ error: "Only the creator can delete this transfer." });
  await deleteTransferRecord(session);
  clearGrantCookie(res, id);
  return res.json({ success: true });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  noStore(res);
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method === "POST" && ["cross-site", "same-site"].includes(String(req.headers["sec-fetch-site"]))) {
    return res.status(403).json({ error: "Use the same-origin share page." });
  }
  try {
    const path = getPath(req);
    if (req.method === "GET" && path[0] === "health") {
      res.setHeader("Cache-Control", "no-store");
      let database = "unconfigured";
      if (hasRedis()) {
        try {
          database = await redisCommand(["PING"]) === "PONG" ? "ready" : "unexpected-response";
        } catch (err) {
          const message = err instanceof Error ? err.message : "";
          database = /^Redis error (401|403)$/.test(message) ? "access-denied"
            : message === "Redis error 429" ? "rate-limited" : "unavailable";
        }
      }
      return res.status(database === "ready" ? 200 : 503).json({
        service: "snapshare", database, blobConfigured: hasBlob(),
        access: process.env.SNAPSHARE_BLOB_ACCESS || "private"
      });
    }

    if (req.method === "POST" && path[0] === "blob-upload") {
      if (activeUploads >= MAX_ACTIVE_UPLOADS) {
        res.setHeader("Retry-After", "5");
        return res.status(503).json({ error: "Uploads are busy. Retry in a few seconds." });
      }
      activeUploads++;
      try {
        return await uploadFile(req, res);
      } finally {
        activeUploads--;
      }
    }
    if (req.method === "POST" && path[0] === "upload") return await createTransfer(req, res);

    if (path[0] !== "share" || !path[1]) return res.status(404).json({ error: "Not found" });
    const id = path[1];
    if (!/^[A-Za-z0-9_-]{3,64}$/.test(id)) return res.status(404).json({ error: "Not found" });

    if (req.method === "POST" && path[2] === "verify") return await verifyShare(req, res, id);
    if (req.method === "POST" && path[2] === "delete") return await removeTransfer(req, res, id);
    if (req.method === "GET" && path[2] === "image" && path[3]) return await serveFile(req, res, id, path[3]);
    if (req.method === "GET" && path.length === 2) return await getShare(req, res, id);

    return res.status(404).json({ error: "Not found" });
  } catch (error) {
    if (error instanceof PasswordServiceBusy) {
      res.setHeader("Retry-After", "5");
      return res.status(503).json({ error: "Busy. Try again shortly." });
    }
    if (error instanceof BodyTooLarge) return res.status(413).json({ error: "Transfer too large. Try fewer or smaller files." });
    if (error instanceof Error && error.name === "TimeoutError") {
      return res.status(504).json({ error: "Storage timed out. Check the connection and try again." });
    }
    console.error("SnapShare request failed", error instanceof Error ? error.name : "unknown");
    return res.status(500).json({ error: "Storage is unavailable. Please try again later." });
  }
}
