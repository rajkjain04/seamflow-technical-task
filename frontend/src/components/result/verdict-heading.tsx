"use client";

import { useEffect, useRef } from "react";
import type { Verdict } from "@/lib/copy";
import { VerdictStamp } from "@/components/shared/verdict-stamp";
import "./verdict-heading.css";

/**
 * The verdict is the page's `<h1>` and the largest thing on it. It takes focus
 * when the page arrives, so a screen reader announces the result first.
 *
 * It lands like a stamp being pressed (see verdict-heading.css). The
 * stamp is in the markup complete; only the motion is added.
 */
export function VerdictHeading({ verdict }: { verdict: Verdict }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1 ref={ref} tabIndex={-1} className="outline-none">
      <span className="stamp-press relative inline-flex">
        <VerdictStamp
          verdict={verdict}
          size="lg"
          className="h-16 gap-3 px-5 text-3xl tracking-wide sm:h-20 sm:gap-4 sm:px-7 sm:text-5xl [&>svg]:size-7 sm:[&>svg]:size-10"
        />
        {/* The ink that spreads from a fresh stamp. Hot Dog only, and invisible at rest. */}
        {verdict === "hot_dog" ? (
          <span
            aria-hidden="true"
            className="stamp-echo pointer-events-none absolute inset-0 border-2 border-brand opacity-0"
          />
        ) : null}
      </span>
    </h1>
  );
}
