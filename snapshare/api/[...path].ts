import type { VercelRequest, VercelResponse } from "@vercel/node";
import crypto from "node:crypto";

/**
 * Snapshare API — fully self-contained.
 *
 * Files are uploaded to Vercel Blob when a BLOB_READ_WRITE_TOKEN is present.
 * When it is not, the file bytes are embedded in the transfer record itself
 * (base64) so the tool keeps working with zero extra configuration.
 *
 * Transfer metadata lives in Upstash Redis when UPSTASH_REDIS_REST_URL/TOKEN
 * are set, otherwise in an in-memory map (per serverless instance).
 */

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const MAX_EXPIRY_MINUTES = 60;
const ALLOWED_EXPIRY_PRESETS = new Set(["5m", "10m", "30m", "1h", "custom"]);

const ALLOWED_UPLOAD_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/webp",
  "image/avif",
  "image/svg+xml",
  "image/bmp",
  "image/tiff",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/ogg",
  "video/x-matroska",
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/zip",
  "application/json",
]);

interface StoredFile {
  id: string;
  name: string;
  type: string;
  size: number;
  /** Public blob URL when Vercel Blob is configured. */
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
  oneTimeView: boolean;
  selfDestruct: boolean;
  hideFilename: boolean;
  allowDownload: boolean;
  viewCount: number;
  downloadCount: number;
}

interface ShareAccessGrant {
  transferId: string;
  expiresAt: number;
}

/* ------------------------------------------------------------------ */
/* Storage layer                                                       */
/* ------------------------------------------------------------------ */

const memoryTransfers = new Map<string, TransferSession>();
const memoryGrants = new Map<string, ShareAccessGrant>();

function hasRedis() {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

function hasBlob() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function redisCommand(command: unknown[]): Promise<any> {
  const url = process.env.UPSTASH_REDIS_REST_URL as string;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN as string;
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
    await redisCommand(["SET", transferKey(session.id), JSON.stringify(session), "EX", ttl]);
    return;
  }
  memoryTransfers.set(session.id, session);
}

