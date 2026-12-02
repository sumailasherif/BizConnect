# Handoff: Voice-to-Ledger AI Bookkeeper ("Counter AI" / Koudeme AI)

> **Purpose**: Share this document with another agent/session to brainstorm architecture, UX, and implementation ideas for adding a voice-note AI sales bookkeeper to **BizConnect Mauritius** (`dashboard.html` + `Koudeme AI`).

---

## 1. Problem Statement (From Merchant Interviews)
Small Mauritian businesses (snacks, boutiques, salons, market stalls) frequently miss recording walk-in sales:
- Many find traditional **POS hardware/software** too complex to navigate during a busy rush.
- When POS systems have technical issues, merchants wait on head-office support and fall back to manual notebooks—missing sales in the process.
- Merchants already live on **WhatsApp** and send **voice notes** effortlessly in **Kreol Morisien, Français, and English**.

**Core Idea**: Let merchants record a sale by **voice** (e.g. *"Sold 2 iced coffees and 1 panini, Rs 380, MCB Juice"*), have the AI parse items/prices/payment method, ask for quick confirmation (*"Is this correct? Push to dashboard?"*), and log it directly into their **Merchant Dashboard** (daily/weekly/monthly reports, live stock deduction, and 15% MRA VAT tracking).

---

## 2. Two Channels Compared: In-App Bot (Koudeme AI) vs. WhatsApp Bot

| Dimension | In-App Bot (**Koudeme AI** in `dashboard.html`) | **WhatsApp Bot** (Meta Cloud API) |
| --- | --- | --- |
| **Time to Ship / Demo** | **Fastest** — `window.BizConnectVoice` + `/api/ai/agent` already exist | Slower — requires Meta Business verification, webhook hosting, `.ogg` audio transcription |
| **Merchant Habit** | Requires opening BizConnect dashboard | **Strongest** — merchants already keep WhatsApp open all day |
| **Confirmation UX** | Rich interactive card (`✓ Push to Dashboard` / `✎ Edit`) | Text reply (`Reply YES to confirm` or interactive WhatsApp buttons) |
| **Live Dashboard Sync** | Instant UI refresh (KPIs, charts, stock, Monthly Sales PDF) | Needs Supabase realtime/polling so dashboard reflects WhatsApp-logged sales |
| **Cost / Limits** | Uses existing AI provider (`glm-5.3-flash` / OpenCode Go) | Meta Cloud API service replies are free within 24h window, plus STT cost |

**Recommended Strategy**: **Shared AI Brain, Two Frontends** — build the `record_sale_draft` parser + confirmation flow once in Koudeme AI's backend, ship it inside `dashboard.html` immediately, and connect a `/api/whatsapp/webhook` to the same parser when Meta Cloud API is ready.

---

## 3. Existing Codebase Hooks (Already Built)
- **Voice UI & Mic**: `public/bizconnect-ai-client.js` (`window.BizConnectVoice` — `SpeechRecognition` + `MediaRecorder` fallback + `.bazar-mic-btn`).
- **AI Streaming & Tool Calling**: `src/app/api/ai/agent/route.ts`, `src/lib/ai/bizconnect-agent-runner.ts`, `src/lib/ai/bizconnect-data-skill.ts` (`glm-5.3-flash` with live `PRODUCTS`, `metrics`, and ledger context).
- **Merchant Dashboard State**: `public/dashboard.html` (`bazar-dash-ledger-v1:<shopId>`, `bazar-dash-products-v1:<shopId>`, `bazar-orders`, and Official Monthly Sales PDF / 15% MRA VAT via `public/doc-tools.js`).
- **WhatsApp Setup Per Shop**: `bazar-social-channels:<shopId>` and Supabase `shops.whatsapp_phone`.

---

## 4. Questions for Brainstorming / Next Agent
1. **Kreol Morisien + Code-Switching**: What is the best low-latency speech-to-text + LLM parsing pipeline for mixed Kreol/French/English voice notes (e.g., *"enn gato pima 25 ek deux kafe 80"*), including Mauritian Rupees (`Rs`, `roupi`)?
2. **Stock & Price Matching**: How should the parser fuzzy-match spoken item names against `PRODUCTS` so it auto-fills unit prices, deducts stock, and flags low inventory?
3. **Confirmation & Error Recovery**: What should the confirmation card / WhatsApp reply look like when an item isn't in `PRODUCTS` or the spoken total doesn't match `qty × price`?
4. **Offline / Busy Counter UX**: Can merchants queue multiple voice notes offline or batch-confirm them at the end of a rush?
5. **WhatsApp Bridge**: How should `/api/whatsapp/webhook` map an incoming `whatsapp_phone` to the right `shopId` in Supabase and push confirmed sales to the dashboard securely?
