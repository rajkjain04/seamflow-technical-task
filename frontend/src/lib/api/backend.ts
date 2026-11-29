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

// ---------------------------------------------------------------------------
// Classification records: the results page, the audit log and the live counts.
// Every function below returns a discriminated result and never throws, so a
// page can render "not found" and "backend unavailable" as states.
// ---------------------------------------------------------------------------

const READ_TIMEOUT_MS = 8_000;

const Criterion = z.object({ met: z.boolean(), evidence: z.string() });

/** One record, in snake_case exactly as the API sends it. Extra keys are ignored. */
export const ClassificationSchema = z.object({
  id: z.string(),
  created_at: z.string(),
  verdict: z.enum(["hot_dog", "not_hot_dog"]),
  subject: z.string(),
  description: z.string(),
  explanation: z.string(),
  confidence: z.enum(["high", "medium", "low"]),
  content_safety: z.enum(["ok", "sensitive"]),
  criteria: z.object({ real_food: Criterion, sausage: Criterion, split_bun: Criterion, assembled: Criterion }),
  // Both are null when the record is marked sensitive: render the "Image withheld" box.
  image: z.object({ sha256: z.string(), url: z.string(), width: z.number(), height: z.number() }).nullable(),
  thumb_b64: z.string().nullable(),
  model: z.string(),
  prompt_version: z.string(),
  schema_version: z.string(),
  policy_version: z.string(),
  latency_ms: z.number(),
  source: z.string(),
});
export type ClassificationRecord = z.infer<typeof ClassificationSchema>;
export type CriterionKey = keyof ClassificationRecord["criteria"];

/** One numbered page of the audit log. `total_pages` is 0 when there are no records. */
const PageSchema = z.object({
  items: z.array(ClassificationSchema),
  page: z.number().int(),
  page_size: z.number().int(),
  total: z.number().int(),
  total_pages: z.number().int(),
});
export type ClassificationPage = z.infer<typeof PageSchema>;

const StatsSchema = z.object({
  total: z.number(),
  hot_dog: z.number(),
  not_hot_dog: z.number(),
  median_latency_ms: z.number().nullish(), // null until there is a record
});
export type Stats = z.infer<typeof StatsSchema>;

export type RecordResult =
  | { kind: "ok"; record: ClassificationRecord }
  | { kind: "not_found" }
  | { kind: "unavailable" };
export type PageResult = { kind: "ok"; page: ClassificationPage } | { kind: "unavailable" };
export type StatsResult = { kind: "ok"; stats: Stats } | { kind: "unavailable" };

/** GET a backend URL and validate the JSON. `null` covers a failed call, a non-2xx status and a bad shape. */
async function readJson<T>(at: string, url: URL, schema: z.ZodType<T>): Promise<{ status: number; data: T | null } | null> {
  try {
    const res = await fetch(url, {
      cache: "no-store",
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(READ_TIMEOUT_MS),
    });
    if (!res.ok) {
      if (res.status >= 500) console.error(JSON.stringify({ at, error: "bad_status", status: res.status }));
      return { status: res.status, data: null };
    }
    const parsed = schema.safeParse(await res.json());
    if (!parsed.success) {
      console.error(JSON.stringify({ at, error: "bad_response", status: res.status }));
      return { status: res.status, data: null };
    }
    return { status: res.status, data: parsed.data };
  } catch (err) {
    console.error(JSON.stringify({ at, error: "unreachable", name: err instanceof Error ? err.name : "unknown" }));
    return null;
  }
}

/** `GET /api/classifications/{id}`. An unknown id (404) and a malformed id (400) are both `not_found`. */
export async function getClassification(id: string): Promise<RecordResult> {
  const url = backendUrl(`/api/classifications/${encodeURIComponent(id)}`);
  const res = await readJson("backend.getClassification", url, ClassificationSchema);
  if (res?.data) return { kind: "ok", record: res.data };
  if (res && (res.status === 404 || res.status === 400 || res.status === 422)) return { kind: "not_found" };
  return { kind: "unavailable" };
}

/** The backend rejects a higher page number (400), so callers clamp to this first. */
export const MAX_AUDIT_PAGE = 100_000;

/** `GET /api/classifications`: one numbered page, newest first. A page past the last one has no items. */
export async function listClassifications(opts: { page?: number; pageSize?: number } = {}): Promise<PageResult> {
  const url = backendUrl("/api/classifications");
  url.searchParams.set("page", String(opts.page ?? 1));
  url.searchParams.set("page_size", String(opts.pageSize ?? 25));
  const res = await readJson("backend.listClassifications", url, PageSchema);
  return res?.data ? { kind: "ok", page: res.data } : { kind: "unavailable" };
}

/** `GET /api/stats`: totals for the audit log tiles and the landing page counts. */
export async function getStats(): Promise<StatsResult> {
  const res = await readJson("backend.getStats", backendUrl("/api/stats"), StatsSchema);
  return res?.data ? { kind: "ok", stats: res.data } : { kind: "unavailable" };
}
