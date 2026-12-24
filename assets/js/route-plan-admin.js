/* 🗺 Fælles køreplan (v12.51/v12.52) – kortet øverst på Admin → Dashboard (kun admin).
   v13.81: dage UDEN ekspres lægges ikke selv kl. 21 – her vælger han starttiden først (forslag + halve timer), så sendes ruten og kundernes SMS.
   v12.52: alt automatisk. Planen for i morgen sendes selv kl. 21 (start = hjemme, eller ✂️ Stjernegade hvis valgt her);
   renseriet kommer med, når der er tøj at aflevere/hente. I dag: nye kunder og renseriet sættes ind uden at flytte lovede tider.
   🏭 Renseriets app: invitér (link på SMS fra din egen telefon) og luk adgangen igen. */
(function(){
const P={};let C=null;
const S={day:null,today:null,plan:null,tplan:null,prev:null,dev:[],loading:false,busy:false,inv:null};
const dkDate=(add=0)=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Copenhagen',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const d=new Date(`${p.year}-${p.month}-${p.day}T12:00:00Z`);d.setUTCDate(d.getUTCDate()+add);return d.toISOString().slice(0,10)};
const hour=()=>+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Copenhagen',hour:'2-digit',hour12:false}).format(new Date())%24;
const dk=d=>{const s=new Date(d+'T12:00:00').toLocaleDateString('da-DK',{weekday:'long',day:'numeric',month:'long'});return s.charAt(0).toUpperCase()+s.slice(1)};
const e=s=>C.esc(s);
const pushOn=()=>{try{return localStorage.getItem('jd_push_admin')==='1'&&'Notification' in window&&Notification.permission==='granted'}catch(_){return false}};
P.init=c=>{C=c};
async function load(){if(S.loading)return;S.loading=true;S.today=dkDate(0);S.day=dkDate(hour()<7?0:1); // efter midnat: stadig den rute, han skal svare på
  const [a,t,b,d]=await Promise.all([C.db.from('route_plans').select('*').eq('day',S.day).maybeSingle(),C.db.from('route_plans').select('*').eq('day',S.today).maybeSingle(),
    C.db.functions.invoke('route-plan',{body:{action:'preview',day:S.day}}),C.db.from('renseri_devices').select('id,name,phone,created_at,last_seen,scans,revoked_at').order('id',{ascending:false})]);
  S.plan=a.data||null;S.tplan=(t.data&&t.data.sent_at&&S.day!==S.today)?t.data:null;S.prev=(b&&b.data&&b.data.ok)?b.data:{n:0,towns:[]};S.dev=d.data||[];S.loading=false;redraw();if(!pvDone){pvDone=true;pushVerify().then(ch=>{if(ch)redraw()})}}
const pushVerify=async()=>{try{if(!('serviceWorker' in navigator)||!('Notification' in window)||Notification.permission!=='granted'){localStorage.removeItem('jd_push_admin');localStorage.removeItem('sk_push');return true}const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();let st={jd:false,sk:false};if(sub){const r=await C.db.rpc('admin_push_status',{p_endpoint:sub.endpoint});if(r.error)return false;st=r.data||st}const b=localStorage.getItem('jd_push_admin')==='1',s=localStorage.getItem('sk_push')==='1';st.jd?localStorage.setItem('jd_push_admin','1'):localStorage.removeItem('jd_push_admin');st.sk?localStorage.setItem('sk_push','1'):localStorage.removeItem('sk_push');return b!==!!st.jd||s!==!!st.sk}catch(_){return false}};
let pvDone=false;
const redraw=()=>{const el=document.getElementById('planCard');if(el)el.outerHTML=P.card();const t=document.getElementById('planTools');if(t)t.outerHTML=P.tools()};
const bellBtn=()=>`<button type="button" class="btn line sm" data-jp="push">${pushOn()?'🔔 Besked på telefonen ✓':'🔔 Få besked på telefonen'}</button>`;
/* Renseriets app + beskeder: under «Priser & services» (Dashboard viser kun ruten; klokken kun, når den er slået fra) */
P.tools=()=>{if(!S.day)setTimeout(load,0);return `<div class="card" id="planTools"><h2 style="margin:0 0 8px">🔔 Beskeder og renseriets app</h2>${bellBtn()}${renseriCard()}</div>`};
const gm=(st,p)=>{const start=p.start_match?'':p.start_at;const w=st.filter(x=>x.address).map(x=>`${x.address}${x.postcode?', '+x.postcode:''}`);if(!w.length)return '';const o=p.start_match?p.start_match:start==='stjernegade'?'Stjernegade 16F, 3000 Helsingør':'';
  const dest=w[w.length-1],way=w.slice(0,-1).slice(0,9);return 'https://www.google.com/maps/dir/?api=1&travelmode=driving'+(o?'&origin='+encodeURIComponent(o):'')+'&destination='+encodeURIComponent(dest)+(way.length?'&waypoints='+encodeURIComponent(way.join('|')):'')};
const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+'.'+String(m%60).padStart(2,'0');
const list=st=>`<ol class="jpl">${st.map(x=>`<li><b class="jpL">${e(x.letter||'')}</b><span class="jpW">${e(x.window||(x.eta!=null?hm(x.eta):''))}</span><span>${x.k==='sk'?'✂️':x.k==='xp'?'⚡':x.k==='jd'?'🧺':x.type==='renseri'||x.type==='skov'?'🏭':'🏠'} <b>${e(x.k==='way'?x.name:x.hotel?x.hotel+(x.room?' vær. '+x.room:''):String(x.name||'').split(' ')[0])}</b> · ${e(x.town||'')}${x.type==='delivery'?' · levering':x.type==='pickup'?' · afhentning':''}${x.moved?' · flyttet':''}${x.added?' · ny':''}</span><span class="hint">${x.k==='way'?'':x.sms==='sent'||x.sms==='same'?'SMS ✓':x.sms==='off'?'SMS slukket':x.sms?'SMS fejlede':''}</span></li>`).join('')}</ol>`;
const ago=t=>{if(!t)return 'aldrig';const m=Math.round((Date.now()-new Date(t))/60000);return m<1?'lige nu':m<60?`${m} min. siden`:m<1440?`${Math.round(m/60)} t. siden`:new Date(t).toLocaleDateString('da-DK',{day:'numeric',month:'short'})};
function renseriCard(){const act=S.dev.filter(x=>!x.revoked_at);
  const inv=S.inv?`<div class="note" style="margin-top:10px"><b>Link til ${e(S.inv.name)}</b> (vises kun nu):<br><code style="word-break:break-all">${e(S.inv.url)}</code>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">${S.inv.phone?`<a class="btn sm" href="sms:+45${e(S.inv.phone)}?&body=${encodeURIComponent(S.inv.sms)}">📱 Send SMS fra min telefon</a>`:''}<button type="button" class="btn line sm" data-jp="copy">Kopiér linket</button></div></div>`:'';
  return `<details class="jpd"${S.inv?' open':''}><summary>🏭 Renseriets app · ${act.length?`${act.length} telefon${act.length>1?'er':''} aktiv`:'ikke inviteret endnu'}</summary>
   <p class="hint" style="margin:6px 0 8px">Renseriet scanner kun tøjet, når det er rent og klar. Ingen login og ingen knapper – de ser aldrig kundernes navne.</p>
   ${S.dev.length?`<ul class="jpdev">${S.dev.map(x=>`<li><span><b>${e(x.name)}</b>${x.phone?' · '+e(x.phone):''}<br><span class="hint">${x.revoked_at?'⛔ Lukket':'✅ Aktiv'} · sidst brugt ${e(ago(x.last_seen))} · ${x.scans||0} scanninger</span></span>${x.revoked_at?'':`<button type="button" class="btn line sm" data-jp="revoke" data-id="${x.id}">⛔ Luk adgang</button>`}</li>`).join('')}</ul>`:''}
   <form data-jpinv style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><input name="n" placeholder="Navn (fx Renseriet Fredensborg)" required maxlength="80" style="flex:2 1 180px"><input name="p" placeholder="Mobil (8 cifre)" inputmode="tel" style="flex:1 1 120px"><button class="btn sm" ${S.busy?'disabled':''}>➕ Inviter</button></form>${inv}</details>`}
P.card=()=>{
  if(!S.day){setTimeout(load,0);return `<div class="card" id="planCard"><h2 style="margin:0">🗺 Ruter</h2><p class="hint">Henter …</p></div>`}
  const p=S.plan,pr=S.prev||{n:0,towns:[]},t=S.tplan;
  const today=t?`<details class="jpd"><summary>🗺 I dag – ${(t.stops||[]).filter(x=>x.k!=='way').length} kunder (nye sættes ind af sig selv)</summary>${list(t.stops||[])}${gm(t.stops||[],t)?`<a class="btn sm" style="margin-top:8px" href="${e(gm(t.stops||[],t))}" target="_blank" rel="noopener">🗺 Ruten i Google Maps</a>`:''}</details>`:'';
  let tm;
  if(p&&p.sent_at){const st=p.stops||[];
    tm=`<h2 style="margin:0 0 4px">🗺 ${e(dk(S.day))} – sendt ✓</h2><p class="hint" style="margin:0 0 10px">Start: ${p.start_match?'📍 '+e(p.start_match):p.start_at==='stjernegade'?'✂️ Stjernegade':'🏠 hjemme'} · ${st.some(x=>x.type==='renseri')?'🏭 forbi renseriet':'ikke forbi renseriet'} · ${st.filter(x=>x.k!=='way').length} kunder</p>${list(st)}
    ${gm(st,p)?`<a class="btn sm" style="margin-top:10px" href="${e(gm(st,p))}" target="_blank" rel="noopener">🗺 Hele ruten i Google Maps</a>`:''}`}
  else{const adr=p&&p.start_address,start=adr?'':(p&&p.start_at)||'hjem',b=(v,l)=>`<button type="button" class="btn ${start===v?'':'line'} sm" data-jp="start" data-v="${v}" ${S.busy?'disabled':''}>${l}</button>`;
    const c=pr.choices,ask=c&&!(p&&p.start_time)&&(hour()>=21||hour()<7),hv=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
    const when=p&&p.start_time&&!pr.xp?`start kl. ${e(p.start_time.replace(':','.'))} er valgt ✓ – kundernes SMS sendes kl. ${hour()>=22||hour()<7?'7':'21'}.`:pr.xp?'⚡ ekspres – ruten og kundernes SMS sendes af sig selv kl. 21.':ask?'ingen ekspres – vælg selv, hvornår du starter.':'kl. 21 spørger jeg dig om starttiden (er der ekspres, sendes ruten af sig selv).';
    const pick=ask?`<div class="note" style="margin-bottom:10px"><b>Hvornår vil du starte?</b><p class="hint" style="margin:4px 0 8px">Ruten tager ca. ${e(c.txt)} Forslag: start kl. ${hm(c.best)}, færdig ca. kl. ${hm(c.best+c.dur)}.</p>
      <div class="jpT">${c.opts.map(o=>`<button type="button" class="btn ${o.t===c.best?'':'line'} sm" data-jp="time" data-v="${hv(o.t)}" ${S.busy?'disabled':''}><b>${hm(o.t)}</b><small>${o.late?'⚠ for sent':'færdig '+hm(o.end)}</small></button>`).join('')}</div>
      <p class="hint" style="margin:8px 0 0">${hour()>=21&&hour()<22?'Kunderne får SMS med deres tid, når du har valgt.':'Kunderne får SMS kl. 7, ikke om natten.'} Vælger du ikke, sendes ruten kl. ${hour()===21?'21.30':'7'} med start kl. ${hm(c.opts[0].t)}.</p></div>`:'';
    tm=`<h2 style="margin:0 0 4px">🗺 ${e(dk(S.day))}</h2><p class="hint" style="margin:0 0 8px">${pr.n?`${pr.n} stop${pr.towns&&pr.towns.length?' · '+e(pr.towns.join(', ')):''}${pr.sk?` · heraf ${pr.sk} ✂️`:''}${pr.renseri?' · 🏭 renseriet kommer med':''}`:'Ingen stop endnu.'}${pr.n||pr.xp?' · '+when:''}</p>${pick}
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="hint">Start:</span>${adr?`<b>📍 ${e(p.start_match||p.start_address)}${p.start_match===''?' ⚠ ikke fundet':''}</b>`:''}${b('hjem','🏠 Hjemme')}${b('stjernegade','✂️ Stjernegade')}</div>`}
  return `<div class="card" id="planCard">${tm}${today}${pushOn()?'':`<div style="margin-top:10px">${bellBtn()}</div>`}</div>`};
P.click=async b=>{const a=b.dataset.jp;
  if(a==='start'){if(S.busy)return;S.busy=true;redraw();const {data,error}=await C.db.rpc('plan_set_start',{p_day:S.day,p_start:b.dataset.v});S.busy=false;
    if(error||!data||!data.ok){C.toast(data&&data.error==='sent'?'Ruten er allerede sendt':'Kunne ikke gemme',true)}else{S.plan={...(S.plan||{}),start_at:b.dataset.v,start_address:null,start_match:null};C.toast('✓ Gemt');if(S.prev&&S.prev.choices){S.day=null;load();return}}redraw();return}
  if(a==='time'){if(S.busy)return;const v=b.dataset.v,l=v.replace(':','.'),now=hour()>=21&&hour()<22;if(!confirm(`Start kl. ${l}? ${now?'Kunderne får SMS med deres tid nu.':'Kunderne får SMS kl. 7.'}`))return;
    S.busy=true;redraw();const {data,error}=await C.db.functions.invoke('route-plan',{body:{action:'answer',day:S.day,time:v}});S.busy=false;
    const er=data&&data.error;if(error||!data||!data.ok)C.toast(er==='express'?'Der er kommet ekspres – ruten lægges af sig selv':er==='sent'?'Starttiden er allerede valgt':'Kunne ikke gemme – prøv igen',true);
    else C.toast(data.later?`✓ Start kl. ${l} – SMS sendes kl. 7`:`✓ Start kl. ${l} – ruten er lagt, og kunderne har fået SMS`);
    S.day=null;load();return}
  if(a==='revoke'){if(!confirm('Luk renseriets adgang? Deres app holder op med at virke med det samme.'))return;
    const {data,error}=await C.db.rpc('renseri_revoke',{p_id:+b.dataset.id});if(error||!data||!data.ok){C.toast('Kunne ikke lukke',true);return}C.toast('⛔ Adgangen er lukket');S.inv=null;S.day=null;load();return}
  if(a==='copy'){try{await navigator.clipboard.writeText(S.inv.url);C.toast('✓ Kopieret')}catch(_){C.toast('Kopiér linket manuelt',true)}return}
  if(a==='push'){await push();return}};
P.submit=async f=>{if(!f.matches('[data-jpinv]'))return false;const n=f.n.value.trim(),ph=f.p.value.replace(/\D/g,'').slice(-8);
  if(!n){C.toast('Skriv et navn',true);return true}if(f.p.value.trim()&&ph.length!==8){C.toast('Mobilnummeret skal have 8 cifre',true);return true}
  S.busy=true;const {data,error}=await C.db.rpc('renseri_invite',{p_name:n,p_phone:ph||null});S.busy=false;
  if(error||!data||!data.key){C.toast('Kunne ikke invitere: '+C.friendly(error?error.message:''),true);return true}
  const url=`https://justdry.dk/renseri.html?k=${data.key}`;
  S.inv={name:n,phone:ph,url,sms:`Hej! Her er JustDry-appen til at registrere rent tøj. Åbn linket på telefonen, og hold mærket foran kameraet, når tøjet er klar: ${url}\nVenlig hilsen JustDry`};
  S.day=null;load();return true};
const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function push(){if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){C.toast('Telefonen/browseren kan ikke få beskeder her – brug Chrome',true);return}
  if(await Notification.requestPermission()!=='granted'){C.toast('Du skal trykke «Tillad»',true);return}
  const reg=await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),6000))]);if(!reg){C.toast('Appen er ikke klar – prøv igen',true);return}
  const k=await C.db.functions.invoke('route-plan',{body:{action:'push_key'}});const key=k&&k.data&&k.data.key;if(!key){C.toast('Kunne ikke hente nøglen',true);return}
  let sub=await reg.pushManager.getSubscription();if(sub){const o=sub.options&&sub.options.applicationServerKey,kk=b64(key);let same=!!o;if(o){const u=new Uint8Array(o);same=u.length===kk.length&&u.every((x,i)=>x===kk[i])}if(!same){try{await sub.unsubscribe()}catch(_){}sub=null}}if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key)});
  const j=sub.toJSON(),args={p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth},{error}=await C.db.rpc('jd_admin_push_subscribe',args);if(error){C.toast('Fejl: '+C.friendly(error.message),true);return}
  await C.db.rpc('sk_push_subscribe',args).then(r=>{if(!r.error)try{localStorage.setItem('sk_push','1')}catch(_){}},()=>{}); // samme telefon = samme nøgle → hold også skrædderi-beskeder i live
  try{localStorage.setItem('jd_push_admin','1')}catch(_){}await C.db.functions.invoke('route-plan',{body:{action:'push_test'}});C.toast('✓ Slået til – der kommer en prøvebesked');redraw()}
P.css=`<style>.jpT{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.jpT .btn{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:52px;padding:6px 4px}.jpT small{font-weight:400;font-size:12px}.jpl{list-style:none;margin:0;padding:0}.jpl li{display:grid;grid-template-columns:32px 96px 1fr auto;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}.jpL{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#C9A45A;color:#071D32}.jpW{font-variant-numeric:tabular-nums;font-weight:600}details.jpd{margin-top:12px;border-top:1px solid var(--line);padding-top:10px}details.jpd summary{cursor:pointer;font-weight:600}.jpdev{list-style:none;margin:0;padding:0}.jpdev li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}@media(max-width:520px){.jpl li{grid-template-columns:28px 1fr auto}.jpW{grid-column:2}.jpl li>span:nth-child(3){grid-column:2/4}}</style>`;
window.JDPlan=P;
})();
