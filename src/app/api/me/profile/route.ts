import { getUser } from "@/lib/auth";
import { fail, guardWrite, ok, readJson } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";

const LANGUAGES = new Set(["en", "fr", "mfe"]);
// Same rule as the profiles table: international format, e.g. +23057123456.
const PHONE = /^\+[1-9][0-9]{6,14}$/;

/**
 * Update the signed-in person's own profile (Account → Profile and Preferences).
 * Body (all optional): { fullName, phone, preferredLanguage, removeAvatar }
 * Only these columns can be changed; database rules block everything else.
 * → { ok, profile }
 */
export async function POST(request: Request) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;

  const user = await getUser();
  if (!user) return fail(401, "notSignedIn");

  const body = await readJson(request);
  const changes: Record<string, string | null> = {};

  if ("fullName" in body) {
    const name = typeof body.fullName === "string" ? body.fullName.trim() : "";
    if (name.length > 100) return fail(400, "nameTooLong");
    changes.full_name = name || null;
  }

  if ("phone" in body) {
    const phone = typeof body.phone === "string" ? body.phone.replace(/[\s-]/g, "") : "";
    if (phone && !PHONE.test(phone)) return fail(400, "phoneInvalid");
    changes.phone = phone || null;
  }

  if ("preferredLanguage" in body) {
    const lang = body.preferredLanguage;
    if (typeof lang !== "string" || !LANGUAGES.has(lang)) return fail(400, "languageInvalid");
    changes.preferred_language = lang;
  }

  if (body.removeAvatar === true) changes.avatar_url = null;

  if (Object.keys(changes).length === 0) return fail(400, "nothingToSave");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update(changes)
    .eq("id", user.id)
    .select("full_name, phone, preferred_language, avatar_url")
    .maybeSingle();
  if (error) {
    console.error("profile save failed:", error.code, error.message);
    // Missing table or column: the database hasn't been set up (supabase/setup-account.sql).
    const notReady = ["42703", "42P01", "PGRST204", "PGRST205"].includes(error.code);
    return fail(500, notReady ? "databaseNotReady" : "saveFailed");
  }
  if (!data) return fail(500, "databaseNotReady"); // no profile row for this account

  return ok({ profile: data });
}
