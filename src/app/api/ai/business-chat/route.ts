import type { NextRequest } from "next/server";
import { z } from "zod";

import { fail, ok } from "@/lib/api";
import { getServerEnv, type ServerEnv } from "@/lib/env.server";

const requestSchema = z.object({
  question: z.string().trim().min(1).max(600),
  lang: z.enum(["en", "fr", "mfe"]).default("en"),
  business: z.object({
    name: z.string().max(120).default("My Shop"),
    place: z.string().max(120).default("Mauritius"),
  }),
  metrics: z.object({
    revenueMur: z.number().default(0),
    expensesMur: z.number().default(0),
    netProfitMur: z.number().default(0),
    marginPct: z.number().default(0),
    vatDueMur: z.number().default(0),
    invoiceCount: z.number().default(0),
    pendingOrders: z.number().default(0),
    awaitingPickup: z.number().default(0),
    goalPct: z.number().default(0),
  }),
  overdueInvoices: z
    .array(
      z.object({
        ref: z.string(),
        party: z.string(),
        amount: z.number(),
        date: z.string().optional(),
      }),
    )
    .max(12)
    .default([]),
  bookingsCount: z.number().default(0),
});

const aiReplySchema = z.object({
  reply: z.string().trim().min(2).max(900),
  whatsappDraft: z.string().trim().max(500).nullable().optional(),
  whatsappPhone: z.string().trim().max(30).nullable().optional(),
});

const LANG_NAMES: Record<"en" | "fr" | "mfe", string> = {
  en: "English",
  fr: "French",
  mfe: "Mauritian Kreol (Kreol Morisien)",
};

function fmtRs(n: number) {
  return `Rs ${Math.round(n).toLocaleString("en-US")}`;
}

function buildSmartFallback(input: z.infer<typeof requestSchema>) {
  const q = input.question.toLowerCase();
  const { metrics, overdueInvoices, business, lang } = input;
  const overdueTotal = overdueInvoices.reduce((s, x) => s + x.amount, 0);

  if (/vat|tva|mra|tax/.test(q)) {
    const reply =
      lang === "fr"
        ? `Votre TVA nette estimée (15% MRA) est de ${fmtRs(metrics.vatDueMur)} sur ${metrics.invoiceCount} factures enregistrées (TVA collectée moins TVA sur dépenses scannées). Pensez à exporter votre relevé PDF avant le 20 du mois.`
        : lang === "mfe"
          ? `Ou VAT net (15% MRA) li ${fmtRs(metrics.vatDueMur)} lor ${metrics.invoiceCount} faktir. Bizin gard ou bann resi depans skane pou redwir VAT avan dat limit 20em sak mwa.`
          : `Your estimated net MRA VAT due (15%) is ${fmtRs(metrics.vatDueMur)} across ${metrics.invoiceCount} invoices (output VAT minus input VAT from your scanned bills). Export your PDF statement before the 20th.`;
    return { reply, whatsappDraft: null };
  }

  if (/overdue|unpaid|chase|remind|impay|retard|pey/.test(q)) {
    if (overdueInvoices.length === 0) {
      return {
        reply:
          lang === "fr"
            ? "Bonne nouvelle ! Vous n'avez aucune facture impayée en ce moment."
            : lang === "mfe"
              ? "Bon nouvel! Ou pena okenn faktir an retar zordi."
              : "Great news — you have zero overdue invoices right now!",
        whatsappDraft: null,
      };
    }
    const first = overdueInvoices[0];
    const listStr = overdueInvoices
      .map((x) => `${x.party} (#${x.ref} · ${fmtRs(x.amount)})`)
      .join(", ");
    const draft =
      lang === "fr"
        ? `Bonjour ${first.party}, petit rappel amical de ${business.name} concernant la facture #${first.ref} (${fmtRs(first.amount)}). Vous pouvez régler facilement par MCB Juice ou virement bancaire. Merci beaucoup !`
        : lang === "mfe"
          ? `Bonzour ${first.party}, enn ti rapel zanti depi ${business.name} pou faktir #${first.ref} (${fmtRs(first.amount)}). Ou kapav peye fasilman lor MCB Juice ou par virmann. Mersi boukou!`
          : `Bonzour ${first.party}! Friendly reminder from ${business.name} regarding invoice #${first.ref} (${fmtRs(first.amount)}). You can settle easily via MCB Juice or bank transfer. Thank you!`;

    const reply =
      lang === "fr"
        ? `Vous avez ${overdueInvoices.length} facture(s) en retard pour un total de ${fmtRs(overdueTotal)} : ${listStr}. Voici un message WhatsApp prêt à envoyer :`
        : lang === "mfe"
          ? `Ou ena ${overdueInvoices.length} faktir an retar pou enn total ${fmtRs(overdueTotal)}: ${listStr}. La enn mesaz WhatsApp pare pou avoye:`
          : `You have ${overdueInvoices.length} overdue invoice(s) totalling ${fmtRs(overdueTotal)}: ${listStr}. Here is a polite WhatsApp reminder ready to send:`;

    return { reply, whatsappDraft: draft };
  }

  if (/enquir|reply|customer|message|kreol|cake|order|deliver|grabbit/.test(q)) {
    const draft =
      lang === "fr"
        ? `Bonjour ! Merci d'avoir contacté ${business.name}. Oui, nous pouvons préparer votre commande avec livraison aujourd'hui à Maurice (ou retrait en boutique). Souhaitez-vous confirmer votre créneau ?`
        : lang === "mfe"
          ? `Bonzour! Mersi pou kontakte ${business.name}. Wi, nou kapav prepar ou komann avek livrezon zordi mem dan Moris (ou bien ou kapav pas pran li). Eski nou konfirme?`
          : `Bonzour! Thank you for messaging ${business.name}. Yes, we can confirm this for you with same-day delivery across Mauritius or store pickup. Would you like us to lock in your slot?`;
    const reply =
      lang === "fr"
        ? `Vous avez ${metrics.pendingOrders} commande(s) active(s) (${metrics.awaitingPickup} en attente de livreur Grabbit). Voici une réponse client prête à envoyer :`
        : lang === "mfe"
          ? `Ou ena ${metrics.pendingOrders} komann aktif (${metrics.awaitingPickup} pe atann rider Grabbit). La enn repons pare pou avoye lor WhatsApp:`
          : `You have ${metrics.pendingOrders} active order(s) (${metrics.awaitingPickup} awaiting Grabbit pickup). Here is a ready-to-send customer reply:`;
    return { reply, whatsappDraft: draft };
  }

  if (/profit|margin|revenue|sales|chiffre|benefis|insight|advice|tip/.test(q)) {
    const reply =
      lang === "fr"
        ? `Chiffre d'affaires : ${fmtRs(metrics.revenueMur)} | Dépenses : ${fmtRs(metrics.expensesMur)} | Bénéfice net : ${fmtRs(metrics.netProfitMur)} (${metrics.marginPct}% de marge). Objectif mensuel atteint à ${metrics.goalPct}%.`
        : lang === "mfe"
          ? `Lavann total: ${fmtRs(metrics.revenueMur)} | Depans: ${fmtRs(metrics.expensesMur)} | Benefis net: ${fmtRs(metrics.netProfitMur)} (${metrics.marginPct}% marz). Ou finn atenn ${metrics.goalPct}% ou lobzektif mwa.`
          : `This month's snapshot: Revenue ${fmtRs(metrics.revenueMur)}, Expenses ${fmtRs(metrics.expensesMur)}, Net Profit ${fmtRs(metrics.netProfitMur)} (${metrics.marginPct}% margin). You are at ${metrics.goalPct}% of your monthly target${overdueTotal > 0 ? ` — chasing your ${fmtRs(overdueTotal)} in overdue invoices will boost cashflow immediately.` : "."}`;
    return { reply, whatsappDraft: null };
  }

  const reply =
    lang === "fr"
      ? `${business.name} : ${fmtRs(metrics.revenueMur)} de ventes, ${fmtRs(metrics.netProfitMur)} de bénéfice net, ${fmtRs(metrics.vatDueMur)} de TVA (15%), ${metrics.pendingOrders} commande(s) active(s) et ${input.bookingsCount} réservation(s). Demandez-moi un rappel WhatsApp, une facture ou un relevé PDF !`
      : lang === "mfe"
        ? `${business.name}: ${fmtRs(metrics.revenueMur)} lavann, ${fmtRs(metrics.netProfitMur)} benefis net, ${fmtRs(metrics.vatDueMur)} VAT (15%), ${metrics.pendingOrders} komann aktif ek ${input.bookingsCount} booking. Demann mwa enn rapel WhatsApp, enn faktir, ou bien enn statement PDF!`
        : `${business.name} live summary: ${fmtRs(metrics.revenueMur)} revenue, ${fmtRs(metrics.netProfitMur)} net profit (${metrics.marginPct}% margin), ${fmtRs(metrics.vatDueMur)} MRA VAT due, ${metrics.pendingOrders} active orders, and ${input.bookingsCount} bookings. Ask me to draft a WhatsApp reminder, check profit, or generate an invoice.`;
  return { reply, whatsappDraft: null };
}

