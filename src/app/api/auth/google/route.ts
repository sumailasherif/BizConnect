import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { safeNext } from "@/lib/auth";
import { fail, guardWrite, notConfigured, requestOrigin } from "@/lib/api";
import { getPublicEnv } from "@/lib/env";

type CookieToSet = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

async function buildGoogleOAuthUrl(request: Request, nextRaw: unknown, roleRaw: unknown) {
  const origin = requestOrigin(request);
  const role = roleRaw === "business" ? "business" : "customer";
  const next = safeNext(nextRaw, "");
  const cb = new URL("/api/auth/callback", origin);
  if (next) cb.searchParams.set("next", next);
  cb.searchParams.set("role", role);

  const env = getPublicEnv();
  const cookieStore = await cookies();
  const pendingCookies: CookieToSet[] = [];

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          pendingCookies.push(...cookiesToSet);
          cookiesToSet.forEach(({ name, value, options }) => {
            try {
              cookieStore.set(name, value, options);
            } catch {}
          });
        },
      },
    },
  );

  const result = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: cb.toString(),
      queryParams: {
        access_type: "offline",
        prompt: "select_account",
      },
    },
  });

  return { ...result, pendingCookies };
}

function attachCookies(res: NextResponse, cookiesToSet: CookieToSet[]) {
  cookiesToSet.forEach(({ name, value, options }) => {
    res.cookies.set(name, value, options);
  });
  return res;
}

/**
 * Starts Google OAuth sign-in via Supabase Auth.
 * POST returns { ok: true, url } and explicitly attaches PKCE cookies to the response.
 */
export async function POST(request: Request) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;

  let body: Record<string, unknown> = {};
  try {
    const raw = await request.json();
    if (raw && typeof raw === "object") body = raw as Record<string, unknown>;
  } catch {}

  const { data, error, pendingCookies } = await buildGoogleOAuthUrl(request, body.next, body.role);
  if (error || !data?.url) {
    return fail(400, "googleNotEnabled");
  }
  return attachCookies(NextResponse.json({ ok: true, url: data.url }), pendingCookies);
}

/** Direct browser navigation fallback: GET /api/auth/google?role=customer&next=/index */
export async function GET(request: Request) {
  const origin = requestOrigin(request);
  if (notConfigured()) {
    return NextResponse.redirect(new URL("/auth?error=notConfigured", origin));
  }
  const url = new URL(request.url);
  const { data, error, pendingCookies } = await buildGoogleOAuthUrl(
    request,
    url.searchParams.get("next"),
    url.searchParams.get("role"),
  );
  if (error || !data?.url) {
    return NextResponse.redirect(new URL("/auth?error=googleNotEnabled", origin));
  }
  return attachCookies(NextResponse.redirect(data.url), pendingCookies);
}
