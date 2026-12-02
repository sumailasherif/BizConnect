import type { NextRequest } from "next/server";

import { rateLimit } from "@/lib/rate-limit";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * Next.js 16 "proxy" (formerly middleware): limits calls to the AI and verification routes and
 * keeps Supabase sessions fresh.
 */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  // AI calls cost money; verification attempts are limited to slow down ID guessing.
  if (request.method === "POST" && (path.startsWith("/api/ai/") || path.startsWith("/api/verify/"))) {
    // Vercel sets these headers itself, so a caller cannot fake them there.
    const client =
      request.headers.get("x-real-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const wait = rateLimit(client);
    if (wait > 0) {
      return Response.json(
        { ok: false, error: "tooManyRequests" },
        { status: 429, headers: { "Retry-After": String(wait) } },
      );
    }
  }
  return updateSession(request);
}

export const config = {
  // Skip static files and images; run on pages and API routes.
  matcher: [
    "/((?!_next/static|_next/image|api/auth/callback|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
