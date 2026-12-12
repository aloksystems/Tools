# snapshare

Ephemeral file sharing with a self-destructing share link: optional password, expiry timer (5–60 min), one-time view, download blocking, and hidden file names.

## How it works (server-backed)

- `index.html`, `style.css`, `script.js` — the live tool (served by Vercel along with the API).
- Files are uploaded through `POST /api/blob-upload`. When `BLOB_READ_WRITE_TOKEN` is set they go to **Vercel Blob**; otherwise the bytes are embedded in the transfer record so the tool works with **zero configuration**.
- Transfer metadata lives in **Upstash Redis** when `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` are set, otherwise in an in-memory map (per serverless instance).
- Share links look like `…/snapshare/#/s/<id>` and resolve on **any** device — a real, shareable URL.
- The frontend talks to the Vercel API endpoints:
  - `POST /api/blob-upload` — upload raw file bytes (`x-filename` header carries the name)
  - `POST /api/upload` — create transfer session
  - `GET /api/share/:id` — read transfer; `401` means password required
  - `POST /api/share/:id/verify` — unlock with password
  - `GET /api/share/:id/image/:fileId` — serve file (`?download=true` to force download)
  - `POST /api/share/:id/delete` — delete transfer
- History of created links is kept in `localStorage` (`snapshare_history`) for convenience only — no file data is stored locally.

## Deployment (Vercel)

Deploy this folder to Vercel. The `vercel.json` rewrite sends all non-API routes to `index.html`, so both the UI and the API are served from the same origin.

Optional environment variables (the tool works without them):

- `BLOB_READ_WRITE_TOKEN` — Vercel Blob token (recommended for large files)
- `UPSTASH_REDIS_REST_URL` — Upstash Redis REST URL (recommended for multi-instance persistence)
- `UPSTASH_REDIS_REST_TOKEN` — Upstash Redis REST token

## API base URL

The frontend assumes the API is on the same origin (the normal Vercel setup). If you proxy the API elsewhere, set `window.SNAPSHARE_API` to the base URL before `script.js` loads, e.g.:

```html
<script>window.SNAPSHARE_API = "https://your-app.vercel.app";</script>
```
