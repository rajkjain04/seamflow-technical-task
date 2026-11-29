import type { ClassificationRecord } from "@/lib/api/backend";
import { RESULTS_COPY } from "@/lib/copy.results";
import { CriteriaTable } from "@/components/result/criteria-table";

/** The assessment against the Hot Dog Standard: the heading and the four criteria with their evidence. */
export function Assessment({ criteria }: { criteria: ClassificationRecord["criteria"] }) {
  const copy = RESULTS_COPY.result;

  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{copy.standardEyebrow}</p>
      <h2 className="mt-2 text-2xl font-medium leading-tight tracking-tight">{copy.standard}</h2>
      <div className="mt-4">
        <CriteriaTable criteria={criteria} />
      </div>
    </div>
  );
}
