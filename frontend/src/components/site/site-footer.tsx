import Link from "next/link";
import { COPY } from "@/lib/copy";
import { FEATURES } from "@/lib/features";
import { Wordmark } from "@/components/site/wordmark";

const LINKS = [
  { href: "/", label: COPY.nav.overview },
  { href: "/classify", label: COPY.nav.classify },
  ...(FEATURES.auditLog ? [{ href: "/audit", label: COPY.nav.auditLog }] : []),
  { href: "/status", label: COPY.nav.status },
];

export function SiteFooter() {
  return (
    <footer className="dark border-t border-border bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <Wordmark />
            <p className="text-sm text-muted-foreground">{COPY.brand.descriptor}</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-10 border-t border-border pt-6">
          <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">{COPY.footer.legal}</p>
        </div>
      </div>
    </footer>
  );
}
