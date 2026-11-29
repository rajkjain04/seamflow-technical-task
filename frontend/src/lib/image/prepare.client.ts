/**
 * Browser-only image preparation. The upload is downscaled and re-encoded as
 * JPEG before it leaves the browser, which keeps the request far below the
 * 4.5 MB body limit of a Vercel function and drops EXIF data such as GPS.
 */

export type PrepareFailure = "UNREADABLE" | "ENCODE";

export class PrepareError extends Error {
  readonly reason: PrepareFailure;
  constructor(reason: PrepareFailure) {
    super(reason);
    this.name = "PrepareError";
    this.reason = reason;
  }
}

export type PreparedImage = { blob: Blob; width: number; height: number };

/** Longest edge the backend's model input needs; anything larger is wasted upload. */
export const MAX_EDGE = 1568;
const JPEG_QUALITY = 0.85;

export async function prepareImage(input: Blob, maxEdge = MAX_EDGE, quality = JPEG_QUALITY): Promise<PreparedImage> {
  const img = await decode(input).catch(() => null); // HEIC fails here in Chrome and Firefox
  if (!img?.naturalWidth || !img.naturalHeight) {
    if (img) URL.revokeObjectURL(img.src);
    throw new PrepareError("UNREADABLE");
  }
  try {
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    // The canvas is created at the output size, never at the source size (iOS Safari memory).
    const canvas = Object.assign(document.createElement("canvas"), { width, height });
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new PrepareError("ENCODE");
    ctx.fillStyle = "#fff"; // flatten transparency for JPEG
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height); // orientation applied; output carries no EXIF or GPS
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    canvas.width = canvas.height = 0; // release memory
    if (!blob) throw new PrepareError("ENCODE");
    return { blob, width, height };
  } finally {
    URL.revokeObjectURL(img.src);
  }
}

/** Pixel size of an image that is sent unchanged (the sample tiles). Null when it cannot be decoded. */
export async function measureImage(input: Blob): Promise<{ width: number; height: number } | null> {
  const img = await decode(input).catch(() => null);
  if (!img) return null;
  const size = { width: img.naturalWidth, height: img.naturalHeight };
  URL.revokeObjectURL(img.src);
  return size.width && size.height ? size : null;
}

async function decode(blob: Blob): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = URL.createObjectURL(blob);
  try {
    await img.decode();
    return img;
  } catch (err) {
    URL.revokeObjectURL(img.src);
    throw err;
  }
}
