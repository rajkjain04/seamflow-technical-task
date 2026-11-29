import { COPY } from "@/lib/copy";
import { LANDING } from "@/lib/copy.landing";
import { FEATURES } from "@/lib/features";
import { Container, PrimaryLink, TextLink, reveal } from "@/components/landing/primitives";

/** Dark closing band: one line, one action. The footer follows on the same dark ground. */
export function FinalCta() {
  const { finalCta, cta } = COPY.landing;

  return (
    <section aria-labelledby="cta-heading" className="dark bg-background py-20 text-foreground lg:py-32">
      <Container className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
        <div {...reveal()}>
          <h2
            id="cta-heading"
            className="max-w-2xl text-balance text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
          >
            {finalCta.heading}
          </h2>
          <p className="mt-6 max-w-xl text-balance text-lg leading-relaxed text-muted-foreground">{finalCta.body}</p>
        </div>
        {/* The links have their own transitions, so the row that holds them is what rises. */}
        <div {...reveal(1)} className="flex flex-wrap items-center gap-x-8 gap-y-2 lg:justify-end">
          <PrimaryLink href="/classify">{cta.primary}</PrimaryLink>
          {FEATURES.auditLog ? (
            <TextLink href="/audit">{cta.auditLog}</TextLink>
          ) : (
            <TextLink href="/status">{LANDING.finalCta.status}</TextLink>
          )}
        </div>
      </Container>
    </section>
  );
}
