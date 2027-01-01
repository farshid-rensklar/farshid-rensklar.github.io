/* JustDry – foto i fuld skærm på ordresiden (Farshid 24. dec 2026).
   Tryk på et foto i «Dit tøj», «Fundet i lommerne» eller vægten → fuld skærm; ‹ ›, stryg, ×, Esc og telefonens tilbage-knap. */
(function () {
  var L = { da: ['Luk', 'Forrige', 'Næste'], en: ['Close', 'Previous', 'Next'], de: ['Schließen', 'Zurück', 'Weiter'], sv: ['Stäng', 'Föregående', 'Nästa'] };
  var T = L[(document.documentElement.lang || 'da').slice(0, 2)] || L.da;
  var BOX = '#gBox,#pkImg,#wImg';
  var st = document.createElement('style');
  st.textContent = '.lbx{position:fixed;inset:0;z-index:2147483000;background:#040c16;display:grid;place-items:center;padding:calc(66px + env(safe-area-inset-top)) 12px calc(62px + env(safe-area-inset-bottom))}' +
    '.lbx img{max-width:100%;max-height:100%;min-height:0;object-fit:contain;border-radius:6px;touch-action:pinch-zoom;user-select:none}' +
    '.lbx button{position:absolute;width:48px;height:48px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(7,29,50,.8);color:#fff;font-size:28px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0}' +
    '.lbx-x{top:calc(10px + env(safe-area-inset-top));right:12px}.lbx-p{left:10px;top:50%;transform:translateY(-50%)}.lbx-n{right:10px;top:50%;transform:translateY(-50%)}' +
    '.lbx-c{position:absolute;bottom:calc(18px + env(safe-area-inset-bottom));left:12px;right:12px;text-align:center;color:#C9D4DF;font-size:15px;margin:0}html.lbx-on{overflow:hidden}' +
    '#gBox img,#pkImg img,#wImg img{cursor:zoom-in}';
  document.head.appendChild(st);
  function cap(im) {
    var f = im.closest('figure'), c = f && f.querySelector('figcaption'); if (!c) return '';
    return (c.firstChild && c.firstChild.textContent || '').trim();
  }
  function open(P, k, back) {
    if (document.querySelector('.lbx')) return;
    var d = document.createElement('div'); d.className = 'lbx'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<img alt=""><button type="button" class="lbx-x">×</button>' + (P.length > 1 ? '<button type="button" class="lbx-p">‹</button><button type="button" class="lbx-n">›</button>' : '') + '<p class="lbx-c" aria-live="polite"></p>';
    var im = d.querySelector('img'), x = d.querySelector('.lbx-x'), c = d.querySelector('.lbx-c'), p = d.querySelector('.lbx-p'), n = d.querySelector('.lbx-n'), pushed = false, x0 = null;
    x.setAttribute('aria-label', T[0]);
    function show(i) { k = (i + P.length) % P.length; im.src = P[k].src; im.alt = P[k].cap; c.textContent = [P[k].cap, P.length > 1 ? (k + 1) + ' / ' + P.length : ''].filter(Boolean).join(' · ') }
    function gone() { d.remove(); document.removeEventListener('keydown', key); window.removeEventListener('popstate', gone); document.documentElement.classList.remove('lbx-on'); pushed = false; if (back && back.isConnected) back.focus({ preventScroll: true }) }
    function close() { if (pushed) history.back(); else gone() }
    function key(e) {
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft' && p) show(k - 1); else if (e.key === 'ArrowRight' && n) show(k + 1);
      else if (e.key === 'Tab') { var b = [].slice.call(d.querySelectorAll('button')), i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus() }
    }
    x.onclick = close; d.addEventListener('click', function (e) { if (e.target === d) close() });
    if (p) { p.setAttribute('aria-label', T[1]); n.setAttribute('aria-label', T[2]); p.onclick = function () { show(k - 1) }; n.onclick = function () { show(k + 1) };
      d.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null }, { passive: true });
      d.addEventListener('touchmove', function (e) { if (e.touches.length > 1) x0 = null }, { passive: true });
      d.addEventListener('touchend', function (e) { if (x0 === null) return; var m = e.changedTouches[0].clientX - x0; x0 = null; if (window.visualViewport && visualViewport.scale > 1.05) return; if (Math.abs(m) > 45) show(k + (m < 0 ? 1 : -1)) }, { passive: true }) }
    document.addEventListener('keydown', key);
    try { history.pushState({ lbx: 1 }, ''); pushed = true; window.addEventListener('popstate', gone) } catch (_) {}
    document.documentElement.classList.add('lbx-on'); document.body.appendChild(d); show(k); x.focus({ preventScroll: true });
  }
  window.JDFoto = open; /* Min konto (konto.js) åbner fotos med samme visning */
  function start(im) {
    var box = im.closest(BOX), A = [].slice.call(box.querySelectorAll('img'));
    open(A.map(function (i) { return { src: i.src, cap: cap(i) } }), A.indexOf(im), im.closest('a') || im);
  }
  document.addEventListener('click', function (e) {
    var t = e.target, box = t.closest && t.closest(BOX); if (!box || e.ctrlKey || e.metaKey) return;
    var im = t.closest('img') || (t.closest('a') && t.closest('a').querySelector('img')); if (!im) return;
    e.preventDefault(); start(im);
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('#gBox img')) { e.preventDefault(); start(e.target) }
  });
})();
