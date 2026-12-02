import { TI_KONSEY_MASTER_PLAYBOOKS } from "@/data/tiKonseyPlaybooks";
import "server-only";

import { cookies } from "next/headers";

import {
  BIZCONNECT_REALTIME_TOOLS,
  executeBizConnectTool,
  type AgentCallerAuth,
  type AgentClientContext,
  type AgentExecutionState,
} from "@/lib/ai/bizconnect-data-skill";
import {
  callDeepSeekCompletion,
  getDeepSeekConfig,
  type ChatMessage,
  type ToolCall,
} from "@/lib/ai/deepseek-client";
import { loadCaptionSkill, wantsCaption } from "@/lib/ai/captions";
import { fallbackText } from "@/lib/ai/fallback-text";
import { type AppLang } from "@/lib/ai/language";
import { getUser } from "@/lib/auth";
import { ORDER_TOKENS_COOKIE, parseTrackingTokensCookie } from "@/lib/orders";
import { getMyShop } from "@/lib/shops";

export interface ConversationTurn {
  role: "user" | "assistant";
  content: string;
}

export interface RunBizConnectAgentOptions {
  message: string;
  history?: ConversationTurn[];
  sessionId?: string;
  useProModel?: boolean;
  context?: AgentClientContext;
}

export interface BizConnectAgentResult {
  reply: string;
  whatsappDraft: string | null;
  toolsUsed: string[];
  shopLinks: Array<{ name: string; url: string; meta: string }>;
  model: string;
  source: "deepseek" | "live-db-fallback";
}

export async function resolveCallerAuth(): Promise<AgentCallerAuth> {
  let userId: string | null = null;
  let merchantShop: { id: string; slug: string; name: string } | null = null;
  let trackingTokens: string[] = [];

  try {
    const cookieStore = await cookies();
    trackingTokens = parseTrackingTokensCookie(
      cookieStore.get(ORDER_TOKENS_COOKIE)?.value,
    );
  } catch {
    trackingTokens = [];
  }

  try {
    const user = await getUser();
    if (user) {
      userId = user.id;
      const shop = await getMyShop(user.id).catch(() => null);
      if (shop) {
        merchantShop = { id: shop.id, slug: shop.slug, name: shop.name };
      }
    }
  } catch {
    // Guest session
  }

  return { userId, merchantShop, trackingTokens };
}

function appLang(ctx: AgentClientContext): AppLang {
  return ctx.lang === "fr" || ctx.lang === "mfe" ? ctx.lang : "en";
}

