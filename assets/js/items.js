/* JustDry – ret stykkerne på en ordre (chauffør ved døren og kontoret).
   Prisen regnes altid af databasen (staff_set_items / price_quote) ud fra prislisten – aldrig her.
   Brug: JDItems.html(order, services) giver en <section>; JDItems.attach(root, db, onSaved, toast) gør den levende. */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kr = v => new Intl.NumberFormat('da-DK', { maximumFractionDigits: 0 }).format(v || 0) + '\u00a0kr.';
  // valgfri oversættelse: siden kan sætte window.JD_I18N = { it_h: '…', … } (chaufførappen på dansk, engelsk eller persisk)
  const L = (k, d) => (window.JD_I18N && window.JD_I18N[k]) || d;
  const state = new Map(); // order id -> { lines: Map(serviceId -> qty), services, dirty }

  function linesOf(o) {
    const m = new Map();
    (Array.isArray(o.items) ? o.items : []).forEach(x => { const id = Number(x.id); if (id && x.qty > 0) m.set(id, (m.get(id) || 0) + Number(x.qty)); });
    return m;
  }

  function body(id) {
    const st = state.get(id), sv = st.services;
    const rows = [...st.lines].map(([sid, q]) => {
      const s = sv.find(x => Number(x.id) === sid) || { name: L('it_unknown','Ukendt'), price: 0 };
      const lock = st.addOnly && q <= (st.orig.get(sid) || 0); // chaufføren må kun tilføje – aldrig tælle ned
      return `<li data-sid="${sid}"><span class="n">${esc(s.name)}<small> · ${kr(s.price)}</small></span>
        <span class="qty"><button type="button" data-d="-1" ${lock ? 'disabled' : ''} aria-label="${L('it_less','Færre')} ${esc(s.name)}">−</button><b>${q}</b><button type="button" data-d="1" aria-label="${L('it_more','Flere')} ${esc(s.name)}">＋</button></span></li>`;
    }).join('');
    const cats = [...new Set(sv.map(s => s.category))];
    const opts = cats.map(c => `<optgroup label="${esc(c)}">${sv.filter(s => s.category === c).map(s => `<option value="${Number(s.id)}" ${Number(s.id) === st.pick ? 'selected' : ''}>${esc(s.name)} – ${kr(s.price)}</option>`).join('')}</optgroup>`).join('');
    return `<ul class="it-list">${rows || `<li class="empty">${L('it_none','Ingen stykker endnu')}</li>`}</ul>
      <div class="it-add"><select aria-label="${L('it_pick','Vælg stykke')}">${opts}</select><button type="button" class="it-plus">＋ ${L('it_add','Tilføj')}</button></div>
      <p class="it-sum" aria-live="polite"></p>
      ${st.free ? '' : `<button type="button" class="it-save" ${st.dirty ? '' : 'disabled'}>${L('it_save','Gem ændringer')}</button>`}`;
  }

  function html(o, services, opt) {
    const id = Number(o.id), addOnly = !!(opt && opt.addOnly);
    // Privé med strygning: 99 kr./kg. Kun visning – den rigtige pris sættes af databasen (settings.prive_wash_price)
    if (opt && opt.free && opt.iron) services = (services || []).map(s => s.code === 'wash-fold' ? { ...s, name: 'Vask & strygning (pr. kg)', price: 99 } : s);
    const prev = state.get(id);
    state.set(id, { lines: prev && prev.dirty ? prev.lines : linesOf(o), orig: linesOf(o), addOnly, free: !!(opt && opt.free), services: services || [], dirty: prev ? prev.dirty : false, pick: prev ? prev.pick : null });
    return `<section class="items-ed" data-items="${id}"><h3>${L('it_h','Stykker & pris')}</h3>
      ${addOnly ? `<p class="hint"><b>${L('it_addonly','Du kan kun tilføje stykker – ikke fjerne. Er der fejl, så ring til kontoret.')}</b></p>` : ''}
      ${opt && opt.free ? '' : `<p class="hint">${L('it_hint','Lægger kunden mere i posen, så tilføj det her. Prisen regnes automatisk efter prislisten, og kunden kan se den nye liste på sin ordreside.')}</p>`}
      <div class="it-body">${body(id)}</div></section>`;
  }

  async function quote(db, sec, id) {
    const st = state.get(id), p = sec.querySelector('.it-sum');
    const items = [...st.lines].map(([sid, qty]) => ({ id: sid, qty }));
    if (!items.length) { p.textContent = L('it_min','Tilføj mindst ét stykke.'); return; }
    const { data, error } = await db.rpc('price_quote', { p_items: items, p_code: null });
    if (error || !data) { p.textContent = ''; return; }
    if (st.free) { p.innerHTML = `${data.count} ${L('it_pcs','stk.')} · <b>${kr(data.subtotal)}</b>`; return; } // Privé: ingen gebyr, intet minimum
    p.innerHTML = `${data.count} ${L('it_pcs','stk.')} · ${kr(data.subtotal)}${data.delivery_fee ? ` + ${L('it_fee','levering')} ${kr(data.delivery_fee)}` : ''} = <b>${kr(data.total)}</b>${st.dirty ? ` <small>(${L('it_unsaved','ikke gemt')})</small>` : ''}<br><small>${L('it_code','En eventuel rabatkode trækkes fra, når der gemmes.')}</small>`;
  }

  function redraw(db, sec, id) { sec.querySelector('.it-body').innerHTML = body(id); quote(db, sec, id); }

  function attach(root, db, onSaved, toast) {
    root.querySelectorAll('[data-items]').forEach(sec => quote(db, sec, Number(sec.dataset.items)));
    if (root.__jdItems) return; root.__jdItems = true;
    root.addEventListener('click', async e => {
      const sec = e.target.closest('[data-items]'); if (!sec) return;
      const id = Number(sec.dataset.items), st = state.get(id); if (!st) return;
      const d = e.target.closest('button[data-d]');
      if (d) {
        const sid = Number(d.closest('li').dataset.sid), q = (st.lines.get(sid) || 0) + Number(d.dataset.d);
        if (st.addOnly && q < (st.orig.get(sid) || 0)) return;
        if (q <= 0) st.lines.delete(sid); else st.lines.set(sid, Math.min(q, 50));
        st.dirty = true; redraw(db, sec, id); return;
      }
      if (e.target.closest('.it-plus')) {
        const sid = Number(sec.querySelector('.it-add select').value); if (!sid) return;
        st.pick = sid;
        st.lines.set(sid, Math.min((st.lines.get(sid) || 0) + 1, 50)); st.dirty = true; redraw(db, sec, id); return;
      }
      const save = e.target.closest('.it-save');
      if (save) {
        const items = [...st.lines].map(([sid, qty]) => ({ id: sid, qty }));
        if (!items.length) { toast && toast(L('it_min1','Der skal være mindst ét stykke.'), true); return; }
        save.disabled = true; save.textContent = L('it_saving','Gemmer …');
        const { data, error } = await db.rpc('staff_set_items', { p_id: id, p_items: items });
        if (error) {
          save.disabled = false; save.textContent = L('it_save','Gem ændringer');
          const m = /JD:(\w+)/.exec(error.message || '') || [];
          toast && toast(m[1] === 'paid' ? L('it_paid','Ordren er betalt – kan ikke ændres.') : m[1] === 'state' ? L('it_state','Ordren kan ikke ændres i denne status.') : m[1] === 'only_add' ? L('it_only_add','Du kan kun tilføje stykker – ikke fjerne.') : m[1] === 'forbidden' ? L('it_forbidden','Du har ikke adgang til denne ordre.') : L('it_err','Kunne ikke gemme:') + ' ' + (error.message || ''), true);
          return;
        }
        st.dirty = false; toast && toast(`${L('it_saved','Gemt ✓ Ny pris:')} ${kr(data.total)}`);
        onSaved && onSaved(id, data);
      }
    });
  }

  /* Gemmer, hvis noget er ændret (Privé: «Send til kunden» gemmer selv først) */
  async function save(db, id) {
    const st = state.get(Number(id)); if (!st || !st.dirty) return null;
    const r = await db.rpc('staff_set_items', { p_id: Number(id), p_items: [...st.lines].map(([sid, qty]) => ({ id: sid, qty })) });
    if (!r.error) { st.dirty = false; st.orig = new Map(st.lines); }
    return r.error || null;
  }

  window.JDItems = { html, attach, save, reset: id => state.delete(Number(id)) };
})();
