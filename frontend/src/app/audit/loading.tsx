import { RESULTS_COPY } from "@/lib/copy.results";
import { AuditTableSkeleton, PaginationSkeleton, StatTilesSkeleton } from "@/components/audit/audit-skeleton";

/** The audit page while its data loads, inside the same layout (header included). Laid out exactly like page.tsx, so nothing jumps. */
export default function AuditLoading() {
  const copy = RESULTS_COPY.audit;

  return (
    <div aria-busy="true">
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
  );
}
