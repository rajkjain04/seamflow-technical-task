import { z } from "zod";

const Criterion = z.object({ met: z.boolean(), evidence: z.string() });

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

export const ShowcaseSchema = z.object({ items: z.array(z.unknown()) });
