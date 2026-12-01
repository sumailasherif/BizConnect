# Bazar Mauritius — Session Handover (`HANDOVER.md`)

> **Always Keep Updated & Push**: Whenever you complete a task in this repository, update the **Latest Changes** and **Next / Open Tasks** sections of this file, then **always `git add`, `git commit`, and `git push`** your changes so the user can start fresh chat sessions seamlessly at any time.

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
| `public/dashboard.html` | **Merchant & Business App (`/dashboard.html`)**: Hero card with live greeting/snapshot + shop cover photo, **Facebook & WhatsApp setup** (number, greeting, storefront chat toggle, Facebook page, Marketplace-first sharing), clean workspace that strictly adapts by category (`type === "service"` shows **Service Calendar & Bookings** only; `type === "product"` shows **Products & Live Stock** + **Orders & Deliveries** only), **Upload Brochure / Hardcopy Stock Auto-Fill** (`#brochureDialog` + `POST /api/ai/brochure` + OCR/PDF fallback), Camera supplier bill OCR, Official 15% VAT Invoice generator + WhatsApp share, modern logo-based **Payment Options** (**MCB Juice**, **Visa & Mastercard**, **Blink**, **Cash on Delivery**), and Business AI Copilot. |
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
| `src/app/api/shops/route.ts` | Public shop directory (`GET`), shop creation (`POST`) and owner contact updates (`PATCH whatsappPhone`). |
| `src/app/api/ai/agent/route.ts`, `src/app/api/ai/chat/route.ts`, `src/app/api/ai/business-chat/route.ts` | **SSE Streaming & JSON AI Endpoints**: Multi-step tool-calling + real-time token streaming (`POST /api/ai/agent`) consumed by `public/bazar-ai-client.js` across `business.html`, `home.html`, `dashboard.html`, and `insights.html`. || `src/app/api/ai/listing/route.ts`, `src/app/api/ai/brochure/route.ts` & `src/app/api/ai/market-price/route.ts` | Multimodal DeepSeek photo listing generator, multi-item brochure/hardcopy stock extractor (`POST /api/ai/brochure` with OCR fallback), & MUR market price estimator across 10 product categories. |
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
- `bazar-social-channels:<shopId>`: Facebook & WhatsApp setup — `{ wa, fb, msg, showWa, autoFb }` (`dashboard.html`); WhatsApp number also saved to Supabase `shops.whatsapp_phone`

---

## 4. Latest Changes Completed (2026-12-01)
- **3-Mode Live Turn-by-Turn Routing, Mauritius Metro Express Hybrid & Demo Simulator (`public/map.html`, `public/metro-stations.json`) (2026-12-01)**:
  - **Travel Mode Pills (`Car` | `Walk` | `Metro Train`)**: Added synchronized mode selector pills in both the top map bar (`#topModeBar`) and the shop preview card (`.mode-grid`) using `aria-pressed`.
  - **Free FOSSGIS OSRM Car & Pedestrian Turn-by-Turn**: Switched Car routing to `https://routing.openstreetmap.de/routed-car/route/v1/driving/` and Walk routing to `https://routing.openstreetmap.de/routed-foot/route/v1/foot/` with `?overview=full&geometries=geojson&steps=true`, parsing `legs[0].steps` into live turn-by-turn maneuvers.
  - **Mauritius Metro Express 3-Leg Multi-Modal Routing (`public/metro-stations.json`)**: Stored all 22 official Metro Express stations (19 on Port Louis Victoria ↔ Curepipe Central + 3 on the Rose Hill ↔ Ébène/Réduit branch). Renders dashed `routed-foot` walking legs to/from the nearest stations, a solid Electric Lemon (`#D9F933`) rail leg with station stop dots and ~3 min/stop timing, and a friendly `> 2.5 km` notice suggesting Walk or Car when stations are out of range.
  - **Live GPS Camera, Voice Guidance & Indoor Trip Simulator**: Added top turn-by-turn banner (`#navBanner`) with mute/unmute `window.speechSynthesis` toggle, heading-rotated user arrow (`pitch: 55`, `zoom: 17`, `bearing`) driven by `navigator.geolocation.watchPosition`, and a **"▶ Simulate Trip"** (`#simBtn`) demo mode for indoor testing.
