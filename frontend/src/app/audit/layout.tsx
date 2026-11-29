import type { CSSProperties } from "react";
import { RESULTS_COPY } from "@/lib/copy.results";
import { TypedHeadline, typeOut } from "@/components/landing/typed-headline";

const copy = RESULTS_COPY.audit;
const typing = typeOut([copy.h1]);

/**
 * The audit log's frame and header. A layout, not part of the page, so it stays
 * mounted while the loading state gives way to the records and while the reader
 * moves between pages: the headline types itself out once per visit, not on
 * every page change. The intro line rises in when the typing is done.
 */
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
