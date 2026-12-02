import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * WhatsApp Cloud API (Meta) helpers. Every setting is optional: with none set, the webhook
 * still answers Meta's checks and sends are logged instead of failing, so the app never breaks
 * while the keys are being added.
 *
 *   WHATSAPP_VERIFY_TOKEN     any random string; type the same one in Meta's webhook settings
 *   WHATSAPP_APP_SECRET       Meta app → Settings → Basic → App secret (signs every webhook call)
 *   WHATSAPP_ACCESS_TOKEN     a permanent System User token with whatsapp_business_messaging
 *   WHATSAPP_PHONE_NUMBER_ID  WhatsApp → API Setup → Phone number ID
 *   WHATSAPP_GRAPH_VERSION    optional, default v21.0
 *   WHATSAPP_DISPLAY_NUMBER   optional, the bot's number shown on the dashboard (e.g. 23052xxxxxx)
 */
export type WhatsAppConfig = {
  verifyToken: string | null;
  appSecret: string | null;
  accessToken: string | null;
  phoneNumberId: string | null;
  graph: string;
  displayNumber: string | null;
};

export function getWhatsAppConfig(): WhatsAppConfig {
  const v = (k: string) => process.env[k]?.trim() || null;
  return {
    verifyToken: v("WHATSAPP_VERIFY_TOKEN"),
    appSecret: v("WHATSAPP_APP_SECRET"),
    accessToken: v("WHATSAPP_ACCESS_TOKEN"),
    phoneNumberId: v("WHATSAPP_PHONE_NUMBER_ID"),
    graph: `https://graph.facebook.com/${v("WHATSAPP_GRAPH_VERSION") ?? "v21.0"}`,
    displayNumber: v("WHATSAPP_DISPLAY_NUMBER"),
  };
}

/** Checks Meta's X-Hub-Signature-256 header against the raw body. */
export function validSignature(rawBody: string, header: string | null, appSecret: string): boolean {
  if (!header?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", appSecret).update(rawBody, "utf8").digest();
  let given: Buffer;
  try { given = Buffer.from(header.slice(7), "hex"); } catch { return false; }
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function post(path: string, body: unknown): Promise<boolean> {
  const cfg = getWhatsAppConfig();
  if (!cfg.accessToken || !cfg.phoneNumberId) {
    console.info("[whatsapp] not configured; would send:", JSON.stringify(body).slice(0, 300));
    return false;
  }
  try {
    const res = await fetch(`${cfg.graph}/${cfg.phoneNumberId}/${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("[whatsapp] send failed", res.status, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (err) {
    console.error("[whatsapp] send crashed", err instanceof Error ? err.message : err);
    return false;
  }
}

export function sendText(to: string, text: string) {
  return post("messages", { messaging_product: "whatsapp", to, type: "text", text: { body: text.slice(0, 4096), preview_url: false } });
}

/** Up to 3 reply buttons (WhatsApp's limit). Titles max 20 characters. */
export function sendButtons(to: string, text: string, buttons: Array<{ id: string; title: string }>) {
  return post("messages", {
    messaging_product: "whatsapp",
    to,
    type: "interactive",
    interactive: {
      type: "button",
      body: { text: text.slice(0, 1024) },
      action: { buttons: buttons.slice(0, 3).map((b) => ({ type: "reply", reply: { id: b.id.slice(0, 256), title: b.title.slice(0, 20) } })) },
    },
  });
}

/** Marks the message as read (blue ticks) so the merchant sees we got it. */
export function markRead(messageId: string) {
  return post("messages", { messaging_product: "whatsapp", status: "read", message_id: messageId });
}

/** Downloads a voice note (Meta gives a media id → a short-lived URL → the bytes). */
export async function downloadMedia(mediaId: string): Promise<{ bytes: ArrayBuffer; mime: string } | null> {
  const cfg = getWhatsAppConfig();
  if (!cfg.accessToken) return null;
  try {
    const auth = { Authorization: `Bearer ${cfg.accessToken}` };
    const meta = await fetch(`${cfg.graph}/${encodeURIComponent(mediaId)}`, { headers: auth, signal: AbortSignal.timeout(10_000) });
    if (!meta.ok) return null;
    const info = (await meta.json()) as { url?: string; mime_type?: string; file_size?: number };
    if (!info.url || (info.file_size ?? 0) > 16 * 1024 * 1024) return null;
    const file = await fetch(info.url, { headers: auth, signal: AbortSignal.timeout(20_000) });
    if (!file.ok) return null;
    return { bytes: await file.arrayBuffer(), mime: info.mime_type ?? "audio/ogg" };
  } catch {
    return null;
  }
}
