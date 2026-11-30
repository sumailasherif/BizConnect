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
| `public/dashboard.html` | **Merchant & Business App (`/dashboard.html`)**: Clean, decluttered workspace that strictly adapts by category (`type === "service"` shows **Service Calendar & Bookings** only; `type === "product"` shows **Products & Live Stock** + **Orders & Deliveries** only), **Upload Brochure / Hardcopy Stock Auto-Fill** (`#brochureDialog` + `POST /api/ai/brochure` + OCR/PDF fallback), Camera supplier bill OCR, Official 15% VAT Invoice generator + WhatsApp share, modern logo-based **Payment Options** (**MCB Juice**, **Visa & Mastercard**, **Blink**, **Cash on Delivery**), and Business AI Copilot. |
| `public/insights.html` | **AI Insights, Glossary & Mauritius Tax Guide (`/insights.html`)**: Live metric-driven AI business insights, plain-English Business Glossary with `Ask AI →` deep-dives, MRA VAT guide (`15% Standard`, `0% Zero-rated`, `Exempt`) with official `mra.mu` links, and interactive Per-Product VAT Calculator. |
| `public/resell.html` | **Peer-to-Peer Resell & Escrow (`/resell.html`)**: Inclusive multi-category listing creator (`Home & Appliances`, `Clothing, Shoes & Bags`, `Phones & Tablets`, `Computers & Gaming`, `Audio, TV & Cameras`, `Watches & Jewellery`, `Kids, Baby & Toys`, `Books, Sports & Musical`, `Vehicles & Scooters`, `Other / Custom`), dynamic Product Type + `<datalist>` suggestions, tailored spec dropdowns with `✎ Other / Type your own…` custom inputs on every field, custom buyer-question chips, Camera/photo AI listing generator (`/api/ai/listing`), Mauritius MUR market price check (`/api/ai/market-price`), and **1-tap AI Cross-Post to Facebook Marketplace & WhatsApp**. |
| `public/map.html` | **Live Mauritius Shop Map (`/map.html`)**: Interactive island-wide map & distance routing for all 55+ real shops and malls. |
| `public/shops-data.js` | **55 Real Mauritian Shops & Services Dataset**: Synced across 9 categories (`food`, `fashion`, `salons`, `electronics`, `home`, `books`, `auto`, `kids`, `repairs`), including malls & local services (*MK Smart Life*, *Nou Taxi*, *SOS Maison*, *Fix-men*, *Johaness Spa*, *Artisan Coffee*, *Bookcourt*, *iShop*, *Galaxy*, *Espace Maison*, etc.). |
| `public/brand.css` & `public/app.css` | Shared light/dark design tokens, segmented `.top-nav` button pills, `.app-view-tabs`, and floating `.tab-bar` dock. *(Note: `.btn-lime` / `.cat-btn--lime` enforce `#0e0e0c !important` text in `brand.css`.)* |
| `public/bazar-assist.css`, `public/bazar-fab-menu.js`, `public/bazar-welcome.js` | Shared bottom AI sheet + launcher, round ☰ quick menu, one-time welcome splash and time-of-day greeting. |
| `public/i18n.js` & `public/edit-text.js` | Trilingual EN/FR/Kreol dictionary + top-bar theme toggle, account avatar menu, and PWA install prompt. |

