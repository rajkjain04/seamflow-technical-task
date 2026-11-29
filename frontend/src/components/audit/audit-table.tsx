import Link from "next/link";
import { EyeOff } from "lucide-react";
import type { ClassificationRecord } from "@/lib/api/backend";
import { RESULTS_COPY } from "@/lib/copy.results";
import { formatIsoUtc, recordHandle } from "@/components/result/record-format";
import { VerdictStamp } from "@/components/shared/verdict-stamp";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong";
const SMALL_STAMP = "h-7 gap-1.5 px-2 text-xs [&>svg]:size-3.5";

/**
 * Inline style for `.rise-in` (globals.css): the element's step in the audit page's
 * arrival sequence, 45 ms apart. One sequence runs down the page so it reads as a
 * single arrival: stat tiles 0–2, table header 3, body rows 4 on (phone list items
 * 3 on, as only one of the two is shown), pagination after the last row.
 */
export function rise(order: number) {
  return { "--rise-order": order } as React.CSSProperties;
}

/** The stored 96 px thumbnail, or a neutral box when the record is marked sensitive. */
function Thumb({ thumb }: { thumb: string | null }) {
  const copy = RESULTS_COPY.audit;
  if (!thumb) {
    return (
      <span
        title={copy.withheld}
        className="flex size-12 shrink-0 items-center justify-center border border-dashed border-input bg-muted text-muted-foreground"
      >
        <EyeOff aria-hidden="true" className="size-4" strokeWidth={1.5} />
        <span className="sr-only">{copy.withheld}</span>
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- an inline data URI: there is nothing to optimise
    <img
      src={`data:image/jpeg;base64,${thumb}`}
      alt={copy.thumbAlt}
      width={48}
      height={48}
      className="size-12 shrink-0 border border-border bg-secondary object-cover"
    />
  );
}

/**
 * Past classifications, newest first. A table from the `md` breakpoint up; a
 * list of stacked rows on a phone, so nothing scrolls sideways.
 */
export function AuditTable({ items }: { items: ClassificationRecord[] }) {
  const { columns, open } = RESULTS_COPY.audit;
  const confidence = RESULTS_COPY.result.confidenceBand;

  return (
    <>
      <table className="hidden w-full border border-border text-left text-sm md:table">
        <thead className="border-b border-border bg-muted text-xs uppercase tracking-wider text-muted-foreground">
          <tr className="rise-in" style={rise(3)}>
            {Object.values(columns).map((label) => (
              <th key={label} scope="col" className="px-4 py-2.5 font-normal">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr
              key={item.id}
              className="rise-in border-b border-border transition-colors last:border-b-0 hover:bg-accent"
              style={rise(4 + index)}
            >
              <td className="px-4 py-3">
                <Link
                  href={`/results/${item.id}`}
                  title={item.id}
                  className={`font-mono tabular-nums underline underline-offset-4 ${FOCUS}`}
                >
                  {recordHandle(item.id)}
                </Link>
              </td>
              <td className="px-4 py-3">
                <Thumb thumb={item.thumb_b64} />
              </td>
              <td className="px-4 py-3">
                <VerdictStamp verdict={item.verdict} className={SMALL_STAMP} />
              </td>
              <td className="max-w-xs px-4 py-3">{item.subject}</td>
              <td className="px-4 py-3">{confidence[item.confidence]}</td>
              <td className="px-4 py-3 font-mono text-xs tabular-nums whitespace-nowrap">
                <time dateTime={item.created_at}>{formatIsoUtc(item.created_at)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="border border-border md:hidden">
        {items.map((item, index) => (
          <li key={item.id} className="rise-in border-b border-border last:border-b-0" style={rise(3 + index)}>
            <Link href={`/results/${item.id}`} className={`flex items-start gap-3 px-4 py-4 hover:bg-accent ${FOCUS}`}>
              <Thumb thumb={item.thumb_b64} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <VerdictStamp verdict={item.verdict} className={SMALL_STAMP} />
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    <span className="sr-only">{open} </span>
                    {recordHandle(item.id)}
                  </span>
                </span>
                <span className="mt-2 block text-sm font-medium">{item.subject}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {RESULTS_COPY.result.confidence}: {confidence[item.confidence]}
                </span>
                <time dateTime={item.created_at} className="mt-1 block font-mono text-xs tabular-nums text-muted-foreground">
                  {formatIsoUtc(item.created_at)}
                </time>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
