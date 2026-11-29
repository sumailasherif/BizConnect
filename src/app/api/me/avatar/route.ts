import { getUser } from "@/lib/auth";
import { fail, guardWrite, ok } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 2 * 1024 * 1024; // matches the shop-media bucket limit

/**
 * Upload a profile picture (multipart form field "file") into the person's own
 * folder of the public "shop-media" bucket: <user id>/avatar-<time>.<ext>,
 * then save its address on their profile. Storage rules only allow a user to
 * write inside their own folder. The account screen shrinks the photo first.
 * → { ok, url }
 */
export async function POST(request: Request) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;

  const user = await getUser();
  if (!user) return fail(401, "notSignedIn");

  let file: File | null = null;
  try {
    const form = await request.formData();
    const f = form.get("file");
    file = f instanceof File ? f : null;
  } catch {
    return fail(400, "uploadFailed");
  }
  if (!file) return fail(400, "uploadFailed");
  const ext = TYPES[file.type];
  if (!ext) return fail(400, "imageType");
  if (file.size > MAX_BYTES) return fail(400, "imageTooBig");

  const supabase = await createClient();
  const path = `${user.id}/avatar-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("shop-media").upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    console.error("avatar upload failed:", error.message);
    return fail(500, /bucket not found/i.test(error.message) ? "databaseNotReady" : "uploadFailed");
  }

  const { data } = supabase.storage.from("shop-media").getPublicUrl(path);
  const { data: saved, error: saveError } = await supabase
    .from("profiles")
    .update({ avatar_url: data.publicUrl })
    .eq("id", user.id)
    .select("id")
    .maybeSingle();
  if (saveError || !saved) {
    console.error("avatar save failed:", saveError?.code, saveError?.message ?? "no profile row");
    return fail(500, "databaseNotReady");
  }

  return ok({ url: data.publicUrl });
}
