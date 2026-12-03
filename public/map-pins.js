/* Reusable Dynamic Category-Based Map Pin System for BizKonet Mauritius
 *
 * Maps every business to a distinct colored circular pin (36x36px, white border,
 * subtle drop shadow) with a centered white Lucide icon, plus dynamic discovery states:
 *   - Active Social Post Ring (hasRecentPost === true): Instagram-style gradient ring (#E1306C)
 *   - Boosted / Featured Tier (isFeatured === true): 1.15x scale + top-right gold star badge
 *   - Open / Closed Status (isOpen === false): 55% opacity (100% when open)
 *   - Active / Selected Pin (selected === true): 1.22x scale + crisp Electric Lemon focus halo
 */
(function (global) {
  "use strict";

  var PIN_CATEGORIES = {
    food: {
      key: "food",
      label: "Food, Cafes & Restaurants",
      color: "#F97316",
      defaultIcon: "utensils"
    },
    retail: {
      key: "retail",
      label: "Retail & Shopping",
      color: "#3B82F6",
      defaultIcon: "shopping-bag"
    },
    beauty: {
      key: "beauty",
      label: "Beauty, Spa & Salon",
      color: "#EC4899",
      defaultIcon: "scissors"
    },
    health: {
      key: "health",
      label: "Health & Wellness",
      color: "#EF4444",
      defaultIcon: "cross"
    },
    services: {
      key: "services",
      label: "Auto & Home Services",
      color: "#64748B",
      defaultIcon: "wrench"
    },
    events: {
      key: "events",
      label: "Events & Entertainment",
      color: "#6366F1",
      defaultIcon: "ticket"
    },
    other: {
      key: "other",
      label: "Local Business",
      color: "#14B8A6",
      defaultIcon: "map-pin"
    }
  };

  /* Official Lucide icon SVG inner paths (24x24 viewBox) */
  var LUCIDE_PATHS = {
    utensils:
      '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/>' +
      '<path d="M7 2v20"/>' +
      '<path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    coffee:
      '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M6 2v2"/>' +
      '<path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>',
    "shopping-bag":
      '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/>' +
      '<path d="M3 6h18"/>' +
      '<path d="M16 10a4 4 0 0 1-8 0"/>',
    store:
      '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/>' +
      '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>' +
      '<path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/>' +
      '<path d="M2 7h20"/>',
    scissors:
      '<circle cx="6" cy="6" r="3"/>' +
      '<path d="M8.12 8.12 12 12"/>' +
      '<path d="M20 4 8.12 15.88"/>' +
      '<circle cx="6" cy="18" r="3"/>' +
      '<path d="M14.8 14.8 20 20"/>',
    sparkles:
      '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>' +
      '<path d="M20 3v4"/><path d="M22 5h-4"/>',
    cross:
      '<path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/>',
    dumbbell:
      '<path d="M14.4 14.4 9.6 9.6"/>' +
      '<path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"/>' +
      '<path d="m21.5 21.5-1.4-1.4"/><path d="M3.9 3.9 2.5 2.5"/>' +
      '<path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"/>',
    wrench:
      '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    car:
      '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>' +
      '<circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    ticket:
      '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/>' +
      '<path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
    music:
      '<path d="M9 18V5l12-2v13"/>' +
      '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    "map-pin":
      '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>' +
      '<circle cx="12" cy="10" r="3"/>'
  };

  /**
   * Map a business object (category slug/key + name/meta) to its pin visual bucket,
   * color, and Lucide icon name. Explicit business category (`cat`) takes priority
   * so assigning a category always produces the matching category pin.
   */
  function getCategoryPinConfig(shop) {
    if (!shop) {
      return {
        pinCat: "other",
        label: PIN_CATEGORIES.other.label,
        color: PIN_CATEGORIES.other.color,
        icon: "map-pin"
      };
    }

    var cat = String(shop.cat || shop.category || shop.categorySlug || "").toLowerCase().trim();
    var text = (
      String(shop.name || "") + " " +
      String(shop.meta || "") + " " +
      String(shop.categoryName || "") + " " +
      String(shop.slug || "")
    ).toLowerCase();

    var isCafe = /\b(cafe|café|coffee|espresso|roaster|tea|bakery|patisserie|pâtisserie|cake|pastry|boulangerie)\b/.test(text);
    var isSpa = /\b(spa|massage|wellness|facial|skincare|esthétique|esthetique|nail|lash|beauty|beauté)\b/.test(text);
    var isGym = /\b(gym|fitness|crossfit|pilates|yoga|workout|athletic|sport club|martial|boxing)\b/.test(text);
    var isMusic = /\b(music|dj|nightclub|club|lounge|concert|karaoke|studio|band|record)\b/.test(text);
    var isStorefront = /\b(mall|market|supermarket|hypermarket|store|hardware|quincaillerie|furniture|home|living|tech|electronic|phone)\b/.test(text);

    // Explicit business category mapping first (authoritative)
    if (cat === "food" || cat === "restaurant" || cat === "cafe") {
      return {
        pinCat: "food",
        label: PIN_CATEGORIES.food.label,
        color: PIN_CATEGORIES.food.color,
        icon: (cat === "cafe" || isCafe) ? "coffee" : "utensils"
      };
    }
    if (cat === "health" || cat === "wellness" || cat === "pharmacy" || cat === "fitness") {
      return {
        pinCat: "health",
        label: PIN_CATEGORIES.health.label,
        color: PIN_CATEGORIES.health.color,
        icon: (cat === "fitness" || isGym) ? "dumbbell" : "cross"
      };
    }
    if (cat === "beauty" || cat === "salons" || cat === "salon" || cat === "spa") {
      return {
        pinCat: "beauty",
        label: PIN_CATEGORIES.beauty.label,
        color: PIN_CATEGORIES.beauty.color,
        icon: (cat === "spa" || isSpa) ? "sparkles" : "scissors"
      };
    }
    if (cat === "auto" || cat === "transport") {
      return {
        pinCat: "services",
        label: PIN_CATEGORIES.services.label,
        color: PIN_CATEGORIES.services.color,
        icon: "car"
      };
    }
    if (cat === "services" || cat === "repairs") {
      return {
        pinCat: "services",
        label: PIN_CATEGORIES.services.label,
        color: PIN_CATEGORIES.services.color,
        icon: /\b(auto|car|vehicle|taxi|transfer|garage|mechanic|tyre|tire|carwash|transport)\b/.test(text) ? "car" : "wrench"
      };
    }
    if (cat === "events" || cat === "entertainment") {
      return {
        pinCat: "events",
        label: PIN_CATEGORIES.events.label,
        color: PIN_CATEGORIES.events.color,
        icon: isMusic ? "music" : "ticket"
      };
    }
    if (
      cat === "retail" || cat === "fashion" || cat === "phones" || cat === "home" ||
      cat === "artisan" || cat === "electronics" || cat === "books" || cat === "kids"
    ) {
      var useStore = cat === "phones" || cat === "electronics" || cat === "home" || isStorefront;
      return {
        pinCat: "retail",
        label: PIN_CATEGORIES.retail.label,
        color: PIN_CATEGORIES.retail.color,
        icon: useStore ? "store" : "shopping-bag"
      };
    }
    if (cat === "other") {
      return {
        pinCat: "other",
        label: PIN_CATEGORIES.other.label,
        color: PIN_CATEGORIES.other.color,
        icon: "map-pin"
      };
    }

    // Keyword fallback when no explicit category is set
    if (/\b(clinic|clinique|doctor|dr\.|dentist|dental|pharmacy|pharmacie|medical|hospital|optician|optic|physio|chiro|vet|veterinar|health|laboratory|labo)\b/.test(text)) {
      return { pinCat: "health", label: PIN_CATEGORIES.health.label, color: PIN_CATEGORIES.health.color, icon: "cross" };
    }
    if (isGym) {
      return { pinCat: "health", label: PIN_CATEGORIES.health.label, color: PIN_CATEGORIES.health.color, icon: "dumbbell" };
    }
    if (isMusic) {
      return { pinCat: "events", label: PIN_CATEGORIES.events.label, color: PIN_CATEGORIES.events.color, icon: "music" };
    }
    if (/\b(event|cinema|theatre|theater|bowling|ticket|tour|excursion|catamaran|boat|diving|kayak|adventure|wedding|party|entertainment|escape room|arcade|museum|gallery)\b/.test(text)) {
      return { pinCat: "events", label: PIN_CATEGORIES.events.label, color: PIN_CATEGORIES.events.color, icon: "ticket" };
    }
    if (/\b(restaurant|cafe|café|coffee|bakery|patisserie|pâtisserie|boulangerie|pizza|burger|grill|snack|roti|dholl|briani|biryani|sushi|bistro|cater|traiteur|cake|pastry|tea|gelato|ice cream|kitchen|diner)\b/.test(text)) {
      return { pinCat: "food", label: PIN_CATEGORIES.food.label, color: PIN_CATEGORIES.food.color, icon: isCafe ? "coffee" : "utensils" };
    }
    if (/\b(salon|hair|coiff|barber|spa|massage|nail|manicure|pedicure|beauty|beauté|esthétique|esthetique|skincare|facial|waxing|lash|brow|makeup)\b/.test(text)) {
      return { pinCat: "beauty", label: PIN_CATEGORIES.beauty.label, color: PIN_CATEGORIES.beauty.color, icon: isSpa ? "sparkles" : "scissors" };
    }
    if (/\b(auto|car|vehicle|taxi|transfer|garage|mechanic|tyre|tire|panel|carwash|car wash|rental|motors|transport|towing)\b/.test(text)) {
      return { pinCat: "services", label: PIN_CATEGORIES.services.label, color: PIN_CATEGORIES.services.color, icon: "car" };
    }
    if (/\b(repair|plumb|electr|aircon|handyman|locksmith|clean|pest|cctv|alarm|security|roof|paint|contractor|maintenance|fix|solar|pool|garden|tailor|laundry|pressing|print)\b/.test(text)) {
      return { pinCat: "services", label: PIN_CATEGORIES.services.label, color: PIN_CATEGORIES.services.color, icon: "wrench" };
    }
    if (/\b(shop|store|boutique|mall|market|supermarket|hypermarket|fashion|cloth|shoe|bag|jewel|watch|phone|tech|electronic|laptop|furniture|decor|gift|craft|artisan|book|toy|florist|flower|hardware|quincaillerie)\b/.test(text)) {
      return { pinCat: "retail", label: PIN_CATEGORIES.retail.label, color: PIN_CATEGORIES.retail.color, icon: isStorefront ? "store" : "shopping-bag" };
    }

    return {
      pinCat: "other",
      label: PIN_CATEGORIES.other.label,
      color: PIN_CATEGORIES.other.color,
      icon: "map-pin"
    };
  }

  /**
   * Build a deterministic MapLibre sprite image key from pin config + state flags.
   */
  function getPinImageKey(pinCat, icon, hasRecentPost, isFeatured, isSelected) {
    return (
      "bizpin-" +
      (pinCat || "other") + "-" +
      (icon || "map-pin") +
      "-p" + (hasRecentPost ? "1" : "0") +
      "-f" + (isFeatured ? "1" : "0") +
      "-s" + (isSelected ? "1" : "0")
    );
  }

  /**
   * Generate a crisp SVG string for a business pin sprite.
   * Logical canvas: 64x64px (centered at 32,32) so 36px circle + social ring +
   * 1.15x/1.22x scale + drop shadow + top-right gold star badge never clip.
   */
  function buildPinSvgString(pinCat, iconName, hasRecentPost, isFeatured, isSelected) {
    var cfg = PIN_CATEGORIES[pinCat] || PIN_CATEGORIES.other;
    var fill = cfg.color;
    var iconPath = LUCIDE_PATHS[iconName] || LUCIDE_PATHS[cfg.defaultIcon] || LUCIDE_PATHS["map-pin"];

    var scale = isSelected ? 1.22 : (isFeatured ? 1.15 : 1.0);
    var r = 18 * scale; // 36px diameter at scale 1.0
    var cx = 32;
    var cy = 32;
    var strokeW = isSelected ? 3 : 2.5;
    var iconSize = 17 * scale;
    var iconX = cx - iconSize / 2;
    var iconY = cy - iconSize / 2;
    var gradId = "ig-" + pinCat + "-" + (isSelected ? "s" : "n");
    var shadowId = "sh-" + pinCat + "-" + (isSelected ? "s" : "n");

    var parts = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64">',
      "<defs>",
      '<filter id="' + shadowId + '" x="-30%" y="-30%" width="160%" height="160%">',
      '<feDropShadow dx="0" dy="2.2" stdDeviation="2.4" flood-color="#0f172a" flood-opacity="0.34"/>',
      "</filter>",
      '<linearGradient id="' + gradId + '" x1="0%" y1="100%" x2="100%" y2="0%">',
      '<stop offset="0%" stop-color="#F58529"/>',
      '<stop offset="38%" stop-color="#DD2A7B"/>',
      '<stop offset="70%" stop-color="#E1306C"/>',
      '<stop offset="100%" stop-color="#833AB4"/>',
      "</linearGradient>",
      "</defs>"
    ];

    // Active/Selected outer focus halo
    if (isSelected) {
      parts.push(
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 5.5).toFixed(2) + '" fill="rgba(217,249,51,0.34)" stroke="#111111" stroke-width="1.6"/>'
      );
    }

    // Active Social Post Instagram-style gradient ring (#E1306C)
    if (hasRecentPost) {
      parts.push(
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 3.4).toFixed(2) + '" fill="none" stroke="url(#' + gradId + ')" stroke-width="2.8"/>'
      );
    }

    // Main 36x36px circular pin with white border & subtle drop shadow
    parts.push(
      '<g filter="url(#' + shadowId + ')">',
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(2) + '" fill="' + fill + '" stroke="#FFFFFF" stroke-width="' + strokeW + '"/>',
      "</g>"
    );

    // Centered white Lucide icon
    parts.push(
      '<svg x="' + iconX.toFixed(2) + '" y="' + iconY.toFixed(2) + '" width="' + iconSize.toFixed(2) + '" height="' + iconSize.toFixed(2) + '" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">',
      iconPath,
      "</svg>"
    );

    // Boosted / Featured Tier: small gold star badge on top-right corner
    if (isFeatured) {
      var bx = cx + r * 0.72;
      var by = cy - r * 0.72;
      var br = isSelected ? 7.6 : 7.0;
      parts.push(
        '<circle cx="' + bx.toFixed(2) + '" cy="' + by.toFixed(2) + '" r="' + br.toFixed(2) + '" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.8"/>',
        '<path d="M0 -3.9 L1.15 -1.3 L3.9 -1.0 L1.8 0.85 L2.4 3.6 L0 2.15 L-2.4 3.6 L-1.8 0.85 L-3.9 -1.0 L-1.15 -1.3 Z" fill="#FFFFFF" transform="translate(' + bx.toFixed(2) + ',' + by.toFixed(2) + ')"/>'
      );
    }

    parts.push("</svg>");
    return parts.join("");
  }

  /**
   * Register a single pin image onto a MapLibre map instance (2x retina).
   */
  var pendingImages = {};
  function registerSinglePinImage(map, key, pinCat, iconName, hasRecentPost, isFeatured, isSelected) {
    if (!map || !map.hasImage || map.hasImage(key) || pendingImages[key]) return;
    pendingImages[key] = true;

    var svg = buildPinSvgString(pinCat, iconName, hasRecentPost, isFeatured, isSelected);
    var img = new Image(128, 128);
    img.onload = function () {
      delete pendingImages[key];
      try {
        if (map.hasImage && !map.hasImage(key)) {
          map.addImage(key, img, { pixelRatio: 2 });
        }
      } catch (e) {}
    };
    img.onerror = function () {
      delete pendingImages[key];
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /**
   * Parse a `bizpin-<cat>-<icon>-p0|1-f0|1-s0|1` key and register it on demand.
   */
  function handleMissingPinImage(map, id) {
    if (!id || id.indexOf("bizpin-") !== 0) return false;
    var m = id.match(/^bizpin-([a-z]+)-([a-z0-9-]+)-p([01])-f([01])-s([01])$/);
    if (!m) return false;
    registerSinglePinImage(map, id, m[1], m[2], m[3] === "1", m[4] === "1", m[5] === "1");
    return true;
  }

  /**
   * Pre-register common base pin variants for instant rendering on style load.
   */
  function preRegisterPinImages(map) {
    pendingImages = {};
    var combos = [
      ["food", "utensils"],
      ["food", "coffee"],
      ["retail", "shopping-bag"],
      ["retail", "store"],
      ["beauty", "scissors"],
      ["beauty", "sparkles"],
      ["health", "cross"],
      ["health", "dumbbell"],
      ["services", "wrench"],
      ["services", "car"],
      ["events", "ticket"],
      ["events", "music"],
      ["other", "map-pin"]
    ];
    combos.forEach(function (pair) {
      var cat = pair[0], icon = pair[1];
      [false, true].forEach(function (hasPost) {
        [false, true].forEach(function (isFeat) {
          var key = getPinImageKey(cat, icon, hasPost, isFeat, false);
          registerSinglePinImage(map, key, cat, icon, hasPost, isFeat, false);
        });
      });
    });
  }

  /**
   * Render a matching HTML circular category pin badge for popups, preview cards,
   * and nearby list chips (reuses the exact Lucide icon & category color).
   */
  function renderPinBadgeHtml(shop, sizePx) {
    var cfg = getCategoryPinConfig(shop);
    var size = sizePx || 36;
    var iconPx = Math.round(size * 0.5);
    var iconPath = LUCIDE_PATHS[cfg.icon] || LUCIDE_PATHS["map-pin"];
    var hasPost = Boolean(shop && shop.hasRecentPost);
    var isFeat = Boolean(shop && shop.isFeatured);
    var isClosed = Boolean(shop && shop.openNow === false);

    var ringClass = hasPost ? " biz-pin-badge--social" : "";
    var closedStyle = isClosed ? "opacity:0.55;" : "";
    var starHtml = isFeat
      ? '<span class="biz-pin-star" title="Featured business" aria-label="Featured">★</span>'
      : "";

    return (
      '<span class="biz-pin-badge' + ringClass + '" style="width:' + size + "px;height:" + size + "px;background:" + cfg.color + ";" + closedStyle + '">' +
        '<svg width="' + iconPx + '" height="' + iconPx + '" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          iconPath +
        "</svg>" +
        starHtml +
      "</span>"
    );
  }

  /**
   * Build a realistic latest social post preview for businesses with hasRecentPost === true
   * if one is not already provided by the backend.
   */
  function deriveDiscoveryState(shop) {
    var cfg = getCategoryPinConfig(shop);
    var isFeatured = Boolean(shop.isFeatured || shop.featured);
    var hasRecentPost = typeof shop.hasRecentPost === "boolean"
      ? shop.hasRecentPost
      : Boolean(isFeatured || shop.verified);
    var isOpen = typeof shop.isOpen === "boolean"
      ? shop.isOpen
      : (shop.openNow !== false);

    var latestPost = shop.latestPost || null;
    if (hasRecentPost && !latestPost) {
      var name = shop.name || "This business";
      var byCat = {
        food: { tag: "Fresh Today", timeAgo: "2h ago", text: "Freshly prepared Mauritian specials & daily treats ready for pickup or dine-in at " + name + "." },
        retail: { tag: "New Arrivals", timeAgo: "3h ago", text: "New in-store arrivals & weekend offers now available at " + name + " — message us on WhatsApp to reserve." },
        beauty: { tag: "Slots Open", timeAgo: "1h ago", text: "Same-day beauty & self-care appointments open today at " + name + ". Book your slot in 2 taps!" },
        health: { tag: "Wellness Update", timeAgo: "4h ago", text: "Open for consultations & wellness sessions today at " + name + ". Walk-ins & bookings welcome." },
        services: { tag: "Fast Dispatch", timeAgo: "2h ago", text: "Island-wide team available today — fast quotes & reliable service from " + name + "." },
        events: { tag: "This Weekend", timeAgo: "5h ago", text: "Upcoming sessions & weekend spots now open at " + name + ". Reserve early!" },
        other: { tag: "Promo Live", timeAgo: "3h ago", text: "Check out our latest updates, prices & direct WhatsApp ordering at " + name + "." }
      };
      latestPost = byCat[cfg.pinCat] || byCat.other;
    }

    return {
      pinCat: cfg.pinCat,
      pinCatLabel: cfg.label,
      pinColor: cfg.color,
      pinIcon: cfg.icon,
      isFeatured: isFeatured,
      hasRecentPost: hasRecentPost,
      isOpen: isOpen,
      latestPost: latestPost
    };
  }

  global.BizMapPins = {
    PIN_CATEGORIES: PIN_CATEGORIES,
    LUCIDE_PATHS: LUCIDE_PATHS,
    getCategoryPinConfig: getCategoryPinConfig,
    getPinImageKey: getPinImageKey,
    buildPinSvgString: buildPinSvgString,
    preRegisterPinImages: preRegisterPinImages,
    handleMissingPinImage: handleMissingPinImage,
    renderPinBadgeHtml: renderPinBadgeHtml,
    deriveDiscoveryState: deriveDiscoveryState
  };
})(window);
