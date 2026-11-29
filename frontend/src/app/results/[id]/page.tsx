import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, RotateCw, X } from "lucide-react";
import { getClassification } from "@/lib/api/backend";
import { COPY } from "@/lib/copy";
import { RESULTS_COPY } from "@/lib/copy.results";
import { RESULT_STAGE, seq } from "@/lib/motion";
import { Assessment } from "@/components/result/assessment";
import { CopyButton } from "@/components/result/copy-button";
import { EvidenceImage } from "@/components/result/evidence-image";
import { RecordDetails } from "@/components/result/record-details";
import { Stage } from "@/components/result/stage";
import { VerdictHeader } from "@/components/result/verdict-header";
import { ResultCard } from "@/components/shared/result-card";

type Props = { params: Promise<{ id: string }> };

// One backend call per request, shared by the page title and the page body.
const loadRecord = cache(getClassification);

const BUTTON =
  "inline-flex h-10 items-center gap-2 bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong";
const QUIET_LINK =
  "inline-flex h-8 items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const result = await loadRecord(id);
  if (result.kind === "not_found") return { title: COPY.notFound.title };
  if (result.kind !== "ok") return { title: RESULTS_COPY.result.title };
  const { record } = result;
  return { title: `${COPY.verdict[record.verdict]} · ${record.subject}`, description: record.explanation };
}

export default async function ResultPage({ params }: Props) {
  await connection(); // per request: never prerendered, never cached
  const { id } = await params;
  const result = await loadRecord(id);
  const copy = RESULTS_COPY.result;

  if (result.kind === "not_found") notFound();

  if (result.kind === "unavailable") {
    return (
      <section className="flex flex-1 items-center bg-background text-foreground">
        <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
          <div role="alert" className="border border-destructive px-4 py-4">
            <h1 className="flex items-center gap-2 text-base font-medium text-destructive">
              <X aria-hidden="true" className="size-4" strokeWidth={2.5} />
              {copy.unavailable.heading}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">{copy.unavailable.body}</p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {/* A plain link, so the retry is a full request and not a cached client transition. */}
            <a href={`/results/${encodeURIComponent(id)}`} className={BUTTON}>
              <RotateCw aria-hidden="true" className="size-4" strokeWidth={2} />
              {copy.unavailable.action}
            </a>
            <Link href="/classify" className={QUIET_LINK}>
              {copy.again}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const { record } = result;

  return (
    <section className="flex-1 bg-background text-foreground" data-record={record.id}>
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 md:pb-20 lg:px-8">
        <div data-anim="fade" className="flex items-center justify-between gap-4">
          <Link href="/classify" className={`group ${QUIET_LINK}`}>
            <ArrowLeft
              aria-hidden="true"
              className="size-4 transition-transform duration-200 ease-out group-hover:-translate-x-0.5"
              strokeWidth={2}
            />
            {copy.back}
          </Link>
          <CopyButton icon="link" label={copy.copyLink} copiedLabel={copy.copied.link} failedLabel={copy.copyFailed} />
        </div>

        <VerdictHeader record={record} />

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
          <div>
            <EvidenceImage image={record.image} alt={record.description} />
            <Stage delay={RESULT_STAGE.image} className="mt-6">
              <h2 data-anim="rise" style={seq(2)} className="text-xs uppercase tracking-wider text-muted-foreground">
                {copy.saw}
              </h2>
              <p data-anim="rise" style={seq(3)} className="mt-2 max-w-[70ch] text-base">
                {record.description}
              </p>
            </Stage>
          </div>

          <div className="space-y-10">
            <ResultCard
              verdict={record.verdict}
              subject={record.subject}
              explanation={record.explanation}
              confidence={record.confidence}
              showVerdict={false}
            />
            <Assessment criteria={record.criteria} />
          </div>
        </div>

        <Stage delay={RESULT_STAGE.record} className="mt-14 md:mt-20">
          <h2 data-anim="rise" className="text-2xl font-medium leading-tight tracking-tight">
            {copy.record.heading}
          </h2>
          <div className="mt-4">
            <RecordDetails record={record} />
          </div>
          <p data-anim="fade" style={seq(0, 500)} className="mt-4 text-sm text-muted-foreground">
            {copy.aiNotice}
          </p>
          <div data-anim="rise" style={seq(0, 600)} className="mt-10 hidden md:block">
            <Link href="/classify" className={BUTTON}>
              {copy.again}
            </Link>
          </div>
        </Stage>
      </div>

      {/* On a phone the next action stays within reach while the record is on screen. It arrives after the verdict has landed. */}
      <div
        data-anim="rise"
        style={seq(0, 700)}
        className="sticky bottom-0 z-10 border-t border-border bg-background px-4 py-3 md:hidden"
      >
        <Link href="/classify" className={`${BUTTON} w-full justify-center`}>
          {copy.again}
        </Link>
      </div>
    </section>
  );
}
