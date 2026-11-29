import type { Metadata } from "next";
import { connection } from "next/server";
import { Check, X } from "lucide-react";
import { getHealth, hasBackendBinding } from "@/lib/api/backend";
import { COPY } from "@/lib/copy";
import { formatUtc, shortCommit } from "@/lib/format";
import { Row, State, type Tone } from "@/components/status/status-parts";

export const metadata: Metadata = { title: COPY.status.title };

/** Results ease in over the loading state instead of snapping into place. */
const REVEAL = "animate-in fade-in slide-in-from-bottom-1 duration-500 ease-out fill-mode-both";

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
          <div role="alert" className={`mt-10 border border-destructive px-4 py-4 ${REVEAL}`}>
            <p className="flex items-center gap-2 text-base font-medium text-destructive">
              <X aria-hidden="true" className="size-4" strokeWidth={2.5} />
              {status.unreachable.heading}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {status.unreachable.body} {status.unreachable.reason[result.reason]}
            </p>
          </div>
        ) : !result.health.ok ? (
          <p role="status" className={`mt-10 border border-brand-strong px-4 py-3 text-sm text-muted-foreground ${REVEAL}`}>
            {status.degraded}
          </p>
        ) : (
          <div role="status" className={`mt-10 border border-foreground px-4 py-4 ${REVEAL}`}>
            <p className="flex items-center gap-2 text-base font-medium">
              <Check aria-hidden="true" className="size-4" strokeWidth={2.5} />
              {status.operational.heading}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{status.operational.body}</p>
          </div>
        )}

        <dl className={`mt-10 border border-border ${REVEAL}`}>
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
