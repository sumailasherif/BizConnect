# Bazar Mauritius — Session Handover (`HANDOVER.md`)

> **Always Keep Updated**: Whenever you complete a task in this repository, update the **Latest Changes** and **Next / Open Tasks** sections of this file so the user can start fresh chat sessions seamlessly at any time.

---

## 1. Project Overview & Core Rules
- **Product**: **Bazar** — Hyperlocal AI marketplace, 2-step service booking, peer-to-peer Escrow resell, and AI SME business suite (Camera OCR, Official A4 PDF Business & 15% MRA VAT Breakdown, Live Stock/Dispatch, Facebook Marketplace & WhatsApp AI Cross-Posting) built for the **NPCC AI Startup Challenge (Mauritius)**.
- **Strict Geographic Scope**: **Mauritius only** (no Rodrigues, no fictional placeholder shops). Always use **100% real Mauritian shops, services, towns, and shopping malls** (*Bagatelle Mall, Tribeca Mall, Le Caudan Waterfront, Grand Baie La Croisette, Phoenix Mall, Cascavelle Shopping Mall, So'flo Mall, La City Trianon, Cap Tamarin, SSR International Airport*).
- **Tech Stack Preference**:
  - **Primary UI Screens (`public/*.html`)**: Plain HTML + Vanilla JS + CSS (`brand.css`, `app.css`, `i18n.js`, `edit-text.js`, `shops-data.js`). **No PHP.**
  - **Backend & Dynamic Routes (`src/app/*`)**: Next.js 16 App Router (`next@16.4.6` — see `node_modules/next/dist/docs/` per `AGENTS.md`), TypeScript, and Supabase (`@supabase/ssr`).
  - **Rewrites (`next.config.ts`)**: `/` rewrites to `/business.html` (Landing Page); `/index` and `/index.html` rewrite to `/home.html` (Buyer Marketplace).
- **Visual & UX Design Language**:
  - **Neat, Noise-Free Light Theme by Default**: Pure white (`#ffffff`) and soft cool-grey (`#f3f4f6`) surfaces, high-contrast `#111827` text, `#d4f53c` (`--lime`) highlights. Avoid dark visual noise (no dot-matrix dither, dark beams, barcode strips, or ASCII matrix blocks). Dark mode (`data-theme="dark"`) remains supported via user toggle.
  - **App-Form Navigation Everywhere (Laptop, Tablet & Phone)**: Top `.app-bar` uses segmented pill button tabs (`.top-nav`), in-page sections use `.app-view-tabs` button switchers, and `.tab-bar` acts as a bottom bar on phones and a floating centered pill dock on tablet/laptop.
  - **Keep Users Inside Bazar**: Link directions to `/map` (`map.html`), never external Google Maps URLs.
  - **Trilingual Support**: English (`en`), Français (`fr`), and Kreol Morisien (`mfe`) via `public/i18n.js`.

---

## 2. Key Architecture & File Map

### Public App Screens (`public/`)
| File | Role & Key Features |
| --- | --- |
| `public/business.html` | **Welcome / Landing Page (`/`)**: Clean light retail-app hero with 4.2s automatic fade + directional swipe carousel, mobile `touchstart`/`touchmove`/`touchend` thumb-follow swipe, `‹`/`›` arrows, 2 promo cards, seamless studio portrait (`photos/hero-shopper-light.jpg`), rotating island trust bar, 3-column *Explore Trending Categories* bento, horizontal-snap 3-Phone Sneak Peek (`DISCOVER. INVOICE. GROW.`), `/01 /02 /03` Bazar System cards, **Animated A4 PDF Print Business Breakdown** (`#pdfPrintStage` with `Nov 2026` / `Oct 2026` / `Q4 Summary` + `↻ Replay PDF Print`), Camera OCR laser preview, Dual-Mode *Bazar Assist* (`Business Mode` / `Customer Mode`), 4-card Mauritius Storefronts gallery, and clean 3-column footer + Legal/NPCC/AI Data Promise modal. |
| `public/home.html` | **Buyer Marketplace (`/index.html`)**: 3×3 full-bleed high-res category photo grid (zero icons/outer whitespace), cover-banner + overlapping square logo shop cards, 2-step screenshot-matched **`Date and time`** service booking dialog (`Month` + week arrows, 6 vertical day pills, `Available/Chosen/Booked/Passed` legend, `Morning/Afternoon/Evening` 4-column time pills, WhatsApp confirmation), cart & checkout synced with `bazar-orders`. |
| `public/dashboard.html` | **Merchant & Business App (`/dashboard.html`)**: Workspace button tabs (`#dashAppTabs`), Storefront Open/Closed toggle, AI Demand Insight strip, 1-tap AI buyer enquiry reply, **Products & Live Stock Manager** (`−`/`+` steppers + CSV export), **Delivery & Dispatch Dashboard** (`#deliveries`), **Service Booking Configurator** (`#bookingCfgDialog`), Camera supplier bill OCR, Official 15% VAT Invoice generator + WhatsApp share, Add/Edit Product modal with `/api/ai/listing` scan + **Facebook Marketplace & WhatsApp AI cross-posting**, MCB Juice / Blink / COD toggles, and live Business AI Copilot. |
| `public/insights.html` | **AI Insights, Glossary & Mauritius Tax Guide (`/insights.html`)**: Live metric-driven AI business insights, plain-English Business Glossary with `Ask AI →` deep-dives, MRA VAT guide (`15% Standard`, `0% Zero-rated`, `Exempt`) with official `mra.mu` links, and interactive Per-Product VAT Calculator. |
| `public/resell.html` | **Peer-to-Peer Resell & Escrow (`/resell.html`)**: Camera/photo AI listing generator (`/api/ai/listing`), Mauritius MUR market price check, Seller WhatsApp & Facebook Marketplace URL fields, and **1-tap AI Cross-Post to Facebook Marketplace & WhatsApp**. |
| `public/map.html` | **Live Mauritius Shop Map (`/map.html`)**: Interactive island-wide map & distance routing for all 55+ real shops and malls. |
| `public/shops-data.js` | **55 Real Mauritian Shops & Services Dataset**: Synced across 9 categories (`food`, `fashion`, `salons`, `electronics`, `home`, `books`, `auto`, `kids`, `repairs`), including malls & local services (*MK Smart Life*, *Nou Taxi*, *SOS Maison*, *Fix-men*, *Johaness Spa*, *Artisan Coffee*, *Bookcourt*, *iShop*, *Galaxy*, *Espace Maison*, etc.). |
| `public/brand.css` & `public/app.css` | Shared light/dark design tokens, segmented `.top-nav` button pills, `.app-view-tabs`, and floating `.tab-bar` dock. *(Note: `.btn-lime` / `.cat-btn--lime` enforce `#0e0e0c !important` text in `brand.css`.)* |
| `public/i18n.js` & `public/edit-text.js` | Trilingual EN/FR/Kreol dictionary + top-bar theme toggle, account avatar menu, and PWA install prompt. |

### Next.js App Router & APIs (`src/`)
| Path | Role |
| --- | --- |
| `src/app/s/[slug]/page.tsx` & `StorefrontActions.tsx` | Dynamic shop storefront with cover banner + overlapping logo badge, product cart actions, and 2-step **Date & Time** service booking modal. Uses a `1500ms` timeout fallback to `src/lib/showcase-shops.ts` when Supabase tables aren't provisioned. |
| `src/lib/showcase-shops.ts` | TypeScript mirror of the 55 real Mauritian shops for SSR storefronts & API routes. |
| `src/app/api/ai/business-chat/route.ts` | Merchant AI Copilot endpoint (uses `AI_API_KEY` LLM when configured, with deterministic live-ledger EN/FR/Kreol fallback + WhatsApp payment/reply drafts). |
| `src/app/api/ai/listing/route.ts` & `src/app/api/ai/chat/route.ts` | AI photo listing generator (with MUR market price estimation) & buyer shopping assistant API. |
| `src/app/layout.tsx` | Root Next.js layout (`suppressHydrationWarning` on `<body>`, `lazyOnload` for `i18n.js` / `edit-text.js` to avoid React 19 hydration mismatches). |

---

## 3. Shared `localStorage` State Keys
- `bazar-theme`: `"light"` (default) | `"dark"`
- `bazar-palette`: `"lime"` | `"contrast"` (optional theme accents)
- `bazar-lang`: `"en"` | `"fr"` | `"mfe"`
- `bazar-motion`: `"reduce"` when user explicitly disables animations inside Bazar *(Always check `document.documentElement.getAttribute("data-motion") === "reduce"` rather than OS `prefers-reduced-motion`, which Windows laptops often set when desktop window effects are disabled.)*
- `bazar-orders`: Shared customer → merchant order & delivery queue (`home.html` ↔ `dashboard.html`)
- `bazar-bookings` & `bazar-booking-config`: Shared 2-step service appointments & slot settings (`home.html` / `/s/[slug]` ↔ `dashboard.html`)
- `bazar-dash-ledger-v1` & `bazar-dash-products-v1`: Merchant invoices/expenses ledger & live stock manager (`dashboard.html` ↔ `insights.html`)

---

## 4. Latest Changes Completed (2026-11-29)
- **Email sign-in codes (2026-11-30)**: `otpSchema` and `auth.html` accept 6 to 8 digits (the Supabase project sends 8); wording no longer says "6-digit". Resend still needs a verified domain to email anyone but the account owner.
1. **Clean Light App Landing Page Reconciliation (`public/business.html`)**:
   - Designed clean light retail-app hero (`#ffffff` + `#f3f4f6`) with seamless studio shopper cutout (`public/photos/hero-shopper-light.jpg`) and reconciled all full-depth landing sections (*Rotating Trust Bar, Trending Categories Bento, 3-Phone Sneak Peek, Editorial Statement, `/01 /02 /03` System Cards, Dual-Mode Bazar Assist, Mauritius Storefront Gallery, CTA, and 3-Column Footer + Legal/NPCC Modal*).
   - Replaced the old thermal supermarket receipt with an **Animated A4 PDF Print Business Breakdown** (`#pdfPrintStage`) showing Gross Sales, Camera-Scanned OCR Expenses, Net Profit Margin, Channel Breakdown bars, and MRA 15% Output vs Input VAT (`Nov 2026` / `Oct 2026` / `Q4 Summary` + `↻ Replay PDF Print`).
2. **Mobile Phone Fit, Touch Swipe & Auto-Animation Fixes (`public/business.html`)**:
   - Eliminated horizontal overflow on `360px`–`430px` phone screens (`overflow-x: clip`, `min-width: 0` grid children, compact phone typography/paddings, responsive A4 PDF P&L & channel rows, and horizontal snap-scroll for the 3-phone sneak peek on mobile).
   - Added real `touchstart` / `touchmove` / `touchend` horizontal swipe with live thumb-follow drag on `#heroCarouselCard`.
   - Scoped hover-pause (`pointerenter` / `pointerleave`) strictly to `e.pointerType === "mouse"` so mobile taps never freeze the hero carousel or PDF auto-cycle, and added mobile scroll-reveal fallbacks.

---

## 5. Dev Environment & Verification Commands
- **Dev Server**: `npm run dev` on `http://localhost:3000` (check if port 3000 is already running before starting a duplicate process).
- **Typecheck**: `npm run typecheck` (or `npx tsc --noEmit`)
- **Inline HTML `<script>` Syntax Check**:
  ```powershell
  node -e "const fs=require('fs'),vm=require('vm');['business.html','home.html','dashboard.html','insights.html','resell.html'].forEach(f=>{const h=fs.readFileSync('public/'+f,'utf8');[...h.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].forEach(x=>new vm.Script(x[1]));console.log('OK:',f);});"
  ```
- **Mobile Animation Caveat**: Never gate UI animations on `hover`/`mouseenter` without `e.pointerType === "mouse"`, and use `touchstart`/`touchmove`/`touchend` (not `pointerup` alone) for horizontal swipe gestures on phones.

---

## 6. Quick Starter Prompt for Any New Session
Copy and paste into a new chat session:
> *"Read `HANDOVER.md` first for full project context and rules, then help me with: [describe your next task]. Update `HANDOVER.md` when done."*
