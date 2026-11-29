import { z } from "zod";

/**
 * Shapes of the Hot Dog API's JSON, in one place for server and browser code.
 * `backend.ts` (server-only) and the browser clients both import from here, so
 * a record is described once.
 */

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

/**
 * `GET /api/showcase`: recent real records for the landing page demo. Items are
 * left unparsed here and validated one by one by the caller, so a single bad
 * record cannot hide the rest.
 */
export const ShowcaseSchema = z.object({ items: z.array(z.unknown()) });
