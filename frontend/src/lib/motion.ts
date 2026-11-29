import type { CSSProperties } from "react";

export function seq(i: number, delayMs = 0): CSSProperties {
  return { "--i": i, ...(delayMs ? { "--anim-delay": `${delayMs}ms` } : null) } as CSSProperties;
}

export const RESULT_STAGE = { header: 0, image: 150, card: 250, assessment: 400, record: 500 } as const;
