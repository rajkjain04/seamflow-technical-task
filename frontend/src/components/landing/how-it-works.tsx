import { COPY } from "@/lib/copy";
import { LANDING } from "@/lib/copy.landing";
import { FEATURES } from "@/lib/features";
import { Container, SectionHeading, reveal } from "@/components/landing/primitives";

/** White band: the four steps in a hairline grid, each with one line of specifics. */
export function HowItWorks() {
  const { howItWorks } = COPY.landing;

  return (
    <section id="how" aria-labelledby="how-heading" className="scroll-mt-12 bg-background py-20 text-foreground lg:py-32">
      <Container>
        <SectionHeading id="how-heading" eyebrow={howItWorks.eyebrow}>
          {howItWorks.heading}
        </SectionHeading>

        <ol className="mt-12 grid border-l border-t border-border sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {howItWorks.steps.map((step, index) => (
            <li key={step.n} {...reveal(index)} className="flex flex-col border-b border-r border-border p-6 lg:p-8">
              <p className="font-mono text-3xl leading-none tabular-nums text-brand-strong lg:text-4xl">{step.n}</p>
              <h3 className="mt-6 text-xl font-medium tracking-tight">{step.title}</h3>
              <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">
                {index === 0 && !FEATURES.samples ? LANDING.howItWorks.uploadWithoutSamples : step.body}
              </p>
              <p className="mt-auto pt-8">
                <span className="block border-t border-border pt-4 font-mono text-xs text-foreground">
                  {LANDING.howItWorks.details[index]}
                </span>
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
