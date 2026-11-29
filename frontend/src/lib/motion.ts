import type { CSSProperties } from "react";

/**
 * Inline style for a `data-anim` element (see globals.css): its place in a
 * stagger and, optionally, a delay in milliseconds before the stagger starts.
 *
 *   <li data-anim="rise" style={seq(2)}>        third in line
 *   <p data-anim="fade" style={seq(0, 300)}>    300 ms after its group starts
 */
export function seq(i: number, delayMs = 0): CSSProperties {
  return { "--i": i, ...(delayMs ? { "--anim-delay": `${delayMs}ms` } : null) } as CSSProperties;
}

/**
 * When each part of the results page starts, in milliseconds from the first
 * paint. The verdict leads and the rest follows down the page. A part that is
 * below the fold ignores its slot and plays when it is scrolled to.
 */
export const RESULT_STAGE = { header: 0, image: 150, card: 250, assessment: 400, record: 500 } as const;
