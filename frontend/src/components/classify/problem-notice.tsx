"use client";

import { useEffect, useState } from "react";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CLASSIFY_COPY, retryInLabel } from "@/lib/copy.classify";

/**
 * Why there is no result, and what to do next. Mount it with a fresh `key`
 * for each new problem so the countdown starts from the new wait.
 */
export function ProblemNotice({
  message,
  canRetry,
  retryAfterSeconds,
  onRetry,
  onChooseAnother,
}: {
  message: string;
  canRetry: boolean;
  /** From the `Retry-After` header of a 429; the retry button stays off until it has passed. */
  retryAfterSeconds: number | null;
  onRetry: () => void;
  onChooseAnother: () => void;
}) {
  const [left, setLeft] = useState(retryAfterSeconds ?? 0);

  useEffect(() => {
    if (!retryAfterSeconds) return;
    const until = performance.now() + retryAfterSeconds * 1000;
    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((until - performance.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) window.clearInterval(id);
    }, 250);
    return () => window.clearInterval(id);
  }, [retryAfterSeconds]);

  const { problem } = CLASSIFY_COPY;

  return (
    <div
      role="alert"
      data-testid="problem"
      className="mb-4 flex items-start gap-3 border border-destructive bg-background px-4 py-4"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-wider text-destructive">{problem.heading}</p>
        <p className="mt-1 text-sm text-foreground">{message}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {canRetry && (
            <Button
              type="button"
              size="lg"
              className="px-4 text-sm tabular-nums"
              disabled={left > 0}
              onClick={onRetry}
              data-testid="retry"
            >
              {left > 0 ? retryInLabel(left) : problem.retry}
            </Button>
          )}
          <Button type="button" variant="outline" size="lg" className="px-4 text-sm" onClick={onChooseAnother}>
            {problem.chooseAnother}
          </Button>
        </div>
      </div>
    </div>
  );
}
