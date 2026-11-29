import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { COPY, type Verdict } from "@/lib/copy";

/**
 * The two results, and the only two. Icon plus words, never colour alone.
 * Not Hot Dog is a result, not a failure, so it is never red.
 */
export function VerdictStamp({
  verdict,
  size = "md",
  className,
}: {
  verdict: Verdict;
  size?: "md" | "lg";
  className?: string;
}) {
  const Icon = verdict === "hot_dog" ? Check : X;
  return (
    <span
      data-verdict={verdict}
      className={cn(
        "inline-flex items-center gap-2 border font-medium uppercase tracking-wider",
        size === "lg" ? "h-12 px-5 text-base" : "h-9 px-3 text-sm",
        verdict === "hot_dog"
          ? "border-brand bg-brand text-black"
          : "border-foreground bg-transparent text-foreground",
        className,
      )}
    >
      <Icon aria-hidden="true" className={size === "lg" ? "size-5" : "size-4"} strokeWidth={2.5} />
      {COPY.verdict[verdict]}
    </span>
  );
}
