/* JustDry – anmeld-siden (Farshid 24. dec 2026): kunden vælger et sted, skriver, går tilbage hertil og kan vælge et sted mere.
   Valgte steder får ✓ (huskes 60 dage på telefonen, så SMS-linket kan åbnes igen). Alle ser altid alle valg. */
window.JDRevLinks = function (links) {
  var K = 'jd_rv', L = (document.documentElement.lang || 'da').slice(0, 2), T = {
    da: { hint: 'Når du er færdig, går du bare tilbage hertil. Så kan du også vælge et sted mere.', more: 'Tusind tak! Har du lyst til at skrive et sted mere?', all: 'Tusind tak for din hjælp – det betyder meget for os.', ok: 'valgt' },
    en: { hint: 'When you are done, just come back here. Then you can pick one more place.', more: 'Thank you so much! Would you like to write in one more place?', all: 'Thank you so much for your help – it means a lot to us.', ok: 'chosen' },
    de: { hint: 'Wenn Sie fertig sind, kommen Sie einfach hierher zurück. Dann können Sie noch eine Stelle wählen.', more: 'Vielen Dank! Möchten Sie noch an einer weiteren Stelle schreiben?', all: 'Vielen Dank für Ihre Hilfe – das bedeutet uns viel.', ok: 'gewählt' },
    sv: { hint: 'När du är klar går du bara tillbaka hit. Då kan du välja ett ställe till.', more: 'Tack så mycket! Vill du skriva på ett ställe till?', all: 'Tack så mycket för din hjälp – det betyder mycket för oss.', ok: 'valt' }
  }[L] || {}, h = document.querySelector('.thx'), hint = document.getElementById('rvHint'), M = {};
  try { M = JSON.parse(localStorage.getItem(K) || '{}') || {} } catch (_) {}
  Object.keys(M).forEach(function (k) { if (!(Date.now() - M[k] < 5184e6)) delete M[k] });
  function set(v) { M[v] = Date.now(); try { localStorage.setItem(K, JSON.stringify(M)) } catch (_) {} }
  function paint() {
    var n = 0, gold = false;
    links.forEach(function (x) {
      var el = x[0], ok = !!M[x[1]]; if (!el) return; if (ok) n++;
      el.classList.toggle('rv-ok', ok);
      var c = el.querySelector('.rvc');
      if (ok && !c) { c = document.createElement('span'); c.className = 'rvc'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', T.ok); c.textContent = '✓'; el.appendChild(c) }
      if (!ok && c) c.remove();
      var g = !ok && !gold; if (g) gold = true;
      el.classList.toggle('main', g); el.classList.toggle('line', !g);
    });
    if (hint) { hint.textContent = T.hint; hint.hidden = n >= links.length }
    if (h && n) h.textContent = n >= links.length ? T.all : T.more;
  }
  links.forEach(function (x) { if (x[0] && x[1] !== 'site') x[0].addEventListener('click', function () { set(x[1]); setTimeout(paint, 900) }) });
  ['pageshow', 'focus'].forEach(function (e) { window.addEventListener(e, paint) });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) paint() });
  paint();
  return { sent: function () { set('site'); paint() } };
};
