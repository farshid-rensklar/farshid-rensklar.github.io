/* ⭐ Bed om anmeldelse – Admin → Dashboard (kun admin). Mobilnummer → SMS fra «JustDry» med justdry.dk/g (siden med fire valg).
   Tekster, dublet-tjek og aftenregel (efter kl. 21 → kl. 10) ligger i DB: review_ask_send / review_ask_state. */
(function () {
var P = {}, C = null, S = { d: null, load: false, all: false, lang: 'da', phone: '', msg: '', bad: false, busy: false, ask: null };
var LN = { da: 'Dansk', en: 'English', de: 'Deutsch', sv: 'Svenska' };
var e = function (s) { return C.esc(s) };
var tm = function (t) { var d = new Date(t); return d.toLocaleDateString('da-DK', { day: 'numeric', month: 'short' }) + ' kl. ' + d.toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' }) };
P.init = function (c) { C = c };
function redraw() { var el = document.getElementById('askCard'); if (el) el.outerHTML = P.card() }
async function load() { if (S.load) return; S.load = true; var r = await C.db.rpc('review_ask_state'); S.load = false; S.d = r.error ? { texts: {}, last: [], err: true } : r.data; redraw() }
P.card = function () {
  if (!S.d) setTimeout(load, 0);
  var t = S.d && S.d.texts[S.lang], L = (S.d && S.d.last) || [];
  return '<div class="card" id="askCard" style="margin-bottom:12px"><style>#askCard .ar{display:grid;grid-template-columns:1fr 128px;gap:8px;margin-top:10px}#askCard .ar>*{min-height:46px;height:46px}#askCard .at{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#askCard .at .btn{min-height:46px;justify-content:center}#askCard .ap{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:8px 0;font-size:14.5px;line-height:1.45;overflow-wrap:anywhere}#askCard .as{width:100%;min-height:48px;justify-content:center}#askCard li{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:14px}#askCard ul{list-style:none;margin:0;padding:0}</style>' +
    '<h2 style="margin:0">⭐ Bed om anmeldelse</h2><p class="hint" style="margin:4px 0 0">Kunden får en SMS fra JustDry med linket til Google, Trustpilot, Facebook og justdry.dk.</p>' +
    '<div class="ar"><input id="askPh" type="tel" inputmode="tel" autocomplete="off" placeholder="Mobilnummer" aria-label="Mobilnummer" value="' + e(S.phone) + '"><select id="askLg" aria-label="Sprog">' + Object.keys(LN).map(function (k) { return '<option value="' + k + '"' + (k === S.lang ? ' selected' : '') + '>' + LN[k] + '</option>' }).join('') + '</select></div>' +
    '<div class="at" role="group" aria-label="Tekst"><button type="button" class="btn sm' + (S.all ? ' line' : '') + '" data-ask="n" aria-pressed="' + !S.all + '">Almindelig</button><button type="button" class="btn sm' + (S.all ? '' : ' line') + '" data-ask="a" aria-pressed="' + S.all + '">Ekstra: alle 4 steder</button></div>' +
    '<div class="ap">' + (t ? e(S.all ? t.a : t.n) : 'Henter …') + '</div>' +
    (S.ask ? '<p class="msg" role="alert" style="margin:0 0 8px">' + e(S.ask) + '</p><div class="at"><button type="button" class="btn line" data-ask="no">Nej</button><button type="button" class="btn" data-ask="force">Send alligevel</button></div>'
      : '<button type="button" class="btn as" data-ask="send"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Sender …' : 'Send SMS') + '</button>') +
    (S.msg ? '<p role="status" style="margin:10px 0 0;font-weight:600;color:' + (S.bad ? '#C0392B' : 'var(--tealInk)') + '">' + e(S.msg) + '</p>' : '') +
    (L.length ? '<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">Sendt senest</summary><ul>' + L.map(function (x) { return '<li><span>' + e(x.p) + '</span><span>' + (x.e ? '✗ fejl' : x.s ? '✓ ' + e(tm(x.s)) : '⏳ ' + e(tm(x.d))) + '</span></li>' }).join('') + '</ul></details>' : '') + '</div>';
};
function keep() { var a = document.getElementById('askPh'), l = document.getElementById('askLg'); if (a) S.phone = a.value.trim(); if (l) S.lang = l.value }
async function send(force) {
  if (S.busy) return; S.msg = ''; S.bad = false; S.ask = null;
  if (!S.phone) { S.msg = 'Skriv mobilnummeret først.'; S.bad = true; redraw(); return }
  S.busy = true; redraw();
  var r = await C.db.rpc('review_ask_send', { p_phone: S.phone, p_lang: S.lang, p_all: S.all, p_force: !!force }); S.busy = false;
  if (r.error) { var m = r.error.message || ''; S.bad = true; S.msg = /JD:phone/.test(m) ? 'Nummeret er forkert. Dansk: 8 cifre. Udland: start med +.' : /JD:dup/.test(m) ? 'Der er lige sendt en SMS til det nummer.' : /JD:off/.test(m) ? 'SMS er slået fra.' : 'Det lykkedes ikke. Prøv igen.'; redraw(); return }
  if (r.data.ask) { S.ask = r.data.ask === 'sent' ? 'Nummeret fik linket ' + tm(r.data.at) + '. Send igen?' : 'Kunden har allerede anmeldt os. Send alligevel?'; redraw(); return }
  S.msg = r.data.later ? '✓ SMS’en sendes ' + tm(r.data.at) + ' (ikke om natten).' : '✓ SMS’en sendes nu til ' + S.phone; S.phone = ''; redraw(); load();
}
P.click = function (b) { keep(); var a = b.dataset.ask;
  if (a === 'n' || a === 'a') { S.all = a === 'a'; redraw() } else if (a === 'no') { S.ask = null; redraw() } else if (a === 'send') send(false); else if (a === 'force') send(true) };
document.addEventListener('change', function (ev) { if (ev.target.id === 'askLg') { keep(); redraw() } });
document.addEventListener('input', function (ev) { if (ev.target.id === 'askPh') { S.phone = ev.target.value.trim(); S.msg = ''; } });
window.JDAsk = P;
})();
