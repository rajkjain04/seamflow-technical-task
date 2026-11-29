"use client";

import { useEffect, useRef } from "react";

/** How much of the heading must be on screen before it starts typing. */
const AMOUNT = 0.6;

/**
 * Holds a `TypedHeadline` below the fold until the reader gets there: the typing
 * is paused in CSS (`[data-type-on-view]` in globals.css) and this marks the
 * wrapper "go" the first time enough of it is on screen. A heading already in
 * view when the page loads starts straight away.
 */
export function TypeOnView({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= AMOUNT) {
          el.dataset.typing = "go";
          observer.disconnect();
        }
      },
      { threshold: [0, AMOUNT] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-type-on-view="">
      {children}
    </div>
  );
}
