/* BizConnect Mauritius — Round ☰ quick menu (`bazar-fab-menu.js`, styles in `bazar-assist.css`)
 *
 * Keeps secondary actions out of the page until the person asks for them.
 *
 * window.BazarFabMenu.init({
 *   label: "Quick menu",
 *   items: [{ id, label, icon: "<svg…>", href?: "map.html", onClick?: fn, badge?: number }]
 * })
 * window.BazarFabMenu.setBadge(id, n)   // per item; the ☰ button shows the total
 */
(function () {
  var root = null, items = [], scrim = null;

  var BARS = '<svg class="bz-bars" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg>';
  var X = '<svg class="bz-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function setOpen(open) {
    if (!root) return;
    root.classList.toggle("open", open);
    var btn = root.querySelector(".bz-fab-btn");
    btn.setAttribute("aria-expanded", String(open));
    scrim.hidden = !open;
    if (open) {
      var first = root.querySelector(".bz-fab-item");
      if (first) first.focus();
    }
  }

  function totalBadge() {
    var n = 0;
    items.forEach(function (it) { n += Number(it.badge) || 0; });
    var b = root && root.querySelector(".bz-fab-btn .bz-fab-badge");
    if (b) { b.textContent = n > 99 ? "99+" : String(n); b.hidden = n <= 0; }
  }

  function init(opts) {
    opts = opts || {};
    items = (opts.items || []).slice();
    if (root && root.parentNode) root.parentNode.removeChild(root);
    if (scrim && scrim.parentNode) scrim.parentNode.removeChild(scrim);

    scrim = document.createElement("div");
    scrim.className = "bz-fab-scrim";
    scrim.hidden = true;
    scrim.addEventListener("click", function () { setOpen(false); });
    document.body.appendChild(scrim);

    root = document.createElement("div");
    root.className = "bz-fab";
    var listId = "bzFabList" + Math.random().toString(36).slice(2, 7);
    root.innerHTML =
      '<button type="button" class="bz-fab-btn" aria-expanded="false" aria-controls="' + listId + '" aria-label="' + esc(opts.label || "Quick menu") + '">' +
        BARS + X + '<span class="bz-fab-badge" hidden>0</span>' +
      "</button>" +
      '<ul class="bz-fab-list" id="' + listId + '"></ul>';
    var list = root.querySelector(".bz-fab-list");

    items.forEach(function (it) {
      var li = document.createElement("li");
      var el = document.createElement(it.href ? "a" : "button");
      if (it.href) el.href = it.href; else el.type = "button";
      el.className = "bz-fab-item";
      el.setAttribute("data-fab-id", it.id || "");
      el.innerHTML = '<span class="bz-fab-ico">' + (it.icon || "") + "</span><span>" + esc(it.label) + "</span>" +
        '<span class="bz-fab-badge"' + ((Number(it.badge) || 0) > 0 ? "" : " hidden") + ">" + (Number(it.badge) || 0) + "</span>";
      el.addEventListener("click", function (ev) {
        setOpen(false);
        if (typeof it.onClick === "function") { ev.preventDefault(); it.onClick(); }
      });
      li.appendChild(el);
      list.appendChild(li);
    });

    root.querySelector(".bz-fab-btn").addEventListener("click", function () {
      setOpen(!root.classList.contains("open"));
    });
    root.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && root.classList.contains("open")) {
        setOpen(false);
        root.querySelector(".bz-fab-btn").focus();
      }
    });
    document.body.appendChild(root);
    totalBadge();
  }

  function setBadge(id, n) {
    items.forEach(function (it) { if (it.id === id) it.badge = Number(n) || 0; });
    if (!root) return;
    var el = root.querySelector('.bz-fab-item[data-fab-id="' + id + '"] .bz-fab-badge');
    if (el) { el.textContent = String(Number(n) || 0); el.hidden = !(Number(n) > 0); }
    totalBadge();
  }

  window.BazarFabMenu = { init: init, setBadge: setBadge, close: function () { setOpen(false); } };
})();
