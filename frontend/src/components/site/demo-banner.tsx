import { Info } from "lucide-react";
import { COPY } from "@/lib/copy";
import { FEATURES } from "@/lib/features";

/** Shown wherever an image can be uploaded: results are public, and the user is told before uploading. */
export function DemoBanner() {
  return (
    <div role="note" className="flex items-start gap-3 border border-border bg-secondary px-4 py-3 text-sm text-secondary-foreground">
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-strong" />
      <p>{FEATURES.auditLog ? COPY.demoBannerWithAuditLog : COPY.demoBanner}</p>
    </div>
  );
}
