/* JustDry Privé – kundens app. Nøglen ligger efter # (sendes aldrig til en server) og huskes på telefonen. #demo = prøv med eksempeldata (26. dec 2026) */
(function () {
  'use strict';
  var C = window.JUSTDRY, S = C.supabaseUrl.replace(/\/$/, ''), M = document.getElementById('m'), H = { 'Content-Type': 'application/json', apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey };
  var DEMO = /^#demo(-aften|-sted)?$/.test(location.hash), STED = /-sted$/.test(location.hash) /* linket i aften-SMS'en: kun hvor tasken står */, AFT = STED || location.hash === '#demo-aften' /* aftenen før: tiden er lagt */, T = null, D = null, view = STED ? 'sted' : '', msg = '', xd = null, xr = null, ph = {}, busy = false, inst = null;
  function mem(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch (e) { } return null }
  var h = (/^#([0-9a-f]{32})(-sted)?$/.exec(location.hash) || [])[1]; if (!DEMO) { T = h || mem('jd_prive'); if (h) mem('jd_prive', h) }
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) }
  var DN = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'], MN = ['januar', 'februar', 'marts', 'april', 'maj', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'december'];
  function dt(s) { var a = String(s).split('-'); return new Date(+a[0], a[1] - 1, +a[2]) }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function add(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x }
  function wd(s) { return DN[dt(s).getDay()] } function dm(s) { var d = dt(s); return d.getDate() + '. ' + MN[d.getMonth()] } function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1) }
  function kr(n) { return Math.round(+n || 0).toString().replace(/\B(?=(\d{3})+$)/g, '.') + ' kr.' }
  var IC = { t: 'M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2', x: 'M13 3 5 14h6l-1 7 8-11h-6z', r: 'M5 6h14v12H5zM8 9h8v6H8zM5 6V4M9 6V4M12 6V4M15 6V4M19 6V4M5 20v-2M9 20v-2M12 20v-2M15 20v-2M19 20v-2', g: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4' };
  function ic(k) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[k] + '"/></svg>' }
  var LG = '<img class="lg" src="assets/brand/logo-light.png" alt="JustDry" width="92" height="93"><div class="pr">PRIVÉ</div>', GAR = '<button class="gar" data-v="klage">' + ic('g') + '<div><b>Ikke tilfreds?</b><span>Vi vasker det igen – gratis.</span></div><i>›</i></button>', CALL = '<a class="o" style="margin-top:14px" href="tel:+4553256770">Ring 53 25 67 70</a>';
  function dord(d, k, l) { /* eksempel: rigtige tøjfotos (Pexels, gratis) */
    var F = { 'Jakkesæt': 'jakkesaet', 'Skjorte': 'skjorte', 'Kjole': 'kjole', 'Frakke': 'frakke' }, o = { token: '', id: k, kind: 'taske', day: iso(add(d, -7 * k)), status: k > 1 ? 'leveret' : 'i rens', billed: true, paid: true, total: 0, lines: [] };
    ph['taske' + k] = l.map(function (x) { o.lines.push({ n: (x[1] > 1 ? x[1] + ' × ' : '') + x[0], kr: x[1] * x[2] }); o.total += x[1] * x[2]; return { u: 'assets/prive/demo-' + F[x[0]] + '.jpg', c: x[0] } }); return o;
  }
  function demo(n, b) {
    if (!D) { var d = new Date(), tn = function (x) { do x = add(x, 1); while (x.getDay() !== 4 || /-(12-(24|25|26|31)|01-01)$/.test(iso(x))); return x }, nx = tn(d); do d = add(d, 1); while (d.getDay() !== 4); D = { first: 'Anna', status: 'aktiv', bag: 7, me: { address: 'Strandvejen 100, 2900 Hellerup', phone: '20304050', email: 'anna@eksempel.dk' }, card: '4242', brand: 'visa', day: iso(nx), can: true, pause_to: null, rug_pr: { rug: 260, 'rug-hand': 299 }, rug_back: iso(tn(tn(nx))), back: true, time: null, place: null, wishes: [], rug_on: true, news: null, orders: [dord(d, 1, [['Jakkesæt', 1, 245], ['Skjorte', 2, 39], ['Kjole', 1, 179]]), dord(d, 2, [['Frakke', 1, 279], ['Skjorte', 1, 39]]), dord(d, 3, [['Jakkesæt', 1, 245], ['Skjorte', 3, 39]])] } }
    if (AFT && !D.aft) { D.aft = 1; D.news = null; D.day = iso(add(new Date(), 1)); D.time = ['10.00', '12.00']; D.back = false }
    if (n === 'prive_news_ok') D.news_ok = b.p_on; if (n === 'prive_place') D.place = { dor: DOR, garage: GAR1 }[b.p_place] || null; if (n === 'prive_come') D.skip = false; if (n === 'prive_skip') { D.skip = true; D.next = iso(add(dt(D.day), 7)) } if (n === 'prive_pause') { D.pause_to = b.p_to; var x = add(new Date(), 1); while (x.getDay() !== 4 || (b.p_to && iso(x) <= b.p_to)) x = add(x, 1); D.day = iso(x); D.skip = false }
    if (n === 'prive_wish') { var w = { id: Date.now(), wid: Date.now(), kind: b.p_kind, token: '', day: b.p_kind === 'taeppe' ? D.day : b.p_day, status: 'aftalt', billed: false, paid: false, total: 0, lines: [] };
      if (b.p_kind === 'taeppe') { w.back = D.rug_back; w.note = b.p_items.map(function (i) { return RT[i.n] || 'pris på reparation' }).join(' + ') } else (b.p_items || []).forEach(function (i) { var p = price(i.n) * i.q; w.lines.push({ n: (i.q > 1 ? i.q + ' × ' : '') + i.n, kr: p }); w.total += p }); D.orders.unshift(w) }
    if (n === 'prive_update') D.me = { address: b.p.address, phone: b.p.phone.replace(/\D/g, '').slice(-8), email: b.p.email };
    if (n === 'prive_wish_cancel') D.orders = D.orders.filter(function (w) { return w.wid !== b.p_id });
    return Promise.resolve(n === 'prive_stop' ? true : D);
  }
  function rpc(n, b) { b = b || {}; if (DEMO) return demo(n, b); if (n !== 'push_public_key') b.p_token = T; return fetch(S + '/rest/v1/rpc/' + n, { method: 'POST', headers: H, body: JSON.stringify(b) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'x'); return j }) }) }
  function fn(n, b) { return fetch(S + '/functions/v1/' + n, { method: 'POST', headers: H, body: JSON.stringify(b) }).then(function (r) { return r.json() }) }
  var ERR = { phone: 'Skriv dit mobilnummer – 8 cifre.', email: 'Skriv din e-mail.', address: 'Vælg din adresse på listen – med vej, nummer og postnummer.', area: 'Vi kører desværre ikke dertil endnu. Ring 53 25 67 70.', exists: 'Nummeret hører til en anden kunde. Ring 53 25 67 70.', items: 'Vælg dit tøj først.', rug: 'Vælg dit tæppe først.', off: 'Vi henter ikke tæpper lige nu.', late: 'Det er for sent at ændre. Ring 53 25 67 70, så finder vi ud af det.', date: 'Den dag er desværre ikke mulig. Vælg en anden.', rate: 'For mange forsøg. Prøv igen om lidt.' };
  function act(n, b, after) { if (busy) return; busy = true; msg = ''; rpc(n, b).then(function (j) { busy = false; if (j && j.status) D = j; if (after) after(j); draw() }).catch(function (x) { busy = false; msg = ERR[(/JD:(\w+)/.exec(x.message) || [])[1]] || 'Ingen forbindelse. Prøv igen – eller ring 53 25 67 70.'; draw(); if (/JD:date/.test(x.message)) xpris() }) }
  function er() { return msg ? '<p class="er" role="alert">' + e(msg) + '</p>' : '' }
  function go(v) { ret = null; ok = false; if (v === 'klage') kl = { p: [], n: '' }; if (v === 'ordrer') { op = ''; more = false } view = v; msg = ''; if (v) history.pushState({ v: v }, ''); draw(); scrollTo(0, 0); if (v === 'ekspres') xpris() }
  addEventListener('popstate', function (x) { if (!D || D.status !== 'aktiv') return; view = (x.state && x.state.v) || ''; msg = ''; ret = null; ok = false; draw() });
  /* Anbefal: kundens egen SMS-app åbner med nummer og tekst klar, og hun trykker selv Send. Vi sender aldrig selv til vennen (uanmodet reklame). Linket har taskens nummer, aldrig kundens nøgle. Uden nummer vælger hun vennen i SMS-appen. */
  function ven() {
    return page('Anbefal os til en ven', '<label for="vn">Din vens mobilnummer</label><input type="tel" id="vn" inputmode="tel" autocomplete="off" maxlength="16">' + er() + '<div style="height:16px"></div><button class="g" data-del>Send SMS</button>');
  }
  function share() {
    var n = document.getElementById('vn').value.replace(/[^\d+]/g, '').replace(/^00/, '+'); if (/^(45)?[2-9]\d{7}$/.test(n)) n = '+45' + n.slice(-8);
    if (n && !/^\+\d{8,15}$/.test(n)) { var v = document.getElementById('vn').value; msg = 'Nummeret er forkert. Skriv 8 cifre.'; draw(); var i = document.getElementById('vn'); i.value = v; i.focus(); return }
    msg = ''; var t = 'Jeg får hentet mit tøj ved døren hver torsdag med JustDry Privé, og leveringen er gratis. Se, hvor nemt det er: https://justdry.dk/prive.html?jd_src=ven' + (D.bag && !DEMO ? '~' + D.bag : '');
    location.href = 'sms:' + n + (IOS ? '&' : '?') + 'body=' + encodeURIComponent(t);
  }
  /* Nyhed fra Admin → Privé. Kortet ses af alle; besked på telefonen kun til dem, der selv har sagt ja (markedsføringsloven § 10). */
  function news() {
    return D.news ? '<div class="su ny"><i>Nyhed</i><b>' + e(D.news.t) + '</b><span>' + e(D.news.b) + '</span>' + (D.news_ok == null ? '<div class="ja"><span>Vil du have besked om nyheder?</span><button data-o="1">Ja tak</button><button data-o="0">Nej</button></div>' : '') + '</div>' : '';
  }
  /* Overskriften er «Vi kommer hver torsdag» (Farshid 26. dec kl. 14.23). Dag eller dato kun efter pause/spring over, ved helligdag på en torsdag, og når besøget ligger længere ude. */
  function when(s) { var n = Math.round((dt(s) - dt(iso(new Date()))) / 864e5); return n === 0 ? 'i dag' : n === 1 ? 'i morgen' : n > 0 && n < 8 ? 'på ' + wd(s) : wd(s) + ' ' + dm(s) }
  function head(s) { var n = Math.round((dt(s) - dt(iso(new Date()))) / 864e5); return !D.pause_to && !D.skip && (DEMO || (n >= 0 && n < 8 && dt(s).getDay() === 4)) ? 'hver torsdag' : when(s) }
  function hd() { return D.skip && !D.bring && D.next && !D.pause_to ? D.next : D.day }
  /* Vi siger tiden aftenen før – kunden vælger den ikke (Farshid 26. dec kl. 15.21). Forsiden er ALTID den samme: «hver torsdag» (Farshid kl. 16.06) – klokkeslættet står kun i SMS'en/beskeden og på linket; stedet vælges på linket i SMS'en (view «sted»), og «Ikke i denne uge» ligger i Min profil (Farshid 26. dec kl. 15.46: «اینجا اینقدر شلوغ نکن») */
  function klo(x) { var a = x.split('.'); return +a[0] + (a[1] === '00' ? '' : '.' + a[1]) }
  function tid() { return '<b class="kl">mellem kl. ' + klo(D.time[0]) + ' og ' + klo(D.time[1]) + '</b>' }
  function ask() {
    var x = D.skip ? D.day : D.skipped;
    return (x ? '<p class="nt">✓ Vi henter ikke din taske ' + when(x) + '.</p>' : '') + (D.skip ? '' : '<p class="nt">Vi skriver tiden aftenen før</p>');
  }
  var DOR = 'Ved hoveddøren', GAR1 = 'I garagen', pm = '';
  function sted() {
    var y = function (v, t, p) { var on = D.place === p; return '<button data-pl="' + (on ? '' : v) + '"' + (on ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '><i>✓ </i>' + t + '</button>' };
    return '<button class="bk" data-b>‹ Forside</button><div class="nx"><h1>Vi kommer<br>' + when(D.day) + '</h1>' + tid() + '</div><div class="st"><b>Ikke hjemme?</b><div class="dg">' + y('dor', 'Ved døren', DOR) + y('garage', 'I garagen', GAR1) + '</div>' + (D.vt || DEMO ? '<label class="o fo">' + (D.photo ? '✓ Billedet er sendt' : 'Tag et billede af stedet') + '<input type="file" accept="image/*" capture="environment" id="pf"></label>' : '') + (pm ? '<p class="er" role="alert">' + pm + '</p>' : '') + '</div>' + er() + (D.can ? '<div class="nb"><button data-n>Ikke i denne uge</button></div>' : '');
  }
  /* Ikke tilfreds (Farshid 27. dec 2026): KUN billede (kamera eller galleri) + «Hvad er der galt?» → Send. Intet valg af tøj eller dato – vi stoler på kunden. Mindst ét billede eller en tekst. Lander i Admin → Privé (RPC prive_klage); Farshid ringer selv. */
  var kl = { p: [], n: '' };
  function kok() { return kl.p.length > 0 || kl.n.trim().length > 2 }
  function klage() {
    if (kl.done) return '<div class="tk">' + ic('g') + '<h1>Tak for din henvendelse</h1><p class="l">Vi kontakter dig hurtigst muligt.</p></div><button class="g" data-b>Til forsiden</button>';
    return page('Ikke tilfreds?', '<p class="l" style="margin-bottom:22px">Vi vasker det igen – gratis.</p>' + (kl.p.length ? '<div class="kp">' + kl.p.map(function (p, i) { return '<div><img src="' + p.u + '" alt="Dit billede ' + (i + 1) + '"><button data-kx="' + i + '" aria-label="Fjern billede ' + (i + 1) + '">×</button></div>' }).join('') + '</div>' : '') +
      (kl.p.length < 3 ? '<div class="dg kf"><label>' + KI.c + 'Tag billede<input type="file" accept="image/*" capture="environment" data-kf></label><label>' + KI.g + 'Vælg fra galleri<input type="file" accept="image/*" multiple data-kf></label></div>' : '') +
      '<label class="kh" for="kn">Hvad er der galt?</label><textarea id="kn" maxlength="600" placeholder="Fx en plet på ærmet">' + e(kl.n) + '</textarea>' + er() + '<div style="height:14px"></div><button class="g" data-ks' + (kok() ? '' : ' disabled') + '>Send</button>');
  }
  var KI = { c: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>', g: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5"/><circle cx="15.5" cy="9" r="1.4"/></svg>' };
  function kadd(fs) {
    msg = ''; Promise.all([].slice.call(fs, 0, 3 - kl.p.length).map(small)).then(function (l) { l.forEach(function (b) { kl.p.push({ b: b, u: URL.createObjectURL(b) }) }); draw() }).catch(function () { msg = 'Billedet kunne ikke åbnes. Prøv et andet.'; draw() });
  }
  function ksend(b) {
    if (busy || !kok()) return; busy = true; msg = ''; b.disabled = true; b.textContent = 'Sender …';
    (DEMO ? Promise.resolve() : crypto.subtle.digest('SHA-256', new TextEncoder().encode(T)).then(function (h) {
      var dir = [].map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2) }).join('');
      return Promise.all(kl.p.map(function (p) { if (p.s) return p.s; var n = dir + '/' + crypto.randomUUID() + '.jpg'; return fetch(S + '/storage/v1/object/customer-klage/' + n, { method: 'POST', headers: { apikey: H.apikey, Authorization: H.Authorization, 'Content-Type': 'image/jpeg' }, body: p.b }).then(function (r) { if (!r.ok) throw new Error('x'); return p.s = n }) }));
    }).then(function (l) { return rpc('prive_klage', { p_note: kl.n.trim(), p_photos: l }) })).then(function () { busy = false; kl = { done: 1, p: [], n: '' }; draw(); scrollTo(0, 0) }).catch(function (x) { busy = false; msg = ERR[(/JD:(\w+)/.exec(x.message) || [])[1]] || 'Det blev ikke sendt. Prøv igen – eller ring 53 25 67 70.'; draw() });
  }
  /* Billede af stedet: gøres mindre på telefonen og gemmes på ugens ordre (samme vej som på ordre.html) */
  function small(f) {
    return createImageBitmap(f).then(function (bm) {
      var k = Math.min(1, 1280 / Math.max(bm.width, bm.height)), c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      return new Promise(function (r, x) { c.toBlob(function (b) { b ? r(b) : x() }, 'image/jpeg', .8) });
    });
  }
  function shot(f) {
    pm = ''; if (DEMO) { D.photo = true; return draw() }
    small(f).then(function (b) {
      var p = D.vt + '/' + crypto.randomUUID() + '.jpg';
      return fetch(S + '/storage/v1/object/customer-place/' + p, { method: 'POST', headers: { apikey: H.apikey, Authorization: H.Authorization, 'Content-Type': 'image/jpeg' }, body: b }).then(function (r) { if (!r.ok) throw 0; return fetch(S + '/rest/v1/rpc/order_set_place_photo', { method: 'POST', headers: H, body: JSON.stringify({ p_token: D.vt, p_path: p }) }) }).then(function (r) { return r.json() }).then(function (j) { if (!j || !j.ok) throw 0 });
    }).then(function () { D.photo = true; draw() }).catch(function () { pm = 'Billedet blev ikke sendt. Prøv igen.'; draw() });
  }
  /* Beskeder: appen skal ligge på telefonen (Apples regel), og kunden skal selv sige ja. Boksen bliver stående, til det er gjort. Svarer hun ikke på beskeden, får hun en SMS. */
  var IOS = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), PK = null, son = false, perr = '';
  function inApp() { return matchMedia('(display-mode: standalone)').matches || !!navigator.standalone }
  function canPush() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window }
  function setup() {
    if (!inApp()) return '<div class="su"><b>Læg appen på din telefon</b>' + (IOS ? '<span>1. Tryk på Del-knappen ' + SH + '<br>2. Vælg «Føj til hjemmeskærm»</span>' : inst ? '<button class="g" data-i>Hent appen</button>' : '<span>Tryk på ⋮ øverst, og vælg «Føj til startskærm»</span>') + '</div>';
    if (!canPush() || son) return '';
    if (Notification.permission === 'denied') return '<div class="su"><b>Beskeder er slået fra</b><span>Slå dem til for Privé i telefonens indstillinger. Indtil da skriver vi en SMS.</span></div>';
    return Notification.permission === 'granted' && !perr ? '' : '<div class="su"><b>Vi siger til dagen før</b><button class="g" data-u>Slå beskeder til</button>' + (perr ? '<p class="er" role="alert">' + perr + '</p>' : '') + '</div>';
  }
  var SH = '<svg viewBox="0 0 24 24" width="19" height="19" style="vertical-align:-3px" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="firkant med pil op"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
  function raw(s) { var p = '===='.slice(s.length % 4 || 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++)o[i] = r.charCodeAt(i); return o }
  function u64(b) { return btoa(String.fromCharCode.apply(null, new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
  /* Kaldes ved hver åbning, så abonnementet altid er friskt */
  function sub() {
    if (DEMO || !canPush() || Notification.permission !== 'granted') return Promise.resolve();
    return Promise.all([navigator.serviceWorker.ready, PK || rpc('push_public_key')]).then(function (a) { PK = a[1]; if (!PK) throw 0; return a[0].pushManager.getSubscription().then(function (s) { return s || a[0].pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(PK) }) }) })
      .then(function (s) { return rpc('prive_push_on', { p_endpoint: s.endpoint, p_p256dh: u64(s.getKey('p256dh')), p_auth: u64(s.getKey('auth')) }) }).then(function () { son = true; perr = '' }).catch(function () { son = false; perr = 'Det lykkedes ikke. Prøv igen.' });
  }
  /* Pris på reparation af tæppet: kunden siger ja eller nej her; kortet trækkes dagen efter (prive_rep_answer) */
  function reps() {
    return (D.reps || []).filter(function (r) { return r.st === 'ask' || r.st === 'pay' }).map(function (r) {
      return '<div class="su rp"><b>Reparation af dit tæppe</b><span>' + e(r.what) + ' · ' + kr(r.kr) + '</span>' + (r.st === 'ask' ? '<div class="dg"><button class="g" data-rj="' + r.id + '">Ja tak</button><button class="o" data-rn="' + r.id + '">Nej tak</button></div><span>Siger du ja, trækker vi beløbet på dit kort i morgen.</span>' : '<span>' + (r.fail ? 'Kortet blev afvist.' : '✓ Du har sagt ja. Vi går i gang.') + '</span>') + '</div>' }).join('');
  }
  function home() {
    var on = D.pause_to;
    return '<div class="hd">' + LG + '<button class="me" data-v="mere" aria-label="Min profil"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.6-4 3.600-6 7.500-6s6.900 2 7.500 6"/></svg></button></div>' + setup() + news() + '<div class="nx">' + (on ? '<span class="l">Pause til ' + dm(on) + '</span>' : D.skip && D.bring ? '<span class="l">Kun med dit rene tøj</span>' : '') + '<h1>Vi kommer' + (on || (D.skip && !D.bring) ? ' igen' : '') + '<br>' + head(hd()) + '</h1>' +
      (on ? '<button class="o" data-p="slut">Stop pausen</button>' : ask()) + '</div>' + reps() + er() + (D.fail ? '<div class="dn" style="border-color:#E0675B"><span><b>Kortet blev afvist</b><br>Skift kort, så prøver vi igen.</span><button data-k>Skift kort</button></div>' : '') +
      kn('ordrer', 't', 'Mine ordrer', soon()) + kn('ekspres', 'x', 'Ekspres', 'Når det haster') + (D.rug_on ? kn('taeppe', 'r', 'Tæppe', 'Vi tager det med') : '') + GAR +
      '<button class="o" style="margin:18px 0 4px" data-v="ven">Anbefal os til en ven</button>';
  }
  /* Oplysningerne gives én gang ved tilmeldingen; «Ret», hvis kunden flytter eller får nyt nummer (Farshid 26. dec kl. 15.09). Alt, der ikke er leveret endnu, følger med til den nye adresse (prive_update). */
  var ret = null, ok = false, geo = null;
  function tlf(s) { return String(s || '').replace(/^(\d\d)(\d\d)(\d\d)(\d\d)$/, '$1 $2 $3 $4') }
  function ret1() {
    var m = ret;
    return page('Ret oplysninger', '<label for="ma">Adresse</label><div class="ax"><input type="text" id="ma" autocomplete="street-address" maxlength="160" value="' + e(m.address) + '"><div class="sg" id="ms" hidden></div></div><label for="mt">Mobilnummer</label><input type="tel" id="mt" inputmode="tel" autocomplete="tel-national" maxlength="16" value="' + e(tlf(m.phone)) + '"><label for="me">E-mail</label><input type="email" id="me" autocomplete="email" maxlength="120" value="' + e(m.email) + '">' + er() + '<div style="height:18px"></div><button class="g" data-gem>Gem</button><button class="o" style="margin-top:12px" data-luk>Annuller</button>');
  }
  function gem() {
    var g = geo && geo(), v = function (i) { return document.getElementById(i).value.trim() }; ret = { address: v('ma'), phone: v('mt'), email: v('me'), lat: g ? g.lat : ret.address === v('ma') ? ret.lat : null, lng: g ? g.lng : ret.address === v('ma') ? ret.lng : null };
    var f = !/\d/.test(ret.address) || !/\b[1-4]\d{3}\b/.test(ret.address) ? 'address' : !/^(00)?(45)?[2-9]\d{7}$/.test(ret.phone.replace(/\D/g, '')) ? 'phone' : !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(ret.email) ? 'email' : '';
    if (f) { msg = ERR[f]; draw(); var i = document.getElementById({ address: 'ma', phone: 'mt', email: 'me' }[f]); i.classList.add('bad'); return i.focus() }
    act('prive_update', { p: ret }, function () { ret = null; ok = true; scrollTo(0, 0) });
  }
  /* Næste aftale (ekspres eller tæppe) – ellers bare hvad siden viser */
  function soon() { var o = D.orders.filter(function (x) { return x.status === 'aftalt' }).sort(function (a, b) { return a.day < b.day ? -1 : 1 })[0]; return o ? '✓ ' + KN[o.kind] + ' ' + when(o.day) : 'Billeder og priser' }
  function kn(v, i, a, b) { return '<button class="kn" data-v="' + v + '">' + ic(i) + '<div><b>' + a + '</b><span>' + b + '</span></div><i>›</i></button>' }
  function page(t, x) { return '<button class="bk" data-b>‹ Tilbage</button><h2 style="margin-top:14px">' + t + '</h2>' + x }
  function bag() {
    return page('Mine ordrer', D.orders.length ? er() + bags() : '<p class="l">' + (D.bag ? 'Din taske har nummer ' + D.bag + '.<br>' : '') + 'Når vi har hentet dit tøj, ser du billeder og priser her.</p>');
  }
  function key(o) { return (o.kind || 'taske') + o.id }
  /* Mine ordrer = taske, ekspres og tæppe samlet; datoer, nyeste øverst; tryk på en dato → fotos, hvert stykke, pris og betalt (Farshid 26. dec kl. 14.31). Kun én er åben ad gangen. */
  var op = '', more = false, CAT = { coat: 'Frakke / jakke', suit: 'Jakkesæt / blazer', shirt: 'Skjorte', trousers: 'Bukser', dress: 'Kjole / nederdel', knitwear: 'Strik', bag: 'Vask & strygning', home: 'Dyne / boligtekstil' }, KN = { taske: 'Taske', ekspres: 'Ekspres', taeppe: 'Tæppe' };
  function stt(o) { return o.status === 'leveret' ? '✓ Leveret' : o.status === 'aftalt' ? 'Vi henter' : 'Hos os' }
  function bags() {
    var y = new Date().getFullYear(), l = D.orders.slice().sort(function (a, b) { return a.day < b.day ? 1 : a.day > b.day ? -1 : a.kind === b.kind ? b.id - a.id : a.kind < b.kind ? -1 : 1 });
    return l.slice(0, more ? 999 : 12).map(function (o) {
      var k = key(o), on = op === k;
      return '<div class="od' + (on ? ' on' : '') + '" data-q="' + k + '"><button data-a="' + k + '" aria-expanded="' + on + '"><div><b>' + cap(wd(o.day)) + ' ' + dm(o.day) + (dt(o.day).getFullYear() !== y ? ' ' + dt(o.day).getFullYear() : '') + '</b><span>' + KN[o.kind] + ' · ' + (o.total ? kr(o.total) + ' · ' : '') + stt(o) + '</span>' + (o.fail && !o.paid ? '<span class="er" style="margin:0">Kortet blev afvist</span>' : '') + '</div><i>›</i></button><div class="ob"' + (on ? '' : ' hidden') + '>' + body(o) + '</div></div>';
    }).join('') + (l.length > 12 && !more ? '<div class="nb"><button data-m>Vis flere</button></div>' : '');
  }
  function pics(k) { return (ph[k] || []).map(function (p) { return '<figure><a href="' + e(p.u) + '" target="_blank" rel="noopener"><img src="' + e(p.u) + '" alt="' + e(p.c || 'Dit tøj') + '"></a><figcaption>' + e(p.c) + '</figcaption></figure>' }).join('') }
  function body(o) {
    var k = key(o);
    return '<div class="ph"' + (op === k ? ' id="gBox"' : '') + '>' + pics(k) + '</div>' + (!o.billed && !(o.lines || []).length ? '<p class="nt">' + (o.kind === 'taeppe' ? (o.note ? e(o.note) + '. ' : '') + (o.status === 'aftalt' ? 'Vi måler og tager billeder, når vi henter det.' : 'Mål, billeder og pris kommer her.') + (o.back && o.status !== 'leveret' ? '<br>Vi leverer ' + wd(o.back) + ' ' + dm(o.back) + '.' : '') : 'Vi er ved at tælle tøjet. Du får en SMS, når priserne er klar.') + '</p>' : '<div class="f">' + (o.lines || []).map(function (i) { return '<div class="r"><span>' + e(i.n) + '</span><b>' + kr(i.kr) + '</b></div>' }).join('') + (o.rabat ? '<div class="r"><span>Privé-rabat</span><b>−' + kr(o.rabat) + '</b></div>' : '') + '<div class="r"><span>Levering</span><b>Gratis</b></div><div class="r t"><span>I alt</span><b>' + kr(o.total) + '</b></div></div>' +
      (!o.billed ? (o.kind === 'ekspres' ? '<p class="nt">' + (o.status === 'aftalt' ? 'Vi tæller tøjet, når vi henter det. Du betaler først bagefter.' : 'Vi er ved at tælle tøjet. Du får en SMS, når prisen er klar.') + '</p>' : '') : o.paid ? '<p class="nt">✓ Betalt' + (o.token ? ' · <a class="lk" href="faktura.html?t=' + e(o.token) + '" target="_blank" rel="noopener">Se faktura</a>' : '') + '</p>' : o.fail ? '<p class="er">Kortet blev afvist.</p><button class="g" data-k>Skift kort</button>' : o.total ? '<p class="nt">Vi trækker på dit kort tidligst ' + wd(o.pay_day) + ' ' + dm(o.pay_day) + '. Er der noget galt, så ring først.</p>' : '')) + (o.wid ? '<button class="o" style="margin-top:12px" data-c="' + o.wid + '">Fortryd</button>' : '');
  }
  function each(f) { [].forEach.call(M.querySelectorAll('.od'), f) }
  function toggle(k) {
    op = op === k ? '' : k;
    each(function (n) { var on = n.dataset.q === op; n.classList.toggle('on', on); n.firstChild.setAttribute('aria-expanded', on); n.lastChild.hidden = !on; var p = n.querySelector('.ph'); if (on) p.id = 'gBox'; else p.removeAttribute('id') });
    if (op) photos(op);
  }
  /* Signerede links gælder 1 time – derfor hentes de igen efter 50 min. */
  var pt = {};
  function photos(k) {
    var o = D.orders.filter(function (x) { return key(x) === k })[0]; if (DEMO || !o || o.status === 'aftalt' || (o.kind === 'taeppe' && !o.token) || (pt[k] && Date.now() - pt[k] < 3e6)) return; pt[k] = Date.now();
    (o.kind === 'ekspres' ? fn('prive-card', { t: T, x: o.id }) : fn('order-photos', { t: o.token })).then(function (j) {
      if (!j || !j.ok) throw 0; var l = [].concat(j.all || []).map(function (u) { return { u: u, c: 'Alt dit tøj' } }); if (o.kind === 'ekspres') l.forEach(function (x) { x.c = '' });
      (j.items || []).forEach(function (g) { (g.photos || []).slice(0, 1).forEach(function (p) { l.push({ u: p.url, c: (CAT[g.category] || '') + (g.color ? (CAT[g.category] ? ' · ' : '') + g.color : '') }) }) });
      if (o.kind === 'taeppe') l = l.filter(function (x) { return x.c.indexOf(CAT.home) === 0 }).map(function (x) { x.c = 'Dit tæppe'; return x });
      ph[k] = l.filter(function (x) { return /^https:\/\//.test(x.u || '') }); each(function (n) { if (n.dataset.q === k) n.querySelector('.ph').innerHTML = pics(k) });
    }).catch(function () { pt[k] = 0 });
  }
  var xq = {}, xl = null; /* xl = de to næste åbne dage; kommer ALTID fra databasen (prive_express_days: søndag, helligdage, lukkedage, kl. 21) */
  function price(n) { var p = (xr || []).filter(function (r) { return r.name === n })[0]; return p ? +p.price : 0 }
  function xsum() { return Object.keys(xq).reduce(function (a, n) { return a + xq[n] * price(n) }, 0) }
  function xbtn() { var t = xsum(); return t ? 'Bestil ekspres · ' + kr(t) : 'Vælg dit tøj' }
  /* Ekspres: dag → de 12 varer med − / + → bestil. Ingen betaling her: kortet er gemt, og vi trækker efter optælling (Farshid 26. dec kl. 14.42) */
  function xp() {
    var n = new Date(), l = xl || []; if (l.indexOf(xd) < 0) xd = l[0];
    return page('Ekspres', '<p class="l">Hvornår skal vi hente?</p><div class="dg">' + l.map(function (d) { return '<button data-x="' + d + '"' + (d === xd ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '><i>✓ </i>' + (d === iso(add(n, 1)) ? 'I morgen' : cap(wd(d)) + ' ' + dt(d).getDate() + '.') + '</button>' }).join('') + '</div><p class="nt" style="margin-bottom:18px">Vi henter om morgenen og leverer inden for 24 timer. Hentes det lørdag, leverer vi mandag.</p>' +
      (xr ? '<div class="f xl">' + xr.map(function (r) { var c = xq[r.name] || 0; return '<div class="r" data-n="' + e(r.name) + '"><span>' + e(r.name) + '<small>' + kr(r.price) + '</small></span><button data-d="-1" aria-label="Færre ' + e(r.name) + '"' + (c ? '' : ' disabled') + '>−</button><b aria-live="polite">' + c + '</b><button data-d="1" aria-label="Flere ' + e(r.name) + '">+</button></div>' }).join('') + '</div>' : xf ? '<button class="o" data-xf>Prøv igen</button>' : '<p class="nt">Henter priser …</p>') +
      er() + '<div class="xs"><button class="g" data-w="ekspres"' + (xsum() ? '' : ' disabled') + '>' + xbtn() + '</button></div>');
  }
  /* Tallene rettes på stedet, så siden ikke hopper */
  function qty(b) {
    var w = b.parentNode, n = w.dataset.n, c = Math.max(0, Math.min(50, (xq[n] || 0) + +b.dataset.d)), g = M.querySelector('[data-w=ekspres]'); xq[n] = c;
    w.querySelector('b').textContent = c; w.querySelector('[data-d="-1"]').disabled = !c; g.textContent = xbtn(); g.disabled = !xsum();
  }
  /* De 12 ekspres-varer (samme som ekspres.html). Vises her og ikke som link, fordi ekspres.html siger «Minimumsbestilling 500 kr.» – det gælder ikke Privé (Farshid 26. dec) */
  var XV = ['Jakkesæt', 'Blazer', 'Bukser', 'Skjorte', 'Bluse', 'Vest', 'Slips / butterfly', 'Kjole', 'Kjole, lang', 'Vinterjakke / dunjakke', 'Frakke, kort', 'Frakke, lang'], xb = false, xf = false;
  function xpris() { if (xb) return; xb = true; xf = false; Promise.all([fetch(S + '/rest/v1/express_prices?select=name,price', { headers: H }), fetch(S + '/rest/v1/rpc/prive_express_days', { method: 'POST', headers: H, body: '{}' })].map(function (q) { return q.then(function (r) { return r.ok ? r.json() : [] }) })).then(function (a) { var l = a[0], o = XV.map(function (n) { return l.filter(function (r) { return r.name === n })[0] }).filter(Boolean); xb = false; if (!o.length || !a[1].length) throw 0; xr = o; xl = a[1]; if (view === 'ekspres') draw() }).catch(function () { xb = false; xf = true; if (view === 'ekspres') draw() }) }
  /* Tæppe (Farshid 26. dec kl. 16.39): kunden vælger kun slags (gerne begge). Vi måler, fotograferer og viser mål + pris på fakturaen. Hentes torsdag, leveres torsdagen efter den næste (ca. 14 dage). */
  var RT = { rug: 'Maskinvævet', 'rug-hand': 'Håndknyttet' }, rq = {};
  function rug() {
    var p = D.rug_pr || {}, l = Object.keys(RT).filter(function (k) { return p[k] }), n = l.filter(function (k) { return rq[k] }).length;
    return page('Tæppe', '<p class="rgh">Vælg dit tæppe. Så klarer vi resten.</p><p class="rgt">Vi måler det og tager billeder, når vi henter det. Du ser mål, billeder og pris i din app.</p><div class="rgk">' + l.map(function (k) {
      return '<button data-rk="' + k + '" aria-pressed="' + !!rq[k] + '"' + (rq[k] ? ' class="on"' : '') + '><i></i><span><b>' + RT[k] + '</b>' + kr(p[k]) + ' pr. m²</span></button>' }).join('') + '</div>' + (l.length > 1 ? '<p class="nt">Har du begge slags? Så vælg begge.</p>' : '') +
      (p['rug-hand'] ? '<div class="rgk rgr"><button data-rk="rep" role="checkbox" aria-checked="' + !!rq.rep + '"' + (rq.rep ? ' class="on"' : '') + '><i></i><span><b>Jeg vil også have en pris på reparation</b>Frynser og kanter på håndknyttet tæppe: ' + JDPris.rep()[0] + '<br>Huller: ' + JDPris.rep()[1] + '</span></button></div>' : '') +
      '<div class="rgd"><div>Vi henter<b>' + cap(wd(D.day)) + ' ' + dm(D.day) + '</b></div><div>Vi leverer<b>' + cap(wd(D.rug_back)) + ' ' + dm(D.rug_back) + '</b></div></div>' + er() + '<button class="g" data-w="taeppe"' + (n ? '' : ' disabled') + '>' + (n > 1 ? 'Hent mine tæpper' : n ? 'Hent mit tæppe' : 'Vælg dit tæppe') + '</button>');
  }
  function pause() { var t = new Date(); return page('Hold pause', '<p class="l">Hvornår er du hjemme igen?</p><label for="pd">Pause til og med</label><input type="date" id="pd" min="' + iso(add(t, 1)) + '" max="' + iso(add(t, 360)) + '">' + er() + '<div style="height:16px"></div><button class="g" data-p="start">Hold pause</button><p class="l" style="margin-top:16px">Vi kommer igen af os selv.</p>') }
  /* Min profil (ikonet øverst til højre): alt, der sjældent bruges, så forsiden kun har torsdag, Mine ordrer, Ekspres og Tæppe (Farshid 26. dec kl. 15.10) */
  function mere() {
    if (ret) return ret1();
    var m = D.me || {}, dn = function (a, b, x) { return '<div class="dn"><span><b>' + a + '</b><br>' + b + '</span>' + x + '</div>' };
    return page('Min profil', '<div class="f mi">' + [['Adresse', m.address], ['Mobil', tlf(m.phone)], ['E-mail', m.email]].concat(D.bag ? [['Taske', 'Nr. ' + D.bag]] : []).map(function (x) { return '<div class="r"><span><small>' + x[0] + '</small>' + e(x[1] || '–') + '</span></div>' }).join('') + '</div>' + (ok ? '<p class="nt" role="status">✓ Gemt. Vi bruger det fra nu af.</p>' : '') + '<button class="o" style="margin:12px 0 22px" data-ret>Ret</button>' + er() +
      dn('Priser', 'Faste priser. Levering er altid gratis.', '<button data-v="priser">Se priser</button>') +
      dn('Kort •••• ' + e(D.card || ''), 'Vi trækker først, når du har set billeder og priser.', '<button data-k>Skift</button>') +
      (D.pause_to ? '' : D.skip ? dn('Ikke i denne uge', 'Vi kommer igen ' + when(D.next || D.day) + '.', D.back ? '<button data-come>Kom alligevel</button>' : '') : D.can ? dn('Ikke i denne uge?', 'Så springer vi ' + when(D.day).replace(/^på /, '') + ' over.', '<button data-n>Spring over</button>') : '') +
      (D.pause_to ? dn('Pause', 'Til ' + dm(D.pause_to), '<button data-p="slut">Stop pausen</button>') : dn('Skal du rejse?', 'Så holder vi pause.', '<button data-v="pause">Hold pause</button>')) +
      dn('Nyheder på telefonen', D.news_ok ? 'Slået til' : 'Slået fra', '<button data-o="' + (D.news_ok ? 0 : 1) + '">' + (D.news_ok ? 'Slå fra' : 'Slå til') + '</button>') + setup() + CALL + '<div class="nb"><button data-v="stop">Stop som kunde</button><a class="lk" style="padding:8px" href="prive.html#vilkaar">Vilkår</a></div>');
  }
  function draw() {
    var x; if (view === 'sted' && (!D.time || D.skip)) view = '';
    if (view === 'sted') x = sted(); else if (view === 'ordrer') x = bag(); else if (view === 'ekspres') x = xp(); else if (view === 'pause') x = pause(); else if (view === 'mere') x = mere(); else if (view === 'ven') x = ven(); else if (view === 'klage') x = klage();
    else if (view === 'taeppe') x = rug(); else if (view === 'priser') x = page('Priser', '<p class="l">Faste priser. Levering er altid gratis.</p><div id="prl"></div>');
    else if (view === 'stop') x = page('Stop som kunde', '<p class="l">Vi leverer dit tøj og henter taskerne. Du kan altid komme tilbage.</p>' + er() + '<div style="height:18px"></div><button class="o" data-e>Ja, stop</button><div style="height:12px"></div><button class="g" data-b>Nej, bliv</button>');
    else x = home();
    M.innerHTML = x + '<div style="height:34px"></div>'; if (view === 'ekspres' && !xr && !xf) xpris(); if (view === 'priser') JDPris(document.getElementById('prl'));
    if (view === 'ordrer' && op) photos(op); if (view === 'mere' && ret) geo = JDAdr(document.getElementById('ma'), document.getElementById('ms'));
  }
  function card() { if (DEMO) { msg = 'Her åbner Stripe, hvor kunden skriver sit kort.'; return draw() } if (busy) return; busy = true; fn('prive-card', { t: T }).then(function (j) { busy = false; if (/^https:\/\/checkout\.stripe\.com\//.test(j.url || '')) location.href = j.url; else throw 0 }).catch(function () { busy = false; msg = 'Kortsiden kunne ikke åbnes. Prøv igen – eller ring 53 25 67 70.'; D.status === 'ny' ? needCard() : D.status === 'stoppet' ? load() : draw() }) }
  function plain(t, x) { M.innerHTML = LG + '<div class="nx"><h1>' + t + '</h1></div>' + x }
  function needCard() { plain('Næsten færdig, ' + e(D.first) + '.', '<p class="l c">Vi mangler kun dit kort. Vi trækker ingen penge nu.</p>' + er() + '<div style="height:20px"></div><button class="g" data-k>Tilføj kort</button>' + CALL) }
  function gone() { plain('Velkommen.', '<p class="l c">Åbn din app med linket fra os – eller bliv fast kunde.</p><div style="height:20px"></div><a class="g" href="prive.html">Se JustDry Privé</a>' + CALL) }
  function load() { return rpc('prive_home').then(function (j) { D = j; if (D.status === 'stoppet') { var u = D.orders.some(function (o) { return !o.paid || o.status !== 'leveret' }); return plain('Tak for denne gang.', '<p class="l c">Du er altid velkommen tilbage.</p>' + (u ? '<div style="height:20px"></div>' + bags() : '') + CALL) } if (D.status === 'ny') return needCard(); if (!document.activeElement || !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) draw() }).catch(function (x) { if (/JD:notfound/.test(x.message)) { mem('jd_prive', null); return gone() } if (!D) plain('Ingen forbindelse', '<button class="g" data-r>Prøv igen</button>' + CALL) }) }
  /* Fortryd: første tryk spørger, andet tryk aflyser */
  function confirm2(b) { if (b.dataset.sure) return true; b.dataset.sure = 1; b.textContent = 'Tryk igen for at aflyse'; return false }
  M.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.rn && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tryk igen'; return } if (d.rj || d.rn) return act('prive_rep_answer', { p_id: +(d.rj || d.rn), p_ja: !!d.rj });
    if (d.a) return toggle(d.a); if ('m' in d) { more = true; return draw() }
    if ('ret' in d) { ret = D.me || {}; ok = false; return draw() } if ('luk' in d) { ret = null; msg = ''; return draw() } if ('gem' in d) return gem();
    if (d.kx) { kl.p.splice(+d.kx, 1); return draw() } if ('ks' in d) return ksend(b);
    if ('del' in d) return share(); if (d.o) return act('prive_news_ok', { p_on: d.o === '1' });
    if ('b' in d) { if (history.state && history.state.v) history.back(); else go('') } else if (d.v) go(d.v); else if ('pl' in d) act('prive_place', { p_place: d.pl || null }, function () { if (!D.place) D.photo = false }); else if ('come' in d) act('prive_come'); else if ('n' in d) act('prive_skip', null, function () { if (view === 'sted') view = '' }); else if ('u' in d) { if (DEMO) { son = true; return draw() } Notification.requestPermission().then(sub).then(draw) } else if (d.x) { xd = d.x; draw() } else if (d.rk) { rq[d.rk] = !rq[d.rk]; msg = ''; draw() } else if (d.d) qty(b); else if ('xf' in d) { xf = false; draw() }
    else if (d.w) {
      var it = d.w === 'ekspres' ? Object.keys(xq).filter(function (n) { return xq[n] > 0 }).map(function (n) { return { n: n, q: xq[n] } }) : d.w === 'taeppe' ? Object.keys(rq).filter(function (k) { return rq[k] }).map(function (k) { return { n: k } }) : null, xday = d.w === 'ekspres' ? xd : null;
      act('prive_wish', { p_kind: d.w, p_day: xday, p_note: null, p_items: it }, function () { /* videre til Mine ordrer med den nye åben */
        var o = D.orders.filter(function (x) { return x.kind === d.w && x.status === 'aftalt' && (!xday || x.day === xday) })[0]; xq = {}; rq = {}; more = false; view = 'ordrer'; op = o ? key(o) : ''; history.replaceState({ v: 'ordrer' }, ''); scrollTo(0, 0) });
    }
    else if (d.c) { if (confirm2(b)) act('prive_wish_cancel', { p_id: +d.c }, function () { op = '' }) } else if (d.p === 'slut') act('prive_pause', { p_to: null });
    else if (d.p) { var i = document.getElementById('pd'); if (!i.value) { i.focus(); if (i.showPicker) try { i.showPicker() } catch (_) { } return } act('prive_pause', { p_to: i.value }, function () { view = ''; history.replaceState({}, ''); scrollTo(0, 0) }) }
    else if ('k' in d) card(); else if ('r' in d) load(); else if ('i' in d && inst) { var q = inst; inst = null; q.prompt(); q.userChoice.then(draw, draw) } else if ('e' in d) rpc('prive_stop').then(function () { D.status = 'stoppet'; plain('Tak for denne gang.', '<p class="l c">Vi leverer dit tøj og henter taskerne.</p>' + CALL) }).catch(function () { msg = 'Prøv igen – eller ring 53 25 67 70.'; draw() });
  });
  M.addEventListener('input', function (x) { if (x.target.id === 'vn' && msg) { msg = ''; var r = M.querySelector('.er'); if (r) r.textContent = '' } });
  M.addEventListener('input', function (x) { if (x.target.id === 'kn') { kl.n = x.target.value; M.querySelector('[data-ks]').disabled = !kok() } });
  M.addEventListener('change', function (x) { if ('kf' in x.target.dataset && x.target.files.length) return kadd(x.target.files); if (x.target.id === 'pf' && x.target.files[0]) shot(x.target.files[0]) });
  addEventListener('beforeinstallprompt', function (x) { x.preventDefault(); inst = x; if (D && D.status === 'aktiv' && (!view || (view === 'mere' && !ret))) draw() });
  addEventListener('appinstalled', function () { inst = null });
  if ('serviceWorker' in navigator && !DEMO) navigator.serviceWorker.register('/sw.js').catch(function () { });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && D && view === 'ekspres') xpris(); if (!document.hidden && D && D.status === 'aktiv' && !DEMO && !view) load() });
  var cs = (/[?&]kort=([^&]+)/.exec(location.search) || [])[1];
  if (!DEMO && !T) return gone();
  history.replaceState({}, '', location.pathname + '#' + (DEMO ? STED ? 'demo-sted' : AFT ? 'demo-aften' : 'demo' : T)); /* nøglen bliver i adressen, så hjemmeskærms-appen på iPhone også har den */
  if (cs && cs !== 'nej' && !DEMO) { plain('Et øjeblik …', ''); fn('prive-card', { t: T, s: decodeURIComponent(cs) }).catch(function () { }).then(load) } else load().then(function () { if (D && D.status === 'aktiv' && canPush() && Notification.permission === 'granted') sub().then(function () { if (!view) draw() }) });
})();
