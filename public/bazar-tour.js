/* BizConnect — first-visit guided tour (`window.BazarTour`)
 *
 * One short spotlight tour per role, shown once:
 *   - customers on home.html     → localStorage "bazar-tour-done-buyer"
 *   - businesses on dashboard.html → localStorage "bazar-tour-done-business"
 * It waits for the one-time welcome splash (bazar-welcome.js) to close first.
 * Replay: open the page with ?tour=1 (Account → "Replay app tour"), or call BazarTour.start(role, { force: true }).
 * Steps whose element is missing or hidden (e.g. a service shop has no Orders tab) are skipped.
 * Text goes through window.bazarT, so EN/FR/Kreol rows in i18n.js translate it.
 */
(function () {
  "use strict";

  var STEPS = {
    buyer: [
      { sel: null, title: "Welcome to BizConnect 🇲🇺", text: "A 30-second tour of how to find shops, book services and order. You can skip at any time." },
      { sel: ".search-filter-card", title: "Search near you", text: "Set your town or a mall, then search shops, products and services close to you." },
      { sel: "#featuredCatsRow", title: "Browse by category", text: "Tap a category to see real Mauritian businesses: food, fashion, beauty, gifts, tech and home." },
      { sel: "#services", title: "Book a service in 2 taps", text: "Pick a day and time with a salon, tailor, repair or taxi. The shop confirms on WhatsApp." },
      { sel: "#pickedProducts", title: "Order products", text: "Add items to your cart and choose delivery or pick-up. Pay with MCB Juice, card or cash on delivery." },
      { sel: ".app-bar .profile-quick-rail", title: "Alerts and messages", text: "Order updates and chats with shops arrive here." },
      { sel: ".ai-launch", title: "Ask Koudeme AI", text: "Ask anything in English, French or Kreol, like \"cake shop open now in Curepipe\". You can drag this button anywhere." },
      { sel: ".tab-bar", title: "Shop, Explore, Sell", text: "Shop is home. Explore opens the live island map with directions. Sell is Resell for second-hand items, after a one-time ID check." }
    ],
    business: [
      { sel: null, title: "Welcome to your shop dashboard", text: "A quick tour of the tools that run your business. You can skip at any time." },
      { sel: "#dashHero", title: "Your shop at a glance", text: "Today's greeting, orders to pack and sales this month. Switch your shop open or closed here." },
      { sel: "#kpiRow", title: "Your key numbers", text: "Revenue, profit you keep, 15% VAT to set aside and active orders, always in Rs." },
      { sel: "#dashAppTabs", title: "Everything in one place", text: "Products & stock, orders or bookings, invoices & VAT and cash flow each have their own tab." },
      { sel: "#dashHero button[onclick=\"openStatement()\"]", title: "Official reports", text: "Make a PDF, Excel, CSV or Word report for any period, ready for your accountant or the MRA." },
      { sel: ".app-bar .profile-quick-rail", title: "Shop menu, orders and social", text: "Open your shop menu, jump to orders, and set up Facebook and WhatsApp with AI-written posts and replies." },
      { sel: ".ai-launch", title: "Koudeme AI, your business helper", text: "Ask about your sales, stock, VAT or prices, or get a WhatsApp reply drafted. You can drag this button anywhere." }
    ]
  };

  var KEY = function (role) { return "bazar-tour-done-" + role; };
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function t(s) { return window.bazarT ? window.bazarT(s) : s; }
  function reduced() {
    return document.documentElement.getAttribute("data-motion") === "reduce";
  }

  function ensureStyles() {
    if (document.getElementById("bzTourStyles")) return;
    var css =
      // Dark layer with a see-through hole (clip-path, even-odd) + a lime ring around the hole.
      ".bz-tour-dim{position:fixed;inset:0;z-index:9997;background:rgba(14,14,12,.6)}" +
      ".bz-tour-spot{position:fixed;z-index:9998;border-radius:16px;pointer-events:none;" +
        "box-shadow:0 0 0 3px #D9F933;transition:top .28s ease,left .28s ease,width .28s ease,height .28s ease}" +
      ".bz-tour-spot.center{box-shadow:none}" +
      ".bz-tour-card{position:fixed;z-index:9999;width:min(340px,calc(100vw - 32px));box-sizing:border-box;" +
        "background:#fff;color:#111;border-radius:18px;padding:16px 16px 14px;box-shadow:0 18px 40px rgba(0,0,0,.28);" +
        "font:14px/1.5 Inter,system-ui,sans-serif;transition:top .28s ease,left .28s ease}" +
      ":root[data-theme=dark] .bz-tour-card{background:#161913;color:#f8faf3}" +
      ".bz-tour-card h2{margin:0 0 4px;font:800 17px/1.25 'Plus Jakarta Sans',Inter,system-ui,sans-serif;letter-spacing:-.01em}" +
      ".bz-tour-card p{margin:0;color:inherit;opacity:.86}" +
      ".bz-tour-foot{display:flex;align-items:center;gap:8px;margin-top:14px}" +
      ".bz-tour-count{font-size:12px;font-weight:700;opacity:.6;margin-right:auto}" +
      ".bz-tour-card button{min-block-size:40px;padding:0 14px;border-radius:999px;font:700 13px Inter,system-ui,sans-serif;cursor:pointer;border:1px solid rgba(17,17,17,.15);background:transparent;color:inherit}" +
      ".bz-tour-card .bz-next{background:#D9F933;border-color:#111;color:#111}" +
      ".bz-tour-card .bz-skip{border:0;padding:0 6px;opacity:.7}" +
      ".bz-tour-card button:focus-visible{outline:3px solid #111;outline-offset:2px}" +
      ":root[data-theme=dark] .bz-tour-card button:focus-visible{outline-color:#D9F933}" +
      "@media (max-width:600px){.bz-tour-card{left:16px!important;right:16px;width:auto;top:auto!important;bottom:calc(16px + env(safe-area-inset-bottom,0px))}}" +
      ".bz-tour-reduce .bz-tour-spot,.bz-tour-reduce .bz-tour-card{transition:none}";
    var s = document.createElement("style");
    s.id = "bzTourStyles";
    s.textContent = css;
    document.head.appendChild(s);
  }

  function visible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    var cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none";
  }

  var active = null;

  function start(role, opts) {
    role = role === "business" ? "business" : "buyer";
    opts = opts || {};
    if (active) return;
    if (!opts.force && read(KEY(role))) return;
    var steps = STEPS[role].filter(function (s) { return !s.sel || visible(document.querySelector(s.sel)); });
    if (steps.length < 2) return;

    ensureStyles();
    if (reduced()) document.documentElement.classList.add("bz-tour-reduce");
    var dim = document.createElement("div");
    dim.className = "bz-tour-dim";
    dim.setAttribute("aria-hidden", "true");
    var spot = document.createElement("div");
    spot.className = "bz-tour-spot";
    spot.setAttribute("aria-hidden", "true");
    var card = document.createElement("div");
    card.className = "bz-tour-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "false");
    card.setAttribute("aria-labelledby", "bzTourTitle");
    card.innerHTML =
      '<h2 id="bzTourTitle"></h2><p id="bzTourText"></p>' +
      '<div class="bz-tour-foot"><span class="bz-tour-count" id="bzTourCount"></span>' +
      '<button type="button" class="bz-skip">' + t("Skip") + "</button>" +
      '<button type="button" class="bz-back">' + t("Back") + "</button>" +
      '<button type="button" class="bz-next"></button></div>';
    document.body.appendChild(dim);
    document.body.appendChild(spot);
    document.body.appendChild(card);

    var i = 0;
    var prevFocus = document.activeElement;
    active = { role: role };

    function place() {
      var step = steps[i];
      var el = step.sel && document.querySelector(step.sel);
      var vw = window.innerWidth, vh = window.innerHeight;
      if (!el) {
        dim.style.clipPath = "none";
        spot.classList.add("center");
        spot.style.cssText = "top:" + vh / 2 + "px;left:" + vw / 2 + "px;width:0;height:0";
        card.style.top = Math.max(16, vh / 2 - card.offsetHeight / 2) + "px";
        card.style.left = Math.max(16, vw / 2 - card.offsetWidth / 2) + "px";
        return;
      }
      spot.classList.remove("center");
      var r = el.getBoundingClientRect(), pad = 6;
      // Keep the hole inside the screen so very tall sections don't hide the dimming.
      var x1 = Math.max(0, r.left - pad), y1 = Math.max(0, r.top - pad);
      var x2 = Math.min(vw, r.right + pad), y2 = Math.min(vh, r.bottom + pad);
      dim.style.clipPath = "polygon(evenodd, 0 0, " + vw + "px 0, " + vw + "px " + vh + "px, 0 " + vh + "px, 0 0, " +
        x1 + "px " + y1 + "px, " + x2 + "px " + y1 + "px, " + x2 + "px " + y2 + "px, " + x1 + "px " + y2 + "px, " + x1 + "px " + y1 + "px)";
      spot.style.cssText = "top:" + (r.top - pad) + "px;left:" + (r.left - pad) + "px;width:" + (r.width + pad * 2) + "px;height:" + (r.height + pad * 2) + "px";
      var cw = card.offsetWidth, ch = card.offsetHeight;
      var top = r.bottom + 14 + ch < vh ? r.bottom + 14 : Math.max(16, r.top - ch - 14);
      var left = Math.min(Math.max(16, r.left), vw - cw - 16);
      card.style.top = top + "px";
      card.style.left = left + "px";
    }

    function show() {
      var step = steps[i];
      card.querySelector("#bzTourTitle").textContent = t(step.title);
      card.querySelector("#bzTourText").textContent = t(step.text);
      card.querySelector("#bzTourCount").textContent = (i + 1) + " / " + steps.length;
      card.querySelector(".bz-back").hidden = i === 0;
      card.querySelector(".bz-next").textContent = i === steps.length - 1 ? t("Done") : t("Next");
      var el = step.sel && document.querySelector(step.sel);
      if (el) {
        var r = el.getBoundingClientRect();
        var fixed = getComputedStyle(el).position === "fixed" || el.closest(".app-bar, .tab-bar");
        if (!fixed && (r.top < 80 || r.bottom > window.innerHeight - 220)) {
          el.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
          setTimeout(place, reduced() ? 30 : 380);
        }
      }
      place();
      card.querySelector(".bz-next").focus({ preventScroll: true });
    }

    function end() {
      write(KEY(role), String(Date.now()));
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("keydown", onKey, true);
      dim.remove();
      spot.remove();
      card.remove();
      active = null;
      if (prevFocus && prevFocus.focus) try { prevFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    function nextStep() { if (i < steps.length - 1) { i++; show(); } else end(); }
    function backStep() { if (i > 0) { i--; show(); } }
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); end(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); nextStep(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); backStep(); }
    }

    card.querySelector(".bz-next").addEventListener("click", nextStep);
    card.querySelector(".bz-back").addEventListener("click", backStep);
    card.querySelector(".bz-skip").addEventListener("click", end);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("keydown", onKey, true);
    show();
  }

  /** Waits for the page to settle and for the welcome splash (if any) to close, then starts once. */
  function auto(role) {
    var force = /[?&]tour=1\b/.test(location.search);
    if (!force && read(KEY(role === "business" ? "business" : "buyer"))) return;
    function go() {
      var splash = document.querySelector("dialog.bz-welcome[open]");
      if (splash) { splash.addEventListener("close", function () { setTimeout(go, 700); }, { once: true }); return; }
      if (document.querySelector("dialog[open]")) { setTimeout(go, 1500); return; } // another dialog is up
      start(role, { force: force });
    }
    var kick = function () { setTimeout(go, 1600); }; // give the welcome splash time to appear first
    if (document.readyState === "complete") kick(); else window.addEventListener("load", kick, { once: true });
  }

  function reset() {
    try { localStorage.removeItem(KEY("buyer")); localStorage.removeItem(KEY("business")); } catch (e) {}
  }

  window.BazarTour = { start: start, auto: auto, reset: reset, steps: STEPS };
})();
