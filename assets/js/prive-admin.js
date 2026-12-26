/* Admin → Privé (kun admin): faste kunder til næste torsdag, ønsker og status. Data fra RPC prive_week() (26. dec 2026) */
(function () {
  'use strict';
  var W = null, L = 0, F = '';
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) }
  function d(s) { return s ? new Date(s + 'T12:00').toLocaleDateString('da-DK', { weekday: 'long', day: 'numeric', month: 'long' }) : '' }
  var K = { ekspres: 'Ekspres', taeppe: 'Tæppe', igen: 'Vask igen' };
  function tel(p) { return '<a href="tel:+45' + e(p) + '">' + e(p) + '</a>' }
  window.JDPrive = {
    html: function () {
      if (F) return '<p class="hint">Kunne ikke hente Privé. Tryk Opdater.</p>'; if (!W) return '<p class="hint">Henter …</p>';
      var a = W.members.filter(function (m) { return m.status === 'aktiv' }), n = W.members.filter(function (m) { return m.status === 'ny' }), go = a.filter(function (m) { return !m.pause_to }), g = {};
      go.forEach(function (m) { var s = m.slot || 'Ingen tid valgt'; (g[s] = g[s] || []).push(m) });
      function row(m) { return '<div style="padding:12px 0;border-top:1px solid rgba(7,29,50,.12)"><b>' + (m.bag ? 'Taske ' + m.bag + ' · ' : '') + e(m.name) + '</b><br>' + e(m.address) + '<br>' + tel(m.phone) + (m.status === 'ny' ? ' · mangler kort' : m.pause_to ? ' · pause til ' + d(m.pause_to) : m.slot && !m.chosen ? ' · tid som sidst' : '') + '</div>' }
      function box(t, l) { return l.length ? '<div class="card" style="max-width:640px"><b>' + e(t) + '</b> · ' + l.length + l.map(row).join('') + '</div>' : '' }
      return (W.open === 'true' ? '' : '<p class="hint">Lukket: ingen kan melde sig til endnu.</p>') +
        (W.wishes.length ? '<div class="card" style="max-width:640px"><b>Ønsker</b>' + W.wishes.map(function (w) { return '<div style="padding:12px 0;border-top:1px solid rgba(7,29,50,.12)"><b>' + K[w.kind] + (w.day ? ' · ' + d(w.day) : '') + '</b><br>' + (w.bag ? 'Taske ' + w.bag + ' · ' : '') + e(w.name) + ' · ' + tel(w.phone) + (w.note ? '<br>«' + e(w.note) + '»' : '') + '<br><button type="button" class="btn" data-pvw="' + w.id + '" data-to="' + (w.status === 'ny' ? 'set' : 'klaret') + '" style="min-height:44px;margin-top:8px">' + (w.status === 'ny' ? 'Set' : 'Klaret') + '</button></div>' }).join('') + '</div>' : '') +
        '<h2 style="margin:18px 0 8px">' + e(d(W.day).replace(/^./, function (c) { return c.toUpperCase() })) + '</h2>' + (go.length ? Object.keys(g).sort().map(function (s) { return box(s === 'Ingen tid valgt' ? s : 'Kl. ' + s, g[s]) }).join('') : '<p class="hint">Ingen faste kunder endnu.</p>') +
        box('Pause', a.filter(function (m) { return m.pause_to })) + box('Ikke færdige', n) +
        '<p style="margin-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:640px">' + [['prive.html#demo', 'Se siden ›'], ['prive-app.html#demo', 'Se appen ›']].map(function (x) { return '<a class="btn" href="' + x[0] + '" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;min-height:48px">' + x[1] + '</a>' }).join('') + '</p>';
    },
    load: function (db, render, force) {
      if (!force && Date.now() - L < 60000) return; L = Date.now();
      db.rpc('prive_week').then(function (r) { F = r.error ? 1 : ''; if (!r.error) W = r.data; render() });
    },
    attach: function (el, db, render) {
      el.querySelectorAll('[data-pvw]').forEach(function (b) { b.onclick = function () { b.disabled = true; db.from('prive_wishes').update({ status: b.dataset.to }).eq('id', b.dataset.pvw).then(function () { JDPrive.load(db, render, 1) }) } });
    }
  };
})();
