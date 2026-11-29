import type { Stats } from "@/lib/api/backend";
import { RESULTS_COPY } from "@/lib/copy.results";
import { formatLatency } from "@/components/result/record-format";

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-r border-border px-4 py-5">
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-2 font-mono text-3xl tabular-nums">{value}</dd>
    </div>
  );
}

/** Three live figures from `/api/stats`. `null` means the figures could not be read: show dashes, not zeros. */
export function StatTiles({ stats }: { stats: Stats | null }) {
  const { tiles } = RESULTS_COPY.audit;
  const share = stats && stats.total > 0 ? `${Math.round((stats.hot_dog / stats.total) * 100)}%` : tiles.none;
  const median = stats?.median_latency_ms != null ? formatLatency(stats.median_latency_ms) : tiles.none;

  return (
    <dl className="grid grid-cols-1 border-l border-t border-border sm:grid-cols-3">
      <Tile label={tiles.total} value={stats ? stats.total.toLocaleString("en-GB") : tiles.none} />
      <Tile label={tiles.hotDogShare} value={share} />
      <Tile label={tiles.median} value={median} />
    </dl>
  );
}