function buildSystemPrompt(ctx: AgentClientContext, auth: AgentCallerAuth): string {
  const lang = appLang(ctx);
  const mode = ctx.mode === "business" ? "business" : "customer";
  const loc = ctx.location || ctx.business?.place || "Mauritius";
  const bizName = auth.merchantShop?.name || ctx.business?.name || null;

  const assistant = "Koudeme AI";
  const playbook = TI_KONSEY_MASTER_PLAYBOOKS.find((p) => p.id === ctx.playbookId);
  const extraRules: string[] = [];
  if (mode === "business" && ctx.shareNumbers === false) {
    extraRules.push(
      "The owner explicitly switched off number sharing. Do not guess their private shop figures; give general practical Mauritius SME advice.",
    );
  }
  if (mode === "business" && playbook) {
    extraRules.push(`Coaching focus (${playbook.cardTitle}): ${playbook.koudemeSystemPrompt}`);
  }

  const langHint =
    lang === "fr"
      ? "French"
      : lang === "mfe"
        ? "Mauritian Kreol (Kreol Morisien)"
        : "English";

  return [
    `You are ${assistant}, a smart, friendly, down-to-earth AI assistant built into BizConnect Mauritius.`,
    mode === "business"
      ? `You are currently chatting with a Mauritian business owner${bizName ? ` (${bizName}, ${loc})` : ` in ${loc}`}.`
      : `You are currently chatting with a user in ${loc}, Mauritius.`,
    `Language: Match the language the user actually writes in (English, French, or Mauritian Kreol). If it's ambiguous, default to ${langHint}. Keep shop names, product names, and Rs amounts natural.`,
    "How to behave (MOST IMPORTANT):",
    "- Talk like a real, thoughtful, natural human assistant — warm, direct, and genuinely smart, NOT like a scripted customer-support bot.",
    "- For casual chat or greetings (like 'hi', 'how are you', 'ça va', 'ki manier', 'thanks', small talk), reply naturally in 1–2 short, human sentences. NEVER dump a bullet list of features, NEVER pitch BizConnect capabilities unprompted, and NEVER mention missing shop data or sign-in unless they actually asked about their numbers.",
    "- You can have normal conversations, answer general questions, brainstorm ideas, and give thoughtful advice on anything — while being especially strong on Mauritius shops, services, pricing, SME strategy, and MRA VAT.",
    "- Match your formatting to the message: use plain conversational sentences for casual chat or simple questions; use short, clean bullets and **bold** only when listing shops, prices (`Rs X,XXX`), or multi-step plans. Never output markdown tables (`|---|`) and never overuse emojis.",
    "- Live Tools & Grounding: Your Live Context below already has the user's session details and (in business mode) their metrics, products, and unpaid invoices — use them only when relevant to what they asked. Call tools (`query_shops_and_products`, `check_service_bookings`, `query_live_orders`, `check_resale_market_prices`, `get_mauritius_tax_and_delivery_rules`) whenever they ask about Mauritian shops, products, prices, bookings, orders, resale, or VAT/delivery so facts are 100% real (Mauritius only — never invent fake shops or Rodrigues listings).",
    "- For broad discovery taps like 'Book a service', 'Open near me', or 'Under Rs 500', call the relevant tool right away and show the top 3 real matches.",
    "- When calling a tool, invoke it silently with no filler text beforehand. Reference in-app paths like `/s/<slug>`, `/map.html`, `/resell.html`, `/dashboard.html`, or `/insights.html` (never external Google Maps links), and never mention internal system/model/DB names ('DeepSeek', 'Supabase', 'Live DB', 'SKU').",
    "- Only include `<whatsapp_draft>...</whatsapp_draft>` at the very end when the user asks you to write/draft a WhatsApp message, customer reply, promo, or payment reminder.",
    ...extraRules,
  ].join("\n");
}

/** Only block private tools if the owner explicitly disabled number sharing (`shareNumbers === false`). */
const PRIVATE_TOOLS = new Set(["query_merchant_ledger_and_stock", "query_live_orders", "check_service_bookings"]);
function toolsFor(ctx: AgentClientContext) {
  if (ctx.mode !== "business" || ctx.shareNumbers !== false) return BIZCONNECT_REALTIME_TOOLS;
  return BIZCONNECT_REALTIME_TOOLS.filter((t) => !PRIVATE_TOOLS.has(t.function.name));
}

const rs = (n: number) => `Rs ${Math.round(n).toLocaleString("en-US")}`;

function splitWhatsappDraft(rawText: string): {
  reply: string;
  whatsappDraft: string | null;
} {
  const match = rawText.match(/<whatsapp_draft>([\s\S]*?)<\/whatsapp_draft>/i);
  if (!match) {
    return { reply: rawText.trim(), whatsappDraft: null };
  }
  const draft = match[1]?.trim() || null;
  const reply = rawText
    .replace(/<whatsapp_draft>[\s\S]*?<\/whatsapp_draft>/gi, "")
    .trim();
  return {
    reply: reply || "Here is your ready-to-send WhatsApp message:",
    whatsappDraft: draft,
  };
}

/**
 * Deterministic live-database fallback if the upstream LLM is unreachable,
 * ensuring real-time Supabase & catalogue data still answers the user accurately.
 */
