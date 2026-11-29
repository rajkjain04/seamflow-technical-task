import { EyeOff } from "lucide-react";
import type { ClassificationRecord } from "@/lib/api/backend";
import { RESULTS_COPY } from "@/lib/copy.results";

/**
 * The classified image in a fixed 4:3 box, so the layout never jumps. A record
 * marked sensitive arrives with no image at all and gets a neutral box instead.
 */
export function EvidenceImage({ image, alt }: { image: ClassificationRecord["image"]; alt: string }) {
  const { withheld } = RESULTS_COPY.result;

  if (!image) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 border border-dashed border-input bg-muted px-6 text-center">
        <EyeOff aria-hidden="true" className="size-6 text-muted-foreground" strokeWidth={1.5} />
        <p className="text-sm font-medium">{withheld.label}</p>
        <p className="max-w-xs text-sm text-muted-foreground">{withheld.body}</p>
      </div>
    );
  }

  return (
    <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden border border-border bg-secondary">
      {/* A plain <img>: the bytes come from the backend's own /api/images route, not the Next.js image optimiser. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.url}
        alt={alt}
        width={image.width}
        height={image.height}
        decoding="async"
        className="h-full w-full object-contain"
      />
    </div>
  );
}
