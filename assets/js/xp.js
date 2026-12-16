/* JustDry Ekspres – kurv, dagvalg og bestilling (ekspres.html + hotel.html).
   window.XP = {mode:'site'|'hotel', lang:'da'|'en'|'de'|'sv', hotel:'Navn' (kun hotel)} */
(function () {
  var X = window.XP || {}, HOTEL = X.mode === 'hotel', MIN = 500, C = {}, body = document.body, sel = null;
  var TEL = '53 25 67 70', TELH = '+4553256770';
  var T = {
    da: { kr: ' kr.', stk: ' stk. · ', miss: 'Mangler {x} til minimum', okbar: 'Ekspres inden for 24 timer', sumTot: 'I alt', sumMiss: 'Mangler {x} til minimum {m}',
      day: 'Hvornår skal vi hente?', today: 'I dag', tom: 'I morgen', dayNote: 'Bestil inden kl. 22 – vi henter næste morgen og leverer samme aften. Søndag lukket.',
      todayH: 'Ekspres i dag?', todayP: 'Det aftaler vi personligt. Ring til os – eller skriv dit navn og nummer, så ringer vi dig op.', call: '📞 Ring nu', callMe: 'Ring mig op',
      hotel: 'Hotel', room: 'Værelsesnummer', addr: 'Adresse (vej, nr., postnr.)', name: 'Navn', phone: 'Mobilnummer', phPh: '8 cifre', phPhH: 'Fx 53 25 67 70 eller +46 …',
      send: 'Send bestilling', sending: 'Sender …',
      eName: 'Skriv venligst dit navn.', ePhone: 'Skriv venligst dit mobilnummer.', ePh8: 'Skriv 8 cifre', eRoom: 'Skriv venligst dit værelsesnummer.', eHotel: 'Skriv venligst navnet på dit hotel.', eAddr: 'Skriv venligst adressen, hvor vi skal hente.',
      eDay: 'Vælg venligst en dag.', eMin: 'Du mangler stadig {x} for at nå minimum på {m} Tilføj venligst lidt mere tøj.', eEmpty: 'Vælg venligst det tøj, der skal renses – minimum er {m}',
      eLate: 'Klokken er over 22 – vælg venligst en senere dag, eller ring til os.', eLimit: 'Vi har allerede modtaget din bestilling – vi kontakter dig snart.', eErr: 'Noget gik galt. Ring til os på ' + TEL + '.',
      ok: 'Tak, {n}!', okP: 'Vi henter dit tøj {d} om morgenen{h} og leverer det samme aften. Du hører fra os, hvis der er noget.', okRec: ' i receptionen', okCb: 'Tak, {n}! Vi ringer til dig hurtigst muligt.' },
    en: { kr: ' DKK', stk: ' pcs · ', miss: '{x} to minimum', okbar: 'Express within 24 hours', sumTot: 'Total', sumMiss: '{x} left to reach the minimum of {m}',
      day: 'When should we collect?', today: 'Today', tom: 'Tomorrow', dayNote: 'Order before 10 pm – we collect the next morning and deliver the same evening. Closed on Sundays.',
      todayH: 'Express today?', todayP: 'We arrange this personally. Call us – or leave your name and number and we will call you back.', call: '📞 Call now', callMe: 'Call me back',
      hotel: 'Hotel', room: 'Room number', addr: 'Address', name: 'Name', phone: 'Mobile number', phPh: '8 digits', phPhH: 'e.g. +46 70 123 45 67',
      send: 'Send order', sending: 'Sending …',
      eName: 'Please enter your name.', ePhone: 'Please enter your mobile number.', ePh8: 'Enter 8 digits', eRoom: 'Please enter your room number.', eHotel: 'Please enter the name of your hotel.', eAddr: 'Please enter the pickup address.',
      eDay: 'Please choose a day.', eMin: 'You still need {x} to reach the minimum of {m}. Please add a little more.', eEmpty: 'Please choose the garments to be cleaned – the minimum is {m}',
      eLate: 'It is past 10 pm – please choose a later day or call us.', eLimit: 'We have already received your order – we will contact you soon.', eErr: 'Something went wrong. Please call us on +45 ' + TEL + '.',
      ok: 'Thank you, {n}!', okP: 'We collect your garments {d} in the morning{h} and return them the same evening. We will contact you if needed.', okRec: ' from the reception', okCb: 'Thank you, {n}! We will call you as soon as possible.' },
    de: { kr: ' DKK', stk: ' Stk. · ', miss: 'Noch {x} bis zum Minimum', okbar: 'Express innerhalb von 24 Stunden', sumTot: 'Gesamt', sumMiss: 'Noch {x} bis zum Mindestbetrag von {m}',
      day: 'Wann sollen wir abholen?', today: 'Heute', tom: 'Morgen', dayNote: 'Bestellen Sie bis 22 Uhr – wir holen am nächsten Morgen ab und liefern am selben Abend. Sonntags geschlossen.',
      todayH: 'Express heute?', todayP: 'Das vereinbaren wir persönlich. Rufen Sie uns an – oder hinterlassen Sie Name und Nummer, wir rufen zurück.', call: '📞 Jetzt anrufen', callMe: 'Rückruf bitte',
      hotel: 'Hotel', room: 'Zimmernummer', addr: 'Adresse', name: 'Name', phone: 'Handynummer', phPh: '8 Ziffern', phPhH: 'z. B. +49 151 …',
      send: 'Bestellung senden', sending: 'Wird gesendet …',
      eName: 'Bitte geben Sie Ihren Namen ein.', ePhone: 'Bitte geben Sie Ihre Handynummer ein.', ePh8: '8 Ziffern eingeben', eRoom: 'Bitte geben Sie Ihre Zimmernummer ein.', eHotel: 'Bitte geben Sie den Namen Ihres Hotels ein.', eAddr: 'Bitte geben Sie die Abholadresse ein.',
      eDay: 'Bitte wählen Sie einen Tag.', eMin: 'Es fehlen noch {x} bis zum Mindestbetrag von {m}. Bitte fügen Sie etwas hinzu.', eEmpty: 'Bitte wählen Sie die Kleidungsstücke – Mindestbetrag {m}',
      eLate: 'Es ist nach 22 Uhr – bitte wählen Sie einen späteren Tag oder rufen Sie uns an.', eLimit: 'Wir haben Ihre Bestellung bereits erhalten – wir melden uns bald.', eErr: 'Etwas ist schiefgelaufen. Bitte rufen Sie +45 ' + TEL + ' an.',
      ok: 'Vielen Dank, {n}!', okP: 'Wir holen Ihre Kleidung {d} morgens{h} ab und bringen sie am selben Abend zurück.', okRec: ' an der Rezeption', okCb: 'Vielen Dank, {n}! Wir rufen Sie so schnell wie möglich an.' },
    sv: { kr: ' kr', stk: ' st · ', miss: '{x} kvar till minimum', okbar: 'Express inom 24 timmar', sumTot: 'Totalt', sumMiss: '{x} kvar till minimum {m}',
      day: 'När ska vi hämta?', today: 'I dag', tom: 'I morgon', dayNote: 'Beställ före kl. 22 – vi hämtar nästa morgon och levererar samma kväll. Stängt på söndagar.',
      todayH: 'Express i dag?', todayP: 'Det ordnar vi personligen. Ring oss – eller lämna namn och nummer så ringer vi upp.', call: '📞 Ring nu', callMe: 'Ring upp mig',
      hotel: 'Hotell', room: 'Rumsnummer', addr: 'Adress', name: 'Namn', phone: 'Mobilnummer', phPh: '8 siffror', phPhH: 't.ex. +46 70 123 45 67',
      send: 'Skicka beställning', sending: 'Skickar …',
      eName: 'Skriv ditt namn.', ePhone: 'Skriv ditt mobilnummer.', ePh8: 'Skriv 8 siffror', eRoom: 'Skriv ditt rumsnummer.', eHotel: 'Skriv namnet på ditt hotell.', eAddr: 'Skriv adressen där vi ska hämta.',
      eDay: 'Välj en dag.', eMin: 'Det saknas {x} till minimum {m}. Lägg till lite mer.', eEmpty: 'Välj plaggen som ska tvättas – minimum är {m}',
      eLate: 'Klockan är över 22 – välj en senare dag eller ring oss.', eLimit: 'Vi har redan tagit emot din beställning – vi hör av oss snart.', eErr: 'Något gick fel. Ring oss på +45 ' + TEL + '.',
      ok: 'Tack, {n}!', okP: 'Vi hämtar dina kläder {d} på morgonen{h} och lämnar tillbaka dem samma kväll.', okRec: ' i receptionen', okCb: 'Tack, {n}! Vi ringer dig så snart som möjligt.' }
  };
  var L = X.lang && T[X.lang] ? X.lang : 'da', t = T[L];
  var LOC = { da: 'da-DK', en: 'en-GB', de: 'de-DE', sv: 'sv-SE' }[L];
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (_, k) { return o[k] }) }
  function fmt(n) { return L === 'da' || L === 'sv' ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + t.kr : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + t.kr }
  function esc(s) { return String(s).replace(/[<>&"]/g, '') }
  function $(id) { return document.getElementById(id) }
  function tot() { var s = 0, k = 0; for (var n in C) { s += C[n].q * C[n].p; k += C[n].q } return { t: s, k: k } }
  function label(n) { return (X.names && X.names[n]) || n }

  /* ---- dage (dansk tid) ---- */
  var D = window.JDDays, now = D.now(), days = [];
  function closed(iso) { var d = new Date(iso + 'T12:00:00Z'); return d.getUTCDay() === 0 || D.holidays(+iso.slice(0, 4)).has(iso) }
  for (var i = 1, n = 0; n < 6 && i < 20; i++) {
    var iso = D.addDays(now.iso, i);
    if (i === 1 && now.hour >= 22) continue;
    if (closed(iso)) continue;
    days.push(iso); n++;
  }
  function dlabel(iso, short) {
    var d = new Date(iso + 'T12:00:00Z'), w = d.toLocaleDateString(LOC, { weekday: short ? 'short' : 'long', timeZone: 'UTC' }), dm = d.toLocaleDateString(LOC, { day: 'numeric', month: 'short', timeZone: 'UTC' });
    var tm = D.addDays(now.iso, 1) === iso;
    return { a: tm ? t.tom : w.charAt(0).toUpperCase() + w.slice(1), b: dm };
  }
  var DY = $('xpDays');
  DY.innerHTML = '<p class="dq">' + t.day + '</p><div class="chips"><button type="button" data-d="today"><b>' + t.today + '</b><small>📞</small></button>' +
    days.map(function (iso) { var l = dlabel(iso, true); return '<button type="button" data-d="' + iso + '"><b>' + esc(l.a) + '</b><small>' + esc(l.b) + '</small></button>' }).join('') +
    '</div><p class="dn">' + t.dayNote + '</p>';
  DY.addEventListener('click', function (e) { var b = e.target.closest('button[data-d]'); if (!b) return; sel = b.dataset.d; mode(); });
  function mode() {
    DY.querySelectorAll('button[data-d]').forEach(function (b) { b.classList.toggle('on', b.dataset.d === sel) });
    var td = sel === 'today';
    $('xpToday').hidden = !td; $('xpAddrL') && ($('xpAddrL').hidden = td);
    $('xpB').textContent = td ? t.callMe : t.send;
    DY.classList.remove('bad'); E.textContent = '';
  }

  /* ---- kurv ---- */
  function draw() {
    var s = tot();
    document.querySelectorAll('.xp li[data-n]').forEach(function (li) { var c = C[li.dataset.n]; li.classList.toggle('on', !!c); li.querySelector('.qn').textContent = c ? c.q : 0 });
    body.classList.toggle('xpon', s.k > 0);
    $('xbT').textContent = s.k + t.stk + fmt(s.t);
    var Y = $('xbS'); if (s.t < MIN) { Y.textContent = f(t.miss, { x: fmt(MIN - s.t) }); Y.className = 'lo' } else { Y.textContent = t.okbar; Y.className = '' }
    if (s.t >= MIN) window.__xpBad = false;
    var S = $('xpSum'), lines = []; for (var n in C) lines.push(C[n].q + '× ' + esc(label(n)));
    S.hidden = !s.k;
    S.innerHTML = s.k ? lines.join('<br>') + '<br><b>' + t.sumTot + ' ' + fmt(s.t) + '</b>' + (s.t < MIN ? '<br><span style="color:' + (window.__xpBad ? '#F2A7A7' : '#E9CC88') + '">' + f(t.sumMiss, { x: fmt(MIN - s.t), m: fmt(MIN) }) + '</span>' : '') : '';
    if (s.t >= MIN && E.textContent && !sel) E.textContent = '';
  }
  function add(li) { var n = li.dataset.n; if (!C[n]) C[n] = { q: 0, p: +li.dataset.p }; C[n].q = Math.min(50, C[n].q + 1); draw() }
  document.querySelectorAll('.xp li[data-n]').forEach(function (li) {
    li.querySelector('.pl').addEventListener('click', function (e) { e.stopPropagation(); add(li) });
    li.querySelector('.mn').addEventListener('click', function (e) { e.stopPropagation(); var n = li.dataset.n; if (C[n]) { C[n].q--; if (C[n].q < 1) delete C[n] } draw() });
    li.addEventListener('click', function () { if (!C[li.dataset.n]) add(li) });
  });
  $('xbA').addEventListener('click', function (e) { e.preventDefault(); $('xpForm').scrollIntoView({ behavior: 'smooth', block: 'start' }) });

  /* ---- felter ---- */
  var F = $('xpF'), P = $('xpP'), H = $('xpPh'), R = $('xpR'), A = $('xpA'), E = $('xpE'), B = $('xpB'), f0 = $('xpForm');
  $('xpCall').href = 'tel:' + TELH; $('xpCall').textContent = t.call;
  function phOk(raw) {
    var d = raw.replace(/[^\d+]/g, '');
    if (/^\+45/.test(d)) d = d.slice(3); else if (/^0045/.test(d)) d = d.slice(4);
    if (/^[2-9]\d{7}$/.test(d)) return d;
    if (HOTEL && /^(\+|00)\d{7,15}$/.test(d)) return '+' + d.replace(/^(\+|00)/, '');
    return null;
  }
  P.addEventListener('input', function () {
    if (!HOTEL) { var v = this.value.replace(/\D/g, ''); if (v.length > 8 && v.indexOf('45') === 0) v = v.slice(2); this.value = v.slice(0, 8); H.textContent = v && v.length < 8 ? t.ePh8 : '' }
    if (phOk(this.value)) { P.classList.remove('bad'); H.classList.remove('red') }
  });
  [F, R, A].forEach(function (el) { el && el.addEventListener('input', function () { if (el.value.trim()) el.classList.remove('bad') }) });
  function shake() { B.classList.remove('shk'); void B.offsetWidth; B.classList.add('shk') }
  function bad(el, msg) { if (el) el.classList.add('bad'); E.textContent = msg; shake(); return false }

  f0.addEventListener('submit', async function (ev) {
    ev.preventDefault(); E.textContent = ''; var s = tot();
    if (!sel) { DY.classList.add('bad'); DY.scrollIntoView({ block: 'center' }); return bad(null, t.eDay) }
    var cb = sel === 'today', fn = F.value.trim(), ph = phOk(P.value), room = R ? R.value.trim() : '', addr = A ? A.value.trim() : '';
    if (!cb && s.t < MIN) { window.__xpBad = true; draw(); return bad(null, s.k ? f(t.eMin, { x: fmt(MIN - s.t), m: fmt(MIN) }) : f(t.eEmpty, { m: fmt(MIN) })) }
    if (HOTEL && !X.hotel) return bad(document.getElementById('xpHt'), t.eHotel);
    if (HOTEL && !room) return bad(R, t.eRoom);
    if (!HOTEL && !cb && addr.length < 5) return bad(A, t.eAddr);
    if (!fn) return bad(F, t.eName);
    if (!ph) { H.textContent = t.ePhone; H.classList.add('red'); return bad(P, t.ePhone) }
    B.disabled = true; var bt = B.textContent; B.textContent = t.sending;
    var src = ''; try { var u = new URL(location.href); src = u.searchParams.get('jd_src') || u.searchParams.get('utm_source') || (HOTEL ? 'hotel~' + (u.searchParams.get('h') || 'direkte') : '') } catch (e) { }
    var items = []; for (var n in C) items.push({ n: n, q: C[n].q, p: C[n].p });
    var K = window.JUSTDRY || {}, body0 = { p_first: fn, p_last: '', p_phone: ph, p_src: src || null, p_kind: cb ? 'callback' : 'order',
      p_hotel: HOTEL ? (X.hotel || 'Hotel') : null, p_room: HOTEL ? room : null };
    if (!cb) { body0.p_items = items; body0.p_total = s.t; body0.p_for = sel; if (!HOTEL) body0.p_address = addr }
    try {
      var r = await fetch((K.supabaseUrl || 'https://kcbhtmhgbdbjtfhyfogb.supabase.co') + '/rest/v1/rpc/express_request', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: K.supabaseAnonKey }, body: JSON.stringify(body0) });
      if (!r.ok) throw new Error(await r.text());
      var nm = esc(fn.split(' ')[0]);
      body.classList.remove('xpon'); var xb = document.querySelector('.xbar'); if (xb) xb.remove();
      f0.innerHTML = cb ? '<div class="ok"><b>' + f(t.okCb, { n: nm }) + '</b></div>' :
        '<div class="ok"><b>' + f(t.ok, { n: nm }) + '</b>' + f(t.okP, { d: dlabel(sel).a.toLowerCase() === t.tom.toLowerCase() ? t.tom.toLowerCase() : dlabel(sel).a + ' ' + dlabel(sel).b, h: HOTEL ? t.okRec : '' }) + '</div>';
      f0.scrollIntoView({ block: 'center' });
    } catch (e) {
      B.disabled = false; B.textContent = bt; var m = String(e);
      E.textContent = /JD:limit/.test(m) ? t.eLimit : /JD:late|JD:date/.test(m) ? t.eLate : /JD:min/.test(m) ? f(t.eEmpty, { m: fmt(MIN) }) : t.eErr;
    }
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { body.classList.toggle('xpform', es[0].isIntersecting) }, { threshold: .25 }).observe(f0);
  draw();
})();
