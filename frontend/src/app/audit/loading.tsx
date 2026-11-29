import { RESULTS_COPY } from "@/lib/copy.results";
import { AuditTableSkeleton, PaginationSkeleton, StatTilesSkeleton } from "@/components/audit/audit-skeleton";

/** The audit page while its data loads. Laid out exactly like page.tsx, so nothing jumps when the records arrive. */
export default function AuditLoading() {
  const copy = RESULTS_COPY.audit;

  return (
    <section className="flex-1 bg-background text-foreground" aria-busy="true">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{copy.eyebrow}</p>
        <h1 className="mt-4 text-4xl font-medium leading-none tracking-tight text-balance md:text-5xl">{copy.h1}</h1>
        <p className="mt-4 max-w-[70ch] text-lg text-muted-foreground">{copy.body}</p>
        <p role="status" className="sr-only">
          {copy.loading}
        </p>

        <div className="mt-10">
          <StatTilesSkeleton />
        </div>

        <div className="mt-10">
          <AuditTableSkeleton />
          <PaginationSkeleton />
        </div>
      </div>
    </section>
  );
}
