"use client";

import { useEffect } from "react";

/** How much of a block must be on screen before it is revealed. */
const AMOUNT = 0.15;

/**
 * Drives the landing page's scroll reveal: one observer for every `[data-reveal]`
 * block on the page. Renders nothing.
 *
 * - The server render hides nothing, so the page is complete without JavaScript.
 * - A block is hidden only if it is still below the fold when first observed;
 *   anything already on screen, or already scrolled past, is left alone.
 * - Whether anything moves is decided in CSS, which honours reduced motion.
 */
export function RevealOnScroll() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (el.dataset.reveal === "pending") {
            // The callback also runs when the block first touches the screen, so test the ratio.
            if (entry.intersectionRatio >= AMOUNT) {
              el.dataset.reveal = "shown";
              observer.unobserve(el);
            }
          } else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
            // First sight of a block that is wholly below the fold: safe to hide.
            el.dataset.reveal = "pending";
          } else {
            observer.unobserve(el);
          }
        }
      },
      // Zero is listed so that `isIntersecting` means any overlap at all. With AMOUNT
      // alone, browsers report a block that is less than AMOUNT on screen as not
      // intersecting, and a block peeking over the fold would be hidden in plain sight.
      // A ratio, not a negative root margin: a margin could leave the last block
      // of a tall screen short of the line, and hidden for good.
      { threshold: [0, AMOUNT] },
    );

    // Skipping shown blocks, and tolerating pending ones above, lets the effect run twice (Strict Mode).
    for (const el of document.querySelectorAll('[data-reveal]:not([data-reveal="shown"])')) observer.observe(el);

    // Keyboard focus can land in a tall block before enough of it is on screen
    // to pass the ratio. Never leave the focused control invisible.
    const onFocusIn = (event: FocusEvent) => {
      const el = (event.target as Element).closest<HTMLElement>('[data-reveal="pending"]');
      if (!el) return;
      el.dataset.reveal = "shown";
      observer.unobserve(el);
    };
    document.addEventListener("focusin", onFocusIn);

    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  return null;
}
