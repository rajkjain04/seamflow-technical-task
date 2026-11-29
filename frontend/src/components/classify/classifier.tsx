"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone, type FileRejection } from "react-dropzone";
import { ImageUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProblemNotice } from "@/components/classify/problem-notice";
import { SampleGallery } from "@/components/classify/sample-gallery";
import { sampleThumbUrl, sampleUrl, type SampleSlug } from "@/components/classify/samples";
import { WaitingPanel, type ImageFacts, type WaitingStage } from "@/components/classify/waiting-panel";
import { classifyImage, type ClassifySource } from "@/lib/api/classify.client";
import { COPY } from "@/lib/copy";
import { CLASSIFY_COPY } from "@/lib/copy.classify";
import { FEATURES } from "@/lib/features";
import { measureImage, prepareImage } from "@/lib/image/prepare.client";

/** What the file picker offers. Drops and renamed files are checked again in `checkFile`. */
const ACCEPT = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};
const ACCEPTED_TYPES = Object.keys(ACCEPT);
const ACCEPTED_EXTENSIONS = Object.values(ACCEPT).flat();
/** The original is downscaled in the browser, so this only stops absurd files being decoded. */
const MAX_ORIGINAL_BYTES = 20 * 1024 * 1024;

type Input = { kind: "file"; file: File } | { kind: "sample"; slug: SampleSlug };

/** An image ready to send. Kept after a retryable failure so "Try again" resends the same bytes. */
type Prepared = { blob: Blob; source: ClassifySource; previewUrl: string; label: string; facts: ImageFacts | null };

type View =
  | { name: "idle" }
  | {
      name: "waiting";
      stage: WaitingStage;
      previewUrl: string;
      label: string;
      facts: ImageFacts | null;
      startedAt: number;
    }
  | { name: "problem"; id: number; message: string; canRetry: boolean; retryAfterSeconds: number | null };

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot).toLowerCase();
}

function isHeic(file: File): boolean {
  const type = file.type.toLowerCase();
  const ext = extensionOf(file.name);
  return type === "image/heic" || type === "image/heif" || ext === ".heic" || ext === ".heif";
}

/** Rejections the browser can make before anything is uploaded. Returns the message, or null to go ahead. */
function checkFile(file: File): string | null {
  if (isHeic(file)) return COPY.clientErrors.heic;
  const type = file.type.toLowerCase();
  // Some drag sources give no MIME type; fall back to the extension. The backend checks the bytes.
  const supported = type ? ACCEPTED_TYPES.includes(type) : ACCEPTED_EXTENSIONS.includes(extensionOf(file.name));
  if (!supported) return COPY.errors.UNSUPPORTED_TYPE;
  if (file.size > MAX_ORIGINAL_BYTES) return CLASSIFY_COPY.problem.tooLarge;
  return null;
}

/**
 * The whole upload flow: choose, drop or pick a sample; prepare in the browser;
 * post to `/api/classify`; follow `result_url`. One client component, so the
 * page itself stays a Server Component. `notice` (the public-storage notice)
 * always sits directly under the upload control; `aside` is the panel beside it.
 */