### Next.js App Router & APIs (`src/`)
| Path | Role |
| --- | --- |
| `src/app/s/[slug]/page.tsx` & `StorefrontActions.tsx` | Dynamic shop storefront with cover banner + overlapping logo badge, product cart actions, and 2-step **Date & Time** service booking modal. Uses a `1500ms` timeout fallback to `src/lib/showcase-shops.ts` when Supabase tables aren't provisioned. |
| `src/lib/showcase-shops.ts` | TypeScript mirror of the 55 real Mauritian shops for SSR storefronts & API routes. |
| `src/lib/ai/deepseek-client.ts`, `src/lib/ai/bazar-data-skill.ts`, `src/lib/ai/bazar-agent-runner.ts` | **Real-Time DeepSeek AI Agent & Database Skill Engine**: Connects `deepseek-v4.1-flash` / `deepseek-v4-pro` (`https://opencode.ai/inference/go/openai/v1` with `User-Agent: bazar-mauritius-agent/1.0` + `x-opencode-session`) to 6 live server/client tools querying Supabase (`shops`, `categories`, `orders`, `bazar-orders-private`), all 55 Mauritian storefronts, 2-step booking slots, live merchant ledger/stock/15% MRA VAT, and MUR resale market benchmarks. |
| `src/app/api/ai/agent/route.ts`, `src/app/api/ai/chat/route.ts`, `src/app/api/ai/business-chat/route.ts` | **SSE Streaming & JSON AI Endpoints**: Multi-step tool-calling + real-time token streaming (`POST /api/ai/agent`) consumed by `public/bazar-ai-client.js` across `business.html`, `home.html`, `dashboard.html`, and `insights.html`. |
| `src/app/api/ai/listing/route.ts`, `src/app/api/ai/brochure/route.ts` & `src/app/api/ai/market-price/route.ts` | Multimodal DeepSeek photo listing generator, multi-item brochure/hardcopy stock extractor (`POST /api/ai/brochure` with OCR fallback), & MUR market price estimator across 10 product categories. |
| `.agents/skills/bazar-realtime-ai-agent/SKILL.md` | **Workspace AI Skill & Verifier**: Runbook + `scripts/verify-agent.mjs` for testing live DeepSeek tool-calling & Supabase streaming. |
| `src/app/layout.tsx` | Root Next.js layout (`suppressHydrationWarning` on `<body>`, `lazyOnload` for `i18n.js` / `edit-text.js` to avoid React 19 hydration mismatches). |

---

## 3. Shared `localStorage` State Keys
- `bazar-theme`: `"light"` (default) | `"dark"`
- `bazar-palette`: `"lime"` | `"contrast"` (optional theme accents)
- `bazar-lang`: `"en"` | `"fr"` | `"mfe"`
- `bazar-motion`: `"reduce"` when user explicitly disables animations inside Bazar *(Always check `document.documentElement.getAttribute("data-motion") === "reduce"` rather than OS `prefers-reduced-motion`, which Windows laptops often set when desktop window effects are disabled.)*
- `bazar-orders`: Shared customer → merchant order & delivery queue (`home.html` ↔ `dashboard.html`)
- `bazar-bookings` & `bazar-booking-config`: Shared 2-step service appointments & slot settings (`home.html` / `/s/[slug]` ↔ `dashboard.html`)
- `bazar-welcome-pending` (`{role, name, at}`, set at sign-up), `bazar-welcomed-buyer` / `bazar-welcomed-business` (splash shown once), `bazar-user-name` (buyer first name for greetings)
- `bazar-dash-ledger-v1` & `bazar-dash-products-v1`: Merchant invoices/expenses ledger & live stock manager (`dashboard.html` ↔ `insights.html`)

---

