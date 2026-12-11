# snapshare

Ephemeral file sharing with a self-destructing share link: optional password, expiry timer (5–60 min), one-time view, download blocking, and hidden file names.

## How it works (server-backed)

- `index.html`, `style.css`, `script.js` — the live tool (served by Vercel along with the API).
- Files are uploaded to **Vercel Blob**; transfer metadata lives in **Upstash Redis**.
- Share links look like `…/snapshare/#/s/<id>` and resolve on **any** device — a real, shareable URL.
- The frontend talks to the Vercel API endpoints:
  - `POST /api/blob-upload` — presigned Blob upload (multipart `file` field)
  - `POST /api/upload` — create transfer session
  - `GET /api/share/:id` — read transfer; `401` means password required
  - `POST /api/share/:id/verify` — unlock with password
  - `GET /api/share/:id/image/:imageId` — serve image/video (`?download=true` to force download)
  - `POST /api/share/:id/delete` — delete transfer
- History of created links is kept in `localStorage` (`snapshare_history`) for convenience only — no file data is stored locally.

## Deployment (Vercel)

Deploy this folder to Vercel. The `vercel.json` rewrite sends all non-API routes to `index.html`, so both the UI and the API are served from the same origin.

Required environment variables:

- `BLOB_READ_WRITE_TOKEN` — Vercel Blob token
- `UPSTASH_REDIS_REST_URL` — Upstash Redis REST URL
- `UPSTASH_REDIS_REST_TOKEN` — Upstash Redis REST token

## API base URL

The frontend assumes the API is on the same origin (the normal Vercel setup). If you proxy the API elsewhere, set `window.SNAPSHARE_API` to the base URL before `script.js` loads, e.g.:

```html
<script>window.SNAPSHARE_API = "https://your-app.vercel.app";</script>
```
