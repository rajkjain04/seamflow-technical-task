import type { CSSProperties } from "react";
import { RESULTS_COPY } from "@/lib/copy.results";
import { TypedHeadline, typeOut } from "@/components/landing/typed-headline";

const copy = RESULTS_COPY.audit;
const typing = typeOut([copy.h1]);

export default function AuditLayout({ children }: { children: React.ReactNode }) {
  return (
    <section className="flex-1 bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{copy.eyebrow}</p>
        <TypedHeadline
          typing={typing}
          className="mt-4 text-4xl font-medium leading-none tracking-tight text-balance md:text-5xl"
        />
        <p
          className="rise-in mt-4 max-w-[70ch] text-lg text-muted-foreground"
          style={{ animationDelay: `${typing.doneAt}ms` } as CSSProperties}
        >
          {copy.body}
        </p>
        {children}
      </div>
    </section>
  );
}
