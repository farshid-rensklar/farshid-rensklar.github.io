/* JustDry – ét-tryks bedømmelse på ordresiden efter levering («فوق حرفه‌ای» 4, Farshid «بزن» 21. dec 2026).
   4–5 ★ → tak + «Skriv det på Google». 1–3 ★ → «Hvad gik galt?» – ejeren får push straks (RPC rate_order).
   Google-linket vises for alle (ingen review-gating). */
(function () {
  var G = 'https://g.page/r/CbQfVWHmEc2UECE/review';
  var T = {
    da: { h: 'Hvordan gik det?', lead: 'Ét tryk – det tager 2 sekunder.', hint: 'Tryk på en stjerne', star: '{n} af 5 stjerner',
      good_h: 'Tusind tak! 🙏', good: 'Vil du dele det på Google? Det hjælper os mere end noget andet.', google: '⭐ Skriv det på Google', later: 'Ikke nu',
      bad_h: 'Det er vi kede af', bad: 'Hvad gik galt? Ejeren får din besked med det samme og kontakter dig.', ph: 'Skriv kort hvad der skete (valgfrit)',
      send: 'Send til ejeren', also: 'Du kan også', also_g: 'anmelde os på Google', sent: '✓ Tak – ejeren har fået din besked og vender tilbage.', thanks: '✓ Tak for din bedømmelse!', err: 'Det lykkedes ikke. Prøv igen.' },
    en: { h: 'How did it go?', lead: 'One tap – it takes 2 seconds.', hint: 'Tap a star', star: '{n} of 5 stars',
      good_h: 'Thank you so much! 🙏', good: 'Would you share it on Google? Nothing helps us more.', google: '⭐ Write it on Google', later: 'Not now',
      bad_h: 'We are sorry to hear that', bad: 'What went wrong? The owner gets your message right away and will contact you.', ph: 'Briefly, what happened (optional)',
      send: 'Send to the owner', also: 'You can also', also_g: 'review us on Google', sent: '✓ Thank you – the owner has your message and will get back to you.', thanks: '✓ Thank you for your rating!', err: 'That did not work. Please try again.' },
    de: { h: 'Wie war es?', lead: 'Ein Tippen – dauert 2 Sekunden.', hint: 'Tippen Sie auf einen Stern', star: '{n} von 5 Sternen',
      good_h: 'Vielen Dank! 🙏', good: 'Teilen Sie es auf Google? Nichts hilft uns mehr.', google: '⭐ Auf Google schreiben', later: 'Nicht jetzt',
      bad_h: 'Das tut uns leid', bad: 'Was ist schiefgelaufen? Der Inhaber bekommt Ihre Nachricht sofort und meldet sich bei Ihnen.', ph: 'Kurz, was passiert ist (optional)',
      send: 'An den Inhaber senden', also: 'Sie können uns auch', also_g: 'auf Google bewerten', sent: '✓ Danke – der Inhaber hat Ihre Nachricht und meldet sich.', thanks: '✓ Danke für Ihre Bewertung!', err: 'Das hat nicht geklappt. Bitte erneut versuchen.' },
    sv: { h: 'Hur gick det?', lead: 'Ett tryck – det tar 2 sekunder.', hint: 'Tryck på en stjärna', star: '{n} av 5 stjärnor',
      good_h: 'Tack så mycket! 🙏', good: 'Vill du dela det på Google? Inget hjälper oss mer.', google: '⭐ Skriv det på Google', later: 'Inte nu',
      bad_h: 'Det är vi ledsna för', bad: 'Vad gick fel? Ägaren får ditt meddelande direkt och kontaktar dig.', ph: 'Kort vad som hände (valfritt)',
      send: 'Skicka till ägaren', also: 'Du kan också', also_g: 'recensera oss på Google', sent: '✓ Tack – ägaren har fått ditt meddelande och hör av sig.', thanks: '✓ Tack för ditt betyg!', err: 'Det gick inte. Försök igen.' }
  };
  var css = '.jdr{border:1.5px solid #C9A45A}.jdr h2{margin:0}.jdr .st{display:flex;justify-content:space-between;max-width:330px;margin:14px 0 4px}' +
    '.jdr .st button{background:none;border:0;padding:4px;font-size:40px;line-height:1;color:#3a5470;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s}' +
    '.jdr .st button.on{color:#E9CC88}.jdr .st button:active{transform:scale(.9)}.jdr .hint{font-size:13px;color:var(--soft,#8ea3b8);margin:0}' +
    '.jdr .acts{margin-top:14px}.jdr textarea{width:100%;box-sizing:border-box;min-height:84px;margin-top:10px}.jdr .also{font-size:13.5px;text-align:center;margin:12px 0 0;color:var(--soft,#8ea3b8)}';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function mount(db, token, o, lang) {
    var box = document.getElementById('rateBox'); if (!box || !db || !o || o.status !== 'leveret') return;
    var L = T[lang] || T.da;
    if (!document.getElementById('jdrCss')) { var st = document.createElement('style'); st.id = 'jdrCss'; st.textContent = css; document.head.appendChild(st) }
    function stars(sel) {
      var h = '<div class="st" role="group" aria-label="' + esc(L.h) + '">';
      for (var i = 1; i <= 5; i++) h += '<button type="button" data-s="' + i + '" class="' + (sel && i <= sel ? 'on' : '') + '" aria-label="' + esc(L.star.replace('{n}', i)) + '">★</button>';
      return h + '</div>';
    }
    function gclick() { try { db.rpc('review_click', { p_via: 'google', p_token: token }) } catch (_) {} }
    function ask() {
      box.innerHTML = '<h2>' + esc(L.h) + '</h2><p style="color:var(--soft);margin-top:6px">' + esc(L.lead) + '</p>' + stars(0) + '<p class="hint">' + esc(L.hint) + '</p>';
      box.hidden = false;
      box.querySelectorAll('.st button').forEach(function (b) {
        b.addEventListener('click', async function () {
          var n = +b.dataset.s;
          box.querySelectorAll('.st button').forEach(function (x) { x.classList.toggle('on', +x.dataset.s <= n); x.disabled = true });
          var r = await db.rpc('rate_order', { p_token: token, p_stars: n, p_text: null });
          if (r.error) { box.querySelectorAll('.st button').forEach(function (x) { x.disabled = false }); return }
          n >= 4 ? good(n) : bad(n);
        });
      });
    }
    function good(n) {
      box.innerHTML = stars(n) + '<h2>' + esc(L.good_h) + '</h2><p style="color:var(--soft);margin-top:6px">' + esc(L.good) + '</p>' +
        '<div class="acts"><a class="btn main" id="jdrG" href="' + G + '" target="_blank" rel="noopener">' + esc(L.google) + '</a><button class="btn line" type="button" id="jdrL">' + esc(L.later) + '</button></div>';
      box.querySelectorAll('.st button').forEach(function (x) { x.disabled = true });
      document.getElementById('jdrG').addEventListener('click', gclick);
      document.getElementById('jdrL').addEventListener('click', function () { box.innerHTML = '<p class="alert ok" role="status" style="margin:0">' + esc(L.thanks) + '</p>' });
    }
    function bad(n) {
      box.innerHTML = stars(n) + '<h2>' + esc(L.bad_h) + '</h2><p style="color:var(--soft);margin-top:6px">' + esc(L.bad) + '</p>' +
        '<label class="field" for="jdrT"><textarea id="jdrT" maxlength="1000" placeholder="' + esc(L.ph) + '"></textarea></label><p id="jdrM" role="status" aria-live="polite"></p>' +
        '<div class="acts"><button class="btn main" type="button" id="jdrS">' + esc(L.send) + '</button></div>' +
        '<p class="also">' + esc(L.also) + ' <a href="' + G + '" target="_blank" rel="noopener" id="jdrG">' + esc(L.also_g) + '</a></p>';
      box.querySelectorAll('.st button').forEach(function (x) { x.disabled = true });
      document.getElementById('jdrG').addEventListener('click', gclick);
      document.getElementById('jdrS').addEventListener('click', async function () {
        var t = document.getElementById('jdrT').value.trim(), btn = this; btn.disabled = true;
        var r = await db.rpc('rate_order', { p_token: token, p_stars: n, p_text: t || null });
        if (r.error) { btn.disabled = false; document.getElementById('jdrM').textContent = L.err; return }
        box.innerHTML = '<p class="alert ok" role="status" style="margin:0">' + esc(L.sent) + '</p>';
      });
    }
    db.rpc('order_rating_get', { p_token: token }).then(function (r) {
      var d = r && r.data || {};
      if (d.stars) { box.hidden = true; return }   // allerede bedømt – vis ikke igen
      ask();
    }, function () {});
  }
  window.JDRate = { mount: mount };
})();
