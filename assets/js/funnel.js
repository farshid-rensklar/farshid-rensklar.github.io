// JustDry – måling af hvor kunderne stopper i bestillingen (v12.90).
// Ingen cookies, ingen persondata: kun et hændelsesnavn (fx «f:adr», «fejl:tlf») pr. side i jd_visits,
// højst én gang pr. hændelse pr. fane. Ejerens egne enheder (jd_me) og robotter tælles ikke.
(function () {
  try {
    var cfg = window.JUSTDRY || {};
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return;
    try { if (localStorage.getItem("jd_me")) return; } catch (e) {}
    if (/bot|crawl|spider|slurp|preview|lighthouse/i.test(navigator.userAgent)) return;
    var path = location.pathname || "/";
    var device = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "mobile" : "desktop";
    function ev(name) {
      try {
        var k = "jd_ev_" + path + "_" + name;
        try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, "1"); } catch (e) {}
        fetch(cfg.supabaseUrl + "/rest/v1/jd_visits", {
          method: "POST", keepalive: true,
          headers: { apikey: cfg.supabaseAnonKey, Authorization: "Bearer " + cfg.supabaseAnonKey, "Content-Type": "application/json", Prefer: "return=minimal" },
          body: JSON.stringify({ path: (path + "#ev:" + name).slice(0, 200), source: "ev", referrer_host: null, device: device })
        }).catch(function () {});
      } catch (e) {}
    }
    window.jdEv = ev;
    var q = location.search;
    if (/[?&]ppc=1/.test(q)) ev("betaling_afbrudt");
    else if (/[?&]pp=/.test(q)) ev("betaling_retur");
    function $(id) { return document.getElementById(id); }
    function shown(el) { return el && !el.hidden && el.offsetParent !== null; }
    function start() {
      var FIELDS = ["pc", "dato", "tid", "navn", "tlf", "adr", "post", "email", "besk", "startnow"];
      FIELDS.forEach(function (id) {
        var el = $(id); if (!el) return;
        el.addEventListener("focus", function () { ev("f:" + id); }, { once: true });
        new MutationObserver(function () {
          if (el.getAttribute("aria-invalid") === "true") ev("fejl:" + id);
        }).observe(el, { attributes: true, attributeFilter: ["aria-invalid"] });
      });
      var pcf = $("pc") && $("pc").form; if (pcf) pcf.addEventListener("submit", function () { ev("postnr"); });
      var sf = $("soonF"); if (sf) sf.addEventListener("submit", function () { ev("venteliste"); });
      var s = $("send"); if (s) s.addEventListener("click", function () { ev("videre"); });
      var c = $("confirm"); if (c) c.addEventListener("click", function () { ev("bekraeft"); });
      document.addEventListener("click", function (e) {
        var b = e.target && e.target.closest && e.target.closest("button,a");
        if (!b) return;
        if (/^(\+|＋)$/.test((b.textContent || "").trim()) || /tilføj|add |hinzufügen|lägg till/i.test(b.getAttribute("aria-label") || "")) ev("kurv");
        if (/^tel:/.test(b.getAttribute("href") || "")) ev("tel");
      }, true);
      var seen = {};
      function check() {
        if (!seen.soon && shown($("soon"))) { seen.soon = 1; ev("lukket"); }
        if (!seen.ok && shown($("ok"))) { seen.ok = 1; ev("bestilt"); try { var l = $("okLink"), t = l && new URL(l.href, location.href).searchParams.get("t"); if (window.jdConv) window.jdConv(0, t || null); } catch (e) {} }
        if (!seen.rev && shown($("review"))) { seen.rev = 1; ev("oversigt"); }
      }
      new MutationObserver(check).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["hidden", "class", "style"] });
      setTimeout(check, 2600);
      var scrolled = false;
      addEventListener("scroll", function () {
        if (scrolled) return;
        var h = document.documentElement.scrollHeight - innerHeight;
        if (h > 0 && scrollY / h > 0.5) { scrolled = true; ev("scroll50"); }
      }, { passive: true });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  } catch (e) {}
})();
