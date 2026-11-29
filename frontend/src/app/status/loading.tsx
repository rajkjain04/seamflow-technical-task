import { COPY } from "@/lib/copy";
import { Skeleton } from "@/components/ui/skeleton";

const ROWS = Object.values(COPY.status.rows);

export default function StatusLoading() {
  const { status } = COPY;

  return (
    <section className="flex-1 bg-background text-foreground" aria-busy="true">
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{status.eyebrow}</p>
        <h1 className="mt-4 text-4xl font-medium leading-none tracking-tight md:text-5xl">{status.h1}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{status.subhead}</p>
        <p role="status" className="sr-only">
          {status.loading}
        </p>
        <dl className="mt-10 border border-border">
          {ROWS.map((label) => (
            <div
              key={label}
              className="grid grid-cols-1 gap-1 border-b border-border px-4 py-4 last:border-b-0 sm:grid-cols-[14rem_1fr] sm:items-center sm:gap-4"
            >
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd>
                <Skeleton className="h-7 w-32" />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