export function Classifier({ aside, notice }: { aside: React.ReactNode; notice: React.ReactNode }) {
  const router = useRouter();
  const [view, setView] = useState<View>({ name: "idle" });

  // The lock is a ref as well as state: a double click fires twice before React re-renders.
  const lockRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const preparedRef = useRef<Prepared | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const problemCountRef = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);

  function releaseImage() {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    preparedRef.current = null;
  }

  function showProblem(message: string, options: { canRetry?: boolean; retryAfterSeconds?: number | null } = {}) {
    const canRetry = Boolean(options.canRetry && preparedRef.current);
    if (!canRetry) releaseImage();
    abortRef.current = null;
    lockRef.current = false;
    problemCountRef.current += 1;
    setView({
      name: "problem",
      id: problemCountRef.current,
      message,
      canRetry,
      retryAfterSeconds: options.retryAfterSeconds ?? null,
    });
  }

  /** Sends a prepared image. The caller holds the lock. */
  async function send(prepared: Prepared, startedAt: number, controller: AbortController) {
    setView({
      name: "waiting",
      stage: "assessing",
      previewUrl: prepared.previewUrl,
      label: prepared.label,
      facts: prepared.facts,
      startedAt,
    });

    const outcome = await classifyImage(prepared.blob, prepared.source, controller.signal);
    if (controller.signal.aborted) return; // cancelled: `cancel` has already reset the page

    if (outcome.ok) {
      // The lock stays held: the page is leaving for the result.
      setView((current) => (current.name === "waiting" ? { ...current, stage: "opening" } : current));
      router.push(outcome.resultUrl);
      return;
    }

    switch (outcome.kind) {
      case "api":
        showProblem(COPY.errors[outcome.code], {
          canRetry: outcome.retryable,
          retryAfterSeconds: outcome.code === "RATE_LIMITED" ? outcome.retryAfterSeconds : null,
        });
        return;
      case "network":
        showProblem(COPY.clientErrors.connectionLost, { canRetry: true });
        return;
      case "bad_response":
        showProblem(CLASSIFY_COPY.problem.badResponse, { canRetry: true });
        return;
      case "aborted":
        return;
    }
  }

  async function start(input: Input) {
    if (lockRef.current) return;
    lockRef.current = true;

    const startedAt = performance.now();
    const controller = new AbortController();
    abortRef.current = controller;
    releaseImage();

    if (input.kind === "file") {
      const { file } = input;
      const rejection = checkFile(file);
      if (rejection) {
        showProblem(rejection);
        return;
      }

      const label = file.name || "image";
      const previewUrl = URL.createObjectURL(file);
      objectUrlRef.current = previewUrl;
      setView({ name: "waiting", stage: "preparing", previewUrl, label, facts: null, startedAt });

      let image;
      try {
        image = await prepareImage(file);
      } catch {
        if (!controller.signal.aborted) showProblem(CLASSIFY_COPY.problem.unreadable);
        return;
      }
      if (controller.signal.aborted) return;

      const prepared: Prepared = {
        blob: image.blob,
        source: "upload",
        previewUrl,
        label,
        facts: { width: image.width, height: image.height, bytes: image.blob.size },
      };
      preparedRef.current = prepared;
      await send(prepared, startedAt, controller);
      return;
    }

    // A sample: the same path as an upload, sent unchanged (it is already a small JPEG).
    const { slug } = input;
    const label = `${slug}.jpg`;
    setView({
      name: "waiting",
      stage: "preparing",
      previewUrl: sampleThumbUrl(slug),
      label,
      facts: null,
      startedAt,
    });

    let blob: Blob;
    try {
      const res = await fetch(sampleUrl(slug), { signal: controller.signal });
      if (!res.ok) throw new Error(`sample ${res.status}`);
      blob = await res.blob();
    } catch {
      if (!controller.signal.aborted) showProblem(CLASSIFY_COPY.problem.sampleUnavailable);
      return;
    }
    const size = await measureImage(blob);
    if (controller.signal.aborted) return;

    const previewUrl = URL.createObjectURL(blob);
    objectUrlRef.current = previewUrl;
    const prepared: Prepared = {
      blob,
      source: "sample",
      previewUrl,
      label,
      facts: size ? { ...size, bytes: blob.size } : null,
    };
    preparedRef.current = prepared;
    await send(prepared, startedAt, controller);
  }

  function retry() {
    const prepared = preparedRef.current;
    if (!prepared || lockRef.current) return;
    lockRef.current = true;
    const controller = new AbortController();
    abortRef.current = controller;
    void send(prepared, performance.now(), controller);
  }

  function cancel() {
    abortRef.current?.abort();
    abortRef.current = null;
    lockRef.current = false;
    releaseImage();
    setView({ name: "idle" });
  }

  function onDrop(accepted: File[], rejections: FileRejection[]) {
    const total = accepted.length + rejections.length;
    if (total === 0 || lockRef.current) return;
    if (total > 1) {
      showProblem(CLASSIFY_COPY.problem.multiple);
      return;
    }
    // A file the picker filter rejected still goes through `checkFile`, which has the specific message.
    void start({ kind: "file", file: accepted[0] ?? rejections[0].file });
  }

  const busy = view.name === "waiting";
  const { getRootProps, getInputProps, open, isDragGlobal } = useDropzone({
    accept: ACCEPT,
    multiple: false,
    maxFiles: 1,
    noClick: true, // a real button opens the picker
    noKeyboard: true,
    noPaste: true,
    disabled: busy,
    onDrop,
  });

  // Dropzone handlers are off while a classification runs, so this wrapper stops the
  // browser from navigating to a dropped file, and explains why a dropped link does nothing.
  function onWrapperDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const types = Array.from(event.dataTransfer.types);
    if (!types.includes("Files") && types.includes("text/uri-list") && !lockRef.current) {
      showProblem(CLASSIFY_COPY.problem.link);
    }
  }

  useEffect(() => {
    // Restored from the back/forward cache after a result: start clean.
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      lockRef.current = false;
      abortRef.current = null;
      setView({ name: "idle" });
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      abortRef.current?.abort();
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  // A sample tile sits below the drop area, so the progress or the problem it causes can
  // appear out of view. Bring the panel back into view when it changes.
  const panelState = view.name === "problem" ? `problem-${view.id}` : view.name;
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || panelState === "idle") return;
    const { top } = panel.getBoundingClientRect();
    if (top >= 64 && top <= window.innerHeight * 0.5) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
  }, [panelState]);

  const { dropzone } = CLASSIFY_COPY;

  return (
    <div onDragOver={(event) => event.preventDefault()} onDrop={onWrapperDrop}>
      <div {...getRootProps()}>
        <input {...getInputProps()} data-testid="file-input" />

        {/* DOM order is panel, aside, samples. On small screens the samples move up, under the drop area. */}
        <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-y-14">
          <div ref={panelRef} className="order-1 scroll-mt-20">
            {view.name === "problem" && (
              <ProblemNotice
                key={view.id}
                message={view.message}
                canRetry={view.canRetry}
                retryAfterSeconds={view.retryAfterSeconds}
                onRetry={retry}
                onChooseAnother={open}
              />
            )}

            {view.name === "waiting" ? (
              <WaitingPanel
                stage={view.stage}
                previewUrl={view.previewUrl}
                label={view.label}
                facts={view.facts}
                startedAt={view.startedAt}
                onCancel={cancel}
              />
            ) : (
              <div
                data-testid="drop-area"
                className="flex min-h-72 w-full flex-col items-center justify-center gap-4 border border-dashed border-input bg-muted px-6 py-8 text-center sm:aspect-[4/3] sm:min-h-0 lg:aspect-[2/1]"
              >
                <ImageUp aria-hidden="true" className="size-8 text-muted-foreground" strokeWidth={1.5} />
                <p className="text-base font-medium">{dropzone.prompt}</p>
                <p className="-my-2 text-sm text-muted-foreground">{dropzone.or}</p>
                <Button type="button" size="lg" className="h-11 px-5 text-sm" onClick={open}>
                  {dropzone.choose}
                </Button>
                <p className="font-mono text-xs text-muted-foreground">{COPY.classify.dropzone.formats}</p>
              </div>
            )}

            <div className="mt-4">{notice}</div>
          </div>

          <aside className="order-3 lg:order-2">{aside}</aside>

          {FEATURES.samples && (
            <SampleGallery
              className="order-2 lg:order-3 lg:col-span-2"
              disabled={busy}
              onPick={(slug) => void start({ kind: "sample", slug })}
            />
          )}
        </div>

        {isDragGlobal && !busy && (
          <div
            data-testid="drop-overlay"
            className="dark fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-6 text-foreground"
          >
            <div className="pointer-events-none flex w-full max-w-xl flex-col items-center gap-3 border-2 border-dashed border-brand px-8 py-16 text-center">
              <ImageUp aria-hidden="true" className="size-10 text-brand" strokeWidth={1.5} />
              <p className="text-3xl font-medium leading-none tracking-tight">{dropzone.overlay}</p>
              <p className="font-mono text-xs text-muted-foreground">{dropzone.overlayHint}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
