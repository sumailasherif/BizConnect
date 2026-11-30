/**
 * Slows down anyone hammering the AI routes, which cost money per call.
 *
 * Counts are kept in memory, so each server instance counts on its own and a
 * restart clears them. This is a first line of defence, not a hard cap: set a
 * spending limit with the AI provider as well.
 */
const WINDOWS = [
  { ms: 60_000, max: 20 },
  { ms: 60 * 60_000, max: 200 },
];
const LONGEST_MS = Math.max(...WINDOWS.map((w) => w.ms));
const MAX_CLIENTS = 5000;

const hits = new Map<string, number[]>();

/** Records one call. Returns 0 if allowed, else the seconds to wait. */
export function rateLimit(client: string, now = Date.now()): number {
  const recent = (hits.get(client) ?? []).filter((t) => now - t < LONGEST_MS);

  for (const { ms, max } of WINDOWS) {
    const inWindow = recent.filter((t) => now - t < ms);
    if (inWindow.length >= max) {
      hits.set(client, recent);
      return Math.ceil((inWindow[inWindow.length - max] + ms - now) / 1000);
    }
  }

  recent.push(now);
  // Re-insert so the least recently seen client is the first one dropped.
  hits.delete(client);
  hits.set(client, recent);
  if (hits.size > MAX_CLIENTS) hits.delete(hits.keys().next().value!);
  return 0;
}
