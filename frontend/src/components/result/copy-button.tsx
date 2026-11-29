"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Check, Copy, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";

type State = "idle" | "copied" | "failed";

/** The tick answers the click at once, whatever stage the button sits in and whenever that stage was due. */
const POP = { "--stage-delay": "0ms", "--anim-delay": "0ms", "--anim-ms": "300ms" } as CSSProperties;

/**
 * Copies `value` to the clipboard, or the current page address when `value` is
 * omitted. The label itself changes for two seconds, so the confirmation is
 * read out and visible without a toast.
 */
export function CopyButton({
  value,
  label,
  copiedLabel,
  failedLabel,
  icon = "copy",
  className,
}: {
  value?: string;
  label: string;
  copiedLabel: string;
  failedLabel: string;
  icon?: "copy" | "link";
  className?: string;
}) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    let next: State = "copied";
    try {
      await navigator.clipboard.writeText(value ?? window.location.href);
    } catch {
      next = "failed";
    }
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  }

  const copied = state === "copied";
  const Icon = copied ? Check : icon === "link" ? Link2 : Copy;

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 border px-2.5 text-sm font-medium hover:bg-accent",
        // The press is a transform, so the button keeps its place and its width.
        "transition-[background-color,border-color,scale] duration-150 ease-out active:scale-[0.97]",
        copied ? "border-foreground" : "border-input",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong",
        className,
      )}
    >
      {/* Keyed, so the tick is a new element each time and its entrance plays again. */}
      <Icon
        key={copied ? "copied" : "idle"}
        data-anim={copied ? "pop" : undefined}
        style={copied ? POP : undefined}
        aria-hidden="true"
        className="size-3.5"
        strokeWidth={2}
      />
      <span aria-live="polite">{copied ? copiedLabel : state === "failed" ? failedLabel : label}</span>
    </button>
  );
}
