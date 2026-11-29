import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { COPY, type Verdict } from "@/lib/copy";
import { RESULTS_COPY } from "@/lib/copy.results";
import { RESULT_STAGE, seq } from "@/lib/motion";
import { Stage } from "@/components/result/stage";
import { VerdictStamp } from "@/components/shared/verdict-stamp";

export type ConfidenceBand = keyof typeof RESULTS_COPY.result.confidenceBand;

const FILLED: Record<ConfidenceBand, number> = { low: 1, medium: 2, high: 3 };

/** The gap between one band of the card and the next, in milliseconds. */
const STEP_MS = 70;
/** How long after the confidence band starts to rise its marks start to fill: once it has all but landed. */
const MARKS_AFTER_MS = 260;
/** The marks fill more slowly than the bands arrive, so one, two, three can be counted. */
const MARKS = { "--anim-step": "90ms", "--anim-ms": "320ms" } as CSSProperties;

/** The band in words, with three marks beside it. The words carry the meaning; the marks are decoration. */
export function Confidence({ band }: { band: ConfidenceBand }) {
  const copy = RESULTS_COPY.result;
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <span aria-hidden="true" className="inline-flex gap-0.5" style={MARKS}>
        {[1, 2, 3].map((n) => (
          // The outline is the mark and never moves; the fill is its own element, so it can rise from the base.
          <span key={n} className="h-3 w-1.5 border border-foreground">
            {n <= FILLED[band] ? <span data-anim="grow-y" style={seq(n - 1)} className="block h-full bg-foreground" /> : null}
          </span>
        ))}
      </span>
      <span className="font-medium">
        {copy.confidence}: {copy.confidenceBand[band]}
      </span>
      <span className="text-muted-foreground">({copy.modelReported})</span>
    </p>
  );
}

/** One band of the card. The rule under it stays where it is; only what is inside rises. */
function Band({ i, last = false, children }: { i: number; last?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("px-5 py-4", !last && "border-b border-border")}>
      <div data-anim="rise" style={seq(i)}>
        {children}
      </div>
    </div>
  );
}

/**
 * The summary of one result: what the image was identified as, why it got its
 * verdict and how sure the model was. Used on the results page (where the
 * verdict is already the heading, so `showVerdict` is off) and wherever a
 * result is shown in miniature.
 *
 * The frame fades in, the bands rise one after another and the confidence
 * marks fill last. The card is a stage: below the fold, it waits for the scroll.
 */
export function ResultCard({
  verdict,
  subject,
  explanation,
  confidence,
  showVerdict = true,
  className,
}: {
  verdict: Verdict;
  subject: string;
  explanation: string;
  confidence: ConfidenceBand;
  showVerdict?: boolean;
  className?: string;
}) {
  const copy = RESULTS_COPY.result;
  // The frame is first in line; the bands follow it.
  const first = showVerdict ? 2 : 1;
  const marksAt = (first + 2) * STEP_MS + MARKS_AFTER_MS;

  return (
    <Stage
      delay={RESULT_STAGE.card}
      data-slot="result-card"
      data-anim="fade"
      style={{ "--anim-step": `${STEP_MS}ms` } as CSSProperties}
      className={cn("border border-border bg-card text-card-foreground", className)}
    >
      {showVerdict ? (
        <Band i={1}>
          <VerdictStamp verdict={verdict} />
        </Band>
      ) : null}
      <Band i={first}>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{copy.identifiedAs}</p>
        <p className="mt-1.5 text-2xl font-medium leading-tight text-balance">{subject}</p>
      </Band>
      <Band i={first + 1}>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{copy.why}</p>
        <p className="mt-1.5 max-w-[70ch] text-base">{explanation}</p>
      </Band>
      <Band i={first + 2} last>
        {/* A wrapper for the delay, so it reaches the marks and not the band that holds them. */}
        <div style={{ "--anim-delay": `${marksAt}ms` } as CSSProperties}>
          <Confidence band={confidence} />
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">{COPY.confidence[confidence]}</p>
        <p className="mt-1 text-xs text-muted-foreground">{COPY.confidence.footnote}</p>
      </Band>
    </Stage>
  );
}
