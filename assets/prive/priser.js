/* JustDry Privé – priserne (Farshid 26. dec kl. 18.13: kunden skal se dem, FØR hun siger ja). Bruges på prive.html og i appen.
   Øverst det mest brugte, resten foldet sammen i kategorier, så det aldrig er én lang liste. Priserne er altid databasens; kategorierne kommer fra prisliste.js. */
(function () {
  'use strict';
  var C = window.JUSTDRY, TOP = ['wash-fold', 'shirt', 'trousers', 'suit', 'dress', 'coat-short'], KG = { 'wash-fold': 1, curtains: 1 }, data = null;
  function e(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) }
  function row(s) { return '<div class="r"><span>' + e(s.name.replace(/ \((pr\. kg|pr\. m²)\)$/, '')) + '</span><b>' + String(Math.round(s.price)).replace(/\B(?=(\d{3})+$)/g, '.') + ' kr.' + (KG[s.code] ? ' pr. kg' : /^rug/.test(s.code) ? ' pr. m²' : '') + '</b></div>' }
  function get() {
    if (data) return Promise.resolve(data);
    function q(u) { return fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/' + u, { headers: { apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey } }).then(function (r) { if (!r.ok) throw 0; return r.json() }) }
    /* Kun Privé (Farshid 26. dec kl. 19.13): «Vask & strygning» i stedet for Vask & fold, egen pris i settings.prive_wash_price. */
    return Promise.all([q('services?active=eq.true&code=neq.stain&select=code,name,price,category&order=sort'), q('settings?key=eq.prive_wash_price&select=value')]).then(function (a) {
      var l = a[0], p = a[1] && a[1][0] && Number(a[1][0].value); if (!Array.isArray(l) || !l.length || !p) throw 0;
      l.forEach(function (s) { if (s.code === 'wash-fold') { s.name = 'Vask & strygning (pr. kg)'; s.price = p } }); return data = l });
  }
  window.JDPris = function (box) {
    if (!box) return; var all = false, op = '';
    function draw(l) {
      var by = {}; l.forEach(function (s) { by[s.code] = s });
      var top = TOP.filter(function (c) { return by[c] }), sec = function (t, d, l) { return l.length ? '<p class="pt"><b>' + t + '</b>' + d + '</p><div class="f">' + l.map(function (c) { return row(by[c]) }).join('') + '</div>' : '' };
      /* Farshid 26. dec kl. 18.23: kunden skal kunne se, hvad der er vask, og hvad der er rens. Hun sorterer kun ét: i vaskeposen eller ej. Lyst/mørkt sorterer vi selv. */
      var h = sec('Vask', 'Én pris for alt i vaskeposen. Vi vasker, stryger og lægger sammen – også T-shirts og sengetøj. Kun undertøj, strømper og håndklæder stryger vi ikke.', top.filter(function (c) { return KG[c] })) + sec('Rens', 'Resten af tasken – renset og presset', top.filter(function (c) { return !KG[c] })) + sec('Tæppe', 'Vi måler det og tager billeder, når vi henter det', ['rug', 'rug-hand'].filter(function (c) { return by[c] }));
      if (by['rug-hand'] && window.JDRep) h += '<p class="pt"><b>Reparation af tæpper</b>Du får den præcise pris, før vi går i gang</p><div class="f"><div class="r"><span>Frynser og kanter på håndknyttet tæppe</span><b>' + JDPris.rep()[0] + '</b></div><div class="r"><span>Huller</span><b>' + JDPris.rep()[1] + '</b></div></div>';
      if (!all) h += '<button class="o" type="button" data-pa>Se alle priser</button>';
      else h += '<div class="pc">' + JDPL.cats().filter(function (k) { return k.key !== 'popular' }).map(function (k) {
        var x = l.filter(function (s) { return s.code !== 'wash-fold' && !/^rug/.test(s.code) && JDPL.cat({ code: s.code, cat: s.category }) === k.key }); if (!x.length) return '';
        var on = op === k.key; return '<button type="button" data-pk="' + k.key + '" aria-expanded="' + on + '">' + e(k.name) + '<i>›</i></button>' + (on ? '<div class="f">' + x.map(row).join('') + '</div>' : '') }).join('') + '</div>';
      box.innerHTML = h;
    }
    function load() { box.innerHTML = '<p class="nt">Henter priserne …</p>'; get().then(draw).catch(function () { box.innerHTML = '<p class="l">Priserne kunne ikke hentes.</p><button class="o" type="button" data-pr style="margin-top:12px">Prøv igen</button>' }) }
    box.onclick = function (ev) { var b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); var d = b.dataset; if ('pr' in d) return load(); if ('pa' in d) all = true; else if (d.pk) op = op === d.pk ? '' : d.pk; draw(data); if (d.pk) { var n = box.querySelector('[data-pk="' + d.pk + '"]'); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }) } };
    load();
  };
  if (document.getElementById('prl')) window.JDPris(document.getElementById('prl'));
  /* Tæppereparation (Farshid 27. dec): samme priser som på resten af sitet – JDRep i prisliste.js */
  JDPris.rep = function () { var k = JDRep.kr, f = function (v) { return String(v).replace(/\B(?=(\d{3})+$)/g, '.') }; return [f(k[0]) + '–' + f(k[1]) + ' kr. pr. m', 'fra ' + f(k[2]) + ' kr.'] };
})();