- **Mauritius OpenStreetMap SME Import & GPU-Clustered MapLibre View (`supabase/mauritius-osm-shops.geojson`, `scripts/import-osm-shops.mjs`, `public/osm-hubs.json`, `src/app/api/shops/route.ts`, `public/map.html`) (2026-12-01)**:
  - **Live Route ETA Pill, Persistent Popup & GPS Resilience (`public/map.html`)**: Added a floating `.route-eta-pill` marker (`LIVE · X min · X.X km`) on the route midpoint plus a `.dest-pin` destination marker, prevented accidental map taps from closing `#place` while a shop or live route is active, and decoupled `liveActive` from `watchPosition` timeouts so Live Route stays active and updates the ETA clock every 5s even when desktop GPS is unavailable.
  - **OSM GeoJSON Cleanup & Import (`scripts/import-osm-shops.mjs`)**: Filtered 4,115 raw OSM features down to mainland Mauritius (`lng: 57.30–57.85`, `lat: -20.55–-19.95`, excluding 204 Rodrigues records), removed corporate banks/utilities/chains/placeholders (163 excluded), deduplicated identical names within 150m (33 removed), exported 45 shopping malls into `public/osm-hubs.json`, and upserted **2,664** clean Mauritian SMEs into Supabase `public.shops` as unclaimed `Public Directory` (`verification_status: "pending"`) listings mapped to the 8 BizConnect categories (including `auto-transport` in `public.categories`).
  - **Paginated `/api/shops` & MapLibre Clustering (`src/app/api/shops/route.ts`, `public/map.html`)**: Paginated `GET /api/shops` with `.range()` so all 2,664+ shops load cleanly. Upgraded `public/map.html` to render shops via a GPU-accelerated MapLibre GeoJSON `cluster: true` layer (Jet Black `#111111` pins for Public Directory, Electric Lemon `#D9F933` pins for Verified Sellers, Jet Black + Electric Lemon clusters), `Public Directory` / `Claim free →` badges in `#place`, nearest-to-farthest sorting, and the 45 malls in `#mapTownsList`.
- **Service Booking Banner Copy & Electric Lemon Pill (`public/home.html`) (2026-12-01)**:
  - Updated `#services` heading to `Book <span class="inline-block whitespace-nowrap bg-[#D9F933] text-[#111111] px-2.5 py-0.5 rounded-lg">local services</span> in 2 taps.` with explicit CSS rules (`display: inline-block; white-space: nowrap; background-color: #D9F933; color: #111111; padding: 2px 10px; border-radius: 8px;`) so `local services` never wraps across two lines on desktop or mobile.
  - Updated the subtitle underneath to `"Pick a time slot—from hair stylists and tailors to AC repairs and local taxis, confirmed straight on WhatsApp."`.
- **BizConnect Favicon & PWA Icon Refresh (`public/icons/*`, `public/favicon.ico`, `public/*.html`, `src/app/layout.tsx`, `public/sw.js`) (2026-12-01)**:
  - Regenerated `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `maskable-192.png`, `maskable-512.png`, and `public/favicon.ico` directly from the official 3-ribbon Electric Lemon (`#D9F933`) mark in `public/icons/bizconnect-logo-dark.png` on Obsidian Black (`#111111`) with a crisp Electric Lemon rim for high visibility on both dark and light browser tab bars.
  - Updated `public/icons/icon.svg` to match, added `?v=3` cache-busting and SVG-first favicon links across all `public/*.html` screens (including `public/insights.html`) and `src/app/layout.tsx`, and bumped `public/sw.js` to `bizconnect-v3`.
  - Removed the black pill background behind `.auth-logo` (`public/auth.html`) and `.logo` (`public/onboarding.html`, dark mode in `public/app.css`), cropped & made `public/icons/bizconnect-logo-dark.png` transparent, and increased logo height to `40px` on auth (`34px`–`36px` in app bars) so the **BizConnect.** wordmark is crisp and legible on all screens.
  - Replaced the animated 3-strip gradient background on `public/auth.html` with a clean, static white (`#FFFFFF`) canvas with a subtle Electric Lemon top wash so the logo and auth card stand out cleanly.
