/* Ordrer dag for dag (Farshid 24. dec 2026): nyeste øverst, stablede fotos, fire trin med tid og «hvor er tøjet nu».
   Kun visning – intet gemmes herfra. Tryk på fotos → alle fotos; tryk på kortet → hele ordren. */
(function(){
const P={},S={days:{},ph:{},info:{},n:14,url:{},at:0,busy:false};let C=null;
const e=s=>C.esc(s),DK='Europe/Copenhagen',DAY=864e5;
const day=v=>new Intl.DateTimeFormat('sv-SE',{timeZone:DK}).format(new Date(v));
const tm=v=>new Date(v).toLocaleTimeString('da-DK',{hour:'2-digit',minute:'2-digit',timeZone:DK});
const sd=d=>new Date(d+'T12:00:00').toLocaleDateString('da-DK',{day:'numeric',month:'short'});
const add=(d,n)=>day(new Date(d+'T12:00:00Z').getTime()+n*DAY);
const PL={renseri:'Fredensborg',skov:'Skovlunde',farum:'Farum'},WHY={not_ready:'ikke klar endnu',stain:'pletten sidder der endnu',lost:'væk',other:'andet'};
const RANK={hentet:1,'i rens':2,klar:2,leveret:4};
const clock=v=>(String(v||'').match(/\d{1,2}[.:]\d{2}/)||[''])[0].replace(':','.').padStart(5,'0');
const key=o=>o.d+' '+o.h+' '+(o.c||'');
const newest=(a,b)=>key(a)<key(b)?1:-1;
const EQ=['Hentet','Til Eqbal','Fra Eqbal','Leveret'],TP=['Hentet','Til Farum','Fra Farum','Leveret'],SK=['Hentet','Syes','Syet','Leveret'];
const when=v=>sd(day(v))+' kl. '+tm(v);
const reach=(n,at)=>{at.forEach((v,i)=>{if(v)n=Math.max(n,i+1)});return n};
/* Alle ordretyper laves om til samme slags kort: d/h = dag og klokkeslæt, n = trin nået (0–4), at = tiderne, w = [farve, tekst] */
const G=()=>{const m=new Map();C.D.garments.forEach(g=>{const l=m.get(g.order_id);l?l.push(g):m.set(g.order_id,[g])});const p=new Map();C.D.gphotos.forEach(x=>{const l=p.get(x.garment_id);l?l.push(x.storage_path):p.set(x.garment_id,[x.storage_path])});return {m,p}};
function fromOrder(o,X){
  const g=X.m.get(o.id)||[],all=g.length,got=g.filter(x=>['out_for_delivery','delivered'].includes(x.status)).length,off=o.status==='annulleret';
  const at=[o.picked_up_at,o.renseri_ticket_at||o.cleaning_at,o.fetched_at,o.delivered_at],n=reach(RANK[o.status]||0,at),d=o.picked_up_at?day(o.picked_up_at):String(o.pickup_date||day(o.created_at)).slice(0,10);
  const tp=!!o.split_of||o.renseri_place==='farum'||(Array.isArray(o.items)&&o.items.length>0&&o.items.every(i=>/m²/.test(i.name||''))),main=o.split_of&&C.D.orders.concat(C.D.test||[]).find(x=>x.id===o.split_of); /* tæpper vaskes i Farum, ikke hos Eqbal */
  const late=n===2&&o.renseri_due&&o.renseri_due<C.today();let w,bad=false;
  if(off){const m=o.payment_status==='refunded'?' · pengene er refunderet':o.payment_status==='partially_refunded'?' · delvist refunderet':o.paid?' · betalt, IKKE refunderet':'';
    w=['r','Annulleret'+(o.cancelled_at?' '+when(o.cancelled_at):'')+(n?' · tøjet var hentet':' · før afhentning')+m]}
  else if(n===0)w=['',d<C.today()?'Ikke hentet endnu – dagen er passeret':'Ikke hentet endnu'];
  else if(n===1)w=['y',tp?'I bilen – ikke afleveret i Farum':'I bilen – ikke givet til Eqbal'];
  else if(n===2){const t=(tp?'Hos tæpperenseriet':'Hos Eqbal')+(o.renseri_place?' i '+PL[o.renseri_place]:'')+(o.renseri_ticket?' · seddel '+o.renseri_ticket:'');bad=!!(o.renseri_miss||late||(got&&got<all));
    w=o.renseri_miss?['r',t+' · '+(WHY[o.renseri_miss]||'mangler')]:got&&got<all?['r',t+' · '+(all-got)+' af '+all+' stk. mangler']:late?['r',t+' · ventet tilbage '+sd(o.renseri_due)]:['y',t+' · ikke fået tilbage']}
  else if(n===3)w=['y','I bilen, rent'+(o.delivery_date?' · leveres '+sd(o.delivery_date):' · levering ikke planlagt')];
  else w=['g','Leveret'+(o.delivery_note?' · '+o.delivery_note:'')];
  return {id:String(o.id),no:o.id,t:'o',d,h:o.picked_up_at?tm(o.picked_up_at):clock(o.pickup_slot),c:o.created_at,name:o.name,code:o.tracking_code||'#'+o.id,split:!!o.split_of,tag:o.split_of?'Tæppe'+(main?' fra '+main.tracking_code:''):'',slot:o.pickup_slot,pcs:all,ph:g.flatMap(x=>X.p.get(x.id)||[]).map(x=>'garment-intake|'+x),T:tp?TP:EQ,n,at,w,off,bad,part:n===2&&got?`${got} af ${all}`:'',test:o.is_test};
}
/* Ekspres og hotel: hentes én dag, leveres næste åbne dag (deliver_date). «Til/Fra Eqbal» = chaufførens «Færdig her» i Skovlunde (way_visits) de to dage */
function fromX(x){
  const d2=x.deliver_date||x.for_date,v=dy=>{const r=(C.D.way||[]).find(y=>y.day===dy&&y.key==='skov1');return r&&x.picked_up_at&&new Date(r.at)>=new Date(x.picked_up_at)?r.at:null};
  const back=Number(x.refunded_amount)||0,full=back>0&&back>=(Number(x.amount_paid)||0),off=x.status==='annulleret'||full,at=[x.picked_up_at,v(x.for_date),d2>x.for_date?v(d2):null,x.delivered_at],n=reach(0,at),d=x.picked_up_at?day(x.picked_up_at):x.for_date||day(x.created_at);let w,bad=false;
  if(off)w=['r','Annulleret'+(n?' · tøjet var hentet':' · før afhentning')+(full?' · pengene er refunderet':back?' · delvist refunderet':x.paid?' · betalt, IKKE refunderet':'')];
  else if(x.missed_at&&!n)w=['r','Tøjet var der ikke '+when(x.missed_at)+' – ring til kunden'];
  else if(n===0)w=['',d<C.today()?'Ikke hentet endnu – dagen er passeret':'Ikke hentet endnu · leveres '+sd(d2)];
  else if(n<4){bad=d2<C.today();w=[bad?'r':'y',['','I bilen – ikke givet til Eqbal','Hos Eqbal i Skovlunde · ikke fået tilbage','I bilen, rent'][n]+(bad?' · skulle være leveret ':' · leveres ')+sd(d2)]}
  else w=['g','Leveret'];
  const it=Array.isArray(x.items)?x.items:[];
  return {id:'x'+x.id,t:'x',d,h:x.picked_up_at?tm(x.picked_up_at):'09.00',c:x.created_at,name:[x.first_name,x.last_name].filter(Boolean).join(' '),code:'#E'+x.id,tag:x.hotel?'🏨 Hotel':'⚡ Ekspres',slot:'formiddag',pcs:it.reduce((a,i)=>a+(Number(i.q)||0),0),ph:(x.pickup_photos||[]).concat(x.delivery_photo||[]).map(p=>'express|'+p),T:EQ,n,at,w,off,bad,
    phone:x.phone,place:x.hotel?x.hotel+(x.room?' · vær. '+x.room:''):x.address,items:it.map(i=>i.q+' × '+i.n),total:x.total,paid:x.paid};
}
/* Skrædder: kun online-ordrer, som Farshid har aftalt pris på og bekræftet (24. dec kl. 21.34) – aldrig ubesvarede forespørgsler, aldrig fars butik */
const skOk=k=>['bekraeftet','hentet','i_arbejde','klar','leveret','udleveret'].includes(k.status)||(k.status==='annulleret'&&!!k.bekraeftet_at);
function fromSk(k){
  const off=k.status==='annulleret',done=['leveret','udleveret'].includes(k.status),at=[k.hentet_at,k.i_arbejde_at,k.ready_at,done?k.done_at:null],n=reach({hentet:1,i_arbejde:2,klar:3,leveret:4,udleveret:4}[k.status]||0,at),ok=k.bekraeftet_at||k.created_at,day0=k.pickup_date||day(ok),d=k.hentet_at?day(k.hentet_at):day0,it=k.sk_items||[];
  const w=off?['r','Annulleret'+(n?' · tøjet var hentet':' · før afhentning')+(k.paid?' · betalt':'')]:n===0?['',d<C.today()?'Ikke hentet endnu – dagen er passeret':'Ikke hentet endnu'+(k.pickup_date?'':' · afhentning ikke planlagt')]:n===4?['g','Leveret']:['y',['','I bilen – ikke givet til skrædderen','Hos skrædderen','Syet færdig'+(k.delivery_date?' · leveres '+sd(k.delivery_date):' · levering ikke planlagt')][n]];
  return {id:'k'+k.id,t:'k',d,h:k.hentet_at?tm(k.hentet_at):k.pickup_date?clock(k.pickup_slot):tm(ok),c:ok,name:k.name,code:k.code,tag:'✂️ Skrædder',slot:k.pickup_slot||(k.pickup_date?'':'ikke planlagt'),pcs:it.reduce((a,i)=>a+(Number(i.qty)||1),0),ph:it.flatMap(i=>[i.photo_path].concat(i.extra_paths||[])).concat((k.media||[]).filter(p=>!/\.(mp4|mov|webm)$/i.test(p))).filter(Boolean).map(p=>'skraedder|'+p),T:SK,n,at,w,off,
    phone:k.phone,place:[k.address,[k.postcode,k.city].filter(Boolean).join(' ')].filter(Boolean).join(', '),items:it.map(i=>(i.qty||1)+' × '+i.kind+(i.task?' – '+i.task:'')),total:k.total,paid:k.paid};
}
const extra=()=>(C.D.xp||[]).filter(x=>x.kind!=='callback'&&!x.prive_id).map(fromX).concat((C.D.sk||[]).filter(skOk).map(fromSk));
const build=L=>{const X=G();return L.map(o=>fromOrder(o,X))};
function track(o){
  return `<ol class="ol-t">${o.T.map((t,i)=>{const done=i<o.n,now=!o.off&&i===o.n,v=o.at[i],bad=now&&o.bad;
    const sub=done?(v?(day(v)===o.d?'':sd(day(v))+' ')+tm(v):'uden tid'):now?(i===2&&o.part?o.part:i?'mangler':'venter'):'–';
    return `<li class="${done?'ok':now?(bad?'now bad':'now'):''}"><i aria-hidden="true">${done?'✓':''}</i><b>${t}</b><small>${e(sub)}</small><span class="ol-sr">${done?'færdig':'ikke færdig'}</span></li>`}).join('')}</ol>`}
const tel=p=>{p=String(p||'').replace(/\s/g,'');return p?(p[0]==='+'?p:'+45'+p):''};
/* Ekspres og skrædder har ingen egen ordreside – alt, man skal bruge i telefonen, foldes ud her */
const info=o=>`<div class="ol-x">${o.phone?`<a class="btn sm" href="tel:${e(tel(o.phone))}">📞 Ring ${e(o.phone)}</a>`:''}${o.place?`<p>📍 ${e(o.place)}</p>`:''}${o.items.length?`<p>${o.items.map(e).join('<br>')}</p>`:''}${o.total?`<p><b>${Number(o.total).toLocaleString('da-DK')} kr.</b> · ${o.paid?'betalt':'ikke betalt'}</p>`:''}</div>`;
function card(o){
  const ph=o.ph,n=ph.length,open=S.ph[o.id],more=S.info[o.id];
  const pill=o.off?'<span class="ol-p r">✕ Annulleret</span>':o.n===4?'<span class="ol-p g">✓ Færdig</span>':'';
  const pic=(p,i)=>`<button type="button" class="ol-i" data-ol="big" data-id="${o.id}" data-i="${i}" aria-label="Foto ${i+1} af ${n} i fuld skærm"><img alt="" data-olp="${e(p)}"></button>`;
  const txt=`<b>${e(o.name)}</b><span>${o.tag?`<em class="${o.t}">${o.tag}</em> `:''}${e(o.code)}</span><span>${o.at[0]?'hentet kl. '+tm(o.at[0]):'afhentning '+e(o.slot||'')}${o.pcs?` · ${o.pcs} stk.`:''}</span>`;
  return `<article class="ol-c${o.off?' off':''}" data-olid="${o.id}"><div class="ol-h">
    ${n?`<button type="button" class="ol-s n${Math.min(3,n)}" data-ol="ph" data-id="${o.id}" aria-expanded="${!!open}" aria-label="Vis ${n} foto${n===1?'':'s'}"><img alt="" data-olp="${e(ph[0])}"><i>${n}</i></button>`:'<span class="ol-s no">Intet foto</span>'}
    ${o.t==='o'?`<a class="ol-n" href="#ordrer" data-open="${o.no}">${txt}</a>`:`<button type="button" class="ol-n" data-ol="info" data-id="${o.id}" aria-expanded="${!!more}">${txt}</button>`}
    <span class="ol-e">${pill}${o.test?'<span class="ol-p">🧪 test</span>':''}</span></div>
    ${open?`<div class="ol-g">${ph.map(pic).join('')}</div>`:''}
    <p class="ol-w ${o.w[0]}">${e(o.w[1])}</p>
    ${o.off&&!o.n?'':track(o)}${more&&o.t!=='o'?info(o):''}</article>`}
const label=d=>{const t=C.today(),x=d===t?'I dag':d===add(t,-1)?'I går':d===add(t,1)?'I morgen':'',f=new Date(d+'T12:00:00').toLocaleDateString('da-DK',{weekday:'long',day:'numeric',month:'long'});return [x||f[0].toUpperCase()+f.slice(1),x?f:'']};
function sum(L,past){const c=L.filter(o=>o.off).length,m=past?L.filter(o=>!o.off&&o.n<4).length:0,n=L.filter(o=>!o.split).length;
  return `${n} ordre${n===1?'':'r'}${m?` · <u>${m} ikke færdig${m===1?'':'e'}</u>`:''}${c?` · ${c} annulleret`:''}`}
function sect(k,h,L,def,past,extra){const op=S.days[k]??def;
  return `<section class="ol-d"><button type="button" class="ol-b" data-ol="day" data-k="${k}" data-def="${def?1:0}" aria-expanded="${op}"><span><b>${e(h[0])}</b>${h[1]?`<small>${e(h[1])}</small>`:''}</span><span class="ol-m">${sum(L,past)}</span></button>${op?(L.length?(extra||(x=>x.map(card).join('')))(L):'<p class="ol-0">Ingen ordrer i dag.</p>'):''}</section>`}
const css=`<style>.ol{max-width:760px}.ol-d{margin-top:10px}.ol-b{display:flex;width:100%;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:4px 2px;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.ol-b b{display:block;font-size:18px}.ol-b small{color:var(--soft);font-size:13px}.ol-m{color:var(--soft);font-size:14px;text-align:right}.ol-m::after{content:' ▾'}.ol-b[aria-expanded=true] .ol-m::after{content:' ▴'}.ol-m u{color:var(--warn);text-decoration:none;font-weight:600}
.ol-c{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:10px}.ol-c.off{border-color:var(--err)}.ol-h{display:flex;gap:16px;align-items:center}
.ol-s{position:relative;flex:none;width:68px;height:68px;padding:0;border:0;border-radius:10px;background:var(--tint);cursor:pointer;color:var(--soft)}.ol-s img{width:100%;height:100%;object-fit:cover;border-radius:10px;border:2px solid var(--card);display:block;position:relative;background:var(--line)}
.ol-s.n2,.ol-s.n3{box-shadow:5px -5px 0 -1px var(--soft)}.ol-s.n3{box-shadow:5px -5px 0 -1px var(--soft),6px -6px 0 -1px var(--card),10px -10px 0 -1px var(--soft)}
.ol-s i{font-style:normal;position:absolute;right:-6px;bottom:-6px;min-width:24px;height:24px;padding:0 6px;border-radius:99px;background:var(--navy);color:#fff;border:2px solid var(--card);font:600 13px/20px Inter,system-ui,sans-serif;text-align:center}.ol-s.no{display:grid;place-items:center;text-align:center;font-size:12px;cursor:default;line-height:1.2}
.ol-n{flex:1;min-width:0;display:grid;gap:1px;color:inherit;text-decoration:none;min-height:48px}.ol-n b{font-size:17px;overflow-wrap:anywhere}.ol-n span{color:var(--soft);font-size:14px}button.ol-n{padding:0;border:0;background:none;font:inherit;text-align:left;cursor:pointer;align-content:start}.ol-n em{font-style:normal;font-weight:600;color:light-dark(#8A6A2B,#E9CC88)}.ol-n em.k{color:var(--tealInk)}.ol-x{border-top:1px solid var(--line);margin-top:12px;padding-top:12px;display:grid;gap:8px;justify-items:start}.ol-x p{margin:0;font-size:15px}.ol-e{display:grid;gap:4px;justify-items:end;align-self:start}
.ol-p{border-radius:99px;padding:3px 10px;font-size:13px;font-weight:600;white-space:nowrap;background:var(--tint)}.ol-p.g{background:light-dark(#E7F4E7,#1F3D2A);color:light-dark(#2E7D32,#7FD38A)}.ol-p.r{background:light-dark(#FCEEEE,#3A1F22);color:var(--err)}
.ol-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:14px}.ol-i{padding:0;border:0;background:var(--line);border-radius:10px;aspect-ratio:1;overflow:hidden;cursor:zoom-in}.ol-i img{width:100%;height:100%;object-fit:cover;display:block}
.ol-w{margin:12px 0 0;font-size:15px;font-weight:600}.ol-w.y{color:var(--warn)}.ol-w.r{color:var(--err)}.ol-w.g{color:light-dark(#2E7D32,#7FD38A)}
.ol-t{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));text-align:center}.ol-t li{position:relative;color:var(--soft)}.ol-t li+li::before{content:'';position:absolute;top:13px;right:calc(50% + 17px);width:calc(100% - 34px);height:2px;background:var(--line)}
.ol-t i{display:grid;place-items:center;width:28px;height:28px;margin:0 auto 4px;border-radius:50%;border:2px solid var(--line);font:700 15px/1 Inter,system-ui,sans-serif}.ol-t b{display:block;font-size:13px;font-weight:600}.ol-t small{font-size:12px}
.ol-t .ok{color:var(--ink)}.ol-t .ok i{background:#1E7F52;border-color:#1E7F52;color:#fff}.ol-t li.ok+li.ok::before{background:#1E7F52}.ol-t .now{color:var(--warn)}.ol-t .now i{border-color:var(--warn)}.ol-t .bad{color:var(--err)}.ol-t .bad i{border-color:var(--err)}
.ol-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.ol-0{color:var(--soft);margin:4px 2px 12px}.ol-k{font-size:14px;color:var(--soft);margin:14px 2px 8px}
.ol-v{position:fixed;inset:0;z-index:95;background:#040c16;display:grid;place-items:center;padding:64px 10px 56px}.ol-v img{max-width:100%;max-height:100%;min-height:0;object-fit:contain}.ol-v button{position:absolute;width:48px;height:48px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(7,29,50,.85);color:#fff;font-size:26px;cursor:pointer}.ol-v .x{top:8px;right:10px}.ol-v .l{left:8px;top:calc(50% - 24px)}.ol-v .r{right:8px;top:calc(50% - 24px)}.ol-v p{position:absolute;bottom:14px;left:0;right:0;margin:0;text-align:center;color:#d5dee7}</style>`;

P.init=c=>{C=c;S.at=Date.now();setInterval(()=>{if(C.on()&&document.visibilityState==='visible')P.refresh()},60000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&C.on()&&Date.now()-S.at>20000)P.refresh()})};
/* Flad liste (søgning og de andre faner): samme kort, delt i dage, alt åbent */
const list=L=>{if(!L.length)return css+'<div class="empty">Ingen ordrer her.</div>';let d='';
  return css+`<div class="ol">${L.slice().sort(newest).slice(0,100).map(o=>{const k=o.d,h=k!==d?`<p class="ol-k">${e(label(k).filter(Boolean).join(' · '))}</p>`:'';d=k;return h+card(o)}).join('')}${L.length>100?'<p class="hint">Viser de første 100. Brug søgningen for at finde en bestemt ordre.</p>':''}</div>`};
