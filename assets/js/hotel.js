/* JustDry – hotel.html: sprog, hotelnavn (?h=slug) og oversatte tøjnavne. Indlæser derefter xp.js. */
(function () {
  var HOTELS = {
    'marienlyst': 'Marienlyst Strandhotel', 'hamlet': 'Hotel Hamlet', 'konventum': 'Konventum', 'skandia': 'Hotel Skandia', 'sleep2night': 'Hotel Sleep2Night',
    'borupgaard': 'Comwell Borupgaard', 'brinkly': 'Hotel Villa Brinkly', 'hornbaekhus': 'Hotel Hornbækhus', 'villastrand': 'Villa Strand', 'sauntehus': 'Sauntehus Slotshotel',
    'gilleleje-badehotel': 'Gilleleje Badehotel', 'gilbjerg': 'Gilbjerg Strandhotel', 'hotel-de-ville': 'Hôtel de Ville Gilleleje', 'gilleleje-strand': 'Hotel Gilleleje Strand',
    'helenekilde': 'Helenekilde Badehotel', 'tisvildeleje-strandhotel': 'Tisvildeleje Strandhotel', 'vejby-strand': 'Vejby Strand Hotel', 'liseleje': 'Liseleje Badehotel',
    'store-kro': 'Hotel Fredensborg Store Kro', 'fourpoints-hillerod': 'Four Points Flex by Sheraton Hillerød', 'bw-hillerod': 'Best Western Hotel Hillerød', 'zleep-hillerod': 'Zleep Hotel Hillerød',
    'kokkedal-slot': 'Kokkedal Slot Copenhagen', 'rungstedgaard': 'Rungstedgaard', 'marina': 'Hotel Marina', 'skodsborg': 'Kurhotel Skodsborg', 'comwell-holte': 'Comwell Holte'
  };
  var P = {
    da: { bolt: '⚡ Ekspres for hotelgæster', h1: 'Ekspres rens – inden for 24 timer', lead: 'Bestil i aften – vi henter dit tøj i receptionen i morgen tidlig og afleverer det rent i receptionen inden for 24 timer.',
      tip: 'Tryk på tøjet for at lægge det i kurven.', g1: 'Rens af tøj', g2: 'Frakker & kjoler', min: 'Minimumsbestilling 500 kr. · Betaling ved bestilling · Søndag lukket.', fh: 'Bestil ekspres',
      hotel: 'Hotel', room: 'Værelsesnummer', name: 'Navn', phone: 'Mobilnummer', addr: 'Adresse (vej, nr., postnr.)', tdh: 'Ekspres i dag?', tdp: 'Det aftaler vi personligt. Ring til os – eller skriv dit navn og nummer, så ringer vi dig op.', bar: 'Bestil →' },
    en: { bolt: '⚡ Express for hotel guests', h1: 'Express dry cleaning – within 24 hours', lead: 'Order tonight – we collect your garments from the reception tomorrow morning and return them, freshly cleaned, to the reception within 24 hours.',
      tip: 'Tap a garment to add it to your basket.', g1: 'Dry cleaning', g2: 'Coats & dresses', min: 'Minimum order DKK 500 · Payment when you order · Closed on Sundays.', fh: 'Order express',
      hotel: 'Hotel', room: 'Room number', name: 'Name', phone: 'Mobile number', addr: 'Address (street, no., postcode)', tdh: 'Express today?', tdp: 'We arrange this personally. Call us – or leave your name and number and we will call you back.', bar: 'Order →' },
    de: { bolt: '⚡ Express für Hotelgäste', h1: 'Express-Reinigung – innerhalb von 24 Stunden', lead: 'Heute Abend bestellen – wir holen Ihre Kleidung morgen früh an der Rezeption ab und bringen sie innerhalb von 24 Stunden frisch gereinigt zurück.',
      tip: 'Tippen Sie auf ein Kleidungsstück, um es in den Warenkorb zu legen.', g1: 'Reinigung', g2: 'Mäntel & Kleider', min: 'Mindestbestellung 500 DKK · Zahlung bei der Bestellung · Sonntags geschlossen.', fh: 'Express bestellen',
      hotel: 'Hotel', room: 'Zimmernummer', name: 'Name', phone: 'Handynummer', addr: 'Adresse (Straße, Nr., PLZ)', tdh: 'Express heute?', tdp: 'Das vereinbaren wir persönlich. Rufen Sie uns an – oder hinterlassen Sie Name und Nummer, wir rufen zurück.', bar: 'Bestellen →' },
    sv: { bolt: '⚡ Express för hotellgäster', h1: 'Expresstvätt – inom 24 timmar', lead: 'Beställ i kväll – vi hämtar dina kläder i receptionen i morgon bitti och lämnar tillbaka dem nytvättade i receptionen inom 24 timmar.',
      tip: 'Tryck på ett plagg för att lägga det i varukorgen.', g1: 'Kemtvätt', g2: 'Rockar & klänningar', min: 'Minsta beställning 500 kr · Betalning vid beställning · Stängt på söndagar.', fh: 'Beställ express',
      hotel: 'Hotell', room: 'Rumsnummer', name: 'Namn', phone: 'Mobilnummer', addr: 'Adress (gata, nr, postnr)', tdh: 'Express i dag?', tdp: 'Det ordnar vi personligen. Ring oss – eller lämna namn och nummer så ringer vi upp.', bar: 'Beställ →' }
  };
  var N = {
    en: { 'Skjorte': 'Shirt', 'Smokingskjorte': 'Tuxedo shirt', 'T-shirt / polo': 'T-shirt / polo', 'Trøje / cardigan': 'Sweater / cardigan', 'Bluse': 'Blouse', 'Bukser': 'Trousers', 'Blazer': 'Blazer', 'Jakkesæt': 'Suit (2 pieces)', 'Smokingbukser': 'Tuxedo trousers', 'Smokingjakke': 'Tuxedo jacket', 'Vest': 'Waistcoat', 'Slips / butterfly': 'Tie / bow tie', 'Tørklæde': 'Scarf', 'Lommetørklæde': 'Pocket square', 'Skjortepakke (5 skjorter)': 'Shirt pack (5 shirts)', 'Frakke, kort': 'Coat, short', 'Frakke, lang': 'Coat, long', 'Vinterjakke / dunjakke': 'Winter / down jacket', 'Vinterfrakke / dunfrakke': 'Winter / down coat', 'Tyk vinterfrakke': 'Heavy winter coat', 'Dunvest': 'Down vest', 'Skibukser': 'Ski trousers', 'Vindjakke': 'Windbreaker', 'Kjole': 'Dress', 'Kjole, lang': 'Dress, long', 'Selskabskjole': 'Evening dress', 'Dåbskjole': 'Christening gown', 'Buksedragt': 'Jumpsuit', 'Nederdel': 'Skirt', 'Nederdel, lang': 'Skirt, long', 'Nederdel, silke / læg': 'Skirt, silk / pleated' },
    de: { 'Skjorte': 'Hemd', 'Smokingskjorte': 'Smokinghemd', 'T-shirt / polo': 'T-Shirt / Polo', 'Trøje / cardigan': 'Pullover / Strickjacke', 'Bluse': 'Bluse', 'Bukser': 'Hose', 'Blazer': 'Sakko', 'Jakkesæt': 'Anzug (2-teilig)', 'Smokingbukser': 'Smokinghose', 'Smokingjakke': 'Smokingjacke', 'Vest': 'Weste', 'Slips / butterfly': 'Krawatte / Fliege', 'Tørklæde': 'Schal', 'Lommetørklæde': 'Einstecktuch', 'Skjortepakke (5 skjorter)': 'Hemdenpaket (5 Hemden)', 'Frakke, kort': 'Mantel, kurz', 'Frakke, lang': 'Mantel, lang', 'Vinterjakke / dunjakke': 'Winter- / Daunenjacke', 'Vinterfrakke / dunfrakke': 'Winter- / Daunenmantel', 'Tyk vinterfrakke': 'Dicker Wintermantel', 'Dunvest': 'Daunenweste', 'Skibukser': 'Skihose', 'Vindjakke': 'Windjacke', 'Kjole': 'Kleid', 'Kjole, lang': 'Kleid, lang', 'Selskabskjole': 'Abendkleid', 'Dåbskjole': 'Taufkleid', 'Buksedragt': 'Jumpsuit', 'Nederdel': 'Rock', 'Nederdel, lang': 'Rock, lang', 'Nederdel, silke / læg': 'Rock, Seide / Falten' },
    sv: { 'Skjorte': 'Skjorta', 'Smokingskjorte': 'Smokingskjorta', 'T-shirt / polo': 'T-shirt / piké', 'Trøje / cardigan': 'Tröja / kofta', 'Bluse': 'Blus', 'Bukser': 'Byxor', 'Blazer': 'Kavaj', 'Jakkesæt': 'Kostym (2 delar)', 'Smokingbukser': 'Smokingbyxor', 'Smokingjakke': 'Smokingjacka', 'Vest': 'Väst', 'Slips / butterfly': 'Slips / fluga', 'Tørklæde': 'Halsduk', 'Lommetørklæde': 'Bröstnäsduk', 'Skjortepakke (5 skjorter)': 'Skjortpaket (5 skjortor)', 'Frakke, kort': 'Rock, kort', 'Frakke, lang': 'Rock, lång', 'Vinterjakke / dunjakke': 'Vinter- / dunjacka', 'Vinterfrakke / dunfrakke': 'Vinter- / dunrock', 'Tyk vinterfrakke': 'Tjock vinterrock', 'Dunvest': 'Dunväst', 'Skibukser': 'Skidbyxor', 'Vindjakke': 'Vindjacka', 'Kjole': 'Klänning', 'Kjole, lang': 'Klänning, lång', 'Selskabskjole': 'Aftonklänning', 'Dåbskjole': 'Dopklänning', 'Buksedragt': 'Jumpsuit', 'Nederdel': 'Kjol', 'Nederdel, lang': 'Kjol, lång', 'Nederdel, silke / læg': 'Kjol, siden / veckad' }
  };
  var q = new URLSearchParams(location.search), slug = (q.get('h') || '').toLowerCase(), hotel = HOTELS[slug] || '';
  var nav = (navigator.language || 'en').slice(0, 2), lang = q.get('lang');
  try { lang = lang || localStorage.getItem('jd_hlang') } catch (e) { }
  lang = P[lang] ? lang : (P[nav] ? nav : 'en');
  var t = P[lang], $ = function (id) { return document.getElementById(id) };
  document.documentElement.lang = lang;
  [['hBolt', 'bolt'], ['hH1', 'h1'], ['hLead', 'lead'], ['hTip', 'tip'], ['hG1', 'g1'], ['hG2', 'g2'], ['hMin', 'min'], ['hFh', 'fh'], ['hHotT', 'hotel'], ['hRoomT', 'room'], ['hNameT', 'name'], ['hPhT', 'phone'], ['hTdH', 'tdh'], ['hTdP', 'tdp'], ['xbA', 'bar'], ['hAddrT', 'addr']]
    .forEach(function (p) { var el = $(p[0]); if (el) el.textContent = t[p[1]] });
  /* v13.05: tillidslinjer øverst (som bestil) + minimumsbestilling */
  var TRUST = {"da": ["Parfumefri rens", "Godt for allergikere", "Foto af hvert stykke", "Faste priser", "Gratis genrens, hvis du ikke er tilfreds", "Minimumsbestilling 500 kr."], "en": ["Fragrance-free cleaning", "Allergy-friendly", "Photo of every item", "Fixed prices", "Free re-clean if you're not happy", "Minimum order DKK 500"], "de": ["Parfümfreie Reinigung", "Allergikerfreundlich", "Foto von jedem Stück", "Festpreise", "Kostenlose Nachreinigung, wenn Sie nicht zufrieden sind", "Mindestbestellung 500 DKK"], "sv": ["Parfymfri kemtvätt", "Allergivänlig", "Foto av varje plagg", "Fasta priser", "Gratis omtvätt om du inte är nöjd", "Minsta beställning 500 kr"]};
  (function () { var u = $('hTrust'); if (!u) return; u.innerHTML = ''; (TRUST[lang] || TRUST.en).forEach(function (x) { var li = document.createElement('li'); li.textContent = x; u.appendChild(li) }) })();
  (function () { var O = {"da": ["Mangler du noget?", "Ring 53 25 67 70"], "en": ["Missing something?", "Call +45 53 25 67 70"], "de": ["Fehlt etwas?", "Anrufen: +45 53 25 67 70"], "sv": ["Saknar du något?", "Ring +45 53 25 67 70"]}[lang]; if ($('hO0')) $('hO0').textContent = O[0]; if ($('hO2')) $('hO2').textContent = O[1] })();
  $('hName').textContent = hotel ? '🏨 ' + hotel : '';
  if (hotel) $('hHotL').hidden = true;
  var names = N[lang] || {};
  document.querySelectorAll('.xp li[data-n]').forEach(function (li) { var n = names[li.dataset.n]; if (n) li.querySelector('.nm').textContent = n;
    if (lang !== 'da') li.querySelector('.pr').textContent = li.querySelector('.pr').textContent.replace('fra ', lang === 'de' ? 'ab ' : lang === 'sv' ? 'från ' : 'from ').replace(/[\s\u00a0]kr\.?/, lang === 'sv' ? '\u00a0kr' : '\u00a0DKK') });
  document.querySelectorAll('.hlang button').forEach(function (b) { b.classList.toggle('on', b.dataset.l === lang);
    b.addEventListener('click', function () { try { localStorage.setItem('jd_hlang', b.dataset.l) } catch (e) { } q.set('lang', b.dataset.l); location.search = q.toString() }) });
  var list = Object.keys(HOTELS).map(function (k) { return HOTELS[k] }).sort(function (a, b) { return a.localeCompare(b, 'da') });
  window.XP = { mode: 'hotel', lang: lang, fixedHotel: hotel || null, hotels: list, names: names };
  var s = document.createElement('script'); s.src = 'assets/js/xp.js?v=233b6f6f'; document.body.appendChild(s);
})();
