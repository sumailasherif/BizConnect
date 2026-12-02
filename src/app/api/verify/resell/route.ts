import { createHmac } from "node:crypto";

import { z } from "zod";

import { fail, notConfigured, ok, sameOrigin } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { getServerEnv } from "@/lib/env.server";
import { checkNic } from "@/lib/nic";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Resell verification (Face Check + National ID check).
 *
 * The photo checks run on the user's phone (public/verify.html); nothing visual
 * is uploaded. The browser sends the ID number once so we can:
 *   1. check its shape, birth date and that the holder is 18+, and
 *   2. store a one-way HMAC fingerprint so one card can't verify many accounts.
 * The ID number itself is never stored or logged.
 *
 * Because the face checks run in the browser, a technically skilled person could
 * fake them. HANDOVER.md tracks the planned move to a paid verification provider.
 *
 * GET    → { verified, verifiedAt }
 * POST   { nic, checks } → { verified: true, verifiedAt }
 * DELETE → removes the verification (and the fingerprint)
 */

const bodySchema = z.object({
  nic: z.string().trim().min(10).max(24),
  consent: z.literal(true),
  checks: z.object({
    liveness: z.literal(true),
    faceMatch: z.literal(true),
    // Lower = more alike (face-api euclidean distance); the page only sends < 0.6.
    faceDistance: z.number().min(0).max(0.6),
    idTextMatched: z.boolean(),
  }),
});

function nicFingerprint(nic: string): string {
  const env = getServerEnv();
  const key = env.VERIFY_HASH_SECRET || env.SUPABASE_SECRET_KEY;
  return createHmac("sha256", key).update(`bizconnect-nic-v1:${nic}`).digest("hex");
}

export async function GET() {
  const blocked = notConfigured();
  if (blocked) return blocked;
  const user = await getUser();
  if (!user) return fail(401, "signInFirst");

  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("resell_verified_at")
    .eq("id", user.id)
    .maybeSingle();
  if (error) return fail(503, "verifyNotSetUp");
  const verifiedAt = (data as { resell_verified_at: string | null } | null)?.resell_verified_at ?? null;
  return ok({ verified: Boolean(verifiedAt), verifiedAt });
}

export async function POST(request: Request) {
  const blocked = notConfigured();
  if (blocked) return blocked;
  if (!sameOrigin(request)) return fail(403, "badOrigin");

  const user = await getUser();
  if (!user) return fail(401, "signInFirst");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "badRequest");
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return fail(400, "checksIncomplete");

  const nic = checkNic(parsed.data.nic);
  if (!nic.ok) return fail(400, nic.error);

  const verifiedAt = new Date().toISOString();
  const { error } = await createAdminClient()
    .from("profiles")
    .upsert(
      { id: user.id, resell_verified_at: verifiedAt, resell_nic_hash: nicFingerprint(nic.nic) },
      { onConflict: "id" },
    );

  if (error) {
    // 23505 = unique violation: this ID already verified a different account.
    if (error.code === "23505") return fail(409, "idInUse");
    // 42703 = column missing: the migration has not been run yet.
    if (error.code === "42703" || error.code === "PGRST204") return fail(503, "verifyNotSetUp");
    console.error("[verify/resell] save failed", error.code);
    return fail(500, "saveFailed");
  }

  return ok({ verified: true, verifiedAt });
}

export async function DELETE(request: Request) {
  const blocked = notConfigured();
  if (blocked) return blocked;
  if (!sameOrigin(request)) return fail(403, "badOrigin");
  const user = await getUser();
  if (!user) return fail(401, "signInFirst");

  const { error } = await createAdminClient()
    .from("profiles")
    .update({ resell_verified_at: null, resell_nic_hash: null })
    .eq("id", user.id);
  if (error) return fail(500, "saveFailed");
  return ok({ verified: false, verifiedAt: null });
}
