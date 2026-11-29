import { COPY } from "@/lib/copy";
import { LANDING } from "@/lib/copy.landing";
import { Container, Eyebrow, SectionHeading, reveal } from "@/components/landing/primitives";
import { VerdictStamp } from "@/components/shared/verdict-stamp";

const CRITERIA = ["real_food", "sausage", "split_bun", "assembled"] as const;

/** Dark band: the published standard, the rule, and three cases that test it. */
export function Standard() {
  const { standard } = LANDING;

  return (
    <section
      id="standard"
      aria-labelledby="standard-heading"
      className="dark scroll-mt-12 bg-background py-20 text-foreground lg:py-32"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeading id="standard-heading" eyebrow={standard.eyebrow}>
              {standard.heading}
            </SectionHeading>
            <p {...reveal(1)} className="mt-8 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
              {standard.definition}
            </p>
            <p {...reveal(2)} className="mt-6 font-mono text-xs text-muted-foreground">
              {standard.version}
            </p>
          </div>

          <div>
            <Eyebrow {...reveal()}>{standard.criteriaHeading}</Eyebrow>
            <ol className="mt-5 border-t border-border">
              {CRITERIA.map((key, index) => (
                <li
                  key={key}
                  {...reveal(index + 1)}
                  className="grid grid-cols-[2rem_1fr] gap-x-4 border-b border-border py-5 sm:grid-cols-[2rem_9rem_1fr]"
                >
                  <p className="pt-0.5 font-mono text-xs tabular-nums text-brand">{`0${index + 1}`}</p>
                  <h3 className="text-base font-medium">{COPY.criteria[key].label}</h3>
                  <p className="col-start-2 mt-1 text-sm leading-relaxed text-muted-foreground sm:col-start-3 sm:mt-0">
                    {COPY.criteria[key].body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <Eyebrow {...reveal()}>{standard.ruleHeading}</Eyebrow>
            <dl className="mt-5 border-t border-border">
              {standard.rule.map((row, index) => (
                <div
                  key={row.verdict}
                  {...reveal(index + 1)}
                  className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-border py-4"
                >
                  <dt className="text-base">{row.when}</dt>
                  <dd>
                    <VerdictStamp verdict={row.verdict} />
                  </dd>
                </div>
              ))}
            </dl>
            <p
              {...reveal(standard.rule.length + 1)}
              className="mt-5 max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground"
            >
              {standard.ruleNote}
            </p>
          </div>

          <div>
            <Eyebrow {...reveal()}>{standard.casesHeading}</Eyebrow>
            <ul className="mt-5 border-t border-border">
              {standard.cases.map((item, index) => (
                <li
                  key={item.input}
                  {...reveal(index + 1)}
                  className="grid gap-x-6 gap-y-3 border-b border-border py-5 sm:grid-cols-[1fr_auto] sm:items-start"
                >
                  <div>
                    <h3 className="text-base font-medium">{item.input}</h3>
                    <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">
                      <span className="text-foreground">{item.decides}</span> {item.body}
                    </p>
                  </div>
                  <VerdictStamp verdict={item.verdict} className="justify-self-start" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
