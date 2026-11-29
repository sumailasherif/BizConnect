import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { requestOrigin } from "@/lib/api";
import { safeNext } from "@/lib/auth";
import { getPublicEnv, hasSupabaseEnv } from "@/lib/env";

type CookieToSet = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

/**
 * OAuth & Magic-Link PKCE Callback handler.
 * Exchanges ?code=... for a Supabase SSR cookie session and attaches cookies
 * directly onto the redirect response so Next.js/Vercel never drops them.
 */
export async function GET(request: Request) {
  const origin = requestOrigin(request);
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const oauthError = url.searchParams.get("error_description") || url.searchParams.get("error");
  const role = url.searchParams.get("role") === "business" ? "business" : "customer";
  const requestedNext = url.searchParams.get("next");

  if (!hasSupabaseEnv() || !code) {
    const errUrl = new URL("/auth?error=oauthFailed", origin);
    if (oauthError) errUrl.searchParams.set("detail", oauthError.slice(0, 140));
    return NextResponse.redirect(errUrl);
  }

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

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    const errUrl = new URL("/auth?error=oauthFailed", origin);
    if (error?.message) errUrl.searchParams.set("detail", error.message.slice(0, 140));
    return NextResponse.redirect(errUrl);
  }

  let hasShop = false;
  try {
    const { data: shop } = await supabase
      .from("shops")
      .select("slug")
      .eq("owner_id", data.user.id)
      .maybeSingle();
    hasShop = Boolean(shop);
  } catch {
    hasShop = false;
  }

  const fallbackDest =
    role === "business"
      ? hasShop
        ? "/dashboard"
        : "/onboarding"
      : hasShop
        ? "/dashboard"
        : "/index.html";

  const dest = safeNext(requestedNext, fallbackDest);
  const response = NextResponse.redirect(new URL(dest, origin));
  pendingCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  return response;
}
