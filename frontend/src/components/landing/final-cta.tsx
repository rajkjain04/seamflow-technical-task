import { COPY } from "@/lib/copy";
import { LANDING } from "@/lib/copy.landing";
import { FEATURES } from "@/lib/features";
import { Container, PrimaryLink, TextLink, reveal } from "@/components/landing/primitives";
import { TypeOnView } from "@/components/landing/type-on-view";
import { TypedHeadline, typeOut } from "@/components/landing/typed-headline";

/**
 * Typed out once the reader scrolls down to it, in fixed lines: a heading left to
 * wrap on its own would leave the caret alone on the next line at the break.
 */
const typing = typeOut(COPY.landing.finalCta.headingLines);

export function FinalCta() {
  const { finalCta, cta } = COPY.landing;

  return (
    <section aria-labelledby="cta-heading" className="dark bg-background py-20 text-foreground lg:py-32">
      <Container className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
        <div {...reveal()}>
          <TypeOnView>
            <TypedHeadline
              as="h2"
              id="cta-heading"
              typing={typing}
              className="max-w-2xl text-balance text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            />
          </TypeOnView>
          <p className="mt-6 max-w-xl text-balance text-lg leading-relaxed text-muted-foreground">{finalCta.body}</p>
        </div>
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
