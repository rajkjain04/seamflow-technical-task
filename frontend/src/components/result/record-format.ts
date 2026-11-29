import { formatUtc } from "@/lib/format";

export function recordHandle(id: string): string {
  return id.replace(/-/g, "").slice(0, 8).toUpperCase();
}

export function formatIsoUtc(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : formatUtc(date);
}

export function formatLatency(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}