function extractJsonObject(raw: string): unknown {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start > -1 && end > start) {
    return JSON.parse(cleaned.slice(start, end + 1));
  }
  return JSON.parse(cleaned);
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "badRequest");
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "validation");
  }

  const input = parsed.data;
  const fallback = buildSmartFallback(input);

  let env: ServerEnv | null = null;
  try {
    env = getServerEnv();
  } catch {
    env = null;
  }

  if (!env?.AI_API_KEY) {
    return ok({ ...fallback, source: "live-ledger" });
  }

  const apiKey = env.AI_API_KEY;
  const baseUrl = env.AI_BASE_URL.replace(/\/$/, "");
  const model = env.AI_MODEL || "gpt-4o-mini";
  const langLabel = LANG_NAMES[input.lang];

  const systemPrompt = [
    `You are Bazar Business AI Copilot for a Mauritian SME named "${input.business.name}" (${input.business.place}).`,
    `Respond concisely and helpfully in ${langLabel}. Use Mauritian Rupees (Rs) and local context (MRA 15% VAT, MCB Juice, Grabbit delivery).`,
    "Return ONLY JSON with keys:",
    '- "reply": concise 1-3 sentence answer grounded strictly in the live numbers provided.',
    '- "whatsappDraft": optional ready-to-send WhatsApp message (in the requested language) if the user asks for a reminder, follow-up, or customer reply, otherwise null.',
  ].join("\n");

  const contextMsg = JSON.stringify({
    question: input.question,
    metrics: input.metrics,
    overdueInvoices: input.overdueInvoices,
    bookingsCount: input.bookingsCount,
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.25,
        max_tokens: 320,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: contextMsg },
        ],
      }),
      signal: controller.signal,
    });

    if (res.ok) {
      const payload = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = payload.choices?.[0]?.message?.content ?? "";
      const validated = aiReplySchema.safeParse(extractJsonObject(raw));
      if (validated.success) {
        return ok({ ...validated.data, source: "ai" });
      }
    }
  } catch {
    // Clean fallback to live-ledger engine
  } finally {
    clearTimeout(timeout);
  }

  return ok({ ...fallback, source: "live-ledger" });
}
