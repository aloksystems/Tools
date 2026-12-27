# snapshare

Ephemeral file sharing with a self-destructing share link: optional password, expiry timer (5–60 min), one-time view, download blocking, and hidden file names.

## How it works (server-backed)

- `index.html`, `style.css`, `script.js` — the live tool (served by Vercel along with the API).
- Files are uploaded through `POST /api/blob-upload`. When `BLOB_READ_WRITE_TOKEN` is set they go to **Vercel Blob**; otherwise the bytes are embedded in the transfer record so the tool works with **zero configuration**.
- Transfer metadata lives in **Upstash Redis** when `KV_REST_API_URL` / `KV_REST_API_TOKEN` (Vercel integration names) or the legacy `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` are set, otherwise in an in-memory map (per serverless instance).
- Share links look like `…/SnapShare/#/s/<id>` and resolve on **any** device — a real, shareable URL.
- The frontend talks to the Vercel API endpoints:
  - `POST /api/blob-upload` — upload raw file bytes (`x-filename` header carries the name)
  - `POST /api/upload` — create transfer session
  - `GET /api/share?id=<id>` — read transfer; `401` means password required
  - `POST /api/share?id=<id>&action=verify` — unlock with password
  - `GET /api/share?id=<id>&action=image&fileId=<fileId>` — serve file (`&download=true` to force download)
  - `POST /api/share?id=<id>&action=delete` — delete transfer
- History of created links is kept in `localStorage` (`snapshare_history`) for convenience only — no file data is stored locally.

## Deployment (Vercel)

Deploy this folder to Vercel. The `vercel.json` rewrite sends all non-API routes to `index.html`, so both the UI and the API are served from the same origin.

Deployment settings

- `BLOB_READ_WRITE_TOKEN` — Vercel Blob token (recommended for large files)
- `KV_REST_API_URL` and `KV_REST_API_TOKEN` — Upstash Redis REST URL and write token from the Vercel integration (recommended for multi-instance persistence)

## API base URL

Serve the page and API on the same origin. Use a same-origin reverse proxy for a separate backend. Cross-site writes are rejected and access cookies require HTTPS.

## Transfer access

Deploy the API and clients together. The creator browser receives an HTTP-only cookie for early deletion. Password verification grants read access only. Links created before this update have no creator cookie and expire normally. Each protected link accepts up to ten verification requests per fixed minute across all readers. Redis shares counters across instances.

For a private Blob store set SNAPSHARE_BLOB_ACCESS=private and configure its token. New uploads default to private. Migrate the store before deploying or explicitly set SNAPSHARE_BLOB_ACCESS=public for legacy public storage. Invalid settings stop uploads. A public Blob URL remains readable by anyone who has that URL. Link expiry limits API access and cannot guarantee physical deletion. Configure storage retention for expired and abandoned uploads.

Blob uploads return single-use receipts valid for 15 minutes. Inline uploads return base64 media. Supported formats are raster photos and video with matching type signatures. The server checks signatures, not full file validity or malware. Use shared Redis with Blob for multi-instance deployments.
