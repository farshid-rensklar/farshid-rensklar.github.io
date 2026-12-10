// JustDry – enkel besøgstæller (ingen cookies, ingen persondata).
// Gemmer kun: side, kilde (utm_source eller henviser), henviserens domæne og enhedstype i tabellen jd_visits.
(function () {
  try {
    var cfg = window.JUSTDRY || {};
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return;
    if (/bot|crawl|spider|slurp|preview|lighthouse/i.test(navigator.userAgent)) return;
    var path = location.pathname || "/";
    var key = "jd_v_" + path;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch (e) {}
    var qs = new URLSearchParams(location.search);
    var ref = "";
    try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
    if (ref === location.hostname) ref = "";
    var at = window.JD_ATTR || null; // sidens egen kildesporing (utm/gclid/fbclid/jd_src) – læses før adressen ryddes
    if (at && at.ref && !ref) ref = String(at.ref);
    var src = ((at && at.source) || qs.get("utm_source") || "").toLowerCase().slice(0, 60);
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
  } catch (e) {}
})();