- **BizConnect. Marketplace UI/UX, Taxonomy & Trust Refinements (`public/home.html`, `public/bazar-assist.css`, `public/shops-data.js`, `public/map.html`, `public/i18n.js`, `src/app/api/shops/route.ts`, `scripts/seed-smes.mjs`) (2026-12-01)**:
  - **Hero Banner & Ask Koudeme Launcher**: Updated `home.html` hero headline to two-tone `"Endless possibilities for "` (`#FFFFFF`) + `"Mauritian business."` (`#D9F933`) and subtitle to `"Discover verified local shops, order in 2 taps, and pay via MCB Juice or Cash on Delivery."`. Styled floating bottom-right `.ai-launch` (`Ask Koudeme`) in `public/bazar-assist.css` with Electric Lemon (`#D9F933`) background, Obsidian Black (`#111111`) bold text, and a `1.5px solid #111111` border.
  - **Unified 8-Category Taxonomy & Clean District Formatting**: Standardized all 8 categories (`Food & Cakes`, `Fashion & Boutiques`, `Beauty & Wellness`, `Artisan & Gifts`, `Phones & Tech`, `Home & Living`, `Repairs & Home`, `Auto & Transport`) across `home.html`, `map.html`, `shops-data.js`, `i18n.js`, and `src/app/api/shops/route.ts`. Added `formatDistrictName()` on both server and client so database underscores (`plaines_wilhems`, `black_river`, `grand_port`) render as `Plaines Wilhems`, `Black River`, `Grand Port`. Moved Malls, Craft Markets, and Trade Fairs into the `Near current location / Hubs` dropdown (`#homeHubSelect`).
  - **Featured Categories, Book Services & Trust Cards**: Focused Featured Categories Grid (`#featuredCatsRow`) on 6 shoppable product & local maker categories (swapped out `Repairs & installation` for `Artisan & Gifts`, removed beach/landscape placeholders, copied curated category photos into `public/photos/`). Reclassified product-only boutiques (*A Modo Mio*) under `Fashion & Boutiques` (`products`) while keeping service businesses (*Amacy Tailoring*, *Abdus Hairstyle*, *Autocare Centre Ltd*) in `Book Services` with a `✓ WhatsApp Confirm` badge beside `In shop`. Updated `Businesses Near You` cards with `Public Directory` soft-lemon pills on unclaimed profiles, bold `✓ Verified Seller` badges on onboarded shops, `"Public listing • Prices & stock pending owner verification."` copy, `Own this business? Claim free →` bottom link, `line-clamp-2` descriptions, and equal-height row alignment.
  - **Landing Page Cleanup (`public/business.html`)**: Removed the 4-card `.market-gallery` storefront photo strip (`Bookcourt · Le Caudan`, `Artisan Coffee · Bagatelle`, `Chelsea's Cup N Cake`, `Salons, Spas & Pros`) and its unused CSS from the landing page.
  - **Full `Bazar` → `BizConnect.` Copy Sweep**: Replaced all remaining user-facing `Bazar` references with `BizConnect.` / `BizConnect` across `public/edit-text.js`, `src/app/s/[slug]/StorefrontActions.tsx`, `src/lib/resend.ts` (OTP & order confirmation emails), `src/lib/orders.ts`, `src/lib/ai/bazar-agent-runner.ts`, `src/lib/ai/bazar-data-skill.ts`, `src/app/api/ai/brochure/route.ts`, `src/app/api/ai/listing/route.ts`, and `supabase/templates/{confirmation,magic_link}.html`.
  - **PWA Install Popup Fix & Official `BizConnect.` Wordmark (`public/edit-text.js`, `public/brand.css`, `public/sw.js`, `public/manifest.webmanifest`)**: Enabled `/sw.js` registration on `localhost` (with `fetch` pass-through in dev so assets stay fresh while Chrome/Edge still fire `beforeinstallprompt`), updated `manifest.webmanifest` `name`/`short_name` to `BizConnect.`, and rendered the official `BizConnect.` wordmark (`bizconnect-logo-dark.png?v=2`) inside `.install-banner`.
  - **Shop & Category Image Audit & Alignment (`src/app/api/shops/route.ts`, `scripts/seed-smes.mjs`, `public/shops-data.js`, `public/photos/*`)**: Replaced mismatched shop covers across florists (was café `shop-food-4.jpg` → `shop-floral-events.jpg`), soap/candle makers (was sofa `shop-home-1.jpg` → `prod-soap.jpg` / `shop-skincare-flatlay.jpg`), caterers (was bread `shop-food-2.jpg` → `shop-catering-buffet.jpg` / `shop-catering-feast.jpg`), cake shops (was café interior `shop-food-1.jpg` → `shop-chelseas.jpg` / `prod-cake.jpg`), jewellery (was clothing `shop-fashion-2.jpg` → `prod-earrings.jpg`), home repairs (was living-room sofas → `cat-repairs.jpg` / `cat-repairs-home.jpg`), and Mauritian auto repair/taxis/rentals (was Camaro `shop-vehicles-2.jpg` → `cat-auto-transport.avif`, `shop-auto-repair.jpg`, `shop-car-rental-mu.jpg`, `shop-taxi-mu.jpg`). Added `UNCLAIMED_COVER_OVERRIDES` in `GET /api/shops` so live unclaimed DB rows immediately show matched photos without overriding merchant-uploaded covers.
  - **Mobile-First Live Navigation Mode (`public/map.html`)**: Starting **Live Route** or **Simulate Trip** now activates `.live-nav-mode`, auto-collapsing the large `#place` detail popup, search/category bars, and nearby strip so the full map and top turn-by-turn `#navBanner` stay unobstructed on both phone and desktop. Added a compact bottom `#liveNavBar` (live pulsing dot, destination, live ETA/km, `⌖` Recenter, `Details` peek toggle, and `Stop` button), touch-drag auto-follow pause/recenter (`map.on("dragstart")`), immediate 3D camera snap on start, non-destructive `×` popup close during live mode, and clear mobile GPS/HTTPS permission feedback.
  - **3-Tab Bottom Bar & Orders Quick-Icon Under Profile (`public/app.css`, `public/home.html`, `public/map.html`, `public/resell.html`, `public/account.html`)**: Limited the bottom `.tab-bar` to 3 tabs (`Home`, `Map`, `Resell`), removed the `Orders` tab from the bottom bar, and added a compact circular Orders icon button (`.profile-orders-btn`) directly below `.profile-btn` on all customer screens.