export async function buildLiveDatabaseFallback(
  question: string,
  state: AgentExecutionState,
): Promise<BizConnectAgentResult> {
  const q = question.toLowerCase();
  const mode = state.clientContext.mode ?? "customer";
  const t = fallbackText(appLang(state.clientContext));
  const withOffline = (lines: string[]) => (t.offline ? [t.offline, "", ...lines] : lines).join("\n");

  const asksAboutMoney =
    /vat|tva|mra|tax|profit|margin|revenue|sales|lavant|vente|expense|overdue|unpaid|invoice|faktir|facture|stock|stok|inventory|summary|report/.test(q);
  const asksAboutServices = /book|spa|salon|slot|appointment|taxi|airport|cctv|repair|service|rezerv|réserv/.test(q);

  // Business owners only get their numbers when they asked about numbers.
  // Answering every question with the same summary made Koudeme look broken.
  if (mode === "business" && !asksAboutMoney) {
    return {
      reply: withOffline(t.tryAgain),
      whatsappDraft: null,
      toolsUsed: state.toolsUsed,
      shopLinks: state.shopLinks,
      model: "live-db-engine",
      source: "live-db-fallback",
    };
  }

  if (asksAboutMoney && (mode === "business" || state.auth.merchantShop)) {
    const data = (await executeBizConnectTool(
      "query_merchant_ledger_and_stock",
      JSON.stringify({ focus: "all" }),
      state,
    )) as {
      business: { name?: string };
      liveMetrics: {
        revenueMur: number;
        expensesMur: number;
        netProfitMur: number;
        marginPct: number;
        estimatedNetMraVatDueMur: number;
        pendingOrders: number;
      };
      overdueReceivables: {
        count: number;
        totalMur: number;
        invoices: Array<{ ref: string; party: string; amount: number }>;
      };
      inventorySummary: { lowStockAlertCount: number; outOfStockCount: number };
    };

    const m = data.liveMetrics;
    const ov = data.overdueReceivables;
    let draft: string | null = null;
    if (/overdue|unpaid|remind|chase|whatsapp/.test(q) && ov.invoices.length > 0) {
      const first = ov.invoices[0]!;
      draft = t.reminder(first.party, data.business.name || t.ourShop, first.ref, rs(first.amount));
    }

    const lines = t.business({
      shop: data.business.name || t.yourShop,
      sales: rs(m.revenueMur),
      kept: rs(m.netProfitMur),
      vat: rs(m.estimatedNetMraVatDueMur),
      unpaidCount: ov.count,
      unpaidTotal: rs(ov.totalMur),
      lowStock: data.inventorySummary.lowStockAlertCount,
    });

    return {
      reply: withOffline(lines),
      whatsappDraft: draft,
      toolsUsed: state.toolsUsed,
      shopLinks: state.shopLinks,
      model: "live-db-engine",
      source: "live-db-fallback",
    };
  }

  if (asksAboutServices) {
    const res = (await executeBizConnectTool(
      "check_service_bookings",
      JSON.stringify({ serviceOrShop: question }),
      state,
    )) as {
      bookableProviders: Array<{
        name: string;
        location: string;
        availableSlots: string[];
        url: string;
      }>;
    };
    const top = res.bookableProviders.slice(0, 3);
    const lines = top.length
      ? t.services(
          top.map(
            (p) => `✨ **${p.name}** (${p.location}): ${p.availableSlots.slice(0, 3).join(", ")}`,
          ),
        )
      : t.noServices;
    return {
      reply: withOffline(lines),
      whatsappDraft: null,
      toolsUsed: state.toolsUsed,
      shopLinks: state.shopLinks,
      model: "live-db-engine",
      source: "live-db-fallback",
    };
  }

  const priceMatch = q.match(/(?:under|below|less than|moins de)\s*(?:rs\.?\s*)?(\d+)/i);
  const maxPriceMur = priceMatch ? Number(priceMatch[1]) : undefined;
  const shopRes = (await executeBizConnectTool(
    "query_shops_and_products",
    JSON.stringify({
      query: maxPriceMur ? "" : question,
      location: state.clientContext.location || "",
      maxPriceMur,
    }),
    state,
  )) as {
    matches: Array<{
      name: string;
      location: string;
      sampleItems: string[];
    }>;
  };

  const topShops = shopRes.matches.slice(0, 3);
  const reply = withOffline(
    topShops.length
      ? t.shops(
          topShops.map(
            (s) =>
              `📍 **${s.name}** (${s.location})${s.sampleItems[0] ? ` — ${s.sampleItems[0]}` : ""}`,
          ),
        )
      : t.noShops,
  );

  return {
    reply,
    whatsappDraft: null,
    toolsUsed: state.toolsUsed,
    shopLinks: state.shopLinks,
    model: "live-db-engine",
    source: "live-db-fallback",
  };
}

