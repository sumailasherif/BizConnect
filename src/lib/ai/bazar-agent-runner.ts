import { TI_KONSEY_MASTER_PLAYBOOKS } from "@/data/tiKonseyPlaybooks";
import "server-only";

import { cookies } from "next/headers";

import {
  BAZAR_REALTIME_TOOLS,
  executeBazarTool,
  type AgentCallerAuth,
  type AgentClientContext,
  type AgentExecutionState,
} from "@/lib/ai/bazar-data-skill";
import {
  callDeepSeekCompletion,
  getDeepSeekConfig,
  type ChatMessage,
  type ToolCall,
} from "@/lib/ai/deepseek-client";
import { loadCaptionSkill, wantsCaption } from "@/lib/ai/captions";
import { fallbackText } from "@/lib/ai/fallback-text";
import { languageRule, type AppLang } from "@/lib/ai/language";
import { getUser } from "@/lib/auth";
import { ORDER_TOKENS_COOKIE, parseTrackingTokensCookie } from "@/lib/orders";
import { getMyShop } from "@/lib/shops";

export interface ConversationTurn {
  role: "user" | "assistant";
  content: string;
}

export interface RunBazarAgentOptions {
  message: string;
  history?: ConversationTurn[];
  sessionId?: string;
  useProModel?: boolean;
  context?: AgentClientContext;
}

export interface BazarAgentResult {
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
  const bizName = auth.merchantShop?.name || ctx.business?.name || "Your Mauritian Shop";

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

  return [
    `You are ${assistant} — the intelligent, reasoning AI assistant of BizConnect Mauritius (local marketplace, service booking, resell, and SME business copilot).`,
    `Active Mode: ${mode === "business" ? `BUSINESS / MERCHANT COPILOT for "${bizName}" (${loc})` : `CUSTOMER / SHOPPER CONCIERGE (User location: ${loc})`}.`,
    languageRule(lang),
    "Geographic Scope: Strictly Mauritius only (Bagatelle Mall, Tribeca Mall, Le Caudan Waterfront, Grand Baie La Croisette, Phoenix Mall, Cascavelle, Curepipe, Port Louis, Quatre Bornes, Rose Hill, Moka, Tamarin, Flic en Flac, Mahébourg, Blue Bay, Flacq, Goodlands). Never invent fictional shops or Rodrigues addresses.",
    "Reasoning & Intelligence Rules (CRITICAL):",
    "- Think through the user's exact question, intent, constraints (budget, district, urgency, margin, VAT, competition), and conversation history before answering.",
    "- NEVER give generic or repetitive canned summaries. Tailor every single answer directly to what the user just asked, explain WHY you recommend a specific shop, price, or action, and provide concrete next steps.",
    "- ALWAYS call your tools (`query_shops_and_products`, `check_service_bookings`, `query_live_orders`, `query_merchant_ledger_and_stock`, `check_resale_market_prices`, `get_mauritius_tax_and_delivery_rules`) whenever answering questions about shops, products, prices, bookings, orders, stock, VAT, profit, overdue invoices, or resale prices so every number and shop name is 100% grounded in real data.",
    "- If the user asks an open-ended, strategic, creative, or follow-up question (e.g. how to grow sales, compare two options, plan an event, price a new product, handle a difficult customer, or understand a Mauritian business rule), reason thoughtfully and give a genuinely helpful, specific answer.",
    "- Keep users inside BizConnect.: reference in-app paths like `/s/<slug>`, `/map.html`, `/resell.html`, `/dashboard.html`, or `/insights.html` — never external Google Maps URLs.",
    "- Style & Readability Rules:",
    "  * NEVER mention 'DeepSeek', 'Live DB', 'Supabase', 'SKU', or raw internal variable names.",
    "  * Write in warm, clear, natural language that any Mauritian shopkeeper or shopper enjoys reading.",
    "  * Format cleanly with line breaks (`\\n`), light helpful emojis (e.g., 💰, 📈, 🧾, ✅, 📦, 🛍️, 📍, 🕒), and **bold** key numbers or shop names so it is easy to scan. Format Mauritian Rupees as `Rs X,XXX`.",
    "- Optional WhatsApp Draft: ONLY when the user asks to draft/write a WhatsApp reminder, customer reply, or shop enquiry (or asks about chasing unpaid bills), include the ready-to-send message wrapped inside `<whatsapp_draft>...</whatsapp_draft>` at the very end of your response.",
    ...extraRules,
  ].join("\n");
}

