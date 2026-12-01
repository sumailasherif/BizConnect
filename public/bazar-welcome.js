/* BizConnect Mauritius — Personal greetings + one-time Welcome splash (`bazar-welcome.js`)
 *
 * window.BazarWelcome.init({ role: "buyer" | "business", name?: string })
 *   - Paints every [data-bazar-greeting] element with "Good morning, <name> ☀️" (time of day,
 *     EN / FR / Kreol) plus a warm sub-line.
 *   - Fills every [data-ai-hello] element with "Hello <name>" (Koudeme AI sheet).
 *   - If localStorage "bazar-welcome-pending" was set at registration (auth.html / onboarding.html)
 *     for this role, shows the full-screen "Welcome, <name>" splash ONCE and clears the flag.
 *   - When no name is passed, it asks /api/me (profile name → sign-in name → shop name → email).
 *
 * window.BazarWelcome.markPending(role, name)  — call right after a successful sign-up.
 */
(function () {
  var PENDING_KEY = "bazar-welcome-pending";
  var NAME_KEY = "bazar-user-name";

  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function lang() { var l = read("bazar-lang"); return l === "fr" || l === "mfe" ? l : "en"; }
  function reducedMotion() {
    return document.documentElement.getAttribute("data-motion") === "reduce";
  }

  var WORDS = {
    en: { morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening", welcome: "Welcome", hello: "Hello", go: "Let's go", ready: "You're in!", ask: "How can I help you today?", askBiz: "How can I help your business today?" },
    fr: { morning: "Bonjour", afternoon: "Bon après-midi", evening: "Bonsoir", welcome: "Bienvenue", hello: "Bonjour", go: "C'est parti", ready: "C'est fait !", ask: "Comment puis-je vous aider aujourd'hui ?", askBiz: "Comment puis-je aider votre commerce aujourd'hui ?" },
    mfe: { morning: "Bonzour", afternoon: "Bonn apremidi", evening: "Bonswar", welcome: "Byenveni", hello: "Bonzour", go: "Anou ale", ready: "Ou dan BizConnect!", ask: "Kouma mo kapav ed ou zordi?", askBiz: "Kouma mo kapav ed ou biznes zordi?" }
  };
  var EMOJI = { morning: "☀️", afternoon: "🌤️", evening: "🌙" };

  var SUBS = {
    buyer: {
      en: {
        morning: "Fresh finds from Mauritian shops are waiting for you today.",
        afternoon: "Take a little break — your favourite local shops are open.",
        evening: "Relax and shop local from home tonight. We saved you a seat."
      },
      fr: {
        morning: "Les boutiques mauriciennes vous attendent avec de belles trouvailles.",
        afternoon: "Une petite pause ? Vos boutiques préférées sont ouvertes.",
        evening: "Détendez-vous et achetez local depuis chez vous ce soir."
      },
      mfe: {
        morning: "Bann boutik Morisien pe atann ou ar bann bon zafer zordi.",
        afternoon: "Pran enn ti poz — ou bann boutik prefere ouver.",
        evening: "Repoze ou, aste lokal depi lakaz aswar-la."
      }
    },
    business: {
      en: {
        morning: "Here's how {shop} is doing today. Let's make it a great one.",
        afternoon: "Your customers are browsing — {shop} is looking good.",
        evening: "Great work today. Here's {shop}'s day at a glance."
      },
      fr: {
        morning: "Voici comment se porte {shop} aujourd'hui. Belle journée à vous.",
        afternoon: "Vos clients regardent — {shop} est au top.",
        evening: "Beau travail aujourd'hui. Voici la journée de {shop}."
      },
      mfe: {
        morning: "Gete kouma {shop} pe mars zordi. Anou fer enn bon zourne.",
        afternoon: "Ou bann klian pe gete — {shop} pe bien mars.",
        evening: "Bon travay zordi. Get zourne {shop} an rezime."
      }
    }
  };

  var SPLASH = {
    buyer: {
      en: { text: "We're so glad you're here. Your island marketplace is ready, made just for you.",
        points: ["🛍️ Local Mauritian shops & services near you", "🗓️ Book any service in 2 taps", "♻️ Resell safely with Escrow"] },
      fr: { text: "Nous sommes ravis de vous accueillir. Votre marché de l'île est prêt, rien que pour vous.",
        points: ["🛍️ Boutiques et services mauriciens près de chez vous", "🗓️ Réservez un service en 2 clics", "♻️ Revendez en toute sécurité"] },
      mfe: { text: "Nou bien kontan ou la. Ou bazar lil-la pare, fer zis pou ou.",
        points: ["🛍️ Boutik ek servis Morisien pre kot ou", "🗓️ Rezerv enn servis an 2 klik", "♻️ Revann an sekirite"] }
    },
    business: {
      en: { text: "{shop} is now part of BizConnect. We're proud to grow with you — your dashboard is ready.",
        points: ["📦 Add products or upload your brochure", "🧾 Official 15% VAT invoices in seconds", "✨ Your own Koudeme AI, always on"] },
      fr: { text: "{shop} fait maintenant partie de BizConnect. Fiers de grandir avec vous — votre tableau de bord est prêt.",
        points: ["📦 Ajoutez vos produits ou votre brochure", "🧾 Factures TVA 15% en quelques secondes", "✨ Votre IA Business, toujours là"] },
      mfe: { text: "{shop} aster dan BizConnect. Nou fier pou grandi avek ou — ou dashboard pare.",
        points: ["📦 Azout prodwi ouswa ou brochure", "🧾 Fakir TVA 15% an enn sekonn", "✨ Ou prop AI Business"] }
    }
  };

  function partOfDay(d) {
    var h = (d || new Date()).getHours();
    if (h >= 5 && h < 12) return "morning";
    if (h >= 12 && h < 17) return "afternoon";
    return "evening";
  }

  function cleanName(n) {
    n = String(n || "").replace(/[<>]/g, "").trim();
    return n.length > 60 ? n.slice(0, 60) : n;
  }
  /** Buyers get their first name; shops keep the full store name. */
  function displayName(name, role) {
    name = cleanName(name);
    if (!name) return "";
    if (role === "business") return name;
    var first = name.split(/\s+/)[0];
    return first.charAt(0).toUpperCase() + first.slice(1);
  }

  function ensureStyles() {
    if (document.getElementById("bazar-welcome-styles")) return;
    var st = document.createElement("style");
    st.id = "bazar-welcome-styles";
    st.textContent = [
      ".bz-greet{display:flex;flex-direction:column;gap:3px;min-width:0}",
      ".bz-greet-kicker{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:var(--lime-ink,#496100);letter-spacing:.02em}",
      ".bz-greet-title{margin:0;font-size:clamp(1.05rem,.95rem + .5vw,1.3rem);line-height:1.2;font-weight:800;letter-spacing:-.02em;color:inherit;text-wrap:balance}",
      ".bz-greet-title span{background:linear-gradient(90deg,currentColor,currentColor);-webkit-background-clip:text;background-clip:text}",
      ".bz-greet-sub{margin:0;font-size:12.5px;line-height:1.4;color:var(--muted,#6b7280);max-width:56ch;text-wrap:pretty}",
      ".bz-greet--on-dark .bz-greet-kicker{color:#d4f53c}.bz-greet--on-dark .bz-greet-sub{color:rgba(255,255,255,.86)}",

      "dialog.bz-welcome{box-sizing:border-box;margin:0;padding:0;border:0;width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;color:#0e0e0c;",
      "background:linear-gradient(180deg,#f7f7f4 0%,#f7f7f4 42%,#f4fbcc 60%,#e9ff7a 80%,#d4f53c 100%);",
      "opacity:0;transition-property:opacity,display,overlay;transition-duration:.45s;transition-behavior:allow-discrete;animation:none}",
      "dialog.bz-welcome[open]{display:flex;opacity:1;@starting-style{opacity:0}}",
      "dialog.bz-welcome::backdrop{background:#f7f7f4}",
      ".bz-welcome-inner{width:100%;max-width:520px;margin:0 auto;padding:max(64px,12dvh) 28px calc(28px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:18px}",
      ".bz-welcome-kicker{width:fit-content;padding:5px 12px;border-radius:999px;background:#0e0e0c;color:#d4f53c;font-size:12px;font-weight:800;letter-spacing:.03em}",
      ".bz-welcome h1{margin:0;font-size:clamp(2.4rem,1.6rem + 4vw,3.6rem);line-height:1.04;font-weight:800;letter-spacing:-.045em;color:#0e0e0c}",
      ".bz-welcome h1 span{display:block}",
      ".bz-welcome p{margin:0;font-size:16px;line-height:1.5;color:#2b2b26;max-width:36ch}",
      ".bz-welcome ul{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-direction:column;gap:9px}",
      ".bz-welcome li{font-size:14px;font-weight:600;color:#1f2937;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.62);border:1px solid rgba(14,14,12,.06);backdrop-filter:blur(6px)}",
      ".bz-welcome-foot{margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:14px;padding-top:24px}",
      ".bz-spinner{width:30px;height:30px;border-radius:50%;border:2.5px solid rgba(14,14,12,.85);border-right-color:transparent;animation:bzSpin .9s linear infinite}",
      ".bz-welcome-go{min-height:52px;width:100%;max-width:340px;border-radius:999px;background:#0e0e0c;color:#d4f53c;font-size:15px;font-weight:800;border:0;cursor:pointer}",
      ".bz-welcome-go:focus-visible{outline:3px solid #0e0e0c;outline-offset:3px}",
      ".bz-welcome-go[hidden],.bz-spinner[hidden]{display:none}",
      "@keyframes bzSpin{to{transform:rotate(360deg)}}",
      "@keyframes bzRise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}",
      "@media (prefers-reduced-motion:no-preference){.bz-welcome[open] .bz-rise{animation:bzRise .6s cubic-bezier(.22,1,.36,1) both}.bz-welcome[open] .bz-rise:nth-child(2){animation-delay:.08s}.bz-welcome[open] .bz-rise:nth-child(3){animation-delay:.18s}.bz-welcome[open] .bz-rise:nth-child(4){animation-delay:.3s}}",
      ":root[data-motion=reduce] .bz-welcome .bz-rise{animation:none!important}",
      ":root[data-motion=reduce] .bz-spinner{animation-duration:2.4s}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function paintGreetings(role, name) {
    ensureStyles();
    var l = lang(), pod = partOfDay(), w = WORDS[l];
    var shown = displayName(name, role);
    var sub = (SUBS[role] || SUBS.buyer)[l][pod].replace(/\{shop\}/g, shown || (role === "business" ? "your shop" : ""));
    document.querySelectorAll("[data-bazar-greeting]").forEach(function (el) {
      el.classList.add("bz-greet");
      el.innerHTML =
        '<span class="bz-greet-kicker"><span aria-hidden="true">' + EMOJI[pod] + "</span>" +
          esc(new Date().toLocaleDateString(l === "en" ? "en-GB" : "fr-FR", { weekday: "long", day: "numeric", month: "long" })) + "</span>" +
        '<p class="bz-greet-title" role="heading" aria-level="2">' + esc(w[pod]) + (shown ? ', <span>' + esc(shown) + "</span>" : "") + " 👋</p>" +
        '<p class="bz-greet-sub">' + esc(sub) + "</p>";
    });
    document.querySelectorAll("[data-ai-hello]").forEach(function (el) {
      el.textContent = w.hello + (shown ? " " + shown : "") + " " + EMOJI[pod];
    });
    document.querySelectorAll("[data-ai-ask]").forEach(function (el) {
      el.textContent = role === "business" ? w.askBiz : w.ask;
    });
  }

  function showSplash(role, name) {
    ensureStyles();
    var l = lang(), w = WORDS[l];
    var shown = displayName(name, role);
    var copy = (SPLASH[role] || SPLASH.buyer)[l];
    var text = copy.text.replace(/\{shop\}/g, shown || "Your shop");

    var dlg = document.createElement("dialog");
    dlg.className = "bz-welcome";
    dlg.setAttribute("aria-labelledby", "bzWelcomeTitle");
    dlg.innerHTML =
      '<div class="bz-welcome-inner">' +
        '<span class="bz-welcome-kicker bz-rise">🇲🇺 ' + esc(w.ready) + "</span>" +
        '<h1 id="bzWelcomeTitle" class="bz-rise">' + esc(w.welcome) + "," + (shown ? "<span>" + esc(shown) + "</span>" : "") + "</h1>" +
        '<p class="bz-rise">' + esc(text) + "</p>" +
        '<ul class="bz-rise">' + copy.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>" +
        '<div class="bz-welcome-foot">' +
          '<span class="bz-spinner" role="status" aria-label="Getting things ready"></span>' +
          '<button type="button" class="bz-welcome-go" hidden>' + esc(w.go) + " →</button>" +
        "</div>" +
      "</div>";
    document.body.appendChild(dlg);

    var spinner = dlg.querySelector(".bz-spinner");
    var go = dlg.querySelector(".bz-welcome-go");
    var autoClose = null;
    go.addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("close", function () {
      clearTimeout(autoClose);
      setTimeout(function () { if (dlg.parentNode) dlg.parentNode.removeChild(dlg); }, 600);
    });
    dlg.showModal();
    setTimeout(function () {
      spinner.hidden = true;
      go.hidden = false;
      go.focus();
      autoClose = setTimeout(function () { if (dlg.open) dlg.close(); }, 9000);
    }, reducedMotion() ? 600 : 1800);
  }

  function maybeSplash(role, name) {
    var raw = read(PENDING_KEY);
    if (!raw) return;
    var pending = null;
    try { pending = JSON.parse(raw); } catch (e) { pending = null; }
    if (!pending) { write(PENDING_KEY, null); return; }
    var pRole = pending.role === "business" ? "business" : "buyer";
    if (pRole !== role) return; // e.g. business sign-up still on its way to onboarding → dashboard
    write(PENDING_KEY, null);
    var once = "bazar-welcomed-" + role;
    if (read(once)) return;
    write(once, String(Date.now()));
    showSplash(role, (role === "business" ? name || pending.name : pending.name || name) || "");
  }

  function nameFromMe(me, role) {
    if (!me || !me.signedIn) return "";
    var email = (me.user && me.user.email) || "";
    var meta = (me.user && me.user.user_metadata) || {};
    if (role === "business" && me.shop && me.shop.name) return me.shop.name;
    return (me.profile && me.profile.full_name) || meta.full_name || meta.name ||
      (me.shop && me.shop.name) || (email ? email.split("@")[0] : "");
  }

  function init(opts) {
    opts = opts || {};
    var role = opts.role === "business" ? "business" : "buyer";
    function finish(name) {
      name = cleanName(name);
      if (name && role === "buyer") write(NAME_KEY, name);
      paintGreetings(role, name);
      maybeSplash(role, name);
    }
    if (opts.name) { finish(opts.name); return; }
    // Paint immediately with whatever we know, then refine from /api/me.
    paintGreetings(role, role === "buyer" ? read(NAME_KEY) : "");
    fetch("/api/me").then(function (r) { return r.json(); }).then(function (me) {
      finish(nameFromMe(me, role) || (role === "buyer" ? read(NAME_KEY) : ""));
    }).catch(function () { finish(role === "buyer" ? read(NAME_KEY) : ""); });
  }

  function markPending(role, name) {
    var r = role === "business" ? "business" : "buyer";
    write(PENDING_KEY, JSON.stringify({ role: r, name: cleanName(name), at: Date.now() }));
    if (name && r === "buyer") write(NAME_KEY, cleanName(name));
  }

  // Refresh the greeting text if the person changes language (same tab or another tab).
  function refreshGreetingForLang() {
    if (window.BazarWelcome && window.BazarWelcome._last) {
      paintGreetings(window.BazarWelcome._last.role, window.BazarWelcome._last.name);
    }
  }
  document.addEventListener("bazar:lang", refreshGreetingForLang);
  window.addEventListener("storage", function (ev) {
    if (ev.key === "bazar-lang") refreshGreetingForLang();
  });

  window.BazarWelcome = {
    init: function (opts) {
      window.BazarWelcome._last = { role: opts && opts.role === "business" ? "business" : "buyer", name: (opts && opts.name) || "" };
      init(opts);
    },
    markPending: markPending,
    greeting: function (name, role) {
      var w = WORDS[lang()], pod = partOfDay(), shown = displayName(name, role);
      return w[pod] + (shown ? ", " + shown : "");
    },
    partOfDay: partOfDay,
    _showSplash: showSplash
  };
})();
