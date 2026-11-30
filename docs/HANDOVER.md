# Bazar handover

_Last updated: 30 Nov 2026, with the calm UI / bottom AI sheet / filters work_

Read this first in a new session. History and detail are in [STATUS.md](STATUS.md);
the product spec is [spec.md](spec.md).

## Project

- Bazar: a marketplace for Mauritian small businesses (mobile-first PWA).
- Live: https://npcc-sme-marketplace.vercel.app
- Repo: `sumailasherif/npcc-sme-marketplace`, branch `main`. **A push to `main`
  deploys to the live site** (Vercel).
- Screens are plain HTML in `public/`. APIs and the shop page `/s/[slug]` are
  Next.js in `src/`. Backend is Supabase.
- Run: `npm run dev` (http://localhost:3000). Check: `npm run build`.
- This Next.js version differs from older ones: see `AGENTS.md`.

## Where things stand

`a8baec0` is pushed and Vercel reports the deployment as successful. The build
passed. **Not tried in a browser:** the live site, cart, checkout, merchant
orders, the shop owner view signed in, and AI Insights.

Latest work:

- **30 Nov, real shared data (waiting on the user):** `supabase/setup-catalog.sql`
  (new: products/stock, bookings, reviews, Quick-Sell, unclaimed shops) and
  `setup-orders.sql` must be run in the Supabase SQL Editor; they were **not yet
  run** at last check. Then `node --env-file=.env scripts/seed-smes.mjs` loads
  30 real SMEs (unclaimed, no ratings, example items, library photos). Next:
  point Home, map, shop pages and dashboard at the database, replace the
  big-brand showcase, fix order security, remove delivery/escrow from Resell
  (cash on meetup).

- **30 Nov, calm UI:** Business AI and customer AI are a dark bottom pop-up
  sheet (`bazar-assist.css`), opened from an "Ask … AI" pill at the bottom
  right. Secondary actions sit behind a round ☰ button bottom left
  (`bazar-fab-menu.js`); no delivery tab or tips float on the page. A
  one-time "Welcome, name" screen shows after sign-up, and home + dashboard
  show a small "Good morning, name/shop" line (`bazar-welcome.js`). Home
  search, category and quick filters now filter shops, services and products
  together. The cart lists Grabbit Express first. Resell search covers every
  field and sorts by price, nearest town and category. Tested in desktop
  Chrome and in a 390px frame; the dashboard was tested in demo mode (it needs
  sign-in). Not tried on a real phone. The bottom nav (Home / Map / Resell /
  Orders) stays on every app page; on 768–1199px the ☰ and AI buttons sit
  above the floating nav pill so they never cover it.

- Home (`public/home.html`): side delivery tab `.deliv-side-tab` is `hidden`
  (its JS still updates it safely); "Delivery & Cart" tab and "Delivery
  options" link renamed to Cart. **Breakpoints rule:** small < 480px (phones,
  one field per row), medium 480–1023px (tablets, 2 columns), large 1024px+
  (3 columns). Top bar keeps the EN label at all sizes; tested 320–1440px with
  no overflow or overlap. Use these same breakpoints on other screens.
- Resell page (`public/resell.html`): the scooter is gone from the top
  banner (now `resell-real-iphone-1.jpg`) and from the featured card (now the
  MacBook listing, `ads[3]`, Rs 58,000). Not checked in a browser.
- AI replies always use the app language. Facebook and WhatsApp captions come
  from `/api/ai/caption`, guided by
  `src/lib/ai/skills/social-captions/SKILL.md` (edit it to change the style).
  Tested locally in Kreol and French; buttons not tried in a browser.
- AI agent with live data (`/api/ai/agent`), AI on the landing, home, dashboard
  and insights pages, and a wider resell listing form. Build passes, not tried
  in a browser. AI routes now allow 20 calls a minute and 200 an hour per
  visitor, counted per server instance, so also cap spending with the provider.
  Vercel needs the new `AI_BASE_URL` (see `.env.example`).
- Email codes: Bazar now accepts 6 to 8 digits (Supabase was sending 8). Not
  tried end to end. Resend needs a verified domain to reach other people.
- Landing page phone layout and touch swipe fixes; build passes, not tried on a
  phone.
- Landing page (`business.html`) reworked again; build passes, not reviewed in a
  browser.
- Shop page shows the signed-in owner business tools; "See as customer" shows the
  buyer view.
- A signed-in shop's dashboard starts from its own records, not sample data.
- Cart fixes; checkout posts to `/api/orders`; the dashboard reads merchant orders.

## Open problems

1. **Order security (fix first):** see the warning under "Orders and app tabs" in
   `STATUS.md`. The order code is already deployed.
2. **Landing page claims:** "55+ verified shops", "4.9 Rated" and real business
   names (home hero and welcome screen no longer say "55+"). The rule is that real brands appear only as unclaimed listings.
3. Invoices, scanned bills and dashboard products are saved on one device only.
4. Products added in the dashboard don't appear on the public shop page.
5. The Open/Closed switch doesn't change the shop page.
6. `supabase/setup-orders.sql` is not confirmed as run; without the tables, orders
   go to a private storage bucket.
7. French and Kreol need a native-speaker check.

## Suggested next tasks (one session each)

1. Fix order security.
2. Correct the landing page claims.
3. Save products to the database and show them on the shop page (plan first).
4. Test sign-up, shop creation, ordering and the dashboard end to end.

## Rules to follow

- Plan first, get an OK, then build.
- The database is shared with another app: **don't run `supabase/migrations/`**
  on it.
- Never send users to Google Maps or other outside apps.
- Translate every screen (EN / FR / Kreol).
- Never commit secrets. An exposed Supabase secret key was replaced; confirm the
  old one is deleted and Vercel is updated.
- Commit and push to `main` after each finished task. It deploys live, so build
  and check for secrets first.
- More than one session may edit this repo: run `git status` before editing or
  committing.

## Keeping this file current

Update it at the end of every task and with every commit: date, commit, where
things stand, open problems and next tasks. Replace old text; history belongs in
`STATUS.md`.