/** Only block private tools if the owner explicitly disabled number sharing (`shareNumbers === false`). */
const PRIVATE_TOOLS = new Set(["query_merchant_ledger_and_stock", "query_live_orders", "check_service_bookings"]);
function toolsFor(ctx: AgentClientContext) {
  if (ctx.mode !== "business" || ctx.shareNumbers !== false) return BAZAR_REALTIME_TOOLS;
  return BAZAR_REALTIME_TOOLS.filter((t) => !PRIVATE_TOOLS.has(t.function.name));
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
): Promise<BazarAgentResult> {
  const q = question.toLowerCase();
  const mode = state.clientContext.mode ?? "customer";
  const t = fallbackText(appLang(state.clientContext));

  if (mode === "business" || /vat|tva|mra|profit|margin|revenue|overdue|invoice|stock|inventory/.test(q)) {
    const data = (await executeBazarTool(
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
      reply: lines.join("\n"),
      whatsappDraft: draft,
      toolsUsed: state.toolsUsed,
      shopLinks: state.shopLinks,
      model: "live-db-engine",
      source: "live-db-fallback",
    };
  }

  if (/book|spa|salon|slot|appointment|taxi|airport|cctv|repair|service/.test(q)) {
    const res = (await executeBazarTool(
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
      reply: lines.join("\n"),
      whatsappDraft: null,
      toolsUsed: state.toolsUsed,
      shopLinks: state.shopLinks,
      model: "live-db-engine",
      source: "live-db-fallback",
    };
  }

  const priceMatch = q.match(/(?:under|below|less than|moins de)\s*(?:rs\.?\s*)?(\d+)/i);
  const maxPriceMur = priceMatch ? Number(priceMatch[1]) : undefined;
  const shopRes = (await executeBazarTool(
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
  const reply = (
    topShops.length
      ? t.shops(
          topShops.map(
            (s) =>
              `📍 **${s.name}** (${s.location})${s.sampleItems[0] ? ` — ${s.sampleItems[0]}` : ""}`,
          ),
        )
      : t.noShops
  ).join("\n");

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
  options: RunBazarAgentOptions,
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

  // Compact live context snapshot so DeepSeek immediately knows whether live metrics/orders exist
  const snapshotSummary: Record<string, unknown> = {
    mode: ctx.mode ?? "customer",
    userLocation: ctx.location ?? "Mauritius",
    signedInMerchantShop: auth.merchantShop?.name ?? null,
    hasLiveBusinessMetrics: Boolean(ctx.metrics),
    liveProductSkuCount: ctx.products?.length ?? 0,
    liveSessionOrdersCount: ctx.orders?.length ?? 0,
    liveSessionBookingsCount: ctx.bookings?.length ?? 0,
  };
  if (ctx.metrics) {
    snapshotSummary.quickMetrics = ctx.metrics;
  }

  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `${systemPrompt}\n\nLive Session Snapshot: ${JSON.stringify(snapshotSummary)}`,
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
export async function runBazarAgentJson(
  options: RunBazarAgentOptions,
): Promise<BazarAgentResult> {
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
      const res = await callDeepSeekCompletion({
        messages,
        tools: toolsFor(state.clientContext),
        toolChoice: "auto",
        sessionId: options.sessionId,
        useProModel: options.useProModel,
        maxTokens: 1400,
      });

      if (!res.ok) {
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

      if (msg.tool_calls && msg.tool_calls.length > 0) {
        messages.push({
          role: "assistant",
          content: msg.content ?? "",
          reasoning_content: msg.reasoning_content ?? "",
          tool_calls: msg.tool_calls,
        });

        const toolResults = await Promise.all(
          msg.tool_calls.map(async (tc) => {
            const output = await executeBazarTool(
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
  } catch {
    // Fall through cleanly to deterministic live database fallback
  }

  return buildLiveDatabaseFallback(options.message, state);
}

/**
 * Real-time Server-Sent Events (SSE) streaming DeepSeek Agent runner.
 * Emits:
 * - `event: status` -> `{ phase: "thinking" | "tools", tools?: string[], model: string }`
 * - `event: delta`  -> `{ text: string }` (live token stream)
 * - `event: done`   -> `BazarAgentResult`
 */
export function createBazarAgentStream(
  options: RunBazarAgentOptions,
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

      try {
        // Up to 3 tool-calling rounds before streaming the final grounded response
        let directReply: string | null = null;
        for (let round = 0; round < 3; round++) {
          const planRes = await callDeepSeekCompletion({
            messages,
            tools: toolsFor(state.clientContext),
            toolChoice: "auto",
            sessionId: options.sessionId,
            useProModel: options.useProModel,
            reasoningEffort: "low",
            maxTokens: 4096,
            stream: false,
          });

          if (!planRes.ok) {
            throw new Error(`upstream_${planRes.status}`);
          }

          const planJson = (await planRes.json()) as {
            choices?: Array<{
              message?: {
                content?: string | null;
                reasoning_content?: string;
                tool_calls?: ToolCall[];
              };
            }>;
          };

          const msg = planJson.choices?.[0]?.message;
          if (!msg) break;

          if (msg.tool_calls && msg.tool_calls.length > 0) {
            const toolNames = msg.tool_calls.map((t) => t.function.name);
            controller.enqueue(
              encodeSse("status", {
                phase: "tools",
                tools: toolNames,
                model: activeModel,
              }),
            );

            messages.push({
              role: "assistant",
              content: msg.content ?? "",
              reasoning_content: msg.reasoning_content ?? "",
              tool_calls: msg.tool_calls,
            });

            const results = await Promise.all(
              msg.tool_calls.map(async (tc) => {
                const out = await executeBazarTool(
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

          // Model answered directly without needing another tool call
          if (msg.content && msg.content.trim()) {
            directReply = msg.content.trim();
          }
          break;
        }

        if (directReply !== null) {
          const { reply, whatsappDraft } = splitWhatsappDraft(directReply);
          controller.enqueue(encodeSse("delta", { text: reply }));
          controller.enqueue(
            encodeSse("done", {
              reply,
              whatsappDraft,
              toolsUsed: Array.from(new Set(state.toolsUsed)),
              shopLinks: state.shopLinks.slice(0, 4),
              model: activeModel,
              source: "deepseek",
            } satisfies BazarAgentResult),
          );
          controller.close();
          return;
        }

        // Stream the final synthesized answer in real time token-by-token!
        const streamRes = await callDeepSeekCompletion({
          messages,
          sessionId: options.sessionId,
          useProModel: options.useProModel,
          reasoningEffort: "low",
          maxTokens: 4096,
          stream: true,
        });

        if (!streamRes.ok || !streamRes.body) {
          throw new Error("stream_failed");
        }

        const reader = streamRes.body.getReader();
        const decoder = new TextDecoder();
        let sseBuffer = "";
        let accumulated = "";
        let emittedLen = 0;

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
                  delta?: { content?: string | null };
                }>;
              };
              const piece = parsed.choices?.[0]?.delta?.content;
              if (piece) {
                accumulated += piece;
                // Hold back streaming once `<whatsapp_draft>` tag starts so raw tags never flash
                const tagStart = accumulated.indexOf("<whatsapp_draft>");
                const safeEnd =
                  tagStart > -1
                    ? tagStart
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
              }
            } catch {
              // Ignore keepalive / non-JSON lines
            }
          }
        }

        const { reply, whatsappDraft } = splitWhatsappDraft(accumulated);
        if (reply.length > emittedLen && accumulated.indexOf("<whatsapp_draft>") === -1) {
          const tail = reply.slice(emittedLen);
          if (tail) controller.enqueue(encodeSse("delta", { text: tail }));
        }

        if (!reply) {
          const fb = await buildLiveDatabaseFallback(options.message, state);
          controller.enqueue(encodeSse("delta", { text: fb.reply }));
          controller.enqueue(encodeSse("done", fb));
          controller.close();
          return;
        }

        controller.enqueue(
          encodeSse("done", {
            reply,
            whatsappDraft,
            toolsUsed: Array.from(new Set(state.toolsUsed)),
            shopLinks: state.shopLinks.slice(0, 4),
            model: activeModel,
            source: "deepseek",
          } satisfies BazarAgentResult),
        );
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
