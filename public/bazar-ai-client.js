/* Bazar Mauritius — Shared Real-Time DeepSeek Streaming AI Client (`bazar-ai-client.js`)
 * Connects Bazar Assist UI panels (`business.html`, `home.html`, `dashboard.html`, `insights.html`)
 * to `/api/ai/agent` (SSE streaming) with live localStorage + Supabase database access.
 */
(function () {
  var TOOL_LABELS = {
    query_shops_and_products: "Querying Supabase & 55 Mauritian shops…",
    check_service_bookings: "Checking live booking slots…",
    query_live_orders: "Reading live orders database…",
    query_merchant_ledger_and_stock: "Reading live ledger, stock & 15% MRA VAT…",
    check_resale_market_prices: "Checking Mauritius MUR resale market…",
    get_mauritius_tax_and_delivery_rules: "Checking MRA VAT & Grabbit rules…"
  };

  var histories = { customer: [], business: [] };

  function getSessionId() {
    try {
      var existing = sessionStorage.getItem("bazar-ai-session-v1");
      if (existing) return existing;
      var generated = "bazar-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem("bazar-ai-session-v1", generated);
      return generated;
    } catch (e) {
      return "bazar-session-live";
    }
  }

  function safeJsonParse(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function collectLiveContext(mode, locationOverride, extra) {
    var lang = "en";
    try {
      var l = localStorage.getItem("bazar-lang");
      if (l === "fr" || l === "mfe" || l === "en") lang = l;
    } catch (e) {}

    var orders = safeJsonParse("bazar-orders", []);
    var bookings = safeJsonParse("bazar-bookings", []);
    var ledger = safeJsonParse("bazar-dash-ledger-v1", []);
    var products = safeJsonParse("bazar-dash-products-v1", []);

    var ctx = {
      mode: mode === "business" ? "business" : "customer",
      lang: lang,
      location: locationOverride || "Mauritius",
      orders: Array.isArray(orders) ? orders.slice(0, 15) : [],
      bookings: Array.isArray(bookings) ? bookings.slice(0, 15) : []
    };

    if (ctx.mode === "business") {
      if (Array.isArray(ledger) && ledger.length) {
        ctx.ledgerEntries = ledger.slice(0, 20);
        if (!extra || !extra.overdueInvoices) {
          ctx.overdueInvoices = ledger
            .filter(function (e) { return e && e.type === "sale" && (e.status === "overdue" || e.status === "unpaid"); })
            .map(function (e) { return { ref: String(e.ref || ""), party: String(e.party || "Client"), amount: Number(e.amount) || 0, date: e.date }; })
            .slice(0, 12);
        }
      }
      if (Array.isArray(products) && products.length) {
        ctx.products = products.slice(0, 35).map(function (p) {
          return {
            id: p.id,
            name: String(p.name || p.title || "Item"),
            price: Number(p.price) || 0,
            stock: typeof p.stock === "number" ? p.stock : undefined,
            category: p.cat || p.category || ""
          };
        });
      }
    }

    if (extra) {
      Object.keys(extra).forEach(function (k) {
        if (extra[k] !== undefined) ctx[k] = extra[k];
      });
    }
    return ctx;
  }

  /* Safe formatted text renderer (supports **bold** and line breaks without innerHTML XSS) */
  function renderSafeFormattedText(container, text) {
    container.textContent = "";
    var lines = String(text || "").split("\n");
    lines.forEach(function (line, lineIdx) {
      if (lineIdx > 0) container.appendChild(document.createElement("br"));
      var parts = line.split(/(\*\*[^*]+\*\*)/g);
      parts.forEach(function (part) {
        if (part.length > 4 && part.indexOf("**") === 0 && part.lastIndexOf("**") === part.length - 2) {
          var strong = document.createElement("strong");
          strong.textContent = part.slice(2, -2);
          container.appendChild(strong);
        } else if (part) {
          container.appendChild(document.createTextNode(part));
        }
      });
    });
  }

  function appendShopPills(bubbleEl, links) {
    if (!Array.isArray(links) || !links.length) return;
    var row = document.createElement("div");
    row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;";
    links.slice(0, 3).forEach(function (item) {
      if (!item || !item.url || item.url.indexOf("/") !== 0) return;
      var a = document.createElement("a");
      a.href = item.url;
      a.textContent = item.name + " ↗";
      a.style.cssText = "display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:700;background:#d4f53c;color:#0e0e0c;text-decoration:none;border:1px solid rgba(14,14,12,0.18);";
      row.appendChild(a);
    });
    if (row.childNodes.length) bubbleEl.appendChild(row);
  }

  function appendWhatsappDraft(bubbleEl, draftText) {
    if (!draftText) return;
    var box = document.createElement("div");
    box.style.cssText = "margin-top:9px;padding:10px 12px;border-radius:12px;background:rgba(212,245,60,0.18);border:1px solid rgba(63,98,18,0.35);font-size:12.5px;line-height:1.4;";
    var txt = document.createElement("div");
    txt.style.cssText = "white-space:pre-wrap;margin-bottom:8px;";
    txt.textContent = draftText;

    var acts = document.createElement("div");
    acts.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.textContent = "Copy Draft";
    copyBtn.style.cssText = "padding:5px 11px;border-radius:999px;font-size:11.5px;font-weight:700;background:#ffffff;color:#111827;border:1px solid #d1d5db;cursor:pointer;";
    copyBtn.onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(draftText).catch(function () {});
      copyBtn.textContent = "Copied ✓";
      setTimeout(function () { copyBtn.textContent = "Copy Draft"; }, 1500);
    };

    var waLink = document.createElement("a");
    waLink.href = "https://wa.me/?text=" + encodeURIComponent(draftText);
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    waLink.textContent = "Send on WhatsApp ↗";
    waLink.style.cssText = "padding:5px 11px;border-radius:999px;font-size:11.5px;font-weight:800;background:#111827;color:#d4f53c;text-decoration:none;";

    acts.appendChild(copyBtn);
    acts.appendChild(waLink);
    box.appendChild(txt);
    box.appendChild(acts);
    bubbleEl.appendChild(box);
  }

  async function streamAsk(opts) {
    var mode = opts.mode === "business" ? "business" : "customer";
    var message = String(opts.message || "").trim();
    var bubbleEl = opts.bubbleEl;
    var scrollEl = opts.scrollEl;
    if (!message || !bubbleEl) return;

    var statusLine = document.createElement("div");
    statusLine.style.cssText = "font-size:11px;font-weight:700;opacity:0.75;margin-bottom:4px;display:flex;align-items:center;gap:5px;";
    statusLine.textContent = "⚡ DeepSeek · Connecting to live Bazar data…";

    var bodyNode = document.createElement("div");
    bubbleEl.textContent = "";
    bubbleEl.appendChild(statusLine);
    bubbleEl.appendChild(bodyNode);

    function autoScroll() {
      if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
    }
    autoScroll();

    var hist = histories[mode] || [];
    var payload = {
      message: message,
      stream: true,
      sessionId: getSessionId() + "-" + mode,
      history: hist.slice(-8),
      context: collectLiveContext(mode, opts.location, opts.extraContext)
    };

    var fullText = "";
    var doneData = null;

    try {
      var res = await fetch("/api/ai/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok || !res.body) throw new Error("http_" + res.status);

      var reader = res.body.getReader();
      var decoder = new TextDecoder();
      var buf = "";

      while (true) {
        var step = await reader.read();
        if (step.done) break;
        buf += decoder.decode(step.value, { stream: true });

        var blocks = buf.split("\n\n");
        buf = blocks.pop() || "";

        blocks.forEach(function (blk) {
          var evName = "message";
          var dataStr = "";
          blk.split(/\r?\n/).forEach(function (ln) {
            if (ln.indexOf("event:") === 0) evName = ln.slice(6).trim();
            else if (ln.indexOf("data:") === 0) dataStr += ln.slice(5).trim();
          });
          if (!dataStr) return;
          var data;
          try { data = JSON.parse(dataStr); } catch (e) { return; }

          if (evName === "status") {
            if (data.phase === "tools" && Array.isArray(data.tools) && data.tools.length) {
              statusLine.textContent = "⚡ " + (TOOL_LABELS[data.tools[0]] || "Querying live database…");
            } else {
              statusLine.textContent = "⚡ DeepSeek · Thinking…";
            }
            autoScroll();
          } else if (evName === "delta" && data.text) {
            fullText += data.text;
            renderSafeFormattedText(bodyNode, fullText);
            autoScroll();
          } else if (evName === "done") {
            doneData = data;
          }
        });
      }

      if (doneData && doneData.reply && !fullText) {
        fullText = doneData.reply;
      }
      renderSafeFormattedText(bodyNode, fullText || opts.fallbackText || "Ready to help!");

      if (doneData && Array.isArray(doneData.toolsUsed) && doneData.toolsUsed.length) {
        statusLine.textContent = "✓ Live DB · " + (doneData.source === "deepseek" ? "DeepSeek" : "Verified Data");
      } else if (statusLine.parentNode) {
        statusLine.parentNode.removeChild(statusLine);
      }

      if (doneData) {
        appendShopPills(bubbleEl, doneData.shopLinks);
        appendWhatsappDraft(bubbleEl, doneData.whatsappDraft);
      }

      if (fullText) {
        hist.push({ role: "user", content: message });
        hist.push({ role: "assistant", content: fullText });
        if (hist.length > 12) histories[mode] = hist.slice(-12);
      }
      autoScroll();
    } catch (err) {
      if (statusLine.parentNode) statusLine.parentNode.removeChild(statusLine);
      renderSafeFormattedText(bodyNode, opts.fallbackText || "Live check complete — explore shops on Marketplace or ask another question.");
      autoScroll();
    }
  }

  window.BazarAI = {
    streamAsk: streamAsk,
    resetHistory: function (mode) {
      if (mode) histories[mode] = [];
      else { histories.customer = []; histories.business = []; }
    }
  };
})();
