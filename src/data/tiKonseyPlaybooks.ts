export type BazarMasterPillar =
  | "cash_and_working_capital"
  | "profit_and_costs"
  | "stock_and_records"
  | "market_and_competition"
  | "investments_and_debt"
  | "ethics_governance_risk";

export interface TiKonseyMetricRule {
  metric: string;
  operator: "<" | "<=" | ">" | ">=" | "==";
  threshold: number | string;
  windowDays?: number;
}

export interface TiKonseyMasterPlaybook {
  id: string;
  pillar: BazarMasterPillar;
  sourceWeeks: string;
  triggerSummary: string;
  rulesAny: TiKonseyMetricRule[];
  cardTitle: string;
  cardBody: string;
  actionLabel: string;
  koudemeSystemPrompt: string;
}

export const TI_KONSEY_MASTER_PLAYBOOKS: TiKonseyMasterPlaybook[] = [
  {
    id: "cash_crunch_and_credit",
    pillar: "cash_and_working_capital",
    sourceWeeks: "Weeks 1, 2, 6, 7",
    triggerSummary:
      "30d net cash out > cash in, unpaid credit > 20% of 30d sales, or cash < (10d daily costs + 7d bills due)",
    rulesAny: [
      { metric: "net_cash_flow_rs", operator: "<", threshold: 0, windowDays: 30 },
      { metric: "unpaid_credit_ratio", operator: ">", threshold: 0.2, windowDays: 30 },
      { metric: "cash_buffer_deficit_rs", operator: ">", threshold: 0, windowDays: 7 },
    ],
    cardTitle: "Cash Tight Despite Sales",
    cardBody:
      "Sales look busy, but unpaid tabs or bills due in the next 7 days could leave your cash tight in Rs. Collect open balances first and keep enough cash aside to cover your next 10 days of shop needs.",
    actionLabel: "Protect Cash Flow",
    koudemeSystemPrompt:
      "Coach the merchant step-by-step in English, French, or Kreol Morisien on checking cash in hand, collecting unpaid customer balances in Rs, and pacing upcoming bills without jargon.",
  },
  {
    id: "margin_and_cost_leak",
    pillar: "profit_and_costs",
    sourceWeeks: "Weeks 1, 2, 4, 7",
    triggerSummary: "Item margin < 25%, item/prep cost up > 10% in 14d, or shop bills > 55% of 30d revenue",
    rulesAny: [
      { metric: "gross_margin_pct", operator: "<", threshold: 0.25, windowDays: 30 },
      { metric: "item_cost_change_pct", operator: ">", threshold: 0.1, windowDays: 14 },
      { metric: "opex_to_revenue_pct", operator: ">", threshold: 0.55, windowDays: 30 },
    ],
    cardTitle: "Costs Squeezing Shop Profit",
    cardBody:
      "Rising supply costs or shop bills are shrinking what you keep from every Rs 100 sold. Check your item costs and update prices or trim extra expenses before next week.",
    actionLabel: "Check Profit & Costs",
    koudemeSystemPrompt:
      "Walk the merchant step-by-step in English, French, or Kreol Morisien through item cost vs. selling price in Rs, spot where profit leaks, and pick one practical price or cost fix.",
  },
  {
    id: "stock_concentration_and_records",
    pillar: "stock_and_records",
    sourceWeeks: "Weeks 1, 2, 6, 9",
    triggerSummary:
      "Stock sitting > 21d, top 2 items or 1 supplier > 60% share, personal draw > Rs 5,000 in 30d, or >= 5 unverified logs in 7d",
    rulesAny: [
      { metric: "avg_stock_days", operator: ">", threshold: 21 },
      { metric: "top_concentration_pct", operator: ">", threshold: 0.6 },
      { metric: "personal_draw_rs", operator: ">", threshold: 5000, windowDays: 30 },
      { metric: "unverified_entries_count", operator: ">=", threshold: 5, windowDays: 7 },
    ],
    cardTitle: "Stock, Money & Logs Need Balance",
    cardBody:
      "Too much money is sitting in slow stock, mixed personal spending, or unlogged entries. Separate personal Rs from shop money and move slow items with a quick bundle or promo.",
    actionLabel: "Clean Up Stock & Rs",
    koudemeSystemPrompt:
      "Guide the merchant step-by-step in English, French, or Kreol Morisien on separating personal and shop Rs, moving slow stock, and keeping simple, consistent records.",
  },
  {
    id: "market_rivals_and_demand",
    pillar: "market_and_competition",
    sourceWeeks: "Weeks 3, 4, 9",
    triggerSummary:
      "Margin < 18% during >= 20% price/volume swing, top item down > 25% in 7d, or orders down > 20% in 14d",
    rulesAny: [
      { metric: "top_item_sales_change_pct", operator: "<", threshold: -0.25, windowDays: 7 },
      { metric: "orders_change_pct", operator: "<", threshold: -0.2, windowDays: 14 },
    ],
    cardTitle: "Demand & Rivals Shifting",
    cardBody:
      "Buyer demand or rival prices are shifting, and cutting prices blindly can wipe out your Rs profit. Keep your price fair and send a quick promo or combo to repeat buyers on WhatsApp.",
    actionLabel: "Adjust Offer & Promo",
    koudemeSystemPrompt:
      "Coach the merchant step-by-step in English, French, or Kreol Morisien on handling rival promos and buyer shifts using value bundles, service speed, and WhatsApp reminders in Rs.",
  },
  {
    id: "big_bets_debt_and_rates",
    pillar: "investments_and_debt",
    sourceWeeks: "Weeks 4, 6, 7, 8, 12",
    triggerSummary:
      "Negative project return (NPV < 0), debt/equity > 1.5x, debt payments > 20% cash flow, or > Rs 10,000 spend with < 10d cash buffer",
    rulesAny: [
      { metric: "project_npv_rs", operator: "<", threshold: 0 },
      { metric: "debt_to_equity_ratio", operator: ">", threshold: 1.5 },
      { metric: "debt_service_share_pct", operator: ">", threshold: 0.2, windowDays: 30 },
      { metric: "large_spend_cash_buffer_days", operator: "<", threshold: 10 },
    ],
    cardTitle: "Check Big Spend & Debt Load",
    cardBody:
      "A big purchase or repayment over Rs 10,000 can squeeze your daily Rs cushion fast if returns take time. Check that the payoff is clear and your cash buffer stays safe before committing.",
    actionLabel: "Review Spend & Debt",
    koudemeSystemPrompt:
      "Help the merchant step-by-step in English, French, or Kreol Morisien check upfront Rs cost, realistic payback, debt repayments, and cash cushion before big buys or credit.",
  },
  {
    id: "ethics_governance_and_risk_shield",
    pillar: "ethics_governance_risk",
    sourceWeeks: "Weeks 10, 11, 12, 13, 14, 15",
    triggerSummary:
      "Refunds + complaints > 5% or late deliveries > 5% in 14d, compliance flag active, or >= 4 unlogged major edits in 14d",
    rulesAny: [
      { metric: "refund_and_complaint_rate_pct", operator: ">", threshold: 0.05, windowDays: 14 },
      { metric: "late_delivery_rate_pct", operator: ">", threshold: 0.05, windowDays: 14 },
      { metric: "compliance_flag_active", operator: "==", threshold: "true" },
      { metric: "unlogged_major_edits_count", operator: ">=", threshold: 4, windowDays: 14 },
    ],
    cardTitle: "Protect Trust, Rules & Shocks",
    cardBody:
      "Delays, refunds, or unlogged changes can cost repeat buyers and hurt your shop reputation and Rs earnings. Fix open issues quickly, keep clear records, and hold a small safety buffer.",
    actionLabel: "Fix Trust & Rules",
    koudemeSystemPrompt:
      "Coach the merchant step-by-step in English, French, or Kreol Morisien on resolving complaints or delays fairly, cutting waste, following local rules, and keeping a steady cash buffer.",
  },
];
