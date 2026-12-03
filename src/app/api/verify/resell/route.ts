import { createHmac } from "node:crypto";

import { z } from "zod";

import { fail, notConfigured, ok, sameOrigin } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { getServerEnv } from "@/lib/env.server";
import { checkDocument, type DocType } from "@/lib/id-documents";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Resell verification (Face Check + Mauritian National ID card or passport).
 *
 * The photo checks run on the user's phone (public/verify.html); nothing visual
 * is uploaded. The browser sends the document number once so we can:
 *   1. check its format (NIC: 14 characters; passport: listed issuing country +
 *      5-12 letters/digits). No birth date is read or checked, and
 *   2. store a one-way HMAC fingerprint so one document can't verify many accounts.
 * The document number itself is never stored or logged. Age (18+) is self-declared
 * in the consent box.
 *
 * Because the face checks run in the browser, a technically skilled person could
 * fake them. HANDOVER.md tracks the planned move to a paid verification provider.
 *
 * GET    → { verified, verifiedAt }
 * POST   { docType, country?, number, consent, checks } → { verified: true, verifiedAt }
 *        (older pages may still send { nic } — treated as docType "nic")
 * DELETE → removes the verification (and the fingerprint)
 */

const bodySchema = z.object({
  docType: z.enum(["nic", "passport"]).optional(),
  country: z.string().trim().max(4).optional(),
  number: z.string().trim().min(5).max(24).optional(),
  nic: z.string().trim().min(10).max(24).optional(),
  consent: z.literal(true),
  checks: z.object({
    liveness: z.literal(true),
    faceMatch: z.literal(true),
    // Lower = more alike (face-api euclidean distance); the page only sends < 0.6.
    faceDistance: z.number().min(0).max(0.6),
    idTextMatched: z.boolean(),
    // Passport only: the machine-readable zone was read and its check digit was valid.
    mrzValid: z.boolean().optional(),
  }),
});

/** One-way fingerprint of the document. NIC keeps its original prefix so cards verified before
 *  passports were added still count as "already used". */
function docFingerprint(docType: DocType, country: string, number: string): string {
  const env = getServerEnv();
  const key = env.VERIFY_HASH_SECRET || env.SUPABASE_SECRET_KEY;
  if (env.VERIFY_HASH_SECRET && env.VERIFY_HASH_SECRET.length < 16) {
    console.warn("[verify/resell] VERIFY_HASH_SECRET is shorter than 16 characters; use a longer random value.");
  }
  const input = docType === "nic" ? `bizconnect-nic-v1:${number}` : `bizconnect-passport-v1:${country}:${number}`;
  return createHmac("sha256", key).update(input).digest("hex");
}

export async function GET() {
  const blocked = notConfigured();
  if (blocked) return blocked;
  const user = await getUser();
  if (!user) return fail(401, "signInFirst");

  let data: unknown = null;
  let serverVerify = false;
  try {
    const env = getServerEnv(); // throws if the server's secret settings are missing
    serverVerify = Boolean(env.VERIFY_SERVICE_URL);
    const res = await createAdminClient().from("profiles").select("resell_verified_at, resell_nic_hash").eq("id", user.id).maybeSingle();
    if (res.error) {
      console.error("[verify/resell] GET failed", res.error.code, res.error.message);
      return fail(503, "verifyNotSetUp", { detail: res.error.code || "db" });
    }
    data = res.data;
  } catch (err) {
    console.error("[verify/resell] GET crashed", err instanceof Error ? err.message : err);
    return fail(500, "serverError", { detail: "config" });
  }
  const verifiedAt = (data as { resell_verified_at: string | null } | null)?.resell_verified_at ?? null;
  return ok({ verified: Boolean(verifiedAt), verifiedAt, serverVerify });
}

type PythonVerifyResponse = {
  verified?: boolean;
  reason?: string;
  is_live?: boolean;
  confidence?: number;
  distance?: number;
  extracted_number?: string;
  country?: string;
  mrz_valid?: boolean;
};

async function verifyViaPythonService(request: Request): Promise<
  | { ok: true; docType: DocType; number: string; country: string; confidence?: number }
  | { ok: false; response: Response }