- **Lightweight Landing UI, Static Hero Photo, Transparent Black-Text Logo & Real-Time Map Routing (`public/business.html`, `public/map.html`, `public/app.css`, `public/edit-text.js`, `public/icons/bizconnect-logo-light.png`) (2026-12-01)**:
  - **Transparent Black-Text Logo**: Converted the white text in the transparent BizConnect logo to Obsidian `#111111` (keeping the Electric Lemon `#D9F933` mark and exact design untouched) at `public/icons/bizconnect-logo-light.png`, removed the dark box behind `.logo` on light pages in `public/app.css`, and synced theme-aware logo switching in `public/edit-text.js`.
  - **Lightweight Landing Page & Minimal Header/Footer (`public/business.html`)**: Removed `.top-nav` from the landing header so only the transparent logo + language switcher + `Continue →` button appear at the top; locked `photos/hero-shopper-light.jpg?v=2` as a static hero visual so only the hero headline/subtext swipe and animate; removed `.trust-strip` under the hero and all long dashes (`—`); softened hero/cards with an airy Electric Lemon wash into pure white; and simplified the footer into a clean 2-row bar.
  - **Real-Time Live Routing (`public/map.html`)**: Added a From → To route header (`My location` → destination) with live ETA clock window (`Leaving now: HH:MM to HH:MM · X min · X.X km`), guaranteed MapLibre route polyline rendering between the two locations (`style.load` safe), and a **Start Live Route / Stop** toggle powered by `navigator.geolocation.watchPosition` with a pulsing live marker and continuous distance/route updates.
