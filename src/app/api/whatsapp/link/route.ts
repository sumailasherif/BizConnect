import { randomInt } from "node:crypto";

import { fail, guardWrite, notConfigured, ok, readJson } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { getMyShop } from "@/lib/shops";
import { createAdminClient } from "@/lib/supabase/admin";
import { getWhatsAppConfig } from "@/lib/whatsapp/client";

/**
 * Link a merchant's WhatsApp number to their shop.
 * GET    → { botNumber, numbers: [{ phone, label, verifiedAt }] }
 * POST   → { code, expiresAt, botNumber }  (send "LINK <code>" to the bot from the phone to link)
 * DELETE { phone } → unlinks that number
 * Proving the number by sending the code from it means nobody can record sales into a shop
 * just by knowing its WhatsApp number.
 */
const setupMissing = (code?: string) => code === "42P01" || code === "PGRST205";

export async function GET() {
  const blocked = notConfigured();
  if (blocked) return blocked;
  const user = await getUser();
  if (!user) return fail(401, "signInFirst");
  const shop = await getMyShop(user.id);
  if (!shop) return fail(404, "noShop");
  try {
    const { data, error } = await createAdminClient().from("shop_whatsapp_numbers").select("phone_e164, label, verified_at").eq("shop_id", shop.id);
    if (error) return fail(setupMissing(error.code) ? 503 : 500, setupMissing(error.code) ? "whatsappNotSetUp" : "loadFailed");
    return ok({
      botNumber: getWhatsAppConfig().displayNumber,
      numbers: (data ?? []).map((n) => ({ phone: n.phone_e164, label: n.label, verifiedAt: n.verified_at })),
    });
  } catch {
    return fail(500, "serverError");
  }
}

export async function POST(request: Request) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;
  const user = await getUser();
  if (!user) return fail(401, "signInFirst");
  const shop = await getMyShop(user.id);
  if (!shop) return fail(404, "noShop");
  try {
    const db = createAdminClient();
    await db.from("whatsapp_link_codes").delete().eq("shop_id", shop.id).is("used_at", null);
    const expiresAt = new Date(Date.now() + 15 * 60_000).toISOString();
    for (let tries = 0; tries < 5; tries++) {
      const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
      const { error } = await db.from("whatsapp_link_codes").insert({ code, shop_id: shop.id, expires_at: expiresAt });
      if (!error) return ok({ code, expiresAt, botNumber: getWhatsAppConfig().displayNumber });
      if (setupMissing(error.code)) return fail(503, "whatsappNotSetUp");
      if (error.code !== "23505") return fail(500, "saveFailed");
    }
    return fail(500, "saveFailed");
  } catch {
    return fail(500, "serverError");
  }
}

export async function DELETE(request: Request) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;
  const user = await getUser();
  if (!user) return fail(401, "signInFirst");
  const shop = await getMyShop(user.id);
  if (!shop) return fail(404, "noShop");
  const phone = String((await readJson(request)).phone ?? "").replace(/\D/g, "");
  if (!phone) return fail(400, "badRequest");
  try {
    const { error } = await createAdminClient().from("shop_whatsapp_numbers").delete().eq("shop_id", shop.id).eq("phone_e164", phone);
    if (error) return fail(500, "saveFailed");
    return ok({ removed: phone });
  } catch {
    return fail(500, "serverError");
  }
}
