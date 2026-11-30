# Bazar — status

_Last updated: 29 Nov 2026_

**Starting a new session? Read [HANDOVER.md](HANDOVER.md) first.**

## Where we are

**30 Nov, real data groundwork:** wrote the database file for products, stock,
bookings, reviews and Quick-Sell, and a script that loads 30 real small
businesses (17 found on the web, 13 from the government SME directory plus its
listings). Not loaded yet: the SQL still needs to be run in Supabase.

**30 Nov, calm UI and AI sheet:** the Business AI and customer AI open as a
dark bottom sheet like the reference picture. A round ☰ button holds cart,
orders, saved items and dashboard shortcuts, so nothing else floats on the
page. New users see "Welcome, name" once after signing up, and home and
dashboard greet them by time of day. Home filters now work across shops,
services and products; the cart offers Grabbit first; resell has full search
and sorting by price, location and category. Build passes; tested in a desktop
browser and a 390px frame, not on a real phone.

**30 Nov, standard screen sizes:** home now uses small (<480px), medium
(480–1023px) and large (1024px+) layouts. The EN label next to the flag is
back. Tested from 320px to 1440px wide in a desktop browser: nothing overlaps
or scrolls sideways.

**30 Nov, home page on phones:** the floating "Delivery · On" tab is hidden;
delivery is chosen in the cart at checkout. The search card is smaller on
phones (location and category share a row, GPS button is icon only) and the
top bar no longer runs off narrow screens. Checked at 358px and 390px wide in
a desktop browser, not on a real phone.

**30 Nov, resell photos:** the resell top banner now shows the iPhone 13 Pro
photo, and the small featured card shows the MacBook Pro listing (Rs 58,000)
instead of the scooter. Not checked in a browser.

**30 Nov, AI language and captions:** the AI now follows the chosen language,
and has its own skill for Facebook and WhatsApp posts. Tested locally. French
and Kreol wording still needs a native speaker.

**30 Nov, AI agent and resell form:** added a streaming AI agent that reads
live shop, booking and order data, and let the resell form list any kind of
item. Build passes; not tried in a browser.
AI routes are now rate limited (`src/lib/rate-limit.ts`).

**30 Nov, email sign-in codes:** Supabase sends 8-digit codes but Bazar only
accepted 6. It now accepts 6 to 8. Not tried end to end.

**29 Nov, landing page on phones:** fixed sideways overflow, added finger swipe
on the top carousel, and stopped taps from pausing the animations. Build passes;
not tried on a phone.
Screens are designed as **plain HTML prototypes** (one per screen), in your
brand. On 28 Nov we started reconnecting the **old Supabase backend** (saved on
the git branch `backup/old-build-2026-11-27`) to these screens.

Full list of technologies and why: [tech-stack.md](tech-stack.md).

### Brand
- Colours: lime `#D4F53C`, black `#0E0E0C`, cream `#F4F0E6`, card `#FBF8F1`,
  readable green `#496100`. No pure white.
- Font: Inter Display for headlines (Inter with optical sizing), Inter for body.
- Bazar is a mobile-first **PWA** (installed from the browser, no app stores).
- Screen sizes (in `brand.css`): phone 0–767px (design 390), tablet 768–1279px
  (820), laptop 1280px+ (1440).

### Screens (prototypes)
| Screen | File | Notes |
|---|---|---|
| Landing / For business | `business.html` | Rotating "what Bazar does" line |
| Sign in / Sign up | `auth.html` | To be connected to real email-code sign-in |
| Buyer Home | `index.html` | Location picker with free mini map |
| Map | `map.html` | MapLibre + OpenFreeMap, distance + route (OSRM) |
| Resell + escrow | `resell.html` | Camera/upload photos, smart description, in-app chat |
| Business dashboard | `dashboard.html` | Bill scan (camera/photo/PDF), invoices, PDF statement — sample data |
| Preview tool | `preview.html` | Phone / tablet / laptop side by side |

Shared: `brand.css`, `app.css`, `i18n.js` (EN / FR / Kreol), `doc-tools.js`
(camera, reading bills, PDFs), `edit-text.js` (draft tool only).

