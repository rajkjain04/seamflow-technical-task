import type { Metadata } from "next";
import { Classifier } from "@/components/classify/classifier";
import { WhatHappens } from "@/components/classify/what-happens";
import { DemoBanner } from "@/components/site/demo-banner";
import { COPY } from "@/lib/copy";

export const metadata: Metadata = { title: COPY.classify.title };

/** A Server Component: the upload flow is the one client component, `Classifier`. */
export default function ClassifyPage() {
  const { classify } = COPY;

  return (
    <section className="flex-1 bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{classify.eyebrow}</p>
        <h1 className="mt-4 text-4xl font-medium leading-none tracking-tight md:text-5xl">{classify.h1}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{classify.subhead}</p>

        {/* The notice that uploads are stored and public sits under the upload control at every width. */}
        <Classifier aside={<WhatHappens />} notice={<DemoBanner />} />
      </div>
    </section>
  );
}
