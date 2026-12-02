import { getUser } from "@/lib/auth";
import { notConfigured, ok } from "@/lib/api";
import { getMyShop, shopUrl } from "@/lib/shops";
import { createClient } from "@/lib/supabase/server";

/**
 * Who is signed in? Used by every screen to show the right top bar and to
 * protect the business dashboard.
 * → { ok, signedIn: false }  or  { ok, signedIn: true, user, profile, shop, resellVerified }
 */
export async function GET() {
  const blocked = notConfigured();
  if (blocked) return blocked;

  const user = await getUser();
  if (!user) return ok({ signedIn: false });

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, phone, preferred_language, avatar_url")
    .eq("id", user.id)
    .maybeSingle();
  const shop = await getMyShop(user.id);

  // Separate query: if the resell-verification migration hasn't run yet, sign-in
  // still works and the person is simply treated as not verified.
  const { data: verification } = await supabase
    .from("profiles")
    .select("resell_verified_at")
    .eq("id", user.id)
    .maybeSingle();
  const resellVerifiedAt =
    (verification as { resell_verified_at?: string | null } | null)?.resell_verified_at ?? null;

  return ok({
    signedIn: true,
    user,
    profile,
    shop: shop ? { ...shop, url: shopUrl(shop.slug) } : null,
    resellVerified: Boolean(resellVerifiedAt),
    resellVerifiedAt,
  });
}
