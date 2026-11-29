import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, RotateCw, X } from "lucide-react";
import { getStats, listClassifications } from "@/lib/api/backend";
import { RESULTS_COPY } from "@/lib/copy.results";
import { AuditTable } from "@/components/audit/audit-table";
import { StatTiles } from "@/components/audit/stat-tiles";
import { formatIsoUtc } from "@/components/result/record-format";

export const metadata: Metadata = { title: RESULTS_COPY.audit.title, description: RESULTS_COPY.audit.body };

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

const PAGE_SIZE = 25;
const BUTTON =
  "inline-flex h-10 items-center gap-2 bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong";
const QUIET_BUTTON =
  "inline-flex h-10 items-center gap-2 border border-input px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong";

/** Only a value that parses as a date is passed on: anything else means the first page. */
function readBefore(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && !Number.isNaN(new Date(raw).getTime()) ? raw : undefined;
}

export default async function AuditPage({ searchParams }: Props) {
  await connection(); // per request: never prerendered, never cached
  const before = readBefore((await searchParams).before);
  const [list, stats] = await Promise.all([listClassifications({ limit: PAGE_SIZE, before }), getStats()]);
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
          {list.kind === "unavailable" ? (
            <div>
              <div role="alert" className="border border-destructive px-4 py-4">
                <p className="flex items-center gap-2 text-base font-medium text-destructive">
                  <X aria-hidden="true" className="size-4" strokeWidth={2.5} />
                  {copy.unavailable.heading}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{copy.unavailable.body}</p>
              </div>
              {/* A plain link, so the retry is a full request and not a cached client transition. */}
              <a href="/audit" className={`${BUTTON} mt-6`}>
                <RotateCw aria-hidden="true" className="size-4" strokeWidth={2} />
                {copy.unavailable.action}
              </a>
            </div>
          ) : list.page.items.length === 0 ? (
            <div className="border border-dashed border-input px-6 py-14 text-center">
              <p className="text-xl font-medium">{copy.empty.heading}</p>
              <p className="mt-2 text-base text-muted-foreground">{copy.empty.body}</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link href="/classify" className={BUTTON}>
                  {copy.empty.action}
                </Link>
                {before ? (
                  <Link href="/audit" className={QUIET_BUTTON}>
                    {copy.newest}
                  </Link>
                ) : null}
              </div>
            </div>
          ) : (
            <>
              {before ? (
                <p className="mb-4 text-sm text-muted-foreground">
                  {copy.viewing}{" "}
                  <time dateTime={before} className="font-mono tabular-nums">
                    {formatIsoUtc(before)}
                  </time>
                  .
                </p>
              ) : null}
              <AuditTable items={list.page.items} />
              {before || list.page.next_before ? (
                <nav aria-label={copy.title} className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  {before ? (
                    <Link href="/audit" className={QUIET_BUTTON}>
                      {copy.newest}
                    </Link>
                  ) : (
                    <span />
                  )}
                  {list.page.next_before ? (
                    <Link
                      href={`/audit?before=${encodeURIComponent(list.page.next_before)}`}
                      className={QUIET_BUTTON}
                      rel="next"
                    >
                      {copy.older}
                      <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2} />
                    </Link>
                  ) : null}
                </nav>
              ) : null}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
