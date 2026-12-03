import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { getAiParser } from "@/lib/sales/ai-parse";
import { buildSaleDraft, matchProduct, type SaleDraft } from "@/lib/sales/draft";
import { commitDraft, learnAlias, loadAliases, loadCatalogue, todayTotals, voidEntry } from "@/lib/sales/ledger";
import { sttConfigured, transcribe } from "@/lib/sales/stt";
import { downloadMedia, markRead, sendButtons, sendText } from "@/lib/whatsapp/client";

/**
 * The WhatsApp bookkeeper's conversation. Rule #1: nothing reaches the ledger until the
 * merchant taps ✅ (or replies YES / WI / OUI). Every saved sale gets a ref and can be undone.
 */

export type IncomingMessage = {
  id: string;
  from: string;                // the sender's number, digits only (Meta's wa_id)
  type: string;                // text | audio | interactive | button | …
  text?: string;
  audioId?: string;
  buttonId?: string;
};

type Lang = "en" | "fr" | "mfe";

function guessLang(t: string): Lang {
  const s = ` ${t.toLowerCase()} `;
  if (/\s(enn|ek|trwa|kat|sink|kafe|gato|vann|finn|mo|nou|zordi|wi|kas|peye|ankor|jodi|ki)\s/.test(s)) return "mfe";
  if (/\s(vendu|deux|trois|et|oui|carte|espèces|especes|aujourd'hui|merci|bonjour|annuler)\s/.test(s)) return "fr";
  return "en";
}

const T = {
  linkFirst: {
    en: "👋 This number isn't linked to a BizConnect shop yet.\nOpen your dashboard → Settings → WhatsApp bookkeeping, tap “Link WhatsApp”, then send the code here like: LINK 123456",
    fr: "👋 Ce numéro n'est pas encore relié à une boutique BizConnect.\nOuvrez votre tableau de bord → Réglages → Comptabilité WhatsApp, touchez « Relier WhatsApp », puis envoyez ici : LINK 123456",
    mfe: "👋 Sa nimero-la pa ankor konekte avek enn biznes BizConnect.\nAl lor ou dashboard → Settings → WhatsApp bookkeeping, tap “Link WhatsApp”, apre avoy kod-la isi, kouma: LINK 123456",
  },
  linked: {
    en: (shop: string) => `✅ Linked to ${shop}. Send a sale like “2 iced coffee 1 panini Rs 380 Juice” (text or voice). I'll show it to you before saving. Send HELP any time.`,
    fr: (shop: string) => `✅ Relié à ${shop}. Envoyez une vente comme « 2 café 1 panini Rs 380 Juice » (texte ou vocal). Je vous la montre avant d'enregistrer. Envoyez AIDE à tout moment.`,
    mfe: (shop: string) => `✅ Konekte avek ${shop}. Avoy enn lavant kouma “de kafe ek enn panini 380 Juice” (ekrir ouswa vokal). Mo pou montre ou avan mo anrezistre. Avoy ED nimport ki ler.`,
  },
  badCode: {
    en: "That code is wrong or expired. Make a new one on your dashboard (it lasts 15 minutes).",
    fr: "Ce code est faux ou expiré. Créez-en un nouveau sur votre tableau de bord (valable 15 minutes).",
    mfe: "Sa kod-la pa bon ouswa li finn expire. Fer enn nouvo lor ou dashboard (li dir 15 minit).",
  },
  help: {
    en: "🧾 *BizConnect bookkeeper*\n• Send a sale: “3 samoussa 1 dholl puri cash” or a voice note\n• *TODAY* – today's sales\n• *UNDO* – cancel the last sale you saved\n• Unpaid? add “credit” / “pa ankor peye”\nNothing is saved until you tap ✅.",
    fr: "🧾 *Comptable BizConnect*\n• Envoyez une vente : « 3 samoussas 1 dholl puri espèces » ou un vocal\n• *AUJOURD'HUI* – ventes du jour\n• *ANNULER* – annule la dernière vente enregistrée\n• Pas payé ? ajoutez « crédit »\nRien n'est enregistré avant que vous touchiez ✅.",
    mfe: "🧾 *Kontab BizConnect*\n• Avoy enn lavant: “trwa samoussa enn dholl puri kas” ouswa enn vokal\n• *JODI* – lavant zordi\n• *DEFER* – anil dernie lavant\n• Pa ankor peye? azout “kredi”\nNarien pa anrezistre avan ou tap ✅.",
  },
  voiceSoon: {
    en: "🎙 Voice notes will work soon. For now, please type the sale, e.g. “2 kafe 1 panini 380 Juice”.",
    fr: "🎙 Les vocaux arrivent bientôt. Pour l'instant, tapez la vente, ex. « 2 café 1 panini 380 Juice ».",
    mfe: "🎙 Vokal pou bientot marse. Pou koumans, ekrir lavant-la, ex. “de kafe enn panini 380 Juice”.",
  },
  voiceFail: {
    en: "🎙 I couldn't hear that clearly. Try again a bit closer to the phone, or type it.",
    fr: "🎙 Je n'ai pas bien entendu. Réessayez plus près du téléphone, ou tapez la vente.",
    mfe: "🎙 Mo pa finn tann bien. Reesey pli pre ar telefonn, ouswa ekrir li.",
  },
  noSale: {
    en: "I couldn't find a sale in that. Try: “2 iced coffee 1 panini Rs 380 cash”. Send HELP for more.",
    fr: "Je n'ai pas trouvé de vente. Essayez : « 2 café 1 panini Rs 380 espèces ». Envoyez AIDE.",
    mfe: "Mo pa trouv enn lavant ladan. Esey: “de kafe enn panini 380 kas”. Avoy ED.",
  },
  saved: {
    en: (ref: string, total: string) => `✅ Saved ${ref} · ${total}. It's on your dashboard now. Mistake? Reply UNDO.`,
    fr: (ref: string, total: string) => `✅ Enregistré ${ref} · ${total}. C'est sur votre tableau de bord. Erreur ? Répondez ANNULER.`,
    mfe: (ref: string, total: string) => `✅ Anrezistre ${ref} · ${total}. Li lor ou dashboard aster. Erer? Reponn DEFER.`,
  },
  cancelled: {
    en: "❌ Not saved. Send the sale again whenever you're ready.",
    fr: "❌ Non enregistré. Renvoyez la vente quand vous voulez.",
    mfe: "❌ Pa anrezistre. Reavoy lavant-la kan ou pare.",
  },
  edit: {
    en: "✏️ No problem. Send the corrected sale as a new message (I've dropped the old one).",
    fr: "✏️ Pas de souci. Envoyez la vente corrigée dans un nouveau message (l'ancienne est supprimée).",
    mfe: "✏️ Pa gagn traka. Avoy lavant korek-la dan enn nouvo mesaz (mo finn tir sa enn-la).",
  },
  nothingPending: {
    en: "There's no sale waiting for confirmation. Send a new one!",
    fr: "Aucune vente en attente. Envoyez-en une nouvelle !",
    mfe: "Pena okenn lavant pe atann. Avoy enn nouvo!",
  },
  undone: {
    en: (ref: string) => `↩️ ${ref} cancelled and stock put back.`,
    fr: (ref: string) => `↩️ ${ref} annulée, stock remis.`,
    mfe: (ref: string) => `↩️ ${ref} anile, stok remet.`,
  },
  nothingToUndo: {
    en: "Nothing to undo (only sales from the last 30 minutes can be undone here; older ones from the dashboard).",
    fr: "Rien à annuler (seulement les ventes des 30 dernières minutes ; les autres depuis le tableau de bord).",
    mfe: "Narien pou defer (zis lavant dan dernie 30 minit; lezot depi dashboard).",
  },
  autoSaved: {
    en: (ref: string) => `✅ *Saved automatically* · ${ref}\nEverything matched your products. Wrong? Tap Undo (or reply UNDO).`,
    fr: (ref: string) => `✅ *Enregistré automatiquement* · ${ref}\nTout correspond à vos produits. Erreur ? Touchez Annuler (ou répondez ANNULER).`,
    mfe: (ref: string) => `✅ *Anrezistre otomatikman* · ${ref}\nTou finn koresponn ar ou prodwi. Erer? Tap Defer (ouswa reponn DEFER).`,
  },
  learned: {
    en: (w: string, name: string) => `🧠 Got it: “${w}” = ${name}. I'll remember that for your shop.`,
    fr: (w: string, name: string) => `🧠 Compris : « ${w} » = ${name}. Je m'en souviendrai pour votre boutique.`,
    mfe: (w: string, name: string) => `🧠 Mo finn konpran: “${w}” = ${name}. Mo pou rapel sa pou ou biznes.`,
  },
  teachNotFound: {
    en: (name: string) => `I can't find “${name}” in your products. Check the name on your dashboard and try again.`,
    fr: (name: string) => `Je ne trouve pas « ${name} » dans vos produits. Vérifiez le nom sur le tableau de bord.`,
    mfe: (name: string) => `Mo pa trouv “${name}” dan ou prodwi. Verifie nom-la lor dashboard.`,
  },
  teachHint: {
    en: (w: string) => `💡 Teach me: reply “${w} = product name”`,
    fr: (w: string) => `💡 Apprenez-moi : répondez « ${w} = nom du produit »`,
    mfe: (w: string) => `💡 Aprann mwa: reponn “${w} = nom prodwi”`,
  },
  error: {
    en: "⚠️ Something went wrong on our side and nothing was saved. Please try again in a minute.",
    fr: "⚠️ Un problème de notre côté, rien n'a été enregistré. Réessayez dans une minute.",
    mfe: "⚠️ Ena enn problem lor nou kote, narien pa finn anrezistre. Reesey dan enn minit.",
  },
} as const;

const METHOD: Record<SaleDraft["method"], string> = {
  cash: "Cash", mcb_juice: "MCB Juice", card: "Card", blink: "Blink", bank_transfer: "Bank transfer", unpaid: "Not paid yet (credit)",
};
const rs = (n: number | null) => (n === null ? "Rs ?" : `Rs ${n.toLocaleString("en-MU", { maximumFractionDigits: 2 })}`);

const FLAG_TEXT: Record<Lang, Record<string, string>> = {
  en: { unknown_item: "an item isn't in your products", check_item: "check the item name", line_price_differs: "a price differs from your list", not_enough_stock: "stock is lower than this", total_mismatch: "the total you said ≠ items", no_price: "no price found" },
  fr: { unknown_item: "un article n'est pas dans vos produits", check_item: "vérifiez le nom", line_price_differs: "un prix diffère de votre liste", not_enough_stock: "stock insuffisant", total_mismatch: "le total ≠ articles", no_price: "pas de prix" },
  mfe: { unknown_item: "enn zafer pa dan ou lis prodwi", check_item: "verifie nom-la", line_price_differs: "enn pri pa parey ar ou lis", not_enough_stock: "stok pa ase", total_mismatch: "total ki ou dir ≠ zafer", no_price: "pena pri" },
};

function draftCard(d: SaleDraft, lang: Lang, transcript?: string): string {
  const head = { en: "🧾 *Is this right?*", fr: "🧾 *C'est bien ça ?*", mfe: "🧾 *Eski sa korek?*" }[lang];
  const lines = d.lines.map((l) => `• ${l.qty} × ${l.name}${l.match === "unknown" ? " ❓" : l.match === "close" ? " (?)" : ""} — ${rs(l.lineTotalMur)}`);
  const flags = d.flags.map((f) => FLAG_TEXT[lang][f]).filter(Boolean);
  return [
    transcript ? `🎙 “${transcript.slice(0, 200)}”` : null,
    head,
    ...lines,
    `*Total: ${rs(d.totalMur)}* · ${METHOD[d.method]}`,
    d.totalMur ? `(VAT incl. ${rs(Math.round((d.totalMur * 15) / 115 * 100) / 100)})` : null,
    flags.length ? `⚠️ ${flags.join("; ")}` : null,
    ...d.lines.filter((l) => l.match === "unknown").slice(0, 1).map((l) => T.teachHint[lang](l.spoken)),
  ].filter(Boolean).join("\n");
}

const BTN = {
  en: { yes: "✅ Save", edit: "✏️ Fix", no: "❌ Cancel", undo: "↩️ Undo" },
  fr: { yes: "✅ Enregistrer", edit: "✏️ Corriger", no: "❌ Annuler", undo: "↩️ Annuler" },
  mfe: { yes: "✅ Anrezistre", edit: "✏️ Koriz", no: "❌ Anile", undo: "↩️ Defer" },
};

/** Clear enough to save without asking: every item is one of the shop's products, prices and total agree. */
function isConfident(d: SaleDraft): boolean {
  return d.flags.length === 0 && d.totalMur !== null && d.totalMur > 0 && d.lines.length > 0 && d.lines.every((l) => l.match === "exact");
}

async function langFor(db: SupabaseClient, phone: string, text: string | undefined): Promise<Lang> {
  if (text && text.trim().split(/\s+/).length > 1) return guessLang(text);
  // short replies ("YES") → reuse the language of their last draft
  const { data } = await db.from("sale_drafts").select("transcript").eq("from_phone", phone).order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data?.transcript ? guessLang(data.transcript as string) : text ? guessLang(text) : "en";
}

export async function handleIncoming(db: SupabaseClient, msg: IncomingMessage): Promise<void> {
  // 1. Meta may retry: handle each message id once.
  const { error: dupe } = await db.from("whatsapp_events").insert({ message_id: msg.id });
  if (dupe) { if (dupe.code !== "23505") console.error("[whatsapp] dedupe failed", dupe.code); return; }
  void markRead(msg.id);

  const phone = msg.from.replace(/\D/g, "");
  const text = msg.text?.trim() ?? "";
  const lang = await langFor(db, phone, text);
  const say = (s: string) => sendText(phone, s);

  try {
    // 2. Linking: "LINK 123456"
    const link = /^(link|lier|konekte)\s*(\d{6})$/i.exec(text);
    if (link) {
      const nowIso = new Date().toISOString();
      const { data: code } = await db
        .from("whatsapp_link_codes")
        .update({ used_at: nowIso })
        .eq("code", link[2])
        .is("used_at", null)
        .gt("expires_at", nowIso)
        .select("shop_id")
        .maybeSingle();
      if (!code) { await say(T.badCode[lang]); return; }
      await db.from("shop_whatsapp_numbers").upsert({ shop_id: code.shop_id, phone_e164: phone, verified_at: nowIso }, { onConflict: "phone_e164" });
      const { data: shop } = await db.from("shops").select("name").eq("id", code.shop_id).maybeSingle();
      await say(T.linked[lang]((shop?.name as string) ?? "your shop"));
      return;
    }

    // 3. Who is this? Only verified numbers can record sales.
    const { data: num } = await db.from("shop_whatsapp_numbers").select("shop_id").eq("phone_e164", phone).maybeSingle();
    if (!num) { await say(T.linkFirst[lang]); return; }
    const shopId = num.shop_id as string;

    // 4a. Undo button under an auto-saved sale
    const undoBtn = /^undo:([0-9a-f-]{36})$/.exec(msg.buttonId ?? "");
    if (undoBtn) {
      const { data: e } = await db.from("ledger_entries").select("id, ref").eq("id", undoBtn[1]).eq("shop_id", shopId)
        .gt("created_at", new Date(Date.now() - 24 * 3600_000).toISOString()).maybeSingle();
      if (!e || !(await voidEntry(db, shopId, e.id as string))) { await say(T.nothingToUndo[lang]); return; }
      await say(T.undone[lang](e.ref as string));
      return;
    }

    // 4b. Teaching a word: "ti kafe = iced coffee"
    const teach = /^(.{2,40}?)\s*(?:=|means|vedir|veut dire)\s*(.{2,80})$/i.exec(text);
    if (teach && !/\d/.test(teach[1]!)) {
      const catalogue = await loadCatalogue(db, shopId);
      const { item, score } = matchProduct(teach[2]!, catalogue);
      if (!item || score < 0.6) { await say(T.teachNotFound[lang](teach[2]!.trim())); return; }
      if (!(await learnAlias(db, shopId, teach[1]!, item.id))) throw new Error("alias_save_failed");
      await say(T.learned[lang](teach[1]!.trim(), item.name));
      return;
    }

    // 4c. Buttons on a draft card
    const btn = /^(confirm|edit|cancel):([0-9a-f-]{36})$/.exec(msg.buttonId ?? "");
    const word = text.toLowerCase().replace(/[!.?]/g, "").trim();
    let action: "confirm" | "edit" | "cancel" | null = btn ? (btn[1] as "confirm" | "edit" | "cancel") : null;
    if (!action && /^(yes|y|ok|okay|wi|oui|save|confirm|✅)$/.test(word)) action = "confirm";
    if (!action && /^(no|non|cancel|anile|annule|annuler|❌)$/.test(word)) action = "cancel";
    if (action) {
      let q = db.from("sale_drafts").select("id, draft, status").eq("shop_id", shopId).eq("from_phone", phone).eq("status", "pending").gt("expires_at", new Date().toISOString());
      q = btn ? q.eq("id", btn[2]) : q.order("created_at", { ascending: false }).limit(1);
      const { data: d } = await q.maybeSingle();
      if (!d) { await say(T.nothingPending[lang]); return; }
      if (action !== "confirm") {
        await db.from("sale_drafts").update({ status: "cancelled" }).eq("id", d.id).eq("status", "pending");
        await say(action === "edit" ? T.edit[lang] : T.cancelled[lang]);
        return;
      }
      // claim the draft first so a double tap can't save it twice
      const { data: claimed } = await db.from("sale_drafts").update({ status: "confirmed" }).eq("id", d.id).eq("status", "pending").select("id").maybeSingle();
      if (!claimed) { await say(T.nothingPending[lang]); return; }
      const draft = d.draft as SaleDraft;
      // The merchant approved a "close" guess: remember their word for next time.
      for (const l of draft.lines) if (l.match === "close" && l.productId) await learnAlias(db, shopId, l.spoken, l.productId);
      const entry = await commitDraft(db, { shopId, draft, draftId: d.id as string, phone, source: "whatsapp" });
      await db.from("sale_drafts").update({ ledger_entry_id: entry.id }).eq("id", d.id);
      const low = entry.lowStock.length ? `\n📦 Low stock: ${entry.lowStock.map((p) => `${p.name} (${p.stock} left)`).join(", ")}` : "";
      await say(T.saved[lang](entry.ref, rs(draft.totalMur)) + low);
      return;
    }

    // 5. Commands
    if (/^(help|aide|ed|menu|\?)$/.test(word)) { await say(T.help[lang]); return; }
    if (/^(today|jodi|zordi|aujourd'?hui|total)$/.test(word)) {
      const t = await todayTotals(db, shopId);
      const methods = Object.entries(t.byMethod).map(([m, v]) => `${METHOD[m as SaleDraft["method"]] ?? m}: ${rs(v)}`).join("\n");
      await say(`📊 *Today* · ${t.count} sale(s)\nPaid: *${rs(t.paid)}*${t.unpaid ? `\nOn credit: ${rs(t.unpaid)}` : ""}${methods ? `\n${methods}` : ""}`);
      return;
    }
    if (/^(undo|defer|annuler derniere|annule derniere|undo last)$/.test(word)) {
      const { data: last } = await db.from("ledger_entries").select("id, ref").eq("shop_id", shopId).eq("created_by_phone", phone).neq("status", "void")
        .gt("created_at", new Date(Date.now() - 30 * 60_000).toISOString()).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (!last || !(await voidEntry(db, shopId, last.id as string))) { await say(T.nothingToUndo[lang]); return; }
      await say(T.undone[lang](last.ref as string));
      return;
    }

    // 6. A sale: voice note → text, then the shared brain
    let saleText = text;
    let transcript: string | undefined;
    if (msg.type === "audio" && msg.audioId) {
      if (!sttConfigured()) { await say(T.voiceSoon[lang]); return; }
      const media = await downloadMedia(msg.audioId);
      const heard = media ? await transcribe(media.bytes, media.mime) : null;
      if (!heard) { await say(T.voiceFail[lang]); return; }
      saleText = transcript = heard;
    }
    if (!saleText) { await say(T.help[lang]); return; }

    const catalogue = await loadCatalogue(db, shopId);
    const aliases = await loadAliases(db, shopId);
    const draft = await buildSaleDraft(saleText, catalogue, { aliases, ai: getAiParser() });
    if (!draft.lines.length || draft.totalMur === null) { await say(T.noSale[guessLang(saleText)]); return; }

    // a new sale replaces any older pending one from this phone
    await db.from("sale_drafts").update({ status: "expired" }).eq("shop_id", shopId).eq("from_phone", phone).eq("status", "pending");
    const confident = isConfident(draft);
    const { data: saved, error } = await db.from("sale_drafts")
      .insert({ shop_id: shopId, source: "whatsapp", from_phone: phone, transcript: saleText.slice(0, 2000), draft, status: confident ? "confirmed" : "pending" })
      .select("id").single();
    if (error || !saved) throw new Error(`draft_insert_failed:${error?.code}`);
    const l = guessLang(saleText);

    if (confident) {
      // Clear sale: save now, show what was saved, offer Undo.
      const entry = await commitDraft(db, { shopId, draft, draftId: saved.id as string, phone, source: "whatsapp" });
      await db.from("sale_drafts").update({ ledger_entry_id: entry.id }).eq("id", saved.id);
      const card = draftCard(draft, l, transcript).replace(/^.*\*(Is this right\?|C'est bien ça \?|Eski sa korek\?)\*.*$/m, "").replace(/\n{2,}/g, "\n").trim();
      const low = entry.lowStock.length ? `\n📦 Low stock: ${entry.lowStock.map((p) => `${p.name} (${p.stock} left)`).join(", ")}` : "";
      await sendButtons(phone, `${T.autoSaved[l](entry.ref)}\n${card}${low}`, [{ id: `undo:${entry.id}`, title: BTN[l].undo }]);
      return;
    }
    await sendButtons(phone, draftCard(draft, l, transcript), [
      { id: `confirm:${saved.id}`, title: BTN[l].yes },
      { id: `edit:${saved.id}`, title: BTN[l].edit },
      { id: `cancel:${saved.id}`, title: BTN[l].no },
    ]);
  } catch (err) {
    console.error("[whatsapp] handling failed", err instanceof Error ? err.message : err);
    await say(T.error[lang]);
  }
}

/** Pulls the messages out of Meta's webhook payload. */
export function extractMessages(payload: unknown): IncomingMessage[] {
  const out: IncomingMessage[] = [];
  const entries = (payload as { entry?: unknown[] })?.entry ?? [];
  for (const e of entries as Array<{ changes?: Array<{ value?: { messages?: unknown[] } }> }>) {
    for (const ch of e.changes ?? []) {
      for (const m of (ch.value?.messages ?? []) as Array<Record<string, unknown>>) {
        const id = typeof m.id === "string" ? m.id : null;
        const from = typeof m.from === "string" ? m.from : null;
        if (!id || !from) continue;
        const type = String(m.type ?? "");
        const interactive = m.interactive as { button_reply?: { id?: string; title?: string } } | undefined;
        const button = m.button as { payload?: string; text?: string } | undefined;
        out.push({
          id, from, type,
          text: (m.text as { body?: string } | undefined)?.body ?? interactive?.button_reply?.title ?? button?.text,
          audioId: (m.audio as { id?: string } | undefined)?.id,
          buttonId: interactive?.button_reply?.id ?? button?.payload,
        });
      }
    }
  }
  return out;
}
