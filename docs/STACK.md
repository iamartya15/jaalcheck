
# Stack: what is used, why, and what is deliberately not used

## Live today (zero keys, zero cost)
- **Next.js 15 App Router + TypeScript** — pages, API route handlers, PWA shell.
- **Tailwind CSS v4** — tokens as CSS variables in `src/app/globals.css`.
- **Lucide** icons, **Zod** validation on every API input.
- **Shared heuristic engine** (`src/lib/engine/`) — same code in browser
  (offline PWA) and server, so offline and online verdicts cannot drift.
- **Keyless server enrichment** — RDAP domain age, DNS existence,
  SSRF-guarded redirect chain. Real network checks, honest failure reporting.
- **Python FastAPI scorer** (`services/scorer/`) — transparent feature scorer,
  optional; the app works fully without it.
- **Vitest + Playwright + pytest**, GitHub Actions CI, Docker Compose for local
  scorer/Postgres/Redis.

## Env-gated (code present, needs the user's keys/accounts)
| Capability | Env vars | Without it |
|---|---|---|
| Google Safe Browsing | `GOOGLE_SAFE_BROWSING_API_KEY` | Listed in checks_not_performed |
| VirusTotal | `VIRUSTOTAL_API_KEY` | Listed in checks_not_performed |
| URLScan.io | `URLSCAN_API_KEY` | Listed in checks_not_performed |
| Python scorer | `ML_SERVICE_URL`, `ML_SERVICE_TOKEN` | Listed in checks_not_performed |
| Database + accounts + report storage | `DATABASE_URL`, Supabase keys | Guest mode, local history, reports acknowledged but not stored (response says so) |
| Redis cache/rate limit | `UPSTASH_REDIS_REST_URL/TOKEN` | In-memory rate limiter |
| Turnstile, Sentry | respective keys | Forms rely on rate limiting; no error reporting |

## Deliberately not used (and why)
- **shadcn/ui, Radix, Framer Motion, Recharts, Zustand, next-intl** — the brief
  allows documenting choices. The component set needed here is small; hand-built
  accessible components + CSS motion + a typed i18n dictionary keep the bundle
  light for low-end Android phones, which is the primary audience. Adding them
  later is mechanical. See DECISIONS.md.
- **Bootstrap** — not needed anywhere, including admin (no admin UI until a
  database exists; a fake admin would be a lie).
- **Django/Spring/Laravel, MySQL/MongoDB** — one backend only: Next.js route
  handlers + the Python scorer. PostgreSQL schema is in `prisma/schema.prisma`.
- **Tesseract.js OCR** — heavy WASM download on low-end phones; the UI says
  honestly that screenshot OCR is coming instead of faking results.
- **DistilBERT/ONNX ML** — no training data, no GPU. Transparent scorer now,
  documented upgrade path later.
