import type { AppLang } from "@/lib/ai/language";

/** Fixed replies used when the AI model can't be reached, per app language. */
interface BusinessFacts {
  shop: string;
  sales: string;
  kept: string;
  vat: string;
  unpaidCount: number;
  unpaidTotal: string;
  lowStock: number;
}

interface FallbackText {
  /** First line of every fallback, so nobody mistakes it for a real AI answer. */
  offline: string;
  /** Used when the question isn't about anything the fallback can look up. */
  tryAgain: string[];
  yourShop: string;
  ourShop: string;
  reminder: (name: string, shop: string, ref: string, amount: string) => string;
  business: (f: BusinessFacts) => string[];
  services: (rows: string[]) => string[];
  noServices: string[];
  shops: (rows: string[]) => string[];
  noShops: string[];
}

const TEXT: Record<AppLang, FallbackText> = {
  en: {
    offline: "",
    tryAgain: [
      "👋 I can help you right now with **Mauritian shops, 2-tap bookings, stock, sales, or 15% MRA VAT**.",
      "",
      "Try asking: *\"What is my profit this month?\"*, *\"Check low stock\"*, or *\"Best bakeries in Rose Hill\"*."
    ],
    yourShop: "your shop",
    ourShop: "our shop",
    reminder: (name, shop, ref, amount) =>
      `Hello ${name}! A friendly reminder from ${shop} about invoice #${ref} (${amount}). You can pay easily with MCB Juice. Thank you!`,
    business: (f) => [
      `👋 Here is a quick summary for **${f.shop}**:`,
      "",
      `💰 **Total sales:** ${f.sales}`,
      `📈 **Money kept (after costs):** ${f.kept}`,
      `🧾 **Tax to set aside (15% VAT):** ${f.vat}`,
      f.unpaidCount > 0
        ? `⏳ **Unpaid customer bills:** ${f.unpaidCount} (${f.unpaidTotal})`
        : "✅ **Unpaid customer bills:** none",
      f.lowStock > 0
        ? `📦 **Running low:** ${f.lowStock} product(s) may need restocking.`
        : "📦 **Stock:** nothing is running low.",
    ],
    services: (rows) => ["🗓️ **Services you can book now:**", "", ...rows, "", "👇 Tap a service to pick your date and time."],
    noServices: ["🗓️ **Book local services in 2 taps:**", "", "✨ Spas, salons, home repairs, security and airport transfers across Mauritius."],
    shops: (rows) => ["🛍️ **Best matches near you:**", "", ...rows, "", "🚚 Same-day delivery (free from Rs 1,500) and MCB Juice accepted."],
    noShops: ["🇲🇺 **Explore Mauritian shops and services:**", "", "📍 Bagatelle, Tribeca, Caudan, Grand Baie, Curepipe and more.", "🚚 Same-day delivery or free store pickup."],
  },
  fr: {
    offline: "",
    tryAgain: [
      "👋 Je peux vous aider tout de suite avec **les boutiques mauriciennes, réservations, stock, ventes ou TVA 15 %**.",
      "",
      "Essayez : *« Quel est mon bénéfice ce mois-ci ? »* ou *« Vérifier le stock bas »*."
    ],
    yourShop: "votre boutique",
    ourShop: "notre boutique",
    reminder: (name, shop, ref, amount) =>
      `Bonjour ${name} ! Petit rappel de ${shop} concernant la facture n°${ref} (${amount}). Vous pouvez payer facilement avec MCB Juice. Merci !`,
    business: (f) => [
      `👋 Voici un résumé rapide pour **${f.shop}** :`,
      "",
      `💰 **Ventes totales :** ${f.sales}`,
      `📈 **Argent gardé (après les coûts) :** ${f.kept}`,
      `🧾 **TVA à mettre de côté (15 %) :** ${f.vat}`,
      f.unpaidCount > 0
        ? `⏳ **Factures clients impayées :** ${f.unpaidCount} (${f.unpaidTotal})`
        : "✅ **Factures clients impayées :** aucune",
      f.lowStock > 0
        ? `📦 **Stock bas :** ${f.lowStock} produit(s) à réapprovisionner.`
        : "📦 **Stock :** aucun produit en baisse.",
    ],
    services: (rows) => ["🗓️ **Services disponibles à la réservation :**", "", ...rows, "", "👇 Touchez un service pour choisir la date et l'heure."],
    noServices: ["🗓️ **Réservez un service local en 2 gestes :**", "", "✨ Spas, salons, réparations, sécurité et transferts aéroport partout à Maurice."],
    shops: (rows) => ["🛍️ **Les meilleurs résultats près de vous :**", "", ...rows, "", "🚚 Livraison le jour même (gratuite dès Rs 1,500) et MCB Juice accepté."],
    noShops: ["🇲🇺 **Découvrez les boutiques et services de Maurice :**", "", "📍 Bagatelle, Tribeca, Caudan, Grand Baie, Curepipe et plus.", "🚚 Livraison le jour même ou retrait gratuit en boutique."],
  },
  mfe: {
    offline: "",
    tryAgain: [
      "👋 Mo kapav ed ou toutswit ar **bann laboutik Moris, rezervasion, stok, lavant ouswa TVA 15%**.",
      "",
      "Esey demann: *\"Konbien profi mo finn fer sa mwa-la?\"* ouswa *\"Tsek stok ki pe fini\"*."
    ],
    yourShop: "ou laboutik",
    ourShop: "nou laboutik",
    reminder: (name, shop, ref, amount) =>
      `Bonzour ${name}! Enn ti rapel depi ${shop} lor faktir #${ref} (${amount}). Ou kapav pey fasil ar MCB Juice. Mersi!`,
    business: (f) => [
      `👋 Ala enn rezime rapid pou **${f.shop}**:`,
      "",
      `💰 **Total lavant:** ${f.sales}`,
      `📈 **Kas ki reste (apre depans):** ${f.kept}`,
      `🧾 **TVA pou met de kote (15%):** ${f.vat}`,
      f.unpaidCount > 0
        ? `⏳ **Faktir klian pa ankor peye:** ${f.unpaidCount} (${f.unpaidTotal})`
        : "✅ **Faktir klian pa ankor peye:** okenn",
      f.lowStock > 0
        ? `📦 **Stok ba:** ${f.lowStock} prodwi bizin ranpli.`
        : "📦 **Stok:** nanye pa pe fini.",
    ],
    services: (rows) => ["🗓️ **Servis ki ou kapav rezerve aster:**", "", ...rows, "", "👇 Tap lor enn servis pou swazir dat ek ler."],
    noServices: ["🗓️ **Rezerv enn servis dan 2 tap:**", "", "✨ Spa, salon, reparasion, sekirite ek transfer erport partou dan Moris."],
    shops: (rows) => ["🛍️ **Bann meyer rezilta pre kot ou:**", "", ...rows, "", "🚚 Livrezon mem zour (gratis depi Rs 1,500) ek MCB Juice aksepte."],
    noShops: ["🇲🇺 **Dekouver bann laboutik ek servis Moris:**", "", "📍 Bagatelle, Tribeca, Caudan, Grand Baie, Curepipe ek plis.", "🚚 Livrezon mem zour ouswa pran gratis dan laboutik."],
  },
};

export function fallbackText(lang: AppLang): FallbackText {
  return TEXT[lang];
}
