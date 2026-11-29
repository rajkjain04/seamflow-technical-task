import { EyeOff } from "lucide-react";
import type { ClassificationRecord } from "@/lib/api/backend";
import { RESULTS_COPY } from "@/lib/copy.results";
import { RESULT_STAGE, seq } from "@/lib/motion";
import { EvidencePhoto } from "@/components/result/evidence-photo";
import { Stage } from "@/components/result/stage";

/**
 * The classified image in a fixed 4:3 box, so the layout never jumps. A record
 * marked sensitive arrives with no image at all and gets a neutral box instead.
 */
export function EvidenceImage({ image, alt }: { image: ClassificationRecord["image"]; alt: string }) {
  const { withheld, imageLoading: loading, imageUnavailable: unavailable } = RESULTS_COPY.result;

  if (!image) {
    return (
      <Stage delay={RESULT_STAGE.image}>
        <div
          data-anim="fade"
          className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 border border-dashed border-input bg-muted px-6 text-center"
        >
          <EyeOff data-anim="rise" style={seq(1)} aria-hidden="true" className="size-6 text-muted-foreground" strokeWidth={1.5} />
          <p data-anim="rise" style={seq(2)} className="text-sm font-medium">
            {withheld.label}
          </p>
          <p data-anim="rise" style={seq(3)} className="max-w-xs text-sm text-muted-foreground">
            {withheld.body}
          </p>
        </div>
      </Stage>
    );
  }

  return (
    <Stage delay={RESULT_STAGE.image}>
      <EvidencePhoto
        src={image.url}
        alt={alt}
        width={image.width}
        height={image.height}
        loadingLabel={loading}
        errorLabel={unavailable}
      />
    </Stage>
  );
}
