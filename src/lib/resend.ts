import "server-only";

export type ResendOtpPayload = {
  to: string;
  code: string;
  lang?: string;
  mode?: "signup" | "magiclink";
};

/**
 * Sends a branded BizConnect. verification / sign-in code via Resend REST API
 * when RESEND_API_KEY is configured in environment variables.
 */
export async function sendResendOtpEmail({
  to,
  code,
  lang = "en",
  mode = "magiclink",
}: ResendOtpPayload): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, error: "missingResendKey" };

  const from =
    process.env.RESEND_FROM_EMAIL || "BizConnect Mauritius <onboarding@resend.dev>";

  const subjects: Record<string, string> = {
    en:
      mode === "signup"
        ? `Welcome to BizConnect. — verify with code ${code}`
        : `Your BizConnect. sign-in code: ${code}`,
    fr: `Votre code BizConnect. : ${code}`,
    mfe: `Ou kod BizConnect. : ${code}`,
  };

  const subject = subjects[lang] || subjects.en;

  const html = `
  <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:28px 24px;background:#f7f8f5;color:#111111;border-radius:18px;">
    <div style="margin-bottom:20px;">
      <span style="display:inline-block;background:#D9F933;color:#111111;font-weight:800;font-size:18px;letter-spacing:-0.03em;padding:5px 12px;border-radius:8px;">BizConnect.</span>
    </div>
    <p style="margin:0 0 10px;font-size:15px;font-weight:600;">
      ${mode === "signup" ? "Welcome to BizConnect.! Enter this code to verify your email:" : "Enter this code to sign in to BizConnect.:"}
    </p>
    <div style="background:#0e0e0c;color:#d4f53c;font-size:32px;font-weight:800;letter-spacing:8px;text-align:center;padding:16px 20px;border-radius:14px;margin:14px 0 18px;">
      ${code}
    </div>
    <p style="margin:0 0 16px;font-size:13px;color:#4a463d;">This code is valid for 1 hour.</p>
    <hr style="border:none;border-top:1px solid #ded8c8;margin:16px 0;" />
    <p style="margin:0 0 6px;font-size:13px;"><b>FR</b> — Votre code de vérification : <b>${code}</b> (valable 1 heure).</p>
    <p style="margin:0 0 16px;font-size:13px;"><b>KR</b> — Ou kod pou konekte : <b>${code}</b> (valab 1 erdtan).</p>
    <p style="margin:0;font-size:11px;color:#6b665a;">If you didn't request this email, you can safely ignore it.</p>
  </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });
    if (!res.ok) {
      return { ok: false, error: res.status === 429 ? "tooManyRequests" : "resendFailed" };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "resendFailed" };
  }
}

export type OrderReceiptEmailPayload = {
  to: string;
  orderNo: string;
  buyerName: string;
  shopName: string;
  fulfillmentMethod: "delivery" | "pickup";
  deliveryLabel: string;
  destination: string;
  paymentLabel: string;
  subtotalMur: number;
  deliveryFeeMur: number;
  totalMur: number;
  items: { title: string; qty: number; unitPriceMur: number }[];
};

function escHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Sends a real order confirmation & receipt email via Resend when RESEND_API_KEY is set.
 */
export async function sendOrderConfirmationEmail(
  payload: OrderReceiptEmailPayload,
): Promise<{ ok: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !payload.to) return { ok: false };

  const from =
    process.env.RESEND_FROM_EMAIL || "BizConnect Mauritius <onboarding@resend.dev>";

  const rowsHtml = payload.items
    .map(
      (it) =>
        `<tr>
          <td style="padding:6px 0;font-size:13px;color:#0e0e0c;">${escHtml(it.title)} × ${it.qty}</td>
          <td style="padding:6px 0;font-size:13px;font-weight:700;text-align:right;color:#0e0e0c;">Rs ${(it.unitPriceMur * it.qty).toLocaleString("en-US")}</td>
        </tr>`,
    )
    .join("");

  const html = `
  <div style="font-family:Inter,Arial,sans-serif;max-width:500px;margin:0 auto;padding:28px 24px;background:#f4f0e6;color:#0e0e0c;border-radius:18px;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
      <span style="display:inline-block;background:#D9F933;color:#111111;font-weight:800;font-size:18px;letter-spacing:-0.03em;padding:5px 12px;border-radius:8px;">BizConnect.</span>
      <span style="font-size:12px;font-weight:700;color:#354b00;">Order #${escHtml(payload.orderNo)}</span>
    </div>
    <h2 style="margin:0 0 8px;font-size:19px;">Merci ${escHtml(payload.buyerName)}! Your order is confirmed.</h2>
    <p style="margin:0 0 16px;font-size:13.5px;color:#4a463d;">
      We've sent your order to <b>${escHtml(payload.shopName)}</b> (${escHtml(payload.deliveryLabel)} · ${escHtml(payload.destination)}).
    </p>
    <div style="background:#fbf8f1;border:1px solid #ded8c8;border-radius:14px;padding:14px 16px;margin-bottom:16px;">
      <table style="width:100%;border-collapse:collapse;">
        ${rowsHtml}
        <tr style="border-top:1px solid #ded8c8;">
          <td style="padding:8px 0 4px;font-size:12.5px;color:#6b665a;">Subtotal</td>
          <td style="padding:8px 0 4px;font-size:12.5px;text-align:right;color:#6b665a;">Rs ${payload.subtotalMur.toLocaleString("en-US")}</td>
        </tr>
        <tr>
          <td style="padding:2px 0 8px;font-size:12.5px;color:#6b665a;">${escHtml(payload.deliveryLabel)}</td>
          <td style="padding:2px 0 8px;font-size:12.5px;text-align:right;color:#6b665a;">${payload.deliveryFeeMur === 0 ? "FREE" : `Rs ${payload.deliveryFeeMur.toLocaleString("en-US")}`}</td>
        </tr>
        <tr style="border-top:1px dashed #ded8c8;">
          <td style="padding:8px 0 0;font-size:15px;font-weight:800;">Total (${escHtml(payload.paymentLabel)})</td>
          <td style="padding:8px 0 0;font-size:15px;font-weight:800;text-align:right;">Rs ${payload.totalMur.toLocaleString("en-US")}</td>
        </tr>
      </table>
    </div>
    <p style="margin:0;font-size:12px;color:#6b665a;">You can track live order updates anytime inside BizConnect. → Orders.</p>
  </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        subject: `BizConnect. Order #${payload.orderNo} Confirmed — Rs ${payload.totalMur.toLocaleString("en-US")}`,
        html,
      }),
    });
    return { ok: res.ok };
  } catch {
    return { ok: false };
  }
}
