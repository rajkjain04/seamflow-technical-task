import "server-only";
import { z } from "zod";

/**
 * Server-side access to the Python backend (the Hot Dog API).
 *
 * On Vercel, `BACKEND_INTERNAL_URL` is a service binding: a private,
 * deployment-aware URL that exists at runtime only (never during the build).
 * Locally the backend runs on port 8000. The browser never uses this module;
 * it calls `/api/*` on its own origin.
 */
const LOCAL_BACKEND = "http://127.0.0.1:8000";

export function hasBackendBinding(): boolean {
  return Boolean(process.env.BACKEND_INTERNAL_URL);
}

export function backendUrl(path: string): URL {
  const base = process.env.BACKEND_INTERNAL_URL ?? LOCAL_BACKEND;
  return new URL(path, base);
}

/** `GET /api/health`. Extra keys in the response are ignored. */
export const HealthSchema = z.object({
  ok: z.boolean(),
  db: z.string(),
  commit: z.string().nullish(),
});
export type Health = z.infer<typeof HealthSchema>;

export type HealthResult =
  | { reachable: true; httpStatus: number; health: Health; latencyMs: number }
  | { reachable: false; reason: "timeout" | "network" | "bad_response" };

const HEALTH_TIMEOUT_MS = 5_000;

/** Never throws: an unreachable backend is a state the status page renders. */
export async function getHealth(): Promise<HealthResult> {
  const started = performance.now();
  try {
    const res = await fetch(backendUrl("/api/health"), {
      cache: "no-store",
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS),
    });
    // A failed database check answers 503 with the same body, so parse before judging the status.
    const parsed = HealthSchema.safeParse(await res.json());
    if (!parsed.success) {
      console.error(JSON.stringify({ at: "backend.getHealth", error: "bad_response", status: res.status }));
      return { reachable: false, reason: "bad_response" };
    }
    return {
      reachable: true,
      httpStatus: res.status,
      health: parsed.data,
      latencyMs: Math.round(performance.now() - started),
    };
  } catch (err) {
    const name = err instanceof Error ? err.name : "unknown";
    const reason = name === "TimeoutError" || name === "AbortError" ? "timeout" : name === "SyntaxError" ? "bad_response" : "network";
    console.error(JSON.stringify({ at: "backend.getHealth", error: reason, name }));
    return { reachable: false, reason };
  }
}
