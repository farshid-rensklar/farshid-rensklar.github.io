/* Admin → Privé (kun admin). ALT fra en Privé-kunde – taske, ekspres, tæppe, vask igen – står HER, samlet pr. kunde (Farshid 26. dec 2026). Data: RPC prive_week() */
(function () {
  'use strict';
  var W = null, L = 0, F = false, O = {}, EX = false;
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) }
  function dt(s, o) { return s ? new Date(s + 'T12:00').toLocaleDateString('da-DK', o || { weekday: 'short', day: 'numeric', month: 'short' }) : '' }
  function big(s) { return dt(s, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, function (c) { return c.toUpperCase() }) }
  function kr(n) { return Math.round(+n || 0).toString().replace(/\B(?=(\d{3})+$)/g, '.') + ' kr.' }
  function iso(n) { var d = new Date(Date.now() + n * 864e5); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  var K = { taske: 'Taske', ekspres: 'Ekspres', taeppe: 'Tæppe', igen: 'Vask igen' }, ST = { ny: 'Ny', set: 'Set', klaret: 'Klaret', annulleret: 'Aflyst', 'bekræftet': 'Aftalt', hentet: 'Hentet', 'i rens': 'I rens', klar: 'Klar', leveret: 'Leveret' };
  function live(i) { return i.kind === 'taske' ? i.status !== 'leveret' && i.status !== 'annulleret' : i.status === 'ny' || i.status === 'set' }
  function news(m) { return m.items.filter(function (i) { return i.status === 'ny' }).length }
  function sample() {
    return { day: iso(5), open: 'false', members: [
      { id: -1, name: 'Anna Holm', phone: '20000001', address: 'Eksempelvej 1, 2900 Hellerup', bag: 1, status: 'aktiv', slot: '12–14', chosen: true, items: [{ id: 1, kind: 'taeppe', d: iso(5), status: 'ny' }, { id: 2, kind: 'ekspres', d: iso(1), status: 'ny' }, { id: 3, kind: 'taske', d: iso(-2), status: 'i rens', kr: 502, paid: true, txt: 'Jakkesæt, 2 × Skjorte, Kjole' }, { id: 4, kind: 'taske', d: iso(-9), status: 'leveret', kr: 388, paid: true, txt: '4 × Skjorte, Bukser' }] },
      { id: -2, name: 'Bo Lund', phone: '20000002', address: 'Eksempelvej 2, 3000 Helsingør', bag: 2, status: 'aktiv', slot: '10–12', chosen: false, items: [{ id: 5, kind: 'taske', d: iso(-2), status: 'i rens', kr: 1240, paid: true, txt: '10 × Skjorte, Frakke, lang' }] },
      { id: -3, name: 'Clara Winther', phone: '20000003', address: 'Eksempelvej 3, 2960 Rungsted', bag: 3, status: 'aktiv', pause_to: iso(20), items: [{ id: 6, kind: 'igen', d: iso(-3), status: 'klaret', note: 'Den hvide skjorte havde en plet' }] }] };
  }
  var CSS = '<style>.pv{max-width:640px;display:grid;gap:12px}.pv .card{padding:0;overflow:hidden}.pv-h{display:grid;grid-template-columns:52px 1fr 20px;gap:12px;align-items:center;width:100%;padding:14px 16px;border:0;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.pv-n{width:52px;height:52px;border-radius:50%;border:2px solid #C9A45A;display:grid;place-items:center;font-weight:700;font-size:15px;white-space:nowrap}.pv-h b{display:block;font-size:17px}.pv-h small{color:var(--soft);font-size:14px;display:block}.pv-c{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}.pv-h>i{font-style:normal;font-size:24px;color:var(--soft);transition:transform .15s}.pv-h[aria-expanded=true]>i{transform:rotate(90deg)}.pv-b{padding:0 16px 14px}.pv-b h3{font-size:13px;font-weight:600;color:var(--soft);margin:14px 0 2px}.pv-r{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;padding:11px 0;border-top:1px solid var(--line)}.pv-r p{margin:2px 0 0;color:var(--soft);font-size:14px}.pv-a{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:2px 0 4px}.pv-a .btn{display:flex;align-items:center;justify-content:center;min-height:46px}.pv-r .btn{min-height:44px;min-width:84px}</style>';
  function row(i, ex) {
    var b = i.kind !== 'taske' && live(i) && !ex ? '<button type="button" class="btn sm" data-pvw="' + i.id + '" data-to="' + (i.status === 'ny' ? 'set' : 'klaret') + '">' + (i.status === 'ny' ? 'Set' : 'Klaret') + '</button>' : '<span class="pill' + (i.status === 'ny' ? ' new' : i.status === 'leveret' || i.status === 'klaret' ? ' ok' : '') + '">' + e(ST[i.status] || i.status) + '</span>';
    return '<div class="pv-r"><div><b>' + K[i.kind] + '</b> · ' + e(dt(i.d)) + (i.kr != null ? '<p>' + e(i.txt || '') + '</p><p>' + kr(i.kr) + ' · ' + (i.paid ? 'Betalt' : 'Ikke betalt') + '</p>' : i.note ? '<p>«' + e(i.note) + '»</p>' : '') + '</div>' + b + '</div>';
  }
  function card(m, ex) {
    var o = !!O[m.id], n = m.items.filter(live), g = m.items.filter(function (i) { return !live(i) }), seen = {};
    var chips = n.filter(function (i) { if (seen[i.kind]) return false; return seen[i.kind] = 1 }).map(function (i) { var x = n.some(function (y) { return y.kind === i.kind && y.status === 'ny' }); return '<span class="pill' + (x ? ' new' : '') + '">' + K[i.kind] + (x ? ' · ny' : '') + '</span>' }).join('');
    var s = m.status === 'stoppet' ? 'Stoppet' : m.status === 'ny' ? 'Mangler kort' : m.pause_to ? 'Pause til ' + dt(m.pause_to) : m.slot ? 'Kl. ' + m.slot + (m.chosen ? ' · valgt' : ' · som sidst') : 'Har ikke valgt tid';
    return '<div class="card"><button type="button" class="pv-h" data-pvo="' + m.id + '" aria-expanded="' + o + '"><span class="pv-n">' + (m.bag ? 'Nº ' + m.bag : '–') + '</span><span><b>' + e(m.name) + '</b><small>' + e(s) + '</small>' + (chips ? '<span class="pv-c">' + chips + '</span>' : '') + '</span><i aria-hidden="true">›</i></button>' +
      (o ? '<div class="pv-b"><div class="pv-a"><a class="btn" href="' + (ex ? '#prive' : 'tel:+45' + e(m.phone)) + '">Ring</a><a class="btn line" ' + (ex ? 'href="#prive"' : 'target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(m.address) + '"') + '>Kort</a></div><p class="hint" style="margin:8px 0 0">' + e(m.address) + '<br>' + e(m.phone) + '</p>' + (n.length ? '<h3>Nu</h3>' + n.map(function (i) { return row(i, ex) }).join('') : '') + (g.length ? '<h3>Tidligere</h3>' + g.map(function (i) { return row(i, ex) }).join('') : '') + (m.items.length ? '' : '<p class="hint" style="margin:12px 0 0">Ingen bestillinger endnu.</p>') + '</div>' : '') + '</div>';
  }
  window.JDPrive = {
    n: function () { return W ? W.members.reduce(function (a, m) { return a + news(m) }, 0) : 0 },
    html: function () {
      if (F && !W) return '<p class="hint">Kunne ikke hente Privé. Tryk Opdater.</p>'; if (!W) return '<p class="hint">Henter …</p>';
      var ex = EX && !W.members.length, D = ex ? sample() : W, a = D.members.slice(), go = a.filter(function (m) { return m.status === 'aktiv' && !m.pause_to });
      function rank(m) { return m.status === 'stoppet' ? 3 : m.status === 'ny' ? 2 : m.pause_to ? 1 : 0 }
      a.sort(function (x, y) { return (news(y) > 0) - (news(x) > 0) || rank(x) - rank(y) || String(x.slot || '~').localeCompare(String(y.slot || '~')) || (x.bag || 1e6) - (y.bag || 1e6) });
      return CSS + '<div class="pv">' + (W.open === 'true' ? '' : '<p class="hint" style="margin:0">Lukket: ingen kan melde sig til endnu.</p>') +
        (ex ? '<p class="hint" style="margin:0">Eksempel – ikke rigtige kunder.</p>' : '') +
        (a.length ? '<h2 style="margin:6px 0 0">' + e(big(D.day)) + ' · ' + go.length + (go.length === 1 ? ' kunde' : ' kunder') + '</h2>' + a.map(function (m) { return card(m, ex) }).join('') : '<div class="empty">Ingen Privé-kunder endnu.</div>') +
        (W.members.length ? '' : '<button type="button" class="btn line" data-pvx style="min-height:48px">' + (ex ? 'Skjul eksemplet' : 'Vis et eksempel') + '</button>') +
        '<div class="pv-a" style="margin-top:4px">' + [['prive.html#demo', 'Se siden ›'], ['prive-app.html#demo', 'Se appen ›']].map(function (x) { return '<a class="btn" href="' + x[0] + '" target="_blank" rel="noopener">' + x[1] + '</a>' }).join('') + '</div></div>';
    },
    /* Hentes højst én gang i minuttet; done() kaldes kun, når der er noget nyt */
    load: function (db, done, force) {
      if (!force && Date.now() - L < 60000) return; L = Date.now(); var b = JSON.stringify(W), f = F;
      db.rpc('prive_week').then(function (r) { F = !!r.error || !r.data; if (!F) W = r.data; if (JSON.stringify(W) !== b || F !== f) done() });
    },
    attach: function (el, db, render) {
      el.querySelectorAll('[data-pvo]').forEach(function (b) { b.onclick = function () { var k = b.dataset.pvo; O[k] = !O[k]; render() } });
      el.querySelectorAll('[data-pvx]').forEach(function (b) { b.onclick = function () { EX = !EX; O = EX ? { '-1': true } : {}; render() } });
      el.querySelectorAll('[data-pvw]').forEach(function (b) { b.onclick = function () { b.disabled = true; db.from('prive_wishes').update({ status: b.dataset.to }).eq('id', b.dataset.pvw).then(function (r) { if (r && r.error) { b.disabled = false; b.textContent = 'Prøv igen'; return } JDPrive.load(db, render, 1) }) } });
    }
  };
})();