const days=L=>{const t=C.today(),m={};L.forEach(o=>{const k=o.d;(m[k]=m[k]||[]).push(o)});Object.values(m).forEach(x=>x.sort(newest));
  const next=L.filter(o=>o.d>t).sort((a,b)=>-newest(a,b)),past=Object.keys(m).filter(k=>k<t).sort().reverse();let d='';
  const up=x=>x.map(o=>{const k=o.d,h=k!==d?`<p class="ol-k">${e(label(k).filter(Boolean).join(' · '))}</p>`:'';d=k;return h+card(o)}).join('');
  return css+`<div class="ol">${next.length?sect('next',['Kommende',''],next,false,false,up):''}${sect(t,label(t),m[t]||[],true,false)}${past.slice(0,S.n).map(k=>sect(k,label(k),m[k],false,true)).join('')}${past.length>S.n?'<button type="button" class="btn line" data-ol="more" style="margin-top:12px">Vis flere dage</button>':''}</div>`};
/* Hele siden: fanerne og søgningen gælder ALLE ordretyper */
const F={late:o=>C.late().has(o.id),new:o=>!o.off&&o.n<4&&Date.now()-new Date(o.c)<DAY,progress:o=>!o.off&&o.n>0&&o.n<3,ready:o=>!o.off&&o.n===3,open:o=>!o.off&&o.n<4,done:o=>!o.off&&o.n===4,off:o=>o.off};
P.page=(view,q,found,orders,test)=>{let L,v='';
  if(q){const t=q.trim().toLowerCase().replace(/^#/,''),n=t.replace(/[\s+]/g,''),num=/^\d{3,}$/.test(n);
    L=build(found).concat(extra().filter(o=>o.code.toLowerCase().replace('#','')===t||(o.name||'').toLowerCase().includes(t)||(t.length>2&&(o.place||'').toLowerCase().includes(t))||(num&&(String(o.phone||'').replace(/\D/g,'').includes(n)||o.code.replace(/\D/g,'')===n))))}
  else{v=F[view]?view:'today';L=build(orders).concat(extra());if(F[view])L=L.filter(F[view]);
    if(v==='late'){const m=C.late();L=L.map(o=>{const t=m.get(o.id);return {...o,bad:true,w:['r',t[0].toUpperCase()+t.slice(1)+(o.t==='o'&&o.n===2?' · '+o.w[1].replace(/ · ventet tilbage.*/,''):'')]}})}}
  const open=L.filter(F.open).length;return {v,sub:v==='today'?open+' ikke færdige':L.length+' ordre'+(L.length===1?'':'r'),html:v==='today'?days(L):list(L)}};
const byId=id=>build(C.D.orders.concat(C.D.test||[]).filter(o=>String(o.id)===id)).concat(extra()).find(o=>o.id===id);
/* Private fotos: links gælder 60 min. og fornyes efter 50 */
async function sign(ps){const now=Date.now(),need=[...new Set(ps)].filter(p=>!S.url[p]||now-S.url[p].t>3e6);if(!need.length)return;
  const B={};need.forEach(p=>{const i=p.indexOf('|');(B[p.slice(0,i)]=B[p.slice(0,i)]||[]).push(p.slice(i+1))});
  await Promise.all(Object.entries(B).map(async([b,l])=>{const {data}=await C.db.storage.from(b).createSignedUrls(l,3600);(data||[]).forEach(r=>{if(r.signedUrl)S.url[b+'|'+r.path]={u:r.signedUrl,t:now}})}))}
P.after=async root=>{const im=[...root.querySelectorAll('[data-olp]')];if(!im.length)return;await sign(im.map(x=>x.dataset.olp));im.forEach(x=>{const u=S.url[x.dataset.olp];if(u&&x.isConnected){x.loading='lazy';x.src=u.u}})};
P.refresh=async()=>{if(S.busy)return;S.busy=true;try{const from=new Date(S.at-120000).toISOString(),t=Date.now();if(await C.load(from)){S.at=t;if(C.on()&&!document.querySelector('.ol-v'))C.rerender()}}catch(_){}S.busy=false};

let V=null;
const gone=()=>{if(!V)return;V.d.remove();V=null;document.documentElement.style.overflow=''};
async function big(o,i){const ps=o.ph;await sign(ps);if(V)return;const d=document.createElement('div');d.className='ol-v';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Fotos');
  d.innerHTML=`<img alt=""><button type="button" class="x" aria-label="Luk">×</button>${ps.length>1?'<button type="button" class="l" aria-label="Forrige">‹</button><button type="button" class="r" aria-label="Næste">›</button>':''}<p aria-live="polite"></p>`;
  const show=k=>{i=(k+ps.length)%ps.length;const u=S.url[ps[i]];d.querySelector('img').src=u?u.u:'';d.querySelector('p').textContent=(i+1)+' / '+ps.length};
  d.onclick=ev=>{const b=ev.target.closest('button');if(b&&b.className==='l')show(i-1);else if(b&&b.className==='r')show(i+1);else if(b||ev.target===d)history.back()};
  let x=null;d.addEventListener('touchstart',ev=>{x=ev.touches.length===1?ev.touches[0].clientX:null},{passive:true});d.addEventListener('touchend',ev=>{if(x===null)return;const m=ev.changedTouches[0].clientX-x;x=null;if(Math.abs(m)>45&&ps.length>1)show(i+(m<0?1:-1))},{passive:true});
  V={d,show,i:()=>i};document.body.append(d);document.documentElement.style.overflow='hidden';history.pushState({olv:1},'');show(i);d.querySelector('.x').focus({preventScroll:true})}
/* Tilbage-knappen lukker kun fotoet. Lytteren registreres før admin.html's egen, så siden ikke tegnes om. */
window.addEventListener('popstate',ev=>{if(V){ev.stopImmediatePropagation();gone()}});
document.addEventListener('keydown',ev=>{if(!V)return;if(ev.key==='Escape')history.back();else if(ev.key==='ArrowLeft')V.show(V.i()-1);else if(ev.key==='ArrowRight')V.show(V.i()+1)});
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-ol]');if(!b||!C)return;const a=b.dataset.ol,id=b.dataset.id;
  if(a==='big'){const o=byId(id);if(o)big(o,+b.dataset.i);return}
  if(a==='ph')S.ph[id]=!S.ph[id];if(a==='info')S.info[id]=!S.info[id];if(a==='day')S.days[b.dataset.k]=!(S.days[b.dataset.k]??b.dataset.def==='1');if(a==='more')S.n+=14;
  const y=scrollY,q=a==='ph'||a==='info'?`[data-ol=${a}][data-id="${id}"]`:a==='day'?`[data-ol=day][data-k="${b.dataset.k}"]`:'';C.rerender();window.scrollTo(0,y);const f=q&&document.querySelector(q);if(f)f.focus({preventScroll:true})});
window.JDOrd=P;
})();
