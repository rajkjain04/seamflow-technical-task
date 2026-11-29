import { cn } from "@/lib/utils";
import { LoadingImage } from "@/components/shared/loading-image";
import "./evidence-photo.css";

const TICK = "absolute size-3 border-brand";

export function EvidencePhoto({
  src,
  alt,
  width,
  height,
  loadingLabel,
  thumb,
  errorLabel,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  thumb: string | null;
  loadingLabel: string;
  errorLabel: string;
}) {
  return (
    <div
      data-anim="fade"
      className="evidence-frame relative aspect-[4/3] w-full overflow-hidden border border-border bg-secondary"
    >
      <LoadingImage
        src={src}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        loadingLabel={loadingLabel}
        errorLabel={errorLabel}
        className="absolute inset-0 size-full object-contain"
      />
      <div aria-hidden="true" className="evidence-wait pointer-events-none absolute inset-0 overflow-hidden">
        {thumb && (
          // eslint-disable-next-line @next/next/no-img-element -- an inline data URI: there is nothing to optimise
          <img
            src={`data:image/jpeg;base64,${thumb}`}
            alt=""
            className="absolute -left-20 -top-20 size-[calc(100%+10rem)] max-w-none object-cover blur-2xl"
          />
        )}
        <span className="absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-white/25 to-transparent motion-reduce:hidden" />
        <span className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden">
          <span className="block h-full w-1/3 animate-indeterminate bg-brand" />
        </span>
      </div>
      <div aria-hidden="true" data-anim="scan" className="evidence-ticks pointer-events-none absolute inset-2">
        <span className={cn(TICK, "left-0 top-0 border-l-2 border-t-2")} />
        <span className={cn(TICK, "right-0 top-0 border-r-2 border-t-2")} />
        <span className={cn(TICK, "bottom-0 left-0 border-b-2 border-l-2")} />
        <span className={cn(TICK, "bottom-0 right-0 border-b-2 border-r-2")} />
      </div>
      <div aria-hidden="true" data-anim="scan" className="evidence-scan pointer-events-none absolute inset-0" />
    </div>
  );
}
