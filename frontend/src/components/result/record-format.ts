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

/** "9f2c41ab…d07e3b1c": enough of a SHA-256 to recognise, with the full value kept in `title`. */
export function shortSha(sha256: string): string {
  return sha256.length > 20 ? `${sha256.slice(0, 8)}…${sha256.slice(-8)}` : sha256;
}

/** Seconds to one decimal place: latencies here are whole seconds, not milliseconds. */
export function formatLatency(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}
