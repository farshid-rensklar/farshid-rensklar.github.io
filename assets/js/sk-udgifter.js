/* v12.57: 🧾 Udgifter → fars revisor (MIDLERTIDIG – så længe JustDry kører under fars CVR 46637771).
   Helt adskilt fra JustDrys eget Regnskab (regnskab.html / books_*), som er til den dag JustDry får eget CVR.
   Fane i Admin → ✂️ Skrædderi. Kun admin. Den 1. i måneden sender Edge Function sk-udgifter-mail sidste måneds
   fakturaer til fars revisor (sk_udgift_cfg.revisor_email) med kopi til info@justdry.dk. */
(function(){
const U={};let C=null;
const S={loaded:false,loading:false,err:'',rows:[],cfg:{},reports:[],month:new Date().toISOString().slice(0,7),busy:false};
// Faste leverandører (forslag). Ny leverandør skrives bare i feltet.
const KNOWN=[['Anthropic (Claude)',true],['ElevenLabs',true],['GatewayAPI (SMS)',false],['Simply.com (domæner + mail)',false],['Photoroom',true],['Windsor.ai',true],['Buffer',true],['Ole Steffensen (Facebook-grupper)',false],['Mobiltelefon (abonnement)',false]];
const e=s=>C.esc(s);
const monthName=m=>{const [y,mm]=m.split('-');return new Date(+y,+mm-1,15).toLocaleDateString('da-DK',{month:'long',year:'numeric'})};
const fmt=(v,c)=>v==null?'–':(+v).toLocaleString('da-DK',{minimumFractionDigits:2,maximumFractionDigits:2})+(c==='DKK'?' kr.':' '+c);
const prevM=m=>{const [y,mm]=m.split('-').map(Number);const d=new Date(Date.UTC(y,mm-2,1));return d.toISOString().slice(0,7)};
const nextM=m=>{const [y,mm]=m.split('-').map(Number);const d=new Date(Date.UTC(y,mm,1));return d.toISOString().slice(0,7)};
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16));

async function load(){if(S.loading)return;S.loading=true;S.err='';
  let a,b,c;try{[a,b,c]=await Promise.all([C.db.from('sk_udgifter').select('*').order('id').limit(5000),C.db.from('sk_udgift_cfg').select('key,value'),C.db.from('sk_udgift_reports').select('*').order('month',{ascending:false}).limit(24)])}catch(x){S.loading=false;S.err=String(x&&x.message||x);C.rerender();return}
  S.loading=false;const er=a.error||b.error||c.error;
  if(er){S.err=C.friendly(er.message)}else{S.rows=a.data||[];S.cfg={};(b.data||[]).forEach(x=>S.cfg[x.key]=x.value);S.reports=c.data||[];S.loaded=true}
  C.rerender()}
U.init=c=>{C=c};
U.reset=()=>{S.loaded=false};

