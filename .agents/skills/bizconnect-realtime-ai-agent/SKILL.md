---
name: bizconnect-realtime-ai-agent
description: >-
  Configure, extend, and verify BizConnect Mauritius's real-time DeepSeek AI Agent,
  SSE streaming pipeline, and live database/tool-calling skill engine across
  Supabase (`shops`, `categories`, `profiles`, `orders`), the 55 verified
  Mauritian storefronts, 2-step service bookings, resale MUR market benchmarks,
  and MRA 15% VAT merchant ledgers. Use this skill whenever modifying AI chat,
  adding new agent tools/data sources, troubleshooting DeepSeek / OpenCode Go
  connectivity, or testing real-time AI answers.
---

# BizConnect Real-Time DeepSeek AI Agent Skill

BizConnect Mauritius runs a multi-step, tool-calling, SSE-streaming AI Agent powered by **DeepSeek** (`deepseek-v4.1-flash` and `deepseek-v4-pro`) with live server-side access to **Supabase** and live client-side ledger/stock/booking context.

## Architecture Overview

1. **DeepSeek Provider Client (`src/lib/ai/deepseek-client.ts`)**
   - Reads `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` (`deepseek-v4.1-flash`), and optional `AI_PRO_MODEL` (`deepseek-v4-pro`) from `src/lib/env.server.ts`.
   - Uses OpenCode Go's documented OpenAI-compatible gateway (`https://opencode.ai/inference/go/openai/v1`) or direct DeepSeek API (`https://api.deepseek.com/v1`).
   - Sends honest self-identifying headers (`User-Agent: bizconnect-mauritius-agent/1.0`) and a stable per-conversation `x-opencode-session` ID for routing & prompt caching.
   - Uses `reasoning_effort: "none"` by default on `deepseek-v4.1-flash` for ~1.2s time-to-first-token live streaming.

2. **Real-Time Data & Database Tools (`src/lib/ai/bizconnect-data-skill.ts`)**
   - `query_shops_and_products`: Queries live **Supabase** (`public.shops`, `public.categories`) + all 55 verified Mauritian storefronts (`src/lib/showcase-shops.ts`), returning real MUR prices, malls/towns, hours, WhatsApp numbers, and `/s/<slug>` links.
   - `check_service_bookings`: Checks bookable service providers (*Johaness Spa*, *MK Smart Life*, *Nou Taxi*, *SOS Maison*, *L'Occitane*, etc.) and subtracts active session bookings from open Morning/Afternoon/Evening slots.
   - `query_live_orders`: Queries live **Supabase** orders (`public.orders` + `bazar-orders-private` bucket via `src/lib/orders.ts`) strictly scoped to the caller's authenticated `user.id`, merchant shop, or `bazar_order_tokens` cookie.
   - `query_merchant_ledger_and_stock`: Analyses live merchant sales, scanned supplier expenses, overdue receivables, `bazar-dash-products-v1` stock/low-stock alerts, and **MRA 15% Output vs Input VAT**.
   - `check_resale_market_prices`: Looks up Mauritius MUR resale market benchmarks and active BizConnect Escrow listings.
   - `get_mauritius_tax_and_delivery_rules`: Computes exact 15% MRA VAT and Grabbit island-wide delivery fees (`computeDeliveryFeeMur`).

3. **Streaming & JSON Endpoints**
   - `POST /api/ai/agent` (`src/app/api/ai/agent/route.ts`): Primary SSE streaming (`stream: true`) and JSON (`stream: false`) multi-step tool-calling endpoint.
   - `POST /api/ai/chat` (`src/app/api/ai/chat/route.ts`): Buyer chat JSON wrapper.
   - `POST /api/ai/business-chat` (`src/app/api/ai/business-chat/route.ts`): Merchant copilot JSON wrapper.
   - `public/bizconnect-ai-client.js`: Browser SSE client mounted on `business.html`, `home.html`, `dashboard.html`, and `insights.html` (renders safe DOM nodes without `innerHTML` XSS, clickable `/s/<slug>` pills, and WhatsApp draft boxes).

## Adding a New Real-Time Tool / Database Query

1. Add the OpenAI function schema to `BIZCONNECT_REALTIME_TOOLS` in `src/lib/ai/bizconnect-data-skill.ts`.
2. Implement the `case "<tool_name>":` handler in `executeBizConnectTool(...)` using `withTimeout(...)` (2.5s budget) and strict authorization scoping for private user/merchant tables.
3. Add a human-readable status label in `TOOL_LABELS` inside `public/bizconnect-ai-client.js`.

## Verification Steps

Run the standalone health & tool-calling verification script:

```powershell
node --env-file=.env .agents/skills/bizconnect-realtime-ai-agent/scripts/verify-agent.mjs
```

And run TypeScript + inline script checks:

```powershell
npm run typecheck
```
