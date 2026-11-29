"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Pause, Play, X } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { COPY } from "@/lib/copy";
import { LANDING } from "@/lib/copy.landing";
import { VerdictStamp } from "@/components/shared/verdict-stamp";

const CRITERIA = ["real_food", "sausage", "split_bun", "assembled"] as const;

/**
 * One run is eight steps: 0 image only, 1 scanning, 2 verdict, 3-6 one criterion
 * each, 7 record shown and held. The value is how long the step lasts.
 */
const STEP_MS = [700, 1700, 800, 380, 380, 380, 380, 3600] as const;
const LAST_STEP = STEP_MS.length - 1;

const reveal = (shown: boolean) =>
  cn("transition-[opacity,transform] duration-500 ease-out", shown ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0");

/**
 * The hero's product image: the classification played out with example content,
 * built from the app's real pieces. It makes no request and is labelled as an
 * illustration.
 *
 * - Server render and reduced motion both show the finished result, so nothing
 *   is hidden without JavaScript or for people who turn motion off.
 * - Every element keeps its space while hidden, so the layout never shifts.
 * - The loop stops off-screen and can be paused (WCAG 2.2.2).
 */
export function ScanDemo() {
  const { demo } = LANDING;
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState({ scenario: 0, step: LAST_STEP });

  const playing = inView && !paused && !reduced;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setRun((r) =>
        r.step === LAST_STEP ? { scenario: (r.scenario + 1) % demo.scenarios.length, step: 0 } : { ...r, step: r.step + 1 },
      );
    }, STEP_MS[run.step]);
    return () => clearTimeout(timer);
  }, [playing, run, demo.scenarios.length]);

  // Reduced motion pins the finished first result.
  const scenario = demo.scenarios[reduced ? 0 : run.scenario];
  const step = reduced ? LAST_STEP : run.step;
  const scanning = step === 1;
  const status = step === 0 ? demo.status.received : scanning ? demo.status.assessing : demo.status.complete;

  return (
    <figure ref={ref} aria-label={demo.ariaLabel} className="border border-border bg-card text-card-foreground">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-2.5">
        <p className="flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
          {demo.label}
          <span className="border border-border px-2 py-0.5 font-mono text-[11px]">{demo.tag}</span>
        </p>
        {!reduced && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? demo.play : demo.pause}
            className="inline-flex size-7 items-center justify-center border border-border text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {paused ? <Play aria-hidden="true" className="size-3.5" /> : <Pause aria-hidden="true" className="size-3.5" />}
          </button>
        )}
      </div>

      {/* The same result as plain text, for screen readers; the moving version below is hidden from them. */}
      <p className="sr-only">{demo.summary}</p>

      <div aria-hidden="true">
        <div className="relative h-36 overflow-hidden border-b border-border bg-muted sm:h-40">
          {demo.scenarios.map((s, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- small static sample; no optimiser needed
            <img
              key={s.image}
              src={s.image}
              alt=""
              className={cn(
                "absolute inset-0 size-full object-cover transition-opacity duration-500",
                s === scenario ? "opacity-100" : "opacity-0",
              )}
              loading={i === 0 ? "eager" : "lazy"}
            />
          ))}
          {/* Scan line: travels the height of the image once, only while assessing. */}
          <div
            className={cn(
              "absolute inset-x-0 h-12 -translate-y-full border-b-2 border-brand bg-linear-to-b from-transparent to-brand/25",
              scanning ? "top-full opacity-100 transition-[top] duration-[1700ms] ease-in-out" : "top-0 opacity-0",
            )}
          />
          <p className="absolute left-3 top-3 bg-black/70 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-white">
            {status}
          </p>
        </div>

        <div className="px-5 py-4">
          <div className={reveal(step >= 2)}>
            <VerdictStamp verdict={scenario.verdict} size="lg" />
            <p className="mt-3 truncate text-lg font-medium leading-snug">{scenario.subject}</p>
          </div>
        </div>

        <ul className="border-t border-border">
          {CRITERIA.map((key, i) => {
            const met = scenario.criteria[key].met;
            const done = step >= 3 + i;
            const Icon = met ? Check : X;
            return (
              // The checklist is always on screen; each row fills in when its criterion is assessed.
              <li
                key={key}
                className="grid grid-cols-[1rem_5.5rem_1fr_auto] items-center gap-x-3 border-b border-border px-5 py-2.5 last:border-b-0"
              >
                <span className="relative size-4">
                  <span className={cn("absolute inset-0 m-auto size-1.5 bg-border transition-opacity duration-300", done ? "opacity-0" : "opacity-100")} />
                  <Icon
                    className={cn("absolute inset-0 size-4", met ? "text-brand" : "text-muted-foreground", reveal(done))}
                    strokeWidth={2.5}
                  />
                </span>
                <p className={cn("text-sm font-medium transition-colors duration-300", !done && "text-muted-foreground")}>
                  {COPY.criteria[key].label}
                </p>
                <p className={cn("truncate text-sm text-muted-foreground", reveal(done))}>{scenario.criteria[key].evidence}</p>
                <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {done ? (met ? COPY.criteria.met : COPY.criteria.notMet) : demo.status.pending}
                </p>
              </li>
            );
          })}
        </ul>

        <dl className={cn("flex flex-wrap gap-x-6 gap-y-1 border-t border-border px-5 py-3", reveal(step >= LAST_STEP))}>
          {scenario.record.map((item) => (
            <div key={item.label} className="flex items-baseline gap-2">
              <dt className="text-xs text-muted-foreground">{item.label}</dt>
              <dd className="font-mono text-xs tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <figcaption className="border-t border-border px-5 py-2.5 text-xs leading-relaxed text-muted-foreground">
        {demo.note}
      </figcaption>
    </figure>
  );
}