U.html=()=>{if(!S.loaded&&!S.loading)load();
  let h=`<h3 style="margin:14px 0 4px">🧾 Udgifter → fars revisor</h3><p class="hint" style="margin:0 0 10px">Midlertidig ordning, så længe JustDry kører under fars CVR 46637771. Den 1. i hver måned sendes sidste måneds fakturaer automatisk til fars revisor (kopi til info@justdry.dk). JustDrys eget Regnskab bruges først, når JustDry får sit eget CVR.</p>`;
  if(S.err)return h+`<p class="msg err">Kunne ikke hente: ${e(S.err)}</p>`;
  if(!S.loaded)return h+'<p class="hint">Henter …</p>';
  const rev=S.cfg.revisor_email||'';
  h+=`<form data-skuform="cfg" class="grid" style="gap:8px;margin-bottom:14px"><label>Fars revisor – e-mail<input type="email" name="email" value="${e(rev)}" placeholder="revisor@eksempel.dk" autocomplete="off"></label><label>Navn (valgfrit)<input name="name" value="${e(S.cfg.revisor_name||'')}" maxlength="60" placeholder="fx Lars"></label><button class="btn line sm" type="submit">Gem</button></form>`;
  h+=rev?`<p class="hint" style="margin:-6px 0 12px">✓ Sendes automatisk den 1. ${e(monthName(nextM(new Date().toISOString().slice(0,7))).split(' ')[0])} til <b>${e(rev)}</b>.</p>`:'<p class="msg err" style="margin:-6px 0 12px">Skriv revisorens e-mail – ellers sendes intet.</p>';
  // måned
  const cur=S.rows.filter(r=>r.month.slice(0,7)===S.month);
  const old=prevM(prevM(S.month)),prevNames=[...new Set(S.rows.filter(r=>{const m=r.month.slice(0,7);return m<S.month&&m>=old}).map(r=>r.supplier))];
  const missing=prevNames.filter(n=>!cur.some(r=>r.supplier===n));
  const sent=S.reports.find(r=>r.month.slice(0,7)===S.month);
  h+=`<div style="display:flex;align-items:center;gap:8px;margin:6px 0 10px"><button class="btn line sm" type="button" data-sk="u-m" data-v="${prevM(S.month)}">‹</button><b style="flex:1;text-align:center;text-transform:capitalize">${e(monthName(S.month))}</b><button class="btn line sm" type="button" data-sk="u-m" data-v="${nextM(S.month)}">›</button></div>`;
  if(sent)h+=`<p class="hint" style="margin:0 0 8px">✓ Sendt ${new Date(sent.sent_at).toLocaleString('da-DK',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} til ${e(sent.sent_to)}</p>`;
  if(missing.length)h+=`<p class="msg err" style="margin:0 0 8px">⚠️ Faktura mangler for: ${missing.map(e).join(', ')}</p>`;
  h+=cur.length?`<div class="grid" style="gap:8px">${cur.map(r=>`<div style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;display:flex;gap:10px;align-items:flex-start"><div style="flex:1"><b>${e(r.supplier)}</b>${r.abroad?' <span class="hint">· udland</span>':''}<br><span class="hint">${fmt(r.amount,r.currency)}${r.note?' · '+e(r.note):''}</span><br>${r.file_path?`<a href="#" data-sk="u-open" data-id="${r.id}">📄 Se faktura</a>`:'<span style="color:#B5432F">Faktura mangler</span>'}</div><button class="btn line sm" type="button" data-sk="u-del" data-id="${r.id}" title="Slet">🗑</button></div>`).join('')}</div>`:'<p class="hint">Ingen udgifter denne måned endnu.</p>';
  const tot=cur.filter(r=>r.currency==='DKK').reduce((a,r)=>a+(+r.amount||0),0);
  if(tot)h+=`<p style="margin:8px 0 0"><b>I alt: ${fmt(tot,'DKK')}</b>${cur.some(r=>r.currency!=='DKK')?' + udenlandsk valuta':''}</p>`;
  // ny
  h+=`<form data-skuform="new" class="grid" style="gap:8px;margin-top:14px;border-top:1px solid var(--line);padding-top:12px"><b>+ Ny faktura</b>
  <label>Leverandør<input name="supplier" list="skuList" required maxlength="80" placeholder="fx Anthropic (Claude)"></label><datalist id="skuList">${KNOWN.map(([n])=>`<option value="${e(n)}">`).join('')}${prevNames.filter(n=>!KNOWN.some(k=>k[0]===n)).map(n=>`<option value="${e(n)}">`).join('')}</datalist>
  <div style="display:flex;gap:8px"><label style="flex:1">Beløb inkl. moms<input name="amount" inputmode="decimal" placeholder="999,00"></label><label>Valuta<select name="currency"><option>DKK</option><option>USD</option><option>EUR</option></select></label></div>
  <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="abroad" style="width:auto"> Udenlandsk firma (fx Claude, ElevenLabs)</label>
  <label>Faktura (PDF eller foto)<input type="file" name="file" accept="application/pdf,image/*"></label>
  <label>Note (valgfri)<input name="note" maxlength="300" placeholder="fx abonnement december"></label>
  <p class="hint" id="skuTel" style="display:none;margin:0">📱 Telefon: kun fradrag, hvis du er ansat hos far (fri telefon – du betaler skat af 3.500 kr./år). Spørg fars revisor før du lægger den ind.</p>
  <button class="btn" type="submit">Gem faktura</button><span class="hint" id="skuMsg"></span></form>`;
  h+=`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn line sm" type="button" data-sk="u-test">📧 Send prøve til info@justdry.dk</button>${rev&&cur.length?`<button class="btn line sm" type="button" data-sk="u-send">📨 Send ${e(monthName(S.month))} til revisor nu</button>`:''}</div>`;
  return h};

