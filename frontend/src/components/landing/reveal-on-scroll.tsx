"use client";

import { useEffect } from "react";

const AMOUNT = 0.15;

export function RevealOnScroll() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (el.dataset.reveal === "pending") {
            if (entry.intersectionRatio >= AMOUNT) {
              el.dataset.reveal = "shown";
              observer.unobserve(el);
            }
          } else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
            el.dataset.reveal = "pending";
          } else {
            observer.unobserve(el);
          }
        }
      },
      { threshold: [0, AMOUNT] },
    );

    for (const el of document.querySelectorAll('[data-reveal]:not([data-reveal="shown"])')) observer.observe(el);

    const onFocusIn = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const el = event.target.closest<HTMLElement>('[data-reveal="pending"]');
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
