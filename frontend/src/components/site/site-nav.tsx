"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { COPY } from "@/lib/copy";
import { FEATURES } from "@/lib/features";
import { Wordmark } from "@/components/site/wordmark";

const LINKS = [
  { href: "/", label: COPY.nav.overview },
  { href: "/classify", label: COPY.nav.classify },
  ...(FEATURES.auditLog ? [{ href: "/audit", label: COPY.nav.auditLog }] : []),
  { href: "/status", label: COPY.nav.status },
];

export function SiteNav() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="dark sticky top-0 z-40 border-b border-border bg-background text-foreground">
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Wordmark />
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "text-sm text-muted-foreground transition-colors hover:text-foreground",
                "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand",
                isActive(link.href) && "text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/classify"
          className={cn(
            "inline-flex h-8 items-center border-l-4 border-brand bg-foreground px-3 text-sm font-medium text-background",
            "transition-colors hover:bg-foreground/85",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
          )}
        >
          {COPY.nav.cta}
        </Link>
      </div>
    </header>
  );
}
