import { cn } from "@/lib/utils";
import { COPY } from "@/lib/copy";
import { LANDING } from "@/lib/copy.landing";
import { Container, SectionHeading, reveal } from "@/components/landing/primitives";

/** Column spans for the unequal grid: wide, narrow, narrow, wide. */
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"] as const;

/** White band: four capabilities, each with the specifics that back the claim. */
export function Capabilities() {
  const { capabilities } = LANDING;
  const { eyebrow, heading } = COPY.landing.capabilities;

  return (
    <section aria-labelledby="capabilities-heading" className="bg-background py-20 text-foreground lg:py-32">
      <Container>
        <SectionHeading id="capabilities-heading" eyebrow={eyebrow}>
          {heading}
        </SectionHeading>

        <ul className="mt-12 grid border-l border-t border-border lg:mt-16 lg:grid-cols-12">
          {capabilities.items.map((item, index) => (
            // Two cards to a row on a desktop, so the stagger restarts on each row.
            <li
              key={item.label}
              {...reveal(index % 2)}
              className={cn("flex flex-col border-b border-r border-border p-6 lg:p-10", SPANS[index])}
            >
              <p className="text-xs uppercase tracking-wider text-brand-strong">{item.label}</p>
              <h3 className="mt-6 text-2xl font-medium leading-tight tracking-tight">{item.title}</h3>
              <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground">{item.body}</p>
              <dl className="mt-auto pt-10">
                {item.details.map((detail) => (
                  <div
                    key={detail.key}
                    className="flex items-baseline justify-between gap-6 border-t border-border py-3 last:pb-0"
                  >
                    <dt className="text-sm text-muted-foreground">{detail.key}</dt>
                    <dd className="text-right font-mono text-xs tabular-nums">{detail.value}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