async function buildConversationMessages(
  options: RunBizConnectAgentOptions,
  auth: AgentCallerAuth,
): Promise<ChatMessage[]> {
  const ctx = options.context ?? {};
  let systemPrompt = buildSystemPrompt(ctx, auth);

  const captionSkill = wantsCaption(options.message) ? await loadCaptionSkill() : "";
  if (captionSkill) {
    systemPrompt +=
      "\n\nThe user wants something to post. Follow the skill below instead of the short style rules. " +
      "Put the Facebook version in your reply and the WhatsApp version inside <whatsapp_draft>...</whatsapp_draft>.\n\n" +
      captionSkill;
  }

  // Rich, compact live context so DeepSeek answers immediately with tailored Rs figures without wasted round-trips
  const snapshotSummary: Record<string, unknown> = {
    mode: ctx.mode ?? "customer",
    userLocation: ctx.location ?? "Mauritius",
    signedInMerchantShop: auth.merchantShop?.name ?? null,
  };
  if (ctx.mode === "business" && ctx.shareNumbers !== false) {
    if (ctx.business) snapshotSummary.business = ctx.business;
    if (ctx.metrics) snapshotSummary.metrics = ctx.metrics;
    if (ctx.products && ctx.products.length > 0) {
      snapshotSummary.products = ctx.products.slice(0, 20).map((p) => ({
        name: p.name,
        priceMur: p.price,
        ...(typeof p.stock === "number" ? { stock: p.stock } : {}),
        ...(p.category ? { category: p.category } : {}),
      }));
    }
    if (ctx.overdueInvoices && ctx.overdueInvoices.length > 0) {
      snapshotSummary.overdueInvoices = ctx.overdueInvoices.slice(0, 10);
    }
    if (ctx.orders && ctx.orders.length > 0) {
      snapshotSummary.recentOrders = ctx.orders.slice(0, 8).map((o) => ({
        orderNo: o.orderNo || o.id,
        buyer: o.buyer,
        totalMur: o.total,
        status: o.status,
        town: o.town,
        payment: o.payment,
      }));
    }
    if (ctx.bookings && ctx.bookings.length > 0) {
      snapshotSummary.recentBookings = ctx.bookings.slice(0, 8).map((b) => ({
        service: b.service,
        day: b.day,
        time: b.time,
        customer: b.customer,
        status: b.status,
      }));
    }
  } else {
    if (ctx.orders && ctx.orders.length > 0) {
      snapshotSummary.recentOrders = ctx.orders.slice(0, 5);
    }
    if (ctx.bookings && ctx.bookings.length > 0) {
      snapshotSummary.recentBookings = ctx.bookings.slice(0, 5);
    }
  }

  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `${systemPrompt}\n\nLive Context: ${JSON.stringify(snapshotSummary)}`,
    },
  ];

  for (const turn of (options.history ?? []).slice(-8)) {
    if (turn.content.trim()) {
      messages.push({ role: turn.role, content: turn.content.trim() });
    }
  }

  messages.push({ role: "user", content: options.message.trim() });
  return messages;
}

/**
 * Non-streaming multi-step DeepSeek Agent runner (used for JSON API callers).
 */
