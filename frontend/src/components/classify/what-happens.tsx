import { CLASSIFY_COPY } from "@/lib/copy.classify";

/** Server-rendered side panel: what the service does with an upload. */
export function WhatHappens() {
  const { panel } = CLASSIFY_COPY;

  return (
    <div>
      <h2 className="text-xs uppercase tracking-wider text-muted-foreground">{panel.heading}</h2>
      <ol className="mt-4 border-t border-border">
        {panel.steps.map((step) => (
          <li key={step.n} className="flex gap-4 border-b border-border py-3">
            <span className="pt-0.5 font-mono text-xs text-muted-foreground">{step.n}</span>
            <span className="text-sm">{step.body}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
