# Hot Dog / Not Hot Dog

**Live:** https://hot-dog-audit.vercel.app

## TL;DR

- Upload an image, get a definitive answer: **Hot Dog** or **Not Hot Dog**, with the reason.
- A vision model assesses four criteria; code derives the verdict. No third state.
- Every answer is stored and has a permanent link; an audit log lists them all.
- Next.js frontend and Python (FastAPI) backend, deployed together on Vercel.

Built for the Seamflow take-home (3 hours): a fully functional, deployed, enterprise-looking product with a production-ready mindset.

## Architecture

```mermaid
flowchart TB
    B["Browser<br/>downscales the image before upload"]

    subgraph V["Vercel: one project, two services"]
        F["Frontend<br/>Next.js 16"]
        A["Backend<br/>FastAPI, Python 3.12"]
        F -- "private service binding" --> A
    end

    B -- "pages" --> F
    B -- "/api/*" --> A

    A -- "criteria" --> M["Claude vision<br/>Opus 5.5, Sonnet 5.5 fallback"]
    A -- "records" --> P[("Neon Postgres")]
    A -- "images" --> S[("Vercel Blob<br/>private")]
```

**`POST /api/classify`:** rate limit → validate → re-encode → store image → model call → derive verdict → insert record → return permalink.

## Design decisions

| Decision | Why |
|---|---|
| Vision LLM, not a trained classifier | A closed label set has no good answer for a shoe or a drawing, and can't explain itself. |
| Model judges criteria; code decides | Four criteria: `real_food`, `sausage`, `split_bun`, `assembled`. All met → Hot Dog. The rule is versioned and testable without the model. |
| Confidence is a band | A model-reported percentage implies calibration it doesn't have. |
| Every answer is a stored record | Verdict, evidence, model, prompt and policy versions, image hash, latency. |
| Private image storage, keyed by SHA-256 | Repeat uploads are deduplicated; images are served only through the app. |
| Server re-encodes every upload | Type check, size cap, metadata stripped. The stored bytes are the bytes the model saw. |
| Timeouts and one fallback model | Errors are typed and never turned into a verdict. |
| Per-IP rate limit and daily budget | A public, login-free URL spends model credit. Counters live in Postgres. |
| No login | Zero friction for reviewers. Anyone with a result link can see it; the upload page says so. |
| Curated homepage | The landing page replays real results, but only for the six sample images, verified by file hash on the server. |

## What a real product needs next

- Auth, SSO, per-tenant isolation, API keys.
- Human review for low-confidence results.
- An eval set in CI gating prompt and model changes.
- Retention and deletion policy; monitoring and alerting.

## Layout

| Path | Stack |
|---|---|
| `frontend/` | Next.js 16, React 19, TypeScript, Tailwind 4 |
| `backend/` | Python 3.12, FastAPI, psycopg, Pillow, Anthropic SDK |
| `vercel.json` | `/api/*` → backend, everything else → frontend |

## Run locally

Copy `.env.example` to `.env.local` at the repo root, then in two terminals:

```bash
cd backend && uv sync && uv run uvicorn main:app --reload --port 8000
cd frontend && npm install && npm run dev   # http://localhost:3000, proxies /api/* to :8000
```

A push to `main` deploys production.

## Checks

```bash
cd backend && uv run ruff check . && uv run pytest -q
cd frontend && npm run typecheck && npm run lint && npm run build
```
