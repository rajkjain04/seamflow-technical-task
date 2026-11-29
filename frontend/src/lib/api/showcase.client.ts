import { ClassificationSchema, ShowcaseSchema, type ClassificationRecord } from "@/lib/api/schemas";

export type ShowcaseRecord = ClassificationRecord & { image: NonNullable<ClassificationRecord["image"]> };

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
      if (!image || content_safety !== "ok" || seen.has(image.sha256)) continue;
      seen.add(image.sha256);
      usable.push({ ...parsed.data, image });
    }
    return usable;
  } catch {
    return []; // network failure, abort on unmount, or a body that is not JSON
  }
}
