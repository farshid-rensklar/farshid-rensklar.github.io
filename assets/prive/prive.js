/* JustDry Privé – siden bag QR-koden: film + «Bliv fast kunde» (26. dec 2026) */
(function () {
  'use strict';
  var C = window.JUSTDRY, S = C.supabaseUrl.replace(/\/$/, ''), $ = function (i) { return document.getElementById(i) };
  var H = { 'Content-Type': 'application/json', apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey }, geo = null, busy = false;
  var src = (/[?&]jd_src=([^&]+)/.exec(location.search) || [])[1] || '';
  function rpc(n, b) { return fetch(S + '/rest/v1/rpc/' + n, { method: 'POST', headers: H, body: JSON.stringify(b || {}) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'x'); return j }) }) }
  function mem(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { } return null }
  function soon() { $('fm').hidden = true; $('soon').hidden = false }
  var DEMO = location.hash === '#demo'; /* prøv siden, mens der er lukket: intet sendes */
  if (!DEMO) rpc('prive_open').then(function (o) { if (o === false) soon() }).catch(function () { });
  $('pl').addEventListener('click', function () { var v = $('v'); this.hidden = true; $('vid').classList.add('on'); v.controls = true; var p = v.play(); if (p) p.catch(function () { }) });
  /* adresseforslag – samme funktion som på bestil-siden */
  var A = $('a'), G = $('sg'), tm, seq = 0;
  function shut() { G.hidden = true; G.textContent = '' }
  A.addEventListener('input', function () {
    geo = null; clearTimeout(tm); var v = A.value.trim(), my = ++seq; if (v.length < 3) return shut();
    tm = setTimeout(function () {
      fetch(S + '/functions/v1/' + (C.addressFn || 'swift-api') + '?q=' + encodeURIComponent(v.slice(0, 80)), { headers: { apikey: C.supabaseAnonKey } }).then(function (r) { return r.ok ? r.json() : null }).then(function (j) {
        if (my !== seq || !j || !j.suggestions || !j.suggestions.length) return shut();
        G.textContent = ''; j.suggestions.slice(0, 5).forEach(function (x) {
          var b = document.createElement('button'), town = String(x.text || '').replace(/^.*\b\d{4}\s+/, ''), full = (x.street || x.text) + (x.postcode ? ', ' + x.postcode + (town ? ' ' + town : '') : '');
          b.type = 'button'; b.textContent = full;
          b.addEventListener('pointerdown', function (e) { e.preventDefault() });
          b.addEventListener('click', function () { A.value = full; geo = x.lat && x.lng ? { lat: x.lat, lng: x.lng } : null; A.classList.remove('bad'); seq++; shut() });
          G.appendChild(b);
        }); G.hidden = false;
      }).catch(shut);
    }, 250);
  });
  A.addEventListener('blur', function () { setTimeout(shut, 200) });
  $('nyb').addEventListener('click', function () { var b = this; b.disabled = true; rpc('prive_wait', { p_name: $('n').value, p_phone: $('t').value, p_address: A.value }).then(function () { $('ny').innerHTML = '<p class="l" role="status">✓ Tak. Vi skriver, når vi kommer til dit område.</p>' }).catch(function () { b.disabled = false; b.textContent = 'Prøv igen' }) });
  var M = { name: ['n', 'Skriv dit navn.'], phone: ['t', 'Skriv dit mobilnummer – 8 cifre.'], email: ['e', 'E-mailen ser ikke rigtig ud.'], address: ['a', 'Vælg din adresse på listen – med vej, nummer og postnummer.'], area: ['a', 'Vi kører desværre ikke dertil endnu.'], terms: ['ok', 'Sæt flueben ved vilkårene.'], exists: ['t', 'Nummeret er allerede fast kunde. Åbn din app – eller ring 53 25 67 70.'], rate: ['', 'For mange forsøg. Prøv igen om lidt.'] };
  function err(c) { var m = M[c]; $('er').textContent = m ? m[1] : 'Noget gik galt. Prøv igen – eller ring 53 25 67 70.'; if (m && m[0]) { $(m[0]).classList.add('bad'); $(m[0]).focus() } }
  $('fm').addEventListener('input', function (e) { e.target.classList.remove('bad'); $('er').textContent = '' });
  $('fm').addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return; $('er').textContent = '';
    var ph = $('t').value.replace(/\D/g, '');
    if ($('n').value.trim().length < 2) return err('name');
    if (!/^(00)?(45)?[2-9]\d{7}$/.test(ph)) return err('phone');
    if (!/\d/.test(A.value) || !/\b[1-4]\d{3}\b/.test(A.value)) return err('address');
    if (!$('ok').checked) return err('terms');
    if (DEMO) { location.href = 'prive-app.html#demo'; return }
    busy = true; $('go').disabled = true; $('go').textContent = 'Et øjeblik …';
    var tk;
    rpc('prive_join', { p: { name: $('n').value, phone: $('t').value, address: A.value, email: $('e').value, terms: true, token: mem('jd_prive'), src: decodeURIComponent(src), lat: geo && geo.lat, lng: geo && geo.lng } }).then(function (t) {
      tk = t; mem('jd_prive', t);
      return fetch(S + '/functions/v1/prive-card', { method: 'POST', headers: H, body: JSON.stringify({ t: t }) }).then(function (r) { return r.json() });
    }).then(function (j) { location.href = j && /^https:\/\/checkout\.stripe\.com\//.test(j.url || '') ? j.url : 'prive-app.html#' + tk })
      .catch(function (x) { busy = false; $('go').disabled = false; $('go').textContent = 'Fortsæt til kort'; var c = (/JD:(\w+)/.exec(x.message) || [])[1]; if (c === 'soon') return soon(); if (c === 'notyet') { $('fm').hidden = true; $('ny').hidden = false; $('ny').scrollIntoView({ block: 'center' }); return } err(c) });
  });
})();
