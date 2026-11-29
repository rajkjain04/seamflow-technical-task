import { formatUtc } from "@/lib/format";

/** The short record handle shown to people: first 8 hex characters of the id, upper case. */
export function recordHandle(id: string): string {
  return id.replace(/-/g, "").slice(0, 8).toUpperCase();
}

/** An ISO timestamp from the API as "YYYY-MM-DD HH:MM:SS UTC". Falls back to the raw value if it does not parse. */
export function formatIsoUtc(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : formatUtc(date);
}

/** Seconds to one decimal place: latencies here are whole seconds, not milliseconds. */
export function formatLatency(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}
