/* JustDry Privé – siden bag QR-koden: film + «Bliv fast kunde» (26. dec 2026) */
(function () {
  'use strict';
  var C = window.JUSTDRY, S = C.supabaseUrl.replace(/\/$/, ''), $ = function (i) { return document.getElementById(i) };
  var H = { 'Content-Type': 'application/json', apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey }, busy = false;
  var src = (/[?&]jd_src=([^&]+)/.exec(location.search) || [])[1] || '';
  function rpc(n, b) { return fetch(S + '/rest/v1/rpc/' + n, { method: 'POST', headers: H, body: JSON.stringify(b || {}) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'x'); return j }) }) }
  function mem(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { } return null }
  function soon() { $('fm').hidden = true; $('soon').hidden = false }
  var DEMO = location.hash === '#demo'; /* prøv siden, mens der er lukket: intet sendes */
  if (!DEMO) rpc('prive_open').then(function (o) { if (o === false) soon() }).catch(function () { });
  $('pl').addEventListener('click', function () { var v = $('v'); this.hidden = true; $('vid').classList.add('on'); v.controls = true; var p = v.play(); if (p) p.catch(function () { }) });
  var A = $('a'), geo = JDAdr(A, $('sg'));
  $('nyb').addEventListener('click', function () { var b = this; b.disabled = true; rpc('prive_wait', { p_name: $('n').value, p_phone: $('t').value, p_address: A.value }).then(function () { $('ny').innerHTML = '<p class="l" role="status">✓ Tak. Vi skriver, når vi kommer til dit område.</p>' }).catch(function () { b.disabled = false; b.textContent = 'Prøv igen' }) });
  var M = { name: ['n', 'Skriv dit navn.'], phone: ['t', 'Skriv dit mobilnummer – 8 cifre.'], email: ['e', 'Skriv din e-mail.'], address: ['a', 'Vælg din adresse på listen – med vej, nummer og postnummer.'], area: ['a', 'Vi kører desværre ikke dertil endnu.'], iron: ['iv', 'Vælg, hvordan du vil have dit vasketøj.'], terms: ['ok', 'Sæt flueben ved vilkårene.'], exists: ['t', 'Nummeret er allerede fast kunde. Åbn din app – eller ring 53 25 67 70.'], rate: ['', 'For mange forsøg. Prøv igen om lidt.'] };
  function err(c) { var m = M[c]; $('er').textContent = m ? m[1] : 'Noget gik galt. Prøv igen – eller ring 53 25 67 70.'; if (m && m[0]) { $(m[0]).classList.add('bad'); (m[0] === 'iv' ? $('iv').querySelector('input') : $(m[0])).focus() } }
  if (window.JDPris) JDPris.kg().then(function (k) { document.querySelectorAll('[data-kg]').forEach(function (x) { x.textContent = k[x.dataset.kg] + ' kr. pr. kg' }) }).catch(function () { });
  $('fm').addEventListener('input', function (e) { e.target.classList.remove('bad'); $('iv').classList.remove('bad'); $('er').textContent = '' });
  $('fm').addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return; $('er').textContent = '';
    var ph = $('t').value.replace(/\D/g, '');
    if ($('n').value.trim().length < 2) return err('name');
    if (!/^(00)?(45)?[2-9]\d{7}$/.test(ph)) return err('phone');
    if (!/\d/.test(A.value) || !/\b[1-4]\d{3}\b/.test(A.value)) return err('address');
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test($('e').value.trim())) return err('email');
    var ir = document.querySelector('[name=iron]:checked'); if (!ir) return err('iron');
    if (!$('ok').checked) return err('terms');
    if (DEMO) { location.href = 'prive-app.html#demo'; return }
    busy = true; $('go').disabled = true; $('go').textContent = 'Et øjeblik …';
    var tk, g = geo();
    rpc('prive_join', { p: { name: $('n').value, phone: $('t').value, address: A.value, email: $('e').value, terms: true, iron: ir.value === '1', token: mem('jd_prive'), src: decodeURIComponent(src), lat: g && g.lat, lng: g && g.lng } }).then(function (t) {
      tk = t; mem('jd_prive', t);
      return fetch(S + '/functions/v1/prive-card', { method: 'POST', headers: H, body: JSON.stringify({ t: t }) }).then(function (r) { return r.json() });
    }).then(function (j) { location.href = j && /^https:\/\/checkout\.stripe\.com\//.test(j.url || '') ? j.url : 'prive-app.html#' + tk })
      .catch(function (x) { busy = false; $('go').disabled = false; $('go').textContent = 'Fortsæt til kort'; var c = (/JD:(\w+)/.exec(x.message) || [])[1]; if (c === 'soon') return soon(); if (c === 'notyet') { $('fm').hidden = true; $('ny').hidden = false; $('ny').scrollIntoView({ block: 'center' }); return } err(c) });
  });
})();
