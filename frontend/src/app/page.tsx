import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { COPY } from "@/lib/copy";
import { FEATURES } from "@/lib/features";
import { VerdictStamp } from "@/components/shared/verdict-stamp";

export default function OverviewPage() {
  const { landing } = COPY;

  return (
    <section className="dark flex flex-1 items-center bg-background text-foreground">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16 lg:px-8 lg:py-32">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{landing.eyebrow}</p>
          <h1 className="mt-6 max-w-3xl text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            {landing.h1}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{landing.subhead}</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href="/classify"
              className="inline-flex h-12 items-center gap-2 bg-brand px-6 text-base font-medium text-black transition-colors hover:bg-brand/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              {landing.cta.primary}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <p className="text-sm text-muted-foreground">
              {FEATURES.samples ? landing.cta.noteWithSamples : landing.cta.note}
            </p>
          </div>
        </div>

        <div className="border border-border bg-card text-card-foreground">
          <p className="border-b border-border px-6 py-4 text-xs uppercase tracking-wider text-muted-foreground">
            {landing.results.eyebrow}
          </p>
          <ul>
            <li className="border-b border-border px-6 py-6">
              <VerdictStamp verdict="hot_dog" size="lg" />
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{COPY.verdictNote.hot_dog}</p>
            </li>
            <li className="px-6 py-6">
              <VerdictStamp verdict="not_hot_dog" size="lg" />
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{COPY.verdictNote.not_hot_dog}</p>
            </li>
          </ul>
          <p className="border-t border-border px-6 py-4 font-mono text-xs text-muted-foreground">
            {landing.results.caption}
          </p>
        </div>
      </div>
    </section>
  );
}
