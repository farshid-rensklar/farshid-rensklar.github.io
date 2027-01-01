/* Admin → ☰ menuen → «Bed om anmeldelse» (kun admin). Skrædderi/JustDry → mobilnummer → Farshids EGEN SMS-app åbner med tekst og link (ingen betalt SMS; Farshid 31. dec 2026).
   Skrædderi → stjerneskraedderi.dk/anmeld.html (Google, Facebook, Trustpilot). JustDry → justdry.dk/g (Google, Trustpilot, Facebook).
   Tekster og dublet-tjek ligger i DB: review_ask_text / review_ask_own / review_ask_state. */
(function () {
var P = {}, C = null, S = { d: null, load: false, biz: '', all: false, lang: 'da', phone: '', msg: '', bad: false, busy: false, ask: null, sms: '' };
var LN = { da: 'Dansk', en: 'English', de: 'Deutsch', sv: 'Svenska' }, BN = { stjerne: 'Skrædderi', justdry: 'JustDry' };
var SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
IC = { stjerne: SV + '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/></svg>', justdry: SV + '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23"/></svg>' };
var e = function (s) { return C.esc(s) };
var tm = function (t) { var d = new Date(t); return d.toLocaleDateString('da-DK', { day: 'numeric', month: 'short' }) + ' kl. ' + d.toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' }) };
P.init = function (c) { C = c };
function redraw() { var el = document.getElementById('askCard'); if (el) el.outerHTML = P.card() }
async function load() { if (S.load) return; S.load = true; var r = await C.db.rpc('review_ask_state'); S.load = false; if (r.error) { if (!S.d) S.d = { own: {}, log: [], err: true } } else S.d = r.data; redraw() }
P.card = function () {
  if (!S.d) setTimeout(load, 0);
  var t = S.d && S.d.own && S.d.own[S.biz + '-' + S.lang], L = (S.d && S.d.log) || [], ok = S.biz && S.phone && !S.busy;
  return '<link rel="stylesheet" href="assets/betaling.css?v=41dfb7a9"><div class="bt" id="askCard"><style>#askCard .ph,#askCard select{height:56px;border-radius:16px;min-width:0}#askCard .ph{font-size:20px}#askCard .ar{display:grid;grid-template-columns:minmax(0,1fr) 124px;gap:10px}#askCard select{border:2px solid var(--l);background-color:var(--c);color:var(--ink,#12243A);font-size:16px;font-weight:600;width:100%}#askCard .sg button{min-height:48px;border-radius:14px;border:2px solid var(--l);background:var(--c);color:inherit;font-weight:600;font-size:16px;padding:0 8px}#askCard .sg button[aria-pressed=true]{border-color:var(--g);background:var(--n);color:#fff}#askCard .ap{background:var(--c);border:1px solid var(--l);border-radius:16px;padding:14px 16px;font-size:15px;line-height:1.5;overflow-wrap:anywhere;white-space:pre-line}#askCard .ok2{margin:0;text-align:center;font-weight:600;color:var(--tealInk,#137468)}</style>' +
    '<div class="two" role="group" aria-label="Firma">' + ['stjerne', 'justdry'].map(function (b) { return '<button type="button" class="ch" data-ask="biz" data-b="' + b + '" aria-pressed="' + (S.biz === b) + '">' + IC[b] + BN[b] + '</button>' }).join('') + '</div>' +
    '<div class="ar"><input class="ph" id="askPh" type="tel" inputmode="tel" autocomplete="off" placeholder="Mobilnummer" aria-label="Kundens mobilnummer" value="' + e(S.phone) + '"><select id="askLg" aria-label="Sprog">' + Object.keys(LN).map(function (k) { return '<option value="' + k + '"' + (k === S.lang ? ' selected' : '') + '>' + LN[k] + '</option>' }).join('') + '</select></div>' +
    '<div class="two sg" role="group" aria-label="Tekst"><button type="button" data-ask="n" aria-pressed="' + !S.all + '">Almindelig</button><button type="button" data-ask="a" aria-pressed="' + S.all + '">Alle 3 steder</button></div>' +
    (S.biz ? '<div class="ap">' + (t ? e(S.all ? t.a : t.n) : S.d && S.d.err ? 'Teksten kunne ikke hentes.' : 'Henter …') + '</div>' : '') +
    (S.ask ? '<p class="err" role="alert" style="margin:0">' + e(S.ask) + '</p><div class="two"><button type="button" class="ln" data-ask="no">Nej</button><button type="button" class="ln" data-ask="force">Send alligevel</button></div>'
      : '<button type="button" class="go" data-ask="send"' + (ok ? '' : ' disabled') + '>' + (S.busy ? 'Et øjeblik …' : 'Åbn SMS') + '</button>') +
    (S.msg ? '<p role="status" class="' + (S.bad ? 'err' : 'ok2') + '" style="margin:0">' + e(S.msg) + '</p>' : '') +
    (S.sms ? '<a class="ln" href="' + e(S.sms) + '">Åbn SMS igen</a>' : '') +
    (L.length ? '<details><summary style="cursor:pointer;font-weight:600;padding:6px 0">Senest spurgt</summary><div class="li" style="margin-top:8px">' + L.map(function (x) { return '<div><b>' + e(x.p) + '</b><em class="y">' + (BN[x.b] || '') + '</em><small>' + e(tm(x.s)) + '</small></div>' }).join('') + '</div></details>' : '') + '</div>';
};
function keep() { var a = document.getElementById('askPh'), l = document.getElementById('askLg'); if (a) S.phone = a.value.trim(); if (l) S.lang = l.value }
async function send(force) {
  if (S.busy || !S.biz) return; S.msg = ''; S.bad = false; S.ask = null; S.sms = '';
  if (!S.phone) { S.msg = 'Skriv mobilnummeret først.'; S.bad = true; redraw(); return }
  S.busy = true; redraw();
  var r; try { r = await C.db.rpc('review_ask_own', { p_biz: S.biz, p_phone: S.phone, p_lang: S.lang, p_all: S.all, p_force: !!force }) } catch (x) { r = { error: x } } S.busy = false;
  if (r.error || !r.data) { var m = r.error && r.error.message || ''; S.bad = true; S.msg = /JD:phone/.test(m) ? 'Nummeret er forkert. Dansk: 8 cifre. Udland: start med +.' : 'Det lykkedes ikke. Prøv igen.'; redraw(); return }
  if (r.data.ask) { S.ask = r.data.ask === 'sent' ? 'Kunden blev spurgt om ' + BN[S.biz] + ' ' + tm(r.data.at) + '. Send igen?' : 'Kunden har allerede anmeldt ' + (S.biz === 'stjerne' ? 'skrædderiet' : 'JustDry') + '. Send alligevel?'; redraw(); return }
  S.sms = 'sms:' + r.data.phone + '?&body=' + encodeURIComponent(r.data.msg); S.msg = 'Tryk Send i din SMS-app.'; S.phone = ''; redraw(); load(); location.href = S.sms;
}
P.click = function (b) { keep(); var a = b.dataset.ask;
  if (a === 'biz') { S.biz = b.dataset.b; S.msg = ''; S.sms = ''; S.ask = null; redraw(); if (!S.phone) { var i = document.getElementById('askPh'); if (i) i.focus() } }
  else if (a === 'n' || a === 'a') { S.all = a === 'a'; redraw() } else if (a === 'no') { S.ask = null; redraw() } else if (a === 'send') send(false); else if (a === 'force') send(true) };
document.addEventListener('change', function (ev) { if (ev.target.id === 'askLg') { keep(); redraw() } });
document.addEventListener('input', function (ev) { if (ev.target.id !== 'askPh') return; S.phone = ev.target.value.trim(); S.msg = ''; document.querySelectorAll('#askCard [role=status]').forEach(function (x) { x.remove() }); var b = document.querySelector('#askCard [data-ask=send]'); if (b) b.disabled = !(S.biz && S.phone) });
window.JDAsk = P;
})();
