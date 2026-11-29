"use client";

import { ArrowRight } from "lucide-react";
import { COPY } from "@/lib/copy";
import { CLASSIFY_COPY } from "@/lib/copy.classify";
import { SAMPLE_SLUGS, sampleThumbUrl, type SampleSlug } from "@/components/classify/samples";

/** Six one-click samples. Each click is a live classification and stores a real result. */
export function SampleGallery({
  disabled,
  onPick,
  className,
}: {
  disabled: boolean;
  onPick: (slug: SampleSlug) => void;
  className?: string;
}) {
  const { samples } = COPY.classify;

  return (
    <section aria-labelledby="samples-heading" className={className}>
      <h2 id="samples-heading" className="text-2xl font-medium leading-tight tracking-tight">
        {samples.heading}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">{samples.body}</p>

      <ul className="mt-6 grid grid-cols-2 border-l border-t border-border sm:grid-cols-3 lg:grid-cols-6">
        {SAMPLE_SLUGS.map((slug) => {
          const item = CLASSIFY_COPY.samples.items[slug];
          return (
            <li key={slug} className="border-b border-r border-border">
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPick(slug)}
                data-sample={slug}
                className="group flex w-full flex-col text-left transition-colors hover:bg-accent focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="relative block aspect-[4/3] w-full overflow-hidden bg-muted">
                  {/* Static 480 px thumbnails from /public: plain <img>, no optimisation quota used. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sampleThumbUrl(slug)}
                    alt={item.alt}
                    width={480}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="absolute inset-0 size-full object-cover"
                  />
                </span>
                <span className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <span className="min-w-0 truncate text-sm font-medium">{item.label}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
