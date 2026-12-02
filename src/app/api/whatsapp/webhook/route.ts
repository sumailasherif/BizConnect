import { after } from "next/server";

import { hasSupabaseEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { extractMessages, handleIncoming } from "@/lib/whatsapp/bot";
import { getWhatsAppConfig, validSignature } from "@/lib/whatsapp/client";

/**
 * WhatsApp Cloud API webhook (Meta → BizConnect).
 *
 * GET  — Meta's one-time check when you save the webhook URL (hub.verify_token must match
 *        WHATSAPP_VERIFY_TOKEN; we echo hub.challenge).
 * POST — incoming messages. We check the X-Hub-Signature-256 signature, answer 200 at once
 *        (Meta retries anything slower than a few seconds) and do the work in after().
 *
 * Callback URL to paste in Meta: https://<your-domain>/api/whatsapp/webhook
 */
export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const { verifyToken } = getWhatsAppConfig();
  if (
    verifyToken &&
    url.searchParams.get("hub.mode") === "subscribe" &&
    url.searchParams.get("hub.verify_token") === verifyToken
  ) {
    return new Response(url.searchParams.get("hub.challenge") ?? "", { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new Response("Forbidden", { status: 403 });
}

export async function POST(request: Request) {
  const cfg = getWhatsAppConfig();
  // Without the app secret we can't tell Meta from anyone else, so we accept nothing.
  if (!cfg.appSecret) return new Response("WhatsApp is not set up", { status: 503 });

  const raw = await request.text();
  if (raw.length > 1_000_000) return new Response("Too large", { status: 413 });
  if (!validSignature(raw, request.headers.get("x-hub-signature-256"), cfg.appSecret)) {
    return new Response("Bad signature", { status: 401 });
  }

  let payload: unknown;
  try { payload = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400 }); }

  const messages = extractMessages(payload); // status updates (sent/delivered/read) have none
  if (messages.length && hasSupabaseEnv()) {
    after(async () => {
      let db: ReturnType<typeof createAdminClient>;
      try { db = createAdminClient(); } catch (err) {
        console.error("[whatsapp] server settings problem", err instanceof Error ? err.message : err);
        return;
      }
      for (const m of messages.slice(0, 20)) await handleIncoming(db, m);
    });
  }
  return new Response("OK", { status: 200 });
}
