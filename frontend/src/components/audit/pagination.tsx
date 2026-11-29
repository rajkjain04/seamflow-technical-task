import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { RESULTS_COPY } from "@/lib/copy.results";
import { auditPageHref, pageItems } from "@/lib/pagination";
import { rise } from "@/components/audit/audit-table";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong";
const CELL = "inline-flex h-10 min-w-10 items-center justify-center border border-input px-3 text-sm tabular-nums";
const STEP = "inline-flex h-10 items-center gap-1.5 border border-input px-3 text-sm font-medium";

const count = (n: number) => n.toLocaleString("en-GB");

type Props = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  /** Records on this page; the last page is usually short. */
  shown: number;
  /** Step in the page's arrival sequence (`.rise-in`): after the last row above it. */
  riseOrder: number;
};

/** Previous and Next, or a muted stand-in when there is nowhere to go. */
function Step({ to, direction }: { to: number | null; direction: "previous" | "next" }) {
  const copy = RESULTS_COPY.audit.pagination;
  const previous = direction === "previous";
  const content = (
    <>
      {previous ? <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2} /> : null}
      {previous ? copy.previous : copy.next}
      {previous ? null : <ChevronRight aria-hidden="true" className="size-4" strokeWidth={2} />}
    </>
  );

  if (to === null) {
    return (
      <span aria-disabled="true" className={cn(STEP, "cursor-not-allowed text-muted-foreground/60")}>
        {content}
      </span>
    );
  }
  return (
    <Link
      href={auditPageHref(to)}
      rel={previous ? "prev" : "next"}
      aria-label={previous ? copy.previousPage : copy.nextPage}
      className={cn(STEP, "transition-colors hover:bg-accent", FOCUS)}
    >
      {content}
    </Link>
  );
}

/**
 * "Showing 26–50 of 137" with numbered pages, Previous and Next. Plain links
 * rendered on the server, so it works without JavaScript and every page has
 * its own address. On a phone the numbers give way to "Page 2 of 6".
 */
export function Pagination({ page, pageSize, total, totalPages, shown, riseOrder }: Props) {
  const copy = RESULTS_COPY.audit.pagination;
  const from = (page - 1) * pageSize + 1;
  const to = from + shown - 1;

  return (
    <div className="rise-in mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" style={rise(riseOrder)}>
      <p className="text-sm text-muted-foreground">
        {copy.showing}{" "}
        <span className="font-medium text-foreground tabular-nums">
          {count(from)}–{count(to)}
        </span>{" "}
        {copy.of} <span className="font-medium text-foreground tabular-nums">{count(total)}</span>
      </p>

      {totalPages > 1 ? (
        <nav aria-label={copy.label} className="flex items-center justify-between gap-3 sm:justify-end">
          <Step to={page > 1 ? page - 1 : null} direction="previous" />

          <ol className="hidden sm:flex">
            {pageItems(page, totalPages).map((item) =>
              item.kind === "gap" ? (
                <li key={`gap-${item.key}`} aria-hidden="true" className="-ml-px first:ml-0">
                  <span className={cn(CELL, "text-muted-foreground")}>…</span>
                </li>
              ) : (
                <li key={item.page} className="-ml-px first:ml-0">
                  {item.page === page ? (
                    <span
                      aria-current="page"
                      aria-label={`${copy.page} ${item.page}`}
                      className={cn(CELL, "relative z-10 border-primary bg-primary font-medium text-primary-foreground")}
                    >
                      {count(item.page)}
                    </span>
                  ) : (
                    <Link
                      href={auditPageHref(item.page)}
                      aria-label={`${copy.page} ${item.page}`}
                      className={cn(CELL, "relative transition-colors hover:z-10 hover:bg-accent", FOCUS, "focus-visible:z-20")}
                    >
                      {count(item.page)}
                    </Link>
                  )}
                </li>
              ),
            )}
          </ol>

          <p className="text-sm tabular-nums sm:hidden">
            {copy.page} {count(page)} {copy.of} {count(totalPages)}
          </p>

          <Step to={page < totalPages ? page + 1 : null} direction="next" />
        </nav>
      ) : null}
    </div>
  );
}
