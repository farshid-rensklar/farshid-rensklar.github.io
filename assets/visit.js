// JustDry – enkel besøgstæller. Tæller KUN efter «Accepter alle» (Farshid 2. jan 2027; cookiebekendtgørelsen § 3). Uden ja sendes intet.
// Ja givet før 2. jan 2027 kl. 9.30 gælder ikke (teksten kom dér). window.jdJa() bruges også af funnel.js.
// Gemmer kun: side, kilde (utm_source eller henviser), henviserens domæne og enhedstype i tabellen jd_visits.
(function () {
  try {
    var cfg = window.JUSTDRY || {};
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return;
    // Ejerens egne enheder tælles ikke: åbn en side én gang med ?ikkemig (fortryd med ?tælmig).
    try {
      if (/[?&]ikkemig\b/.test(location.search)) {
        localStorage.setItem("jd_me", "1");
        var b = document.createElement("div");
        b.textContent = "✓ Denne enhed tælles ikke med i statistikken";
        b.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99999;background:#1E5B45;color:#fff;padding:10px 18px;border-radius:22px;font:600 15px/1.3 Inter,system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.3)";
        (document.body || document.documentElement).appendChild(b);
        setTimeout(function () { b.remove(); }, 5000);
      }
      if (/[?&]t%C3%A6lmig\b|[?&]tælmig\b/.test(location.search)) localStorage.removeItem("jd_me");
      if (localStorage.getItem("jd_me")) return;
    } catch (e) {}
    if (/bot|crawl|spider|slurp|preview|lighthouse/i.test(navigator.userAgent)) return;
    var ja = window.jdJa = function () {
      try { var c = JSON.parse(localStorage.getItem("jd_consent") || "null"); return !!c && c.v === "all" && c.t >= 1798878600000 && Date.now() - c.t < 365 * 864e5; } catch (e) { return false; }
    };
    var path = location.pathname || "/";
    // Annonceklik (kun til overvågning af annoncen, aldrig til at spærre nogen). KUN efter «Accepter alle» (cookiebekendtgørelsen § 3):
    // uden ja læses og sendes klik-id'et ikke. (jdJa ovenfor).
    // Helt adskilt fra besøgstal, bestilling og betaling: sendes uden at vente, fejl ignoreres. Kun en kode af klik-id'et sendes;
    // databasen laver den om med dagens nøgle (slettes dagen efter), så samme klik tælles én gang. Slettes efter 30 dage.
    try {
      var sendt = false, klik = function () {
        try {
          if (sendt || !ja()) return;
          var kq = new URLSearchParams(location.search), kid = window.JD_GCLID || kq.get("gclid") || kq.get("gbraid") || kq.get("wbraid");
          if (!kid || !window.crypto || !crypto.subtle) return;
          sendt = true;
          crypto.subtle.digest("SHA-256", new TextEncoder().encode(kid)).then(function (b) {
            var h = Array.from(new Uint8Array(b)).slice(0, 8).map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
            return fetch(cfg.supabaseUrl + "/rest/v1/rpc/ads_klik_ind", { method: "POST", keepalive: true, headers: { apikey: cfg.supabaseAnonKey, Authorization: "Bearer " + cfg.supabaseAnonKey, "Content-Type": "application/json" }, body: JSON.stringify({ p_k: h }) });
          }).catch(function () {});
        } catch (e) {}
      };
      klik(); window.addEventListener("jd-samtykke", klik); // trykker kunden ja senere på samme side
    } catch (e) {}
    var besoeg = function () {
      if (!ja()) return;
    var key = "jd_v_" + path;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch (e) {}
    var qs = new URLSearchParams(location.search);
    var ref = "";
    try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
    if (ref === location.hostname) ref = "";
    var at = window.JD_ATTR || null; // sidens egen kildesporing (utm/gclid/fbclid/jd_src) – læses før adressen ryddes
    if (at && at.ref && !ref) ref = String(at.ref);
    var src = ((at && at.source) || qs.get("utm_source") || "").toLowerCase().slice(0, 60);
    // Hotellets QR-kort: hotel.html?h=<hotel> → «hotel~<hotel>», så scanninger kan tælles pr. hotel
    var hs = (qs.get("h") || "").toLowerCase();
    if (/\/hotel(\.html)?$/.test(path) && /^[a-z0-9-]{2,40}$/.test(hs)) src = "hotel~" + hs;
    if (!src) {
      if (/google\./.test(ref)) src = "google";
      else if (/facebook\.|fb\.|messenger\./.test(ref)) src = "facebook";
      else if (/instagram\./.test(ref)) src = "instagram";
      else if (/tiktok\./.test(ref)) src = "tiktok";
      else if (/snapchat\./.test(ref)) src = "snapchat";
      else if (/bing\.|duckduckgo\.|yahoo\./.test(ref)) src = "andre_soegemaskiner";
      else if (ref) src = "andet";
      else src = "direkte";
    }
    var device = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "mobile" : "desktop";
    fetch(cfg.supabaseUrl + "/rest/v1/jd_visits", {
      method: "POST",
      keepalive: true,
      headers: {
        "apikey": cfg.supabaseAnonKey,
        "Authorization": "Bearer " + cfg.supabaseAnonKey,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify({ path: path.slice(0, 200), source: src, referrer_host: ref.slice(0, 120) || null, device: device })
    }).catch(function () {});
    };
    besoeg(); window.addEventListener("jd-samtykke", function () { try { besoeg(); } catch (e) {} });
  } catch (e) {}
})();
