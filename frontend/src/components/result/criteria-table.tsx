import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { COPY } from "@/lib/copy";
import { RESULTS_COPY } from "@/lib/copy.results";
import type { ClassificationRecord } from "@/lib/api/backend";
import { ASSESSED, CRITERIA_ORDER, at } from "@/components/result/criteria-sequence";

/** Close to an even pace, so the line keeps step with the rows, with a soft landing. */
const LINE_EASE = "cubic-bezier(0.4, 0.2, 0.2, 1)";
/** The default easing is nearly done by a third of the way. A stroke has to be seen being drawn. */
const STROKE_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

/** A tick or a cross in the weight of the icons elsewhere, as bare strokes so each one can be drawn. */
function Mark({ met, drawnAt }: { met: boolean; drawnAt: number }) {
  // The tick is one stroke, drawn the way it is written: short arm, then long. The cross is two.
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

/** Icon plus words, never colour alone. A criterion that is not met is a finding, not an error: no red. */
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

/**
 * The four criteria of the Hot Dog Standard with the model's evidence for each.
 * Three columns on wide screens; on a phone each row stacks, with the evidence
 * under the criterion and its outcome. For Not Hot Dog the failed rows are
 * filled, so they carry the weight.
 *
 * The table is assessed as it arrives (criteria-sequence.ts): the rows come in
 * one at a time, each gets its outcome and then its evidence, and a line along
 * the top edge runs for as long as that takes. Every cell holds its space from
 * the first paint, so nothing moves but the things arriving.
 */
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
          // The hover follows a row across its three columns.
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
