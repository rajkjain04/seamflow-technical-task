import { ClassificationSchema, ShowcaseSchema, type ClassificationRecord } from "@/lib/api/schemas";

/** A record the demo can show: valid, not withheld, and with an image to display. */
export type ShowcaseRecord = ClassificationRecord & { image: NonNullable<ClassificationRecord["image"]> };

/**
 * Browser call to `GET /api/showcase`: recent real records for the landing page
 * demo. Same origin, like every browser call to the API.
 *
 * Never throws and never logs: the demo has built-in examples to fall back on,
 * so a failure here is an empty list, not an error state.
 */
export async function fetchShowcase(signal: AbortSignal, limit = 6): Promise<ShowcaseRecord[]> {
  try {
    const res = await fetch(`/api/showcase?limit=${limit}`, { headers: { accept: "application/json" }, signal });
    if (!res.ok) return [];
    const body = ShowcaseSchema.safeParse(await res.json());
    if (!body.success) return [];

    const seen = new Set<string>();
    const usable: ShowcaseRecord[] = [];
    for (const item of body.data.items) {
      const parsed = ClassificationSchema.safeParse(item);
      if (!parsed.success) continue;
      const { image, content_safety } = parsed.data;
      // One slot per image: the same picture classified twice would repeat in the loop.
      if (!image || content_safety !== "ok" || seen.has(image.sha256)) continue;
      seen.add(image.sha256);
      usable.push({ ...parsed.data, image });
    }
    return usable;
  } catch {
    return []; // network failure, abort on unmount, or a body that is not JSON
  }
}
