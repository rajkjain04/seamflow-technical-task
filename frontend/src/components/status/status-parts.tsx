import { Check, Minus, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";

export type Tone = "ok" | "warn" | "error" | "neutral";

const TONE: Record<Tone, { icon: typeof Check; className: string }> = {
  ok: { icon: Check, className: "border-foreground text-foreground" },
  warn: { icon: TriangleAlert, className: "border-brand-strong text-brand-strong" },
  error: { icon: X, className: "border-destructive text-destructive" },
  neutral: { icon: Minus, className: "border-border text-muted-foreground" },
};

const PILL = "inline-flex h-7 items-center gap-1.5 border px-2 text-sm font-medium";

/** Icon plus words, never colour alone. */
export function State({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  const { icon: Icon, className } = TONE[tone];
  return (
    <span className={cn(PILL, className)}>
      <Icon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
      {children}
    </span>
  );
}

/** Same footprint as `State`, so nothing shifts when the result replaces it. */
export function PendingState({ children }: { children: React.ReactNode }) {
  return (
    <span className={cn(PILL, "border-border text-muted-foreground")}>
      <Spinner className="size-3.5" />
      {children}
    </span>
  );
}

export function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-border px-4 py-4 last:border-b-0 sm:grid-cols-[14rem_1fr] sm:items-center sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}
