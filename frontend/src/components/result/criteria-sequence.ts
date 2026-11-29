import type { CSSProperties } from "react";
import type { CriterionKey } from "@/lib/api/backend";

export const CRITERIA_ORDER: readonly CriterionKey[] = ["real_food", "sausage", "split_bun", "assembled"];

const FIRST_ROW_MS = 220;
const ROW_STEP_MS = 110;

export const ASSESSED = {
  row: (i: number) => FIRST_ROW_MS + i * ROW_STEP_MS,
  outcome: (i: number) => FIRST_ROW_MS + i * ROW_STEP_MS + 120,
  evidence: (i: number) => FIRST_ROW_MS + i * ROW_STEP_MS + 200,
  line: { at: FIRST_ROW_MS, ms: (CRITERIA_ORDER.length - 1) * ROW_STEP_MS + 450 },
} as const;

export function at(delayMs: number, durationMs = 500): CSSProperties {
  return { "--anim-delay": `${delayMs}ms`, "--anim-ms": `${durationMs}ms` } as CSSProperties;
}
