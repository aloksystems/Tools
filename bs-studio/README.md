# SB Studio

A professional, self-hosted YouTube SEO toolkit for the **Smart Bihar Study**
education channel (essays and study help for kids in Hindi). It turns a raw
single-file HTML page into a proper web app with:

- A **Node.js backend** (Express) that keeps your AI API key private on the server.
- A **modernized UI** (three tools, responsive, dark-mode aware).
- **Local single-user storage** (JSON file), no accounts needed.
- **Unit + API tests**, input validation, rate limiting, and security headers.

---

## What the tool does

| Tool | URL | What it does |
| --- | --- | --- |
| **SEO** | `/seo` | Topic → AI-generated titles, tags, hashtags, and a ready description (optional photo upload). |
| **Ideas** | `/ideas` | AI video idea generator (theme or photos in, ideas out). |
| **Videos** | `/videos` | Track a video over a 28-day window; upload a YouTube Studio screenshot and get an honest analysis (numbers, what worked, problems, actions, next ideas). |
| **Settings** | `/settings` | Pick your AI provider (Gemini, OpenAI, OpenRouter, Groq, Grok/xAI) and set an API key. |

---

## 1. Prerequisites

- **Node.js 20+** (built/tested against Node 26).
- At least one **AI API key**. Recommended (free tier): **Google Gemini** at
  <https://aistudio.google.com/apikey>. Other supported providers: OpenAI,
  OpenRouter, Groq, Grok/xAI (set in the in-app Settings or `.env`).

## 2. Setup

```bash
npm install
copy .env.example .env     # Windows
# cp .env.example .env     # Linux/macOS
```

Then edit `.env` and paste your key(s):

```env
GEMINI_API_KEY=AIza...            # default provider
# OPENAI_API_KEY=sk-...           # optional alternatives
# OPENROUTER_API_KEY=sk-or-v1-...
# GROQ_API_KEY=gsk_...
# XAI_API_KEY=xai-...
```

You can also switch the provider from the **Settings** page in the app (the key
then is stored locally on the server instead of `.env`).

## 3. Run

```bash
npm start        # http://localhost:3000
npm run dev      # auto-restart on changes
```

Open <http://localhost:3000> in your browser. If the Gemini key is missing,
the app still loads but AI calls return a friendly 503 message.

## 4. Test & lint

```bash
npm test         # vitest (unit + API route tests)
npm run lint     # eslint (if configured)
```

`npm run test` covers prompt building, input validation, the JSON store, the
API routes (with a mocked AI provider), and the "no API key" fallback.

---

## Architecture

```
server.js                    # Express bootstrap (helmet, static, error handling)
src/
  config.js                  # env config + fail-fast validation
  ai/gemini.js               # Gemini client (JSON mode + vision), fetch-based
  ai/index.js                # provider factory (add more providers here)
  routes/api.js              # /api/ai/generate, /api/videos, /api/history
  services/promptBuilder.js  # per-feature prompts (unit tested)
  services/validate.js       # request validation (unit tested)
  services/store.js          # local JSON file store (atomic writes)
  utils/errors.js            # error types + Hindi user messages
public/                      # frontend (HTML/CSS/JS)
test/                        # vitest suites
```

## Security

- **API key stays on the server** — the browser never sees it; the frontend
  only talks to your backend.
- `helmet()` sets secure HTTP headers; `x-powered-by` is disabled.
- **Rate limiting** on AI calls (default 60/min) to protect your key budget.
- **Input validation** on every request (topic length, image count/type/size).
- **Image constraints** — only JPG/PNG/WEBP, max 4 images, max ~1.5 MB each.
- No secrets in code or in `public/`; `.env` is git-ignored.

## Notes / limits

- Storage is a local JSON file (single-user). For many users, swap `JsonStore`
  for a database (Postgres/SQLite) — the route interface stays the same.
- AI output is guided to be honest: the analysis prompt forbids inventing
  numbers that are not visible in the screenshot.