async function deleteTransferRecord(session: TransferSession) {
  if (hasRedis()) {
    await redisCommand(["DEL", transferKey(session.id)]);
  } else {
    memoryTransfers.delete(session.id);
  }
  if (hasBlob()) {
    const { del } = await import("@vercel/blob");
    await Promise.all(
      session.files.filter((f) => f.url).map((f) => del(f.url as string).catch(() => undefined)),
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
      cookies[key] = decodeURIComponent(pair.slice(separator + 1).trim());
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

async function issueGrant(res: VercelResponse, id: string, expiresAt: number) {
  const token = crypto.randomBytes(24).toString("hex");
  await saveGrant(token, { transferId: id, expiresAt });
  setGrantCookie(res, id, token, expiresAt);
}

async function hasGrant(req: VercelRequest, id: string) {
  const token = parseCookies(req.headers.cookie)[grantCookieName(id)];
  if (!token) return false;
  const grant = await readGrant(token);
  return !!grant && grant.transferId === id && Date.now() < grant.expiresAt;
}

function expiryMinutes(expiry: unknown, customExpiryMinutes: unknown) {
  if (typeof expiry !== "string" || !ALLOWED_EXPIRY_PRESETS.has(expiry)) return null;
  if (expiry === "5m") return 5;
  if (expiry === "10m") return 10;
  if (expiry === "30m") return 30;
  if (expiry === "1h") return 60;
  const parsed = Number.parseInt(String(customExpiryMinutes), 10);
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= MAX_EXPIRY_MINUTES ? parsed : null;
}

function getPath(req: VercelRequest) {
  return new URL(req.url || "/", `https://${req.headers.host || "localhost"}`)
    .pathname.replace(/^\/api\/?/, "")
    .split("/")
    .filter(Boolean);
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
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  // Allow an inline base64 file plus metadata, but bound the whole request.
  const limit = getPath(req)[0] === "upload" ? Math.ceil(MAX_UPLOAD_BYTES * 4 / 3) + 65536 : 65536;
  const raw = (await readRawBody(req, limit)).toString("utf8");
  if (!raw) return {};
  try {
    return JSON.parse(raw);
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

  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "asset";

  if (hasBlob()) {
    const { put } = await import("@vercel/blob");
    const pathname = `snapshare/${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeName}`;
    const blob = await put(pathname, buffer, {
      access: "public",
      contentType,
      addRandomSuffix: false,
    });
    return res.status(200).json({
      url: blob.url,
      name: filename,
      type: contentType,
      size: buffer.length,
    });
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
  const { files, expiry, customExpiryMinutes, password, oneTimeView, selfDestruct, hideFilename, allowDownload, customSlug } = body;

  if (!Array.isArray(files) || files.length === 0) {
    return res.status(400).json({ error: "No files provided" });
  }

  const minutes = expiryMinutes(expiry, customExpiryMinutes);
  if (!minutes) return res.status(400).json({ error: "Invalid expiry. Choose between 1 and 60 minutes." });

  const stored: StoredFile[] = files.map((file: any) => ({
    id: crypto.randomUUID(),
    name: String(file?.name || "asset"),
    type: String(file?.type || "application/octet-stream"),
    size: Number(file?.size || 0),
    url: typeof file?.url === "string" && file.url.startsWith("https://") ? file.url : undefined,
    data: typeof file?.data === "string" && file.data ? file.data : undefined,
  }));

  if (stored.some((file) => !file.url && !file.data)) {
    return res.status(400).json({ error: "Invalid uploaded file" });
  }

  let id = crypto.randomBytes(4).toString("hex");
  if (typeof customSlug === "string") {
    const slug = customSlug.replace(/[^a-zA-Z0-9-_]/g, "").trim();
    if (slug.length >= 3) id = slug;
  }

  if (await getTransfer(id)) return res.status(400).json({ error: "Slug already in use" });

  const expiresAt = Date.now() + minutes * 60 * 1000;
  const session: TransferSession = {
    id,
    createdAt: Date.now(),
    expiresAt,
    files: stored,
    password: typeof password === "string" && password.trim() ? password.trim() : undefined,
    oneTimeView: !!oneTimeView,
    selfDestruct: !!selfDestruct,
    hideFilename: !!hideFilename,
    allowDownload: allowDownload !== false,
    viewCount: 0,
    downloadCount: 0,
  };

  await saveTransfer(session);
  return res.json({ id, expiresAt, filesCount: stored.length });
}

function publicFile(file: StoredFile, index: number, hideFilename: boolean) {
  const ext = file.name.split(".").pop() || "bin";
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

  const access = await hasGrant(req, id);
  if (session.password && !access) {
    return res.status(401).json({ passwordRequired: true, expiresAt: session.expiresAt, id });
  }
  if (access) await issueGrant(res, id, session.expiresAt);

  session.viewCount += 1;
  await saveTransfer(session);

  return res.json({
    id: session.id,
    expiresAt: session.expiresAt,
    password: !!session.password,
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
  if (session.password && session.password !== String(body?.password || "")) {
    clearGrantCookie(res, id);
    return res.status(401).json({ error: "Incorrect password" });
  }
  await issueGrant(res, id, session.expiresAt);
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
  if (session.password && !(await hasGrant(req, id))) {
    return res.status(401).json({ error: "Password required" });
  }

  const file = session.files.find((item) => item.id === fileId);
  if (!file) return res.status(404).json({ error: "File not found" });

  const isDownload = req.query.download === "true";
  if (isDownload && !session.allowDownload) {
    return res.status(403).json({ error: "Download disabled for this transfer" });
  }

  res.setHeader("Content-Type", file.type);
  res.setHeader("Cache-Control", "private, max-age=60");
  if (isDownload) {
    const ext = file.name.split(".").pop() || "bin";
    const name = session.hideFilename ? `asset.${ext}` : file.name;
    res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(name)}"`);
    session.downloadCount += 1;
    await saveTransfer(session);
  }

  if (file.url) {
    const upstream = await fetch(file.url, { signal: AbortSignal.timeout(30000) });
    if (!upstream.ok) return res.status(404).json({ error: "File missing" });
    res.end(Buffer.from(await upstream.arrayBuffer()));
  } else if (file.data) {
    res.end(Buffer.from(file.data, "base64"));
  } else {
    return res.status(404).json({ error: "File missing" });
  }

  if (session.oneTimeView || (session.selfDestruct && isDownload)) {
    setTimeout(() => void deleteTransferRecord(session), 15000);
  }
}

async function removeTransfer(req: VercelRequest, res: VercelResponse, id: string) {
  const session = await getTransfer(id);
  if (!session) return res.status(404).json({ error: "Transfer not found" });
  const body = await readJsonBody(req);
  if (session.password && session.password !== String(body?.password || "")) {
    return res.status(401).json({ error: "Incorrect password" });
  }
  await deleteTransferRecord(session);
  clearGrantCookie(res, id);
  return res.json({ success: true });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const path = getPath(req);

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

    if (req.method === "POST" && path[2] === "verify") return await verifyShare(req, res, id);
    if (req.method === "POST" && path[2] === "delete") return await removeTransfer(req, res, id);
    if (req.method === "GET" && path[2] === "image" && path[3]) return await serveFile(req, res, id, path[3]);
    if (req.method === "GET" && path.length === 2) return await getShare(req, res, id);

    return res.status(404).json({ error: "Not found" });
  } catch (error) {
    if (error instanceof BodyTooLarge) return res.status(413).json({ error: "Transfer too large. Try fewer or smaller files." });
    if (error instanceof Error && error.name === "TimeoutError") {
      return res.status(504).json({ error: "Storage timed out. Check the connection and try again." });
    }
    console.error("SnapShare request failed", error instanceof Error ? error.name : "unknown");
    return res.status(500).json({ error: "Storage is unavailable. Please try again later." });
  }
}
