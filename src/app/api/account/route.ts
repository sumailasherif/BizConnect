import { z } from "zod";

import { fail, guardWrite, ok } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * DELETE /api/account  { confirm: "DELETE" }
 *
 * Permanently deletes the signed-in person's account (Data Protection Act 2017,
 * right to erasure). Removing the auth user cascades in the database to:
 *   profiles (incl. resell verification) → shops → the shop's products.
 * Orders keep their record (shops need them for tax), with buyer_id set to null.
 * Photos the person uploaded (shop-media/<user id>/…) are removed first.
 */
const bodySchema = z.object({ confirm: z.literal("DELETE") });

export async function DELETE(request: Request) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;

  const user = await getUser();
  if (!user) return fail(401, "signInFirst");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "badRequest");
  }
  if (!bodySchema.safeParse(body).success) return fail(400, "confirmDelete");

  const admin = createAdminClient();

  // 1. Uploaded photos (avatar, shop logo/cover) live in the user's own folder.
  try {
    const bucket = admin.storage.from("shop-media");
    const { data: files } = await bucket.list(user.id, { limit: 1000 });
    const paths = (files ?? []).filter((f) => f.name).map((f) => `${user.id}/${f.name}`);
    if (paths.length) await bucket.remove(paths);
  } catch (err) {
    // Missing bucket or storage hiccup must not keep someone from deleting their account.
    console.warn("[account delete] photo cleanup skipped", err instanceof Error ? err.message : err);
  }

  // 2. The account itself (cascades to profile, shop, products, verification).
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("[account delete] failed", error.message);
    return fail(500, "deleteFailed");
  }

  // 3. Clear the login cookies on this device.
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // The user no longer exists; stale cookies will be rejected anyway.
  }

  return ok({ deleted: true });
}
