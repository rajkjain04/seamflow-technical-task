import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Layout and type devices shared by the landing sections. Server Components only. */

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

/**
 * Marks an element to rise in once as it scrolls into view. Spread it on a block:
 * `<li {...reveal(index)}>`. `order` staggers blocks that arrive together.
 * Nothing is hidden by this alone; see RevealOnScroll and `[data-reveal]` in globals.css.
 */
export function reveal(order = 0) {
  return { "data-reveal": "", style: { "--reveal-order": order } as React.CSSProperties };
}

/** Takes any `<p>` prop, so an eyebrow that stands alone can be given `{...reveal(n)}`. */
export function Eyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-xs uppercase tracking-wider text-muted-foreground", className)} {...props} />;
}

export function SectionHeading({
  id,
  eyebrow,
  children,
  className,
}: {
  id: string;
  eyebrow: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className} {...reveal()}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={id} className="mt-5 max-w-3xl text-balance text-3xl font-medium leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl">
        {children}
      </h2>
    </div>
  );
}

/** The one filled button. Always on a dark band, so the focus ring is the foreground colour. */
export function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex h-12 items-center gap-2 bg-brand px-6 text-base font-medium text-black transition-colors hover:bg-brand/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      {children}
      <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  );
}

/** An underlined text link that takes the colour of the band it sits on. */
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex h-12 items-center text-base font-medium text-foreground underline decoration-border decoration-1 underline-offset-[6px] transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      {children}
    </Link>
  );
}