- **Landing Page Declutter (`public/business.html`, `public/app.css`, `public/edit-text.js`) (2026-12-01)**:
  - **Clean Hero**: Removed the 2 promo tiles (AI Cross-Post & Real Profit in Rs), top pill, and floating `#heroFloatPill` (`★ 4.9 Rated`) over the hero image so the hero is strictly Headline + 1-line subtext + 2 CTA buttons + clean hero visual. Replaced `★★★★★` in `.trust-strip` with `55+ Local Shops`.
  - **Merged Storefronts & Categories Strip**: Replaced the separate Trending Categories Bento and bottom Mauritius Storefronts Gallery with one 4-card `.market-gallery` strip (`Bookcourt · Le Caudan`, `Artisan Coffee · Bagatelle`, `Chelsea's Cup N Cake`, `Salons, Spas & Pros`).
  - **Removed Duplicate Sections**: Removed the 3-Phone Sneak Peek (`DISCOVER. INVOICE. GROW.`), the Platform statement card (`That's BIZCONNECT`), and `#system` (`/ 01 / 02 / 03`).
  - **Trimmed `#insights`**: Replaced the heavy Animated A4 PDF Printer + 3 KPI grid with a single clean Camera OCR & profit preview card linking to `dashboard.html` and `insights.html`, and removed unused PDF printer/counter JS.
  - **Phone-Ready Brand Logo**: Rendered `/icons/bizconnect-logo-dark.png` inside `.logo` in both header and footer (and across all pages via `public/edit-text.js`), with `public/app.css` keeping a compact `24px` mobile-friendly header lockup.
- **BizConnect. Rebrand & Official Brand Identity Rollout (2026-12-01)**:
  - **Clean Header & Logo Image Lockup**: Removed the moon/sun dark-mode toggle (`#themeToggleBtn` in `public/edit-text.js`) and the `#navCta` ("Get Started →") button next to the language switcher in `public/business.html`. Every `.logo` / `.auth-logo` now renders the official `public/icons/bizconnect-logo-dark.png` lockup on Obsidian Black (`#111111`), and `public/sw.js` was bumped to `bizconnect-v2` so cached old assets (`Install the Bazar app`, `BAZAR`) clear immediately.
  - **Brand Name & Tagline**: Rebranded user-facing copy, `<title>`, PWA manifest (`public/manifest.webmanifest`), Next.js layout (`src/app/layout.tsx`), storefronts (`src/app/s/[slug]/page.tsx`), PDF/receipt exports (`public/doc-tools.js`), trilingual copy (`public/i18n.js`), AI greetings (`public/bazar-welcome.js`, `public/bazar-ai-client.js`), and all `public/*.html` screens from `Bazar` to **BizConnect.** (*"Endless possibilities for business."*), while preserving internal `bazar-*` `localStorage` keys and JS globals so existing state/APIs remain intact.
  - **Official Logo Assets & Lockup**: Saved uploaded logo PNGs to `public/icons/bizconnect-logo-light.png` & `public/icons/bizconnect-logo-dark.png`, updated `public/icons/icon.svg` to the 3-ribbon Electric Lemon (`#D9F933`) square mark on Obsidian Black (`#111111`), and updated `public/edit-text.js` + `public/app.css` to render the official **BizConnect.** horizontal SVG lockup (3 converging ribbons + stacked `Biz` / `Connect.` + map-pin `o` + lemon dot, min-width `110px`, no gradients/shadows) across every `.logo` header.
  - **Official Color & Typography Tokens (`public/brand.css`)**: Applied **Electric Lemon** (`#D9F933`), **Obsidian Black** (`#111111`), **Pure Canvas** (`#FFFFFF`), **Warm Chalk** (`#F7F8F5`), **Plus Jakarta Sans** (`--font-display`, 800 weight on headings), **Inter** (`--font`), and **JetBrains Mono** (`--font-mono`, `.mono-num`).
