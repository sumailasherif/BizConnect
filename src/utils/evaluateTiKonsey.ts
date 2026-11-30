import {
  TI_KONSEY_MASTER_PLAYBOOKS,
  type TiKonseyMasterPlaybook,
  type TiKonseyMetricRule,
} from "@/data/tiKonseyPlaybooks";

export type TiKonseyLang = "en" | "fr" | "mfe";
/** Live shop numbers. A missing field is "unknown": its rule never fires, so nothing is guessed. */
export type TiKonseyMetrics = Record<string, number | string | boolean | null | undefined>;

export interface TiKonseyTip {
  id: string;
  pillar: TiKonseyMasterPlaybook["pillar"];
  metric: string;
  callout: string;
  cardTitle: string;
  cardBody: string;
  actionLabel: string;
  prompt: string;
}

const rs = (n: number) => `Rs ${Math.round(Math.abs(n)).toLocaleString("en-US")}`;
const pct = (n: number) => `${Math.round(Math.abs(n) * 100)}%`;
const n0 = (n: number) => `${Math.round(n)}`;

type Callout = Record<TiKonseyLang, (v: number) => string>;
const callout = (en: Callout["en"], fr: Callout["fr"], mfe: Callout["mfe"]): Callout => ({ en, fr, mfe });

const CALLOUTS: Record<string, Callout> = {
  net_cash_flow_rs: callout((v) => `Last 30 days: ${rs(v)} more went out than came in`, (v) => `30 derniers jours : ${rs(v)} de plus sorti qu'entré`, (v) => `Dernie 30 zour: ${rs(v)} anplis finn sorti ki rantre`),
  unpaid_credit_ratio: callout((v) => `${pct(v)} of your last 30 days of sales is still unpaid`, (v) => `${pct(v)} de vos ventes sur 30 jours restent impayées`, (v) => `${pct(v)} ou lavant 30 zour pankor peye`),
  cash_buffer_deficit_rs: callout((v) => `You are ${rs(v)} short of a safe cash cushion`, (v) => `Il manque ${rs(v)} pour une réserve sûre`, (v) => `Manke ${rs(v)} pou enn rezerv sir`),
  gross_margin_pct: callout((v) => `You keep about ${pct(v)} of each sale after item costs`, (v) => `Vous gardez environ ${pct(v)} de chaque vente après coûts`, (v) => `Ou gard anviron ${pct(v)} lor sak lavant apre kou`),
  item_cost_change_pct: callout((v) => `Supply costs are up ${pct(v)} in 14 days`, (v) => `Coûts en hausse de ${pct(v)} en 14 jours`, (v) => `Kou finn monte ${pct(v)} dan 14 zour`),
  opex_to_revenue_pct: callout((v) => `Bills take ${pct(v)} of your last 30 days of sales`, (v) => `Les dépenses prennent ${pct(v)} des ventes sur 30 jours`, (v) => `Depans pran ${pct(v)} ou lavant 30 zour`),
  avg_stock_days: callout((v) => `Stock sits about ${n0(v)} days before selling`, (v) => `Le stock reste environ ${n0(v)} jours`, (v) => `Stok res anviron ${n0(v)} zour`),
  top_concentration_pct: callout((v) => `${pct(v)} of your sales come from just two items or groups`, (v) => `${pct(v)} des ventes viennent de deux articles`, (v) => `${pct(v)} lavant sorti dan de artik selman`),
  personal_draw_rs: callout((v) => `${rs(v)} taken for personal use in 30 days`, (v) => `${rs(v)} retirés pour usage personnel en 30 jours`, (v) => `${rs(v)} tire pou ou-mem dan 30 zour`),
  unverified_entries_count: callout((v) => `${n0(v)} entries this week are not checked yet`, (v) => `${n0(v)} écritures non vérifiées cette semaine`, (v) => `${n0(v)} antre pankor verifie sa semenn-la`),
  top_item_sales_change_pct: callout((v) => `Your top seller is down ${pct(v)} this week`, (v) => `Votre meilleure vente baisse de ${pct(v)} cette semaine`, (v) => `Ou pli gro lavant finn bese ${pct(v)} sa semenn-la`),
  orders_change_pct: callout((v) => `Sales count is down ${pct(v)} over the last 14 days`, (v) => `Nombre de ventes en baisse de ${pct(v)} sur 14 jours`, (v) => `Kantite lavant finn bese ${pct(v)} dan 14 zour`),
  project_npv_rs: callout((v) => `This spend looks like it loses ${rs(v)}`, (v) => `Cette dépense semble perdre ${rs(v)}`, (v) => `Sa depans-la kapav perdi ${rs(v)}`),
  debt_to_equity_ratio: callout((v) => `Debt is ${v.toFixed(1)}× your own money in the business`, (v) => `La dette vaut ${v.toFixed(1)}× votre apport`, (v) => `Det li ${v.toFixed(1)}× ou prop larzan`),
  debt_service_share_pct: callout((v) => `Repayments take ${pct(v)} of your cash flow`, (v) => `Les remboursements prennent ${pct(v)} de la trésorerie`, (v) => `Ranbourseman pran ${pct(v)} ou larzan`),
  large_spend_cash_buffer_days: callout((v) => `Only ${n0(v)} days of cash left after this spend`, (v) => `Seulement ${n0(v)} jours de réserve après cette dépense`, (v) => `Zis ${n0(v)} zour rezerv apre sa depans-la`),
  refund_and_complaint_rate_pct: callout((v) => `${pct(v)} of orders had a refund or complaint`, (v) => `${pct(v)} des commandes avec remboursement ou plainte`, (v) => `${pct(v)} komand finn gagn ranbourseman ouswa plint`),
  late_delivery_rate_pct: callout((v) => `${pct(v)} of deliveries were late`, (v) => `${pct(v)} des livraisons en retard`, (v) => `${pct(v)} livrezon finn an retar`),
  compliance_flag_active: callout(() => "A rule or paperwork item needs your attention", () => "Un point administratif demande votre attention", () => "Enn zafer papye bizin ou atansion"),
  unlogged_major_edits_count: callout((v) => `${n0(v)} big changes were made without a note`, (v) => `${n0(v)} changements importants sans note`, (v) => `${n0(v)} gro sanzman san not`),
};

