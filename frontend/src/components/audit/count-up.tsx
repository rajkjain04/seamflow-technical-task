"use client";

import { useLayoutEffect, useRef } from "react";

const DURATION_MS = 1100;
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;

let played = false;

type Props = {
  value: number;
  decimals?: number;
  suffix?: string;
  delayMs?: number;
};

function format(n: number, decimals: number, suffix: string): string {
  const text = decimals > 0 ? n.toFixed(decimals) : Math.round(n).toLocaleString("en-GB");
  return text + suffix;
}

export function CountUp({ value, decimals = 0, suffix = "", delayMs = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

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
