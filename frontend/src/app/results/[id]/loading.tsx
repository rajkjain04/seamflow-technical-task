import { RESULTS_COPY } from "@/lib/copy.results";
import { Skeleton } from "@/components/ui/skeleton";

export default function ResultLoading() {
  const copy = RESULTS_COPY.result;

  return (
    <section className="flex-1 bg-background text-foreground" aria-busy="true">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 md:pb-20 lg:px-8">
        <p role="status" className="sr-only">
          {copy.loading}
        </p>
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-8 w-24" />
        </div>
        <div className="mt-10 md:mt-14">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{copy.eyebrow}</p>
          <Skeleton className="mt-4 h-16 w-64 sm:h-20 sm:w-96" />
          <Skeleton className="mt-4 h-6 w-full max-w-md" />
        </div>
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
          <Skeleton className="aspect-[4/3] w-full" />
          <div className="space-y-10">
            <Skeleton className="h-56 w-full" />
            <Skeleton className="h-72 w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
