import type { Metadata } from "next";
import { connection } from "next/server";
import { Check, Minus, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getHealth, hasBackendBinding } from "@/lib/api/backend";
import { COPY } from "@/lib/copy";
import { formatUtc, shortCommit } from "@/lib/format";

export const metadata: Metadata = { title: COPY.status.title };

type Tone = "ok" | "warn" | "error" | "neutral";

const TONE: Record<Tone, { icon: typeof Check; className: string }> = {
  ok: { icon: Check, className: "border-foreground text-foreground" },
  warn: { icon: TriangleAlert, className: "border-brand-strong text-brand-strong" },
  error: { icon: X, className: "border-destructive text-destructive" },
  neutral: { icon: Minus, className: "border-border text-muted-foreground" },
};

/** Icon plus words, never colour alone. */
function State({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  const { icon: Icon, className } = TONE[tone];
  return (
    <span className={cn("inline-flex h-7 items-center gap-1.5 border px-2 text-sm font-medium", className)}>
      <Icon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
      {children}
    </span>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-border px-4 py-4 last:border-b-0 sm:grid-cols-[14rem_1fr] sm:items-center sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

function databaseState(db: string): { tone: Tone; label: string } {
  const { state } = COPY.status;
  if (db === "ok") return { tone: "ok", label: state.dbOk };
  if (db === "not_configured") return { tone: "warn", label: state.dbNotConfigured };
  return { tone: "error", label: state.dbError };
}

export default async function StatusPage() {
  await connection(); // per request: never prerendered, never cached
  const result = await getHealth();
  const checkedAt = formatUtc(new Date());
  const { status } = COPY;
  const { rows, state } = status;

  const backendTone: Tone = !result.reachable ? "error" : result.health.ok ? "ok" : "warn";
  const backendLabel = !result.reachable ? state.unreachable : result.health.ok ? state.operational : state.degraded;
  const database = result.reachable ? databaseState(result.health.db) : { tone: "neutral" as Tone, label: state.unknown };
  const commit = result.reachable ? shortCommit(result.health.commit) : null;

  return (
    <section className="flex-1 bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{status.eyebrow}</p>
        <h1 className="mt-4 text-4xl font-medium leading-none tracking-tight md:text-5xl">{status.h1}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{status.subhead}</p>

        {!result.reachable ? (
          <div role="alert" className="mt-10 border border-destructive px-4 py-4">
            <p className="flex items-center gap-2 text-base font-medium text-destructive">
              <X aria-hidden="true" className="size-4" strokeWidth={2.5} />
              {status.unreachable.heading}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {status.unreachable.body} {status.unreachable.reason[result.reason]}
            </p>
          </div>
        ) : !result.health.ok ? (
          <p role="status" className="mt-10 border border-brand-strong px-4 py-3 text-sm text-muted-foreground">
            {status.degraded}
          </p>
        ) : null}

        <dl className="mt-10 border border-border">
          <Row label={rows.frontend}>
            <State tone="ok">{state.operational}</State>
          </Row>
          <Row label={rows.backend}>
            <State tone={backendTone}>{backendLabel}</State>
          </Row>
          <Row label={rows.database}>
            <State tone={database.tone}>{database.label}</State>
          </Row>
          <Row label={rows.connection}>
            {hasBackendBinding() ? status.connection.binding : status.connection.local}
          </Row>
          <Row label={rows.commit}>
            <span className="font-mono tabular-nums">{commit ?? status.none}</span>
          </Row>
          <Row label={rows.latency}>
            <span className="font-mono tabular-nums">
              {result.reachable ? `${result.latencyMs} ms` : status.none}
            </span>
          </Row>
          <Row label={rows.checked}>
            <span className="font-mono tabular-nums">{checkedAt}</span>
          </Row>
        </dl>
      </div>
    </section>
  );
}
