/* JustDry Ekspres – kurv, dagvalg og bestilling (ekspres.html + hotel.html).
   window.XP = {mode:'site'|'hotel', lang:'da'|'en'|'de'|'sv', hotel:'Navn' (kun hotel)} */
(function () {
  var X = window.XP || {}, HOTEL = X.mode === 'hotel', MIN = 500, C = {}, body = document.body, sel = null;
  var TEL = '53 25 67 70', TELH = '+4553256770';
  var T = {
    da: { kr: ' kr.', stk: ' stk. · ', miss: 'Mangler {x} til minimum', okbar: 'Ekspres inden for 24 timer', sumTot: 'I alt', sumMiss: 'Mangler {x} til minimum {m}',
      day: 'Hvornår skal vi hente?', today: 'I dag', tom: 'I morgen', dayNote: 'Bestil inden kl. 21 – vi henter næste morgen og leverer inden for 24 timer. Hentes tøjet lørdag, leverer vi mandag. Søndag lukket.', w24: 'inden for 24 timer', on: '{d}',
      todayH: 'Ekspres i dag?', todayP: 'Det aftaler vi personligt. Ring til os – eller skriv dit navn og nummer, så ringer vi dig op.', call: '📞 Ring nu', callMe: 'Ring mig op',
      hotel: 'Hotel', room: 'Værelsesnummer', addr: 'Adresse (vej, nr., postnr.)', name: 'Navn', phone: 'Mobilnummer', phPh: '8 cifre', phPhH: 'Fx 53 25 67 70 eller +46 …',
      send: 'Send bestilling', sending: 'Sender …',
      eName: 'Skriv venligst dit navn.', ePhone: 'Skriv venligst dit mobilnummer.', ePh8: 'Skriv 8 cifre', eRoom: 'Skriv venligst dit værelsesnummer.', eHotel: 'Vælg venligst dit hotel.', eAddr: 'Skriv venligst adressen, hvor vi skal hente.',
      eDay: 'Vælg venligst en dag.', eMin: 'Du mangler stadig {x} for at nå minimum på {m} Tilføj venligst lidt mere tøj.', eEmpty: 'Vælg venligst det tøj, der skal renses – minimum er {m}',
      eLate: 'Klokken er over 21 – vælg venligst en senere dag.', eFull: 'Ekspres er fuldt booket den dag – vælg venligst en anden dag.', eLimit: 'Vi har allerede modtaget din bestilling – vi kontakter dig snart.', eErr: 'Noget gik galt. Ring til os på ' + TEL + '.',
      ok: 'Tak, {n}!', okP: 'Vi henter dit tøj {d} om morgenen{h} og leverer det inden for 24 timer. Du hører fra os, hvis der er noget.', okRec: ' i receptionen', okCb: 'Tak, {n}! Vi ringer til dig hurtigst muligt.', fee: 'Samme dag-tillæg', full: 'Fuldt booket i dag', expired: 'Linket er udløbet. Ring til os på 53 25 67 70.', pick: 'Vælg dit hotel', other: 'Andet hotel / anden adresse', tdHotel: 'Skriv dit værelsesnummer og mobilnummer, og tryk «Ring nu» – så taler du direkte med os.', tdAddr: 'Skriv din adresse og dit mobilnummer, og tryk «Ring nu» – så taler du direkte med os.', calling: 'Tak! Vi ringer op nu …', okTh: 'Aflever venligst dit tøj i receptionen nu – vores chauffør henter det i dag og leverer det inden for 24 timer.', okTa: 'Vores chauffør henter dit tøj i dag. Vi ringer, når vi er tæt på.', todayLock: 'I dag – efter aftale i telefonen', name2: 'Navn (valgfrit)', ring: 'Ring i dag', fullT: 'Fuldt booket i dag', showAll: 'Vis alle ({n})', showLess: 'Vis færre', fillS: 'Udfyld navn, adresse og mobil – så kan du ringe', fillH: 'Udfyld værelsesnummer og mobil – så kan du ringe', eAddrFull: 'Skriv hele adressen: vej, husnummer og postnummer – fx Stjernegade 16, 3000 Helsingør.', eArea: 'Vi kører desværre ikke til {p} endnu.', country: 'Land', pickC: 'Vælg land', eCountry: 'Vælg venligst landet for dit mobilnummer.', ePhLen: 'Nummeret passer ikke til {c} – tjek det venligst.', addrPh: 'Begynd at skrive – vælg din adresse på listen' },
    en: { kr: ' DKK', stk: ' pcs · ', miss: '{x} to minimum', okbar: 'Express within 24 hours', sumTot: 'Total', sumMiss: '{x} left to reach the minimum of {m}',
      day: 'When should we collect?', today: 'Today', tom: 'Tomorrow', dayNote: 'Order before 9 pm – we collect the next morning and deliver within 24 hours. Collected on Saturday, delivered on Monday. Closed on Sundays.', w24: 'within 24 hours', on: 'on {d}',
      todayH: 'Express today?', todayP: 'We arrange this personally. Call us – or leave your name and number and we will call you back.', call: '📞 Call now', callMe: 'Call me back',
      hotel: 'Hotel', room: 'Room number', addr: 'Address', name: 'Name', phone: 'Mobile number', phPh: '8 digits', phPhH: 'e.g. +46 70 123 45 67',
      send: 'Send order', sending: 'Sending …',
      eName: 'Please enter your name.', ePhone: 'Please enter your mobile number.', ePh8: 'Enter 8 digits', eRoom: 'Please enter your room number.', eHotel: 'Please choose your hotel.', eAddr: 'Please enter the pickup address.',
      eDay: 'Please choose a day.', eMin: 'You still need {x} to reach the minimum of {m}. Please add a little more.', eEmpty: 'Please choose the garments to be cleaned – the minimum is {m}',
      eLate: 'It is past 9 pm – please choose a later day.', eFull: 'Express is fully booked that day – please choose another day.', eLimit: 'We have already received your order – we will contact you soon.', eErr: 'Something went wrong. Please call us on +45 ' + TEL + '.',
      ok: 'Thank you, {n}!', okP: 'We collect your garments {d} in the morning{h} and return them within 24 hours. We will contact you if needed.', okRec: ' from the reception', okCb: 'Thank you, {n}! We will call you as soon as possible.', fee: 'Same-day surcharge', full: 'Fully booked today', expired: 'This link has expired. Please call us on +45 53 25 67 70.', pick: 'Choose your hotel', other: 'Other hotel / other address', tdHotel: 'Enter your room number and mobile number and tap «Call now» – you will speak directly with us.', tdAddr: 'Enter your address and mobile number and tap «Call now» – you will speak directly with us.', calling: 'Thank you! Calling now …', okTh: 'Please hand in your clothes at the reception now – our driver collects them today and returns them within 24 hours.', okTa: 'Our driver collects your clothes today. We call you when we are close.', todayLock: 'Today – as agreed on the phone', name2: 'Name (optional)', ring: 'Call today', fullT: 'Fully booked today', showAll: 'Show all ({n})', showLess: 'Show fewer', fillS: 'Fill in name, address and mobile – then you can call', fillH: 'Fill in room number and mobile – then you can call', eAddrFull: 'Please enter the full address: street, number and postcode.', eArea: 'Sorry, we do not deliver to {p} yet.', country: 'Country', pickC: 'Choose country', eCountry: 'Please choose the country of your mobile number.', ePhLen: 'The number does not match {c} – please check it.', addrPh: 'Start typing – pick your address from the list' },
    de: { kr: ' DKK', stk: ' Stk. · ', miss: 'Noch {x} bis zum Minimum', okbar: 'Express innerhalb von 24 Stunden', sumTot: 'Gesamt', sumMiss: 'Noch {x} bis zum Mindestbetrag von {m}',
      day: 'Wann sollen wir abholen?', today: 'Heute', tom: 'Morgen', dayNote: 'Bestellen Sie bis 21 Uhr – wir holen am nächsten Morgen ab und liefern innerhalb von 24 Stunden. Samstags abgeholt, montags geliefert. Sonntags geschlossen.', w24: 'innerhalb von 24 Stunden', on: 'am {d}',
      todayH: 'Express heute?', todayP: 'Das vereinbaren wir persönlich. Rufen Sie uns an – oder hinterlassen Sie Name und Nummer, wir rufen zurück.', call: '📞 Jetzt anrufen', callMe: 'Rückruf bitte',
      hotel: 'Hotel', room: 'Zimmernummer', addr: 'Adresse', name: 'Name', phone: 'Handynummer', phPh: '8 Ziffern', phPhH: 'z. B. +49 151 …',
      send: 'Bestellung senden', sending: 'Wird gesendet …',
      eName: 'Bitte geben Sie Ihren Namen ein.', ePhone: 'Bitte geben Sie Ihre Handynummer ein.', ePh8: '8 Ziffern eingeben', eRoom: 'Bitte geben Sie Ihre Zimmernummer ein.', eHotel: 'Bitte wählen Sie Ihr Hotel.', eAddr: 'Bitte geben Sie die Abholadresse ein.',
      eDay: 'Bitte wählen Sie einen Tag.', eMin: 'Es fehlen noch {x} bis zum Mindestbetrag von {m}. Bitte fügen Sie etwas hinzu.', eEmpty: 'Bitte wählen Sie die Kleidungsstücke – Mindestbetrag {m}',
      eLate: 'Es ist nach 21 Uhr – bitte wählen Sie einen späteren Tag.', eFull: 'Express ist an diesem Tag ausgebucht – bitte wählen Sie einen anderen Tag.', eLimit: 'Wir haben Ihre Bestellung bereits erhalten – wir melden uns bald.', eErr: 'Etwas ist schiefgelaufen. Bitte rufen Sie +45 ' + TEL + ' an.',
      ok: 'Vielen Dank, {n}!', okP: 'Wir holen Ihre Kleidung {d} morgens{h} ab und bringen sie innerhalb von 24 Stunden zurück.', okRec: ' an der Rezeption', okCb: 'Vielen Dank, {n}! Wir rufen Sie so schnell wie möglich an.', fee: 'Zuschlag für heute', full: 'Heute ausgebucht', expired: 'Dieser Link ist abgelaufen. Bitte rufen Sie +45 53 25 67 70 an.', pick: 'Wählen Sie Ihr Hotel', other: 'Anderes Hotel / andere Adresse', tdHotel: 'Zimmernummer und Handynummer eingeben und «Jetzt anrufen» tippen – Sie sprechen direkt mit uns.', tdAddr: 'Adresse und Handynummer eingeben und «Jetzt anrufen» tippen – Sie sprechen direkt mit uns.', calling: 'Danke! Wir verbinden …', okTh: 'Bitte geben Sie Ihre Kleidung jetzt an der Rezeption ab – unser Fahrer holt sie heute ab und bringt sie innerhalb von 24 Stunden zurück.', okTa: 'Unser Fahrer holt Ihre Kleidung heute ab. Wir rufen an, wenn wir in der Nähe sind.', todayLock: 'Heute – wie telefonisch vereinbart', name2: 'Name (optional)', ring: 'Heute anrufen', fullT: 'Heute ausgebucht', showAll: 'Alle anzeigen ({n})', showLess: 'Weniger anzeigen', fillS: 'Name, Adresse und Handynummer ausfüllen – dann können Sie anrufen', fillH: 'Zimmernummer und Handynummer ausfüllen – dann können Sie anrufen', eAddrFull: 'Bitte die vollständige Adresse eingeben: Straße, Hausnummer und PLZ.', eArea: 'Leider fahren wir noch nicht nach {p}.', country: 'Land', pickC: 'Land wählen', eCountry: 'Bitte wählen Sie das Land Ihrer Handynummer.', ePhLen: 'Die Nummer passt nicht zu {c} – bitte prüfen.', addrPh: 'Tippen Sie los – wählen Sie Ihre Adresse aus der Liste' },
    sv: { kr: ' kr', stk: ' st · ', miss: '{x} kvar till minimum', okbar: 'Express inom 24 timmar', sumTot: 'Totalt', sumMiss: '{x} kvar till minimum {m}',
      day: 'När ska vi hämta?', today: 'I dag', tom: 'I morgon', dayNote: 'Beställ före kl. 21 – vi hämtar nästa morgon och levererar inom 24 timmar. Hämtas kläderna på lördag levererar vi på måndag. Stängt på söndagar.', w24: 'inom 24 timmar', on: '{d}',
      todayH: 'Express i dag?', todayP: 'Det ordnar vi personligen. Ring oss – eller lämna namn och nummer så ringer vi upp.', call: '📞 Ring nu', callMe: 'Ring upp mig',
      hotel: 'Hotell', room: 'Rumsnummer', addr: 'Adress', name: 'Namn', phone: 'Mobilnummer', phPh: '8 siffror', phPhH: 't.ex. +46 70 123 45 67',
      send: 'Skicka beställning', sending: 'Skickar …',
      eName: 'Skriv ditt namn.', ePhone: 'Skriv ditt mobilnummer.', ePh8: 'Skriv 8 siffror', eRoom: 'Skriv ditt rumsnummer.', eHotel: 'Välj ditt hotell.', eAddr: 'Skriv adressen där vi ska hämta.',
      eDay: 'Välj en dag.', eMin: 'Det saknas {x} till minimum {m}. Lägg till lite mer.', eEmpty: 'Välj plaggen som ska tvättas – minimum är {m}',
      eLate: 'Klockan är över 21 – välj en senare dag.', eFull: 'Express är fullbokat den dagen – välj en annan dag.', eLimit: 'Vi har redan tagit emot din beställning – vi hör av oss snart.', eErr: 'Något gick fel. Ring oss på +45 ' + TEL + '.',
      ok: 'Tack, {n}!', okP: 'Vi hämtar dina kläder {d} på morgonen{h} och lämnar tillbaka dem inom 24 timmar.', okRec: ' i receptionen', okCb: 'Tack, {n}! Vi ringer dig så snart som möjligt.', fee: 'Tillägg för samma dag', full: 'Fullbokat i dag', expired: 'Länken har gått ut. Ring oss på +45 53 25 67 70.', pick: 'Välj ditt hotell', other: 'Annat hotell / annan adress', tdHotel: 'Skriv ditt rumsnummer och mobilnummer och tryck «Ring nu» – du pratar direkt med oss.', tdAddr: 'Skriv din adress och ditt mobilnummer och tryck «Ring nu» – du pratar direkt med oss.', calling: 'Tack! Vi ringer upp …', okTh: 'Lämna dina kläder i receptionen nu – vår chaufför hämtar dem i dag och lämnar tillbaka dem inom 24 timmar.', okTa: 'Vår chaufför hämtar dina kläder i dag. Vi ringer när vi är nära.', todayLock: 'I dag – enligt överenskommelse i telefon', name2: 'Namn (valfritt)', ring: 'Ring i dag', fullT: 'Fullbokat i dag', showAll: 'Visa alla ({n})', showLess: 'Visa färre', fillS: 'Fyll i namn, adress och mobil – sedan kan du ringa', fillH: 'Fyll i rumsnummer och mobil – sedan kan du ringa', eAddrFull: 'Skriv hela adressen: gata, nummer och postnummer.', eArea: 'Tyvärr kör vi inte till {p} än.', country: 'Land', pickC: 'Välj land', eCountry: 'Välj landet för ditt mobilnummer.', ePhLen: 'Numret passar inte {c} – kontrollera det.', addrPh: 'Börja skriva – välj din adress i listan' }
  };
  var L = X.lang && T[X.lang] ? X.lang : 'da', t = T[L];
  /* v12.98: betal ved bestilling (Stripe) – ordren oprettes først, når betalingen er gennemført */
  var PXT = {
    da: { pay: 'Gå til betaling', going: 'Åbner betaling …', note: '🔒 Sikker betaling – MobilePay, kort, Apple Pay eller Google Pay. Vi henter først, når du har betalt.', wait: 'Vi bekræfter din betaling …', paid: 'Betaling modtaget ✓', cancel: 'Betalingen blev afbrudt – der er ikke trukket noget. Din kurv er gemt.', fail: 'Bestillingen kunne ikke gennemføres. Pengene er sendt tilbage til dig (5–10 bankdage). Ring til os på 53 25 67 70.', slow: 'Tak! Bekræftelsen tager lidt længere end normalt – du får en SMS, så snart bestillingen er oprettet.' },
    en: { pay: 'Go to payment', going: 'Opening payment …', note: '🔒 Secure payment – MobilePay, card, Apple Pay or Google Pay. We only collect once you have paid.', wait: 'We are confirming your payment …', paid: 'Payment received ✓', cancel: 'The payment was cancelled – nothing has been charged. Your basket is saved.', fail: 'The order could not be completed. Your money has been refunded (5–10 banking days). Call us on +45 53 25 67 70.', slow: 'Thank you! The confirmation is taking a little longer than usual – you will get a text as soon as your order is created.' },
    de: { pay: 'Zur Zahlung', going: 'Zahlung wird geöffnet …', note: '🔒 Sichere Zahlung – MobilePay, Karte, Apple Pay oder Google Pay. Wir holen erst ab, wenn Sie bezahlt haben.', wait: 'Wir bestätigen Ihre Zahlung …', paid: 'Zahlung erhalten ✓', cancel: 'Die Zahlung wurde abgebrochen – es wurde nichts abgebucht. Ihr Warenkorb ist gespeichert.', fail: 'Die Bestellung konnte nicht abgeschlossen werden. Das Geld wurde Ihnen zurückerstattet (5–10 Bankarbeitstage). Rufen Sie +45 53 25 67 70 an.', slow: 'Danke! Die Bestätigung dauert etwas länger als üblich – Sie erhalten eine SMS, sobald Ihre Bestellung angelegt ist.' },
    sv: { pay: 'Gå till betalning', going: 'Öppnar betalning …', note: '🔒 Säker betalning – MobilePay, kort, Apple Pay eller Google Pay. Vi hämtar först när du har betalat.', wait: 'Vi bekräftar din betalning …', paid: 'Betalning mottagen ✓', cancel: 'Betalningen avbröts – inget har dragits. Din varukorg är sparad.', fail: 'Beställningen kunde inte genomföras. Pengarna har betalats tillbaka (5–10 bankdagar). Ring oss på +45 53 25 67 70.', slow: 'Tack! Bekräftelsen tar lite längre tid än vanligt – du får ett sms så snart beställningen är skapad.' }
  }, px = PXT[L], PPX = !!(window.JUSTDRY && window.JUSTDRY.paymentsEnabled);
  if (PPX) t.send = px.pay;
  var LOC = { da: 'da-DK', en: 'en-GB', de: 'de-DE', sv: 'sv-SE' }[L];
  /* Hvor kom kunden fra? Hotellets QR-kort (h=) går forud; ellers sidens kildesporing, der har ryddet jd_src fra adressen (window.JD_ATTR) */
  function kilde() {
    try {
      var u = new URL(location.href).searchParams, h = HOTEL && u.get('h'), A = window.JD_ATTR;
      if (h) return 'hotel~' + h;
      if (A && A.source) return [A.source, A.medium, A.campaign].join('~').replace(/~+$/, '');
      return u.get('jd_src') || u.get('utm_source') || (HOTEL ? 'hotel~direkte' : '');
    } catch (e) { return '' }
  }
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (_, k) { return o[k] }) }
  function fmt(n) { return L === 'da' || L === 'sv' ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + t.kr : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + t.kr }
  function esc(s) { return String(s).replace(/[<>&"]/g, '') }
  function $(id) { return document.getElementById(id) }
  function qBack() { if (HOTEL) return location.search.slice(1); var q = new URLSearchParams(location.search); q.delete('lang'); return q.toString() }
  function tot() { var s = 0, k = 0; for (var n in C) { s += C[n].q * C[n].p; k += C[n].q } return { t: s, k: k } }
  function label(n) { return (X.names && X.names[n]) || n }

  /* ---- v12.79: stil til de nye dele (fælles for ekspres.html og hotel.html) ---- */
  var css = document.createElement('style');
  css.textContent = '.xp .xpRing{display:inline-flex;align-items:center;gap:10px;margin:6px 0 14px;min-height:50px;padding:0 22px;border:0;border-radius:999px;background:#1FA35B;color:#fff;font:600 17px Inter,sans-serif;cursor:pointer;box-shadow:0 4px 18px rgba(31,163,91,.35)}' +
    '.xp .xpRing i{font-style:normal;display:inline-block;font-size:20px}.xp .xpRing.live i{animation:xpRingI 3s infinite}' +
    '.xp .xpRing.off{background:#3A4A5C;color:#C9D4DF;box-shadow:none;cursor:default}' +
    '@keyframes xpRingI{0%,78%,100%{transform:rotate(0)}80%{transform:rotate(-18deg)}83%{transform:rotate(16deg)}86%{transform:rotate(-14deg)}89%{transform:rotate(12deg)}92%{transform:rotate(-6deg)}95%{transform:rotate(0)}}' +
    '.xp form button.call{background:#1FA35B!important;color:#fff!important}.xp form button.call.dim{opacity:.45}.xp form button.call.go{animation:xpRingB 3s infinite}' +
    '@keyframes xpRingB{0%,80%,100%{transform:translateX(0)}83%{transform:translateX(-4px)}86%{transform:translateX(4px)}89%{transform:translateX(-3px)}92%{transform:translateX(2px)}}' +
    '.xp .xpHint{font-size:14px;color:#E9CC88;margin:8px 0 0;text-align:center}' +
    '.xp .xpMore{display:block;width:100%;min-height:48px;margin:4px 0 18px;border:1px solid #C9A45A;border-radius:14px;background:transparent;color:#E9CC88;font:600 16px Inter,sans-serif;cursor:pointer}' +
    '.xp .xpAdrW{position:relative}.xp .xpAdrBox{position:absolute;left:0;right:0;top:100%;z-index:30;background:#0B2540;border:1px solid #C9A45A;border-radius:12px;margin-top:4px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.4)}' +
    '.xp .xpAdrBox button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid rgba(255,255,255,.08);color:#fff;font:15px Inter,sans-serif;padding:10px 14px;cursor:pointer}.xp .xpAdrBox button small{display:block;color:#9FB0C2;font-size:13px}' +
    '.xp .xpAdrMsg{display:block;font-size:13px;color:#F2A7A7;margin-top:6px;min-height:0}' +
    '.xp .xpPhRow{display:flex;gap:8px;margin-top:6px}.xp .xpPhRow select{flex:0 0 112px;width:112px;margin:0}.xp .xpPhRow input{flex:1;margin:0}' +
    '@media (prefers-reduced-motion:reduce){.xp .xpRing.live i,.xp form button.call.go{animation:none}}';
  document.head.appendChild(css);

  /* ---- dage (dansk tid): I dag (ring) + de 2 næste åbne dage ---- */
  var D = window.JDDays, now = D.now(), days = [], CFG = { cut: 21, tcut: 11, open: '2027-01-04' }, LINK = null, FEE = 0;
  var K0 = window.JUSTDRY || {}, SB = (K0.supabaseUrl || 'https://kcbhtmhgbdbjtfhyfogb.supabase.co').replace(/\/$/, ''), HDR = { apikey: K0.supabaseAnonKey, Authorization: 'Bearer ' + K0.supabaseAnonKey, 'Content-Type': 'application/json' };
  function closed(iso) { var d = new Date(iso + 'T12:00:00Z'); return d.getUTCDay() === 0 || D.holidays(+iso.slice(0, 4)).has(iso) }
  function dlabel(iso, short) {
    var d = new Date(iso + 'T12:00:00Z'), w = d.toLocaleDateString(LOC, { weekday: short ? 'short' : 'long', timeZone: 'UTC' }), dm = d.toLocaleDateString(LOC, { day: 'numeric', month: 'short', timeZone: 'UTC' });
    var tm = D.addDays(now.iso, 1) === iso;
    return { a: tm ? t.tom : w.charAt(0).toUpperCase() + w.slice(1), b: dm };
  }
  /* er næste dag lukket (søndag/helligdag), leveres der næste åbne dag – så står dagen i stedet for «24 timer» */
  function okTxt(iso, dd, h) {
    var s = f(t.okP, { d: dd, h: h }); if (!iso) return s;
    var n = D.addDays(iso, 1), i = 0; while (closed(n) && i++ < 14) n = D.addDays(n, 1);
    if (n === D.addDays(iso, 1)) return s;
    var x = new Date(n + 'T12:00:00Z').toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
    return s.replace(t.w24, f(t.on, { d: x }));
  }
  var DY = $('xpDays'), TODAY_OK = false, RING = null;
  /* v12.79: grøn «Ring i dag»-knap lige under introteksten («Skal det være i dag, så ring til os») */
  (function () {
    var lead = document.querySelector('.xp .lead'); if (!lead) return;
    RING = document.createElement('button'); RING.type = 'button'; RING.className = 'xpRing';
    lead.parentNode.insertBefore(RING, lead.nextSibling);
    RING.addEventListener('click', function () {
      if (!TODAY_OK || LINK) return;
      sel = 'today'; mode();
      f0.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { var first = firstEmpty(); if (first) try { first.focus({ preventScroll: true }) } catch (e) { } }, 450);
    });
  })();
  function ringDraw() {
    if (!RING) return;
    RING.hidden = true; return; /* v12.95: ekspres «i dag» lukket – ingen ring-knap */
    RING.classList.toggle('live', TODAY_OK); RING.classList.toggle('off', !TODAY_OK); RING.disabled = !TODAY_OK;
    RING.innerHTML = '<i>' + (TODAY_OK ? '📞' : '☎') + '</i>' + (TODAY_OK ? t.ring : t.fullT);
  }
  /* 26.12: dagene kommer fra databasen (express_days: søndag, helligdage, kontorets lukkedage, kl. 21); reglerne i browseren er kun reserve uden net */
  var SRV = null;
  function refreshDays() {
    if (LINK) return;
    now = D.now(); buildDays();
    fetch(SB + '/rest/v1/rpc/express_days', { method: 'POST', headers: HDR, body: '{}' }).then(function (r) { return r.ok ? r.json() : null }).then(function (a) { if (Array.isArray(a) && a.length) { SRV = a; now = D.now(); buildDays() } }).catch(function () { });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshDays() });
  addEventListener('pageshow', function (e) { if (e.persisted) refreshDays() });
  setInterval(function () { var n = D.now(); if (n.iso !== now.iso || n.hour !== now.hour) refreshDays() }, 30000);
  function buildDays() {
    if (!$('xpForm') || !B || !B.isConnected) return; /* tak-kortet vises */
    var et = E ? E.textContent : '';
    days = (SRV || []).filter(function (d) { return d > now.iso && !(D.addDays(now.iso, 1) === d && now.hour >= CFG.cut) });
    if (days.length < 2) days = [];
    for (var i = 1; days.length < 2 && i < 30; i++) {
      var iso = D.addDays(now.iso, i);
      if (iso < CFG.open || closed(iso)) continue;
      if (i === 1 && now.hour >= CFG.cut) continue;
      days.push(iso);
    }
    var todayOk = false; TODAY_OK = false; ringDraw(); /* v12.95: ekspres samme dag lukket (én bil, én mand) */
    DY.innerHTML = '<p class="dq">' + t.day + '</p><div class="chips">' +

      days.map(function (iso) { var l = dlabel(iso, true); return '<button type="button" data-d="' + iso + '"><b>' + esc(l.a) + '</b><small>' + esc(l.b) + '</small></button>' }).join('') +
      '</div><p class="dn">' + t.dayNote + '</p>';
    if (sel && days.indexOf(sel) < 0) sel = null;
    mode(); if (E) E.textContent = et;
  }
  DY.addEventListener('click', function (e) { var b = e.target.closest('button[data-d]'); if (!b) return; sel = b.dataset.d; mode(); });
  function mode() {
    DY.querySelectorAll('button[data-d]').forEach(function (b) { b.classList.toggle('on', b.dataset.d === sel) });
    var td = sel === 'today' && !LINK, tb = $('xpToday');
    if (tb) { tb.hidden = !td; if (td) tb.innerHTML = '<b>' + t.todayH + '</b><p>' + (HOTEL ? t.tdHotel : t.tdAddr) + '</p>' }
    if (B) { B.textContent = td ? t.call : t.send; B.classList.toggle('call', td) }
    callState();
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
  $('xbA').addEventListener('click', function (e) { e.preventDefault(); var sm = $('xpSum'), t = (sm && !sm.hidden && sm.offsetParent) ? sm : $('xpForm'), h = document.querySelector('header'), man = false; function y() { return t.getBoundingClientRect().top + window.scrollY - ((h ? h.getBoundingClientRect().height : 70) + 10) } function stop() { man = true } ['touchstart', 'wheel'].forEach(function (k) { addEventListener(k, stop, { once: true, passive: true }) }); window.scrollTo({ top: y(), behavior: 'smooth' }); [500, 1000, 1600].forEach(function (ms) { setTimeout(function () { if (!man && Math.abs(t.getBoundingClientRect().top - ((h ? h.getBoundingClientRect().height : 70) + 10)) > 6) window.scrollTo({ top: y(), behavior: ms < 1600 ? 'smooth' : 'auto' }) }, ms) }) }); /* v13.12: kurv-boksen lige under toppen – hele kortet til «Gå til betaling» i syne */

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
  /* ---- v12.79: hotel – landekode (kun Europa, påkrævet) ---- */
  var CC = [['DK', '45', 8, 8], ['SE', '46', 7, 9], ['NO', '47', 8, 8], ['DE', '49', 6, 11],
    ['AT', '43', 7, 13], ['BE', '32', 8, 9], ['BG', '359', 8, 9], ['CH', '41', 9, 9], ['CY', '357', 8, 8], ['CZ', '420', 9, 9], ['EE', '372', 7, 8], ['ES', '34', 9, 9],
    ['FI', '358', 6, 10], ['FO', '298', 6, 6], ['FR', '33', 9, 9], ['GB', '44', 10, 10], ['GL', '299', 6, 6], ['GR', '30', 10, 10], ['HR', '385', 8, 9], ['HU', '36', 8, 9],
    ['IE', '353', 7, 9], ['IS', '354', 7, 7], ['IT', '39', 6, 11], ['LT', '370', 8, 8], ['LU', '352', 6, 11], ['LV', '371', 8, 8], ['MT', '356', 8, 8], ['NL', '31', 9, 9],
    ['PL', '48', 9, 9], ['PT', '351', 9, 9], ['RO', '40', 9, 9], ['SI', '386', 8, 8], ['SK', '421', 9, 9], ['UA', '380', 9, 9]];
  function flag(c) { return String.fromCodePoint(127397 + c.charCodeAt(0), 127397 + c.charCodeAt(1)) }
  var CS = null;
  if (HOTEL && P && !XT) {
    CS = document.createElement('select'); CS.id = 'xpCc'; CS.setAttribute('aria-label', t.country);
    CS.innerHTML = '<option value="">' + t.pickC + '</option>' + CC.map(function (c, i) { return (i === 4 ? '<option disabled>──────</option>' : '') + '<option value="' + c[0] + '">' + flag(c[0]) + ' +' + c[1] + '</option>' }).join('');
    var pre = { da: 'DK', sv: 'SE', de: 'DE' }[L]; if (pre) CS.value = pre;
    var row = document.createElement('div'); row.className = 'xpPhRow'; P.parentNode.insertBefore(row, P); row.appendChild(CS); row.appendChild(P);
    P.setAttribute('inputmode', 'numeric'); P.setAttribute('autocomplete', 'tel-national'); P.placeholder = '';
    CS.addEventListener('change', function () { CS.classList.remove('bad'); H.textContent = ''; P.dispatchEvent(new Event('input')) });
  }
  function ccOf(code) { return CC.filter(function (c) { return c[0] === code })[0] }
  function phOk(raw) {
    if (HOTEL && CS) {
      var c = ccOf(CS.value); if (!c) return null;
      var d = String(raw || '').replace(/\D/g, '');
      if (d.indexOf('00' + c[1]) === 0) d = d.slice(2 + c[1].length); else if (String(raw).trim().charAt(0) === '+' && d.indexOf(c[1]) === 0) d = d.slice(c[1].length);
      d = d.replace(/^0+/, '');
      if (d.length < c[2] || d.length > c[3]) return null;
      if (c[0] === 'DK') return /^[2-9]\d{7}$/.test(d) ? d : null;
      return '+' + c[1] + d;
    }
    var d = String(raw || '').replace(/[^\d+]/g, '');
    if (/^\+45/.test(d)) d = d.slice(3); else if (/^0045/.test(d)) d = d.slice(4);
    if (/^[2-9]\d{7}$/.test(d)) return d;
    if (HOTEL && /^(\+|00)\d{7,15}$/.test(d)) return '+' + d.replace(/^(\+|00)/, '');
    return null;
  }
  P.addEventListener('input', function () {
    if (!HOTEL) { var v = this.value.replace(/\D/g, ''); if (v.length > 8 && v.indexOf('45') === 0) v = v.slice(2); this.value = v.slice(0, 8); H.textContent = v && v.length < 8 ? t.ePh8 : '' }
    else if (CS) { this.value = this.value.replace(/[^\d+ ]/g, '').slice(0, 20); var c = ccOf(CS.value), d = this.value.replace(/\D/g, '').replace(/^0+/, ''); H.classList.remove('red');
      H.textContent = !c ? (this.value ? t.eCountry : '') : (d.length && !phOk(this.value) && d.length >= c[2] ? f(t.ePhLen, { c: flag(c[0]) + ' +' + c[1] }) : '') }
    if (phOk(this.value)) { P.classList.remove('bad'); H.classList.remove('red'); if (CS) CS.classList.remove('bad') }
    callState();
  });

  /* ---- v12.79: adresseforslag (samme adresse-tjeneste som bestil.html) + tjek af område ---- */
  var AREA = null, GEO = null, AMSG = null, ABOX = null, aT = 0, aSeq = 0;
  try { fetch(SB + '/rest/v1/locations?select=postcode,town&active=eq.true', { headers: HDR }).then(function (r) { return r.json() }).then(function (a) { if (Array.isArray(a) && a.length) AREA = a; callState() }).catch(function () { }) } catch (e) { }
  var ADR_RE = /^\p{L}[\p{L}.'\- ]*\s\d{1,4}(?!\d)\s?\p{L}?\b.*\b(\d{4})\b/u;
  function adrCheck() {
    if (!A) return { ok: true };
    var v = A.value.trim(), m = ADR_RE.exec(v);
    if (!m) return { ok: false, msg: v.length > 4 ? t.eAddrFull : '' };
    if (AREA && !AREA.some(function (x) { return x.postcode === m[1] })) return { ok: false, msg: f(t.eArea, { p: m[1] }), area: true };
    return { ok: true };
  }
  if (A) {
    var wrap = document.createElement('div'); wrap.className = 'xpAdrW'; A.parentNode.insertBefore(wrap, A); wrap.appendChild(A);
    ABOX = document.createElement('div'); ABOX.className = 'xpAdrBox'; ABOX.hidden = true; ABOX.setAttribute('role', 'listbox'); wrap.appendChild(ABOX);
    AMSG = document.createElement('small'); AMSG.className = 'xpAdrMsg'; wrap.parentNode.insertBefore(AMSG, wrap.nextSibling);
    A.placeholder = t.addrPh; A.setAttribute('autocomplete', 'off');
    var aShut = function () { ABOX.hidden = true };
    var aPick = function (x) {
      var town = String(x.text || '').replace(/^.*\b\d{4}\s+/, '');
      A.value = (x.street || x.text) + (x.postcode ? ', ' + x.postcode + (town ? ' ' + town : '') : '');
      GEO = x.lat && x.lng ? { lat: x.lat, lng: x.lng } : null; aShut(); aMsg(); A.classList.remove('bad'); callState();
    };
    A.addEventListener('input', function () {
      GEO = null; clearTimeout(aT); AMSG.textContent = ''; callState();
      var v = A.value.trim(); if (v.length < 3) { aShut(); return }
      var my = ++aSeq;
      aT = setTimeout(function () {
        fetch(SB + '/functions/v1/' + (K0.addressFn || 'address-suggest') + '?q=' + encodeURIComponent(v.slice(0, 80)), { headers: { apikey: K0.supabaseAnonKey } })
          .then(function (r) { return r.ok ? r.json() : null }).then(function (j) {
            if (my !== aSeq || !j || !j.suggestions) return;
            var l = j.suggestions.slice(0, 6); if (!l.length) { aShut(); return }
            ABOX.innerHTML = ''; l.forEach(function (x) {
              var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'option');
              var st = document.createElement('b'); st.textContent = x.street || x.text; b.appendChild(st);
              if (x.postcode) { var sm = document.createElement('small'); sm.textContent = x.postcode + ' ' + String(x.text || '').replace(/^.*\b\d{4}\s+/, ''); b.appendChild(sm) }
              b.addEventListener('pointerdown', function (e) { e.preventDefault(); aPick(x) }); b.addEventListener('click', function () { aPick(x) });
              ABOX.appendChild(b);
            }); ABOX.hidden = false;
          }).catch(function () { });
      }, 250);
    });
    A.addEventListener('blur', function () { setTimeout(function () { aShut(); aMsg() }, 180) });
  }
  function aMsg() { if (!AMSG) return; var c = adrCheck(); AMSG.textContent = c.ok ? '' : (c.msg || '') }

  [F, R, A].forEach(function (el) { el && el.addEventListener('input', function () { if (el.value.trim()) el.classList.remove('bad'); callState() }) });
  if (HT) HT.addEventListener('change', callState);
  /* ---- v12.79: i dag-formularen – hvilke felter mangler? ---- */
  function needList() {
    var l = [], hn = hotelName(), other = HOTEL && HT && HT.value === '__other';
    if (HOTEL && !X.fixedHotel && HT && !HT.value) l.push(HT);
    if (hn || (HOTEL && !other)) { if (R && !R.value.trim()) l.push(R) }
    else { if (F && !F.value.trim()) l.push(F); if (A && !adrCheck().ok) l.push(A) }
    if (!phOk(P.value)) l.push(HOTEL && CS && !CS.value ? CS : P);
    return l;
  }
  function firstEmpty() { return needList()[0] || null }
  var HINT = null;
  function callState() {
    var td = sel === 'today' && !LINK;
    if (!HINT) { HINT = document.createElement('p'); HINT.className = 'xpHint'; B.parentNode.insertBefore(HINT, B.nextSibling) }
    if (!td) { B.classList.remove('dim', 'go'); HINT.textContent = ''; return }
    var ok = !needList().length;
    B.classList.toggle('dim', !ok); B.classList.toggle('go', ok);
    HINT.textContent = ok ? '' : (HOTEL && hotelName() ? t.fillH : t.fillS);
  }
  /* 24.12: accept af handelsbetingelserne (som på bestil.html) – kunden betaler online, så hun skal selv sige ja til betingelser og start med det samme */
  var ACC = { da: ['Jeg accepterer {a}, og at I går i gang med det samme.', 'handelsbetingelserne', '/handelsbetingelser.html', 'Sæt flueben ved handelsbetingelserne.'],
    en: ['I accept the {a} and ask you to start right away.', 'terms', '/en/terms.html', 'Please tick to accept the terms.'],
    de: ['Ich akzeptiere die {a} und bitte Sie, sofort zu beginnen.', 'AGB', '/de/agb.html', 'Bitte bestätigen Sie die AGB.'],
    sv: ['Jag godkänner {a} och ber er börja direkt.', 'villkoren', '/sv/villkor.html', 'Kryssa i rutan för villkoren.'] }[L], AC = null;
  (function () {
    var l = document.createElement('label'); l.style.cssText = 'display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.45;margin:4px 0 10px;cursor:pointer';
    l.innerHTML = '<input type="checkbox" id="xpAcc" style="width:24px;height:24px;min-height:0;margin:0;padding:0;flex:none;accent-color:#C9A45A"><span>' + ACC[0].replace('{a}', '<a href="' + ACC[2] + '" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">' + ACC[1] + '</a>') + '</span>';
    B.parentNode.insertBefore(l, B); AC = l.firstChild; AC.addEventListener('change', function () { if (AC.checked) { AC.classList.remove('bad'); if (E.textContent === ACC[3]) E.textContent = '' } });
  })();
  function shake() { B.classList.remove('shk'); void B.offsetWidth; B.classList.add('shk') }
  function bad(el, msg) { if (el) el.classList.add('bad'); E.textContent = msg; shake(); return false }

  f0.addEventListener('submit', async function (ev) {
    ev.preventDefault(); E.textContent = ''; var s = tot();
    if (!sel) { DY.classList.add('bad'); DY.scrollIntoView({ block: 'center' }); return bad(null, t.eDay) }
    var fn = F.value.trim(), ph = LINK ? 'link' : phOk(P.value), room = R ? R.value.trim() : '', addr = A ? A.value.trim() : '', hn = hotelName(), other = HOTEL && HT && HT.value === '__other';
    if (sel === 'today' && !LINK) {
      var miss = needList();
      if (miss.length) {
        miss.forEach(function (el) { el.classList.add('bad') }); aMsg();
        if (miss.indexOf(P) >= 0 || miss.indexOf(CS) >= 0) { H.textContent = CS && !CS.value ? t.eCountry : t.ePhone; H.classList.add('red') }
        miss[0].scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { try { miss[0].focus({ preventScroll: true }) } catch (e) { } }, 350);
        shake(); return false;
      }
      B.disabled = true;
      var src0 = kilde();
      try { await fetch(SB + '/rest/v1/rpc/express_callback', { method: 'POST', headers: HDR, body: JSON.stringify({ p_phone: ph, p_hotel: hn, p_room: hn ? room : null, p_address: hn ? null : addr, p_lang: L, p_src: src0 || null, p_first: fn || null, p_lat: hn || !GEO ? null : GEO.lat, p_lng: hn || !GEO ? null : GEO.lng }) }) } catch (e) { }
      B.disabled = false; E.style.color = '#E9CC88'; E.textContent = t.calling;
      location.href = 'tel:' + TELH; return;
    }
    if (s.t < MIN) { window.__xpBad = true; draw(); return bad(null, s.k ? f(t.eMin, { x: fmt(MIN - s.t), m: fmt(MIN) }) : f(t.eEmpty, { m: fmt(MIN) })) }
    if (HOTEL && !hn && !other) return bad(HT, t.eHotel);
    if (hn && !room) return bad(R, t.eRoom);
    if ((!HOTEL || other) && !hn && addr.length < 5) return bad(A, t.eAddr);
    if ((!HOTEL || other) && !hn && !LINK) { var ac = adrCheck(); if (!ac.ok) { aMsg(); return bad(A, ac.msg || t.eAddrFull) } }
    if (HOTEL && CS && !LINK && !CS.value) { H.textContent = t.eCountry; H.classList.add('red'); return bad(CS, t.eCountry) }
    if (!HOTEL && !fn && !LINK) return bad(F, t.eName);
    if (!ph) { H.textContent = t.ePhone; H.classList.add('red'); return bad(P, t.ePhone) }
    if (AC && !AC.checked) return bad(AC, ACC[3]);
    B.disabled = true; var bt = B.textContent; B.textContent = t.sending;
    var src = kilde();
    var items = []; for (var n in C) items.push({ n: n, q: C[n].q, p: C[n].p });
    var body0 = { p_first: fn, p_last: '', p_phone: LINK ? null : ph, p_src: src || null, p_kind: 'order', p_items: items, p_total: s.t + FEE,
      p_hotel: hn, p_room: hn ? room : null, p_address: hn ? null : addr, p_link: LINK, p_lang: L, p_for: LINK ? null : sel };
    if (PPX) {
      B.textContent = px.going;
      try {
        var rp = await fetch(SB + '/functions/v1/prepay-checkout', { method: 'POST', headers: HDR, body: JSON.stringify({ x: body0, page: HOTEL ? 'hotel.html' : 'ekspres.html', q: qBack() }) });
        var jp = await rp.json().catch(function () { return {} });
        if (!jp.url) throw new Error('JD:' + (jp.error || 'err'));
        try { sessionStorage.setItem('jd_xcart', JSON.stringify({ C: C, sel: sel, fn: fn, ph: LINK ? '' : P.value, room: room, addr: addr })) } catch (e) { }
        try { if (!LINK) localStorage.setItem('jd_xgeo', JSON.stringify({ ph: ph, lat: GEO && !hn ? GEO.lat : null, lng: GEO && !hn ? GEO.lng : null, L: L })) } catch (e) { }
        /* tilbage fra Stripe lander man på ekspres.html, som sender videre til kundens sprog (jd_lang) */
        try { if (!HOTEL) localStorage.setItem('jd_lang', L) } catch (e) { }
        location.href = jp.url; return;
      } catch (e) {
        B.disabled = false; B.textContent = bt; var m0 = String(e);
        E.textContent = /JD:link/.test(m0) ? t.expired : /JD:room/.test(m0) ? t.eRoom : /JD:address/.test(m0) ? t.eAddr : /JD:full/.test(m0) ? t.eFull : /JD:area/.test(m0) ? f(t.eArea, { p: (/\b(\d{4})\b(?!.*\b\d{4}\b)/.exec(addr) || [])[1] || '' }) : /JD:limit/.test(m0) ? t.eLimit : /JD:late|JD:date/.test(m0) ? t.eLate : /JD:min/.test(m0) ? f(t.eEmpty, { m: fmt(MIN) }) : /JD:phone/.test(m0) ? t.ePhone : t.eErr;
        if (/JD:late|JD:date/.test(m0)) refreshDays();
        return;
      }
    }
    try {
      var r = await fetch(SB + '/rest/v1/rpc/express_request', { method: 'POST', headers: HDR, body: JSON.stringify(body0) });
      if (!r.ok) throw new Error(await r.text());
      if (!LINK) try { fetch(SB + '/rest/v1/rpc/express_geo', { method: 'POST', headers: HDR, body: JSON.stringify({ p_phone: ph, p_lat: GEO && !hn ? GEO.lat : null, p_lng: GEO && !hn ? GEO.lng : null, p_lang: L }) }) } catch (e) { }
      var nm = esc((fn || '').split(' ')[0]);
      body.classList.remove('xpon'); var xb = document.querySelector('.xbar'); if (xb) xb.remove();
      var dd = sel === 'today' ? t.today.toLowerCase() : (D.addDays(now.iso, 1) === sel ? t.tom.toLowerCase() : dlabel(sel).a + ' ' + dlabel(sel).b);
      f0.innerHTML = '<div class="ok"><b>' + (nm ? f(t.ok, { n: nm }) : f(t.ok, { n: '' }).replace(', !', '!')) + '</b>' + (sel === 'today' ? (hn ? t.okTh : t.okTa) : okTxt(sel, dd, hn ? t.okRec : '')) + '</div>';
      f0.scrollIntoView({ block: 'center' });
    } catch (e) {
      B.disabled = false; B.textContent = bt; var m = String(e);
      E.textContent = /JD:link/.test(m) ? t.expired : /JD:room/.test(m) ? t.eRoom : /JD:address/.test(m) ? t.eAddr : /JD:limit/.test(m) ? t.eLimit : /JD:late|JD:date/.test(m) ? t.eLate : /JD:min/.test(m) ? f(t.eEmpty, { m: fmt(MIN) }) : t.eErr;
    }
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { body.classList.toggle('xpform', es[0].isIntersecting) }, { threshold: .25 }).observe(f0);
  if (!LINK) refreshDays();
  getCfg();
  draw();
  /* v13.71: sprogskift på ekspres-siden – kurv, dag, felter og plads på siden følger med */
  if (!HOTEL) (function () {
    var KEY = 'jd_xlang', w = null;
    try { w = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY) } catch (e) { }
    if (w && Date.now() - w.at < 60000) {
      for (var n in w.C || {}) { var li = [].slice.call(document.querySelectorAll('.xp li[data-n]')).filter(function (z) { return z.dataset.n === n })[0]; if (li && w.C[n].q > 0) C[n] = { q: Math.min(50, +w.C[n].q), p: +li.dataset.p } }
      if (w.sel && days.indexOf(w.sel) >= 0) { sel = w.sel; mode() }
      if (F && w.fn) F.value = w.fn; if (P && w.ph) P.value = w.ph; if (A && w.addr) A.value = w.addr;
      draw();
      if (w.y > 0) requestAnimationFrame(function () { window.scrollTo({ top: w.y, behavior: 'instant' }) });
    }
    document.querySelectorAll('.langs a').forEach(function (a) { a.addEventListener('click', function () {
      try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), C: C, sel: sel, fn: F && F.value, ph: P && P.value, addr: A && A.value, y: Math.round(scrollY) })) } catch (e) { } }) });
  })();
  /* v12.98: note om betaling under knappen + tilbage fra Stripe */
  /* 19. dec (Farshid): ingen betalingsnote under «Gå til betaling» */
  (function () {
    var u; try { u = new URL(location.href) } catch (e) { return }
    var id = u.searchParams.get('xpp'), key = u.searchParams.get('k'), cx = u.searchParams.get('xppc');
    if (!id && !cx) return;
    u.searchParams.delete('xpp'); u.searchParams.delete('k'); u.searchParams.delete('xppc');
    try { history.replaceState(null, '', u.pathname + (u.search || '') + u.hash) } catch (e) { }
    var saved = null; try { saved = JSON.parse(sessionStorage.getItem('jd_xcart') || 'null') } catch (e) { }
    if (cx) {
      if (saved && saved.C) { C = saved.C; if (saved.sel && days.indexOf(saved.sel) >= 0) { sel = saved.sel; mode() } if (F && saved.fn) F.value = saved.fn; if (P && saved.ph) P.value = saved.ph; if (R && saved.room) R.value = saved.room; if (A && saved.addr) A.value = saved.addr; draw() }
      E.style.color = '#E9CC88'; E.textContent = px.cancel; E.scrollIntoView({ block: 'center' }); return;
    }
    body.classList.remove('xpon'); var xb = document.querySelector('.xbar'); if (xb) xb.remove();
    f0.innerHTML = '<div class="ok"><b>' + px.wait + '</b></div>'; f0.scrollIntoView({ block: 'center' });
    var n = 0;
    (function poll() {
      fetch(SB + '/rest/v1/rpc/xprepay_status', { method: 'POST', headers: HDR, body: JSON.stringify({ p_id: id, p_key: key }) }).then(function (r) { return r.json() }).then(function (j) {
        if (j && j.status === 'placed') {
          try { sessionStorage.removeItem('jd_xcart') } catch (e) { }
          if (j.ads) (window.jdKoeb = window.jdKoeb || []).push(j.ads); /* Google Ads: kun betalte, rigtige køb (serveren bestemmer) */
          try { var g = JSON.parse(localStorage.getItem('jd_xgeo') || 'null'); localStorage.removeItem('jd_xgeo'); if (g && g.ph) fetch(SB + '/rest/v1/rpc/express_geo', { method: 'POST', headers: HDR, body: JSON.stringify({ p_phone: g.ph, p_lat: g.lat, p_lng: g.lng, p_lang: g.L }) }) } catch (e) { }
          var nm = esc(String(j.first || '').split(' ')[0]); if (nm === 'Gæst') nm = '';
          var iso = j['for'] || '', dd = j.today ? t.today.toLowerCase() : (D.addDays(now.iso, 1) === iso ? t.tom.toLowerCase() : (iso ? dlabel(iso).a + ' ' + dlabel(iso).b : ''));
          f0.innerHTML = '<div class="ok"><b>' + px.paid + '</b><br><b>' + (nm ? f(t.ok, { n: nm }) : f(t.ok, { n: '' }).replace(', !', '!')) + '</b>' + (j.today ? (j.hotel ? t.okTh : t.okTa) : okTxt(iso, dd, j.hotel ? t.okRec : '')) + '</div>';
          return;
        }
        if (j && (j.status === 'failed' || j.status === 'expired')) { f0.innerHTML = '<div class="ok"><b>' + px.fail + '</b></div>'; return }
        if (++n < 40) setTimeout(poll, 1500); else f0.innerHTML = '<div class="ok"><b>' + px.slow + '</b></div>';
      }).catch(function () { if (++n < 40) setTimeout(poll, 1500) });
    })();
  })();
})();
