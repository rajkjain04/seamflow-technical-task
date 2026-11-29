import { COPY } from "@/lib/copy";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { PendingState, Row, State } from "@/components/status/status-parts";

/** Value placeholder; widths roughly match the real values so the swap does not jump. */
function Placeholder({ className, delay }: { className: string; delay: number }) {
  return <Skeleton className={`h-5 bg-border/70 ${className}`} style={{ animationDelay: `${delay}ms` }} />;
}

export default function StatusLoading() {
  const { status } = COPY;
  const { rows, state, loadingState } = status;

  return (
    <section className="flex-1 bg-background text-foreground" aria-busy="true">
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{status.eyebrow}</p>
        <h1 className="mt-4 text-4xl font-medium leading-none tracking-tight md:text-5xl">{status.h1}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{status.subhead}</p>

        {/* Sits in the slot the result's alert uses, so the layout holds when the data arrives. */}
        <div role="status" className="relative mt-10 overflow-hidden border border-border px-4 py-4">
          <div className="flex items-start gap-3">
            <Spinner className="mt-0.5 size-5 text-foreground" />
            <div>
              <p className="text-base font-medium">{loadingState.heading}</p>
              <p className="mt-1 text-sm text-muted-foreground">{loadingState.body}</p>
            </div>
          </div>
          {/* Indeterminate progress: a hairline track with a sliding brand-coloured segment. */}
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-border/60">
            <div className="h-full w-1/3 animate-indeterminate bg-brand" />
          </div>
        </div>

        <dl className="mt-10 border border-border">
          <Row label={rows.frontend}>
            {/* This page rendered, so the web application is up. */}
            <State tone="ok">{state.operational}</State>
          </Row>
          <Row label={rows.backend}>
            <PendingState>{loadingState.checking}</PendingState>
          </Row>
          <Row label={rows.database}>
            <PendingState>{loadingState.checking}</PendingState>
          </Row>
          <Row label={rows.connection}>
            <Placeholder className="w-44" delay={0} />
          </Row>
          <Row label={rows.commit}>
            <Placeholder className="w-16" delay={120} />
          </Row>
          <Row label={rows.latency}>
            <Placeholder className="w-14" delay={240} />
          </Row>
          <Row label={rows.checked}>
            <Placeholder className="w-40" delay={360} />
          </Row>
        </dl>
      </div>
    </section>
  );
}
