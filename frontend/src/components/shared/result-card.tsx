import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { COPY, type Verdict } from "@/lib/copy";
import { RESULTS_COPY } from "@/lib/copy.results";
import { RESULT_STAGE, seq } from "@/lib/motion";
import { Stage } from "@/components/result/stage";
import { VerdictStamp } from "@/components/shared/verdict-stamp";

export type ConfidenceBand = keyof typeof RESULTS_COPY.result.confidenceBand;

const FILLED: Record<ConfidenceBand, number> = { low: 1, medium: 2, high: 3 };

const STEP_MS = 70;
const MARKS_AFTER_MS = 260;
const MARKS = { "--anim-step": "90ms", "--anim-ms": "320ms" } as CSSProperties;

export function Confidence({ band }: { band: ConfidenceBand }) {
  const copy = RESULTS_COPY.result;
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <span aria-hidden="true" className="inline-flex gap-0.5" style={MARKS}>
        {[1, 2, 3].map((n) => (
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

function Band({ i, last = false, children }: { i: number; last?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("px-5 py-4", !last && "border-b border-border")}>
      <div data-anim="rise" style={seq(i)}>
        {children}
      </div>
    </div>
  );
}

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
        <div style={{ "--anim-delay": `${marksAt}ms` } as CSSProperties}>
          <Confidence band={confidence} />
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">{COPY.confidence[confidence]}</p>
        <p className="mt-1 text-xs text-muted-foreground">{COPY.confidence.footnote}</p>
      </Band>
    </Stage>
  );
}
