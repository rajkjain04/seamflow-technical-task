import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { COPY } from "@/lib/copy";
import { RESULTS_COPY } from "@/lib/copy.results";
import type { ClassificationRecord, CriterionKey } from "@/lib/api/backend";

const ORDER: CriterionKey[] = ["real_food", "sausage", "split_bun", "assembled"];

/** Icon plus words, never colour alone. A criterion that is not met is a finding, not an error: no red. */
function Outcome({ met }: { met: boolean }) {
  const Icon = met ? Check : X;
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 border px-2 text-sm font-medium whitespace-nowrap",
        met ? "border-border text-foreground" : "border-foreground bg-foreground text-background",
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
      {met ? COPY.criteria.met : COPY.criteria.notMet}
    </span>
  );
}

/**
 * The four criteria of the Hot Dog Standard with the model's evidence for each.
 * Three columns on wide screens; on a phone each row stacks, with the evidence
 * under the criterion and its outcome. For Not Hot Dog the failed rows are
 * filled, so they carry the weight.
 */
export function CriteriaTable({ criteria }: { criteria: ClassificationRecord["criteria"] }) {
  const { columns } = RESULTS_COPY.result;

  return (
    <div role="table" aria-label={RESULTS_COPY.result.standard} className="border border-border">
      <div
        role="row"
        className="hidden border-b border-border bg-muted text-xs uppercase tracking-wider text-muted-foreground md:grid md:grid-cols-[11rem_7.5rem_minmax(0,1fr)]"
      >
        <span role="columnheader" className="px-4 py-2.5">
          {columns.criterion}
        </span>
        <span role="columnheader" className="px-4 py-2.5">
          {columns.result}
        </span>
        <span role="columnheader" className="px-4 py-2.5">
          {columns.evidence}
        </span>
      </div>
      {ORDER.map((key) => {
        const item = criteria[key];
        return (
          <div
            key={key}
            role="row"
            data-criterion={key}
            data-met={item.met}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 border-b border-border px-4 py-4 last:border-b-0 md:grid-cols-[11rem_7.5rem_minmax(0,1fr)] md:gap-x-0 md:px-0"
          >
            <div role="rowheader" className="md:px-4">
              <p className="text-sm font-medium">{COPY.criteria[key].label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{COPY.criteria[key].body}</p>
            </div>
            <div role="cell" className="md:px-4">
              <Outcome met={item.met} />
            </div>
            <p role="cell" className="col-span-2 text-sm text-muted-foreground md:col-span-1 md:px-4">
              {item.evidence}
            </p>
          </div>
        );
      })}
    </div>
  );
}
