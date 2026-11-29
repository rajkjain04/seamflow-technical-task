import type { ClassificationRecord } from "@/lib/api/backend";
import { RESULTS_COPY } from "@/lib/copy.results";
import { RESULT_STAGE } from "@/lib/motion";
import { at } from "@/components/result/criteria-sequence";
import { CriteriaTable } from "@/components/result/criteria-table";
import { CriteriaTally } from "@/components/result/criteria-tally";
import { Stage } from "@/components/result/stage";

/**
 * The assessment against the Hot Dog Standard: the heading, the tally and the
 * four criteria with their evidence. One stage, so on a phone, where it starts
 * below the fold, the whole sequence waits to be scrolled to.
 */
export function Assessment({ criteria }: { criteria: ClassificationRecord["criteria"] }) {
  const copy = RESULTS_COPY.result;

  return (
    <Stage delay={RESULT_STAGE.assessment} data-slot="assessment">
      <p data-anim="rise" style={at(0)} className="text-xs uppercase tracking-wider text-muted-foreground">
        {copy.standardEyebrow}
      </p>
      <h2 data-anim="rise" style={at(70)} className="mt-2 text-2xl font-medium leading-tight tracking-tight">
        {copy.standard}
      </h2>
      <CriteriaTally criteria={criteria} className="mt-3" />
      <div className="mt-4">
        <CriteriaTable criteria={criteria} />
      </div>
    </Stage>
  );
}
