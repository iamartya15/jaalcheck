
# JaalCheck

India's calm, trustworthy way to check a link or message before you tap it.
Hinglish-first, explainable scores, guest mode, offline on-phone checks.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm test           # Vitest engine tests
npm run build && npm start
```

Optional Python scorer:
```bash
cd services/scorer && pip install -r requirements.txt
uvicorn main:app --port 8000
# then set ML_SERVICE_URL=http://localhost:8000 in .env.local
```
Or `docker compose up scorer postgres redis` for local services.

## What is live vs env-gated
Live with zero keys: link/message heuristics, RDAP domain age, DNS, redirect
chain, quiz, local history, shareable reports, WhatsApp card, PWA offline.
Env-gated (see `.env.example` and `docs/STACK.md`): Safe Browsing, VirusTotal,
URLScan, Python scorer, database/accounts/report storage, Redis, Turnstile,
Sentry. Nothing is faked: unrun checks appear in `checks_not_performed`.

## Docs
- `docs/STACK.md` — used / env-gated / deliberately not used
- `docs/DECISIONS.md` — opinionated calls and deviations
- `docs/METHODOLOGY.md` — how scores are made, and their limits
- `docs/PRIVACY.md`, `docs/DESIGN.md`
- `openapi.yaml` — API v1 spec, rendered in prose at `/api-docs`
- `prisma/schema.prisma` — data model, wired when `DATABASE_URL` exists

## Deploy (not done yet, needs owner approval)
Vercel for the Next.js app; scorer on Render/AWS if wanted; Neon/Supabase for
Postgres; Upstash for Redis. Set env vars from `.env.example`. The current
live site stays untouched until the owner approves a switch.
