import type { Metadata } from "next";
import { Figtree, Geist_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { COPY } from "@/lib/copy";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";
import { Toaster } from "@/components/ui/sonner";

// Figtree for text; Geist Mono only for ids, hashes, timestamps and latencies.
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: COPY.meta.homeTitle, template: COPY.meta.titleTemplate },
  description: COPY.brand.metaDescription,
  applicationName: COPY.brand.name,
  // A demonstration deployment: keep it out of search indexes (see also robots.ts).
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={cn("h-full antialiased", figtree.variable, geistMono.variable)}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-brand focus:px-3 focus:py-1 focus:text-sm focus:text-black"
        >
          Skip to content
        </a>
        <SiteNav />
        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>
        <SiteFooter />
        <Toaster />
      </body>
    </html>
  );
}
