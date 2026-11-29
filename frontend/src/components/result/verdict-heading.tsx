"use client";

import { useEffect, useRef } from "react";
import type { Verdict } from "@/lib/copy";
import { VerdictStamp } from "@/components/shared/verdict-stamp";

/**
 * The verdict is the page's `<h1>` and the largest thing on it. It takes focus
 * when the page arrives, so a screen reader announces the result first.
 */
export function VerdictHeading({ verdict }: { verdict: Verdict }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1 ref={ref} tabIndex={-1} className="outline-none">
      <VerdictStamp
        verdict={verdict}
        size="lg"
        className={
          "h-16 gap-3 px-5 text-3xl tracking-wide sm:h-20 sm:gap-4 sm:px-7 sm:text-5xl [&>svg]:size-7 sm:[&>svg]:size-10 " +
          "animate-in fade-in zoom-in-105 duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none"
        }
      />
    </h1>
  );
}
