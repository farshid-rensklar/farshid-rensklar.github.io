/* Admin → Hoteller & Airbnb (kun admin, 1. jan 2027, Farshid). Ét kort pr. sted med QR-kort: scanninger, bestillinger og tøj. Data: RPC qr_partner_list().
   Hvid = har sagt ja · grøn ✓ = første betalte bestilling er kommet (sker af sig selv) · orange = ingen bestilling i 30 dage. */
(function () {
  'use strict';
  var W = null, L = 0, F = false, O = {}, ALL = {}, SHOW = false, EX = null, KEY = 'jd_qr_set', DAY = 864e5;
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) }
  function kr(n) { return Math.round(+n || 0).toString().replace(/\B(?=(\d{3})+$)/g, '.') + ' kr.' }
  function dt(s, o) { return s ? new Date(String(s).length === 10 ? s + 'T12:00' : s).toLocaleDateString('da-DK', o || { day: 'numeric', month: 'long' }) : '' }
  function pl(n, a, b) { return n + ' ' + (n === 1 ? a : b) }
  function get(k) { try { return localStorage.getItem(k) } catch (_) { return null } }
  function put(k, v) { try { localStorage.setItem(k, v) } catch (_) { } }
  function its(o) { return (o.items || []).map(function (i) { return { n: i.n || i.name || '', q: +(i.q || i.qty) || 1 } }).filter(function (i) { return i.n }) }
  function good(p) { return p.orders.filter(function (o) { return o.live }) }
  function paid(p) { return good(p).filter(function (o) { return o.paid }) }
  function state(p) { var a = paid(p); if (!a.length) return 'ny'; return Date.now() - Math.max.apply(0, good(p).map(function (o) { return +new Date(o.at) })) > 30 * DAY ? 'stille' : 'aktiv' }
  function per(p, a, b) { return good(p).filter(function (o) { var t = +new Date(o.at); return t >= a && (!b || t < b) }) }
  function sum(l) { return l.reduce(function (n, o) { return n + (o.paid ? +o.kr || 0 : 0) }, 0) }
  function of(kind) { return ((EX || W || {}).partners || []).filter(function (p) { return p.kind === kind }) }
  function seen(kind) { return +get(KEY + '_' + kind) || 0 }
  function fresh(p) { var s = seen(p.kind); return good(p).filter(function (o) { return +new Date(o.at) > s }).length }
  function top(p) { var m = {}; good(p).forEach(function (o) { its(o).forEach(function (i) { m[i.n] = (m[i.n] || 0) + i.q }) }); return Object.keys(m).sort(function (a, b) { return m[b] - m[a] }).slice(0, 4).map(function (k) { return m[k] + ' × ' + k }) }
  var LN = { da: 'Dansk', en: 'Engelsk', de: 'Tysk', sv: 'Svensk' }, ST = { bestilt: ['Bestilt', 'new'], hentet: ['Hos os', ''], leveret: ['✓ Leveret', 'ok'], aflyst: ['Aflyst', 'off'], mangler: ['Tøjet var der ikke', 'new'] };
  var SI = { ny: ['Samarbejder', 'off'], aktiv: ['✓ Aktiv', 'ok'], stille: ['Stille i 30 dage', 'new'] };
  function langs(p) { var m = {}; good(p).forEach(function (o) { var k = LN[o.lang] || 'Dansk'; m[k] = (m[k] || 0) + 1 }); return Object.keys(m).sort(function (a, b) { return m[b] - m[a] }).map(function (k) { return k + ' ' + m[k] }).join(' · ') }
  var CSS = '<style>.qa{max-width:680px;display:grid;gap:12px}.qa .card{padding:0;overflow:hidden}.qa-s{display:grid;grid-template-columns:repeat(3,1fr)}.qa-s>div{padding:16px 10px;text-align:center;border-left:1px solid var(--line)}.qa-s>div:first-child{border:0}.qa-s b{display:block;font-size:24px;line-height:1.2;font-variant-numeric:tabular-nums;white-space:nowrap}.qa-s small{display:block;color:var(--soft);font-size:13px;margin-top:2px}' +
    '.qa-h{display:grid;grid-template-columns:40px 1fr 18px;gap:12px;align-items:center;width:100%;min-height:72px;padding:12px 16px;border:0;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.qa-d{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:18px;border:2px solid var(--line);color:var(--soft)}.qa-d.aktiv{background:#2E7D32;border-color:#2E7D32;color:#fff}.qa-d.stille{border-color:#D9822B;color:#D9822B}' +
    '.qa-h b{font-size:17px}.qa-h b{display:block;line-height:1.3}.qa-p{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.qa-h small{display:block;color:var(--soft);font-size:14px;margin-top:3px}.qa-h>i{font-style:normal;font-size:24px;color:var(--soft);transition:transform .15s}.qa-h[aria-expanded=true]>i{transform:rotate(90deg)}' +
    '.qa-b{border-top:1px solid var(--line);padding:0 16px 16px}.qa-b .qa-s{margin:0 -16px;border-bottom:1px solid var(--line)}.qa-b .qa-s>div{padding:12px 6px}.qa-b .qa-s b{font-size:19px}.qa-b h3{font-size:15px;margin:16px 0 4px}.qa-b p{margin:0;line-height:1.5}.qa-o{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:12px 0;border-top:1px solid var(--line)}.qa-o:first-of-type{border-top:0}.qa-o p{grid-column:1/-1;font-size:15px}.qa-o .k{font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}.qa-o small{color:var(--soft);font-size:14px}.qa-o.x{opacity:.6}' +
    '.qa-t{display:flex;gap:8px;flex-wrap:wrap}.qa-t .btn{min-height:44px}.qa-b .btn{min-height:44px;margin-top:12px;width:100%}</style>';
  function tip(p) {
    var s = p.scan, n = good(p).length;
    if (state(p) === 'stille') return 'Ring, og spørg, om kortet stadig står fremme.';
    if (!n && s >= 15) return 'Mange scanner, men ingen bestiller endnu.';
    if (!s && Date.now() - new Date(p.yes + 'T12:00') > 14 * DAY) return 'Ingen har scannet kortet endnu. Spørg, hvor det står.';
    return '';
  }
  function order(o) {
    var st = ST[o.st] || ST.bestilt, who = [o.room ? 'Værelse ' + o.room : o.adr, o.name].filter(Boolean).join(' · ');
    return '<div class="qa-o' + (o.live ? '' : ' x') + '"><div><b>' + e(dt(o.at)) + '</b> <span class="pill ' + st[1] + '">' + st[0] + '</span></div><span class="k">' + (o.paid ? kr(o.kr) : 'Ikke betalt') + '</span><p>' + (its(o).map(function (i) { return i.q + ' × ' + e(i.n) }).join(', ') || 'Intet tøj skrevet') + '</p>' + (who ? '<p><small>' + e(who) + '</small></p>' : '') + '</div>';
  }
  function card(p) {
    var s = state(p), g = good(p), o = !SHOW && !!O[p.slug], f = SHOW ? 0 : fresh(p), t = tip(p), T = top(p), N = ALL[p.slug] ? p.orders.length : 8;
    var head = '<span class="qa-d ' + s + '" aria-hidden="true">' + (s === 'aktiv' ? '✓' : s === 'stille' ? '!' : '') + '</span><span><b>' + e(p.name) + '</b><small>' + (g.length ? pl(g.length, 'bestilling', 'bestillinger') + (SHOW ? '' : ' · ' + kr(sum(g))) : 'Ingen bestillinger endnu') + '</small><span class="qa-p"><span class="pill ' + SI[s][1] + '">' + SI[s][0] + '</span>' + (f ? '<span class="pill new">' + f + ' ny' + (f > 1 ? 'e' : '') + '</span>' : '') + '</span></span>';
    if (SHOW) return '<div class="card"><div class="qa-h" style="cursor:default;grid-template-columns:40px 1fr">' + head + '</div></div>';
    return '<div class="card"><button type="button" class="qa-h" data-qa="' + e(p.slug) + '" aria-expanded="' + o + '">' + head + '<i aria-hidden="true">›</i></button>' + (o ? '<div class="qa-b"><div class="qa-s"><div><b>' + p.scan + '</b><small>har scannet</small></div><div><b>' + g.length + '</b><small>har bestilt</small></div><div><b>' + kr(sum(g)) + '</b><small>i alt</small></div></div>' +
      (t ? '<p style="margin-top:12px;color:var(--warn)">' + t + '</p>' : '') + (T.length ? '<h3>Mest bestilt</h3><p>' + T.map(e).join('<br>') + '</p><h3>Gæsternes sprog</h3><p>' + e(langs(p)) + '</p>' : '') +
      '<h3>Bestillinger</h3>' + (p.orders.length ? p.orders.slice(0, N).map(order).join('') + (p.orders.length > N ? '<button type="button" class="btn line" data-qall="' + e(p.slug) + '">Vis alle ' + p.orders.length + '</button>' : '') : '<p class="hint" style="margin:0">Den første bestilling kommer her af sig selv.</p>') +
      '<p class="hint">Samarbejder siden ' + e(dt(p.yes, { day: 'numeric', month: 'long', year: 'numeric' })) + '</p></div>' : '') + '</div>';
  }
  function diff(a, b) { return !a && !b ? '' : a === b ? 'som sidste måned' : (a > b ? '+' : '−') + Math.abs(a - b) + ' fra sidste måned' }
  window.JDQr = {
    nav: [['hoteller', 'Hoteller', 1], ['boliger', 'Airbnb & boliger', 1]],
    n: function (sec) { var k = sec === 'hoteller' ? 'hotel' : 'bolig'; return W ? (W.partners || []).filter(function (p) { return p.kind === k }).reduce(function (a, p) { return a + fresh(p) }, 0) : 0 },
    demo: function (d) { EX = d },
    html: function (sec) {
      var k = sec === 'hoteller' ? 'hotel' : 'bolig', D = EX || W;
      if (!D) return '<p class="hint">' + (F ? 'Kunne ikke hente. Prøv igen om lidt.' : 'Henter …') + '</p>';
      var P = of(k).slice(), m0 = +new Date(D.m0), m1 = +new Date(D.m1), a = 0, n = 0, n1 = 0, k0 = 0, R = { aktiv: 0, stille: 1, ny: 2 };
      P.forEach(function (p) { if (state(p) === 'aktiv') a++; var x = per(p, m0); n += x.length; k0 += sum(x); n1 += per(p, m1, m0).length });
      P.sort(function (x, y) { return R[state(x)] - R[state(y)] || good(y).length - good(x).length || x.name.localeCompare(y.name, 'da') });
      var one = k === 'hotel' ? ['hotel', 'hoteller'] : ['firma', 'firmaer'], an = k === 'hotel' && !SHOW ? D.andre || [] : [];
      return CSS + '<div class="qa"><div class="card qa-s"><div><b>' + P.length + '</b><small>' + (P.length === 1 ? one[0] : one[1]) + '</small></div><div><b' + (a ? ' style="color:light-dark(#2E7D32,#7FD38A)"' : '') + '>' + a + '</b><small>' + (a === 1 ? 'aktivt' : 'aktive') + '</small></div><div><b>' + n + '</b><small>' + (n === 1 ? 'bestilling' : 'bestillinger') + '<br>i denne måned</small></div></div>' +
        (SHOW ? '' : n || n1 ? '<p class="hint" style="margin:0">' + kr(k0) + ' i denne måned' + (diff(n, n1) ? ' · ' + diff(n, n1) : '') + '</p>' : '') +
        P.map(card).join('') +
        (an.length ? '<div class="card" style="padding:16px"><b>Bestilt fra andre hoteller</b><p class="hint" style="margin:4px 0 0">' + an.map(function (x) { return e(x.name) + ' ' + x.n }).join(' · ') + '</p></div>' : '') +
        '<div class="qa-t"><button type="button" class="btn line" data-qshow>' + (SHOW ? 'Tilbage til min visning' : 'Vis til andre') + '</button></div>' + (SHOW ? '' : '<p class="hint" style="margin:0">«Vis til andre» skjuler gæster, tøj og beløb.</p>') + '</div>';
    },
    load: function (db, done, force) {
      if (!force && Date.now() - L < 6e4) return; L = Date.now();
      db.rpc('qr_partner_list').then(function (r) { if (r.error || !r.data) { F = true; L = 0; if (!W) setTimeout(done, 0); L = Date.now(); return } F = false; W = r.data; done() }, function () { F = true; if (!W) done() });
    },
    /* Kaldes, når man forlader siden: det, man har set, er ikke længere «nyt» */
    left: function (sec) { var k = sec === 'hoteller' ? 'hotel' : sec === 'boliger' ? 'bolig' : ''; SHOW = false; if (k && W) put(KEY + '_' + k, Date.now()) },
    attach: function (el, render) {
      el.querySelectorAll('[data-qa]').forEach(function (b) { b.onclick = function () { O[b.dataset.qa] = !O[b.dataset.qa]; render() } });
      el.querySelectorAll('[data-qall]').forEach(function (b) { b.onclick = function () { ALL[b.dataset.qall] = 1; render() } });
      var s = el.querySelector('[data-qshow]'); if (s) s.onclick = function () { SHOW = !SHOW; render(); window.scrollTo(0, 0) };
    }
  };
})();
