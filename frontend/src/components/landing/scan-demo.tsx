"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Check, Pause, Play, X } from "lucide-react";
import { useInView } from "motion/react";
import { cn } from "@/lib/utils";
import { COPY, type Verdict } from "@/lib/copy";
import { LANDING } from "@/lib/copy.landing";
import { FEATURES } from "@/lib/features";
import type { CriterionKey } from "@/lib/api/schemas";
import { fetchShowcase, type ShowcaseRecord } from "@/lib/api/showcase.client";
import { formatLatency } from "@/components/result/record-format";
import { VerdictStamp } from "@/components/shared/verdict-stamp";

const CRITERIA: readonly CriterionKey[] = ["real_food", "sausage", "split_bun", "assembled"];

const STEP_MS = [700, 1700, 800, 380, 380, 380, 380, 3600] as const;
const LAST_STEP = STEP_MS.length - 1;
const RETRY_MS = 400;

type Scenario = {
  image: string;
  verdict: Verdict;
  subject: string;
  time: string;
  criteria: Record<CriterionKey, boolean>;
};
type Deck = { kind: "example" | "live"; scenarios: readonly Scenario[] };
type ImageStates = Record<string, "loaded" | "failed">;
type View = { deck: Deck; index: number; step: number; waiting: boolean };

const EXAMPLES: Deck = { kind: "example", scenarios: LANDING.demo.examples };

function alternate<T extends { verdict: Verdict }>(items: readonly T[]): T[] {
  const hot = items.filter((item) => item.verdict === "hot_dog");
  const not = items.filter((item) => item.verdict === "not_hot_dog");
  const out: T[] = [];
  for (let i = 0; i < Math.max(hot.length, not.length); i++) {
    if (hot[i]) out.push(hot[i]);
    if (not[i]) out.push(not[i]);
  }
  return out;
}

const toScenario = (record: ShowcaseRecord): Scenario => ({
  image: record.image.url,
  verdict: record.verdict,
  subject: record.subject,
  time: formatLatency(record.latency_ms),
  criteria: {
    real_food: record.criteria.real_food.met,
    sausage: record.criteria.sausage.met,
    split_bun: record.criteria.split_bun.met,
    assembled: record.criteria.assembled.met,
  },
});

function firstLive(live: Deck | null, images: ImageStates): { index: number; ready: boolean } | null {
  if (!live) return null;
  const index = live.scenarios.findIndex((s) => images[s.image] !== "failed");
  return index === -1 ? null : { index, ready: images[live.scenarios[index].image] === "loaded" };
}

function nextTarget(view: View, live: Deck | null, images: ImageStates): { deck: Deck; index: number } | "wait" {
  if (view.deck.kind === "example" && live) {
    const entry = firstLive(live, images);
    if (entry?.ready) return { deck: live, index: entry.index };
  }
  const { scenarios } = view.deck;
  for (let k = 1; k <= scenarios.length; k++) {
    const index = (view.index + k) % scenarios.length;
    const state = images[scenarios[index].image];
    if (state === "loaded") return { deck: view.deck, index };
    if (state === undefined) return "wait";
  }
  return { deck: view.deck, index: view.index };
}