## 4. Latest Changes Completed (2026-11-30)
- **Real-data groundwork (2026-11-30, not yet live in the app)**: `supabase/setup-catalog.sql`, `scripts/seed-smes.mjs` (30 real SMEs; `--dry-run`, `--remove`), and `setup-orders.sql` now uses `bazar_set_updated_at`. SQL still has to be run by the user. Agreed rules: no Google/Facebook photo copying (library or free-stock photos, initials logos), no fake reviews, individuals shown by surname + town with no street address.
- **Calm UI, bottom AI sheet, welcome & greetings, real filters (2026-11-30)**:
  - **Bottom pop-up AI (`public/bazar-assist.css`)**: Business AI (`dashboard.html` `#bizAiDialog`) and customer Bazar Assist (`home.html` `#assistDialog`) are now the dark `.ai-sheet` bottom sheet (glowing orb, "Hello <name>", "How can I help you today?", glass "Ask anything…" bar with mic, scrolling chips). Opened by the `.ai-launch` pill (bottom-right). The old nudge bubble, `assist-dock` and the side delivery tab were removed from home.
  - **Round ☰ quick menu (`public/bazar-fab-menu.js` + styles in `bazar-assist.css`)**: `BazarFabMenu.init({items})` / `setBadge(id, n)`. Home: Cart & delivery (badge), My orders, Saved items, Shop map, Resell. Dashboard: New invoice, Add product / Booking setup, Upload brochure, Orders/Bookings, View my shop. On phones (<720px) the dashboard header buttons are hidden and live in this menu.
  - **Welcome + greetings (`public/bazar-welcome.js`, now loaded in `<head>` of home + dashboard)**: one-time full-screen "Welcome, <name>" splash after sign-up (`bazar-welcome-pending` set by `auth.html` / `onboarding.html`; `bazar-welcomed-<role>` stops repeats) and a small "Good morning/afternoon/evening, <first name or shop name>" line (`[data-bazar-greeting]`) at the top of home and dashboard. EN/FR/Kreol.
  - **Home filters (`home.html`)**: one filter state (`homeFilterState`, `shopMatchesFilters`) drives shops, bookable services and products; products have `data-cat` and matching shops' items fill in; `#filterSummary` shows counts + "Clear filters"; category counts come from `shops-data.js`. Hero is taller (≈357px on a 390px phone, 420–460px larger) with a lighter overlay.
  - **Cart delivery (`home.html`)**: "How do you want it?" list — Grabbit Express (recommended, pre-selected) → Grabbit Same-Day → Pick up at the shop. Still sends `deliveryTier` express/standard/pickup (the API only accepts those).
  - **Resell (`resell.html`)**: search covers title, description, specs, category, condition, seller, town; sort by Popular, Latest, Price low→high / high→low, Nearest (from the chosen town or saved `bazar-location`, shows km) and Category (grouped headings); real category counts; Home tile added; empty state; fixed sideways scroll on phones (`.fab-hero-grid > * { min-width: 0 }`).
- **AI language + caption skill (2026-11-30)**: `src/lib/ai/language.ts` (strict app-language rule), `fallback-text.ts` (EN/FR/Kreol offline replies), `captions.ts` + `skills/social-captions/SKILL.md` (shipped via `outputFileTracingIncludes`), new `POST /api/ai/caption` used by `resell.html` (`generateAiPost`) and `dashboard.html` (`generateAiCaption`).
- **AI cost protection (2026-11-30)**: `src/proxy.ts` + `src/lib/rate-limit.ts` limit POSTs to `/api/ai/*` to 20/min and 200/hour per IP (in memory, per server instance). `/api/ai/agent` no longer accepts `useProModel`.
- **Simplified Merchant Dashboard, Category-Scoped Bookings vs Products, Brochure Stock Import & Logo Payment UI (2026-11-30)**:
  - **Category-Scoped Views (`src/lib/shops.ts`, `src/app/s/[slug]/page.tsx`, `public/dashboard.html`)**: `getMyShop` now joins `category:categories(*)` (`type: "product" | "service"`). Service businesses only display **Service Calendar & Bookings** (hiding product stock & delivery clutter), whereas product businesses only display **Products & Live Stock** and **Orders & Deliveries** (hiding booking widgets).
  - **Brochure & Hardcopy Stock Auto-Fill (`src/app/api/ai/brochure/route.ts`, `public/dashboard.html`)**: Added `#brochureDialog` (`Upload Brochure / Hardcopy` via images, camera, or PDF) plus client-side image compression and Tesseract/PDF.js OCR fallback to automatically extract and fill in product names, categories, prices in `Rs`, and stock quantities.
  - **Logo-Based Payment Option Cards & Dashboard Declutter (`public/dashboard.html`, `public/home.html`)**: Replaced plain text payment pills with clean white selectable payment method cards featuring **MCB Juice**, **Credit / Debit Card (Visa & Mastercard)**, **Blink**, and **Cash on Delivery** logos + right-side selection rings, and stripped out noisy dashboard banners, gauges, hatched charts, and filler settings cards.