/** French / Kreol card text: [title, body, button]. English lives in the playbooks. */
const CARDS: Record<"fr" | "mfe", Record<string, [string, string, string]>> = {
  fr: {
    cash_crunch_and_credit: ["Caisse serrée malgré les ventes", "Les ventes tournent, mais les impayés ou les factures des 7 prochains jours peuvent serrer votre caisse. Récupérez d'abord ce qu'on vous doit et gardez de quoi couvrir 10 jours.", "Protéger ma caisse"],
    margin_and_cost_leak: ["Les coûts mangent votre bénéfice", "La hausse des fournitures ou des factures réduit ce que vous gardez sur chaque Rs 100 vendues. Vérifiez vos coûts et ajustez prix ou dépenses avant la semaine prochaine.", "Vérifier coûts et bénéfice"],
    stock_concentration_and_records: ["Stock, argent et notes à équilibrer", "Trop d'argent dort dans le stock lent, les dépenses personnelles ou des écritures manquantes. Séparez votre argent de celui du commerce et écoulez le stock lent avec une offre.", "Ranger stock et argent"],
    market_rivals_and_demand: ["La demande et les concurrents bougent", "Baisser les prix à l'aveugle peut effacer votre bénéfice. Gardez un prix juste et envoyez une offre à vos clients fidèles sur WhatsApp.", "Ajuster mon offre"],
    big_bets_debt_and_rates: ["Vérifier grosse dépense et dettes", "Un achat ou un remboursement de plus de Rs 10 000 peut vite serrer votre réserve. Vérifiez le retour attendu avant de vous engager.", "Revoir dépense et dette"],
    ethics_governance_and_risk_shield: ["Protéger la confiance et les règles", "Retards, remboursements ou changements non notés font perdre des clients. Réglez vite, notez tout et gardez une petite réserve.", "Régler les soucis"],
  },
  mfe: {
    cash_crunch_and_credit: ["Lakes sere mem ena lavant", "Lavant pe mars, me seki dimounn dwa ou ek bann bill dan 7 zour kapav sere ou lakes. Ramas seki dwa ou an premie ek gard ase pou 10 zour.", "Protez mo lakes"],
    margin_and_cost_leak: ["Kou pe manz ou profi", "Pri fournitir ek bill pe monte, ou gard mwins lor sak Rs 100. Get ou kou ek sanz pri ouswa koup depans avan semenn prosenn.", "Get kou ek profi"],
    stock_concentration_and_records: ["Stok, larzan ek not bizin balanse", "Tro boukou larzan pe dormi dan stok lan, depans personel ouswa zafer pa inn note. Separ ou larzan ar larzan laboutik ek fer enn promo.", "Aranz stok ek larzan"],
    market_rivals_and_demand: ["Demann ek konkiran pe sanze", "Bes pri san reflesi kapav efas ou profi. Gard enn pri zis ek avoy enn promo bann kliyan lor WhatsApp.", "Aranz mo lof"],
    big_bets_debt_and_rates: ["Verifie gro depans ek det", "Enn aste ouswa ranbourseman plis ki Rs 10,000 kapav sere ou rezerv vit. Verifie ki li pou rapport avan.", "Revwar depans ek det"],
    ethics_governance_and_risk_shield: ["Protez konfians ek bann reg", "Retar, ranbourseman ouswa sanzman san not fer ou perdi kliyan. Regle vit, note tou ek gard enn ti rezerv.", "Aranz problem"],
  },
};

function ruleHits(rule: TiKonseyMetricRule, value: TiKonseyMetrics[string]): boolean {
  if (value === undefined || value === null || value === "") return false;
  if (rule.operator === "==") return String(value) === String(rule.threshold);
  const v = Number(value);
  const t = Number(rule.threshold);
  if (!Number.isFinite(v) || !Number.isFinite(t)) return false;
  if (rule.operator === "<") return v < t;
  if (rule.operator === "<=") return v <= t;
  if (rule.operator === ">") return v > t;
  return v >= t;
}

/** Matching playbooks (in priority order), each with a plain Rs / % line from the shop's own numbers. */
export function evaluateTiKonsey(metrics: TiKonseyMetrics, lang: TiKonseyLang = "en"): TiKonseyTip[] {
  const tips: TiKonseyTip[] = [];
  for (const book of TI_KONSEY_MASTER_PLAYBOOKS) {
    const hit = book.rulesAny.find((rule) => ruleHits(rule, metrics[rule.metric]));
    if (!hit) continue;
    const [cardTitle, cardBody, actionLabel] =
      lang === "en" ? [book.cardTitle, book.cardBody, book.actionLabel] : CARDS[lang][book.id];
    tips.push({
      id: book.id,
      pillar: book.pillar,
      metric: hit.metric,
      callout: CALLOUTS[hit.metric]?.[lang](Number(metrics[hit.metric])) ?? "",
      cardTitle,
      cardBody,
      actionLabel,
      prompt: book.koudemeSystemPrompt,
    });
  }
  return tips;
}
