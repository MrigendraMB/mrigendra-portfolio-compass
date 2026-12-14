# Mrigendra Man Baidhya — Personal Portfolio & AI Representative

Built with React 19, TypeScript, Vite 8, TanStack Start, Nitro, Tailwind CSS 4, and Recharts.

## Features

- **Accurate Portfolio Pages** (`/`, `/projects`, `/about`, `/contact`): Covers education (BCS at IIMS, Taylor's University), honest technical & hardware skills, group vs. solo project contributions, and career availability (internships, full-time, remote).
- **Tableau & Data Visualizations**: Dedicated Tableau Public showcase linking to verified published workbooks plus Recharts charts grounded in verified portfolio metrics and academic milestones.
- **Server-Side Gemini AI Assistant** (`/api/chat`):
  - Private verified profile context (`src/data/profile.json`) guarded by `@tanstack/react-start/server-only`.
  - Streaming SSE replies via Google Gemini REST API (`gemini-2.5-flash` by default).
  - Multi-turn session memory in Upstash Redis with rolling conversation summaries (preserving recruiter company/role context across turns) and 30-minute inactivity expiry.
  - HMAC-signed `HttpOnly` session ownership cookies preventing cross-visitor session access.
  - Atomic Redis rate limiting (`1 req/sec` per IP with progressive burst cooldowns + configurable daily limits, defaulting to `200` global requests/day and `150` per IP/session/day; note that rolling conversation summarization issues an additional Gemini call whenever older turns are compacted, so adjust `CHAT_DAILY_GLOBAL_LIMIT` based on your Gemini API quota), Cloudflare Turnstile bot verification, Zod request validation, explicit same-origin CSRF checks, and prompt-injection safeguards.

- **Contact Form via Formspree**:
  - Direct AJAX submission to Formspree with client validation, `_gotcha` honeypot spam protection, and clear loading, success, and error states.

## Local Development

1. Install dependencies:
   ```sh
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your keys:
   - `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/) (free tier, no card required).
   - `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from [Upstash Console](https://console.upstash.com/) (free tier, no card required). Without these locally, dev mode uses an in-memory store; production strictly requires Upstash Redis.
   - `VITE_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` from [Cloudflare Turnstile](https://dash.cloudflare.com/) (free tier, no card required).
   - `SESSION_SECRET`: a random 32+ character string (`openssl rand -hex 32`).
3. Start the dev server:
   ```sh
   npm run dev
   ```

## Deployment (Vercel)

1. Import this repository in [Vercel](https://vercel.com/).
2. Vercel auto-detects `vercel.json` (`"framework": "tanstack-start"`) and sets `VERCEL=1`, which switches Nitro in `vite.config.ts` to the `vercel` preset while keeping Lovable sandbox compatibility intact.
3. Add all environment variables from `.env.example` in **Project Settings → Environment Variables** (`GEMINI_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `SESSION_SECRET`, `VITE_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`).
4. Never prefix private secrets (`GEMINI_API_KEY`, `UPSTASH_REDIS_REST_TOKEN`, `TURNSTILE_SECRET_KEY`, `SESSION_SECRET`) with `VITE_`.
