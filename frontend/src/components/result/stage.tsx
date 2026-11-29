"use client";

import { useLayoutEffect, useRef } from "react";
import type { ComponentProps, CSSProperties } from "react";

/** How much of a stage must be on screen before it plays. */
const AMOUNT = 0.15;

/**
 * A group of `data-anim` elements that waits for the reader (see globals.css).
 *
 * - The server render marks nothing, so the animations inside play from the
 *   first paint and the page is complete without JavaScript.
 * - A stage that is still below the fold when it mounts is "armed": its
 *   animations are held back, out of sight, and play as it scrolls in.
 * - A stage that is already on screen, or already scrolled past, is left alone.
 * - `delay` is the stage's slot in the page's opening sequence, in milliseconds.
 *   It is dropped once a stage has waited for the scroll.
 *
 * Whether anything moves at all is decided in CSS, which honours reduced motion.
 */
export function Stage({ delay = 0, style, children, ...props }: ComponentProps<"div"> & { delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  // A layout effect, so a stage is armed before the browser paints it.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.stage === "shown") return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) return;

    el.dataset.stage = "armed";
    // A ratio, not a root margin, so the last stage of a short page still qualifies.
    // Never ask for more than half a screen of a stage that is taller than the screen.
    const threshold = Math.min(AMOUNT, (window.innerHeight * 0.5) / Math.max(rect.height, 1));
    const show = () => {
      el.dataset.stage = "shown";
      observer.disconnect();
      el.removeEventListener("focusin", show);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        // The callback also runs once on observing, so test the ratio and not just the event.
        if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= threshold)) show();
      },
      { threshold },
    );
    observer.observe(el);
    // Keyboard focus can arrive before enough of the stage is on screen. Never leave the focused control invisible.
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
