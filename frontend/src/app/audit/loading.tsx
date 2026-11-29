import { RESULTS_COPY } from "@/lib/copy.results";
import { AuditTableSkeleton, PaginationSkeleton, StatTilesSkeleton } from "@/components/audit/audit-skeleton";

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
