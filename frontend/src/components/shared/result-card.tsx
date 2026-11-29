import { cn } from "@/lib/utils";
import { COPY, type Verdict } from "@/lib/copy";
import { RESULTS_COPY } from "@/lib/copy.results";
import { VerdictStamp } from "@/components/shared/verdict-stamp";

export type ConfidenceBand = keyof typeof RESULTS_COPY.result.confidenceBand;

const FILLED: Record<ConfidenceBand, number> = { low: 1, medium: 2, high: 3 };

/** The band in words, with three marks beside it. The words carry the meaning; the marks are decoration. */
export function Confidence({ band }: { band: ConfidenceBand }) {
  const copy = RESULTS_COPY.result;
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <span aria-hidden="true" className="inline-flex gap-0.5">
        {[1, 2, 3].map((n) => (
          <span key={n} className={cn("h-3 w-1.5 border border-foreground", n <= FILLED[band] && "bg-foreground")} />
        ))}
      </span>
      <span className="font-medium">
        {copy.confidence}: {copy.confidenceBand[band]}
      </span>
      <span className="text-muted-foreground">({copy.modelReported})</span>
    </p>
  );
}

/**
 * The summary of one result: what the image was identified as, why it got its
 * verdict and how sure the model was. Used on the results page (where the
 * verdict is already the heading, so `showVerdict` is off) and wherever a
 * result is shown in miniature.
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

  return (
    <div data-slot="result-card" className={cn("border border-border bg-card text-card-foreground", className)}>
      {showVerdict ? (
        <div className="border-b border-border px-5 py-4">
          <VerdictStamp verdict={verdict} />
        </div>
      ) : null}
      <div className="border-b border-border px-5 py-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{copy.identifiedAs}</p>
        <p className="mt-1.5 text-2xl font-medium leading-tight text-balance">{subject}</p>
      </div>
      <div className="border-b border-border px-5 py-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{copy.why}</p>
        <p className="mt-1.5 max-w-[70ch] text-base">{explanation}</p>
      </div>
      <div className="px-5 py-4">
        <Confidence band={confidence} />
        <p className="mt-1.5 text-sm text-muted-foreground">{COPY.confidence[confidence]}</p>
        <p className="mt-1 text-xs text-muted-foreground">{COPY.confidence.footnote}</p>
      </div>
    </div>
  );
}
