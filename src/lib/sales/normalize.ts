/**
 * Turns a spoken or typed sale ("de kafe ek enn panini 380 roupi Juice") into clean tokens:
 * number words → digits (Kreol Morisien, Français, English), money and payment words → tags.
 * Pure functions, no AI: this runs first so the AI (when configured) only has to do the hard part,
 * and so typed sales still work when no AI key is set.
 */

export type PaymentMethod = "cash" | "mcb_juice" | "card" | "blink" | "bank_transfer" | "unpaid";

const NUMBER_WORDS: Record<string, number> = {
  // Kreol Morisien
  enn: 1, en: 1, de: 2, trwa: 3, kat: 4, sink: 5, sis: 6, set: 7, wit: 8, nef: 9, dis: 10,
  onz: 11, douz: 12, trez: 13, kinz: 15, ven: 20, trant: 30, karant: 40, sinkant: 50, san: 100,
  // Français
  un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9,
  onze: 11, douze: 12, quinze: 15, vingt: 20, trente: 30, cent: 100,
  // English
  one: 1, a: 1, an: 1, two: 2, three: 3, four: 4, five: 5, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, fifty: 50, hundred: 100,
};

/** Words that join items ("and"), in all three languages. */
export const JOINERS = new Set(["ek", "et", "and", "plus", "&", "+", "avek", "with"]);

/** Words that mark a price (Rs 380, 380 roupi, 380 rupees). */
export const MONEY_WORDS = new Set(["rs", "roupi", "rupees", "rupee", "rupi", "mur", "roupies"]);

const PAYMENT_PATTERNS: Array<[RegExp, PaymentMethod]> = [
  [/\b(pa ankor peye|pa finn peye|lor kredi|kredi|credit|a credit|non paye|not paid|unpaid|later|pli tar)\b/, "unpaid"],
  // "Juice" is also a drink: only a payment as "MCB Juice", after "peye/paid/par/lor/via/with", or as the last word.
  [/\b(mcb ?juice|my\.?t ?money)\b|\b(peye|paye|paid|par|lor|via|with|avek)\s+juice\b|\bjuice\s*$/, "mcb_juice"],
  [/\bblink\b/, "blink"],
  [/\b(kart|carte|card|visa|mastercard)\b/, "card"],
  [/\b(virement|bank transfer|transfer|transfe)\b/, "bank_transfer"],
  [/\b(kas|cash|espese|espece|especes|lazan)\b/, "cash"],
];

export function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** Lowercase, no accents, "Rs380" → "rs 380", "2x" → "2 x". */
export function cleanText(s: string): string {
  return stripAccents(s.toLowerCase())
    .replace(/rs\.?\s*(\d)/g, "rs $1")
    .replace(/(\d)\s*(rs|roupi)\b/g, "$1 $2")
    .replace(/(\d),(\d{3})\b/g, "$1$2")          // 1,250 → 1250
    .replace(/(\d)\s*x\b/g, "$1 x ")
    .replace(/\bx\s*(\d)/g, " x $1")
    .replace(/[^a-z0-9.&+'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function detectPayment(text: string): PaymentMethod | null {
  const t = cleanText(text);
  for (const [re, method] of PAYMENT_PATTERNS) if (re.test(t)) return method;
  return null;
}

/** Remove payment phrases so they aren't mistaken for items. */
export function removePaymentWords(text: string): string {
  let t = cleanText(text);
  for (const [re] of PAYMENT_PATTERNS) t = t.replace(new RegExp(re.source, "g"), " ");
  return t.replace(/\b(peye|paye|paid|par|lor|with|avek|via)\b/g, " ").replace(/\s+/g, " ").trim();
}

export type Token = { kind: "num"; value: number } | { kind: "word"; value: string } | { kind: "money" } | { kind: "join" };

export function tokenize(text: string): Token[] {
  const out: Token[] = [];
  for (const raw of cleanText(text).split(" ")) {
    if (!raw || raw === "x") continue;
    if (/^\d+(\.\d+)?$/.test(raw)) out.push({ kind: "num", value: Number(raw) });
    else if (MONEY_WORDS.has(raw)) out.push({ kind: "money" });
    else if (JOINERS.has(raw)) out.push({ kind: "join" });
    else if (raw in NUMBER_WORDS && !(raw === "a" || raw === "an" || raw === "de" || raw === "en") ) out.push({ kind: "num", value: NUMBER_WORDS[raw]! });
    else if (raw === "de" || raw === "en" || raw === "a" || raw === "an") out.push({ kind: "word", value: raw }); // ambiguous: decided by the parser
    else out.push({ kind: "word", value: raw });
  }
  return out;
}

export function numberWord(w: string): number | null {
  return w in NUMBER_WORDS ? NUMBER_WORDS[w]! : null;
}

/** Common Kreol/French/English spellings of the same thing, so "gato pima" finds "Gâteau piment". */
const ALIASES: Record<string, string> = {
  gato: "gateau", gateaux: "gateau", kafe: "cafe", coffee: "cafe", pima: "piment", dipin: "pain",
  pin: "pain", bread: "pain", diri: "riz", rice: "riz", poul: "poulet", chicken: "poulet", lafarinn: "farine",
  dipe: "pain", samousa: "samoussa", samosa: "samoussa", dalpouri: "dholl puri", dholl: "dholl", farata: "farata",
  ji: "jus", juice: "jus", dite: "the", tea: "the", dilo: "eau", water: "eau", sandwich: "sandwich", panini: "panini",
};

const singularWord = (w: string) => (w.length > 3 && /[sx]$/.test(w) && !/(ss|us|is)$/.test(w) ? w.slice(0, -1) : w);
export function canonicalWords(s: string): string[] {
  return cleanText(s).split(" ").filter(Boolean).map((w) => ALIASES[w] ?? ALIASES[singularWord(w)] ?? singularWord(w));
}

/** "Sold …", "Vendu …", "Mo finn vann …": words that introduce a sale, not items. */
export const SALE_WORDS = new Set([
  "sold", "sell", "sale", "sales", "i", "we", "have", "just", "today", "customer", "bought",
  "vendu", "vendus", "vente", "vendre", "j", "ai", "on", "a", "client",
  "vann", "vande", "vandi", "finn", "mo", "nou", "zordi", "klian", "lavant", "aste", "achete",
]);
