"use client";

import { useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

/** How long an image may load before the placeholder says so in words. */
const SLOW_AFTER_MS = 2500;

type State = "initial" | "loading" | "loaded" | "error";

/**
 * An `<img>` with a loading state, for a fixed-size box. The parent must be
 * `relative` with its own size; everything here is laid over it.
 *
 * - While the image loads: a shimmering placeholder. If it takes longer than
 *   SLOW_AFTER_MS, the placeholder also says "Loading image…".
 * - When it arrives it fades in. An image already in the cache shows at once,
 *   with no fade and no flash.
 * - If it fails: an icon and a short message, never a broken-image glyph.
 * - The server markup is a normal `<img>`, so without JavaScript the image still
 *   shows; the script only adds the states above.
 */
export function LoadingImage({
  src,
  alt,
  className,
  loadingLabel = "Loading image…",
  errorLabel = "Image unavailable",
  ...rest
}: Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "onLoad" | "onError"> & {
  src: string;
  alt: string;
  loadingLabel?: string;
  errorLabel?: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [state, setState] = useState<State>("initial");
  const [slow, setSlow] = useState(false);

  // An image in the server markup can finish, or fail, before React attaches its
  // handlers, and then neither event ever fires. So read the element on mount.
  useEffect(() => {
    const img = ref.current;
    if (!img) return;
    if (!img.complete) setState("loading");
    else setState(img.naturalWidth > 0 ? "loaded" : "error");
    setSlow(false);
  }, [src]);

  useEffect(() => {
    if (state !== "loading") return;
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [state]);

  const pending = state === "initial" || state === "loading";

  return (
    <>
      {pending && (
        <span aria-hidden="true" data-image-placeholder="" className="absolute inset-0 overflow-hidden bg-muted">
          <span className="absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-foreground/[0.07] to-transparent motion-reduce:hidden" />
          <span
            className={cn(
              "absolute inset-x-0 bottom-0 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground transition-opacity duration-300",
              slow ? "opacity-100" : "opacity-0",
            )}
          >
            {loadingLabel}
          </span>
        </span>
      )}

      {state === "error" ? (
        <span
          role="img"
          aria-label={`${errorLabel}: ${alt}`}
          data-image-error=""
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-muted px-3 text-center"
        >
          <ImageOff aria-hidden="true" className="size-5 text-muted-foreground" strokeWidth={1.5} />
          <span className="text-xs text-muted-foreground">{errorLabel}</span>
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- static thumbnails and backend images; no optimiser
        <img
          {...rest}
          ref={ref}
          src={src}
          alt={alt}
          data-image-state={state}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className={cn(
            className,
            // Only an image that was seen loading fades in; a cached one is never hidden.
            state === "loading" && "opacity-0",
            state === "loaded" && "opacity-100 transition-opacity duration-500 ease-out",
          )}
        />
      )}
    </>
  );
}
