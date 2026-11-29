import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { RotateCw, X } from "lucide-react";
import { getStats, listClassifications, MAX_AUDIT_PAGE } from "@/lib/api/backend";
import { RESULTS_COPY } from "@/lib/copy.results";
import { auditPageHref } from "@/lib/pagination";
import { AuditTable, rise } from "@/components/audit/audit-table";
import { Pagination } from "@/components/audit/pagination";
import { StatTiles } from "@/components/audit/stat-tiles";

export const metadata: Metadata = { title: RESULTS_COPY.audit.title, description: RESULTS_COPY.audit.body };

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

const PAGE_SIZE = 10;
const BUTTON =
  "inline-flex h-10 items-center gap-2 bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong";

/** `?page=`: absent means 1; a whole number from 1 to the backend's maximum is used; anything else is `null`. */
function readPage(value: string | string[] | undefined): number | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === undefined) return 1;
  if (!/^[1-9][0-9]{0,5}$/.test(raw)) return null; // no signs, decimals, exponents or leading zeros
  const page = Number(raw);
  return page <= MAX_AUDIT_PAGE ? page : null;
}

export default async function AuditPage({ searchParams }: Props) {
  await connection(); // per request: never prerendered, never cached
  const page = readPage((await searchParams).page);
  if (page === null) redirect(auditPageHref(1));

  const [list, stats] = await Promise.all([listClassifications({ page, pageSize: PAGE_SIZE }), getStats()]);

  // Past the last page (an old link, or a hand-typed number): go to the last page that exists.
  if (list.kind === "ok" && page > Math.max(list.page.total_pages, 1)) redirect(auditPageHref(list.page.total_pages));

  const copy = RESULTS_COPY.audit;

  return (
    <section className="flex-1 bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{copy.eyebrow}</p>
        <h1 className="mt-4 text-4xl font-medium leading-none tracking-tight text-balance md:text-5xl">{copy.h1}</h1>
        <p className="mt-4 max-w-[70ch] text-lg text-muted-foreground">{copy.body}</p>

        <div className="mt-10">
          <StatTiles stats={stats.kind === "ok" ? stats.stats : null} />
        </div>

        <div className="mt-10">
          {/* Whatever fills this slot arrives straight after the three stat tiles (0–2). */}
          {list.kind === "unavailable" ? (
            <div className="rise-in" style={rise(3)}>
              <div role="alert" className="border border-destructive px-4 py-4">
                <p className="flex items-center gap-2 text-base font-medium text-destructive">
                  <X aria-hidden="true" className="size-4" strokeWidth={2.5} />
                  {copy.unavailable.heading}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{copy.unavailable.body}</p>
              </div>
              {/* A plain link, so the retry is a full request and not a cached client transition. */}
              <a href={auditPageHref(page)} className={`${BUTTON} mt-6`}>
                <RotateCw aria-hidden="true" className="size-4" strokeWidth={2} />
                {copy.unavailable.action}
              </a>
            </div>
          ) : list.page.items.length === 0 ? (
            <div className="rise-in border border-dashed border-input px-6 py-14 text-center" style={rise(3)}>
              <p className="text-xl font-medium">{copy.empty.heading}</p>
              <p className="mt-2 text-base text-muted-foreground">{copy.empty.body}</p>
              <div className="mt-6 flex justify-center">
                <Link href="/classify" className={BUTTON}>
                  {copy.empty.action}
                </Link>
              </div>
            </div>
          ) : (
            <>
              <AuditTable items={list.page.items} />
              <Pagination
                page={page}
                pageSize={list.page.page_size}
                total={list.page.total}
                totalPages={list.page.total_pages}
                shown={list.page.items.length}
                riseOrder={4 + list.page.items.length} // after the table header (3) and its rows (4 on)
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
