import type { Metadata } from "next";
import { ImageUp } from "lucide-react";
import { COPY } from "@/lib/copy";
import { DemoBanner } from "@/components/site/demo-banner";

export const metadata: Metadata = { title: COPY.classify.title };

export default function ClassifyPage() {
  const { classify } = COPY;

  return (
    <section className="flex-1 bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{classify.eyebrow}</p>
        <h1 className="mt-4 text-4xl font-medium leading-none tracking-tight md:text-5xl">{classify.h1}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{classify.subhead}</p>

        <div className="mt-10 space-y-4">
          <DemoBanner />

          {/* Inert until the classifier is connected: no input, no handler, nothing uploads. */}
          <div
            aria-disabled="true"
            className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 border border-dashed border-input bg-muted px-6 text-center"
          >
            <ImageUp aria-hidden="true" className="size-8 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-base font-medium text-muted-foreground">{classify.dropzone.prompt}</p>
            <p className="font-mono text-xs text-muted-foreground">{classify.dropzone.formats}</p>
          </div>

          <p role="status" className="flex items-start gap-3 border border-border px-4 py-3 text-sm">
            <span className="mt-0.5 shrink-0 border border-foreground px-1.5 py-0.5 font-mono text-[0.6875rem] uppercase tracking-wider">
              {classify.notConnected.label}
            </span>
            <span className="text-muted-foreground">{classify.notConnected.body}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
