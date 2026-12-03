/* Bazar service worker — makes the site installable and keeps it usable on a weak connection.
 *
 * - Pages: network first (always fresh when online), last saved copy when offline.
 * - CSS, JS, images, fonts on our own site: shown from the saved copy straight away,
 *   then refreshed in the background ("stale-while-revalidate").
 * - Never saved: /api/* (sign-in, profile, orders) and anything from other websites.
 *
 * Changing VERSION throws away old saved copies on the next visit.
 */
const VERSION = "bizkonet-v9";
const PAGES = `${VERSION}-pages`;
const ASSETS = `${VERSION}-assets`;

const PRECACHE = [
  "/",
  "/brand.css",
  "/app.css",
  "/i18n.js",
  "/edit-text.js",
  "/manifest.webmanifest?v=7",
  "/icons/icon-192.png?v=7",
  "/icons/icon-512.png?v=7",
  "/icons/maskable-192.png?v=7",
  "/icons/maskable-512.png?v=7",
  "/icons/bizkonet-logo-dark.png?v=7",
  "/icons/bizkonet-logo-light.png?v=7",
];

const OFFLINE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>BizKonet — Offline</title>
<style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#111111;color:#FFFFFF;
font-family:Inter,system-ui,sans-serif;text-align:center;padding:24px}b{background:#D9F933;color:#111111;
padding:4px 10px;border-radius:8px;font-size:1.25rem}h1{font-size:1.5rem;margin:20px 0 8px}p{color:#cbc5b5;margin:0 0 20px}
button{background:#D9F933;color:#111111;border:0;border-radius:999px;padding:14px 24px;font:700 1rem Inter,system-ui,sans-serif}</style>
</head><body><main><b>BizKonet</b><h1>You're offline</h1><p>Check your connection, then try again.</p>
<button onclick="location.reload()">Try again</button></main></body></html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(ASSETS)
      .then((cache) => cache.addAll(PRECACHE))
      .catch(() => {}) // a missing file must not block installing the app
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "localhost" || url.hostname === "127.0.0.1") return; // keep local dev fresh while staying installable
  if (url.origin !== self.location.origin) return;          // other websites: browser handles it
  if (url.pathname.startsWith("/api/")) return;             // live data: never cached
  if (url.pathname === "/sw.js") return;

  if (req.mode === "navigate") {
    event.respondWith(networkFirst(req));
    return;
  }
  if (/\.(?:css|js|png|jpe?g|webp|avif|gif|svg|ico|woff2?|webmanifest)$/i.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(req));
  }
});

async function networkFirst(req) {
  const cache = await caches.open(PAGES);
  try {
    const res = await fetch(req);
    if (res.ok && res.type === "basic") cache.put(req, res.clone());
    return res;
  } catch {
    const saved = await cache.match(req, { ignoreSearch: true });
    return saved || new Response(OFFLINE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(ASSETS);
  const saved = await cache.match(req);
  const fresh = fetch(req)
    .then((res) => {
      if (res.ok && res.type === "basic") cache.put(req, res.clone());
      return res;
    })
    .catch(() => saved);
  return saved || fresh;
}
