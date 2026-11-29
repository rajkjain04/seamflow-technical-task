import type { CSSProperties } from "react";
import type { ClassificationRecord } from "@/lib/api/backend";
import { RESULTS_COPY } from "@/lib/copy.results";
import { seq } from "@/lib/motion";
import { formatIsoUtc, formatLatency, recordHandle } from "@/components/result/record-format";

const TIMING = { "--anim-delay": "80ms", "--anim-step": "45ms", "--anim-ms": "500ms" } as CSSProperties;

function Row({ i, label, children }: { i: number; label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-r border-border px-4 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-center sm:gap-4 lg:last:odd:col-span-2">
      <dt data-anim="rise" style={seq(i)} className="text-sm text-muted-foreground">
        {label}
      </dt>
      <dd data-anim="rise" style={seq(i)} className="min-w-0 font-mono text-sm tabular-nums">
        {children}
      </dd>
    </div>
  );
}

export function RecordDetails({ record }: { record: ClassificationRecord }) {
  const copy = RESULTS_COPY.result;
  const labels = copy.record;
  const { image } = record;

  return (
    <dl data-anim="fade" style={TIMING} className="grid grid-cols-1 border-l border-t border-border lg:grid-cols-2">
      <Row i={1} label={labels.id}>
        <span title={record.id}>{recordHandle(record.id)}</span>
      </Row>
      <Row i={2} label={labels.classified}>
        <time dateTime={record.created_at}>{formatIsoUtc(record.created_at)}</time>
      </Row>
      <Row i={3} label={labels.latency}>
        {formatLatency(record.latency_ms)}
      </Row>
      <Row i={4} label={labels.dimensions}>
        {image ? `${image.width} × ${image.height} px` : labels.none}
      </Row>
    </dl>
  );
}
