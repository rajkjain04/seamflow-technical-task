"use client";

import { useLayoutEffect, useRef } from "react";
import type { ComponentProps, CSSProperties } from "react";

const AMOUNT = 0.15;

export function Stage({ delay = 0, style, children, ...props }: ComponentProps<"div"> & { delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.stage === "shown") return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) return;

    el.dataset.stage = "armed";
    const threshold = Math.min(AMOUNT, (window.innerHeight * 0.5) / Math.max(rect.height, 1));
    const show = () => {
      el.dataset.stage = "shown";
      observer.disconnect();
      el.removeEventListener("focusin", show);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= threshold)) show();
      },
      { threshold },
    );
    observer.observe(el);
    el.addEventListener("focusin", show);

    return () => {
      observer.disconnect();
      el.removeEventListener("focusin", show);
    };
  }, []);

  return (
    <div ref={ref} style={delay ? ({ "--stage-delay": `${delay}ms`, ...style } as CSSProperties) : style} {...props}>
      {children}
    </div>
  );
}
