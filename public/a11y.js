/*! a11y-kit — תפריט נגישות + קישור דילוג + קישור להצהרת נגישות.
 * One self-contained file, no dependencies, same on every site.
 * Load it as early as possible, as a normal (blocking) script in <head>:
 *   <script src="/a11y.js" data-site="שם העסק" data-phone="050-0000000" data-email="a@b.co"></script>
 * Optional: data-statement="/accessibility.html" data-accent="#1b3fff" data-side="right|left" data-lang="he|en"
 * Every setting is a class on <html>, saved in localStorage ("a11y-prefs"), and applied
 * before first paint on the next visit. "Stop animations" also makes the page's own JS take
 * its prefers-reduced-motion path and blocks autoplaying video, then reloads once. */
(function () {
  "use strict";
  if (window.__a11yKit) return;
  window.__a11yKit = true;

  var KEY = "a11y-prefs";
  var ZOOM = [1, 1.1, 1.2, 1.35, 1.5];
  var d = document, H = d.documentElement;
  var me = d.currentScript || d.querySelector('script[src*="a11y.js"]');
  /* Sites with a strict CSP pass a nonce on the script tag; reuse it for the kit's own styles. */
  var NONCE = me ? (me.nonce || me.getAttribute("nonce") || "") : "";
  var ds = (me && me.dataset) || {};
  var cfg = window.A11Y_CONFIG || {};
  function opt(k, def) { return cfg[k] != null ? cfg[k] : ds[k] != null ? ds[k] : def; }
  var STATEMENT = opt("statement", "/accessibility.html");
  var ACCENT = opt("accent", "#1b3fff");
  var SIDE = opt("side", "right") === "left" ? "left" : "right";

  var prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { prefs = {}; }

  var FLAGS = ["hc", "gray", "invert", "links", "font", "stop", "focus", "cursor", "spacing"];
  function applyClasses(p) {
    for (var i = 0; i < FLAGS.length; i++) H.classList.toggle("a11y-" + FLAGS[i], !!p[FLAGS[i]]);
    H.classList.toggle("a11y-zoom", p.fs > 0);
    H.style.setProperty("--a11y-zoom", String(ZOOM[p.fs] || 1));
  }

  /* ── boot: runs right away, before the page's own scripts ── */
  try {
    applyClasses(prefs);
    if (prefs.stop) {
      var mm = window.matchMedia.bind(window);
      window.matchMedia = function (q) {
        if (/prefers-reduced-motion/.test(q)) {
          var m = !/no-preference/.test(q);
          return { matches: m, media: q, onchange: null, addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {}, dispatchEvent: function () { return false; } };
        }
        return mm(q);
      };
      var play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        var ua = navigator.userActivation;
        if (this.tagName === "VIDEO" && !(ua && ua.isActive)) return Promise.resolve();
        return play.apply(this, arguments);
      };
      var still = function () {
        var vs = d.querySelectorAll("video[autoplay]");
        for (var i = 0; i < vs.length; i++) { vs[i].autoplay = false; vs[i].removeAttribute("autoplay"); try { vs[i].pause(); } catch (e) {} }
      };
      new MutationObserver(still).observe(H, { childList: true, subtree: true });
    }
  } catch (e) {}

  /* ── page-mode styles (only active while a mode is on) ── */
  var PAGE_CSS = [
    "#a11y-kit-root{all:initial}",
    ".a11y-skip{position:fixed;top:12px;" + SIDE + ":12px;z-index:2147483001;transform:translateY(-200%);background:#111;color:#fff;font:800 16px/1.2 Arial,sans-serif;padding:12px 18px;border-radius:12px;text-decoration:none;outline:3px solid #ffd400;outline-offset:2px}",
    ".a11y-skip:focus{transform:none}",
    "[data-a11y-main]:focus{outline:none}",
    "html.a11y-zoom body>*:not(#a11y-kit-root):not(.a11y-skip):not(script){zoom:var(--a11y-zoom,1)}",
    "html.a11y-gray{--a11y-f-gray:grayscale(1)}",
    "html.a11y-invert{--a11y-f-inv:invert(1) hue-rotate(180deg)}",
    "html.a11y-gray,html.a11y-invert{filter:var(--a11y-f-gray,) var(--a11y-f-inv,)}",
    "html.a11y-invert{background:#fff}",
    "html.a11y-invert :is(img,video,picture,canvas,iframe,[style*='background-image']){filter:invert(1) hue-rotate(180deg)}",
    "html.a11y-hc,html.a11y-hc body{background:#000!important}",
    "html.a11y-hc body *:not(#a11y-kit-root):not(svg *){background-color:transparent!important;background-image:none!important;color:#fff!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important;box-shadow:none!important;border-color:#fff!important}",
    "html.a11y-hc :is(header,nav,footer,dialog,[role=dialog],button,input,select,textarea){background-color:#000!important}",
    "html.a11y-hc :is(button,input,select,textarea){border:2px solid #fff!important}",
    "html.a11y-hc a,html.a11y-hc a *{color:#ffeb3b!important}",
    "html.a11y-hc ::placeholder{color:#d0d0d0!important;opacity:1!important}",
    "html.a11y-links a:not(.a11y-skip){text-decoration:underline!important;text-underline-offset:3px!important;text-decoration-thickness:2px!important;outline:2px dashed #ffd400!important;outline-offset:2px!important}",
    "html.a11y-links a:not(.a11y-skip):not(:has(img,video,svg,picture)){background-color:#ffeb3b!important;color:#000!important;-webkit-text-fill-color:#000!important}",
    "html.a11y-links a:not(.a11y-skip):not(:has(img,video,svg,picture)) *{color:#000!important;-webkit-text-fill-color:#000!important}",
    "html.a11y-font body *:not(#a11y-kit-root):not(svg):not(svg *):not(i):not([class*=icon]):not([class*=fa-]){font-family:Arial,'Segoe UI',Tahoma,sans-serif!important;font-style:normal!important}",
    "html.a11y-spacing body *:not(#a11y-kit-root){letter-spacing:.12em!important;word-spacing:.16em!important;line-height:1.5!important}",
    "html.a11y-spacing p{margin-bottom:2em!important}",
    "html.a11y-focus :focus,html.a11y-focus :focus-visible{outline:4px solid #ffd400!important;outline-offset:3px!important;box-shadow:0 0 0 7px #111!important}",
    "html.a11y-cursor,html.a11y-cursor *{cursor:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 24 24'%3E%3Cpath d='M4 2l16 10-7 1.5L9.5 21z' fill='%23000' stroke='%23fff' stroke-width='1.5'/%3E%3C/svg%3E\") 4 2,auto!important}",
    "html.a11y-stop *,html.a11y-stop *::before,html.a11y-stop *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;animation-delay:0s!important;transition-duration:.001ms!important;transition-delay:0s!important;scroll-behavior:auto!important}",
    "html.a11y-stop{scroll-behavior:auto!important}",
    "@media print{#a11y-kit-root,.a11y-skip{display:none!important}}"
  ].join("\n");
  var st = d.createElement("style");
  st.id = "a11y-kit-page";
  if (NONCE) st.setAttribute("nonce", NONCE);
  st.textContent = PAGE_CSS;
  (d.head || H).appendChild(st);

  /* ── texts ── */
  var EN = opt("lang", (H.getAttribute("lang") || "he").slice(0, 2)) === "en";
  var T = EN ? {
    menu: "Accessibility menu", region: "Accessibility", close: "Close accessibility menu", size: "Text size",
    smaller: "Smaller text", bigger: "Bigger text", reset: "Reset settings", statement: "Accessibility statement",
    note: "Stop animations reloads the page.", on: "on", off: "off", resetDone: "All accessibility settings were reset",
    sizeSay: "Text size %s percent", skip: "Skip to main content",
    hc: "High contrast", gray: "Grayscale", invert: "Invert colours", links: "Highlight links", font: "Readable font",
    spacing: "Text spacing", stop: "Stop animations", focus: "Keyboard focus", cursor: "Big cursor"
  } : {
    menu: "תפריט נגישות", region: "נגישות", close: "סגירת תפריט הנגישות", size: "גודל טקסט",
    smaller: "הקטנת טקסט", bigger: "הגדלת טקסט", reset: "איפוס הגדרות", statement: "הצהרת נגישות",
    note: "עצירת אנימציות טוענת את הדף מחדש.", on: "הופעל", off: "בוטל", resetDone: "כל הגדרות הנגישות אופסו",
    sizeSay: "גודל הטקסט %s אחוז", skip: "דילוג לתוכן הראשי",
    hc: "ניגודיות גבוהה", gray: "גווני אפור", invert: "היפוך צבעים", links: "הדגשת קישורים", font: "גופן קריא",
    spacing: "ריווח טקסט", stop: "עצירת אנימציות", focus: "ניווט מקלדת מודגש", cursor: "סמן גדול"
  };

  /* lucide-style icons, inline */
  var I = {
    person: '<circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    zin: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/>',
    zout: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/>',
    hc: '<circle cx="12" cy="12" r="10"/><path d="M12 18a6 6 0 0 0 0-12v12z"/>',
    gray: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    invert: '<path d="M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.3 17.7-1.4 1.4"/><path d="m19.1 4.9-1.4 1.4"/>',
    links: '<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" x2="16" y1="12" y2="12"/>',
    font: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/>',
    spacing: '<path d="M21 6H3"/><path d="M15 12H3"/><path d="M17 18H3"/>',
    stop: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
    focus: '<path d="M10 8h.01"/><path d="M12 12h.01"/><path d="M14 8h.01"/><path d="M16 12h.01"/><path d="M18 8h.01"/><path d="M6 8h.01"/><path d="M7 16h10"/><path d="M8 12h.01"/><rect width="20" height="16" x="2" y="4" rx="2"/>',
    cursor: '<path d="M4.04 4.95a.5.5 0 0 1 .9-.9l14.5 6.04a.5.5 0 0 1-.06.94l-5.53 1.43a2 2 0 0 0-1.43 1.43l-1.43 5.53a.5.5 0 0 1-.94.06z"/>',
    reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>'
  };
  function svg(name, size) {
    return '<svg aria-hidden="true" focusable="false" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + I[name] + "</svg>";
  }

  var UI_CSS = [
    ":host{all:initial}",
    "*{box-sizing:border-box}",
    ".ui{font-family:Arial,'Segoe UI',system-ui,sans-serif;direction:" + (EN ? "ltr" : "rtl") + ";color:#111}",
    ".fab{position:fixed;" + SIDE + ":12px;bottom:var(--a11y-fab-bottom,88px);z-index:2147483000;width:52px;height:52px;border-radius:999px;border:2px solid #fff;background:" + ACCENT + ";color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 28px rgba(0,0,0,.28);transition:transform .15s ease;padding:0}",
    "@media (min-width:1024px){.fab{" + SIDE + ":24px;bottom:var(--a11y-fab-bottom-d,24px)}}",
    ".fab:hover{transform:scale(1.06)}",
    ":focus-visible{outline:3px solid #ffd400!important;outline-offset:2px!important;box-shadow:0 0 0 6px #111!important}",
    ".panel{position:fixed;z-index:2147483000;right:12px;left:12px;bottom:12px;max-height:calc(100dvh - 24px);overflow-y:auto;overscroll-behavior:contain;background:#fff;color:#111;border-radius:18px;padding:16px;border:2px solid #111;box-shadow:0 24px 60px rgba(0,0,0,.35);font-size:15px;line-height:1.35;text-align:start}",
    ".panel[hidden]{display:none}",
    "@media (min-width:640px){.panel{" + (SIDE === "right" ? "left:auto" : "right:auto") + ";width:360px}}",
    "@media (min-width:1024px){.panel{" + SIDE + ":24px;bottom:88px;max-height:calc(100dvh - 120px)}}",
    "button,a{font:inherit;color:inherit;cursor:pointer}",
    ".head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}",
    "h2{margin:0;font-size:19px;font-weight:800;color:#111}",
    ".x{width:40px;height:40px;border-radius:10px;border:1px solid #767676;background:#fff;display:flex;align-items:center;justify-content:center;padding:0}",
    ".size{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px;border:1px solid #767676;border-radius:12px;margin-bottom:10px}",
    ".sval{font-weight:700}",
    ".sbtn{width:44px;height:44px;border-radius:10px;border:1px solid #767676;background:#f4f4f4;display:flex;align-items:center;justify-content:center;padding:0}",
    ".sbtn:disabled{opacity:.45;cursor:not-allowed}",
    "ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}",
    ".opt{width:100%;min-height:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border-radius:12px;border:1px solid #767676;background:#f4f4f4;padding:8px;font-weight:700;text-align:center;color:#111}",
    ".opt[aria-pressed=true]{background:" + ACCENT + ";color:#fff;border-color:" + ACCENT + ";box-shadow:inset 0 0 0 2px #fff}",
    ".note{margin:8px 2px 0;font-size:13px;color:#444}",
    ".foot{display:flex;gap:8px;margin-top:12px}",
    ".reset,.link{flex:1;min-height:44px;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:12px;font-weight:800;text-decoration:none;padding:0 8px}",
    ".reset{border:1px solid #111;background:#fff;color:#111}",
    ".link{background:#111;color:#fff;border:1px solid #111}",
    ".sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}",
    "@media (prefers-reduced-motion:reduce){.fab{transition:none}}"
  ].join("\n");

  var OPTS = ["hc", "gray", "invert", "links", "font", "spacing", "stop", "focus", "cursor"];

  function save(next, say) {
    prefs = next;
    applyClasses(prefs);
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
    if (live) { live.textContent = ""; setTimeout(function () { live.textContent = say; }, 30); }
    try { window.dispatchEvent(new Event("resize")); } catch (e) {}
    render();
  }

  var root, fab, panel, live, sval, bOut, bIn, open = false;

  function findMain() {
    return d.querySelector("main") || d.querySelector("[role=main]") || d.getElementById("main") || d.getElementById("content");
  }

  function skipLink() {
    if (d.querySelector(".a11y-skip")) return;
    var a = d.createElement("a");
    a.className = "a11y-skip";
    a.href = "#main";
    a.textContent = T.skip;
    a.addEventListener("click", function (e) {
      var m = findMain();
      if (!m) {
        var h = d.querySelector("h1") || d.querySelector("h2");
        m = h || d.body.children[1] || d.body;
      }
      e.preventDefault();
      if (!m.hasAttribute("tabindex")) m.setAttribute("tabindex", "-1");
      m.setAttribute("data-a11y-main", "");
      try { m.focus({ preventScroll: true }); } catch (err) { m.focus(); }
      m.scrollIntoView({ block: "start" });
    });
    d.body.insertBefore(a, d.body.firstChild);
  }

  function render() {
    if (!root) return;
    var pct = Math.round((ZOOM[prefs.fs] || 1) * 100);
    sval.textContent = T.size + " " + pct + "%";
    bOut.disabled = !(prefs.fs > 0);
    bIn.disabled = (prefs.fs || 0) >= ZOOM.length - 1;
    var bs = panel.querySelectorAll(".opt");
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", prefs[bs[i].getAttribute("data-k")] ? "true" : "false");
  }

  function setOpen(v, refocus) {
    open = v;
    panel.hidden = !v;
    fab.setAttribute("aria-expanded", v ? "true" : "false");
    if (v) {
      var t = panel.querySelector(reopenTarget || ".x");
      reopenTarget = null;
      if (t) t.focus();
    } else if (refocus !== false) fab.focus();
  }
  var reopenTarget = null;

  function reloadSoon() {
    try { sessionStorage.setItem("a11y-reopen", "1"); } catch (e) {}
    setTimeout(function () { location.reload(); }, 350);
  }

  function build() {
    if (root || !d.body) return;
    skipLink();
    root = d.createElement("div");
    root.id = "a11y-kit-root";
    var sh = root.attachShadow ? root.attachShadow({ mode: "open" }) : root;
    var items = "";
    for (var i = 0; i < OPTS.length; i++) {
      items += '<li><button type="button" class="opt" data-k="' + OPTS[i] + '" aria-pressed="false">' + svg(OPTS[i], 22) + "<span>" + T[OPTS[i]] + "</span></button></li>";
    }
    sh.innerHTML =
      "<style" + (NONCE ? ' nonce="' + NONCE + '"' : "") + ">" + UI_CSS + "</style>" +
      '<div class="ui" role="region" aria-label="' + T.region + '" lang="' + (EN ? "en" : "he") + '">' +
      '<button type="button" class="fab" aria-label="' + T.menu + '" aria-expanded="false" aria-controls="a11y-panel">' + svg("person", 26) + "</button>" +
      '<div class="panel" id="a11y-panel" role="dialog" aria-modal="false" aria-labelledby="a11y-title" hidden>' +
      '<div class="head"><h2 id="a11y-title">' + T.menu + '</h2><button type="button" class="x" aria-label="' + T.close + '">' + svg("x", 20) + "</button></div>" +
      '<div class="size" role="group" aria-label="' + T.size + '"><button type="button" class="sbtn" data-z="-1" aria-label="' + T.smaller + '">' + svg("zout", 20) + '</button><span class="sval" aria-hidden="true"></span><button type="button" class="sbtn" data-z="1" aria-label="' + T.bigger + '">' + svg("zin", 20) + "</button></div>" +
      "<ul>" + items + "</ul>" +
      '<p class="note">' + T.note + "</p>" +
      '<div class="foot"><button type="button" class="reset">' + svg("reset", 18) + "<span>" + T.reset + '</span></button><a class="link" href="' + STATEMENT + '">' + svg("doc", 18) + "<span>" + T.statement + "</span></a></div>" +
      "</div>" +
      '<p class="sr" aria-live="polite" role="status"></p>' +
      "</div>";
    d.body.appendChild(root);
    fab = sh.querySelector(".fab");
    panel = sh.querySelector(".panel");
    live = sh.querySelector(".sr");
    sval = sh.querySelector(".sval");
    bOut = sh.querySelector('[data-z="-1"]');
    bIn = sh.querySelector('[data-z="1"]');

    fab.addEventListener("click", function () { setOpen(!open); });
    sh.querySelector(".x").addEventListener("click", function () { setOpen(false); });
    bOut.addEventListener("click", function () { size(-1); });
    bIn.addEventListener("click", function () { size(1); });
    sh.querySelector(".reset").addEventListener("click", function () {
      var had = prefs.stop;
      save({}, T.resetDone);
      if (had) reloadSoon();
    });
    var bs = panel.querySelectorAll(".opt");
    for (var j = 0; j < bs.length; j++) bs[j].addEventListener("click", function (e) {
      var k = e.currentTarget.getAttribute("data-k");
      var next = {};
      for (var q in prefs) next[q] = prefs[q];
      next[k] = !prefs[k];
      if (k === "hc" && next.hc) next.invert = false;
      if (k === "invert" && next.invert) next.hc = false;
      save(next, T[k] + " " + (next[k] ? T.on : T.off));
      if (k === "stop") reloadSoon();
    });
    d.addEventListener("keydown", function (e) {
      if (open && e.key === "Escape") { e.preventDefault(); setOpen(false); }
    });
    d.addEventListener("pointerdown", function (e) {
      if (!open) return;
      var path = e.composedPath ? e.composedPath() : [];
      if (path.indexOf(root) === -1) setOpen(false, false);
    });

    render();
    dodge();
    watch();
    footerLink();
    /* pages that re-render their footer (React, templates, client-side navigation) drop the
     * link: look again every 2 seconds, cheap (two querySelector calls) */
    setInterval(footerLink, 2000);
    try {
      if (sessionStorage.getItem("a11y-reopen")) {
        sessionStorage.removeItem("a11y-reopen");
        reopenTarget = '[data-k="stop"]';
        setOpen(true);
      }
    } catch (e) {}
  }

  /* A visible text link to the statement in the site footer (the law wants it easy to find). */
  function footerLink() {
    if (location.pathname.indexOf("accessibility") !== -1) return;
    var mine = d.querySelector(".a11y-footer-link");
    if (mine && mine.isConnected) return;
    var links = d.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) if (/accessibility|negishut|נגישות/i.test(links[i].getAttribute("href") + " " + links[i].textContent) && !links[i].closest(".a11y-skip")) return;
    var f = d.querySelector("footer") || d.querySelector("[role=contentinfo]");
    var a = d.createElement("a");
    a.href = STATEMENT;
    a.textContent = T.statement;
    a.className = "a11y-footer-link";
    a.setAttribute("style", "display:inline-block;margin:8px 12px;font-size:14px;text-decoration:underline;color:inherit");
    if (f) { f.appendChild(a); readable(a); setTimeout(function () { readable(a); }, 1500); return; }
    var p = d.createElement("div");
    p.className = "a11y-footer-bar";
    p.setAttribute("style", "text-align:center;padding:10px 12px 14px;font:14px/1.4 Arial,sans-serif;background:#fff;color:#111");
    a.style.color = "#111";
    p.appendChild(a);
    d.body.insertBefore(p, root);
  }

  /* The footer link inherits the footer colour; make sure it stays readable on the footer's background. */
  function rgb(c) {
    var m = (c || "").match(/[\d.]+/g);
    return m ? [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1] : null;
  }
  function lum(c) {
    var v = [c[0], c[1], c[2]].map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function readable(el) {
    try {
      var bg = null, n = el.parentElement;
      while (n && n.nodeType === 1) {
        var b = rgb(getComputedStyle(n).backgroundColor);
        if (b && b[3] > 0.5) { bg = b; break; }
        n = n.parentElement;
      }
      bg = bg || [255, 255, 255, 1];
      el.style.color = "";
      var fg = rgb(getComputedStyle(el).color), L1 = lum(fg), L2 = lum(bg);
      var ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      if (ratio < 4.5) el.style.color = L2 > 0.18 ? "#111111" : "#ffffff";
    } catch (e) {}
  }

  function size(dir) {
    var fs = Math.min(ZOOM.length - 1, Math.max(0, (prefs.fs || 0) + dir));
    var next = {};
    for (var q in prefs) next[q] = prefs[q];
    next.fs = fs;
    save(next, T.sizeSay.replace("%s", Math.round(ZOOM[fs] * 100)));
  }

  /* Move the button up if a floating WhatsApp/chat button already sits in that corner. */
  function dodge() {
    var tries = 0;
    function check() {
      if (!fab) return;
      var r = fab.getBoundingClientRect();
      if (!r.width) return;
      var pts = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 6, r.top + 6], [r.right - 6, r.bottom - 6]];
      var hit = false;
      for (var i = 0; i < pts.length && !hit; i++) {
        var els = d.elementsFromPoint(pts[i][0], pts[i][1]);
        for (var j = 0; j < els.length; j++) {
          var el = els[j];
          if (el === root || el === d.body || el === H) continue;
          var cs = getComputedStyle(el);
          if (cs.position === "fixed" || cs.position === "sticky") {
            var er = el.getBoundingClientRect();
            if (er.height < innerHeight * 0.5 && er.width < innerWidth * 0.9) { hit = true; break; }
          }
        }
      }
      if (hit && tries < 4) {
        tries++;
        var cur = parseFloat(getComputedStyle(fab).bottom) || 24;
        var v = cur + 64 + "px";
        root.style.setProperty(innerWidth >= 1024 ? "--a11y-fab-bottom-d" : "--a11y-fab-bottom", v);
        check();
      }
    }
    setTimeout(check, 600);
    setTimeout(check, 2500);
  }

  /* React/Next pages: wait until hydration is done so our extra nodes in <body> don't
   * trip a hydration mismatch. Plain pages: build as soon as the DOM is there. */
  function isApp() {
    return !!(window.__NEXT_DATA__ || window.next || d.querySelector('script[src*="/_next/"]') || d.getElementById("__next") || d.getElementById("root") || d.getElementById("app"));
  }
  function start() {
    if (!isApp()) return build();
    var go = function () { setTimeout(build, 400); };
    if (d.readyState === "complete") go(); else window.addEventListener("load", go);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start);
  else start();
  /* frameworks that re-render <body> can drop our nodes: put them back */
  var guard = 0;
  function watch() {
    new MutationObserver(function () {
      if (!root || guard >= 20) return;
      if (!root.isConnected) { guard++; d.body.appendChild(root); }
      if (!d.querySelector(".a11y-skip")) { guard++; skipLink(); }
    }).observe(d.body, { childList: true });
  }
})();
