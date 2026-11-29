import { COPY } from "@/lib/copy";
import { LANDING } from "@/lib/copy.landing";
import { FEATURES } from "@/lib/features";
import { Container, Eyebrow, PrimaryLink, TextLink, reveal } from "@/components/landing/primitives";
import { ScanDemo } from "@/components/landing/scan-demo";
import { TypedHeadline, typeOut } from "@/components/landing/typed-headline";

/** Dark, full-height band: the claim, the two actions, the product, then four facts. */
export function Hero() {
  const { landing } = COPY;
  const typing = typeOut(LANDING.hero.h1Lines);

  return (
    <section
      aria-labelledby="hero-heading"
      className="dark flex min-h-[calc(100svh-3rem)] flex-col bg-background text-foreground"
    >
      <Container className="grid flex-1 items-center gap-12 py-14 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-14">
        <div>
          <Eyebrow>{landing.eyebrow}</Eyebrow>
          <TypedHeadline
            id="hero-heading"
            typing={typing}
            className="mt-6 max-w-3xl text-balance text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
          />
          {/* Holds its space from the start and fades in once the headline has been typed. */}
          <p
            style={{ animationDelay: `${typing.doneAt}ms` }}
            className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground animate-in fade-in slide-in-from-bottom-1 duration-500 ease-out fill-mode-both motion-reduce:animate-none"
          >
            {landing.subhead}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-2">
            <PrimaryLink href="/classify">{landing.cta.primary}</PrimaryLink>
            <TextLink href="#how">{LANDING.hero.secondary}</TextLink>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            {FEATURES.samples ? landing.cta.noteWithSamples : landing.cta.note}
          </p>
        </div>

        {/* Below the fold on a phone, so it rises in there; on screen at load on a desktop, so never hidden. */}
        <div {...reveal()}>
          <ScanDemo />
        </div>
      </Container>

      <div className="border-t border-border">
        <Container>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4">
            {LANDING.proof.map((fact, index) => (
              <li
                key={fact.lead}
                {...reveal(index)}
                className="border-b border-border py-6 last:border-b-0 sm:max-lg:odd:pr-6 sm:max-lg:even:border-l sm:max-lg:even:pl-6 sm:max-lg:[&:nth-last-child(-n+2)]:border-b-0 lg:border-b-0 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0"
              >
                <p className="text-base font-medium">{fact.lead}</p>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{fact.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </section>
  );
}
