import { cn } from "@/lib/utils";
import { RESULTS_COPY } from "@/lib/copy.results";
import type { ClassificationRecord } from "@/lib/api/backend";
import { ASSESSED, CRITERIA_ORDER, at } from "@/components/result/criteria-sequence";

function Count({ met }: { met: readonly boolean[] }) {
  const reachedAt = met.flatMap((isMet, i) => (isMet ? [ASSESSED.outcome(i)] : []));
  const total = reachedAt.length;

  return (
    <span className="relative inline-block">
      {reachedAt.map((_, n) => (
        <span
          key={n}
          aria-hidden="true"
          data-n={n}
          data-anim={n > 0 ? "fade" : undefined}
          style={n > 0 ? at(reachedAt[n - 1], 1) : undefined}
          className="absolute inset-0 bg-background before:content-[attr(data-n)] motion-reduce:hidden print:hidden"
        />
      ))}
      <span
        data-anim={total > 0 ? "fade" : undefined}
        style={total > 0 ? at(reachedAt[total - 1], 1) : undefined}
        className="relative bg-background"
      >
        {total}
      </span>
    </span>
  );
}

export function CriteriaTally({ criteria, className }: { criteria: ClassificationRecord["criteria"]; className?: string }) {
  const { tally } = RESULTS_COPY.result;
  const met = CRITERIA_ORDER.map((key) => criteria[key].met);

  return (
    <p data-anim="fade" style={at(140, 400)} className={cn("flex items-center gap-2.5 text-sm", className)}>
      <span aria-hidden="true" className="inline-flex gap-1">
        {met.map((isMet, i) => (
          <span key={CRITERIA_ORDER[i]} className="relative size-3 border border-foreground">
            {isMet && <span data-anim="pop" style={at(ASSESSED.outcome(i), 320)} className="absolute inset-0 bg-brand" />}
          </span>
        ))}
      </span>
      <span className="font-medium tabular-nums">
        <Count met={met} /> {tally.of} {met.length} {tally.met}
      </span>
    </p>
  );
}
