"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { COPY } from "@/lib/copy";
import { CLASSIFY_COPY } from "@/lib/copy.classify";
import { SAMPLE_SLUGS, sampleThumbUrl, type SampleSlug } from "@/components/classify/samples";
import { LoadingImage } from "@/components/shared/loading-image";

const REVEAL_AMOUNT = 0.25;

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
  const listRef = useRef<HTMLUListElement>(null);
  const [armed, setArmed] = useState(false);
  const [revealed, setRevealed] = useState<Partial<Record<SampleSlug, number>>>({});

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const seen: Partial<Record<SampleSlug, number>> = {};
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const slug = el.dataset.slug as SampleSlug;
          seen[slug] = el.offsetWidth > 0 ? Math.round(el.offsetLeft / el.offsetWidth) : 0;
          observer.unobserve(el);
        }
        if (Object.keys(seen).length > 0) setRevealed((prev) => ({ ...prev, ...seen }));
      },
      { threshold: REVEAL_AMOUNT },
    );
    for (const el of list.children) observer.observe(el);
    setArmed(true);
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="samples-heading" className={className}>
      <h2 id="samples-heading" className="text-2xl font-medium leading-tight tracking-tight">
        {samples.heading}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">{samples.body}</p>

      <ul
        ref={listRef}
        data-reveal-list=""
        data-armed={armed ? "" : undefined}
        className="mt-6 grid grid-cols-2 border-l border-t border-border sm:grid-cols-3 lg:grid-cols-6"
      >
        {SAMPLE_SLUGS.map((slug) => {
          const item = CLASSIFY_COPY.samples.items[slug];
          const column = revealed[slug];
          return (
            <li
              key={slug}
              data-slug={slug}
              data-reveal={column === undefined ? "pending" : "shown"}
              style={{ "--reveal-order": column ?? 0 } as React.CSSProperties}
              className="border-b border-r border-border"
            >
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPick(slug)}
                data-sample={slug}
                className="group flex w-full flex-col text-left transition-colors hover:bg-accent focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="relative block aspect-[4/3] w-full overflow-hidden bg-muted">
                  <LoadingImage
                    src={sampleThumbUrl(slug)}
                    alt={item.alt}
                    width={480}
                    height={360}
                    decoding="async"
                    draggable={false}
                    className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] group-disabled:scale-100 motion-reduce:transform-none motion-reduce:transition-none"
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