### Rules from Sherif
- Never send users out to Google Maps or other apps; keep everything in Bazar.
- Translate every screen (EN / FR / Kreol).

### Known gaps
- Real businesses and their photos shown as if they're on Bazar — replace or
  mark "Not on Bazar yet".
- Kreol / French need a native-speaker check.

### Frontend polish (29 Nov)
- Docked the light/dark theme toggle inside every header bar (removing overlaps on Map and Dashboard) and gated the draft `Edit text` tool behind `?edit=1`.
- Restyled `auth.html` with `brand.css` (removed the Tailwind Play CDN and user-facing "Resend" vendor text).
- Added `/s/[slug]` public shop storefront pages (`src/app/s/[slug]/page.tsx`) for both real Supabase shops and the 43 showcase shops, with OpenGraph previews, WhatsApp order links, and cart sync.
- Connected all 43 showcase shops onto `map.html` (`shops-data.js`), switched dark-mode maps to OpenFreeMap's native dark vector style, wired `/api/me` auth state and `localStorage` cart/saved items across screens, and added EN/FR/Kreol translations to `dashboard.html` and Home.

### Backend (reconnected 28 Nov)
- Screens moved from `site/` to `public/`; Next.js serves them at
  http://localhost:3000 (`npm run dev`). Short addresses: `/`, `/map`, `/resell`,
  `/dashboard`, `/auth`, `/onboarding`.
- Restored from `backup/old-build-2026-11-27`: Supabase helpers, sign-in,
  shop rules, `supabase/` migrations (profiles, categories, shops, storage), DB tests.
- Web APIs (`src/app/api/`): `auth/send-code`, `auth/verify-code`, `auth/sign-out`,
  `me`, `categories`, `shops` (create), `shops/[slug]`, `shops/slug-check`, `shops/logo`.
- Connected: `auth.html` (email + 6-digit code, no password), `dashboard.html`
  (protected, real shop name), new `onboarding.html` (create shop in 3 steps).
- **Needs:** Supabase URL + publishable key + secret key in `.env` (template
  in `.env.example`). Until then screens run in demo mode.

### Sign-in methods (28–29 Nov)
- **Password:** `POST /api/auth/password` (sign in / sign up), `POST /api/auth/update-password`.
- **Email code:** `send-code` (sends via Resend when `RESEND_API_KEY` is set, else Supabase email), `verify-code`.
- **Forgot?** sends a reset code, then the screen asks for a new password.
- **Google:** `GET|POST /api/auth/google` starts it, `GET /api/auth/callback` finishes it.
  Needs Google turned on in Supabase (see below).

### Landing and Google button (29 Nov)
- The site root `/` opens the landing page `business.html` first (rewrite in `next.config.ts`).
- The buyer Home file is `public/home.html` (not `index.html`): Vercel serves a root `index.html` before rewrites, so `/` showed Home on the live site. `/index` and `/index.html` still work through rewrites.
- Flow: `/` (landing) → `/auth` (sign in / sign up; Back and logo go to the landing) → customer `/index` (Home) or business `/onboarding` → `/dashboard`. Server redirects in `src/app/api/auth/*` match this.
- The "Continue with Google" button uses the lime brand style; Google's own "G" stays in full colour.
- Still to do: the Google Cloud consent screen shows the raw Supabase host. Set the app name, logo, home, privacy and terms (Bazar domain) under OAuth consent screen → Branding, then submit for verification. Custom Supabase domain is optional (paid).