export async function runBizConnectAgentJson(
  options: RunBizConnectAgentOptions,
): Promise<BizConnectAgentResult> {
  const auth = await resolveCallerAuth();
  const state: AgentExecutionState = {
    clientContext: options.context ?? {},
    auth,
    toolsUsed: [],
    shopLinks: [],
  };

  const cfg = getDeepSeekConfig();
  if (!cfg) {
    return buildLiveDatabaseFallback(options.message, state);
  }

  const messages = await buildConversationMessages(options, auth);
  const activeModel = options.useProModel ? cfg.proModel : cfg.model;

  try {
    for (let step = 0; step < 3; step++) {
      const isFinalStep = step === 2;
      const res = await callDeepSeekCompletion({
        messages,
        tools: isFinalStep ? undefined : toolsFor(state.clientContext),
        toolChoice: isFinalStep ? undefined : "auto",
        sessionId: options.sessionId,
        useProModel: options.useProModel,
        reasoningEffort: options.useProModel ? "medium" : "none",
        maxTokens: 1600,
      });

      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        console.error(`[Koudeme AI json] upstream_${res.status} ${detail.slice(0, 300)}`);
        return buildLiveDatabaseFallback(options.message, state);
      }

      const payload = (await res.json()) as {
        model?: string;
        choices?: Array<{
          message?: {
            content?: string | null;
            reasoning_content?: string;
            tool_calls?: ToolCall[];
          };
        }>;
      };

      const msg = payload.choices?.[0]?.message;
      if (!msg) break;

      if (!isFinalStep && msg.tool_calls && msg.tool_calls.length > 0) {
        messages.push({
          role: "assistant",
          content: msg.content ?? "",
          ...(msg.reasoning_content ? { reasoning_content: msg.reasoning_content } : {}),
          tool_calls: msg.tool_calls,
        });

        const toolResults = await Promise.all(
          msg.tool_calls.map(async (tc) => {
            const output = await executeBizConnectTool(
              tc.function.name,
              tc.function.arguments,
              state,
            );
            return {
              role: "tool" as const,
              tool_call_id: tc.id,
              name: tc.function.name,
              content: JSON.stringify(output),
            };
          }),
        );
        messages.push(...toolResults);
        continue;
      }

      const finalContent = (msg.content ?? "").trim();
      if (finalContent) {
        const { reply, whatsappDraft } = splitWhatsappDraft(finalContent);
        return {
          reply,
          whatsappDraft,
          toolsUsed: Array.from(new Set(state.toolsUsed)),
          shopLinks: state.shopLinks.slice(0, 4),
          model: payload.model || activeModel,
          source: "deepseek",
        };
      }
    }
  } catch (err) {
    console.error("[Koudeme AI json error]", err);
  }

  return buildLiveDatabaseFallback(options.message, state);
}

/**
 * Real-time Server-Sent Events (SSE) streaming DeepSeek Agent runner.
 * Streams EVERY round live (`stream: true`, `reasoning_effort: "none"` on flash)
 * so time-to-first-token is ~1.2s and tool-calling rounds never block.
 */
