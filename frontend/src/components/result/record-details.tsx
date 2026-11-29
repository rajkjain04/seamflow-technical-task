import type { ClassificationRecord } from "@/lib/api/backend";
import { cn } from "@/lib/utils";
import { RESULTS_COPY } from "@/lib/copy.results";
import { CopyButton } from "@/components/result/copy-button";
import { formatIsoUtc, formatLatency, recordHandle, shortSha } from "@/components/result/record-format";

function Row({ label, wide = false, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-1 border-b border-r border-border px-4 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-center sm:gap-4",
        wide && "lg:col-span-2",
      )}
    >
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 font-mono text-sm tabular-nums">{children}</dd>
    </div>
  );
}

/** What is needed to trace the answer: when, how long it took, which exact image, which versions of the rules. */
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
      <Row label={labels.latency}>{formatLatency(record.latency_ms)}</Row>
      <Row label={labels.source}>{record.source}</Row>
      <Row label={labels.fingerprint}>
        {image ? (
          <span className="flex flex-wrap items-center gap-2">
            <span title={image.sha256}>{shortSha(image.sha256)}</span>
            <CopyButton
              value={image.sha256}
              label={copy.copyFingerprint}
              copiedLabel={copy.copied.fingerprint}
              failedLabel={copy.copyFailed}
              className="h-7 px-2 font-sans text-xs"
            />
          </span>
        ) : (
          labels.none
        )}
      </Row>
      <Row label={labels.dimensions}>{image ? `${image.width} × ${image.height} px` : labels.none}</Row>
      <Row label={labels.prompt}>
        <span className="break-all">{record.prompt_version}</span>
      </Row>
      <Row label={labels.schema}>
        <span className="break-all">{record.schema_version}</span>
      </Row>
      {/* Nine rows in two columns: the last spans both, so the grid closes without an empty cell. */}
      <Row label={labels.policy} wide>
        <span className="break-all">{record.policy_version}</span>
      </Row>
    </dl>
  );
}
