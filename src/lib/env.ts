import { z } from "zod";

/**
 * Public settings. NEXT_PUBLIC_* values are copied into the browser bundle,
 * so only non-secret values may live here.
 *
 * Next.js only inlines NEXT_PUBLIC_* variables when they are written out in
 * full (process.env.NEXT_PUBLIC_X), so we list them one by one.
 */
const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
});

export type PublicEnv = z.infer<typeof publicSchema>;

/** Resolves the public site URL, preferring Vercel's live domain over any localhost default. */
export function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const isLocalConfigured = !configured || /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(configured);
  if (process.env.VERCEL === "1" && isLocalConfigured) {
    const vercelHost =
      (process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined) ||
      process.env.VERCEL_URL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL;
    if (vercelHost) return `https://${vercelHost.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  }
  return (configured || "http://localhost:3000").replace(/\/$/, "");
}

/** Reads and checks the public settings. Throws a clear error if one is missing. */
export function getPublicEnv(): PublicEnv {
  const result = publicSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SITE_URL: resolveSiteUrl(),
  });
  if (!result.success) {
    throw new Error(
      `Missing or invalid environment variables. Copy .env.example to .env.local and fill it in.\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

/** True when Supabase settings are present (lets pages render before setup). */
export function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