U.after=root=>{
  const f=root.querySelector('form[data-skuform="new"]');
  if(f){const sup=f.querySelector('[name=supplier]'),ab=f.querySelector('[name=abroad]'),tel=f.querySelector('#skuTel');
    sup.oninput=()=>{const k=KNOWN.find(x=>x[0]===sup.value);if(k)ab.checked=k[1];tel.style.display=/telefon|mobil/i.test(sup.value)?'':'none'};
    f.onsubmit=async ev=>{ev.preventDefault();if(S.busy)return;const F=new FormData(f),msg=f.querySelector('#skuMsg');
      const supplier=String(F.get('supplier')||'').trim();if(!supplier){msg.textContent='Skriv leverandøren';return}
      const raw=String(F.get('amount')||'').trim().replace(/\s|kr\.?/gi,'');const amount=raw?+raw.replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'):null;
      if(raw&&!(amount>=0)){msg.textContent='Beløbet er ikke et tal';return}
      const file=F.get('file');let path=null;S.busy=true;msg.textContent='Gemmer …';
      if(file&&file.size){if(file.size>10*1024*1024){S.busy=false;msg.textContent='Filen er over 10 MB';return}
        const ext=(file.type==='application/pdf'?'pdf':file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg');path='udg/'+uuid()+'.'+ext;
        const up=await C.db.storage.from('sk-udgifter').upload(path,file,{contentType:file.type||undefined});if(up.error){S.busy=false;msg.textContent='Fejl ved upload: '+C.friendly(up.error.message);return}}
      const r=await C.db.from('sk_udgifter').insert({month:S.month+'-01',supplier,amount,currency:F.get('currency')||'DKK',abroad:!!F.get('abroad'),note:String(F.get('note')||'').trim()||null,file_path:path}).select();
      S.busy=false;if(r.error){msg.textContent='Fejl: '+C.friendly(r.error.message);return}
      S.rows.push(r.data[0]);C.toast('✓ Faktura gemt');C.rerender()}}
  const cf=root.querySelector('form[data-skuform="cfg"]');
  if(cf)cf.onsubmit=async ev=>{ev.preventDefault();const F=new FormData(cf),em=String(F.get('email')||'').trim();
    if(em&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){C.toast('E-mailen ser forkert ud',true);return}
    const {error}=await C.db.from('sk_udgift_cfg').upsert([{key:'revisor_email',value:em},{key:'revisor_name',value:String(F.get('name')||'').trim().slice(0,60)}]);
    if(error){C.toast('Fejl: '+C.friendly(error.message),true);return}S.cfg.revisor_email=em;S.cfg.revisor_name=String(F.get('name')||'').trim();C.toast('✓ Gemt');C.rerender()};
};

U.click=async b=>{const a=b.dataset.sk,id=+b.dataset.id;
  if(a==='u-m'){S.month=b.dataset.v;C.rerender();return}
  if(a==='u-open'){const r=S.rows.find(x=>x.id===id);if(!r||!r.file_path)return;const w=window.open('','_blank');const s=await C.db.storage.from('sk-udgifter').createSignedUrl(r.file_path,600);if(s.data&&s.data.signedUrl){if(w)w.location=s.data.signedUrl;else location.href=s.data.signedUrl}else{if(w)w.close();C.toast('Kunne ikke åbne filen',true)}return}
  if(a==='u-del'){const r=S.rows.find(x=>x.id===id);if(!r||!confirm(`Slet «${r.supplier}»? Fakturaen slettes også.`))return;
    const {error}=await C.db.from('sk_udgifter').delete().eq('id',id);if(error){C.toast('Fejl: '+C.friendly(error.message),true);return}
    if(r.file_path)await C.db.storage.from('sk-udgifter').remove([r.file_path]);S.rows=S.rows.filter(x=>x.id!==id);C.toast('Slettet');C.rerender();return}
  if(a==='u-test'||a==='u-send'){if(a==='u-send'&&!confirm(`Send ${monthName(S.month)} til ${S.cfg.revisor_email} nu?`))return;
    b.disabled=true;const r=await C.db.functions.invoke('sk-udgifter-mail',{body:a==='u-send'?{send:true,month:S.month}:{test:true,month:S.month}});b.disabled=false;
    const d=r&&r.data;if(r.error||!d||!d.ok){C.toast('Fejl: '+(d&&(d.reason||d.error)||C.friendly((r.error||{}).message||'')),true);return}
    C.toast(a==='u-send'?`✓ Sendt til ${d.to.join(', ')}`:'✓ Prøve sendt til info@justdry.dk');if(a==='u-send'){S.loaded=false;C.rerender()}return}
};
window.JDSKU=U;
})();