- **Email sign-in codes (2026-11-30)**: `otpSchema` and `auth.html` accept 6 to 8 digits (the Supabase project sends 8); wording no longer says "6-digit". Resend still needs a verified domain to email anyone but the account owner.
1. **Real-Time DeepSeek AI Agent & Live Database Skill (`src/lib/ai/*`, `src/app/api/ai/agent/route.ts`, `public/bazar-ai-client.js`, `.agents/skills/bazar-realtime-ai-agent/SKILL.md`)**:
   - Connected DeepSeek (`deepseek-v4.1-flash` / `deepseek-v4-pro`) via the OpenCode Go endpoint (`https://opencode.ai/inference/go/openai/v1`) with documented `User-Agent: bazar-mauritius-agent/1.0`, stable `x-opencode-session` headers, `reasoning_effort: "low"`, and `reasoning_content` preservation across multi-turn tool calls.
   - Built a 6-tool real-time database skill engine (`src/lib/ai/bazar-data-skill.ts`) giving the AI live access to Supabase (`public.shops`, `public.categories`, `public.orders` + `bazar-orders-private` storage bucket scoped per caller), all 55 Mauritian storefronts (`SHOWCASE_SHOPS`), 2-step service booking slot availability, live merchant ledger/stock/15% MRA VAT, and MUR resale market benchmarks.
   - Wired real-time SSE token streaming (`public/bazar-ai-client.js`) into `business.html`, `home.html`, `dashboard.html`, and `insights.html` with clickable `/s/<slug>` pills and 1-tap WhatsApp drafts, plus added `.agents/skills/bazar-realtime-ai-agent/SKILL.md`.
2. **Landing Page Header & Hero Declutter (`public/business.html`)**:
   - Removed the redundant underlined `Welcome` item from `.top-nav` and `.tab-bar` (the `bazar` brand mark links home cleanly) and removed the noisy `1 · One-Stop Mauritius App` / `2 · Book Services & Malls` / `3 · AI SME & VAT Suite` pill strip above the hero headline while keeping automatic 4.2s crossfade + touch/drag swipe intact.
2. **Inclusive Multi-Product Listing Creator (`public/resell.html`, `src/app/api/ai/listing/route.ts`, `src/app/api/ai/market-price/route.ts`, `public/i18n.js`)**:
   - Replaced the phone-centric `"Item / Phone Name"` form in `#sellDialog` with an inclusive **What are you selling?** category dropdown + quick pills covering 10 categories (*All Products, Home/Furniture & Appliances, Clothing/Shoes & Bags, Phones & Tablets, Computers & Gaming, Audio/TV & Cameras, Watches & Jewellery, Kids/Baby & Toys, Books/Sports & Musical, Vehicles & Scooters, Other/Custom*).
   - Added a category-tailored **Product Type** dropdown, `<datalist>` item name suggestions, dynamic **Product Details & Specs** dropdowns, Mauritian town/mall **Pickup Area** dropdown, and **`✎ Other / Type your own…`** custom text inputs on every dropdown plus `+ Type custom point` in the description helper.
   - Expanded `/api/ai/listing` and `/api/ai/market-price` schemas and MUR reference ranges for furniture, appliances, fashion, gaming, baby gear, sports/musical items, scooters, and custom items, and rendered tailored spec pills inside the Item Details modal (`#detailSpecs`).
2. **Clean Light App Landing Page & Mobile Touch Reconciliation (`public/business.html`)**:
   - Designed clean light retail-app hero (`#ffffff` + `#f3f4f6`) with seamless studio shopper cutout (`public/photos/hero-shopper-light.jpg`), Animated A4 PDF Print Business Breakdown (`#pdfPrintStage`), real `touchstart`/`touchmove`/`touchend` horizontal swipe on `#heroCarouselCard`, and mobile phone fit (`360px`–`430px`).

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
