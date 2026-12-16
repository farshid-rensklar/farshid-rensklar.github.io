/* JustDry Ekspres – kurv, dagvalg og bestilling (ekspres.html + hotel.html).
   window.XP = {mode:'site'|'hotel', lang:'da'|'en'|'de'|'sv', hotel:'Navn' (kun hotel)} */
(function () {
  var X = window.XP || {}, HOTEL = X.mode === 'hotel', MIN = 500, C = {}, body = document.body, sel = null;
  var TEL = '53 25 67 70', TELH = '+4553256770';
  var T = {
    da: { kr: ' kr.', stk: ' stk. · ', miss: 'Mangler {x} til minimum', okbar: 'Ekspres inden for 24 timer', sumTot: 'I alt', sumMiss: 'Mangler {x} til minimum {m}',
      day: 'Hvornår skal vi hente?', today: 'I dag', tom: 'I morgen', dayNote: 'Bestil inden kl. 21 – vi henter næste morgen og leverer samme aften. I dag: ring til os. Søndag lukket.',
      todayH: 'Ekspres i dag?', todayP: 'Det aftaler vi personligt. Ring til os – eller skriv dit navn og nummer, så ringer vi dig op.', call: '📞 Ring nu', callMe: 'Ring mig op',
      hotel: 'Hotel', room: 'Værelsesnummer', addr: 'Adresse (vej, nr., postnr.)', name: 'Navn', phone: 'Mobilnummer', phPh: '8 cifre', phPhH: 'Fx 53 25 67 70 eller +46 …',
      send: 'Send bestilling', sending: 'Sender …',
      eName: 'Skriv venligst dit navn.', ePhone: 'Skriv venligst dit mobilnummer.', ePh8: 'Skriv 8 cifre', eRoom: 'Skriv venligst dit værelsesnummer.', eHotel: 'Vælg venligst dit hotel.', eAddr: 'Skriv venligst adressen, hvor vi skal hente.',
      eDay: 'Vælg venligst en dag.', eMin: 'Du mangler stadig {x} for at nå minimum på {m} Tilføj venligst lidt mere tøj.', eEmpty: 'Vælg venligst det tøj, der skal renses – minimum er {m}',
      eLate: 'Klokken er over 21 – vælg venligst en senere dag, eller ring til os.', eLimit: 'Vi har allerede modtaget din bestilling – vi kontakter dig snart.', eErr: 'Noget gik galt. Ring til os på ' + TEL + '.',
      ok: 'Tak, {n}!', okP: 'Vi henter dit tøj {d} om morgenen{h} og leverer det samme aften. Du hører fra os, hvis der er noget.', okRec: ' i receptionen', okCb: 'Tak, {n}! Vi ringer til dig hurtigst muligt.', fee: 'Samme dag-tillæg', full: 'Fuldt booket i dag', expired: 'Linket er udløbet. Ring til os på 53 25 67 70.', pick: 'Vælg dit hotel', other: 'Andet hotel / anden adresse', tdHotel: 'Skriv dit værelsesnummer og mobilnummer, og tryk «Ring nu» – så taler du direkte med os.', tdAddr: 'Skriv din adresse og dit mobilnummer, og tryk «Ring nu» – så taler du direkte med os.', calling: 'Tak! Vi ringer op nu …', okTh: 'Aflever venligst dit tøj i receptionen nu – vores chauffør henter det i dag og leverer det samme aften.', okTa: 'Vores chauffør henter dit tøj i dag. Vi ringer, når vi er tæt på.', todayLock: 'I dag – efter aftale i telefonen', name2: 'Navn (valgfrit)' },
    en: { kr: ' DKK', stk: ' pcs · ', miss: '{x} to minimum', okbar: 'Express within 24 hours', sumTot: 'Total', sumMiss: '{x} left to reach the minimum of {m}',
      day: 'When should we collect?', today: 'Today', tom: 'Tomorrow', dayNote: 'Order before 9 pm – we collect the next morning and deliver the same evening. Today: call us. Closed on Sundays.',
      todayH: 'Express today?', todayP: 'We arrange this personally. Call us – or leave your name and number and we will call you back.', call: '📞 Call now', callMe: 'Call me back',
      hotel: 'Hotel', room: 'Room number', addr: 'Address', name: 'Name', phone: 'Mobile number', phPh: '8 digits', phPhH: 'e.g. +46 70 123 45 67',
      send: 'Send order', sending: 'Sending …',
      eName: 'Please enter your name.', ePhone: 'Please enter your mobile number.', ePh8: 'Enter 8 digits', eRoom: 'Please enter your room number.', eHotel: 'Please choose your hotel.', eAddr: 'Please enter the pickup address.',
      eDay: 'Please choose a day.', eMin: 'You still need {x} to reach the minimum of {m}. Please add a little more.', eEmpty: 'Please choose the garments to be cleaned – the minimum is {m}',
      eLate: 'It is past 9 pm – please choose a later day or call us.', eLimit: 'We have already received your order – we will contact you soon.', eErr: 'Something went wrong. Please call us on +45 ' + TEL + '.',
      ok: 'Thank you, {n}!', okP: 'We collect your garments {d} in the morning{h} and return them the same evening. We will contact you if needed.', okRec: ' from the reception', okCb: 'Thank you, {n}! We will call you as soon as possible.', fee: 'Same-day surcharge', full: 'Fully booked today', expired: 'This link has expired. Please call us on +45 53 25 67 70.', pick: 'Choose your hotel', other: 'Other hotel / other address', tdHotel: 'Enter your room number and mobile number and tap «Call now» – you will speak directly with us.', tdAddr: 'Enter your address and mobile number and tap «Call now» – you will speak directly with us.', calling: 'Thank you! Calling now …', okTh: 'Please hand in your clothes at the reception now – our driver collects them today and returns them the same evening.', okTa: 'Our driver collects your clothes today. We call you when we are close.', todayLock: 'Today – as agreed on the phone', name2: 'Name (optional)' },
    de: { kr: ' DKK', stk: ' Stk. · ', miss: 'Noch {x} bis zum Minimum', okbar: 'Express innerhalb von 24 Stunden', sumTot: 'Gesamt', sumMiss: 'Noch {x} bis zum Mindestbetrag von {m}',
      day: 'Wann sollen wir abholen?', today: 'Heute', tom: 'Morgen', dayNote: 'Bestellen Sie bis 21 Uhr – wir holen am nächsten Morgen ab und liefern am selben Abend. Heute: rufen Sie uns an. Sonntags geschlossen.',
      todayH: 'Express heute?', todayP: 'Das vereinbaren wir persönlich. Rufen Sie uns an – oder hinterlassen Sie Name und Nummer, wir rufen zurück.', call: '📞 Jetzt anrufen', callMe: 'Rückruf bitte',
      hotel: 'Hotel', room: 'Zimmernummer', addr: 'Adresse', name: 'Name', phone: 'Handynummer', phPh: '8 Ziffern', phPhH: 'z. B. +49 151 …',
      send: 'Bestellung senden', sending: 'Wird gesendet …',
      eName: 'Bitte geben Sie Ihren Namen ein.', ePhone: 'Bitte geben Sie Ihre Handynummer ein.', ePh8: '8 Ziffern eingeben', eRoom: 'Bitte geben Sie Ihre Zimmernummer ein.', eHotel: 'Bitte wählen Sie Ihr Hotel.', eAddr: 'Bitte geben Sie die Abholadresse ein.',
      eDay: 'Bitte wählen Sie einen Tag.', eMin: 'Es fehlen noch {x} bis zum Mindestbetrag von {m}. Bitte fügen Sie etwas hinzu.', eEmpty: 'Bitte wählen Sie die Kleidungsstücke – Mindestbetrag {m}',
      eLate: 'Es ist nach 21 Uhr – bitte wählen Sie einen späteren Tag oder rufen Sie uns an.', eLimit: 'Wir haben Ihre Bestellung bereits erhalten – wir melden uns bald.', eErr: 'Etwas ist schiefgelaufen. Bitte rufen Sie +45 ' + TEL + ' an.',
      ok: 'Vielen Dank, {n}!', okP: 'Wir holen Ihre Kleidung {d} morgens{h} ab und bringen sie am selben Abend zurück.', okRec: ' an der Rezeption', okCb: 'Vielen Dank, {n}! Wir rufen Sie so schnell wie möglich an.', fee: 'Zuschlag für heute', full: 'Heute ausgebucht', expired: 'Dieser Link ist abgelaufen. Bitte rufen Sie +45 53 25 67 70 an.', pick: 'Wählen Sie Ihr Hotel', other: 'Anderes Hotel / andere Adresse', tdHotel: 'Zimmernummer und Handynummer eingeben und «Jetzt anrufen» tippen – Sie sprechen direkt mit uns.', tdAddr: 'Adresse und Handynummer eingeben und «Jetzt anrufen» tippen – Sie sprechen direkt mit uns.', calling: 'Danke! Wir verbinden …', okTh: 'Bitte geben Sie Ihre Kleidung jetzt an der Rezeption ab – unser Fahrer holt sie heute ab und bringt sie am selben Abend zurück.', okTa: 'Unser Fahrer holt Ihre Kleidung heute ab. Wir rufen an, wenn wir in der Nähe sind.', todayLock: 'Heute – wie telefonisch vereinbart', name2: 'Name (optional)' },
    sv: { kr: ' kr', stk: ' st · ', miss: '{x} kvar till minimum', okbar: 'Express inom 24 timmar', sumTot: 'Totalt', sumMiss: '{x} kvar till minimum {m}',
      day: 'När ska vi hämta?', today: 'I dag', tom: 'I morgon', dayNote: 'Beställ före kl. 21 – vi hämtar nästa morgon och levererar samma kväll. I dag: ring oss. Stängt på söndagar.',
      todayH: 'Express i dag?', todayP: 'Det ordnar vi personligen. Ring oss – eller lämna namn och nummer så ringer vi upp.', call: '📞 Ring nu', callMe: 'Ring upp mig',
      hotel: 'Hotell', room: 'Rumsnummer', addr: 'Adress', name: 'Namn', phone: 'Mobilnummer', phPh: '8 siffror', phPhH: 't.ex. +46 70 123 45 67',
      send: 'Skicka beställning', sending: 'Skickar …',
      eName: 'Skriv ditt namn.', ePhone: 'Skriv ditt mobilnummer.', ePh8: 'Skriv 8 siffror', eRoom: 'Skriv ditt rumsnummer.', eHotel: 'Välj ditt hotell.', eAddr: 'Skriv adressen där vi ska hämta.',
      eDay: 'Välj en dag.', eMin: 'Det saknas {x} till minimum {m}. Lägg till lite mer.', eEmpty: 'Välj plaggen som ska tvättas – minimum är {m}',
      eLate: 'Klockan är över 21 – välj en senare dag eller ring oss.', eLimit: 'Vi har redan tagit emot din beställning – vi hör av oss snart.', eErr: 'Något gick fel. Ring oss på +45 ' + TEL + '.',
      ok: 'Tack, {n}!', okP: 'Vi hämtar dina kläder {d} på morgonen{h} och lämnar tillbaka dem samma kväll.', okRec: ' i receptionen', okCb: 'Tack, {n}! Vi ringer dig så snart som möjligt.', fee: 'Tillägg för samma dag', full: 'Fullbokat i dag', expired: 'Länken har gått ut. Ring oss på +45 53 25 67 70.', pick: 'Välj ditt hotell', other: 'Annat hotell / annan adress', tdHotel: 'Skriv ditt rumsnummer och mobilnummer och tryck «Ring nu» – du pratar direkt med oss.', tdAddr: 'Skriv din adress och ditt mobilnummer och tryck «Ring nu» – du pratar direkt med oss.', calling: 'Tack! Vi ringer upp …', okTh: 'Lämna dina kläder i receptionen nu – vår chaufför hämtar dem i dag och lämnar tillbaka dem samma kväll.', okTa: 'Vår chaufför hämtar dina kläder i dag. Vi ringer när vi är nära.', todayLock: 'I dag – enligt överenskommelse i telefon', name2: 'Namn (valfritt)' }
  };
  var L = X.lang && T[X.lang] ? X.lang : 'da', t = T[L];
  var LOC = { da: 'da-DK', en: 'en-GB', de: 'de-DE', sv: 'sv-SE' }[L];
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (_, k) { return o[k] }) }
  function fmt(n) { return L === 'da' || L === 'sv' ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + t.kr : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + t.kr }
  function esc(s) { return String(s).replace(/[<>&"]/g, '') }
  function $(id) { return document.getElementById(id) }
  function tot() { var s = 0, k = 0; for (var n in C) { s += C[n].q * C[n].p; k += C[n].q } return { t: s, k: k } }
  function label(n) { return (X.names && X.names[n]) || n }

  /* ---- dage (dansk tid): I dag (ring) + de 2 næste åbne dage ---- */
  var D = window.JDDays, now = D.now(), days = [], CFG = { cut: 21, tcut: 11, open: '2027-01-04' }, LINK = null, FEE = 0;
  var K0 = window.JUSTDRY || {}, SB = (K0.supabaseUrl || 'https://kcbhtmhgbdbjtfhyfogb.supabase.co').replace(/\/$/, ''), HDR = { apikey: K0.supabaseAnonKey, Authorization: 'Bearer ' + K0.supabaseAnonKey, 'Content-Type': 'application/json' };
  function closed(iso) { var d = new Date(iso + 'T12:00:00Z'); return d.getUTCDay() === 0 || D.holidays(+iso.slice(0, 4)).has(iso) }
  function dlabel(iso, short) {
    var d = new Date(iso + 'T12:00:00Z'), w = d.toLocaleDateString(LOC, { weekday: short ? 'short' : 'long', timeZone: 'UTC' }), dm = d.toLocaleDateString(LOC, { day: 'numeric', month: 'short', timeZone: 'UTC' });
    var tm = D.addDays(now.iso, 1) === iso;
    return { a: tm ? t.tom : w.charAt(0).toUpperCase() + w.slice(1), b: dm };
  }
  var DY = $('xpDays');
  function buildDays() {
    days = [];
    for (var i = 1; days.length < 2 && i < 30; i++) {
      var iso = D.addDays(now.iso, i);
      if (iso < CFG.open || closed(iso)) continue;
      if (i === 1 && now.hour >= CFG.cut) continue;
      days.push(iso);
    }
    var todayOk = now.iso >= CFG.open && !closed(now.iso) && now.hour < CFG.tcut;
    DY.innerHTML = '<p class="dq">' + t.day + '</p><div class="chips">' +
      (todayOk ? '<button type="button" class="tday" data-d="today"><b>' + t.today + '</b><small>📞 ' + TEL + '</small></button>' : '<button type="button" class="tfull" disabled><b>' + t.today + '</b><small>' + t.full + '</small></button>') +
      days.map(function (iso) { var l = dlabel(iso, true); return '<button type="button" data-d="' + iso + '"><b>' + esc(l.a) + '</b><small>' + esc(l.b) + '</small></button>' }).join('') +
      '</div><p class="dn">' + t.dayNote + '</p>';
    if (sel && days.indexOf(sel) < 0) sel = null;
    mode();
  }
  DY.addEventListener('click', function (e) { var b = e.target.closest('button[data-d]'); if (!b) return; sel = b.dataset.d; mode(); });
  function mode() {
    DY.querySelectorAll('button[data-d]').forEach(function (b) { b.classList.toggle('on', b.dataset.d === sel) });
    var td = sel === 'today' && !LINK, tb = $('xpToday');
    if (tb) { tb.hidden = !td; if (td) tb.innerHTML = '<b>' + t.todayH + '</b><p>' + (HOTEL ? t.tdHotel : t.tdAddr) + '</p>' }
    if (B) B.textContent = td ? t.call : t.send;
    document.querySelectorAll('.xpg, p.min, p.tip, #xpSum').forEach(function (el) { el.style.opacity = td ? .35 : '' });
    DY.classList.remove('bad'); if (E) E.textContent = '';
  }
  function getCfg() {
    try {
      fetch(SB + '/rest/v1/settings?select=key,value&key=in.(express_today_cutoff,express_evening_cutoff,express_open_from)', { headers: HDR }).then(function (r) { return r.json() }).then(function (a) {
        (a || []).forEach(function (r) { if (r.key === 'express_today_cutoff') CFG.tcut = +r.value || 11; if (r.key === 'express_evening_cutoff') CFG.cut = +r.value || 21; if (r.key === 'express_open_from') CFG.open = r.value || CFG.open });
        if (!LINK) buildDays();
      }).catch(function () { });
    } catch (e) { }
  }
  /* ---- kurv ---- */
  function draw() {
    var s = tot();
    document.querySelectorAll('.xp li[data-n]').forEach(function (li) { var c = C[li.dataset.n]; li.classList.toggle('on', !!c); li.querySelector('.qn').textContent = c ? c.q : 0 });
    body.classList.toggle('xpon', s.k > 0);
    $('xbT').textContent = s.k + t.stk + fmt(s.t + (s.k ? FEE : 0));
    var Y = $('xbS'); if (s.t < MIN) { Y.textContent = f(t.miss, { x: fmt(MIN - s.t) }); Y.className = 'lo' } else { Y.textContent = t.okbar; Y.className = '' }
    if (s.t >= MIN) window.__xpBad = false;
    var S = $('xpSum'), lines = []; for (var n in C) lines.push(C[n].q + '× ' + esc(label(n)));
    S.hidden = !s.k;
    if (FEE && s.k) lines.push('<span style="color:#E9CC88">+ ' + t.fee + ': ' + fmt(FEE) + '</span>');
    S.innerHTML = s.k ? lines.join('<br>') + '<br><b>' + t.sumTot + ' ' + fmt(s.t + FEE) + '</b>' + (s.t < MIN ? '<br><span style="color:' + (window.__xpBad ? '#F2A7A7' : '#E9CC88') + '">' + f(t.sumMiss, { x: fmt(MIN - s.t), m: fmt(MIN) }) + '</span>' : '') : '';
    if (E && s.t >= MIN && E.textContent && !sel) E.textContent = '';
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
  B.textContent = t.send;
  var HT = $('xpHt'), AL = $('xpAddrL'), PL = P ? P.closest('label') : null, FL = F ? F.closest('label') : null;
  if (HOTEL && FL) FL.firstElementChild ? (FL.firstElementChild.textContent = t.name2) : null;
  /* hotel uden QR-slug → vælg fra listen (adressen kender vi); «Andet» → adresse påkrævet */
  if (HOTEL && !X.fixedHotel && HT) {
    var sl = document.createElement('select'); sl.id = 'xpHs';
    sl.innerHTML = '<option value="">' + t.pick + '</option>' + (X.hotels || []).map(function (n) { return '<option>' + esc(n) + '</option>' }).join('') + '<option value="__other">' + t.other + '</option>';
    HT.replaceWith(sl); HT = sl; $('hHotL').hidden = false;
    sl.addEventListener('change', function () { sl.classList.remove('bad'); if (AL) AL.hidden = sl.value !== '__other'; if (R) R.closest('label').hidden = sl.value === '__other' });
  }
  function hotelName() { if (!HOTEL) return null; if (X.fixedHotel) return X.fixedHotel; return HT && HT.value && HT.value !== '__other' ? HT.value : null }
  /* I dag-link (?x=token) fra Farshid: dag låst til i dag, tillæg låst, mobil kendt */
  var XT = null; try { XT = new URLSearchParams(location.search).get('x') } catch (e) { }
  if (XT) {
    LINK = XT; sel = 'today'; if (PL) PL.hidden = true;
    DY.innerHTML = '<p class="dq">' + t.day + '</p><div class="chips"><button type="button" class="on" disabled><b>' + t.today + '</b><small>' + t.todayLock + '</small></button></div>';
    fetch(SB + '/rest/v1/rpc/express_link_get', { method: 'POST', headers: HDR, body: JSON.stringify({ p_token: XT }) }).then(function (r) { return r.json() }).then(function (j) {
      if (!j || !j.ok) { f0.innerHTML = '<div class="ok"><b>⚠</b>' + t.expired + '</div>'; return }
      FEE = +j.fee || 0;
      if (j.hotel) { X.fixedHotel = j.hotel; var hl = $('hHotL'); if (hl) hl.hidden = true; if ($('hName')) $('hName').textContent = '🏨 ' + j.hotel }
      if (j.room && R) { R.value = j.room; R.closest('label').hidden = true }
      if (j.address && A) { A.value = j.address; if (AL) AL.hidden = true }
      draw();
    }).catch(function () { });
  }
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
    var fn = F.value.trim(), ph = LINK ? 'link' : phOk(P.value), room = R ? R.value.trim() : '', addr = A ? A.value.trim() : '', hn = hotelName(), other = HOTEL && HT && HT.value === '__other';
    if (sel === 'today' && !LINK) {
      if (HOTEL && !hn && !other) return bad(HT, t.eHotel);
      if (hn && !room) return bad(R, t.eRoom);
      if ((!HOTEL || other) && addr.length < 5) return bad(A, t.eAddr);
      if (!ph) { H.textContent = t.ePhone; H.classList.add('red'); return bad(P, t.ePhone) }
      B.disabled = true;
      var src0 = ''; try { var u0 = new URL(location.href); src0 = u0.searchParams.get('jd_src') || (HOTEL ? 'hotel~' + (u0.searchParams.get('h') || 'direkte') : '') } catch (e) { }
      try { await fetch(SB + '/rest/v1/rpc/express_callback', { method: 'POST', headers: HDR, body: JSON.stringify({ p_phone: ph, p_hotel: hn, p_room: hn ? room : null, p_address: hn ? null : addr, p_lang: L, p_src: src0 || null }) }) } catch (e) { }
      B.disabled = false; E.style.color = '#E9CC88'; E.textContent = t.calling;
      location.href = 'tel:' + TELH; return;
    }
    if (s.t < MIN) { window.__xpBad = true; draw(); return bad(null, s.k ? f(t.eMin, { x: fmt(MIN - s.t), m: fmt(MIN) }) : f(t.eEmpty, { m: fmt(MIN) })) }
    if (HOTEL && !hn && !other) return bad(HT, t.eHotel);
    if (hn && !room) return bad(R, t.eRoom);
    if ((!HOTEL || other) && !hn && addr.length < 5) return bad(A, t.eAddr);
    if (!HOTEL && !fn && !LINK) return bad(F, t.eName);
    if (!ph) { H.textContent = t.ePhone; H.classList.add('red'); return bad(P, t.ePhone) }
    B.disabled = true; var bt = B.textContent; B.textContent = t.sending;
    var src = ''; try { var u = new URL(location.href); src = u.searchParams.get('jd_src') || u.searchParams.get('utm_source') || (HOTEL ? 'hotel~' + (u.searchParams.get('h') || 'direkte') : '') } catch (e) { }
    var items = []; for (var n in C) items.push({ n: n, q: C[n].q, p: C[n].p });
    var body0 = { p_first: fn, p_last: '', p_phone: LINK ? null : ph, p_src: src || null, p_kind: 'order', p_items: items, p_total: s.t + FEE,
      p_hotel: hn, p_room: hn ? room : null, p_address: hn ? null : addr, p_link: LINK, p_lang: L, p_for: LINK ? null : sel };
    try {
      var r = await fetch(SB + '/rest/v1/rpc/express_request', { method: 'POST', headers: HDR, body: JSON.stringify(body0) });
      if (!r.ok) throw new Error(await r.text());
      var nm = esc((fn || '').split(' ')[0]);
      body.classList.remove('xpon'); var xb = document.querySelector('.xbar'); if (xb) xb.remove();
      var dd = sel === 'today' ? t.today.toLowerCase() : (D.addDays(now.iso, 1) === sel ? t.tom.toLowerCase() : dlabel(sel).a + ' ' + dlabel(sel).b);
      f0.innerHTML = '<div class="ok"><b>' + (nm ? f(t.ok, { n: nm }) : f(t.ok, { n: '' }).replace(', !', '!')) + '</b>' + (sel === 'today' ? (hn ? t.okTh : t.okTa) : f(t.okP, { d: dd, h: hn ? t.okRec : '' })) + '</div>';
      f0.scrollIntoView({ block: 'center' });
    } catch (e) {
      B.disabled = false; B.textContent = bt; var m = String(e);
      E.textContent = /JD:link/.test(m) ? t.expired : /JD:room/.test(m) ? t.eRoom : /JD:address/.test(m) ? t.eAddr : /JD:limit/.test(m) ? t.eLimit : /JD:late|JD:date/.test(m) ? t.eLate : /JD:min/.test(m) ? f(t.eEmpty, { m: fmt(MIN) }) : t.eErr;
    }
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { body.classList.toggle('xpform', es[0].isIntersecting) }, { threshold: .25 }).observe(f0);
  if (!LINK) buildDays();
  getCfg();
  draw();
})();
