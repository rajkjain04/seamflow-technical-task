# Hot Dog / Not Hot Dog

Upload an image, get a definitive answer: **Hot Dog** or **Not Hot Dog**, with the reason behind it.

**Live:** https://hot-dog-audit.vercel.app

> **Status:** scaffolding. Frontend shell and `GET /api/health` are deployed. Classification is in progress.

## The task (Seamflow take-home, 3 hours)

**Core functionality**
- User uploads an image.
- App analyses the image using AI/vision.
- App responds definitively: "Hot Dog" or "Not Hot Dog".

**Requirements**
1. **Fully functional:** the core feature works reliably.
2. **Deployed and accessible:** live URL.
3. **Corporate/enterprise aesthetic.**
4. **Production-ready mindset:** consider what a real product needs.

**Deliverables:** live URL and source repository.

## Architecture

```
                  ┌──────────────┐
                  │   Browser    │  downscale to JPEG before upload
                  └──────┬───────┘
                         │ HTTPS
          ┌──────────────┴─── Vercel (one project) ───────────┐
          │   /*  ▼                         /api/*  ▼         │
          │ ┌──────────────┐  service   ┌─────────────────┐   │
          │ │  Frontend    │──binding──▶│    Backend      │   │
          │ │  Next.js 16  │            │    FastAPI      │   │
          │ └──────────────┘            └──┬─────┬─────┬──┘   │
          └────────────────────────────────┼─────┼─────┼──────┘
                                           ▼     ▼     ▼
                                    ┌────────┐ ┌────┐ ┌─────────┐
                                    │ Claude │ │Neon│ │ Vercel  │
                                    │ vision │ │ PG │ │  Blob   │
                                    └────────┘ └────┘ └─────────┘
                                     verdict   records  images
```

**Request path (`POST /api/classify`):** rate limit → validate → re-encode → store image → model call → derive verdict → insert record → return permalink.

## Design decisions

| Decision | Why |
|---|---|
| **Vision LLM, not a trained classifier** | A closed label set (Food-101, CLIP) has no reliable answer for a shoe or a drawing, and can't explain itself. |
| **Model judges criteria; code decides the verdict** | Model returns schema-constrained JSON for four criteria: `real_food`, `sausage`, `split_bun`, `assembled`. All four met → Hot Dog, otherwise Not Hot Dog. No third state. The rule is versioned policy, auditable and testable without the model. |
| **Confidence is a band (high/medium/low)** | A model-reported percentage implies calibration it doesn't have. |
| **Every answer is a stored record** | Verdict, criteria, evidence, model, prompt/policy versions, image SHA-256, latency. Any answer can be traced to the exact bytes and rule that produced it. |
| **Images in private Blob, keyed by SHA-256** | Deduplicates repeat uploads; Postgres stores the key, never a URL; images served through our own route. |
| **Server re-encodes every upload** | Magic-byte check, size cap, strip EXIF/GPS. The stored bytes are the bytes the model saw. |
| **Timeouts + one fallback model** | Opus 5.5 primary, Sonnet 5.5 fallback, hard timeouts. Errors are typed (`MODEL_TIMEOUT`, `RATE_LIMITED`, …), never turned into a verdict. |
| **Per-IP rate limit + global daily budget** | Public, login-free URL that spends model credit. Counters live in Postgres, no extra service. |
| **No login** | Reviewer path must be zero-friction. Images are stored privately, but anyone with a result link can see that result and its image; the upload page says so. |
| **One Vercel project, two services** | One deploy and one set of secrets; Python where the AI logic lives, Next.js for the UI. |

## Known limitations

- **Edge cases are policy, not fact.** Corn dogs, bratwurst, sausage without a bun, cartoon or toy hot dogs: the four criteria decide, and some people will disagree with a given call.
- **One model call per image.** Accuracy is measured on a small labelled set, not a benchmark.
- **No auth.** Rate limit and daily budget protect cost; nothing stops a determined user from viewing a result link they were given.

## Out of scope (what a real product needs next)

- Auth, SSO, per-tenant isolation; API keys.
- Human review queue for low-confidence results.
- Eval set in CI gating prompt/model changes.
- Retention/deletion policy, signed image URLs.
- Monitoring, alerting, moderation model.

## Layout

| Path | Stack |
|---|---|
| `frontend/` | Next.js 16 (App Router), React 19, TypeScript, Tailwind 4 |
| `backend/` | Python 3.12, FastAPI, psycopg, Anthropic SDK |
| `vercel.json` | Services and routing: `/api/*` → backend, everything else → frontend |

## Run locally

Copy `.env.example` to `.env.local` at the repo root.

In two terminals:

```bash
# terminal 1: API on :8000
cd backend && uv sync && uv run uvicorn main:app --reload --port 8000

# terminal 2: UI on http://localhost:3000 (proxies /api/* to :8000)
cd frontend && npm install && npm run dev
```

Push to `main` deploys production; other branches get previews.

## Tests

```bash
cd backend && uv run pytest
```