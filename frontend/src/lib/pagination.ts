export type PageItem = { kind: "page"; page: number } | { kind: "gap"; key: "start" | "end" };

const SLOTS = 7; // first, last, current, one either side of it, and two gaps

export function pageItems(current: number, total: number): PageItem[] {
  const page = (n: number): PageItem => ({ kind: "page", page: n });
  const run = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => page(from + i));

  if (total <= SLOTS) return run(1, total);
  if (current <= 4) return [...run(1, 5), { kind: "gap", key: "end" }, page(total)];
  if (current >= total - 3) return [page(1), { kind: "gap", key: "start" }, ...run(total - 4, total)];
  return [page(1), { kind: "gap", key: "start" }, ...run(current - 1, current + 1), { kind: "gap", key: "end" }, page(total)];
}

export function auditPageHref(page: number): string {
  return page <= 1 ? "/audit" : `/audit?page=${page}`;
}
