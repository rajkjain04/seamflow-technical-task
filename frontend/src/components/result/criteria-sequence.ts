import type { CSSProperties } from "react";
import type { CriterionKey } from "@/lib/api/backend";

/** The criteria in the order the standard lists them, which is the order they are assessed on screen. */
export const CRITERIA_ORDER: readonly CriterionKey[] = ["real_food", "sausage", "split_bun", "assembled"];

/** The heading and the empty table are in place before the first row. */
const FIRST_ROW_MS = 220;
const ROW_STEP_MS = 110;

/**
 * The assessment plays as one sequence, a criterion at a time, shared by the
 * table and the tally above it. Every time is in milliseconds after the stage
 * starts; the last movement ends at about 1.1 s.
 */
export const ASSESSED = {
  /** Row `i` starts to rise. */
  row: (i: number) => FIRST_ROW_MS + i * ROW_STEP_MS,
  /** Row `i` gets its outcome: the badge lands, and if the criterion is met the tally fills a box and counts it. */
  outcome: (i: number) => FIRST_ROW_MS + i * ROW_STEP_MS + 120,
  /** The evidence for row `i` follows its outcome. */
  evidence: (i: number) => FIRST_ROW_MS + i * ROW_STEP_MS + 200,
  /** The line along the top of the table runs from the first row until the last outcome has landed. */
  line: { at: FIRST_ROW_MS, ms: (CRITERIA_ORDER.length - 1) * ROW_STEP_MS + 450 },
} as const;

/**
 * Inline style for a `data-anim` element at a fixed point in the sequence.
 * Both values are always set: they are inherited, so a nested element left to
 * default would take its parent's.
 */
export function at(delayMs: number, durationMs = 500): CSSProperties {
  return { "--anim-delay": `${delayMs}ms`, "--anim-ms": `${durationMs}ms` } as CSSProperties;
}