- **Calmer Home: no floating quick menu (2026-12-01)**: removed the round ☰ `BazarFabMenu` from `home.html` (it sat beside the Koudeme `.ai-launch` and repeated "Cart & delivery"). Delivery now appears only where it matters: top-bar cart icon, product "Add" buttons, the Orders tab and the checkout drawer, where **Grabbit Express is first and pre-selected**, then Grabbit Same-Day, then pick-up. The dashboard still uses the quick menu on phones.
- **Dashboard hero redesign + Facebook & WhatsApp setup (2026-11-30, this session)**:
  - `public/dashboard.html`: replaced the plain greeting + duplicate "Dashboard" header with one **merchant hero card** — date + Open/Closed pill + category chip, live greeting ("Good afternoon, <Shop>"), a real snapshot line built from the shop's own numbers ("You're open and ready — 5 orders to pack · Rs 31.8k in sales this month · 5 products in stock"), primary actions and a large photo on the right. The photo uses the shop's `cover_url` when set, otherwise a category image (`cat-restaurants/beauty/fashion/electronics/home-living/kids/repairs/car-rental`), with `photos/shop-chelseas.jpg` as the fallback. A floating "Your shop is live / paused" badge follows the Open/Closed toggle (`renderDashHero()`).
  - New **Facebook & WhatsApp** section (its own workspace tab, drawer row, hero button and phone quick-menu item): WhatsApp number (`+230`), default customer greeting, "Chat on WhatsApp" storefront toggle, test-message + copy-greeting actions; Facebook Page link, Marketplace-first toggle and "Open my Facebook page" / "Copy shop post" actions. Saved per shop in `bazar-social-channels:<shopId>`; the WhatsApp number is also persisted to Supabase and the public shop page.
  - Payments tab no longer carries the hidden WhatsApp field — it now shows a compact social summary + "Set up social" button.
  - `src/app/api/shops/route.ts`: new **PATCH** handler (auth + same-origin) updating the signed-in owner's `whatsapp_phone` via `normalizeMuMobile`.

