import "server-only";

import { hasSupabaseEnv } from "@/lib/env";

/**
 * Small helpers shared by every /api route.
 * Errors are short codes (e.g. "codeWrong") that the screens turn into
 * words in English, French or Kreol.
 */

export function ok<T extends object>(data: T, init?: ResponseInit) {
  return Response.json({ ok: true, ...data }, init);
}

export function fail(status: number, error: string, extra?: object) {
  return Response.json({ ok: false, error, ...extra }, { status });
}

/** Before .env.local is filled in, answer clearly instead of crashing. */
export function notConfigured() {
  return hasSupabaseEnv() ? null : fail(503, "notConfigured");
}

/**
 * Resolves the external origin seen by the browser (handles Vercel / reverse-proxy headers
 * so OAuth callbacks and redirects never fall back to localhost or internal hosts).
 */
export function requestOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host")?.split(",")[0]?.trim();
  if (host) {
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:|$)/i.test(host);
    const proto =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
      (isLocal ? "http" : "https");
    return `${proto}://${host}`;
  }
  return new URL(request.url).origin;
}

/**
 * Only accept writes (POST) from our own pages. Browsers always send an
 * Origin header on cross-site POSTs, so this blocks other websites from
 * submitting forms on a signed-in user's behalf.
 */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin navigations and server tools
  try {
    const originHost = new URL(origin).host;
    return (
      originHost === new URL(requestOrigin(request)).host ||
      originHost === new URL(request.url).host
    );
  } catch {
    return false;
  }
}

/** Reads a JSON body safely; returns {} when the body is missing or broken. */
export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Common guard for POST routes: configured + same origin. */
export function guardWrite(request: Request) {
  return notConfigured() ?? (sameOrigin(request) ? null : fail(403, "badOrigin"));
}
