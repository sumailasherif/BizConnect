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

---

## 5. Proposed design (built: WhatsApp webhook + shared brain)

### 5.1 One brain, two front doors
```
WhatsApp voice/text ─┐                                   ┌─► sale_drafts (pending) ─► merchant taps ✅ ─► ledger_entries ─► dashboard (Realtime)
                     ├─► STT (voice only) ─► SALE BRAIN ──┤                                                     └─► products.stock −= qty, low-stock alert
Dashboard 🎙 / text ─┘      src/lib/sales/stt.ts           └─► draft card with ✅ Save / ✏️ Fix / ❌ Cancel
```
**SALE BRAIN** (`src/lib/sales/`), used by both channels:
1. `normalize.ts` — rulebook, no AI, no key: Kreol/French/English number words (enn, de, trwa · deux · two), joiners (ek/et/and), money (Rs, roupi), payment (kas, MCB Juice, Blink, kart, kredi/pa ankor peye), sale verbs (sold/vendu/mo finn vann), spelling aliases (gato→gâteau, kafe→café, pima→piment).
2. `draft.ts` — splits into lines, fuzzy-matches each against the shop's real `products` (Dice similarity + "all words contained"), fills prices from the catalogue, works out totals and flags anything doubtful: `unknown_item`, `check_item`, `line_price_differs`, `not_enough_stock`, `total_mismatch`, `no_price`.
3. `ai-parse.ts` — only if the rulebook couldn't match an item AND `AI_API_KEY` is set. The AI only extracts `{qty, item, price}`; our code still matches, prices and totals, so the AI can never invent a price or write anything.
4. `ledger.ts` — writes a **confirmed** draft to `ledger_entries` (ref `WA-YYMMDD-XXXX`, 15% VAT-included figure), deducts stock, returns low-stock items; `voidEntry` (Undo) puts stock back.

### 5.2 Why merchants can trust it
- **Nothing is saved without a tap.** Every sale comes back as a card (items, total, payment, VAT, warnings). ✅ saves, ✏️ drops it so they resend, ❌ cancels. "YES / WI / OUI" also works.
- **Every sale has a reference** (`WA-261203-K4F2`) and appears on the dashboard straight away.
- **UNDO / DEFER** within 30 minutes voids the last sale and restores stock; older ones are fixed from the dashboard (void, never deleted, so the books stay auditable).
- **TODAY / JODI** gives today's paid total, credit and per-method split, so cash in the drawer can be checked against WhatsApp.
- **Replies in the merchant's language** (Kreol, French, English), guessed from their message.
- **Voice notes are echoed back as text** ("🎙 “de kafe ek enn panini…”") so they see what was heard.
- **Double-tap safe:** a draft is claimed atomically before saving; Meta's duplicate deliveries are ignored (`whatsapp_events`).

### 5.3 Security
- `POST /api/whatsapp/webhook` rejects anything without a valid `X-Hub-Signature-256` (HMAC of the raw body with `WHATSAPP_APP_SECRET`). Without the secret, it accepts nothing (503).
- A phone can only record sales after proving it: the owner taps **Link WhatsApp** on the dashboard (`POST /api/whatsapp/link` → 6-digit code, 15 min, single use) and sends `LINK 123456` **from that phone**. Knowing a shop's number is not enough. Several numbers (staff) can be linked; `DELETE /api/whatsapp/link` unlinks one.
- All writes use the service role on the server; owners can only read their own rows (RLS). Meta gets a 200 at once and the work runs in `after()`.

### 5.4 Sync with the dashboard
- Today the dashboard ledger lives in `localStorage`. `GET /api/ledger?since=` returns server rows (WhatsApp sales) so the dashboard can merge them by id; `ledger_entries` is in the `supabase_realtime` publication so the dashboard can update live.
- **Next step:** the dashboard should also write its own manual entries to `ledger_entries` (one ledger, every device), then the in-app 🎙 button posts to the same brain.

### 5.5 Setup checklist (owner)
1. Run `supabase/migrations/20261203000100_whatsapp_ledger.sql` in the Supabase SQL editor.
2. Meta: create a Business app → add WhatsApp → note **Phone number ID**; create a System User with a **permanent token** (`whatsapp_business_messaging`); copy the **App secret**.
3. Vercel env: `WHATSAPP_VERIFY_TOKEN` (any random string), `WHATSAPP_APP_SECRET`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, optional `WHATSAPP_DISPLAY_NUMBER`. Voice notes: `STT_API_KEY` (+ `STT_BASE_URL`, `STT_MODEL`; Groq `whisper-large-v3` recommended for speed/cost).
4. Meta → WhatsApp → Configuration: Callback URL `https://<domain>/api/whatsapp/webhook`, Verify token = `WHATSAPP_VERIFY_TOKEN`, subscribe to **messages**.
5. Dashboard UI for "Link WhatsApp" (calls `/api/whatsapp/link`) and merging `/api/ledger` — still to build.

### 5.6 Decisions (confirmed by the owner, 3 Dec 2026)
- **Prices are VAT-inclusive.** Each sale stores its 15% VAT-included amount (total × 15/115).
- **Clear sales save automatically, with Undo.** If every item is an exact product match and the said total agrees with the items (no warnings at all), the sale is saved at once and the reply carries a ↩️ Undo button (works for 24 h; UNDO/DEFER text works for 30 min). Anything doubtful still asks first.
- **The bot learns each shop's own words** (table `shop_item_aliases`, migration `20261203000200_shop_item_aliases.sql`):
  - when the merchant saves a sale where the bot guessed a "close" match, that word is remembered;
  - the merchant can teach it directly: `ti kafe = iced coffee` (also `vedir` / `veut dire` / `means`);
  - unknown items on a card show a hint: “Teach me: reply ‘sofa = product name’”.
  A learned word counts as an exact match, so next time that sale can auto-save.
