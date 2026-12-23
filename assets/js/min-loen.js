/* 💰 Min løn – kun admin. Alt regnes i databasen (rpc min_loen), kørebogen skrives hver nat af funktionen «koerebog».
   Måneden fryses den 1. og ændres ikke mere. Km-rapporten går til Said (Uniconta): sendes selv, når måneden er lukket. CPR ligger krypteret i Vault og kan ikke læses her. */
(function(){
const P={};let C=null;
const S={cpr:null,m:null,d:{},err:'',edit:null,priser:null,ops:null,alle:false,busy:false};
const MON=['januar','februar','marts','april','maj','juni','juli','august','september','oktober','november','december'];
const e=s=>C.esc(s),k0=n=>Math.round(+n||0).toLocaleString('da-DK'),kr=n=>k0(n)+' kr.',kd=n=>(+n||0).toLocaleString('da-DK',{maximumFractionDigits:2}),km=n=>(+n||0).toLocaleString('da-DK',{maximumFractionDigits:1})+' km';
const cur=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Copenhagen',year:'numeric',month:'2-digit'}).format(new Date()).slice(0,7);
const add=(m,n)=>{const d=new Date(m+'-15T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7)};
const name=m=>MON[+m.slice(5)-1]+' '+m.slice(0,4),day=d=>new Date(d+'T12:00:00').toLocaleDateString('da-DK',{weekday:'short',day:'numeric',month:'short'});
const ERR={'JD:locked':'Måneden er lukket og kan ikke ændres.','JD:input':'Tallet er ikke gyldigt.','JD:state':'Det kan ikke lade sig gøre endnu.'};
const msg=m=>{for(const k in ERR)if(String(m).includes(k))return ERR[k];return C.friendly(m)};
P.init=c=>{C=c};P.reset=()=>{S.d={};S.priser=S.ops=null;S.err=''};
async function load(m){const [{data,error},c]=await Promise.all([C.db.rpc('min_loen',{p_month:m}),C.db.rpc('min_loen_cpr_findes')]);S.cpr=c.error?null:c.data;if(error)S.err=msg(error.message);else{S.d[m]=data;S.err=''}C.rerender()}
async function fn(body){const {data,error}=await C.db.functions.invoke('koerebog',{body});if(error){let w='';try{const j=await error.context.json();w=j.why||j.error}catch(_){}throw new Error(w||error.message)}return data}
const row=(a,b,s,c)=>`<div class="r${c?' '+c:''}"><span>${a}${s?`<small>${s}</small>`:''}</span><b>${b}</b></div>`;
const css=`<style>.ml{max-width:640px}.ml .card{margin-top:12px}.ml h2{margin-bottom:6px}.ml .mn{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px}.ml .mn b{font-size:17px;text-align:center}.ml .mn .btn{min-width:44px;padding:0}
.ml .big{background:var(--navy);color:#fff;border-radius:16px;padding:18px}.ml .big span{font-size:14px;color:#C9D4DF}.ml .big b{display:block;font-size:36px;letter-spacing:-.02em;line-height:1.2;font-variant-numeric:tabular-nums}
.ml .r{display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-top:1px solid var(--line);line-height:1.4}.ml .r:first-of-type{border-top:0}.ml .r b{white-space:nowrap;font-weight:500;font-variant-numeric:tabular-nums}.ml .r small{display:block;color:var(--soft);font-size:13px}
.ml .r.sum span,.ml .r.sum b{font-weight:700}.ml .r.sum{border-top:2px solid var(--line)}.ml .r.plus b{color:var(--tealInk)}.ml .note{border-radius:12px;padding:10px 12px;margin-top:10px;background:light-dark(#FDF1E7,#3A2A1C);font-size:14px}
.ml details summary{cursor:pointer;min-height:42px;display:flex;align-items:center;justify-content:space-between;gap:10px}.ml .card>details{border-top:1px solid var(--line);padding:4px 0}.ml details .pill{flex:none}.ml details .t{font-size:13.5px;padding:5px 0;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:10px}.ml .acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center}.ml .acts input[type=number]{width:84px;flex:1 1 84px;max-width:120px}
.ml .ed{display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:6px 10px;align-items:center;font-size:14px}.ml .ed input{text-align:right}</style>`;
P.html=function(){
  const m=S.m||(S.m=cur()),d=S.d[m];
  let h=css+`<div class="ml"><div class="head"><div><h1>💰 Min løn</h1><p>Regnes automatisk fra den 1. til sidste dag i måneden.</p></div></div>
  <div class="mn"><button class="btn line" type="button" data-ml="prev" aria-label="Forrige måned">‹</button><b>${name(m)[0].toUpperCase()+name(m).slice(1)}</b><button class="btn line" type="button" data-ml="next" aria-label="Næste måned" ${m>=add(cur(),1)?'disabled':''}>›</button></div>`;
  if(S.err)return h+`<p class="note" role="alert">${e(S.err)} <button class="btn line sm" type="button" data-ml="igen">Prøv igen</button></p></div>`;
  if(!d){if(!S.busy){S.busy=true;load(m).finally(()=>S.busy=false)}return h+'<p class="hint" style="margin-top:14px">Henter …</p></div>'}
  const neg=v=>v?'−'+k0(v):'0',tjek=d.dage.filter(x=>x.status==='tjek'&&!d.lukket);
  h+=`<div class="big" style="margin-top:12px"><span>${d.lukket?'Tag fra din far':d.startet?'Til dig indtil nu':'Begynder mandag 4. januar'}</span><b>${kr(d.i_alt)}</b><span>${d.startet?`Efter dine arbejdsudgifter: ${kr(d.efter_egne)}`:'Tallene kommer selv, når du går i gang.'}</span>${d.lukket?`<br><span>🔒 Måneden er lukket og ændres ikke</span>`:''}</div>`;
  const w=[];
  if(tjek.length)w.push(`🚗 ${tjek.length} dag(e) i kørebogen mangler dit «ja». Se under Kørebog.`);
  if(d.km_mangler_dage.length)w.push(`🚗 Kørslen er ikke beregnet endnu for ${d.km_mangler_dage.map(x=>day(x)).join(', ')}.`);
  const B=d.biler||[],bilAf=x=>(d.dag_bil||{})[x.dag]||(B.filter(b=>b.plade).length===1?B.find(b=>b.plade).id:null),kørt=d.dage.filter(x=>x.ture.length);
  if(!B.some(b=>b.plade))w.push('Bilens nummerplade mangler. Den skal stå i rapporten til Said.');
  B.filter(b=>!b.plade&&kørt.some(x=>bilAf(x)===b.id)).forEach(b=>w.push(`Nummerpladen til ${e(b.navn)} mangler. Skriv den under Kørebog.`));
  const udenBil=kørt.filter(x=>!bilAf(x));if(udenBil.length&&!d.km_sendt)w.push(`🚗 Vælg bil for ${udenBil.map(x=>day(x.dag)).join(', ')} under Kørebog.`);
  if(S.cpr===false)w.push('Dit CPR-nummer mangler. Skat kræver, at det står på kørselsafregningen. Skriv det under Kørebog.');
  if(d.mangler.length)w.push('Eqbals pris mangler for: '+d.mangler.map(e).join(', ')+'. Den er ikke trukket fra endnu.');
  if(d.ekspres_mangler)w.push('Eqbals ekspres-pris mangler. Ekspres er regnet med hans normale pris.');
  if(d.sats_mangler)w.push('Statens km-sats for året mangler. Sidste kendte sats er brugt.');
  if(d.hjemdage>=50)w.push(`Hjem ↔ renseri er kørt ${d.hjemdage} dage på 12 måneder. Efter 60 dage kan turen være almindelig arbejdsvej uden skattefri km-penge. Spørg Said.`);
  if(w.length)h+=w.map(x=>`<p class="note">${x}</p>`).join('');
  h+=`<div class="card"><h2>Sådan bliver tallet til</h2>${row('Løn efter skat',k0(d.netto),d.brutto?`${kr(d.brutto)} før skat, ATP og AM-bidrag`:'')}${row('Kilometerpenge, uden skat',k0(d.kmkr),`${km(d.km)} × ${kd(d.sats)} kr.`)}${row('Overskud efter skat',k0(Math.max(0,d.overskud)),d.overskud<0?`Underskud på ${kr(-d.overskud)} dækkes af firmaet`:'Skøn. Said skal sige, hvordan det må udbetales')}${row('I alt',kr(d.i_alt),'','sum')}${d.ferie?`<p class="hint">Desuden sparer du ca. ${kr(d.ferie)} op i feriepenge (før skat). Dem får du, når du holder ferie.</p>`:''}</div>
  <div class="card"><h2>Månedens regnskab</h2>${row(`Salg, ${d.n} ${d.n===1?'ordre':'ordrer'}`,k0(d.salg))}${d.refunderet?row('Betalt tilbage til kunder',neg(d.refunderet)):''}${row('Moms af salget',neg(d.moms_salg))}${row('Til Eqbal',neg(d.eqbal),d.eqbal_faktura!=null?`Hans faktura. Prislisten siger ${kr(d.eqbal_liste)}`:'Efter prislisten, inkl. moms')}${row('Moms retur fra Eqbals faktura','+'+k0(d.moms_retur),'','plus')}${row('Kortgebyr',neg(d.kortgebyr),d.gebyr_rigtigt?'Rigtigt tal fra Stripe':'Stripe, skøn')}${row(`SMS til kunder, ${d.sms_n||0} stk.`,neg(d.sms),'Prisen pr. SMS er et skøn')}${d.andre?row('Andre udgifter',neg(d.andre),'Fra Regnskab, uden moms'):''}${row('Din løn inkl. feriepenge og ATP',neg(d.loenkost))}${row('Dine kilometerpenge',neg(d.kmkr))}${row(`Skat af overskud (${kd(d.firmaskat_pct)} %, skøn)`,neg(d.skat))}${row('Overskud efter skat',k0(d.overskud),'','sum')}</div>`;
  const os=S.alle?d.ordrer:d.ordrer.slice(0,5);
  h+=`<div class="card"><h2>Alle ordrer</h2>${os.map(o=>row(`#${o.id}${o.ekspres?' ekspres':''} · ${e(o.tekst||'ikke talt endnu')}`,k0(o.salg),`${day(o.dag)} · Eqbal ${kd(o.eqbal)} kr.${o.bon?' (bon)':''}`)).join('')||'<p class="hint">Ingen ordrer endnu.</p>'}${d.ordrer.length>5?`<div class="acts"><button class="btn line sm" type="button" data-ml="alle">${S.alle?'Vis færre':'Vis alle '+d.ordrer.length}</button></div>`:''}</div>`;
  h+=`<div class="card"><h2>🚗 Kørebog</h2><p class="hint" style="margin:0 0 6px">Skrives selv hver nat ud fra dine stop, Start i chauffør-appen og fotos af km-tælleren.</p>
  ${d.dage.map(x=>`<details${x.status==='tjek'&&!d.lukket?' open':''}><summary><span><b>${day(x.dag)}</b> · ${km(x.km)}${B.length>1&&bilAf(x)?` · ${e(B.find(b=>b.id===bilAf(x)).navn)}`:''}${x.start?` · ${x.start}–${x.slut||''}`:''}</span><span class="pill ${x.status==='tjek'?'new':'ok'}">${x.status==='tjek'?(d.lukket?'Ikke med':'Tjek'):x.status==='ok'?'Km-tæller ✓':'Bekræftet ✓'}</span></summary>
    ${x.note?`<p class="hint" style="margin:0 0 6px">${e(x.note)}</p>`:''}${x.ture.map(t=>`<div class="t"><span>${e(t.fra)} → ${e(t.til)}<br><small class="hint" style="margin:0">${e(t.formaal)}</small></span><span style="white-space:nowrap;flex:none">${km(t.km)}</span></div>`).join('')}
    ${B.length>1&&!d.km_sendt?`<div class="acts" role="group" aria-label="Bil den dag"><span class="hint" style="margin:0">Bil:</span>${B.map(b=>`<button class="btn sm${bilAf(x)===b.id?'':' line'}" type="button" data-ml="dagbil" data-d="${x.dag}" data-b="${b.id}" aria-pressed="${bilAf(x)===b.id}">${e(b.navn)}</button>`).join('')}</div>`:''}
    ${x.status==='tjek'&&!d.lukket?`<div class="acts"><button class="btn sm" type="button" data-ml="dagok" data-d="${x.dag}">Ja, jeg kørte den rute</button><input type="number" inputmode="decimal" min="0" max="1500" step="0.1" aria-label="Kørte kilometer" placeholder="km"><button class="btn line sm" type="button" data-ml="dagkm" data-d="${x.dag}">Brug mine km</button></div>`:''}</details>`).join('')||'<p class="hint">Ingen kørsel endnu.</p>'}
  <p class="hint" style="margin:10px 0 0">Fotoet af km-tælleren viser selv, hvilken bil du kører i.</p>
  ${B.map(b=>`<form class="acts" data-mlform="bil" data-b="${b.id}"><label style="flex:1 1 150px">Nummerplade · ${e(b.navn)}<input name="bil" maxlength="10" autocomplete="off" value="${e(b.plade||'')}" style="width:100%;text-transform:uppercase"></label><button class="btn line" type="submit" style="align-self:end">Gem</button></form>`).join('')}
  <form class="acts" data-mlform="cpr"><label style="flex:1 1 150px">Dit CPR-nummer${S.cpr?' (gemt ✓)':''}<input name="cpr" type="password" inputmode="numeric" autocomplete="off" maxlength="11" placeholder="${S.cpr?'••••••-••••':'10 cifre'}" style="width:100%"></label><button class="btn line" type="submit" style="align-self:end">Gem</button></form>
  <div class="acts"><button class="btn line" type="button" data-ml="pdf" ${d.km>0?'':'disabled'}>Se rapporten</button>${d.km_sendt?`<span class="pill ok">Sendt til Said ${new Date(d.km_sendt).toLocaleDateString('da-DK')}</span>`:d.lukket&&d.km>0?`<button class="btn" type="button" data-ml="send">Send til Said</button>`:''}</div>
  <p class="hint">CPR gemmes krypteret og bruges kun på rapporten. Rapporten sendes selv til Said, når måneden er lukket (normalt den 1.).</p>${d.km_fejl?`<p class="note">${e(d.km_fejl)}</p>`:''}</div>`;
  h+=`<div class="card"><h2>Dine arbejdsudgifter</h2><form data-mlform="udg">${d.udgifter.map(u=>`<div class="ed" style="margin-top:6px"><span>${e(u.name)}</span><input type="number" min="0" step="0.01" name="u${u.id}" value="${+u.amount}" aria-label="${e(u.name)}"></div>`).join('')}<div class="ed" style="margin-top:6px"><input name="ny" maxlength="60" placeholder="Ny udgift" style="text-align:left" aria-label="Ny udgift"><input type="number" min="0" step="0.01" name="nyb" placeholder="kr." aria-label="Beløb"></div>${row('I alt pr. måned',kr(d.egne),'Skriv 0 for at fjerne en udgift','sum')}<button class="btn line sm" type="submit">Gem</button></form></div>`;
  h+=`<details class="card" data-mlopen="priser"${S.edit==='priser'?' open':''}><summary><b>Eqbals priser og satser</b></summary>${S.priser?`<form data-mlform="priser"><p class="hint">Inkl. moms. Tom = mangler.</p><div class="ed">${S.priser.map(x=>`<span>${e(x.name)}</span><input type="number" min="0" step="0.01" name="p${x.id}" value="${x.cost==null?'':+x.cost}" aria-label="${e(x.name)}">`).join('')}</div><h2 style="margin-top:14px">Satser</h2><div class="ed">${S.ops.map(x=>`<span>${e(x.label)}</span><input name="o_${e(x.key)}" value="${e(x.value)}" aria-label="${e(x.label)}">`).join('')}</div><div class="acts"><button class="btn" type="submit">Gem</button></div></form>`:'<div class="acts"><button class="btn line sm" type="button" data-ml="priser">Vis og ret</button></div>'}</details>`;
  return h+'</div>';
};
async function done(p,t){const {error}=await p;if(error)throw error;if(t)C.toast(t)}
const again=()=>{S.d={};C.rerender()};
P.click=async function(b){const a=b.dataset.ml,m=S.m;
  if(a==='prev'||a==='next'){S.m=add(m,a==='prev'?-1:1);S.alle=false;S.err='';C.rerender();return}
  if(a==='igen'){S.err='';again();return}
  if(a==='alle'){S.alle=!S.alle;C.rerender();return}
  b.disabled=true;
  try{
    if(a==='priser'){const [s,p,o]=await Promise.all([C.db.from('services').select('id,name,sort').order('sort'),C.db.from('renseri_priser').select('service_id,cost'),C.db.from('min_loen_ops').select('*').not('label','is',null).order('sort')]);
      for(const x of [s,p,o])if(x.error)throw x.error;const c={};p.data.forEach(x=>c[x.service_id]=x.cost);S.priser=s.data.map(x=>({...x,cost:c[x.id]??null}));S.ops=o.data;S.edit='priser';C.rerender();return}
    if(a==='dagok'||a==='dagkm'){let k=null;if(a==='dagkm'){k=parseFloat(b.parentNode.querySelector('input').value);if(!(k>=0)){C.toast('Skriv kilometer først',true);b.disabled=false;return}}
      await done(C.db.rpc('kb_day_ok',{p_day:b.dataset.d,p_km:k}),'Gemt');again();return}
    if(a==='dagbil'){await done(C.db.rpc('kb_day_bil',{p_day:b.dataset.d,p_bil:b.dataset.b}),'Gemt');again();return}
    if(a==='pdf'){const r=await fn({action:'pdf',month:m}),u=URL.createObjectURL(new Blob([Uint8Array.from(atob(r.pdf),c=>c.charCodeAt(0))],{type:'application/pdf'})),l=document.createElement('a');l.href=u;l.download=r.name;l.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
    if(a==='send'){if(!confirm('Send kilometer-rapporten for '+name(m)+' til Said (Uniconta)?')){b.disabled=false;return}await fn({action:'send',month:m});C.toast('Sendt til Said');again();return}
  }catch(x){C.toast(msg(x.message),true)}
  b.disabled=false;
};
P.submit=async function(f){const k=f.dataset.mlform,b=f.querySelector('[type=submit]'),v=n=>f.elements[n].value.trim();b.disabled=true;
  try{
    if(k==='bil'){const z=v('bil').toUpperCase().replace(/[\s-]/g,'');if(z&&!/^[A-Z0-9ÆØÅ]{2,7}$/.test(z)){C.toast('Nummerpladen skrives fx AB12345',true);b.disabled=false;return}await done(C.db.from('biler').update({plade:z||null}).eq('id',f.dataset.b),'Gemt')}
    if(k==='cpr'){const z=v('cpr').replace(/\D/g,'');if(z.length!==10){C.toast('Et CPR-nummer har 10 cifre',true);b.disabled=false;return}await done(C.db.rpc('min_loen_cpr_gem',{p_cpr:z}),'Gemt')}
    if(k==='udg'){for(const u of S.d[S.m].udgifter){const n=+v('u'+u.id)||0;if(n!==+u.amount)await done(C.db.from('min_loen_udgifter').update(n?{amount:n}:{active:false}).eq('id',u.id))}
      if(v('ny')&&+v('nyb')>0)await done(C.db.from('min_loen_udgifter').insert({name:v('ny'),amount:+v('nyb')}));C.toast('Gemt')}
    if(k==='priser'){const p=S.priser.filter(x=>{const z=v('p'+x.id);return (z===''?null:+z)!==(x.cost==null?null:+x.cost)}).map(x=>({service_id:x.id,cost:v('p'+x.id)===''?null:+v('p'+x.id),updated_at:new Date().toISOString()}));
      const o=[];for(const x of S.ops){let z=v('o_'+x.key);if(x.key!=='foerste_dag'&&x.key!=='km_modtager'){z=z.replace(',','.');if(!(x.key==='ekspres_faktor'&&z==='')&&!(z!==''&&+z>=0)){C.toast('Ikke et tal: '+x.label,true);b.disabled=false;return}}
        else if(x.key==='foerste_dag'&&!/^\d{4}-\d{2}-\d{2}$/.test(z)){C.toast('Dato skrives 2027-01-04',true);b.disabled=false;return}if(z!==x.value)o.push([x.key,z])}
      if(p.length)await done(C.db.from('renseri_priser').upsert(p));for(const [q,z] of o)await done(C.db.from('min_loen_ops').update({value:z}).eq('key',q));S.priser=null;S.edit=null;C.toast('Gemt')}
    again();
  }catch(x){C.toast(msg(x.message),true)}
  b.disabled=false;
};
window.JDLoen=P;
})();