> {
  let env: ReturnType<typeof getServerEnv>;
  try {
    env = getServerEnv();
  } catch {
    return { ok: false, response: fail(500, "serverError", { detail: "config" }) };
  }
  if (!env.VERIFY_SERVICE_URL) {
    return { ok: false, response: fail(503, "verifyServiceDown") };
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return { ok: false, response: fail(400, "badRequest") };
  }

  const consent = String(form.get("consent") ?? "") === "true";
  const rawDocType = String(form.get("docType") ?? "nic");
  const docType: DocType = rawDocType === "passport" ? "passport" : "nic";
  const claimedNumber = String(form.get("number") ?? "").trim();
  const claimedCountry = String(form.get("country") ?? "").trim().toUpperCase();
  const idImage = form.get("idImage");
  const selfieImage = form.get("selfieImage");

  if (!consent || !(idImage instanceof Blob) || !(selfieImage instanceof Blob)) {
    return { ok: false, response: fail(400, "checksIncomplete") };
  }
  if (idImage.size === 0 || selfieImage.size === 0 || idImage.size > 8 * 1024 * 1024 || selfieImage.size > 8 * 1024 * 1024) {
    return { ok: false, response: fail(400, "badRequest") };
  }

  const forward = new FormData();
  forward.append("id_image", idImage, "id.jpg");
  forward.append("selfie_image", selfieImage, "selfie.jpg");
  forward.append("doc_type", docType);
  forward.append("claimed_number", claimedNumber);
  forward.append("country", claimedCountry);

  const endpoint = `${env.VERIFY_SERVICE_URL.replace(/\/+$/, "")}/verify-identity`;
  const headers: Record<string, string> = {};
  if (env.VERIFY_API_SECRET) headers["x-verify-secret"] = env.VERIFY_API_SECRET;

  let pyRes: Response;
  try {
    pyRes = await fetch(endpoint, {
      method: "POST",
      headers,
      body: forward,
      signal: AbortSignal.timeout(30_000),
    });
  } catch (err) {
    console.error("[verify/resell] verify-api unreachable", err instanceof Error ? err.message : err);
    return { ok: false, response: fail(503, "verifyServiceDown") };
  }

  if (!pyRes.ok) {
    console.error("[verify/resell] verify-api HTTP error", pyRes.status);
    return { ok: false, response: fail(503, "verifyServiceDown", { detail: String(pyRes.status) }) };
  }

  const pyData = (await pyRes.json().catch(() => null)) as PythonVerifyResponse | null;
  if (!pyData || !pyData.verified || !pyData.is_live) {
    const reason = String(pyData?.reason ?? "");
    if (reason === "id_unreadable" || reason === "id_mismatch") {
      return { ok: false, response: fail(422, "idUnreadable") };
    }
    if (reason === "spoof_detected" || reason === "no_face_in_selfie" || reason === "selfie_too_blurry") {
      return { ok: false, response: fail(422, "spoofDetected") };
    }
    if (reason === "face_mismatch" || reason === "face_not_found") {
      return { ok: false, response: fail(422, "faceMismatchServer") };
    }
    return { ok: false, response: fail(422, "checksIncomplete") };
  }

  return {
    ok: true,
    docType,
    number: pyData.extracted_number || claimedNumber,
    country: pyData.country || claimedCountry,
    confidence: pyData.confidence,
  };
}

export async function POST(request: Request) {
  const blocked = notConfigured();
  if (blocked) return blocked;
  if (!sameOrigin(request)) return fail(403, "badOrigin");

  const user = await getUser();
  if (!user) return fail(401, "signInFirst");

  let docType: DocType = "nic";
  let rawNumber = "";
  let rawCountry: string | undefined;
  let serverConfidence: number | undefined;

  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  if (contentType.includes("multipart/form-data")) {
    const py = await verifyViaPythonService(request);
    if (!py.ok) return py.response;
    docType = py.docType;
    rawNumber = py.number;
    rawCountry = py.country;
    serverConfidence = py.confidence;
  } else {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return fail(400, "badRequest");
    }
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) return fail(400, "checksIncomplete");

    const d = parsed.data;
    docType = d.docType ?? "nic";
    rawNumber = d.number ?? d.nic ?? "";
    rawCountry = d.country;
  }

  const doc = checkDocument(docType, rawNumber, rawCountry);
  if (!doc.ok) return fail(400, doc.error);

  const verifiedAt = new Date().toISOString();
  let fingerprint: string;
  let admin: ReturnType<typeof createAdminClient>;
  try {
    fingerprint = docFingerprint(doc.docType, doc.country, doc.number);
    admin = createAdminClient();
  } catch (err) {
    // Missing/invalid server settings (e.g. SUPABASE_SECRET_KEY): answer in JSON instead of crashing.
    console.error("[verify/resell] server settings problem", err instanceof Error ? err.message : err);
    return fail(500, "serverError", { detail: "config" });
  }

  // Update the existing profile row; create it only if this account has none yet.
  const row = { resell_verified_at: verifiedAt, resell_nic_hash: fingerprint };
  let { data: updated, error } = await admin.from("profiles").update(row).eq("id", user.id).select("id");
  if (!error && (!updated || updated.length === 0)) {
    ({ error } = await admin.from("profiles").insert({ id: user.id, ...row }));
    updated = error ? updated : [{ id: user.id }];
  }

  if (error) {
    // 23505 = unique violation: this ID card / passport already verified a different account.
    if (error.code === "23505") return fail(409, "idInUse");
    // 42703 / PGRST204 = column missing: the migration has not been run yet.
    if (error.code === "42703" || error.code === "PGRST204") return fail(503, "verifyNotSetUp", { detail: error.code });
    console.error("[verify/resell] save failed", error.code, error.message);
    return fail(500, "saveFailed", { detail: error.code || "db" });
  }

  return ok({ verified: true, verifiedAt, confidence: serverConfidence });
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
