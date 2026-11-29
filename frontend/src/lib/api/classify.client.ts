import { z } from "zod";
import { isErrorCode, type ErrorCode, type Verdict } from "@/lib/copy";

export type ClassifySource = "upload" | "sample";

export type ClassifyOutcome =
  | { ok: true; id: string; verdict: Verdict; resultUrl: string }
  | { ok: false; kind: "api"; code: ErrorCode; retryable: boolean; retryAfterSeconds: number | null; status: number }
  | { ok: false; kind: "network" }
  | { ok: false; kind: "bad_response"; status: number }
  | { ok: false; kind: "aborted" };

const SuccessSchema = z.object({
  id: z.string().min(1),
  verdict: z.enum(["hot_dog", "not_hot_dog"]),
  result_url: z.string(),
});

const ErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string().optional(),
    retryable: z.boolean().optional(),
  }),
});

const RETRYABLE_BY_DEFAULT: ReadonlySet<ErrorCode> = new Set([
  "RATE_LIMITED",
  "MODEL_TIMEOUT",
  "MODEL_UNAVAILABLE",
  "STORAGE_FAILED",
  "DB_WRITE_FAILED",
  "INTERNAL",
]);

const RESULT_PATH = /^\/results\/[A-Za-z0-9_-]+$/;

export async function classifyImage(
  image: Blob,
  source: ClassifySource,
  signal: AbortSignal,
): Promise<ClassifyOutcome> {
  const form = new FormData();
  form.append("image", image, "image.jpg"); // the browser sets the multipart Content-Type and boundary
  form.append("source", source);

  let res: Response;
  try {
    res = await fetch("/api/classify", {
      method: "POST",
      body: form,
      signal,
      headers: { accept: "application/json" },
    });
  } catch {
    return signal.aborted ? { ok: false, kind: "aborted" } : { ok: false, kind: "network" };
  }

  let body: unknown;
  try {
    body = await res.json();
  } catch {
    if (signal.aborted) return { ok: false, kind: "aborted" };
    if (res.status === 413) return apiError("FILE_TOO_LARGE", false, res);
    return { ok: false, kind: "bad_response", status: res.status };
  }

  if (res.ok) {
    const parsed = SuccessSchema.safeParse(body);
    if (!parsed.success) return { ok: false, kind: "bad_response", status: res.status };
    const { id, verdict, result_url } = parsed.data;
    const resultUrl = RESULT_PATH.test(result_url) ? result_url : `/results/${encodeURIComponent(id)}`;
    return { ok: true, id, verdict, resultUrl };
  }

  const parsed = ErrorSchema.safeParse(body);
  if (!parsed.success) return { ok: false, kind: "bad_response", status: res.status };
  const code: ErrorCode = isErrorCode(parsed.data.error.code) ? parsed.data.error.code : "INTERNAL";
  return apiError(code, parsed.data.error.retryable ?? RETRYABLE_BY_DEFAULT.has(code), res);
}

function apiError(code: ErrorCode, retryable: boolean, res: Response): ClassifyOutcome {
  return {
    ok: false,
    kind: "api",
    code,
    retryable,
    retryAfterSeconds: parseRetryAfter(res.headers.get("retry-after")),
    status: res.status,
  };
}

export function parseRetryAfter(value: string | null): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  let seconds: number;
  if (/^\d+$/.test(trimmed)) {
    seconds = Number(trimmed);
  } else {
    const at = Date.parse(trimmed);
    if (Number.isNaN(at)) return null;
    seconds = Math.ceil((at - Date.now()) / 1000);
  }
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  return Math.min(seconds, 86_400);
}
