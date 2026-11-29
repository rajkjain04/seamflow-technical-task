import type { ReactNode } from "react";
import type { Stats } from "@/lib/api/backend";
import { RESULTS_COPY } from "@/lib/copy.results";
import { rise } from "@/components/audit/audit-table";
import { CountUp } from "@/components/audit/count-up";

const STEP_MS = 45;

function Tile({ label, value, order }: { label: string; value: ReactNode; order: number }) {
  return (
    <div className="rise-in border-b border-r border-border px-4 py-5" style={rise(order)}>
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-2 font-mono text-3xl tabular-nums">{value}</dd>
    </div>
  );
}

export function StatTiles({ stats }: { stats: Stats | null }) {
  const { tiles } = RESULTS_COPY.audit;
  const share = stats && stats.total > 0 ? Math.round((stats.hot_dog / stats.total) * 100) : null;
  const median = stats?.median_latency_ms != null ? stats.median_latency_ms / 1000 : null;

  return (
    <dl className="grid grid-cols-1 border-l border-t border-border sm:grid-cols-3">
      <Tile label={tiles.total} value={stats ? <CountUp value={stats.total} /> : tiles.none} order={0} />
      <Tile
        label={tiles.hotDogShare}
        value={share != null ? <CountUp value={share} suffix="%" delayMs={STEP_MS} /> : tiles.none}
        order={1}
      />
      <Tile
        label={tiles.median}
        value={median != null ? <CountUp value={median} decimals={1} suffix=" s" delayMs={2 * STEP_MS} /> : tiles.none}
        order={2}
      />
    </dl>
  );
}
