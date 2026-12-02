/* BizConnect Mauritius — Shared Intelligent AI Client, Voice Transcription & Brand Icons (`bizconnect-ai-client.js`)
 * Connects Koudeme AI UI panels (`business.html`, `home.html`, `dashboard.html`, `insights.html`)
 * to `/api/ai/agent` (SSE streaming) with simple, human-friendly formatting, voice input, and colored icons.
 */
(function () {
  var TOOL_LABELS = {
    query_shops_and_products: "✨ Finding the best Mauritian shops for you…",
    check_service_bookings: "🗓️ Checking open appointment times…",
    query_live_orders: "📦 Checking your latest orders…",
    query_merchant_ledger_and_stock: "📊 Checking your sales, bills & stock…",
    check_resale_market_prices: "🏷️ Comparing Mauritius second-hand prices…",
    get_mauritius_tax_and_delivery_rules: "🧾 Checking VAT & delivery details…"
  };

  /* Crisp Colored High-UI SVG Icons (WhatsApp, Call, Directions, Facebook, Location, Voice Mic) */
  var ICONS = {
    whatsapp:
      '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true" style="flex:none;display:inline-block;vertical-align:middle;">' +
        '<circle cx="16" cy="16" r="15" fill="#25D366"/>' +
        '<path d="M16.1 7.2c-4.8 0-8.7 3.9-8.7 8.7 0 1.5.4 3 1.2 4.3L7.3 24.8l4.8-1.3c1.3.7 2.7 1.1 4.1 1.1 4.8 0 8.7-3.9 8.7-8.7s-3.9-8.7-8.8-8.7Zm5.1 12.3c-.2.6-1.2 1.1-1.7 1.2-.5.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1.1-1.4-1.1-2.7 0-1.3.7-1.9.9-2.2.2-.3.5-.3.7-.3h.5c.2 0 .4-.1.6.4.2.5.7 1.8.8 1.9.1.1.1.3 0 .5-.1.2-.2.3-.3.5-.2.2-.3.4-.5.5-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.2.7-.1.3.1 1.8.8 2.1 1 .3.2.5.2.6.4.1.1.1.7-.1 1.3Z" fill="#FFFFFF"/>' +
      '</svg>',
    call:
      '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true" style="flex:none;display:inline-block;vertical-align:middle;">' +
        '<circle cx="16" cy="16" r="15" fill="#0EA5E9"/>' +
        '<path d="M21.8 18.9c-.8-.4-1.7-.8-2.4-.3l-.9 1.1c-.2.2-.5.3-.9.1-1.6-.8-3.1-2.2-3.9-3.9-.2-.4-.1-.7.1-.9l1.1-.9c.5-.7.1-1.6-.3-2.4l-.8-1.5c-.4-.8-1.2-1-2-.7-.9.4-1.8 1.2-1.9 2.2-.3 2.5 1.1 5.4 3.4 7.7 2.3 2.3 5.2 3.7 7.7 3.4 1-.1 1.8-1 2.2-1.9.3-.8.1-1.6-.7-2l-1.5-.8Z" fill="#FFFFFF"/>' +
      '</svg>',
    directions:
      '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true" style="flex:none;display:inline-block;vertical-align:middle;">' +
        '<rect x="16" y="2.2" width="19.5" height="19.5" rx="4.2" transform="rotate(45 16 2.2)" fill="#2563EB"/>' +
        '<path d="M13 19v-3.2c0-1.3 1-2.3 2.3-2.3h4.2M17.2 11l2.5 2.5-2.5 2.5" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>',
    facebook:
      '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true" style="flex:none;display:inline-block;vertical-align:middle;">' +
        '<circle cx="16" cy="16" r="15" fill="#1877F2"/>' +
        '<path d="M19.8 17.2l.5-3.4h-3.2v-2.2c0-.9.5-1.8 1.9-1.8h1.5V6.9s-1.3-.2-2.6-.2c-2.7 0-4.4 1.6-4.4 4.6v2.5h-3v3.4h3v8.3h3.6v-8.3h2.7Z" fill="#FFFFFF"/>' +
      '</svg>',
    location:
      '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true" style="flex:none;display:inline-block;vertical-align:middle;">' +
        '<circle cx="16" cy="16" r="15" fill="#FEE2E2"/>' +
        '<path d="M16 24.5s6.5-5.6 6.5-10.3a6.5 6.5 0 1 0-13 0c0 4.7 6.5 10.3 6.5 10.3Z" fill="#EF4444"/>' +
        '<circle cx="16" cy="14" r="2.5" fill="#FFFFFF"/>' +
      '</svg>',
    mic:
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>' +
        '<path d="M19 10v2a7 7 0 0 1-14 0v-2"/>' +
        '<line x1="12" x2="12" y1="19" y2="22"/>' +
      '</svg>'
  };

  window.BizConnectIcons = ICONS;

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
    var shopSuffix = "";
    try {
      var sid = localStorage.getItem("bazar-dash-shop");
      if (sid) shopSuffix = ":" + sid;
    } catch (e) {}
    var ledger = safeJsonParse("bazar-dash-ledger-v1" + shopSuffix, null);
    if (!Array.isArray(ledger) || !ledger.length) ledger = safeJsonParse("bazar-dash-ledger-v1", []);
    var products = safeJsonParse("bazar-dash-products-v1" + shopSuffix, null);
    if (!Array.isArray(products) || !products.length) products = safeJsonParse("bazar-dash-products-v1", []);

    var shareNumbers = true;
    try {
      if (localStorage.getItem("bazar-ai-share-numbers") === "false") shareNumbers = false;
    } catch (e) {}

    var ctx = {
      mode: mode === "business" ? "business" : "customer",
      lang: lang,
      location: locationOverride || "Mauritius",
      shareNumbers: shareNumbers,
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

  /* Clean, jargon-free text sanitizer + line-by-line spaced DOM renderer */
  function humanizeAiText(raw) {
    var txt = String(raw || "")
      .replace(/\bDeepSeek\b/gi, "Koudeme AI")
      .replace(/✓?\s*Live DB\s*·\s*(?:Verified Data|Koudeme AI)/gi, "")
      .replace(/^Live check for ([^:]+):\s*/i, "👋 Quick summary for **$1**:\n")
      .replace(/\bSKU\(s\)/gi, "items")
      .replace(/\bSKUs\b/gi, "items")
      .replace(/\bSKU\b/gi, "item")
      .replace(/\boverdue receivables\b/gi, "unpaid bills")
      .trim();
    return txt;
  }

  /* Safe formatted text renderer — spaces each line cleanly with comfortable breathing room */
  function renderSafeFormattedText(container, text) {
    container.textContent = "";
    container.style.cssText = "display:flex;flex-direction:column;gap:6px;line-height:1.48;";
    var cleaned = humanizeAiText(text);
    var lines = cleaned.split(/\r?\n/);

    lines.forEach(function (rawLine) {
      var line = rawLine.trim();
      if (!line) return;
      // Skip markdown table divider rows (e.g. |---|---|)
      if (/^\|?[\s:-]+\|[\s|:-]*$/.test(line)) return;
      // Convert markdown table rows (| a | b |) into clean readable lines
      if (line.indexOf("|") === 0 && line.lastIndexOf("|") > 0) {
        line = line.replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); }).filter(Boolean).join(" · ");
        if (!line) return;
      }
      // Render markdown headings cleanly as bold section headers
      var isHeading = /^#{1,4}\s+/.test(line);
      if (isHeading) {
        line = line.replace(/^#{1,4}\s+/, "");
      } else {
        // Clean markdown bullet prefixes while keeping emojis
        line = line.replace(/^[-*]\s+/, "");
      }
      var row = document.createElement("div");
      row.style.cssText = isHeading
        ? "word-break:break-word;font-weight:800;margin-top:4px;"
        : "word-break:break-word;";
      var parts = line.split(/(\*\*[^*]+\*\*)/g);
      parts.forEach(function (part) {
        if (part.length > 4 && part.indexOf("**") === 0 && part.lastIndexOf("**") === part.length - 2) {
          var strong = document.createElement("strong");
          strong.textContent = part.slice(2, -2);
          row.appendChild(strong);
        } else if (part) {
          row.appendChild(document.createTextNode(part));
        }
      });
      container.appendChild(row);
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
      a.textContent = "🛍️ " + item.name + " ↗";
      a.style.cssText = "display:inline-flex;align-items:center;gap:4px;padding:5px 11px;border-radius:999px;font-size:11.5px;font-weight:700;background:#d4f53c;color:#0e0e0c;text-decoration:none;border:1px solid rgba(14,14,12,0.16);";
      row.appendChild(a);
    });
    if (row.childNodes.length) bubbleEl.appendChild(row);
  }

  function appendWhatsappDraft(bubbleEl, draftText) {
    if (!draftText) return;
    var box = document.createElement("div");
    box.style.cssText = "margin-top:9px;padding:10px 12px;border-radius:14px;background:rgba(212,245,60,0.18);border:1px solid rgba(63,98,18,0.32);font-size:12.5px;line-height:1.45;";
    var txt = document.createElement("div");
    txt.style.cssText = "white-space:pre-wrap;margin-bottom:8px;";
    txt.textContent = draftText;

    var acts = document.createElement("div");
    acts.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;align-items:center;";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.textContent = "📋 Copy Message";
    copyBtn.style.cssText = "padding:6px 12px;border-radius:999px;font-size:11.5px;font-weight:700;background:#ffffff;color:#111827;border:1px solid #d1d5db;cursor:pointer;";
    copyBtn.onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(draftText).catch(function () {});
      copyBtn.textContent = "✓ Copied!";
      setTimeout(function () { copyBtn.textContent = "📋 Copy Message"; }, 1500);
    };

    var waLink = document.createElement("a");
    waLink.href = "https://wa.me/?text=" + encodeURIComponent(draftText);
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    waLink.innerHTML = ICONS.whatsapp + " <span>Send on WhatsApp</span>";
    waLink.style.cssText = "display:inline-flex;align-items:center;gap:6px;padding:5px 12px 5px 8px;border-radius:999px;font-size:11.5px;font-weight:800;background:#111827;color:#d4f53c;text-decoration:none;";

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
    statusLine.style.cssText = "font-size:11.5px;font-weight:600;color:var(--muted,#4b5563);display:flex;align-items:center;gap:6px;";
    statusLine.textContent = mode === "business" ? "✨ Checking your shop…" : "✨ Looking right now…";

    var bodyNode = document.createElement("div");
    bubbleEl.textContent = "";
    bubbleEl.appendChild(statusLine);
    bubbleEl.appendChild(bodyNode);

    function removeStatusCleanly() {
      if (statusLine && statusLine.parentNode) {
        statusLine.parentNode.removeChild(statusLine);
      }
    }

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
    var rafPending = false;

    function scheduleRender() {
      if (rafPending) return;
      rafPending = true;
      var run = function () {
        rafPending = false;
        renderSafeFormattedText(bodyNode, fullText);
        autoScroll();
      };
      if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(run);
      } else {
        run();
      }
    }

    var ac = typeof AbortController === "function" ? new AbortController() : null;
    var reqTimer = ac ? setTimeout(function () { ac.abort(); }, 22000) : null;

    try {
      var res = await fetch("/api/ai/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ac ? ac.signal : undefined
      });
      if (reqTimer) { clearTimeout(reqTimer); reqTimer = null; }

      if (!res.ok || !res.body) {
        var httpErr = new Error("http_" + res.status);
        httpErr.status = res.status;
        throw httpErr;
      }

      var reader = res.body.getReader();
      var decoder = new TextDecoder();
      var buf = "";

      while (true) {
        var step = await reader.read();
        if (step.done) break;
        buf += decoder.decode(step.value, { stream: true });

        var blocks = buf.split(/\r?\n\r?\n/);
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
              statusLine.textContent = TOOL_LABELS[data.tools[0]] || "✨ Checking live data…";
            } else {
              statusLine.textContent = "✨ Koudeme AI is replying…";
            }
            autoScroll();
          } else if (evName === "delta" && data.text) {
            removeStatusCleanly();
            fullText += data.text;
            scheduleRender();
          } else if (evName === "done") {
            doneData = data;
          }
        });
      }

      removeStatusCleanly();

      if (doneData && doneData.reply && !fullText) {
        fullText = doneData.reply;
      }
      renderSafeFormattedText(bodyNode, fullText || opts.fallbackText || "👋 Ready to help!");

      if (doneData) {
        appendShopPills(bubbleEl, doneData.shopLinks);
        appendWhatsappDraft(bubbleEl, doneData.whatsappDraft);
      }

      // Offline answers are not real AI turns: keeping them in the history made the
      // model (once back) repeat the same canned text.
      var isOffline = doneData && doneData.source === "live-db-fallback";
      if (fullText && !isOffline) {
        hist.push({ role: "user", content: message });
        hist.push({ role: "assistant", content: fullText });
        if (hist.length > 12) histories[mode] = hist.slice(-12);
      }
      autoScroll();
    } catch (err) {
      if (reqTimer) { clearTimeout(reqTimer); reqTimer = null; }
      removeStatusCleanly();
      var defaultMsg = err && err.status === 429
        ? "⏳ Koudeme AI is getting a lot of questions right now. Please wait a moment and ask again."
        : "👋 I can help with Mauritian shops, 2-tap bookings, stock, sales, or 15% MRA VAT. Try asking a specific question!";
      renderSafeFormattedText(bodyNode, opts.fallbackText ? opts.fallbackText : defaultMsg);
      autoScroll();
    }
  }

  /* ═════════ Shared Voice Recording & Live Transcription Tool (`window.BizConnectVoice`) ═════════ */
  var activeVoiceSession = null;

  function ensureVoiceStyles() {
    if (document.getElementById("bazar-voice-styles")) return;
    var st = document.createElement("style");
    st.id = "bazar-voice-styles";
    st.textContent =
      "@keyframes bazarMicPulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,0.45);}50%{box-shadow:0 0 0 8px rgba(239,68,68,0);}}" +
      ".bazar-mic-btn{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:999px;border:1px solid var(--line,#e5e7eb);background:var(--cream,#f3f4f6);color:var(--black,#111827);cursor:pointer;flex:none;transition:background .15s,color .15s,transform .15s;}" +
      ".bazar-mic-btn:hover{background:#d4f53c;color:#0e0e0c;border-color:#0e0e0c;}" +
      ".bazar-mic-btn.recording{background:#ef4444 !important;color:#ffffff !important;border-color:#ef4444 !important;animation:bazarMicPulse 1.2s infinite;}" +
      ".bazar-voice-toast{position:fixed;left:50%;bottom:calc(var(--tab-bar,64px) + 22px);transform:translateX(-50%);z-index:9999;background:#111827;color:#ffffff;border:1.5px solid #d4f53c;padding:9px 16px;border-radius:999px;font-size:12.5px;font-weight:700;display:flex;align-items:center;gap:9px;box-shadow:0 14px 32px rgba(0,0,0,0.28);max-width:90vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      ".bazar-voice-dot{width:9px;height:9px;border-radius:999px;background:#ef4444;flex:none;animation:bazarMicPulse 1s infinite;}";
    document.head.appendChild(st);
  }

  function showVoiceToast(text, isListening) {
    ensureVoiceStyles();
    var el = document.getElementById("bazar-voice-live-toast");
    if (!text) {
      if (el && el.parentNode) el.parentNode.removeChild(el);
      return;
    }
    if (!el) {
      el = document.createElement("div");
      el.id = "bazar-voice-live-toast";
      el.className = "bazar-voice-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.innerHTML = (isListening ? '<span class="bazar-voice-dot"></span>' : '<span>✨</span>') + "<span></span>";
    el.lastChild.textContent = text;
  }

  function stopActiveVoice() {
    if (!activeVoiceSession) return;
    var s = activeVoiceSession;
    activeVoiceSession = null;
    if (s.btn) s.btn.classList.remove("recording");
    if (s.recognition) {
      try { s.recognition.stop(); } catch (e) {}
    }
    if (s.recorder && s.recorder.state !== "inactive") {
      try { s.recorder.stop(); } catch (e) {}
    }
    if (s.stream) {
      try { s.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    }
    showVoiceToast("", false);
  }

  function toggleVoiceTranscription(btn, inputEl, onComplete) {
    ensureVoiceStyles();
    if (typeof inputEl === "string") inputEl = document.getElementById(inputEl);
    if (!inputEl) return;

    if (activeVoiceSession && activeVoiceSession.btn === btn) {
      stopActiveVoice();
      return;
    }
    stopActiveVoice();

    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var lang = "en-US";
    try {
      var savedLang = localStorage.getItem("bazar-lang");
      if (savedLang === "fr") lang = "fr-FR";
      else if (savedLang === "mfe") lang = "fr-FR";
    } catch (e) {}

    if (SR) {
      var rec = new SR();
      rec.lang = lang;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      var baseText = inputEl.value ? inputEl.value.trim() + " " : "";
      var finalCaptured = "";

      activeVoiceSession = { btn: btn, recognition: rec };
      if (btn) btn.classList.add("recording");
      showVoiceToast("🎙️ Listening… speak now (tap mic to finish)", true);

      rec.onresult = function (ev) {
        var interim = "";
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var t = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) finalCaptured += t + " ";
          else interim += t;
        }
        var combined = (baseText + finalCaptured + interim).trim();
        inputEl.value = combined;
        inputEl.dispatchEvent(new Event("input", { bubbles: true }));
        if (combined) {
          showVoiceToast("🎙️ “" + combined.slice(-52) + "”", true);
        }
      };

      rec.onerror = function (ev) {
        var msg = ev && ev.error === "not-allowed"
          ? "Allow microphone access in your browser to use voice input"
          : "Couldn't hear clearly — tap the mic to try again";
        stopActiveVoice();
        showVoiceToast(msg, false);
        setTimeout(function () { showVoiceToast("", false); }, 2600);
      };

      rec.onend = function () {
        var wasActive = activeVoiceSession && activeVoiceSession.recognition === rec;
        if (wasActive) {
          if (btn) btn.classList.remove("recording");
          activeVoiceSession = null;
        }
        var resultText = (inputEl.value || "").trim();
        if (resultText && finalCaptured.trim()) {
          showVoiceToast("✓ Transcribed: “" + finalCaptured.trim().slice(0, 44) + "”", false);
          setTimeout(function () { showVoiceToast("", false); }, 1800);
          if (typeof onComplete === "function") onComplete(resultText);
        } else {
          showVoiceToast("", false);
        }
      };

      try {
        rec.start();
      } catch (e) {
        stopActiveVoice();
      }
      return;
    }

    // Fallback when browser lacks Web Speech API: record audio via MediaRecorder & focus input
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var recorder = typeof MediaRecorder !== "undefined" ? new MediaRecorder(stream) : null;
        activeVoiceSession = { btn: btn, recorder: recorder, stream: stream };
        if (btn) btn.classList.add("recording");
        showVoiceToast("🎙️ Recording voice… tap mic again when done", true);
        if (recorder) {
          recorder.onstop = function () {
            stream.getTracks().forEach(function (t) { t.stop(); });
            inputEl.focus();
            showVoiceToast("✓ Audio captured — browser speech-to-text requires Chrome/Edge/Safari", false);
            setTimeout(function () { showVoiceToast("", false); }, 2800);
          };
          recorder.start();
        }
      }).catch(function () {
        showVoiceToast("Allow microphone permission to record voice", false);
        setTimeout(function () { showVoiceToast("", false); }, 2600);
      });
    } else {
      inputEl.focus();
      showVoiceToast("Voice transcription works best in Chrome, Safari, or Edge", false);
      setTimeout(function () { showVoiceToast("", false); }, 2600);
    }
  }

  /* ───── Draggable Koudeme AI Launcher (touch + mouse + keyboard) ───── */
  var LAUNCH_POS_KEY = "bazar-ai-launch-pos";
  var liveAnnouncer = null;
  var announceTimer = null;

  function ensureLiveAnnouncer() {
    if (liveAnnouncer && document.body && document.body.contains(liveAnnouncer)) return liveAnnouncer;
    if (!document.body) return null;
    liveAnnouncer = document.createElement("div");
    liveAnnouncer.className = "ai-sr-live";
    liveAnnouncer.setAttribute("aria-live", "polite");
    liveAnnouncer.setAttribute("aria-atomic", "true");
    document.body.appendChild(liveAnnouncer);
    return liveAnnouncer;
  }

  function announceMove(text) {
    var el = ensureLiveAnnouncer();
    if (!el) return;
    el.textContent = text;
    if (announceTimer) clearTimeout(announceTimer);
    announceTimer = setTimeout(function () {
      if (liveAnnouncer) liveAnnouncer.textContent = "";
    }, 1000);
  }

  function makeAiLauncherDraggable(el) {
    if (!el || el.dataset.aiDraggableInit === "1") return;
    el.dataset.aiDraggableInit = "1";
    el.classList.add("ai-launch--draggable");
    if (!el.getAttribute("title")) {
      el.setAttribute("title", "Koudeme AI (drag or use arrow keys to move)");
    }
    ensureLiveAnnouncer();

    var PAD = 8;
    var DRAG_THRESHOLD = 6;
    var activePointerId = null;
    var isDragging = false;
    var suppressClick = false;
    var startX = 0;
    var startY = 0;
    var offsetX = 0;
    var offsetY = 0;
    var baseLeft = 0;
    var baseTop = 0;
    var currentLeft = 0;
    var currentTop = 0;

    function getBounds() {
      var vw = window.innerWidth || document.documentElement.clientWidth || 360;
      var vh = window.innerHeight || document.documentElement.clientHeight || 640;
      var w = el.offsetWidth || 68;
      var h = el.offsetHeight || 68;
      return {
        minLeft: PAD,
        minTop: PAD,
        maxLeft: Math.max(PAD, vw - w - PAD),
        maxTop: Math.max(PAD, vh - h - PAD)
      };
    }

    function clampPos(left, top) {
      var b = getBounds();
      return {
        left: Math.max(b.minLeft, Math.min(left, b.maxLeft)),
        top: Math.max(b.minTop, Math.min(top, b.maxTop)),
        bounds: b
      };
    }

    function commitPosition(left, top, persist) {
      var c = clampPos(left, top);
      el.classList.add("ai-launch--moved");
      el.style.left = Math.round(c.left) + "px";
      el.style.top = Math.round(c.top) + "px";
      el.style.transform = "";
      currentLeft = c.left;
      currentTop = c.top;
      if (persist) {
        try {
          var spanX = Math.max(1, c.bounds.maxLeft - c.bounds.minLeft);
          var spanY = Math.max(1, c.bounds.maxTop - c.bounds.minTop);
          localStorage.setItem(LAUNCH_POS_KEY, JSON.stringify({
            rx: (c.left - c.bounds.minLeft) / spanX,
            ry: (c.top - c.bounds.minTop) / spanY
          }));
        } catch (e) {}
      }
      return c;
    }

    function restoreSavedPosition() {
      try {
        var raw = localStorage.getItem(LAUNCH_POS_KEY);
        if (!raw) return;
        var saved = JSON.parse(raw);
        if (!saved || typeof saved.rx !== "number" || typeof saved.ry !== "number") return;
        var b = getBounds();
        var left = b.minLeft + Math.max(0, Math.min(1, saved.rx)) * (b.maxLeft - b.minLeft);
        var top = b.minTop + Math.max(0, Math.min(1, saved.ry)) * (b.maxTop - b.minTop);
        commitPosition(left, top, false);
      } catch (e) {}
    }

    function finishDrag() {
      if (activePointerId === null && !isDragging) return;
      var didDrag = isDragging;
      activePointerId = null;
      isDragging = false;
      el.classList.remove("dragging");
      if (didDrag) {
        var c = commitPosition(currentLeft, currentTop, true);
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 320);
        var midX = (c.bounds.minLeft + c.bounds.maxLeft) / 2;
        var side = c.left < midX ? "left side" : "right side";
        announceMove("Koudeme AI moved to " + side);
      }
    }

    el.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      var rect = el.getBoundingClientRect();
      activePointerId = event.pointerId;
      isDragging = false;
      startX = event.clientX;
      startY = event.clientY;
      offsetX = event.clientX - rect.left;
      offsetY = event.clientY - rect.top;
      baseLeft = rect.left;
      baseTop = rect.top;
      currentLeft = rect.left;
      currentTop = rect.top;
      try { el.setPointerCapture(event.pointerId); } catch (e) {}
    });

    el.addEventListener("pointermove", function (event) {
      if (activePointerId === null || event.pointerId !== activePointerId) return;
      if (el.hasPointerCapture && !el.hasPointerCapture(event.pointerId)) return;
      var dx = event.clientX - startX;
      var dy = event.clientY - startY;
      if (!isDragging) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        isDragging = true;
        el.classList.add("dragging", "ai-launch--moved");
        el.style.left = Math.round(baseLeft) + "px";
        el.style.top = Math.round(baseTop) + "px";
      }
      var next = clampPos(event.clientX - offsetX, event.clientY - offsetY);
      currentLeft = next.left;
      currentTop = next.top;
      el.style.transform = "translate3d(" + (next.left - baseLeft) + "px, " + (next.top - baseTop) + "px, 0)";
    });

    el.addEventListener("pointerup", finishDrag);
    el.addEventListener("pointercancel", finishDrag);
    el.addEventListener("lostpointercapture", finishDrag);

    // Prevent inline onclick="openAssist()" / onclick="openBizAI()" after a drag
    el.addEventListener("click", function (event) {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = false;
    }, true);

    // Keyboard repositioning when focused (arrow keys)
    el.addEventListener("keydown", function (event) {
      var step = event.shiftKey ? 40 : 20;
      var dx = 0;
      var dy = 0;
      var dir = "";
      if (event.key === "ArrowLeft") { dx = -step; dir = "left"; }
      else if (event.key === "ArrowRight") { dx = step; dir = "right"; }
      else if (event.key === "ArrowUp") { dy = -step; dir = "up"; }
      else if (event.key === "ArrowDown") { dy = step; dir = "down"; }
      else return;

      event.preventDefault();
      var rect = el.getBoundingClientRect();
      commitPosition(rect.left + dx, rect.top + dy, true);
      announceMove("Koudeme AI moved " + dir);
    });

    function reclampOnResize() {
      if (!el.classList.contains("ai-launch--moved")) return;
      restoreSavedPosition();
      var rect = el.getBoundingClientRect();
      commitPosition(rect.left, rect.top, false);
    }

    window.addEventListener("resize", reclampOnResize, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", reclampOnResize, { passive: true });
    }

    restoreSavedPosition();
  }

  function initDraggableAiLaunchers() {
    var nodes = document.querySelectorAll(".ai-launch");
    for (var i = 0; i < nodes.length; i++) {
      makeAiLauncherDraggable(nodes[i]);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDraggableAiLaunchers);
  } else {
    initDraggableAiLaunchers();
  }

  window.BizConnectVoice = {
    toggle: toggleVoiceTranscription,
    stop: stopActiveVoice
  };

  window.BizConnectAI = {
    streamAsk: streamAsk,
    renderFormatted: renderSafeFormattedText,
    initDraggableLaunchers: initDraggableAiLaunchers,
    resetHistory: function (mode) {
      if (mode) histories[mode] = [];
      else { histories.customer = []; histories.business = []; }
    }
  };
})();
