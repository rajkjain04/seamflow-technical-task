"use client";

import { useLayoutEffect, useRef } from "react";

const DURATION_MS = 1100;
/** Fast at first, settling gently on the final figure. */
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;

/** Played once per page load: moving between audit pages keeps the figures still. */
let played = false;

type Props = {
  value: number;
  /** Digits after the decimal point, e.g. 1 for "3.7". */
  decimals?: number;
  /** Text after the number, e.g. "%" or " s". */
  suffix?: string;
  /** Wait before counting, to start with the tile's own arrival. */
  delayMs?: number;
};

function format(n: number, decimals: number, suffix: string): string {
  const text = decimals > 0 ? n.toFixed(decimals) : Math.round(n).toLocaleString("en-GB");
  return text + suffix;
}

/**
 * A figure that counts up from zero to its value. React renders the final value,
 * so the page is right without JavaScript and for assistive technology; the
 * count only rewrites that same text node frame by frame (no re-renders), once
 * per page load, never with reduced motion, and always ends on the exact value.
 */
export function CountUp({ value, decimals = 0, suffix = "", delayMs = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  // A layout effect, so on a client-side render the first paint already shows zero.
  useLayoutEffect(() => {
    const node = ref.current?.firstChild;
    if (!node || played || value <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const final = format(value, decimals, suffix);
    node.nodeValue = format(0, decimals, suffix);

    let start = 0;
    let frame = requestAnimationFrame(function tick(now) {
      start ||= now + delayMs;
      const t = Math.min(Math.max((now - start) / DURATION_MS, 0), 1);
      node.nodeValue = t === 1 ? final : format(value * easeOutQuart(t), decimals, suffix);
      if (t < 1) frame = requestAnimationFrame(tick);
      else played = true;
    });
    return () => {
      cancelAnimationFrame(frame);
      node.nodeValue = final; // never leave a half-counted figure behind
    };
  }, [value, decimals, suffix, delayMs]);

  return <span ref={ref}>{format(value, decimals, suffix)}</span>;
}
