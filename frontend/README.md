# HOTDOG frontend

The Next.js 16 web application: pages and design system only. It has no route
handlers, no database access and no model SDK. Everything under `/api/*` is
served by the Python backend (the Hot Dog API) in `../backend`.

## How it reaches the backend

- **Browser:** calls `/api/*` on its own origin. On Vercel the repository's
  `vercel.json` routes that path to the backend service. In local development
  `next.config.ts` proxies it to `http://127.0.0.1:8000`.
- **Server Components:** use `src/lib/api/backend.ts`, which reads
  `BACKEND_INTERNAL_URL` (a Vercel service binding, available at runtime only)
  and falls back to `http://127.0.0.1:8000`.

## Commands

```bash
npm run dev         # http://localhost:3000 (start the backend on port 8000 first)
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint
npm run build       # production build; needs no environment variables
```

## Layout

```
src/app/            routes: / (overview), /classify, /status, not-found, error
src/components/ui/  shadcn/ui components (Radix base)
src/components/site/    nav, footer, wordmark, demo banner
src/components/shared/  product atoms (verdict stamp)
src/lib/copy.ts     all product copy, British English
src/lib/features.ts which features are live; gates copy that describes them
src/lib/api/        server-only client for the backend
```

Read `AGENTS.md` before changing Next.js code: version 16 differs from earlier
versions, and its documentation ships in `node_modules/next/dist/docs/`.