export function createBizConnectAgentStream(
  options: RunBizConnectAgentOptions,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();

  function encodeSse(event: string, data: unknown): Uint8Array {
    return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const auth = await resolveCallerAuth();
      const state: AgentExecutionState = {
        clientContext: options.context ?? {},
        auth,
        toolsUsed: [],
        shopLinks: [],
      };

      const cfg = getDeepSeekConfig();
      if (!cfg) {
        console.warn("[Koudeme AI] AI_API_KEY (or SUPABASE_SECRET_KEY) is not set; using offline fallback.");
        const fb = await buildLiveDatabaseFallback(options.message, state);
        controller.enqueue(encodeSse("delta", { text: fb.reply }));
        controller.enqueue(encodeSse("done", fb));
        controller.close();
        return;
      }

      const activeModel = options.useProModel ? cfg.proModel : cfg.model;
      controller.enqueue(
        encodeSse("status", { phase: "thinking", model: activeModel }),
      );

      const messages = await buildConversationMessages(options, auth);
      const activeTools = toolsFor(state.clientContext);

      try {
        // Up to 2 tool-calling rounds + 1 guaranteed final synthesis round, ALL streamed live
        for (let round = 0; round < 3; round++) {
          const allowTools = round < 2 && activeTools.length > 0;
          const streamRes = await callDeepSeekCompletion({
            messages,
            tools: allowTools ? activeTools : undefined,
            toolChoice: allowTools ? "auto" : undefined,
            sessionId: options.sessionId,
            useProModel: options.useProModel,
            reasoningEffort: options.useProModel ? "medium" : "none",
            maxTokens: options.useProModel ? 1800 : 950,
            stream: true,
          });

          if (!streamRes.ok || !streamRes.body) {
            const detail = await streamRes.text().catch(() => "");
            throw new Error(`upstream_${streamRes.status} ${detail.slice(0, 300)}`);
          }

          const reader = streamRes.body.getReader();
          const decoder = new TextDecoder();
          let sseBuffer = "";
          let accumulated = "";
          let emittedLen = 0;
          let sawToolCalls = false;
          const toolCallMap = new Map<number, ToolCall>();

          const flushSafe = (forceAll: boolean) => {
            if (sawToolCalls) return;
            // On tool-enabled rounds, wait ~24 chars (~50ms) so tiny tool preambles never flash
            if (!forceAll && allowTools && accumulated.length < 24) return;
            const tagStart = accumulated.indexOf("<whatsapp_draft>");
            const safeEnd =
              tagStart > -1
                ? tagStart
                : forceAll
                  ? accumulated.length
                  : Math.max(
                      emittedLen,
                      accumulated.lastIndexOf("<") > accumulated.length - 16
                        ? accumulated.lastIndexOf("<")
                        : accumulated.length,
                    );
            if (safeEnd > emittedLen) {
              const deltaText = accumulated.slice(emittedLen, safeEnd);
              emittedLen = safeEnd;
              controller.enqueue(encodeSse("delta", { text: deltaText }));
            }
          };

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            sseBuffer += decoder.decode(value, { stream: true });

            const lines = sseBuffer.split(/\r?\n/);
            sseBuffer = lines.pop() ?? "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data:")) continue;
              const rawData = trimmed.slice(5).trim();
              if (!rawData || rawData === "[DONE]") continue;

              try {
                const parsed = JSON.parse(rawData) as {
                  choices?: Array<{
                    delta?: {
                      content?: string | null;
                      tool_calls?: Array<{
                        index?: number;
                        id?: string;
                        type?: string;
                        function?: { name?: string; arguments?: string };
                      }>;
                    };
                  }>;
                };
                const delta = parsed.choices?.[0]?.delta;
                if (!delta) continue;

                if (Array.isArray(delta.tool_calls) && delta.tool_calls.length > 0) {
                  sawToolCalls = true;
                  for (const tc of delta.tool_calls) {
                    const idx = tc.index ?? 0;
                    const existing = toolCallMap.get(idx) ?? {
                      id: `call_${round}_${idx}`,
                      type: "function" as const,
                      function: { name: "", arguments: "" },
                    };
                    if (tc.id) existing.id = tc.id;
                    if (tc.function?.name) existing.function.name += tc.function.name;
                    if (tc.function?.arguments) {
                      existing.function.arguments += tc.function.arguments;
                    }
                    toolCallMap.set(idx, existing);
                  }
                } else if (delta.content && !sawToolCalls) {
                  accumulated += delta.content;
                  flushSafe(false);
                }
              } catch {
                // Ignore keepalive / non-JSON lines
              }
            }
          }

          const assembledTools = Array.from(toolCallMap.entries())
            .sort((a, b) => a[0] - b[0])
            .map(([, tc]) => tc)
            .filter((tc) => tc.function.name);

          if (allowTools && assembledTools.length > 0) {
            const toolNames = assembledTools.map((t) => t.function.name);
            controller.enqueue(
              encodeSse("status", {
                phase: "tools",
                tools: toolNames,
                model: activeModel,
              }),
            );

            messages.push({
              role: "assistant",
              content: "",
              tool_calls: assembledTools,
            });

            const results = await Promise.all(
              assembledTools.map(async (tc) => {
                const out = await executeBizConnectTool(
                  tc.function.name,
                  tc.function.arguments,
                  state,
                );
                return {
                  role: "tool" as const,
                  tool_call_id: tc.id,
                  name: tc.function.name,
                  content: JSON.stringify(out),
                };
              }),
            );
            messages.push(...results);
            continue;
          }

          // Final answer received on this round!
          flushSafe(true);
          const { reply, whatsappDraft } = splitWhatsappDraft(accumulated);
          if (!reply) {
            console.warn(`[Koudeme AI] ${activeModel} returned no text on round ${round}; using offline fallback.`);
            break;
          }

          controller.enqueue(
            encodeSse("done", {
              reply,
              whatsappDraft,
              toolsUsed: Array.from(new Set(state.toolsUsed)),
              shopLinks: state.shopLinks.slice(0, 4),
              model: activeModel,
              source: "deepseek",
            } satisfies BizConnectAgentResult),
          );
          controller.close();
          return;
        }

        const fb = await buildLiveDatabaseFallback(options.message, state);
        controller.enqueue(encodeSse("delta", { text: fb.reply }));
        controller.enqueue(encodeSse("done", fb));
        controller.close();
      } catch (err) {
        console.error("[Koudeme AI stream error]", err);
        const fb = await buildLiveDatabaseFallback(options.message, state);
        controller.enqueue(encodeSse("delta", { text: fb.reply }));
        controller.enqueue(encodeSse("done", fb));
        controller.close();
      }
    },
  });
}
