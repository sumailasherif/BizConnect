# Bazar — tech setup and full-scale cost breakdown

_Checked: 29 November 2026 · Currency: USD, converted at **1 USD = Rs 46.2** (SBM indicative rate, 26 Nov 2026)_

This document does three things:

1. Records **what is actually built** in the repo today and why each choice was made.
2. Lists the **published price** of every paid service the app depends on.
3. Estimates the **monthly and annual cost at each stage** — starting with 10 shops and 100 orders — plus the one-time cost to reach full scale.

> All prices are list prices checked in November 2026, exclude VAT, and are estimates — not quotes. Confirm on each vendor's pricing page before committing a budget. Mauritius VAT is 15%; foreign SaaS may be reverse-charged.

**Short answer — the basic setup:** 10 shops and 100 orders/month costs about **$51/month (≈ Rs 2,356)**, with roughly **$110 (≈ Rs 5,100)** needed in the first month. It runs on one Vercel Pro seat, one Supabase Pro project, the free Resend tier, pay-as-you-go AI, free maps and no SMS. See [5.1](#51-basic-10-shops-100-ordersmonth).

---

## 1. Where the project actually is

The repo has moved on from the plain-HTML prototype. The working tree is clean and the last commits are the backend work (`e216554 backend`, `b52f909 backend`, `b60f31d backend`).

| Part | Reality today |
|---|---|
| Screens | Plain HTML/CSS/JS in `public/` — `home.html`, `business.html`, `auth.html`, `dashboard.html`, `resell.html`, `map.html`, `onboarding.html`, `preview.html` |
| Serving | Next.js 16.4.6 rewrites clean URLs (`/`, `/auth`, `/map`, `/resell`, `/dashboard`, `/onboarding`) to those files |
| Backend | Next.js Route Handlers under `src/app/api/` |
| Database, auth, files | Supabase (Postgres + PostGIS, Auth, Storage, Row Level Security) |
| Email | Resend REST API for 6-digit sign-in codes |
| AI | OpenAI-compatible API (OpenCode), model `deepseek-v4.1-flash`, server-only |
| Validation | Zod |
| Tests | Vitest database tests |
| Maps | MapLibre GL JS + OpenFreeMap, OSRM for distance/route |
| Client document tools | Tesseract.js (bill OCR), PDF.js (read PDFs), jsPDF + AutoTable (invoice/statement PDFs) |
| Hosting | Vercel (planned/used for the live link) |

**Important:** several things in `docs/tech-stack.md` are still *planned*, not installed. `package.json` contains only Next, React, Supabase, Zod, server-only, TypeScript, ESLint and Vitest. There is **no Tailwind, no shadcn/ui, no next-intl, no @react-pdf/renderer, no Serwist/PWA service worker, no Playwright and no Sentry** yet. The screens use `brand.css` / `app.css` and the custom `i18n.js`, not the planned packages.

---

## 2. The stack, and why each piece was chosen

### 2.1 Built and in use

| Layer | Technology | What it does | Why this choice |
|---|---|---|---|
| Framework | **Next.js 16 (App Router) + React 19 + TypeScript** | Serves the HTML screens and the API in one project | Server-rendered shop pages load fast on mobile data and produce WhatsApp/Facebook link previews; one codebase for pages and backend |
| Screens | **Plain HTML + CSS + vanilla JS in `public/`** | The approved designs, served as-is | Fastest way to iterate on design without a build step; each screen can later become a React page without changing the brand |
| Styling | **`brand.css` + `app.css`** (custom properties, grid, flexbox, media queries) | Brand tokens, phone/tablet/laptop layouts, shared top/bottom bars | One source of truth for lime/black/cream, type scale and navigation; no framework lock-in |
| Translations | **`public/i18n.js`** | EN / FR / Kreol Morisien, including placeholders and chat text | Bazar must work in the three languages people actually use; a single `T(en, fr, mfe)` table is easy to audit |
| Server logic | **Next.js Route Handlers** | Auth, shops, categories, AI listing, public shop pages | Frontend and backend in one deploy; no separate server to run |
| Database | **Supabase Postgres + PostGIS** | Profiles, categories, shops, geolocation (`geography(point)`), H3 index column | Managed Postgres with an index on shop location so "shops near you" is a real query, not a mock |
| Auth | **Supabase Auth** — email 6-digit code, password, Google OAuth | Sign-up/sign-in for buyers and merchants | No password required for the main flow; Google reduces friction; the same backend serves a future native app |
| Security | **Row Level Security on every table** | Merchants only read/write their own shop; public shop pages are read-only | Security lives in the database, not only in UI code |
| Files | **Supabase Storage** (`shop-media` bucket) | Shop logos, covers and product photos | Same platform, signed uploads, predictable access rules |
| Email | **Resend** (REST, no SDK) | 6-digit verification/sign-in codes, later order emails | Simple API, good deliverability, generous free tier; keys stay server-side |
| AI | **OpenCode API**, OpenAI-compatible, `deepseek-v4.1-flash` | Listing text from a photo/OCR text; reply drafts later | Cheapest capable vision model; provider can be swapped through `AI_BASE_URL` / `AI_MODEL` without code changes; key never reaches the browser |
| Validation | **Zod** | Every API input and AI JSON output | Same rules on client and server; malformed AI output fails safely |
| Maps | **MapLibre GL JS + OpenFreeMap + OSRM** | Vector map, shop pins, driving distance and route line | No Google Maps bill and no API key; OpenFreeMap is free and commercially usable; MapLibre is the open renderer |
| Bill/invoice tools | **Tesseract.js, PDF.js, jsPDF + AutoTable** | Read bills on-device, read PDFs, generate branded invoice/statement PDFs | No upload of sensitive bills, no server cost, works offline once loaded |
| Tests | **Vitest** (database config) | Proves RLS and data rules | Catches security regressions before a demo |
| Hosting | **Vercel** | Builds and serves Next.js, CDN, preview deploys | Zero-config Next.js hosting and a live link for judges |

### 2.2 Designed but not wired up yet

These appear in the UI (or in the plan) but are **not connected**:

- Cash-on-delivery orders and escrow flows
- Real payment collection (Juice / MyT Money / cards)
- WhatsApp Business API (current links are click-to-chat only)
- Delivery partner / rider dispatch
- PWA install (manifest + service worker)
- Push notifications
- Real AI replies and smart search embeddings
- Admin verification screens
- Payments, payouts and KYC for escrow

### 2.3 Planned but not installed

| Planned | Status | Cost impact if added |
|---|---|---|
| Tailwind CSS + shadcn/ui | Not installed | $0 (open source) |
| next-intl | Not installed; custom `i18n.js` used | $0 |
| @react-pdf/renderer | Not installed; jsPDF used client-side | $0 (may reduce server CPU) |
| Serwist / PWA service worker | Not installed | $0 |
| Playwright end-to-end tests | Not installed | CI minutes only |
| Sentry error monitoring | Not installed | ~$26/mo at Team tier |
| Payment gateway (Juice/cards) | Not connected | 1.5–4.8% of GMV |
| SMS OTP fallback | Not connected | ~$0.19–0.27 per SMS via Twilio; much less via a local aggregator |

---

## 3. Published pricing for each service

### 3.1 Compute, database and email

| Service | Plan | Price | What is included | Overage / notes |
|---|---|---|---|---|
| **Vercel** | Hobby | $0 | 100 GB transfer, 1M edge requests, 1M function invocations, 4 CPU-hours, 5k image transformations | Personal/non-commercial only; site pauses at the cap |
| **Vercel** | Pro | **$20 / seat / month** | 1 TB Fast Data Transfer, 10M edge requests, 1M invocations, 40 CPU-hours, 50k image transformations, $20 usage credit | Transfer **$0.15/GB**; invocations **$0.60/M**; active CPU **$0.128/hr**; memory **$0.0106/GB-hr**; image transformations **$0.05/1k**; analytics **$3/100k events** after 50k |
| **Vercel** | Enterprise | from ~$3,000/mo | Negotiated | Only needed for SLA/SSO/compliance |
| **Supabase** | Free | $0 | 500 MB DB, 1 GB storage, 5 GB egress, 50k MAU, 2 projects | Pauses after 1 week idle; not for production |
| **Supabase** | Pro | **$25 / month** | 8 GB disk, 100 GB storage, 250 GB egress, 100k MAU, daily backups 7 days, $10 compute credit | MAU **$0.00325** each over 100k; disk **$0.125/GB**; egress **$0.09/GB** (cached $0.03); storage **$0.0213/GB**; PITR **$100/mo** |
| **Supabase** | Team | from **$599 / month** | Pro + SSO, SOC 2/ISO 27001, 14-day backups | Jump only if enterprise buyers require compliance |
| **Resend** | Free | $0 | 3,000 emails/mo, 100/day, 1 domain | No overage; sends stop at cap |
| **Resend** | Pro | **$20 / 50k** or **$35 / 100k** | No daily cap, 10 domains | **$0.90 per 1,000** extra |
| **Resend** | Scale | **$90–$1,150 / month** | 100k–2.5M emails | $0.90 → $0.46 per 1,000 |
| **Cloudflare** | Free / Pro | $0 / **$20 / month** | CDN, DNS, WAF, caching | Pro adds WAF rules and better analytics; useful in front of Vercel to cut bandwidth |

### 3.2 AI

| Service | Model | Price | Notes |
|---|---|---|---|
| **OpenCode Console / DeepSeek** | `deepseek-v4.1-flash` | **$0.15 / 1M input**, **$0.60 / 1M output** (off-peak); **$0.30 / $1.20** peak | Peak is 01:00–04:00 and 06:00–10:00 UTC on weekdays. Cache-hit input **$0.003–0.006 / 1M** |
| **OpenCode Console** | Embeddings (`text-embedding-3-small`) | **$0.02 / 1M input** | For smart search / pgvector later |
| **OpenCode Console** | Payment processing | 4.4–4.6% + $0.30 per credit top-up | Small; budget a few dollars |
| **OpenAI / Anthropic equivalents** | GPT/Claude frontier | $2–$30 input, $10–$180 output per 1M | Only if a task truly needs a frontier model; 10–100× the Flash cost |

### 3.3 Maps, SMS and domains

| Service | Price | Notes |
|---|---|---|
| **MapLibre GL JS** | Free, open source | BSD licence; no key |
| **OpenFreeMap** | Free (donation-supported) | No SLA; fine for launch, sponsor or self-host at scale |
| **Self-hosted tiles + OSRM** | ~**$40–$80 / month** VPS + bandwidth | Full control, no per-session fee; recommended at full scale |
| **MapTiler Cloud** | Free 5k sessions (non-commercial); **Flex $30/mo** for 25k sessions | **$2.50 per 1,000** extra sessions; commercial use needs Flex |
| **Mapbox** | 50k map loads free, then **$5 / 1k** | Directions API extra |
| **Google Maps** | 10k dynamic loads free, then ~**$7 / 1k** | Avoided deliberately — cost and data terms |
| **Twilio SMS (Mauritius)** | ~**$0.19–$0.27 per segment** | Segment = 160 GSM characters; emoji/non-GSM drops to 70; carrier fees may add |
| **Local Mauritius SMS aggregator** | roughly **Rs 1–2 per SMS** (estimate) | Cheaper than Twilio for local termination; confirm quotes |
| **.mu domain** | **$60–$104 / year** | .com/.app defensive domains ~$10–20/year each |
| **GitHub Team** | **$4 / user / month** | Free plan is enough for a small team |
| **Google Workspace** | **~$7 / user / month** | support@, privacy@, admin mailboxes |
| **Sentry Team** | **~$26 / month** | Error monitoring; free tier may suffice early |
| **Upstash Redis** | **~$10–$30 / month** | Rate limiting for AI and guest checkout |

### 3.4 Money movement (Mauritius)

| Provider | Fee | Notes |
|---|---|---|
| **MCB Juice via Peach Payments** | **1.50% + Rs 3.50** per transaction | Juice is the dominant wallet (420k+ users) |
| **MCB merchant agreement** | typically **0.5–1.5%** per transaction | Depends on negotiated merchant rate |
| **Flutterwave** | local cards **1.4–3.8%**, international **4.8%**, mobile money **~2–2.9%** | Covers Mauritius; one API for cards/wallets |
| **Stripe** | Not available to Mauritius-based merchants in 2026 | A US/UK entity would be required |
| **Escrow** | Provider fee + KYC/AML + payout cost | Must be modelled separately; not a fixed SaaS line |

---

## 4. Scale assumptions (start small, then grow)

The first real test is **10 shops and 100 orders a month**. Everything below is the ladder from there to a national launch.

| Driver | **Basic — first 10 shops** | Pilot — 100 shops | Growth — 1,000 shops | Full scale — 5,000 shops |
|---|---:|---:|---:|---:|
| Active shops | **10** | 100 | 1,000 | 5,000 |
| Registered accounts | 100 | 2,000 | 30,000 | 300,000 |
| Monthly active users (MAU) | 300 | 3,000 | 40,000 | **200,000** |
| Orders / month | **100** | 1,500 | 25,000 | **150,000** |
| Average order value | Rs 1,200 | Rs 1,200 | Rs 1,200 | Rs 1,200 |
| GMV / month | Rs 120k | Rs 1.8M | Rs 30M | **Rs 180M** (~$3.9M) |
| Page views / month | 3,000 | 150k | 1.5M | **8M** |
| Product photos stored | 200 | 5,000 | 60,000 | 300,000 (~300 GB) |
| AI calls / month | 100 | 2,000 | 30,000 | 250,000 |
| Emails / month | 200 | 5,000 | 60,000 | 400,000 |
| Map sessions / month | 100 | 2,000 | 30,000 | 200,000 |
| SMS OTP / month (optional) | 0 | 0 | 5,000 | 20,000 |

At **10 shops**, almost every service is still inside its free allowance. The only unavoidable paid pieces are the domain, one Vercel Pro seat and Supabase Pro.

Why 5,000 shops at the top end: Mauritius has roughly 100,000 SMEs; the addressable subset (retail, food, beauty, services, resale) is roughly 25,000. Five thousand is about **20% of the addressable market** — a strong national position, not an unrealistic one.

Traffic assumption at full scale: 8M page views at ~500 KB effective transfer (compressed HTML + cached, optimized images) ≈ **4 TB/month**.

---

## 5. Cost at each stage

### 5.1 Basic: 10 shops, 100 orders/month

This is the "does it work with real merchants?" stage. Keep it on the cheapest tier that is still honest for a live business.

| Line | Choice | USD / month | Rs / month | Why |
|---|---|---:|---:|---|
| **Vercel Pro** | 1 seat | 20 | 924 | Commercial use is not allowed on Hobby |
| **Supabase Pro** | 1 project (Micro) | 25 | 1,155 | No 7-day pause, daily backups, 100k MAU headroom |
| **Resend** | Free | 0 | 0 | 200 emails is under 3,000/month and 100/day |
| **AI — DeepSeek V4.1 Flash** | pay-as-you-go | 1 | 46 | 100 listings cost ~$0.07; $1 covers the month |
| **Maps** | OpenFreeMap + public OSRM | 0 | 0 | Light use; no key and no bill |
| **Domain** | `bazar.mu` | 5 | 231 | $60/year |
| **SMS OTP** | none — email code only | 0 | 0 | Avoids ~$0.19 per SMS |
| **Monitoring** | free tiers | 0 | 0 | Sentry free + an uptime check |
| **Total** | | **≈ $51** | **≈ Rs 2,356** | |
| **+ 15% buffer** | | **≈ $59** | **≈ Rs 2,726** | |

**Cash needed to start:** domain $60 + first Vercel $20 + first Supabase $25 + $5 AI credit ≈ **$110 (Rs 5,100)**. After that, about **$51/month**.

If the 100 orders are a one-time trial rather than monthly, the first month still costs ~$51–110, so the per-order cost looks like $0.51–1.10 only because 100 is a small batch. At 100 orders/month for a year, 1,200 orders cost ~$612 — **$0.51 per order**.

**Zero-budget option:** Vercel Hobby + Supabase Free + Resend Free = $0/month, but Vercel Hobby forbids commercial use, Supabase pauses an idle project after 7 days, and there are no backups. Fine for a demo; not fine for 10 real shops taking real orders.

The $45 of Vercel + Supabase is the fixed floor. Email, AI and maps are effectively free at this volume, so **the cost barely moves between 10 and 100 shops**.

### 5.2 Pilot: 100 shops, 1,500 orders/month

| Line | USD / month | Note |
|---|---:|---|
| Vercel Pro | 25 | 1 seat + small usage |
| Supabase Pro | 25 | Still under 100k MAU |
| Resend Pro | 20 | 5,000 emails exceeds the free 3,000 |
| AI | 3 | 2,000 calls |
| Maps | 0 | Still free |
| Domain | 5 | |
| Monitoring / SMS | 0 | Email OTP only |
| **Total** | **≈ $78** | **≈ Rs 3,600** |
| **+ 15% buffer** | **≈ $90** | **≈ Rs 4,160** |

Annual: **≈ $936–1,080**. Still no bandwidth, storage or MAU overage.

### 5.3 Growth: 1,000 shops, 25,000 orders/month

| Line | USD / month |
|---|---:|
| Vercel | 80 |
| Supabase | 150 |
| Resend | 35 |
| AI | 20 |
| Maps | 40 |
| SMS | 250 |
| Domain / Cloudflare | 10 |
| Monitoring / backup | 30 |
| Workspace / GitHub / Redis / support | 90 |
| **Total** | **≈ $705** |
| **+ 15% buffer** | **≈ $810** |

Annual: **≈ $8,500–9,700**. This is the first stage where bandwidth, MAU, SMS and map sessions become real lines.

### 5.4 Full scale: 5,000 shops, 150,000 orders/month

Base infrastructure, line by line:

| Line | Calculation | USD / month | Rs / month |
|---|---|---:|---:|
| **Vercel Pro** — 3 seats | 3 × $20 | 60 | 2,772 |
| Vercel — data transfer | 4 TB − 1 TB = 3 TB × $150/TB | 450 | 20,790 |
| Vercel — functions | 15M − 1M = 14M × $0.60/M | 8 | 370 |
| Vercel — active CPU | ~400 CPU-hours × $0.128 | 51 | 2,356 |
| Vercel — provisioned memory | ~2,000 GB-hr × $0.0106 | 21 | 970 |
| Vercel — image transformations | 200k × $0.05/1k | 10 | 462 |
| Vercel — analytics | 450k events over × $3/100k | 14 | 647 |
| **Supabase Pro** | base | 25 | 1,155 |
| Supabase — compute (Large) | $110 − $10 credit | 100 | 4,620 |
| Supabase — MAU overage | 100k over × $0.00325 | 325 | 15,015 |
| Supabase — disk | 80 GB, 72 over × $0.125 | 9 | 416 |
| Supabase — egress | 600 GB, 350 over × $0.09 | 32 | 1,478 |
| Supabase — file storage | 300 GB, 200 over × $0.0213 | 4 | 185 |
| Supabase — PITR (7 days) | optional but recommended | 100 | 4,620 |
| **Resend Scale** | 500k emails | 350 | 16,170 |
| **AI — DeepSeek V4.1 Flash** | ~310M in + 58M out + 30% peak buffer | 120 | 5,544 |
| **Maps** — self-hosted tiles + OSRM | VPS + bandwidth | 120 | 5,544 |
| **SMS OTP** | 5,000 × ~$0.10 blended local rate | 500 | 23,100 |
| **Domain + DNS** | bazar.mu + .com + Cloudflare Pro | 28 | 1,294 |
| **Monitoring** | Sentry Team + uptime | 50 | 2,310 |
| **Off-site backups** | R2/database dumps | 10 | 462 |
| **Workspace** | 5 mailboxes × $7 | 35 | 1,617 |
| **GitHub Team** | 5 seats × $4 | 20 | 924 |
| **Redis / rate limiting** | Upstash | 20 | 924 |
| **Support inbox/chat** | Crisp/Intercom class | 75 | 3,465 |
| **Base total** | | **≈ $2,537** | **≈ Rs 117,200** |
| **+ 15% buffer** | price/usage variance | **≈ $2,918** | **≈ Rs 134,800** |

**Annual base:** ≈ **$35,000 / Rs 1.62M** (with buffer).

### 5.5 What each full-scale line really means

- **Vercel is the biggest single line, and almost all of it is bandwidth.** If you put Cloudflare's free plan in front and cache images aggressively, 4 TB can fall to ~2 TB and save ~$300/month. A Flat Rate CDN tier on Vercel is the other predictable option.
- **Supabase MAU overage is the second-biggest line.** At 200k MAU it is $325/month. Email/password and Google sign-in are the cheap paths; SMS OTP would add both Twilio cost and Supabase phone-auth complexity.
- **AI is not the expensive part.** At Flash prices, 250k AI calls cost about $120/month. The expensive mistakes are using a frontier model for routine listing text, or letting prompts grow without caching.
- **SMS is the silent budget killer.** 20k SMS at Twilio's Mauritius rate is ~$3,800/month. Email OTP at 400k emails is $350. Default to email + Google, and use SMS only as a fallback.
- **Maps can be free or $500/month.** OpenFreeMap is free but has no SLA. Self-hosting tiles + OSRM on one VPS is the best full-scale compromise; MapTiler would be ~$470/month at 200k sessions.

### 5.6 The ladder at a glance

| Line | Basic (10 shops) | Pilot (100 shops) | Growth (1,000 shops) | Full scale (5,000 shops) |
|---|---:|---:|---:|---:|
| Vercel | $20 | $25 | $80 | $614 |
| Supabase | $25 | $25 | $150 | $595 |
| Resend | $0 | $20 | $35 | $350 |
| AI | $1 | $3 | $20 | $120 |
| Maps | $0 | $0 | $40 | $120 |
| SMS | $0 | $0 | $250 | $500 |
| Domain / Cloudflare | $5 | $5 | $10 | $28 |
| Monitoring / backup | $0 | $0 | $30 | $60 |
| Workspace / GitHub / Redis / support | $0 | $0 | $90 | $150 |
| **Monthly total** | **≈ $51** | **≈ $78** | **≈ $705** | **≈ $2,537** |
| **Annual total** | **≈ $612** | **≈ $936** | **≈ $8,500** | **≈ $30,500** |

The jump from 10 to 100 shops is only about **$27/month**, because both fit inside the same paid plans. The bill starts moving at 1,000 shops, when email, SMS, map sessions and bandwidth stop being free.

---

## 6. Unit economics: 10 shops vs full scale

| Metric | Basic (10 shops, 100 orders) | Full scale (5,000 shops, 150k orders) |
|---|---:|---:|
| Infra cost per active shop / month | **$5.10** (Rs 236) | **$0.51** (Rs 24) |
| Infra cost per order | **$0.51** (Rs 24) | **$0.017** (Rs 0.78) |
| Infra as % of GMV | **1.96%** | **0.065%** |
| Cost per AI listing | ~$0.0007 (Rs 0.03) | ~$0.0007 (Rs 0.03) |
| Cost per AI reply | ~$0.0003 (Rs 0.02) | ~$0.0003 (Rs 0.02) |
| Cost per email | $0 (free tier) | ~$0.0009 (Rs 0.04) |
| Cost per SMS | $0 (not used) | ~$0.19 (Rs 8.8) |

At **10 shops the fixed $45 platform fee dominates**, so each shop appears to cost $5.10/month. That is still easy to cover: **Rs 299 per shop × 10 = Rs 2,990/month**, which pays the ~Rs 2,356 infra bill. A 2% commission on Rs 120k GMV (Rs 2,400) almost covers it too.

At **5,000 shops**, the same Rs 299 subscription yields Rs 1.5M/month — about **11×** the buffered infra cost — and a 2% commission on Rs 180M GMV yields Rs 3.6M/month. Infrastructure is not the constraint at either end; acquisition, support and payment fees are.

---

## 7. Payment and escrow costs (separate from infra)

These scale with GMV, not with servers, and should never be put in the same line as hosting.

| Item | Rate | At Rs 180M GMV / month |
|---|---:|---:|
| MCB Juice (Peach) | 1.50% + Rs 3.50 | ~Rs 2.70M + per-order fees (~$58k) |
| Local cards (Flutterwave) | 1.4–3.8% | Rs 2.5M–6.8M |
| International cards | 4.8% | Rs 8.6M |
| Escrow payout / KYC | provider + per-verification | must be quoted |

Cash-on-delivery avoids gateway fees but carries reconciliation, fraud and cash-handling cost. If Bazar absorbs escrow fees instead of passing them to merchants, this line can exceed every infrastructure line combined.

---

## 8. One-time build and launch budget

These are people and setup costs, not SaaS. They assume a small Mauritius-based team and a 6-month build to a production launch.

| Item | Assumption | Rs | USD |
|---|---|---:|---:|
| 2 full-stack developers | 6 months × Rs 75k/month | 900,000 | 19,480 |
| Product/design lead | 6 months × Rs 80k/month | 480,000 | 10,390 |
| Designer | 3 months × Rs 60k/month | 180,000 | 3,900 |
| QA / tester | 3 months × Rs 50k/month | 150,000 | 3,250 |
| Brand, logo, photo assets | one-off | 100,000 | 2,165 |
| Legal: company, T&Cs, privacy, DPA | one-off | 150,000 | 3,250 |
| Security review / penetration test | one-off before launch | 150,000 | 3,250 |
| Launch marketing | schools, markets, WhatsApp/Facebook | 500,000 | 10,820 |
| Contingency | 15% | 375,000 | 8,120 |
| **Total one-time** | | **≈ Rs 2.99M** | **≈ $64,600** |

Add founder time, accounting and any office costs separately.

### Three-year total cost of ownership

| Year | Infra | One-time / other | Total |
|---|---:|---:|---:|
| Year 1 (growth) | ~$8,500 | ~$64,600 build + launch | ~$73,100 |
| Year 2 (ramp) | ~$19,000 | support/marketing | ~$19,000+ |
| Year 3 (full scale) | ~$35,000 | support/marketing/audit | ~$35,000+ |
| **3-year infra + build** | **~$62,500** | **~$64,600** | **~$127,100** (≈ Rs 5.9M) |

Payment processing is excluded; it is a percentage of GMV and is normally passed to the merchant.

---

## 9. Cost controls and risks

1. **Bandwidth is the #1 bill risk.** Compress images, serve AVIF/WebP, cache at Cloudflare, and avoid `next/image` generating many widths for the same photo. Re-check Vercel transfer every week during growth.
2. **MAU is the #2 risk.** Supabase charges $0.00325 per MAU over 100k. Keep guest checkout possible; do not force account creation for a one-off order.
3. **Never default to SMS OTP.** Email + Google first. SMS is ~200× the cost per message and adds carrier/segment complexity.
4. **Pin the AI model per feature.** Use `deepseek-v4.1-flash` for listing/reply drafts; reserve frontier models for admin-only analysis. Enable prompt caching and cap output tokens.
5. **Cache AI results.** The same product photo or reply intent should hit a cache; repeated prompts are pure cost.
6. **Self-host maps before 100k sessions/month.** OpenFreeMap is fine for the pilot; a single VPS with tiles + OSRM is cheaper and more predictable than per-session pricing.
7. **Turn on Supabase PITR before real merchants join.** $100/month is cheap compared with losing orders.
8. **Set Vercel and Supabase spend caps.** Overages are automatic; an unnoticed traffic spike or image loop can produce a four-figure bill.
9. **Keep the payment gateway out of infra accounting.** Report it as a percentage of GMV, and decide contractually whether the merchant or Bazar pays it.
10. **Re-check every price quarterly.** Vendors changed pricing repeatedly in 2025–2026 (Vercel's CDN model, Supabase MAU, Resend tiers). The numbers here are a November 2026 snapshot.

---

## 10. Sources

Checked 28–29 November 2026.

- Vercel pricing — https://vercel.com/pricing · image optimization — https://vercel.com/docs/image-optimization/limits-and-pricing
- Supabase pricing — https://supabase.com/pricing
- Resend pricing — https://resend.com/pricing
- DeepSeek API pricing — https://api-docs.deepseek.com/quick_start/pricing
- OpenCode Console models — https://opencode.ai/docs/console/models
- MapLibre — https://maplibre.org · OpenFreeMap — https://openfreemap.org
- MapTiler pricing — https://www.maptiler.com/cloud/pricing · Mapbox pricing — https://www.mapbox.com/pricing
- Twilio SMS pricing — https://www.twilio.com/en-us/sms/pricing (Mauritius rate via country trackers, Oct 2026)
- .mu domain pricing — 101domain, Dynadot, Netim (Nov 2026)
- MCB Juice via Peach Payments — merchant feature sheet (1.50% + Rs 3.50)
- Flutterwave pricing — https://flutterwave.com/pricing
- Stripe global availability — https://stripe.com/global (Mauritius not a merchant country)
- USD/MUR — SBM indicative rates, 26 Nov 2026 (1 USD ≈ Rs 46.2)
- Internal: `docs/spec.md`, `docs/STATUS.md`, `docs/tech-stack.md`, `package.json`, `public/`, `src/app/api/`, `supabase/migrations/`
