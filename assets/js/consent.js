// JustDry – cookie-samtykke + Google Ads-måling (v12.91, Farshid «بزن» 18. dec 2026).
// Intet Google-script indlæses, før kunden trykker «Accepter alle». «Kun nødvendige» = ingen sporing.
// Valget gemmes i 12 måneder i browseren (localStorage jd_consent) og kan ændres via «Cookie-indstillinger» i bunden.
(function () {
  var ADS = "AW-18589351794";
  var CONV = ADS + "/R8_ECPyouc8dEPL-i6BF"; // konverteringshandling «Bestilling JustDry» (Køb)
  var KEY = "jd_consent", DAYS = 365;
  var lang = (document.documentElement.lang || "da").slice(0, 2);
  var T = {
    da: ["Vi bruger cookies", "Vi bruger cookies til at måle vores annoncer og forbedre siden. Du vælger selv.", "Accepter alle", "Kun nødvendige", "Læs mere om cookies", "Cookie-indstillinger"],
    en: ["We use cookies", "We use cookies to measure our ads and improve the site. It's your choice.", "Accept all", "Only necessary", "Read more about cookies", "Cookie settings"],
    sv: ["Vi använder cookies", "Vi använder cookies för att mäta våra annonser och förbättra sidan. Du väljer själv.", "Acceptera alla", "Endast nödvändiga", "Läs mer om cookies", "Cookie-inställningar"],
    de: ["Wir verwenden Cookies", "Wir verwenden Cookies, um unsere Anzeigen zu messen und die Seite zu verbessern. Sie entscheiden.", "Alle akzeptieren", "Nur notwendige", "Mehr über Cookies", "Cookie-Einstellungen"]
  };
  T = T[lang] || T.da;

  function get() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v && (v.v === "all" || v.v === "nec") && Date.now() - v.t < DAYS * 864e5) return v.v;
    } catch (e) {}
    return null;
  }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {} }

  var loaded = false, queue = [];
  function gtag() { (window.dataLayer = window.dataLayer || []).push(arguments); }
  function load() {
    if (loaded) return; loaded = true;
    window.gtag = gtag;
    gtag("consent", "default", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" });
    gtag("js", new Date());
    var cfg = {};
    // Siden fjerner gclid fra adresselinjen (pænere links) – giv Google det oprindelige klik-id, så annoncen kan tilskrives.
    if (window.JD_GCLID) { try { var u = new URL(location.href); u.searchParams.set("gclid", window.JD_GCLID); cfg.page_location = u.href; } catch (e) {} }
    gtag("config", ADS, cfg);
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ADS;
    document.head.appendChild(s);
    queue.splice(0).forEach(function (a) { gtag.apply(null, a); });
  }
  // Kaldes af bestil-siderne og xp.js, når SERVEREN har bekræftet et betalt køb (prepay_status/xprepay_status → ads {kr, tx}).
  // kr = det betalte beløb i DKK, tx = fast, anonymt id for købet. Mangler ét af dem, sendes intet (aldrig et gættet beløb).
  // Samme tx sendes højst én gang fra denne browser; Google fjerner selv dubletter med samme transaction_id.
  // Vores egne telefoner (jd_me), robotter og testordrer (serveren giver ads = null) tæller aldrig med.
  var SENT = "jd_koeb_sendt", wait = [];
  function sent() { try { var a = JSON.parse(localStorage.getItem(SENT) || "[]"); return Array.isArray(a) ? a : [] } catch (e) { return [] } }
  function buy(o) {
    if (!o || !(Number(o.kr) > 0) || !o.tx) return;
    try { if (localStorage.getItem("jd_me")) return; } catch (e) {}
    if (/bot|crawl|spider|slurp|preview|lighthouse/i.test(navigator.userAgent)) return;
    var v = get();
    if (v === null) { wait.push(o); return; } // intet valg endnu → sendes kun, hvis kunden trykker «Accepter alle» på denne side
    if (v !== "all") return;
    var tx = String(o.tx), a = sent();
    if (a.indexOf(tx) >= 0) return;
    a.unshift(tx); try { localStorage.setItem(SENT, JSON.stringify(a.slice(0, 20))); } catch (e) {}
    var p = { send_to: CONV, value: Number(o.kr), currency: "DKK", transaction_id: tx };
    if (!loaded) { queue.push(["event", "conversion", p]); load(); } else gtag("event", "conversion", p);
  }
  // siden kan være færdig før dette script: den lægger købet i window.jdKoeb
  (window.jdKoeb || []).forEach(buy);
  window.jdKoeb = { push: buy };

  var css = "#jdck{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:100000;width:min(440px,calc(100% - 20px));background:#fff;border:1px solid #C9A45A;border-radius:14px;padding:16px 16px 12px;box-shadow:0 8px 28px rgba(7,29,50,.28);font:400 14px/1.5 Inter,system-ui,sans-serif;color:#2b2b2b}" +
    "#jdck h2{margin:0 0 6px;font:600 16px/1.3 Inter,system-ui,sans-serif;color:#071D32;display:flex;align-items:center;gap:8px}" +
    "#jdck p{margin:0 0 12px;font-size:13.5px}" +
    "#jdck .b{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    "#jdck button{all:unset;box-sizing:border-box;text-align:center;cursor:pointer;background:#071D32;color:#fff;border-radius:10px;padding:12px 6px;font:600 14px/1.2 Inter,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}" +
    "#jdck button:focus-visible{outline:2px solid #C9A45A;outline-offset:2px}" +
    "#jdck a{display:block;text-align:center;margin-top:10px;color:#071D32;font-size:12.5px}" +
    "html.ck-on .scta,html.ck-on .jdc-b,html.ck-on #scta{display:none!important}";

  function privacyHref() {
    var a = document.querySelector('footer a[href*="privatlivspolitik"],footer a[href*="privacy"],footer a[href*="datenschutz"],footer a[href*="integritet"]');
    return a ? a.getAttribute("href").split("#")[0] + "#s8" : "/privatlivspolitik.html#s8";
  }
  function show() {
    if (document.getElementById("jdck")) return;
    if (!document.getElementById("jdckcss")) { var st = document.createElement("style"); st.id = "jdckcss"; st.textContent = css; document.head.appendChild(st); }
    var d = document.createElement("div");
    d.id = "jdck"; d.setAttribute("role", "dialog"); d.setAttribute("aria-live", "polite"); d.setAttribute("aria-label", T[0]);
    d.innerHTML = '<h2><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#071D32" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9 3 3 0 0 0 3 3 3 3 0 0 0 3 3 3 3 0 0 0 3 3z"/><circle cx="8.5" cy="10.5" r=".8"/><circle cx="14.5" cy="15.5" r=".8"/><circle cx="9.5" cy="16" r=".8"/></svg></h2><p></p><div class="b"><button type="button" data-v="all"></button><button type="button" data-v="nec"></button></div><a></a>';
    d.querySelector("h2").appendChild(document.createTextNode(T[0]));
    d.querySelector("p").textContent = T[1];
    var bs = d.querySelectorAll("button"); bs[0].textContent = T[2]; bs[1].textContent = T[3];
    var a = d.querySelector("a"); a.textContent = T[4]; a.href = privacyHref();
    d.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button[data-v]"); if (!b) return;
      var v = b.getAttribute("data-v"); save(v); d.remove(); document.documentElement.classList.remove("ck-on");
      if (v === "all") { load(); wait.splice(0).forEach(buy); try { window.dispatchEvent(new Event("jd-samtykke")); } catch (x) {} }
      else if (loaded) location.reload(); // trak samtykket tilbage → genindlæs uden Google-script
    });
    document.body.appendChild(d);
    document.documentElement.classList.add("ck-on");
  }
  function footerLink() {
    var p = document.querySelector('footer a[href*="privatlivspolitik"],footer a[href*="privacy"],footer a[href*="datenschutz"],footer a[href*="integritet"]');
    if (!p || document.getElementById("jdckset")) return;
    var a = document.createElement("a"); a.href = "#"; a.id = "jdckset"; a.textContent = T[5];
    a.addEventListener("click", function (e) { e.preventDefault(); show(); });
    p.parentNode.insertBefore(a, p.nextSibling);
    p.parentNode.insertBefore(document.createTextNode(" · "), a);
  }
  function start() {
    footerLink();
    var v = get();
    if (v === "all") load();
    else if (!v && !/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent)) show();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
