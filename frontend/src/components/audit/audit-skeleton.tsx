import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { RESULTS_COPY } from "@/lib/copy.results";

/*
 * Placeholders for the audit log while it loads (app/audit/loading.tsx). Each one
 * copies its real component box for box (StatTiles, AuditTable, Pagination), so
 * nothing moves when the records arrive. Static copy (tile labels, column headings)
 * stays as real text; only the data is stood in.
 *
 * The shimmer wave runs down the page: tiles 0–2, rows 3 on, pagination last.
 */

/** Ten rows, a full page (PAGE_SIZE in page.tsx). Widths vary like real records, but fixed, so every render is the same. */
const ROWS = [
  { verdict: "w-24", subject: "w-40" },
  { verdict: "w-32", subject: "w-32" },
  { verdict: "w-24", subject: "w-48" },
  { verdict: "w-24", subject: "w-36" },
  { verdict: "w-32", subject: "w-44" },
  { verdict: "w-24", subject: "w-32" },
  { verdict: "w-32", subject: "w-40" },
  { verdict: "w-24", subject: "w-48" },
  { verdict: "w-32", subject: "w-36" },
  { verdict: "w-24", subject: "w-44" },
] as const;

const FIRST_ROW = 3; // after the three stat tiles
const PAGINATION = FIRST_ROW + ROWS.length;

/** A placeholder block. `order` is its step in the shimmer wave (`.skeleton-wave` in globals.css). */
function Shimmer({ order, className }: { order: number; className: string }) {
  return (
    <div aria-hidden="true" className={cn("skeleton-wave", className)} style={{ "--wave-order": order } as CSSProperties} />
  );
}

/** A bar inside a box the height of the real text line (`h-5` for text-sm, `h-4` for text-xs), so the height matches. */
function Line({ box, order, className }: { box: string; order: number; className: string }) {
  return (
    <div className={cn("flex items-center", box)}>
      <Shimmer order={order} className={className} />
    </div>
  );
}

/** The three stat tiles: real labels, a block where each figure goes, sized to its usual width. */
export function StatTilesSkeleton() {
  const { tiles } = RESULTS_COPY.audit;
  const items = [
    { label: tiles.total, width: "w-24" },
    { label: tiles.hotDogShare, width: "w-16" },
    { label: tiles.median, width: "w-20" },
  ];

  return (
    // The status line in loading.tsx speaks for the whole skeleton, so labels without figures stay out of the way.
    <dl aria-hidden="true" className="grid grid-cols-1 border-l border-t border-border sm:grid-cols-3">
      {items.map(({ label, width }, index) => (
        <div key={label} className="border-b border-r border-border px-4 py-5">
          <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
          <dd className="mt-2 flex h-9 items-center">
            <Shimmer order={index} className={cn("h-7", width)} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The records: a table from `md` up, stacked rows on a phone, with the same
 * borders, padding and cell sizes as AuditTable. A thin brand segment runs along
 * the top border to show the page is working.
 */
export function AuditTableSkeleton() {
  const { columns } = RESULTS_COPY.audit;

  return (
    <div aria-hidden="true" className="relative">
      {/* Over the top border, so it takes no space. Under reduced motion it would be a stuck bar, so it goes. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden motion-reduce:hidden">
        <div className="h-full w-1/3 animate-indeterminate bg-brand" />
      </div>

      <table className="hidden w-full border border-border text-left text-sm md:table">
        <thead className="border-b border-border bg-muted text-xs uppercase tracking-wider text-muted-foreground">
          <tr>
            {Object.values(columns).map((label) => (
              <th key={label} scope="col" className="px-4 py-2.5 font-normal">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row, index) => {
            const order = FIRST_ROW + index;
            return (
              <tr key={index} className="border-b border-border last:border-b-0">
                <td className="px-4 py-3">
                  <Shimmer order={order} className="h-4 w-16" />
                </td>
                <td className="px-4 py-3">
                  <Shimmer order={order} className="size-12" />
                </td>
                <td className="px-4 py-3">
                  <Shimmer order={order} className={cn("h-7", row.verdict)} />
                </td>
                <td className="max-w-xs px-4 py-3">
                  <Shimmer order={order} className={cn("h-4", row.subject)} />
                </td>
                <td className="px-4 py-3">
                  <Shimmer order={order} className="h-4 w-12" />
                </td>
                <td className="px-4 py-3">
                  <Shimmer order={order} className="h-3 w-42" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ul className="border border-border md:hidden">
        {ROWS.map((row, index) => {
          const order = FIRST_ROW + index;
          return (
            <li key={index} className="border-b border-border last:border-b-0">
              <div className="flex items-start gap-3 px-4 py-4">
                <Shimmer order={order} className="size-12 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Shimmer order={order} className={cn("h-7", row.verdict)} />
                    <Shimmer order={order} className="h-3 w-14" />
                  </div>
                  <Line box="mt-2 h-5" order={order} className={cn("h-4 max-w-full", row.subject)} />
                  <Line box="mt-1 h-4" order={order} className="h-3 w-24" />
                  <Line box="mt-1 h-4" order={order} className="h-3 w-42 max-w-full" />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * "Showing…" on the left; Previous, seven page slots and Next on the right, as
 * Pagination draws them once there are more than seven pages. On a phone the
 * slots give way to the "Page x of y" line, as they do in the real control.
 */
export function PaginationSkeleton() {
  return (
    <div aria-hidden="true" className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <Line box="h-5" order={PAGINATION} className="h-4 w-32" />
      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <Shimmer order={PAGINATION} className="h-10 w-26" />
        <div className="hidden gap-px sm:flex">
          {Array.from({ length: 7 }, (_, index) => (
            <Shimmer key={index} order={PAGINATION} className="size-10" />
          ))}
        </div>
        <Line box="h-5 sm:hidden" order={PAGINATION} className="h-4 w-20" />
        <Shimmer order={PAGINATION} className="h-10 w-20" />
      </div>
    </div>
  );
}
