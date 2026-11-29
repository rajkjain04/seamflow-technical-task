/** One slot in a page list: a page number, or a gap standing for the pages left out. */
export type PageItem = { kind: "page"; page: number } | { kind: "gap"; key: "start" | "end" };

const SLOTS = 7; // first, last, current, one either side of it, and two gaps

/**
 * The page numbers to show for `current` of `total`. Always the first and last
 * page and the neighbours of the current one, with a gap for each run of pages
 * left out. A gap never hides a single page (that page is shown instead), and
 * there are always seven slots once `total` exceeds seven, so the control keeps
 * its width as the reader moves through the pages.
 *
 *   pageItems(1, 20)  → 1 2 3 4 5 … 20
 *   pageItems(10, 20) → 1 … 9 10 11 … 20
 *   pageItems(19, 20) → 1 … 16 17 18 19 20
 */
export function pageItems(current: number, total: number): PageItem[] {
  const page = (n: number): PageItem => ({ kind: "page", page: n });
  const run = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => page(from + i));

  if (total <= SLOTS) return run(1, total);
  if (current <= 4) return [...run(1, 5), { kind: "gap", key: "end" }, page(total)];
  if (current >= total - 3) return [page(1), { kind: "gap", key: "start" }, ...run(total - 4, total)];
  return [page(1), { kind: "gap", key: "start" }, ...run(current - 1, current + 1), { kind: "gap", key: "end" }, page(total)];
}

/** The audit log URL for a page. Page 1 is plain `/audit`, so there is one address for the first page. */
export function auditPageHref(page: number): string {
  return page <= 1 ? "/audit" : `/audit?page=${page}`;
}
