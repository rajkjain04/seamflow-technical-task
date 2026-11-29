import { CLASSIFY_COPY } from "@/lib/copy.classify";

export type SampleSlug = keyof typeof CLASSIFY_COPY.samples.items;

export const SAMPLE_SLUGS: readonly SampleSlug[] = [
  "hotdog-classic",
  "corn-dog",
  "hotdog-chili",
  "pizza",
  "hotdog-loaded",
  "shoe",
];

export const sampleUrl = (slug: SampleSlug) => `/samples/${slug}.jpg`;

export const sampleThumbUrl = (slug: SampleSlug) => `/samples/thumbs/${slug}.jpg`;