- **Dashboard design review (2026-11-30)**: reviewed a reference "Concured" analytics screenshot. Verdict + the rules we keep are in **§5 Design Review Log** so the next session does not re-litigate them.
- **Live DB directory, Koudeme, Ti Konsey & drawer (2026-11-30, this session)**:
  - Loaded the 30 real SMEs with `node --env-file=.env scripts/seed-smes.mjs` (33 live shops now, including owner-created ones). `GET /api/shops` serves DB shops + their visible products; Home and Map replace the hard-coded example cards/pins with it; `/s/[slug]` now reads real `products`; the dashboard loads and adds products through `GET/POST /api/products`.
  - Order security: the server resolves each item's shop and product from Supabase, rejects unknown shops/items, ignores browser-supplied prices, checks stock, and only the order's own shop may change its status (a merchant selling one item in a multi-shop cart can no longer move the whole order).
  - Resell is now **cash on meetup only, no delivery** (hero, detail modal, seller description, Facebook/WhatsApp draft and chat replies updated).
  - Renamed the assistant to **Koudeme** everywhere (landing, Home, Dashboard, Insights, AI prompts). Bottom-corner `.ai-launch` remains the entry point on Dashboard/Home; it is not inside the drawer.
  - **Ti Konsey** card on the dashboard: one live Rs/% callout, `cardTitle`, `cardBody`, primary action, Dismiss/Next, Ask Koudeme. Uses `POST /api/ti-konsey` (no AI, no storage). Dismissals live in `bazar-ti-konsey-dismissed:<shopId>`.
  - Slide-out shop drawer on the dashboard: Settings (shop/BRN/language/status), Business Glossary (7 plain-Rs terms) and Gov Portals (the six exact MRA / SME / NPCC / EDB links). Close button, backdrop click and Escape; Ask Koudeme closes the drawer and opens the bottom sheet with a pre-filled prompt.
  - Landing copy overhaul: new hero + trust strip, Before/With Bazar, category heading/cards, system headings, profit-led tools, Koudeme privacy section, final CTA; removed the prominent AI Tax/VAT promo, VAT guide links and badges (the PDF VAT block is kept hidden for the live demo). EN/FR/Kreol entries added in `public/i18n.js`.
  - New/changed files: `src/app/api/shops/route.ts` (GET), `src/app/api/products/route.ts`, `src/app/api/ti-konsey/route.ts`, `src/utils/evaluateTiKonsey.ts`, `src/data/tiKonseyPlaybooks.ts`, `src/lib/shops.ts` (`getShopProducts`), `src/lib/orders.ts`, `public/home.html`, `public/map.html`, `public/dashboard.html`, `public/business.html`, `public/resell.html`, `public/i18n.js`.
  - **Demo shop created** with its own login: `demo@bazar.mu` / `BazarDemo2026!` → shop `Bazar Demo Bakery` (`/s/demo-bakery`), 5 products and 36 orders across the last 30 days. The dashboard seeds a matching local sales ledger on first login (`seedDemoLedger`, demo slugs only) so KPI cards, Ti Konsey and Insights have history immediately. Re-run `node --env-file=.env scripts/seed-demo-shop.mjs` to refresh it.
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

## 5. Design Review Log — Dashboard UI (2026-11-30)

**Reference reviewed**: "Concured" project-statistics screenshot — purple line chart + 4 gradient KPI cards + *Traffic Sources* / *Share of voice* donuts.
**Verdict**: right skeleton, wrong skin for Bazar. Keep the layout, drop the neon.

**Borrow**
- Skeleton: one primary trend chart + 4 KPI cards + 2 breakdown cards, with a range switcher (30d / 90d / 6m / 12m).
- Self-contained KPI cards: label → one big number → one comparison line.
- Comparison deltas — but written "vs last month" and coloured by **better/worse**, not up/down.

**Do not copy**
- Decorative cyan/lilac/orange gradients on equal-weight KPI cards: colour carries no meaning, clashes with `#ffffff` / `#f3f4f6` / `--lime`, and white-on-light-cyan fails contrast.
- Two donuts side by side. Use horizontal ranked bars + `%` instead (readable at 360px, translates cleanly to FR/Kreol).
- Fake precision (`42.34%`, `00:03:27`, `326.60K`). Shops get `Rs 18,400` and whole counts.
- Numbers that do not reconcile (donut centre says `12%` while the table rows 12/24/35/45 imply ~10%). One mismatched number discredits the whole screen.
- A tooltip as the loudest element on load; label the latest point instead.

