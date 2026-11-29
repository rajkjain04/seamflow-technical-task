import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { COPY } from "@/lib/copy";
import { RESULTS_COPY } from "@/lib/copy.results";
import type { ClassificationRecord } from "@/lib/api/backend";
import { ASSESSED, CRITERIA_ORDER, at } from "@/components/result/criteria-sequence";

const LINE_EASE = "cubic-bezier(0.4, 0.2, 0.2, 1)";
const STROKE_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

function Mark({ met, drawnAt }: { met: boolean; drawnAt: number }) {
  const strokes = met ? ["M4 12l5 5L20 6"] : ["M6 6l12 12", "M18 6L6 18"];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3.5"
    >
      {strokes.map((d, n) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          data-anim="draw"
          style={{ ...at(drawnAt + n * 110, met ? 280 : 170), "--anim-ease": STROKE_EASE } as CSSProperties}
        />
      ))}
    </svg>
  );
}

function Outcome({ met, landsAt }: { met: boolean; landsAt: number }) {
  return (
    <span
      data-anim="pop"
      style={at(landsAt, 320)}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 border px-2 text-sm font-medium whitespace-nowrap",
        met ? "border-border text-foreground" : "border-foreground bg-foreground text-background",
      )}
    >
      <Mark met={met} drawnAt={landsAt + 80} />
      {met ? COPY.criteria.met : COPY.criteria.notMet}
    </span>
  );
}

export function CriteriaTable({ criteria }: { criteria: ClassificationRecord["criteria"] }) {
  const { columns } = RESULTS_COPY.result;

  return (
    <div
      role="table"
      aria-label={RESULTS_COPY.result.standard}
      data-anim="fade"
      style={at(140, 400)}
      className="relative border border-border"
    >
      <span
        aria-hidden="true"
        data-anim="grow-x"
        style={{ ...at(ASSESSED.line.at, ASSESSED.line.ms), "--anim-ease": LINE_EASE } as CSSProperties}
        className="pointer-events-none absolute -inset-x-px -top-px h-0.5 bg-brand"
      />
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
      {CRITERIA_ORDER.map((key, i) => {
        const item = criteria[key];
        return (
          <div
            key={key}
            role="row"
            data-criterion={key}
            data-met={item.met}
            data-anim="rise"
            style={at(ASSESSED.row(i))}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 border-b border-border px-4 py-4 transition-colors duration-200 last:border-b-0 hover:bg-accent md:grid-cols-[11rem_7.5rem_minmax(0,1fr)] md:gap-x-0 md:px-0"
          >
            <div role="rowheader" className="md:px-4">
              <p className="text-sm font-medium">{COPY.criteria[key].label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{COPY.criteria[key].body}</p>
            </div>
            <div role="cell" className="md:px-4">
              <Outcome met={item.met} landsAt={ASSESSED.outcome(i)} />
            </div>
            <p
              role="cell"
              data-anim="fade"
              style={at(ASSESSED.evidence(i), 350)}
              className="col-span-2 text-sm text-muted-foreground md:col-span-1 md:px-4"
            >
              {item.evidence}
            </p>
          </div>
        );
      })}
    </div>
  );
}
