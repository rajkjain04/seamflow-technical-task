import { COPY } from "@/lib/copy";
import { LANDING } from "@/lib/copy.landing";
import { FEATURES } from "@/lib/features";
import { Container, PrimaryLink, TextLink, reveal } from "@/components/landing/primitives";
import { TypedHeadline, typeOut } from "@/components/landing/typed-headline";

/** Dark closing band: one line, one action. The footer follows on the same dark ground. */
export function FinalCta() {
  const { finalCta, cta } = COPY.landing;
  const typing = typeOut([finalCta.heading]);

  return (
    <section aria-labelledby="cta-heading" className="dark bg-background py-20 text-foreground lg:py-32">
      <Container className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
        {/* One block, so the headline starts typing, and the line under it follows, as the block scrolls into view. */}
        <div {...reveal()}>
          <TypedHeadline
            as="h2"
            id="cta-heading"
            typing={typing}
            className="max-w-2xl text-balance text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
          />
          {/* As in the hero: holds its space from the start and fades in once the headline has been typed. */}
          <p
            style={{ animationDelay: `${typing.doneAt}ms` }}
            className="mt-6 max-w-xl text-balance text-lg leading-relaxed text-muted-foreground animate-in fade-in slide-in-from-bottom-1 duration-500 ease-out fill-mode-both motion-reduce:animate-none"
          >
            {finalCta.body}
          </p>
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
