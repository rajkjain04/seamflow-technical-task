"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { COPY } from "@/lib/copy";

export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  // Errors from Server Components arrive with a digest that matches the server log line.
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

  useEffect(() => {
    console.error(error);
  }, [error]);

  const { appError } = COPY;

  return (
    <section className="flex flex-1 items-center bg-background text-foreground">
      <div role="alert" className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-medium leading-none tracking-tight md:text-5xl">{appError.h1}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{appError.body}</p>
        {digest ? (
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            {appError.reference} {digest}
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => retry()}
          className="mt-10 inline-flex h-10 items-center bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong"
        >
          {appError.action}
        </button>
      </div>
    </section>
  );
}
