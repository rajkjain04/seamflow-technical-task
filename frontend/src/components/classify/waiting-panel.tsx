"use client";

import { useEffect, useState } from "react";
import { Check, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CLASSIFY_COPY, clock, imageFacts } from "@/lib/copy.classify";

export type WaitingStage = "preparing" | "assessing" | "opening";
export type ImageFacts = { width: number; height: number; bytes: number };

const SLOW_AFTER_S = 8;
const VERY_SLOW_AFTER_S = 15;

/**
 * Replaces the drop area while a classification runs. The timer is real
 * elapsed time; there is no progress bar because there is no real progress
 * to report beyond the two stages.
 */
export function WaitingPanel({
  stage,
  previewUrl,
  label,
  facts,
  startedAt,
  onCancel,
}: {
  stage: WaitingStage;
  previewUrl: string;
  label: string;
  facts: ImageFacts | null;
  /** `performance.now()` at the moment the user started. */
  startedAt: number;
  onCancel: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsed(Math.max(0, Math.floor((performance.now() - startedAt) / 1000)));
    }, 250);
    return () => window.clearInterval(id);
  }, [startedAt]);

  const { waiting } = CLASSIFY_COPY;
  const prepared = stage !== "preparing";
  const opening = stage === "opening";
  const note = opening ? null : elapsed >= VERY_SLOW_AFTER_S ? waiting.verySlow : elapsed >= SLOW_AFTER_S ? waiting.slow : null;

  return (
    <div data-testid="waiting" data-stage={stage} className="border border-border">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted lg:aspect-[2/1]">
        {/* A blob or sample URL chosen by the user: plain <img>, no optimisation pipeline. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewUrl}
          alt={waiting.previewAlt}
          draggable={false}
          className="absolute inset-0 size-full object-contain"
        />
        {!opening && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1/4 animate-scan border-b-2 border-brand bg-gradient-to-b from-transparent to-brand/25 motion-reduce:hidden"
          />
        )}
      </div>

      <div className="border-t border-border px-4 py-4 sm:px-5">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{waiting.heading}</p>
          <p className="font-mono text-xs tabular-nums text-muted-foreground" aria-hidden="true">
            {waiting.elapsed} {clock(elapsed)}
          </p>
        </div>
        <p className="mt-1 truncate font-mono text-xs text-muted-foreground" title={label}>
          {label}
        </p>

        <div role="status" aria-live="polite">
          <ol className="mt-4 space-y-2 text-sm">
            <Stage done={prepared} active={!prepared}>
              <span>{prepared ? waiting.prepared : waiting.preparing}</span>
              {prepared && facts && (
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {imageFacts(facts.width, facts.height, facts.bytes)}
                </span>
              )}
            </Stage>
            <Stage done={opening} active={stage === "assessing"} pending={!prepared}>
              <span>{opening ? waiting.assessed : waiting.assessing}</span>
            </Stage>
            {opening && (
              <Stage done={false} active>
                <span>{waiting.opening}</span>
              </Stage>
            )}
          </ol>
          {note && <p className="mt-4 text-sm text-muted-foreground">{note}</p>}
        </div>

        {!opening && (
          <Button type="button" variant="outline" size="lg" className="mt-5 px-4 text-sm" onClick={onCancel}>
            {waiting.cancel}
          </Button>
        )}
      </div>
    </div>
  );
}

function Stage({
  done,
  active,
  pending = false,
  children,
}: {
  done: boolean;
  active: boolean;
  pending?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className={pending ? "flex items-start gap-3 text-muted-foreground" : "flex items-start gap-3"}>
      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
        {done ? (
          <Check className="size-4 text-brand-strong" strokeWidth={2.5} />
        ) : active ? (
          <LoaderCircle className="size-4 animate-spin text-muted-foreground motion-reduce:animate-none" />
        ) : (
          <span className="size-1.5 bg-input" />
        )}
      </span>
      <span className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">{children}</span>
    </li>
  );
}
