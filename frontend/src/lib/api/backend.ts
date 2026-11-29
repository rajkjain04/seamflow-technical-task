import "server-only";
import { z } from "zod";
import { ClassificationSchema, type ClassificationRecord, type CriterionKey } from "@/lib/api/schemas";

const LOCAL_BACKEND = "http://127.0.0.1:8000";

export function hasBackendBinding(): boolean {
  return Boolean(process.env.BACKEND_INTERNAL_URL);
}

export function backendUrl(path: string): URL {
  const base = process.env.BACKEND_INTERNAL_URL ?? LOCAL_BACKEND;
  return new URL(path, base);
}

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

export async function getHealth(): Promise<HealthResult> {
  const started = performance.now();
  try {
    const res = await fetch(backendUrl("/api/health"), {
      cache: "no-store",
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS),
    });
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

const READ_TIMEOUT_MS = 8_000;

export { ClassificationSchema };
export type { ClassificationRecord, CriterionKey };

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

export async function getClassification(id: string): Promise<RecordResult> {
  const url = backendUrl(`/api/classifications/${encodeURIComponent(id)}`);
  const res = await readJson("backend.getClassification", url, ClassificationSchema);
  if (res?.data) return { kind: "ok", record: res.data };
  if (res && (res.status === 404 || res.status === 400 || res.status === 422)) return { kind: "not_found" };
  return { kind: "unavailable" };
}

export const MAX_AUDIT_PAGE = 100_000;

export async function listClassifications(opts: { page?: number; pageSize?: number } = {}): Promise<PageResult> {
  const url = backendUrl("/api/classifications");
  url.searchParams.set("page", String(opts.page ?? 1));
  url.searchParams.set("page_size", String(opts.pageSize ?? 25));
  const res = await readJson("backend.listClassifications", url, PageSchema);
  return res?.data ? { kind: "ok", page: res.data } : { kind: "unavailable" };
}

export async function getStats(): Promise<StatsResult> {
  const res = await readJson("backend.getStats", backendUrl("/api/stats"), StatsSchema);
  return res?.data ? { kind: "ok", stats: res.data } : { kind: "unavailable" };
}
