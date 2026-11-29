import { Check } from "lucide-react";
import { COPY } from "@/lib/copy";
import { LANDING } from "@/lib/copy.landing";
import { VerdictStamp } from "@/components/shared/verdict-stamp";

const CRITERIA = ["real_food", "sausage", "split_bun", "assembled"] as const;

/**
 * The hero's product image: a result built from the app's real pieces, with
 * example content. It is labelled as an illustration and is not a live record.
 */
export function ResultPreview() {
  const { preview } = LANDING;

  return (
    <figure aria-label={preview.ariaLabel} className="border border-border bg-card text-card-foreground">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{preview.label}</p>
        <p className="border border-border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {preview.tag}
        </p>
      </div>

      <div className="px-5 py-5">
        <VerdictStamp verdict="hot_dog" size="lg" />
        <p className="mt-4 text-lg font-medium leading-snug">{preview.subject}</p>
        <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">{preview.explanation}</p>
      </div>

      <ul className="border-t border-border">
        {CRITERIA.map((key) => (
          <li
            key={key}
            className="grid grid-cols-[1rem_1fr_auto] items-start gap-x-3 border-b border-border px-5 py-2.5 last:border-b-0"
          >
            <Check aria-hidden="true" className="mt-0.5 size-4 text-brand" strokeWidth={2.5} />
            <div>
              <p className="text-sm font-medium">{COPY.criteria[key].label}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{preview.evidence[key]}</p>
            </div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{COPY.criteria.met}</p>
          </li>
        ))}
      </ul>

      <dl className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border px-5 py-3">
        {preview.record.map((item) => (
          <div key={item.label} className="flex items-baseline gap-2">
            <dt className="text-xs text-muted-foreground">{item.label}</dt>
            <dd className="font-mono text-xs tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>

      <figcaption className="border-t border-border px-5 py-3 text-xs leading-relaxed text-muted-foreground">
        {preview.note}
      </figcaption>
    </figure>
  );
}
