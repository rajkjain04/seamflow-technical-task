import Link from "next/link";
import { cn } from "@/lib/utils";
import { COPY } from "@/lib/copy";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${COPY.brand.name}: ${COPY.nav.overview}`}
      className={cn("inline-flex items-center gap-2 text-sm font-semibold tracking-[0.18em]", className)}
    >
      <span aria-hidden="true" className="block h-3 w-1.5 bg-brand" />
      {COPY.brand.name}
    </Link>
  );
}
