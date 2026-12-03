import "server-only";

import { z } from "zod";

/**
 * Secret settings. "server-only" makes the build fail if any browser code
 * imports this file, so these values can never reach the client.
 */
const serverSchema = z.object({
  SUPABASE_SECRET_KEY: z.string().min(1),
  // AI provider (OpenAI-compatible DeepSeek / OpenCode Go).
  AI_BASE_URL: z.url().default("https://opencode.ai/inference/go/openai/v1"),
  AI_API_KEY: z.string().min(1).optional(),
  AI_MODEL: z.string().min(1).default("glm-5.3-flash"),
  AI_PRO_MODEL: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  // Key for the one-way fingerprint of ID card / passport numbers (resell verification).
  // Falls back to SUPABASE_SECRET_KEY. Any length is accepted so a short value can never break
  // every server route; the verify route logs a warning when it is shorter than 16 characters.
  VERIFY_HASH_SECRET: z.string().min(1).optional(),
  // Optional self-hosted Python verification microservice (services/verify-api).
  // When set, POST /api/verify/resell runs PassportEye/RapidOCR + Anti-Spoof + DeepFace ArcFace server-side.
  VERIFY_SERVICE_URL: z.url().optional(),
  VERIFY_API_SECRET: z.string().min(1).optional(),
});

export type ServerEnv = z.infer<typeof serverSchema>;

export function getServerEnv(): ServerEnv {
  const result = serverSchema.safeParse({
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
    AI_BASE_URL: process.env.AI_BASE_URL || undefined,
    AI_API_KEY: process.env.AI_API_KEY || undefined,
    AI_MODEL: process.env.AI_MODEL || undefined,
    AI_PRO_MODEL: process.env.AI_PRO_MODEL || undefined,
    RESEND_API_KEY: process.env.RESEND_API_KEY || undefined,
    VERIFY_HASH_SECRET: process.env.VERIFY_HASH_SECRET || undefined,
    VERIFY_SERVICE_URL: process.env.VERIFY_SERVICE_URL || undefined,
    VERIFY_API_SECRET: process.env.VERIFY_API_SECRET || undefined,
  });
  if (!result.success) {
    throw new Error(
      `Missing or invalid server environment variables. See .env.example.\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}
