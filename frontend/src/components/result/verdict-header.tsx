import type { ClassificationRecord } from "@/lib/api/backend";
import { COPY } from "@/lib/copy";
import { RESULTS_COPY } from "@/lib/copy.results";
import { seq } from "@/lib/motion";
import { HotDogArt } from "@/components/result/hot-dog-art";
import { recordHandle } from "@/components/result/record-format";
import { VerdictHeading } from "@/components/result/verdict-heading";

/**
 * The top of a result: which record this is, the verdict as the page heading,
 * and what the verdict means.
 *
 * It opens the page: the record line first, the stamp pressed down after it,
 * the drawing beside the stamp, and the note last. Always above the fold, so it
 * plays from the first paint and needs no <Stage>.
 *
 * A grid, so the one drawing has a place at every width: beside the stamp when
 * there is room, and on a phone, where the longer stamp fills the line, at the
 * end of the record line above it.
 */
export function VerdictHeader({ record }: { record: ClassificationRecord }) {
  const copy = RESULTS_COPY.result;

  return (
    <header className="mt-10 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-4 gap-y-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-x-8 md:mt-14">
      <p data-anim="rise" className="text-xs uppercase tracking-wider text-muted-foreground sm:col-span-2">
        {copy.eyebrow} · <span className="font-mono tabular-nums">{recordHandle(record.id)}</span>
      </p>
      <HotDogArt
        verdict={record.verdict}
        className="col-start-2 row-start-1 h-12 w-auto sm:row-start-2 sm:h-20 sm:justify-self-start"
      />
      <div className="col-span-2 row-start-2 sm:col-span-1">
        <VerdictHeading verdict={record.verdict} />
      </div>
      <p
        data-anim="rise"
        style={seq(0, 350)}
        className="col-span-2 max-w-[70ch] text-lg text-muted-foreground"
      >
        {COPY.verdictNote[record.verdict]}
      </p>
    </header>
  );
}
