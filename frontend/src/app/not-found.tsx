import type { Metadata } from "next";
import Link from "next/link";
import { COPY } from "@/lib/copy";

export const metadata: Metadata = { title: COPY.notFound.title };

export default function NotFound() {
  const { notFound } = COPY;

  return (
    <section className="flex flex-1 items-center bg-background text-foreground">
      <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <p className="font-mono text-xs text-muted-foreground">404</p>
        <h1 className="mt-4 text-4xl font-medium leading-none tracking-tight md:text-5xl">{notFound.h1}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{notFound.body}</p>
        <p className="mt-2 text-sm italic text-muted-foreground">{notFound.wink}</p>
        <Link
          href="/"
          className="mt-10 inline-flex h-10 items-center bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong"
        >
          {notFound.action}
        </Link>
      </div>
    </section>
  );
}
