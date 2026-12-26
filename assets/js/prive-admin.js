/* Admin → Privé (kun admin). ALT fra en Privé-kunde – taske, ekspres, tæppe, vask igen – står HER, samlet pr. kunde (Farshid 26. dec 2026). Data: RPC prive_week() */
(function () {
  'use strict';
  var W = null, L = 0, F = false, O = {}, EX = false, X = {}, ED = null, Q = {}, IV = { ph: '', msg: '', bad: 0, ask: 0 }, XP = null, AR = null, NY = { t: '', b: '' };
  /* De 12 ekspres-varer (samme som i kundens app); prisen kommer altid fra express_prices */
  var XV = ['Jakkesæt', 'Blazer', 'Bukser', 'Skjorte', 'Bluse', 'Vest', 'Slips / butterfly', 'Kjole', 'Kjole, lang', 'Vinterjakke / dunjakke', 'Frakke, kort', 'Frakke, lang'];
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) }
  function dt(s, o) { return s ? new Date(s + 'T12:00').toLocaleDateString('da-DK', o || { weekday: 'short', day: 'numeric', month: 'short' }) : '' }
  function big(s) { return dt(s, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, function (c) { return c.toUpperCase() }) }
  function kr(n) { return Math.round(+n || 0).toString().replace(/\B(?=(\d{3})+$)/g, '.') + ' kr.' }
  function iso(n) { var d = new Date(Date.now() + n * 864e5); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  var K = { taske: 'Taske', ekspres: 'Ekspres', taeppe: 'Tæppe', igen: 'Ikke tilfreds' }, ST = { ny: 'Ny', set: 'Set', klaret: 'Klaret', annulleret: 'Aflyst', 'bekræftet': 'Aftalt', hentet: 'Hentet', 'i rens': 'I rens', klar: 'Klar', leveret: 'Leveret', 'intet tøj': 'Tøjet var der ikke' };
  var WAIT = ['hentet', 'i rens', 'klar', 'leveret'];
  function open(i) { return WAIT.indexOf(i.status) >= 0 && !i.paid && !(i.billed && !i.kr) } /* hentet, men ikke betalt endnu */
  function live(i) { return i.kind === 'taske' || i.x ? open(i) || (i.status !== 'leveret' && i.status !== 'annulleret' && i.status !== 'intet tøj') : i.status === 'ny' || i.status === 'set' }
  function need(m) { return m.items.filter(function (i) { return open(i) && (!i.billed || i.fail) }).length }
  function news(m) { return m.items.filter(function (i) { return i.status === 'ny' }).length }
  function sample() {
    return { day: iso(5), open: 'false', members: [
      { id: -1, name: 'Anna Holm', phone: '20000001', address: 'Eksempelvej 1, 2900 Hellerup', bag: 1, status: 'aktiv', time: '10.00-12.00', place: 'I garagen', items: [{ id: 9, kind: 'igen', d: iso(0), status: 'ny', note: 'Der er stadig en plet', ph: ['assets/prive/demo-plet.jpg'] }, { id: 1, kind: 'taeppe', d: iso(5), status: 'ny', note: 'Maskinvævet + Håndknyttet' }, { id: 2, kind: 'ekspres', d: iso(1), status: 'ny' }, { id: 3, kind: 'taske', d: iso(-1), status: 'i rens', kr: 502, billed: true, paid: false, txt: 'Jakkesæt, 2 × Skjorte, Kjole' }, { id: 4, kind: 'taske', d: iso(-9), status: 'leveret', kr: 388, billed: true, paid: true, txt: '4 × Skjorte, Bukser' }] },
      { id: -2, name: 'Bo Lund', phone: '20000002', address: 'Eksempelvej 2, 3000 Helsingør', bag: 2, status: 'aktiv', time: '12.00-14.00', items: [{ id: 5, kind: 'taske', d: iso(-1), status: 'hentet', paid: false }] },
      { id: -3, name: 'Clara Winther', phone: '20000003', address: 'Eksempelvej 3, 2960 Rungsted', bag: 3, status: 'aktiv', pause_to: iso(20), items: [{ id: 6, kind: 'igen', d: iso(-3), status: 'klaret', note: 'Den hvide skjorte havde en plet' }] }], often: [{ name: 'Dorte Krogh', phone: '20000004', n: 3, kr: 1290 }, { name: 'Erik Bang', phone: '20000005', n: 2, kr: 640, sent: iso(-4) }] };
  }
  var CSS = '<style>.pv{max-width:640px;display:grid;gap:12px}.pv .card{padding:0;overflow:hidden}.pv-h{display:grid;grid-template-columns:52px 1fr 20px;gap:12px;align-items:center;width:100%;padding:14px 16px;border:0;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.pv-n{width:52px;height:52px;border-radius:50%;border:2px solid #C9A45A;display:grid;place-items:center;font-weight:700;font-size:15px;white-space:nowrap}.pv-h b{display:block;font-size:17px}.pv-h small{color:var(--soft);font-size:14px;display:block}.pv-c{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}.pv-h>i{font-style:normal;font-size:24px;color:var(--soft);transition:transform .15s}.pv-h[aria-expanded=true]>i{transform:rotate(90deg)}.pv-b{padding:0 16px 14px}.pv-b h3{font-size:13px;font-weight:600;color:var(--soft);margin:14px 0 2px}.pv-r{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;padding:11px 0;border-top:1px solid var(--line)}.pv-r p{margin:2px 0 0;color:var(--soft);font-size:14px}.pv-a{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:2px 0 4px}.pv-a .btn{display:flex;align-items:center;justify-content:center;min-height:46px}.pv-r .btn{min-height:44px;min-width:84px}.pv-e{padding:4px 0 14px}.pv-e>.btn,.pv-i .btn{width:100%;min-height:48px;margin-top:10px;justify-content:center}.pv-q{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0;border-top:1px solid var(--line)}.pv-q small{display:block;color:var(--soft);font-size:14px}.pv-q>span:last-child{display:flex;align-items:center;gap:6px}.pv-q button{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:none;color:var(--ink);font-size:22px;cursor:pointer}.pv-q button:disabled{opacity:.35}.pv-q b{min-width:24px;text-align:center}.pv-k{border:1px solid var(--line);border-left:4px solid var(--err);border-radius:12px;padding:12px 14px;margin:8px 0}.pv-k.ok{border-left-color:var(--line)}.pv-k p{margin:6px 0 0}.pv-k .pv-a{margin:12px 0 0}.pv-f{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.pv-f img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;display:block;background:var(--line)}.pv-f img[hidden]{display:none}.pv .pv-i{padding:16px}.pv-i input{width:100%;min-height:48px;font-size:17px}</style>';
  function stat(i) {
    if (i.kr == null || !i.billed) return '';
    if (i.paid) return 'Betalt'; if (i.fail === 'uklar') return 'Usikkert svar – tjek i Stripe'; if (i.fail) return 'Kortet blev afvist';
    return i.kr ? 'Sendt til kunden · trækkes på kortet dagen efter' : 'Gratis';
  }
  function edit(i) {
    var h = '';
    if (i.x) {
      var q = Q[i.x] = Q[i.x] || (i.it || []).reduce(function (a, y) { a[y.n] = +y.q; return a }, {}), t = 0;
      if (!XP) return '<p class="hint">Henter priser …</p>';
      h = XV.filter(function (n) { return XP[n] }).map(function (n) { var c = q[n] || 0; t += c * XP[n]; return '<div class="pv-q"><span>' + e(n) + '<small>' + kr(XP[n]) + '</small></span><span><button type="button" data-pvq="' + e(n) + '" data-d="-1" data-x="' + i.x + '" aria-label="Færre ' + e(n) + '"' + (c ? '' : ' disabled') + '>−</button><b>' + c + '</b><button type="button" data-pvq="' + e(n) + '" data-d="1" data-x="' + i.x + '" aria-label="Flere ' + e(n) + '">+</button></span></div>' }).join('') + '<p style="margin:10px 0"><b>I alt ' + kr(t) + '</b></p>';
    } else { var o = X.orders().filter(function (y) { return y.id === i.id })[0]; if (!o) return '<p class="hint">Tryk Opdater øverst.</p>'; h = JDItems.html(o, X.services(), { free: true }) }
    return '<div class="pv-e">' + h + '<button type="button" class="btn" data-pvb="' + (i.x ? 'ekspres' : 'taske') + '" data-id="' + (i.x || i.id) + '">Send til kunden</button><p class="hint">Kunden får en SMS med billeder og priser. Vi trækker på kortet dagen efter.</p></div>';
  }
  /* Kunden er ikke tilfreds: billeder + tekst. Farshid ringer selv – intet sendes automatisk. */
  function klage(i, ex) {
    var ps = i.ph || [];
    return '<div class="pv-k' + (i.status === 'klaret' ? ' ok' : '') + '"><b>' + K.igen + '</b> <span class="pill' + (i.status === 'ny' ? ' new' : i.status === 'klaret' ? ' ok' : '') + '">' + (i.igen && i.status !== 'klaret' ? 'Vaskes igen ' + e(dt(i.igen)) : e(ST[i.status] || i.status)) + '</span>' + (i.note ? '<p>«' + e(i.note) + '»</p>' : '') +
      (ps.length ? '<div class="pv-f">' + ps.map(function (p) { return '<img alt="Kundens billede"' + (ex ? ' src="' + p + '"' : ' data-pvs="' + e(p) + '"') + '>' }).join('') + '</div>' : '') +
      (i.status === 'klaret' ? '' : '<div class="pv-a">' + (i.igen ? '' : '<button type="button" class="btn" data-pvk="igen" data-id="' + i.id + '"' + (ex ? ' disabled' : '') + '>Vask igen – gratis</button>') + '<button type="button" class="btn line" data-pvk="klaret" data-id="' + i.id + '"' + (ex ? ' disabled' : '') + '>Klaret</button></div>') + '</div>';
  }
  function row(i, ex) {
    if (i.kind === 'igen') return klage(i, ex);
    var k = i.kind + (i.x || i.id), w = open(i), b, l = !ex && i.kind === 'taske' && X.late ? X.late(String(i.id)) : !ex && i.x && X.late ? X.late('x' + i.x) : '';
    if (ex && w && !i.billed) b = '<span class="pill new">Mangler priser</span>';
    else if (ex) b = '';
    else if (w && (!i.billed || i.fail)) b = i.fail && i.fail !== 'uklar' ? '<button type="button" class="btn sm" data-pvr="' + (i.x ? 'ekspres' : 'taske') + '" data-id="' + (i.x || i.id) + '">Prøv igen</button>' : i.fail ? '' : '<button type="button" class="btn sm" data-pve="' + k + '" aria-expanded="' + (ED === k) + '">' + (ED === k ? 'Luk' : 'Tøj og priser') + '</button>';
    else if (w) b = '<button type="button" class="btn line sm" data-pve="' + k + '" aria-expanded="' + (ED === k) + '">' + (ED === k ? 'Luk' : 'Ret') + '</button>';
    else if (i.kind !== 'taske' && (i.status === 'ny' || (i.status === 'set' && !i.x))) b = '<button type="button" class="btn sm" data-pvw="' + i.id + '" data-to="' + (i.status === 'ny' ? 'set' : 'klaret') + '">' + (i.status === 'ny' ? 'Set' : i.kind === 'taeppe' ? 'Leveret' : 'Klaret') + '</button>';
    var p = '<span class="pill' + (i.status === 'ny' ? ' new' : i.status === 'leveret' || i.status === 'klaret' ? ' ok' : '') + '">' + e(i.kind === 'taeppe' && i.status === 'klaret' ? 'Leveret' : ST[i.status] || i.status) + '</span>';
    return '<div class="pv-r"><div><b>' + K[i.kind] + '</b> · ' + e(dt(i.d)) + ' ' + p + (l ? '<p style="color:var(--err)">' + e(l) + '</p>' : '') + (i.txt || (i.kind === 'taeppe' && i.note) ? '<p>' + e(i.txt || i.note) + '</p>' : '') + (i.kr != null && i.billed ? '<p' + (i.fail && !i.paid ? ' style="color:var(--err)"' : '') + '>' + kr(i.kr) + (i.rabat ? ' (Privé-rabat −' + kr(i.rabat) + ')' : '') + ' · ' + stat(i) + '</p>' : i.note ? '<p>«' + e(i.note) + '»</p>' : '') + (i.kind === 'taske' && !ex ? '<p><a href="#ordrer" data-open="' + i.id + '">Billeder og hele ordren ›</a></p>' : '') + '</div>' + (b || '<span></span>') + '</div>' + (!ex && ED === k ? edit(i) : '');
  }
  function card(m, ex) {
    var o = !!O[m.id], nd = need(m), n = m.items.filter(live), g = m.items.filter(function (i) { return !live(i) }), seen = {};
    var chips = n.filter(function (i) { if (seen[i.kind]) return false; return seen[i.kind] = 1 }).map(function (i) { var x = n.some(function (y) { return y.kind === i.kind && y.status === 'ny' }); return '<span class="pill' + (x ? ' new' : '') + '">' + K[i.kind] + (x ? ' · ny' : '') + '</span>' }).join('');
    var s = m.status === 'stoppet' ? 'Stoppet' : m.status === 'ny' ? 'Mangler kort' : m.pause_to ? 'Pause til ' + dt(m.pause_to) : m.skip ? 'Ikke i denne uge' : (m.time ? 'Kl. ' + m.time.replace(/\.00/g, '').replace('-', '–') : 'Tid lægges aftenen før') + (m.place ? ' · ' + m.place : '');
    return '<div class="card"><button type="button" class="pv-h" data-pvo="' + m.id + '" aria-expanded="' + o + '"><span class="pv-n">' + (m.bag ? 'Nº ' + m.bag : '–') + '</span><span><b>' + e(m.name) + '</b><small>' + e(s) + '</small>' + (chips || nd ? '<span class="pv-c">' + (nd ? '<span class="pill new">' + (m.items.some(function (i) { return i.fail && !i.paid }) ? 'Kort afvist' : 'Mangler priser') + '</span>' : '') + chips + '</span>' : '') + '</span><i aria-hidden="true">›</i></button>' +
      (o ? '<div class="pv-b"><div class="pv-a"><a class="btn" href="' + (ex ? '#prive' : 'tel:+45' + e(m.phone)) + '">Ring</a><a class="btn line" ' + (ex ? 'href="#prive"' : 'target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(m.address) + '"') + '>Kort</a></div><p class="hint" style="margin:8px 0 0">' + e(m.address) + '<br>' + e(m.phone) + (m.email ? '<br>' + e(m.email) : '') + (m.app ? '<br>Beskeder i appen er slået til' : '<br>Ingen beskeder i appen – får SMS') + (m.ven ? '<br>Anbefalet af ' + e(m.ven) : '') + (m.gav ? '<br>Har anbefalet os til ' + m.gav + (m.gav === 1 ? ' kunde' : ' kunder') : '') + '</p>' + (n.length ? '<h3>Nu</h3>' + n.map(function (i) { return row(i, ex) }).join('') : '') + (g.length ? '<h3>Tidligere</h3>' + g.map(function (i) { return row(i, ex) }).join('') : '') + (m.items.length ? '' : '<p class="hint" style="margin:12px 0 0">Ingen bestillinger endnu.</p>') + '</div>' : '') + '</div>';
  }
  /* Invitér en almindelig kunde: nummeret skrives selv, efter at kunden har sagt ja */
  function invite(D, ex) {
    var on = W.open === 'true', L = D.often || [];
    return '<div class="card pv-i"><h2 style="margin:0 0 4px">Invitér en kunde</h2><p class="hint" style="margin:0 0 10px">Når kunden har sagt ja, sender du linket her.</p><input id="pvPh" type="tel" inputmode="tel" autocomplete="off" placeholder="Mobilnummer" aria-label="Mobilnummer" value="' + e(IV.ph) + '">' +
      (IV.ask ? '<p class="msg" role="alert" style="margin:10px 0 0">' + e(IV.msg) + '</p><button type="button" class="btn" data-pvi="force">Send igen</button><button type="button" class="btn line" data-pvi="no">Nej</button>'
        : '<button type="button" class="btn" data-pvi="send"' + (on && !ex ? '' : ' disabled') + '>Send linket på SMS</button>' + (on ? '' : '<p class="hint">Kan sendes, når Privé er åben.</p>') + (IV.msg ? '<p role="status" style="margin:10px 0 0;font-weight:600;color:' + (IV.bad ? 'var(--err)' : 'var(--tealInk)') + '">' + e(IV.msg) + '</p>' : '')) +
      '<h3 style="margin:18px 0 0;font-size:15px">Kommer ofte</h3>' + (L.length ? L.map(function (c) { return '<div class="pv-r"><div><b>' + e(c.name) + '</b><p>' + c.n + ' gange på 30 dage · ' + kr(c.kr) + (c.sent ? '<br>Linket sendt ' + e(dt(String(c.sent).slice(0, 10))) : '') + '</p></div><button type="button" class="btn line sm" data-pvc="' + e(c.phone) + '">Vælg</button></div>' }).join('') : '<p class="hint">Kunder, der bestiller mindst 2 gange på 30 dage, kommer her af sig selv.</p>') + '</div>';
  }
  /* Nyhed øverst i kundernes app; besked på telefonen kun til dem, der har sagt ja */
  function nyhed() {
    var w = W.news;
    return '<div class="card pv-i"><h2 style="margin:0 0 4px">Nyhed i appen</h2><p class="hint" style="margin:0 0 10px">Står øverst i kundernes app.</p>' + (w ? '<div class="pv-r" style="margin-bottom:12px"><div><b>' + e(w.t) + '</b><p>' + e(w.b) + (w.pushed != null ? '<br>Besked sendt til ' + w.pushed : '') + '</p></div><button type="button" class="btn line sm" data-pvn="slut">Fjern</button></div>' : '') +
      '<input id="pvNt" maxlength="60" autocomplete="off" placeholder="Overskrift" aria-label="Overskrift" value="' + e(NY.t) + '" style="margin-bottom:10px"><input id="pvNb" maxlength="160" autocomplete="off" placeholder="Én kort sætning" aria-label="Tekst" value="' + e(NY.b) + '"><button type="button" class="btn" data-pvn="vis">Vis i appen</button><button type="button" class="btn line" data-pvn="push"' + (W.news_n ? '' : ' disabled') + '>Vis og send besked til ' + (W.news_n || 0) + '</button><p class="hint">Beskeden går kun til kunder, der har sagt ja til nyheder. Højst én om ugen.</p></div>';
  }
  /* Ét område ad gangen, så turene bliver korte (Farshid 26. dec). Tomt felt = alle postnumre. Inviterede kunder kommer altid ind. */
  function areas() {
    var w = W.waiting || [];
    return '<div class="card pv-i"><h2 style="margin:0 0 4px">Områder</h2><p class="hint" style="margin:0 0 10px">Skriv de postnumre, vi kører til. Tomt = alle.</p><input id="pvAr" inputmode="text" autocomplete="off" placeholder="Fx 2900, 2930" aria-label="Postnumre" value="' + e(AR == null ? W.areas || '' : AR) + '"><button type="button" class="btn" data-pvar>Gem</button>' +
      (w.length ? '<h3 style="margin:18px 0 0;font-size:15px">Venter på os</h3>' + w.map(function (x) { return '<div class="pv-r"><div><b>' + e(x.pc) + ' · ' + x.n + (x.n === 1 ? ' kunde' : ' kunder') + '</b><p>' + e(x.names) + '</p></div><span></span></div>' }).join('') : '') + '</div>';
  }
  window.JDPrive = {
    n: function () { return W ? W.members.reduce(function (a, m) { return a + news(m) + need(m) }, 0) : 0 },
    html: function () {
      if (F && !W) return '<p class="hint">Kunne ikke hente Privé. Tryk Opdater.</p>'; if (!W) return '<p class="hint">Henter …</p>';
      var ex = EX && !W.members.length, D = ex ? sample() : W, a = D.members.slice(), go = a.filter(function (m) { return m.status === 'aktiv' && !m.pause_to && !m.skip });
      function rank(m) { return m.status === 'stoppet' ? 3 : m.status === 'ny' ? 2 : m.pause_to ? 1 : 0 }
      a.sort(function (x, y) { return (news(y) + need(y) > 0) - (news(x) + need(x) > 0) || rank(x) - rank(y) || String(x.time || '~').localeCompare(String(y.time || '~')) || (x.bag || 1e6) - (y.bag || 1e6) });
      return CSS + '<div class="pv">' + (W.open === 'true' ? '' : '<p class="hint" style="margin:0">Lukket: ingen kan melde sig til endnu.</p>') +
        (ex ? '<p class="hint" style="margin:0">Eksempel – ikke rigtige kunder.</p>' : '') +
        (a.length ? '<h2 style="margin:6px 0 0">' + e(big(D.day)) + ' · ' + go.length + (go.length === 1 ? ' kunde' : ' kunder') + '</h2>' + a.map(function (m) { return card(m, ex) }).join('') : '<div class="empty">Ingen Privé-kunder endnu.</div>') +
        invite(D, ex) + (ex ? '' : nyhed() + areas()) +
        (W.members.length ? '' : '<button type="button" class="btn line" data-pvx style="min-height:48px">' + (ex ? 'Skjul eksemplet' : 'Vis et eksempel') + '</button>') +
        '<div class="pv-a" style="margin-top:4px">' + [['prive.html#demo', 'Se siden ›'], ['prive-app.html#demo', 'Se appen ›']].map(function (x) { return '<a class="btn" href="' + x[0] + '" target="_blank" rel="noopener">' + x[1] + '</a>' }).join('') + '</div>' + (ex ? '' : '<button type="button" class="btn line" data-pvop style="min-height:48px">' + (W.open === 'true' ? 'Luk for nye kunder' : 'Åbn Privé for tilmelding') + '</button>') + '</div>';
    },
    /* Hentes højst én gang i minuttet; done() kaldes kun, når der er noget nyt */
    load: function (db, done, force) {
      if (!force && Date.now() - L < 60000) return; L = Date.now(); var b = JSON.stringify(W), f = F;
      db.rpc('prive_week').then(function (r) { F = !!r.error || !r.data; if (!F) W = r.data; if (JSON.stringify(W) !== b || F !== f) done() });
    },
    attach: function (el, db, render, ctx) {
      X = ctx || X;
      var say = function (t, b) { X.toast && X.toast(t, b) }, on = function (q, f) { el.querySelectorAll(q).forEach(function (b) { b.onclick = function () { f(b) } }) };
      var MSG = { items: 'Skriv tøjet først.', weigh: 'Vask & strygning skal vejes først – i chauffør-appen.', rug: 'Tæppet skal måles først – i chauffør-appen.', busy: 'Vi er ved at trække på kortet. Prøv igen senere.', paid: 'Den er allerede betalt.', state: 'Det kan ikke ændres nu.' };
      var code = function (x) { return (/JD:(\w+)/.exec((x && x.message) || '') || [])[1] };
      if (ED && ED.indexOf('ekspres') === 0 && !XP) db.from('express_prices').select('name,price').then(function (r) { if (r.data) { XP = {}; r.data.forEach(function (p) { XP[p.name] = +p.price }); render() } });
      on('[data-pve]', function (b) { ED = ED === b.dataset.pve ? null : b.dataset.pve; render() });
      on('[data-pvq]', function (b) { var q = Q[b.dataset.x], n = b.dataset.pvq; q[n] = Math.max(0, Math.min(50, (q[n] || 0) + +b.dataset.d)); render() });
      on('[data-pvb]', function (b) {
        var k = b.dataset.pvb, id = +b.dataset.id, it = null; b.disabled = true; b.textContent = 'Sender …';
        if (k === 'ekspres') it = Object.keys(Q[id] || {}).filter(function (n) { return Q[id][n] > 0 }).map(function (n) { return { n: n, q: Q[id][n] } });
        (k === 'taske' ? JDItems.save(db, id) : Promise.resolve(null)).then(function (x) { return x ? { error: x } : db.rpc('prive_bill', { p_kind: k, p_id: id, p_items: it }) }).then(function (r) {
          if (r.error) { b.disabled = false; b.textContent = 'Send til kunden'; say(MSG[code(r.error)] || 'Det lykkedes ikke. Prøv igen.', true); return }
          ED = null; delete Q[id]; say(r.data && r.data.dup ? 'Uændret – ingen ny SMS' : '✓ Sendt til kunden'); if (k === 'taske') JDItems.reset(id);
          (k === 'taske' ? db.from('orders').select('*').eq('id', id).single().then(function (o) { var l = X.orders(), z = l.findIndex(function (y) { return y.id === id }); if (o.data && z >= 0) l[z] = o.data }) : Promise.resolve()).then(function () { JDPrive.load(db, render, 1); render() });
        });
      });
      on('[data-pvr]', function (b) { if (!confirm('Prøv at trække på kortet igen?')) return; b.disabled = true; db.rpc('prive_retry', { p_kind: b.dataset.pvr, p_id: +b.dataset.id }).then(function (r) { say(r.error ? 'Det lykkedes ikke.' : '✓ Vi prøver igen ved næste kørsel (kl. ca. 10 og 14)', !!r.error); JDPrive.load(db, render, 1) }) });
      var ph = el.querySelector('#pvPh'); if (ph) ph.oninput = function () { IV.ph = ph.value; IV.msg = '' };
      on('[data-pvc]', function (b) { IV = { ph: b.dataset.pvc.replace(/^\+45/, ''), msg: '', bad: 0, ask: 0 }; render(); var i = el.querySelector('#pvPh'); if (i) i.scrollIntoView({ block: 'center' }) });
      on('[data-pvi]', function (b) {
        if (b.dataset.pvi === 'no') { IV.ask = 0; IV.msg = ''; return render() }
        if (!IV.ph.trim()) { IV.msg = 'Skriv mobilnummeret først.'; IV.bad = 1; return render() }
        b.disabled = true; db.rpc('prive_invite', { p_phone: IV.ph, p_force: b.dataset.pvi === 'force' }).then(function (r) {
          IV.ask = 0; IV.bad = 1;
          if (r.error) IV.msg = { phone: 'Nummeret er forkert. Skriv 8 cifre.', dup: 'Linket er lige sendt til det nummer.', soon: 'Privé er ikke åben endnu.', off: 'SMS er slået fra.' }[code(r.error)] || 'Det lykkedes ikke. Prøv igen.';
          else if (r.data.ask === 'member') IV.msg = 'Kunden er allerede med i Privé.';
          else if (r.data.ask) { IV.ask = 1; IV.msg = 'Nummeret fik linket ' + dt(r.data.at.slice(0, 10)) + '. Send igen?' }
          else { IV = { ph: '', msg: '✓ Linket er sendt', bad: 0, ask: 0 }; JDPrive.load(db, render, 1) }
          render();
        });
      });
      [['#pvNt', 't'], ['#pvNb', 'b']].forEach(function (x) { var i = el.querySelector(x[0]); if (i) i.oninput = function () { NY[x[1]] = i.value } });
      on('[data-pvn]', function (b) {
        var k = b.dataset.pvn, done = function (r) { b.disabled = false; if (r.error) return say({ input: 'Skriv overskrift og tekst.', week: 'Der er sendt en besked inden for de sidste 7 dage.' }[code(r.error)] || 'Det lykkedes ikke.', true); if (k !== 'slut') NY = { t: '', b: '' }; say(k === 'slut' ? '✓ Fjernet' : k === 'push' ? '✓ Sendt til ' + r.data.n : '✓ Vises i appen'); JDPrive.load(db, render, 1) };
        if (k === 'push' && !confirm('Send «' + NY.t + '» til ' + W.news_n + '?')) return; b.disabled = true;
        (k === 'slut' ? db.from('prive_news').update({ ended_at: new Date().toISOString() }).is('ended_at', null) : db.rpc('prive_news_set', { p_title: NY.t, p_body: NY.b, p_push: k === 'push' })).then(done);
      });
      var ar = el.querySelector('#pvAr'); if (ar) ar.oninput = function () { AR = ar.value };
      on('[data-pvar]', function (b) { var v = (el.querySelector('#pvAr').value.match(/\d+/g) || []); if (v.some(function (x) { return !/^[1-4]\d{3}$/.test(x) })) return say('Skriv postnumre med 4 cifre.', true); b.disabled = true; db.from('settings').update({ value: v.join(', ') }).eq('key', 'prive_areas').then(function (r) { b.disabled = false; if (r && r.error) return say('Det lykkedes ikke.', true); AR = null; say('✓ Gemt'); JDPrive.load(db, render, 1) }) });
      on('[data-pvop]', function (b) { var o = W.open === 'true'; if (!confirm(o ? 'Luk for nye Privé-kunder? De nuværende beholder alt.' : 'Åbn Privé? Så kan alle med kortet eller linket melde sig til.')) return; b.disabled = true; db.from('settings').update({ value: o ? 'false' : 'true' }).eq('key', 'prive_open').then(function (r) { if (r && r.error) say('Det lykkedes ikke.', true); JDPrive.load(db, render, 1) }) });
      on('[data-pvk]', function (b) {
        var g = b.dataset.pvk === 'igen'; if (g && !confirm('Skal tøjet med i vask igen næste torsdag – gratis?')) return; b.disabled = true;
        db.rpc('prive_klage_set', { p_id: +b.dataset.id, p_igen: g }).then(function (r) { if (r.error) { b.disabled = false; return say('Det lykkedes ikke. Prøv igen.', true) } say(g ? '✓ Chaufføren får besked på turen' : '✓ Klaret'); JDPrive.load(db, render, 1) });
      });
      /* Signerede links gælder 1 time */
      el.querySelectorAll('img[data-pvs]').forEach(function (m) { db.storage.from('customer-klage').createSignedUrl(m.dataset.pvs, 3600).then(function (r) { if (r.data) { m.src = r.data.signedUrl; m.style.cursor = 'pointer'; m.onclick = function () { window.open(r.data.signedUrl, '_blank', 'noopener') } } else m.hidden = true }) });
      el.querySelectorAll('[data-pvo]').forEach(function (b) { b.onclick = function () { var k = b.dataset.pvo; O[k] = !O[k]; render() } });
      el.querySelectorAll('[data-pvx]').forEach(function (b) { b.onclick = function () { EX = !EX; O = EX ? { '-1': true } : {}; render() } });
      el.querySelectorAll('[data-pvw]').forEach(function (b) { b.onclick = function () { b.disabled = true; db.from('prive_wishes').update({ status: b.dataset.to }).eq('id', b.dataset.pvw).then(function (r) { if (r && r.error) { b.disabled = false; b.textContent = 'Prøv igen'; return } JDPrive.load(db, render, 1) }) } });
    }
  };
})();
