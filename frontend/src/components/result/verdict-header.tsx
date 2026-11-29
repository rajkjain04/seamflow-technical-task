import type { ClassificationRecord } from "@/lib/api/backend";
import { COPY } from "@/lib/copy";
import { RESULTS_COPY } from "@/lib/copy.results";
import { recordHandle } from "@/components/result/record-format";
import { VerdictHeading } from "@/components/result/verdict-heading";

/** The top of a result: which record this is, the verdict as the page heading, and what the verdict means. */
export function VerdictHeader({ record }: { record: ClassificationRecord }) {
  const copy = RESULTS_COPY.result;

  return (
    <header className="mt-10 md:mt-14">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">
        {copy.eyebrow} · <span className="font-mono tabular-nums">{recordHandle(record.id)}</span>
      </p>
      <div className="mt-4">
        <VerdictHeading verdict={record.verdict} />
      </div>
      <p className="mt-4 max-w-[70ch] text-lg text-muted-foreground">{COPY.verdictNote[record.verdict]}</p>
    </header>
  );
}
