/* JustDry Privé – priserne (Farshid 26. dec kl. 18.13: kunden skal se dem, FØR hun siger ja). Bruges på prive.html og i appen.
   Øverst det mest brugte, resten foldet sammen i kategorier, så det aldrig er én lang liste. Priserne er altid databasens; kategorierne kommer fra prisliste.js. */
(function () {
  'use strict';
  var C = window.JUSTDRY, TOP = ['wash-iron', 'wash-fold', 'shirt', 'trousers', 'suit', 'dress', 'coat-short'], KG = { 'wash-iron': 1, 'wash-fold': 1, curtains: 1 }, data = null;
  function e(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) }
  function row(s) { return '<div class="r"><span>' + e(s.name.replace(/ \((pr\. kg)\)$/, '')) + '</span><b>' + String(Math.round(s.price)).replace(/\B(?=(\d{3})+$)/g, '.') + ' kr.' + (KG[s.code] ? ' pr. kg' : '') + '</b></div>' }
  function get() {
    if (data) return Promise.resolve(data);
    function q(u) { return fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/' + u, { headers: { apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey } }).then(function (r) { if (!r.ok) throw 0; return r.json() }) }
    /* Kun Privé (Farshid 26. dec kl. 19.18): kunden vælger med eller uden strygning. Prisen med strygning står i settings.prive_wash_price. */
    return Promise.all([q('services?active=eq.true&select=code,name,price,category&order=sort'), q('settings?key=eq.prive_wash_price&select=value')]).then(function (a) {
      var l = a[0], p = a[1] && a[1][0] && Number(a[1][0].value); if (!Array.isArray(l) || !l.length || !p) throw 0;
      l.unshift({ code: 'wash-iron', name: 'Vask & strygning (pr. kg)', price: p, category: 'Tøj' }); return data = l });
  }
  window.JDPris = function (box) {
    if (!box) return; var all = false, op = '';
    function draw(l) {
      var by = {}; l.forEach(function (s) { by[s.code] = s });
      var top = TOP.filter(function (c) { return by[c] }), sec = function (t, d, l) { return l.length ? '<p class="pt"><b>' + t + '</b>' + d + '</p><div class="f">' + l.map(function (c) { return row(by[c]) }).join('') + '</div>' : '' };
      /* Farshid 26. dec kl. 18.23: kunden skal kunne se, hvad der er vask, og hvad der er rens. Hun sorterer kun ét: i vaskeposen eller ej. Lyst/mørkt sorterer vi selv. */
      var h = sec('Vask', 'Alt i vaskeposen. Du vælger selv, om vi skal stryge det.', top.filter(function (c) { return KG[c] })) + '<p class="nt">Med strygning stryger vi dit tøj – også T-shirts. Undertøj, strømper, håndklæder og andre personlige ting lægger vi sammen.</p>' + sec('Rens', 'Resten af tasken – renset og presset', top.filter(function (c) { return !KG[c] }));
      if (!all) h += '<button class="o" type="button" data-pa>Se alle priser</button>';
      else h += '<div class="pc">' + JDPL.cats().filter(function (k) { return k.key !== 'popular' }).map(function (k) {
        var x = l.filter(function (s) { return !/^wash-/.test(s.code) && !/^rug/.test(s.code) && JDPL.cat({ code: s.code, cat: s.category }) === k.key }); if (!x.length) return '';
        var on = op === k.key; return '<button type="button" data-pk="' + k.key + '" aria-expanded="' + on + '">' + e(k.name) + '<i>›</i></button>' + (on ? '<div class="f">' + x.map(row).join('') + '</div>' : '') }).join('') + '</div>';
      box.innerHTML = h;
    }
    function load() { box.innerHTML = '<p class="nt">Henter priserne …</p>'; get().then(draw).catch(function () { box.innerHTML = '<p class="l">Priserne kunne ikke hentes.</p><button class="o" type="button" data-pr style="margin-top:12px">Prøv igen</button>' }) }
    box.onclick = function (ev) { var b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); var d = b.dataset; if ('pr' in d) return load(); if ('pa' in d) all = true; else if (d.pk) op = op === d.pk ? '' : d.pk; draw(data); if (d.pk) { var n = box.querySelector('[data-pk="' + d.pk + '"]'); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }) } };
    load();
  };
  window.JDPris.kg = function () { return get().then(function (l) { var f = function (c) { return Math.round(l.filter(function (s) { return s.code === c })[0].price) }; return [f('wash-fold'), f('wash-iron')] }) };
  if (document.getElementById('prl')) window.JDPris(document.getElementById('prl'));
})();