function imagesWanted(view: View, live: Deck | null, images: ImageStates): string[] {
  const urls: string[] = [];
  const { scenarios } = view.deck;
  for (let k = 1; k < scenarios.length; k++) {
    const { image } = scenarios[(view.index + k) % scenarios.length];
    if (images[image] === "failed") continue;
    urls.push(image);
    break;
  }
  if (view.deck.kind === "example" && live) {
    const entry = firstLive(live, images);
    if (entry) urls.push(live.scenarios[entry.index].image);
  }
  return urls.filter((url) => images[url] === undefined);
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const subscribeToMotionSetting = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

function usePrefersReducedMotion(): boolean | null {
  return useSyncExternalStore(
    subscribeToMotionSetting,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => null,
  );
}

const reveal = (shown: boolean) =>
  cn("transition-[opacity,transform] duration-500 ease-out", shown ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0");

export function ScanDemo() {
  const { demo } = LANDING;
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = usePrefersReducedMotion();
  const motionOk = reduced === false;
  const [paused, setPaused] = useState(false);
  const [live, setLive] = useState<Deck | null>(null);
  const [images, setImages] = useState<ImageStates>({ [EXAMPLES.scenarios[0].image]: "loaded" });
  const [view, setView] = useState<View>({ deck: EXAMPLES, index: 0, step: 0, waiting: false });
  const requested = useRef(new Set<string>());

  const playing = inView && !paused && motionOk;

  useEffect(() => {
    const controller = new AbortController();
    void fetchShowcase(controller.signal).then((records) => {
      if (records.length >= 2) setLive({ kind: "live", scenarios: alternate(records).map(toScenario) });
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    for (const url of imagesWanted(view, live, images)) {
      if (requested.current.has(url)) continue;
      requested.current.add(url);
      const img = new window.Image();
      img.onload = () => setImages((states) => ({ ...states, [url]: "loaded" }));
      img.onerror = () => setImages((states) => ({ ...states, [url]: "failed" }));
      img.src = url;
    }
  }, [view, live, images]);

  const target = nextTarget(view, live, images);
  const targetRef = useRef(target);
  useEffect(() => {
    targetRef.current = target;
  });

  useEffect(() => {
    if (!playing) return;
    if (view.step < LAST_STEP) {
      const timer = setTimeout(() => setView((v) => ({ ...v, step: v.step + 1 })), STEP_MS[view.step]);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(
      () => {
        const next = targetRef.current;
        setView((v) => (next === "wait" ? { ...v, waiting: true } : { deck: next.deck, index: next.index, step: 0, waiting: false }));
      },
      view.waiting ? RETRY_MS : STEP_MS[LAST_STEP],
    );
    return () => clearTimeout(timer);
  }, [playing, view]);

  const liveEntry = firstLive(live, images);
  const pinned = live && liveEntry?.ready ? { deck: live, index: liveEntry.index } : { deck: EXAMPLES, index: 0 };
  const deck = reduced ? pinned.deck : view.deck;
  const scenario = deck.scenarios[reduced ? pinned.index : view.index];
  const step = motionOk ? view.step : LAST_STEP;

  const labels = demo[deck.kind];
  const scanning = step === 1;
  const status = step === 0 ? demo.status.received : scanning ? demo.status.assessing : demo.status.complete;
  const metCount = (s: Scenario) => CRITERIA.filter((key) => s.criteria[key]).length;
  const summary = [
    labels.summaryLead,
    ...deck.scenarios
      .filter((s) => images[s.image] !== "failed")
      .map((s) => `${s.subject}: ${COPY.verdict[s.verdict]}, ${metCount(s)} ${demo.summaryMet}.`),
  ].join(" ");
  const stack = [...EXAMPLES.scenarios, ...(live?.scenarios ?? [])].filter((s) => images[s.image] === "loaded");
  const [timeValue, timeUnit] = scenario.time.split(" ");

  return (
    <figure
      ref={ref}
      aria-label={labels.ariaLabel}
      data-unstarted={reduced === null ? "" : undefined}
      className="min-w-0 border border-border bg-card text-card-foreground"
    >
      <div className="flex h-12 items-center justify-between gap-4 border-b border-border px-5 lg:h-10">
        <p className="flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
          {labels.label}
          <span className="border border-border px-2 py-0.5 font-mono text-[11px]">{labels.tag}</span>
        </p>
        {motionOk && (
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

      <p className="sr-only">{summary}</p>

      <div aria-hidden="true">
        <div className="relative box-content aspect-3/2 max-h-85 w-[calc(100%-1.5rem)] overflow-hidden border-b border-border bg-black p-3 lg:max-h-[calc(100svh-42.75rem)] lg:min-h-43.5 xl:max-h-[calc(100svh-41.25rem)]">
          <div className="absolute inset-3">
            {stack.map((s) => (
              // eslint-disable-next-line @next/next/no-img-element -- a sample thumbnail or a stored JPEG from the API; no optimiser needed
              <img
                key={s.image}
                src={s.image}
                alt=""
                className={cn(
                  "absolute inset-0 size-full object-contain transition-opacity duration-500",
                  s === scenario ? "opacity-100" : "opacity-0",
                )}
              />
            ))}
          </div>
          <div
            className={cn(
              "absolute inset-x-0 h-12 -translate-y-full border-b-2 border-brand bg-linear-to-b from-transparent to-brand/25",
              scanning ? "top-full opacity-100 transition-[top] duration-[1700ms] ease-in-out" : "top-0 opacity-0",
            )}
          />
          <p
            data-outcome=""
            className="absolute left-0 top-0 border-b border-r border-border bg-card py-1 pl-5 pr-3 font-mono text-[11px] uppercase tracking-wider text-foreground"
          >
            {status}
          </p>
        </div>

        <div data-outcome="" className={cn("px-5 py-4 lg:py-3", reveal(step >= 2))}>
          <div className="flex items-end justify-between gap-4">
            <VerdictStamp verdict={scenario.verdict} size="lg" className="shrink-0" />
            <div className="shrink-0 text-right">
              <p className="whitespace-nowrap text-[11px] uppercase tracking-wider text-muted-foreground">{demo.timeLabel}</p>
              <p className="mt-1.5 whitespace-nowrap text-3xl font-medium leading-none tabular-nums">
                {timeValue}
                <span className="ml-1 text-lg font-normal text-muted-foreground">{timeUnit}</span>
              </p>
            </div>
          </div>
          <p className="mt-3 truncate text-lg font-medium leading-snug lg:mt-2">{scenario.subject}</p>
        </div>

        <ul className="border-t border-border">
          {CRITERIA.map((key, i) => {
            const met = scenario.criteria[key];
            const done = step >= 3 + i;
            const Icon = met ? Check : X;
            return (
              <li
                key={key}
                className="grid grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-border px-5 py-3 last:border-b-0"
              >
                <span className="relative size-4">
                  <span
                    className={cn(
                      "absolute inset-0 m-auto size-1.5 bg-border transition-opacity duration-300",
                      done ? "opacity-0" : "opacity-100",
                    )}
                  />
                  <Icon
                    data-outcome=""
                    className={cn("absolute inset-0 size-4", met ? "text-brand" : "text-muted-foreground", reveal(done))}
                    strokeWidth={2.5}
                  />
                </span>
                <p className={cn("text-sm font-medium transition-colors duration-300", !done && "text-muted-foreground")}>
                  {COPY.criteria[key].label}
                </p>
                <p data-outcome="" className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {done ? (met ? COPY.criteria.met : COPY.criteria.notMet) : demo.status.pending}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      <figcaption className="flex items-center justify-between gap-4 border-t border-border px-5 py-2.5 text-xs text-muted-foreground lg:py-2">
        <span className="truncate">{labels.note}</span>
        {deck.kind === "live" && FEATURES.auditLog && (
          <Link
            href="/audit"
            className="shrink-0 underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {demo.live.link}
          </Link>
        )}
      </figcaption>
    </figure>
  );
}