### Account, themes and installable app (29 Nov)
- **Account page** `account.html` (`/account`): profile picture (cropped to a square, 320px), name, phone, email; preferences; password, shop link, sign out. Reached from the account menu: the name at the top of the menu and "Account & Settings". No tab of its own in the bottom bar.
- **Menu header** shows only the customer's name: profile name → Google/sign-in name → part of the email before "@".
- **APIs:** `POST /api/me/profile` (name, phone, language, remove photo) and `POST /api/me/avatar` (photo into the `shop-media` bucket, `<user id>/avatar-*.jpg`). `/api/me` now also returns `user.name` from the sign-in provider.
- **Four themes** (all brand colours): Cream (light), Night (dark), Lime (light, lime-tinted), High contrast (dark, near-black, lime outlines). Stored in `bazar-theme` + `bazar-palette`; tokens in `brand.css`. The sun/moon button switches back to plain Cream/Night.
- **Reduce motion** preference (`bazar-motion`) calms animations on every screen. The Resell banner's Pause button was removed; the banner stops auto-playing when motion is reduced.
- **Installable app (PWA):** `manifest.webmanifest`, `sw.js` (pages network-first, assets cached, `/api` never cached), icons in `public/icons/`. A branded "Install the Bazar app" banner appears on Android/desktop Chrome and Edge (iPhone: "Share → Add to Home Screen" tip); "Not now" hides it for 14 days. On localhost the service worker only runs with `?pwa=1`.
- Not checked yet in a real browser: the Account page layout, the install banner, and photo upload while signed in.

### Account system (29–30 Nov)
- ✅ **Account page complete:** profile picture (crop to 320px), name, phone, email, preferences, password, sign out
- ✅ **APIs ready:** `/api/me/avatar` (upload photo), `/api/me/profile` (save name, phone, language)
- ✅ **Database for Account:** checked on 29 Nov; `profiles` columns and the `shop-media` bucket exist (saving and photo upload not yet tested signed in).
- ✅ **Shop tables:** `supabase/setup-shops.sql` was run on 29 Nov; the app now returns 18 categories. Creating a shop is not yet tested end to end. This database is shared with another app, so don't run `supabase/migrations/` on it.
- Rodrigues removed from the district lists.
- Supabase secret key was replaced after exposure; delete the old key in Supabase and update Vercel.

### Orders and app tabs (29 Nov)
- Added order APIs (`POST|GET /api/orders`, `PATCH /api/orders/[id]`), receipt email, and `supabase/setup-orders.sql` (not confirmed as run; without the tables, orders are saved in a private storage bucket).
- Added view tabs on Home and Dashboard, and a restyled top bar and bottom dock.
- Type check and build pass; nothing here is tested in a browser or against the database.
- Checkout in `home.html` sends to `/api/orders` and the dashboard reads merchant orders (not tried in a browser).
- ⚠️ Fix before real orders: a new shop could take a showcase shop's link and read its buyers' details; prices of items outside the showcase list are taken from the browser.

### Shop screens (29 Nov)
- Updated Home, Resell, Dashboard, storefront actions and showcase shop data; added a repairs category photo (not reviewed in a browser).

### Owner view and real dashboard (29 Nov)
- `/s/[slug]`: the signed-in owner sees business navigation, "Go to dashboard" and "See as customer" (`?view=customer`), with no buyer buttons. Not yet checked signed in.
- `dashboard.html`: a signed-in shop starts from its own empty records, not sample data (checked headless with a stand-in shop). Invoices, bills and products are saved per shop **on that device only**.
- Still not connected for real shops: products on the public page, the Open/Closed switch. Online orders were wired afterwards (see above, not tested). `insights.html` now reads the signed-in shop's records (not checked in a browser).

### Sign-in language menu (29 Nov)
- Fixed: the language menu on `/auth` opened underneath the page (text showed through it and taps missed). The header now stacks above the page.
- Slides now size to their tallest text, with more space between label, title, description and dots.
- Added French and Kreol for the two missing slide descriptions and the sign-in error messages (need a native-speaker check).

### Next
1. Fill `.env`: publishable key, secret key, Resend key. Then test each method for real.
2. Turn on Google in Supabase: Authentication → Providers → Google, with the Google OAuth client ID and secret; add `http://localhost:3000/api/auth/callback` under URL Configuration → Redirect URLs.
3. Verify a sending domain in Resend (until then, mail only reaches the account owner).
3. Tables + APIs for products, orders, resell listings, chat, invoices/expenses.
4. Design: shop page, product page, cart/checkout, order tracking.