**Decision for Bazar** (`public/dashboard.html`, `public/insights.html`)
- Keep the existing calm white 4-metric strip: Revenue (month) · Net Profit · VAT Due (15%) · Active Orders/Bookings. **One** lime accent maximum.
- Give each KPI one comparison line, e.g. `Rs 18,400 · ▲ 12% vs last month` (green = better, red = worse; never colour by arrow direction alone).
- Range switcher scopes the revenue trend **and** the KPI comparison together.
- Any remaining donut/gauge → ranked bars: Top products by Rs; Orders by status (New → Confirmed → Delivered).
- Ti Konsey remains the only "what should I do" line. No fifth metric.
- Phone (<720px): 2×2 KPI grid, charts stack vertically, no horizontal scroll; labels must survive long shop/product names.
- First-run empty state: "No sales yet — share your shop link" with the WhatsApp/share action.

**Open tasks if we implement**: delta lines in `kpiRevFoot` / `kpiProfFoot` / `kpiVatFoot`, a 30d·90d·12m switch driving the revenue chart, and a ranked-bar *Top products* block.

---

## 6. Dev Environment & Verification Commands
- **Dev Server**: `npm run dev` on `http://localhost:3000` (check if port 3000 is already running before starting a duplicate process).
- **Typecheck**: `npm run typecheck` (or `npx tsc --noEmit`)
- **Inline HTML `<script>` Syntax Check**:
  ```powershell
  node -e "const fs=require('fs'),vm=require('vm');['business.html','home.html','dashboard.html','insights.html','resell.html'].forEach(f=>{const h=fs.readFileSync('public/'+f,'utf8');[...h.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].forEach(x=>new vm.Script(x[1]));console.log('OK:',f);});"
  ```
- **Mobile Animation Caveat**: Never gate UI animations on `hover`/`mouseenter` without `e.pointerType === "mouse"`, and use `touchstart`/`touchmove`/`touchend` (not `pointerup` alone) for horizontal swipe gestures on phones.

---

## 7. Open Tasks from the 2026-11-30 design session

### A. Dashboard analytics (agreed, not built)
Span the agreed spec in §5: KPI comparison lines (`vs same days last month`, green = better not up), a 30d / 90d / 12m switch on the revenue trend, and a ranked-bar *Top products* card (no donuts).
**Blocker**: `public/dashboard.html` was rewritten by another session during this conversation (two commits landed mid-task). Confirm no other agent/editor is writing that file before editing it.

### B. Payment details per method (not built)
The owner configures only the methods they enable; each card reveals its own fields.
- **MCB Juice**: business name + Juice mobile number.
- **Blink**: business name + Blink number.
- **Card**: optional bank / POS name + where it is accepted (shop, delivery).
- **Bank transfer** (new 5th card): bank, account name, account number, IBAN/SWIFT, payment reference.
- **Cash on delivery**: short instructions note.
Store as `bazar-pay-config-v1:<shopId>` (localStorage, same pattern as ledger/stock) and keep `bazar-accepted-payments` in sync. Show the chosen method's details in the invoice WhatsApp text. Server-side follow-up: `shops.payment_config jsonb` + an owner-authenticated `PATCH /api/shops/[slug]`.

### C. Landing page copy (plan agreed, not applied)
`public/business.html` carries ~1,177 visible words — roughly double a landing page, and about 9 phone screens.
- **Cut the duplicate story**: §2B "Before / With Bazar" repeats §3 "How Bazar works" (same 3-card rhythm, same claims). Keep one.
- **Remove fake proof**: `★ 4.9 Rated` and the `★★★★★` trust strip have no source and break the no-fake-reviews rule → replace with "55 real Mauritian shops" / NPCC.
- **Kill repetition**: "no spreadsheets" ×4, "in plain Rs" ×5, "one app" ×3, "real prices" ×4.
- **Copy budget**: headline ≤ 12 words, sub ≤ 20, card line ≤ 12.
- **Order**: hero → categories → live storefronts (proof) → how it works → owner tools → Koudeme/privacy → CTA.

---

## 8. Quick Starter Prompt for Any New Session
Copy and paste into a new chat session:
> *"Read `HANDOVER.md` first for full project context and rules, then help me with: [describe your next task]. Update `HANDOVER.md` when done."*
