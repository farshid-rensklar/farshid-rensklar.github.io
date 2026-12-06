/* 🗺 Fælles køreplan (v12.51) – kortet øverst på Admin → Dashboard (kun admin).
   Kl. 18 dagen før: to spørgsmål (start + renseriet i Fredensborg) → Edge Function route-plan lægger ruten A→B→C,
   sætter 1-times vinduer og sender SMS til kunderne. JustDry 🧺 og Stjerne Skrædderi ✂️ deler kun ruten. */
(function(){
const P={};let C=null;
const S={day:null,plan:null,prev:null,loading:false,start:'hjem',busy:false};
const dkDate=(add=0)=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Copenhagen',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const d=new Date(`${p.year}-${p.month}-${p.day}T12:00:00Z`);d.setUTCDate(d.getUTCDate()+add);return d.toISOString().slice(0,10)};
const dk=d=>{const s=new Date(d+'T12:00:00').toLocaleDateString('da-DK',{weekday:'long',day:'numeric',month:'long'});return s.charAt(0).toUpperCase()+s.slice(1)};
const e=s=>C.esc(s);
const pushOn=()=>{try{return localStorage.getItem('jd_push_admin')==='1'&&'Notification' in window&&Notification.permission==='granted'}catch(_){return false}};
P.init=c=>{C=c};
async function load(){if(S.loading)return;S.loading=true;S.day=dkDate(1);
  const [a,b]=await Promise.all([C.db.from('route_plans').select('*').eq('day',S.day).maybeSingle(),C.db.functions.invoke('route-plan',{body:{action:'preview',day:S.day}})]);
  S.plan=a.data||null;S.prev=(b&&b.data&&b.data.ok)?b.data:{n:0,towns:[]};S.loading=false;const el=document.getElementById('planCard');if(el)el.outerHTML=P.card()}
const gm=st=>{const w=st.filter(x=>x.address).map(x=>`${x.address}${x.postcode?', '+x.postcode:''}`);if(!w.length)return '';const o=S.plan&&S.plan.start_at==='stjernegade'?'Stjernegade 16F, 3000 Helsingør':'';
  const dest=w[w.length-1],way=w.slice(0,-1).slice(0,9);return 'https://www.google.com/maps/dir/?api=1&travelmode=driving'+(o?'&origin='+encodeURIComponent(o):'')+'&destination='+encodeURIComponent(dest)+(way.length?'&waypoints='+encodeURIComponent(way.join('|')):'')};
P.card=()=>{
  if(!S.day){setTimeout(load,0);return `<div class="card" id="planCard"><h2 style="margin:0">🗺 Plan for i morgen</h2><p class="hint">Henter …</p></div>`}
  const p=S.plan,pr=S.prev||{n:0,towns:[]},bell=`<button type="button" class="btn line sm" data-jp="push">${pushOn()?'🔔 Besked på telefonen ✓':'🔔 Få besked på telefonen'}</button>`;
  if(p&&p.sent_at){const st=p.stops||[];
    return `<div class="card" id="planCard"><h2 style="margin:0 0 4px">🗺 Rute ${e(dk(S.day))} – sendt ✓</h2>
    <p class="hint" style="margin:0 0 10px">Start: ${p.start_at==='stjernegade'?'✂️ Stjernegade':'🏠 hjemme'} · ${p.renseri?'forbi renseriet i Fredensborg':'ikke forbi renseriet'} · ${st.filter(x=>x.k!=='way').length} kunder</p>
    <ol class="jpl">${st.map(x=>`<li><b class="jpL">${e(x.letter||'')}</b><span class="jpW">${e(x.window||(x.eta!=null?String(Math.floor(x.eta/60)).padStart(2,'0')+'.'+String(x.eta%60).padStart(2,'0'):''))}</span><span>${x.k==='sk'?'✂️':x.k==='jd'?'🧺':x.type==='renseri'?'🏭':'🏠'} <b>${e(x.k==='way'?x.name:String(x.name||'').split(' ')[0])}</b> · ${e(x.town||'')}${x.type==='delivery'?' · levering':x.type==='pickup'?' · afhentning':''}${x.moved?' · flyttet':''}</span><span class="hint">${x.k==='way'?'':x.sms==='sent'?'SMS ✓':x.sms==='off'?'SMS slukket':x.sms?'SMS fejlede':''}</span></li>`).join('')}</ol>
    <div class="ska" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">${gm(st)?`<a class="btn sm" href="${e(gm(st))}" target="_blank" rel="noopener">🗺 Hele ruten i Google Maps</a>`:''}${bell}</div></div>`}
  if(!pr.n&&!p)return `<div class="card" id="planCard" style="padding:12px 16px"><p style="margin:0">🗺 ${e(dk(S.day))}: ingen stop endnu.</p><div style="margin-top:8px">${bell}</div></div>`;
  const b=(v,l)=>`<button type="button" class="btn ${S.start===v?'':'line'} sm" data-jp="start" data-v="${v}">${l}</button>`;
  return `<div class="card" id="planCard" style="border:2px solid #C9A45A"><h2 style="margin:0 0 4px">🗺 Plan for ${e(dk(S.day))}</h2>
   <p class="hint" style="margin:0 0 10px">${pr.n} stop${pr.towns&&pr.towns.length?' · '+e(pr.towns.join(', ')):''}${pr.sk?` · heraf ${pr.sk} ✂️ skrædderi`:''}. Svar, så lægges ruten og kunderne får SMS med tidspunktet (sendes selv kl. 21, hvis du ikke svarer).</p>
   <p style="margin:0 0 6px"><b>1. Hvor starter du i morgen?</b></p><div style="display:flex;gap:8px;flex-wrap:wrap">${b('hjem','🏠 Hjemme')}${b('stjernegade','✂️ Stjernegade')}</div>
   <p style="margin:12px 0 6px"><b>2. Skal du forbi renseriet i Fredensborg?</b></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" data-jp="answer" data-v="1" ${S.busy?'disabled':''}>Ja – lav planen</button><button type="button" class="btn line" data-jp="answer" data-v="0" ${S.busy?'disabled':''}>Nej – lav planen</button></div>
   <div style="margin-top:10px">${bell}</div></div>`};
P.click=async b=>{const a=b.dataset.jp;
  if(a==='start'){S.start=b.dataset.v;document.getElementById('planCard').outerHTML=P.card();return}
  if(a==='answer'){if(S.busy)return;S.busy=true;document.getElementById('planCard').outerHTML=P.card();
    const r=await C.db.functions.invoke('route-plan',{body:{action:'answer',day:S.day,start:S.start,renseri:b.dataset.v==='1'}});S.busy=false;
    const d=r&&r.data;if(!d||!d.ok){C.toast('Planen kunne ikke laves – prøv igen',true);document.getElementById('planCard').outerHTML=P.card();return}
    C.toast(`✓ Ruten er lagt – ${d.n||0} kunder`);S.day=null;load();return}
  if(a==='push'){await push();return}};
const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function push(){if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){C.toast('Telefonen/browseren kan ikke få beskeder her – brug Chrome',true);return}
  if(await Notification.requestPermission()!=='granted'){C.toast('Du skal trykke «Tillad»',true);return}
  const reg=await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),6000))]);if(!reg){C.toast('Appen er ikke klar – prøv igen',true);return}
  const k=await C.db.functions.invoke('route-plan',{body:{action:'push_key'}});const key=k&&k.data&&k.data.key;if(!key){C.toast('Kunne ikke hente nøglen',true);return}
  let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key)});
  const j=sub.toJSON(),{error}=await C.db.rpc('jd_admin_push_subscribe',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth});if(error){C.toast('Fejl: '+C.friendly(error.message),true);return}
  try{localStorage.setItem('jd_push_admin','1')}catch(_){}await C.db.functions.invoke('route-plan',{body:{action:'push_test'}});C.toast('✓ Slået til – der kommer en prøvebesked');const el=document.getElementById('planCard');if(el)el.outerHTML=P.card()}
P.css=`<style>.jpl{list-style:none;margin:0;padding:0}.jpl li{display:grid;grid-template-columns:32px 96px 1fr auto;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}.jpL{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#C9A45A;color:#071D32}.jpW{font-variant-numeric:tabular-nums;font-weight:600}@media(max-width:520px){.jpl li{grid-template-columns:28px 1fr auto}.jpW{grid-column:2}.jpl li>span:nth-child(3){grid-column:2/4}}</style>`;
window.JDPlan=P;
})();
