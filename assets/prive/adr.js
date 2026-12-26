/* JustDry Privé – adresseforslag (samme funktion som på bestil-siden). Bruges af tilmeldingen og «Mine oplysninger». */
window.JDAdr = function (A, G) {
  'use strict';
  var C = window.JUSTDRY, S = C.supabaseUrl.replace(/\/$/, ''), geo = null, tm, seq = 0;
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
          b.addEventListener('click', function (e) { e.stopPropagation(); A.value = full; geo = x.lat && x.lng ? { lat: x.lat, lng: x.lng } : null; A.classList.remove('bad'); seq++; shut() });
          G.appendChild(b);
        }); G.hidden = false;
      }).catch(shut);
    }, 250);
  });
  A.addEventListener('blur', function () { setTimeout(shut, 200) });
  return function () { return geo };
};
