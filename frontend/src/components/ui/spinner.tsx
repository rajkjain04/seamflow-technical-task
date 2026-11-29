import { cn } from "@/lib/utils";

/**
 * Ring spinner: a faint full track with a rotating quarter arc in `currentColor`.
 * Decorative only; pair it with visible text or an sr-only status message.
 */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      data-slot="spinner"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("size-4 shrink-0 animate-spin [animation-duration:0.9s]", className)}
      {...props}
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.15" strokeWidth="2.5" />
      <path d="M21.5 12A9.5 9.5 0 0 0 12 2.5" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  );
}

export { Spinner };
