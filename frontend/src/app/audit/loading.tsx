import { RESULTS_COPY } from "@/lib/copy.results";
import { Skeleton } from "@/components/ui/skeleton";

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
        <div className="mt-10 grid grid-cols-1 gap-px sm:grid-cols-3">
          {Object.values(copy.tiles)
            .slice(0, 3)
            .map((label) => (
              <Skeleton key={label} className="h-24 w-full" />
            ))}
        </div>
        <div className="mt-10 space-y-px">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-[4.5rem] w-full" />
          ))}
        </div>
      </div>
    </section>
  );
}
