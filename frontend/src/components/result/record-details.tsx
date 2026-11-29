import type { ClassificationRecord } from "@/lib/api/backend";
import { RESULTS_COPY } from "@/lib/copy.results";
import { formatIsoUtc, formatLatency, recordHandle } from "@/components/result/record-format";

/** In the two-column layout an odd last row spans both columns, so the grid never ends in an empty cell. */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-r border-border px-4 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-center sm:gap-4 lg:last:odd:col-span-2">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 font-mono text-sm tabular-nums">{children}</dd>
    </div>
  );
}

/** Everything needed to trace the answer: when, which model, and which versions of the prompt, schema and policy. */
export function RecordDetails({ record }: { record: ClassificationRecord }) {
  const copy = RESULTS_COPY.result;
  const labels = copy.record;
  const { image } = record;

  return (
    <dl className="grid grid-cols-1 border-l border-t border-border lg:grid-cols-2">
      <Row label={labels.id}>
        <span title={record.id}>{recordHandle(record.id)}</span>
      </Row>
      <Row label={labels.classified}>
        <time dateTime={record.created_at}>{formatIsoUtc(record.created_at)}</time>
      </Row>
      <Row label={labels.model}>
        <span className="break-all">{record.model}</span>
      </Row>
      <Row label={labels.latency}>{formatLatency(record.latency_ms)}</Row>
      <Row label={labels.dimensions}>{image ? `${image.width} × ${image.height} px` : labels.none}</Row>
      <Row label={labels.prompt}>
        <span className="break-all">{record.prompt_version}</span>
      </Row>
      <Row label={labels.schema}>
        <span className="break-all">{record.schema_version}</span>
      </Row>
      <Row label={labels.policy}>
        <span className="break-all">{record.policy_version}</span>
      </Row>
      <Row label={labels.source}>{record.source}</Row>
    </dl>
  );
}
