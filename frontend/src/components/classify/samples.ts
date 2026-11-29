import { CLASSIFY_COPY } from "@/lib/copy.classify";

export type SampleSlug = keyof typeof CLASSIFY_COPY.samples.items;

/**
 * The six tiles, in display order: three that are hot dogs and three that are
 * not, alternating. Files live in `public/samples/`; see ATTRIBUTION.md there.
 * The backend recognises these exact files, so do not re-encode them.
 */
export const SAMPLE_SLUGS: readonly SampleSlug[] = [
  "hotdog-classic",
  "corn-dog",
  "hotdog-chili",
  "pizza",
  "hotdog-loaded",
  "shoe",
];

/** The image that is classified: at most 1024 px on its long edge. */
export const sampleUrl = (slug: SampleSlug) => `/samples/${slug}.jpg`;

/** A 480 px copy, used for the tile and as the instant preview. */
export const sampleThumbUrl = (slug: SampleSlug) => `/samples/thumbs/${slug}.jpg`;
