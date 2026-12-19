/* ✂️ Skrædderi – Stjerne Skrædderi i Admin (v12.34). Kun admin. Intet vises på justdry.dk.
   Ordrer fra butikken og online: godkend tid / 3 tidsforslag → hentet → hos far → klar → udleveret/leveret.
   SMS sendes (indtil SMS-tjeneste) fra telefonens egen SMS-app med færdig tekst (sms:-link). */
(function(){
const SK={};let C=null;
const S={tab:'ordrer',f:'aktive',open:null,orders:[],items:[],loaded:false,loading:false,err:'',sug:{},urls:new Map(),month:new Date().toISOString().slice(0,7),rows:1};
const ST={afventer:'Skal godkendes',tider_sendt:'Venter på kunden',bekraeftet:'Skal hentes',hentet:'Hentet – til far',i_arbejde:'Hos far',klar:'Klar',udleveret:'Udleveret',leveret:'Leveret',annulleret:'Annulleret'};
const COL={afventer:'#C98A12',tider_sendt:'#2C5070',bekraeftet:'#2C5070',hentet:'#6B4FA0',i_arbejde:'#6B4FA0',klar:'#1E9E6A',udleveret:'#55606E',leveret:'#55606E',annulleret:'#8A2A22'};
const KINDS=['Bukser','Jeans','Jakke','Frakke','Dunjakke','Jakkesæt','Kjole','Skjorte','Taske','Læder/pels','Sko','Gardin','Møbel/pude','Andet'];
const TASKS=['Forkorte – original kant','Forkorte – almindelig kant','Forlænge','Indsnævre','Udvide','Ny lynlås 1-vejs','Ny lynlås 2-vejs','Lapning af hul','Nyt for','Knapper','Ærmer kortere','Reparation','Restaurering'];
const PREF={ring:'📞 Vil ringes op',sms:'💬 Vil have SMS',email:'✉️ Vil have e-mail'};
const SLOTS=['10.00–12.00','12.00–14.00','14.00–16.00','17.00–19.00'];
const FILTERS=[['aktive','Aktive'],['afventer','Skal godkendes'],['tider_sendt','Venter på kunden'],['bekraeftet','Skal hentes'],['far','Hos far'],['klar','Klar'],['slut','Afsluttet']];
const e=s=>C.esc(s),kr=n=>(+n||0).toLocaleString('da-DK')+' kr.';
const fn=n=>String(n||'').trim().split(/\s+/)[0];
const dk=d=>{if(!d)return'';const x=new Date(d+'T12:00:00');return x.toLocaleDateString('da-DK',{weekday:'long',day:'numeric',month:'long'})};
const set=k=>{const r=C.settings().find(x=>x.key===k);return r?r.value:''};
function greet(){const n=new Date(),m=n.getMonth()+1,d=n.getDate();if(m===12&&d>=18&&d<=26)return' Glædelig jul!';if((m===12&&d>=27)||(m===1&&d<=2))return' Godt nytår!';if(n.getDay()===5)return' Rigtig god weekend!';return''}
const SIGN=' Venlig hilsen Stjerne Skrædderi, Stjernegade 16F, Helsingør, tlf. 53 26 95 40';
function items(o){return S.items.filter(i=>i.order_id===o.id)}
function nItems(o){return items(o).reduce((a,i)=>a+i.qty,0)}
function txt(o,kind){const n=fn(o.name),it=nItems(o);
  if(kind==='modtaget')return `Tak, ${n}! Vi har modtaget ${it} stk. tøj (${o.code}). Vi sender en SMS, når det er klar.${SIGN}`;
  if(kind==='bekraeftet')return `Hej ${n}, tak for din bestilling (${o.code}). Vi henter dit tøj ${dk(o.pickup_date)} kl. ${o.pickup_slot||''}.${greet()}${SIGN}`;
  if(kind==='tider'||kind==='levtider'){const off=(o.offers||[]).map((x,i)=>`${i+1}) ${dk(x.date)} kl. ${x.slot}`).join('  ');
    return kind==='tider'?`Hej ${n}, tak for din bestilling (${o.code}). ${o.wish_date?`Vi kan desværre ikke komme ${dk(o.wish_date)}${o.wish_slot?' kl. '+o.wish_slot:''}. `:''}Vi kan hente: ${off}. Svar med 1, 2 eller 3.${greet()}${SIGN}`
      :`Hej ${n}, dit tøj (${o.code}) er klar. Vi kan komme med det: ${off}. Svar med 1, 2 eller 3.${greet()}${SIGN}`}
  if(kind==='klar')return `Hej ${n}, dit tøj (${o.code}) er klar til afhentning hos Stjerne Skrædderi, Stjernegade 16F, Helsingør. Du er velkommen i vores åbningstid: man–fre 10–18, lør 10–16.${greet()} Venlig hilsen Stjerne Skrædderi`;
  if(kind==='levering')return `Hej ${n}, vi kommer med dit tøj (${o.code}) ${dk(o.delivery_date)} kl. ${o.delivery_slot||''}.${greet()}${SIGN}`;
  return ''}
function smsBtn(o,kind,label){const t=txt(o,kind);return `<a class="btn sm" href="sms:+45${e(o.phone)}?body=${encodeURIComponent(t)}">📱 ${e(label||'Send SMS')}</a> <button class="btn line sm" type="button" data-sk="copy" data-t="${e(t)}">Kopiér tekst</button>${o.email?` <a class="btn line sm" href="mailto:${e(o.email)}?subject=${encodeURIComponent('Stjerne Skrædderi – '+o.code)}&body=${encodeURIComponent(t)}">✉ Mail</a>`:''}<p class="hint" style="margin:6px 0 0;white-space:pre-wrap">${e(t)}</p>`}

async function load(){if(S.loading)return;S.loading=true;S.err='';
  const [a,b]=await Promise.all([C.db.from('sk_orders').select('*').order('id',{ascending:false}).limit(2000),C.db.from('sk_items').select('*').order('id').limit(10000)]);
  S.loading=false;if(a.error||b.error){S.err=C.friendly((a.error||b.error).message);}else{S.orders=a.data||[];S.items=b.data||[];S.loaded=true}
  C.rerender()}
SK.init=c=>{C=c;if(window.JDSKU)JDSKU.init(c);if(window.JDSKG)JDSKG.init(c);try{const q=+new URLSearchParams(location.search).get('sk');if(q){S.open=q;S.f='aktive';S.tab='ordrer';history.replaceState(history.state,'',location.pathname+location.hash)}}catch(_){}};
SK.reset=()=>{S.loaded=false;if(window.JDSKU)JDSKU.reset();if(window.JDSKG)JDSKG.reset()};

function tabs(){return `<div class="skt">${[['ordrer','Ordrer'],['galleri','📸 Galleri'],['ny','+ Ny ordre'],['oekonomi','Økonomi'],['udgifter','🧾 Udgifter'],['kanaler','Kanaler & opgaver']].map(([k,n])=>`<button type="button" class="${S.tab===k?'on':''}" data-sk="tab" data-v="${k}">${n}</button>`).join('')}<button type="button" data-sk="push" title="Kun skrædderi-beskeder">${pushOn()?'🔔 Besked på telefonen ✓':'🔔 Få besked på telefonen'}</button></div>`}
/* v12.50: push KUN for skrædderiet (sk-push + sk_push_subs) – adskilt fra JustDry. */
const pushVerify=async()=>{try{if(!('serviceWorker' in navigator)||!('Notification' in window)||Notification.permission!=='granted'){localStorage.removeItem('jd_push_admin');localStorage.removeItem('sk_push');return true}const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();let st={jd:false,sk:false};if(sub){const r=await C.db.rpc('admin_push_status',{p_endpoint:sub.endpoint});if(r.error)return false;st=r.data||st}const b=localStorage.getItem('jd_push_admin')==='1',s=localStorage.getItem('sk_push')==='1';st.jd?localStorage.setItem('jd_push_admin','1'):localStorage.removeItem('jd_push_admin');st.sk?localStorage.setItem('sk_push','1'):localStorage.removeItem('sk_push');return b!==!!st.jd||s!==!!st.sk}catch(_){return false}};
let pvDone=false;
const pushOn=()=>{try{return localStorage.getItem('sk_push')==='1'&&'Notification' in window&&Notification.permission==='granted'}catch(_){return false}};
const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function pushSub(){if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){C.toast('Telefonen/browseren kan ikke få beskeder her – brug Chrome',true);return}
  if(await Notification.requestPermission()!=='granted'){C.toast('Du skal trykke «Tillad»',true);return}
  const reg=await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),6000))]);if(!reg){C.toast('Appen er ikke klar – prøv igen',true);return}
  const k=await C.db.functions.invoke('sk-push',{body:{action:'key'}});const key=k&&k.data&&k.data.key;if(!key){C.toast('Kunne ikke hente nøglen',true);return}
  let sub=await reg.pushManager.getSubscription();if(sub){const o=sub.options&&sub.options.applicationServerKey,kk=b64(key);let same=!!o;if(o){const u=new Uint8Array(o);same=u.length===kk.length&&u.every((x,i)=>x===kk[i])}if(!same){try{await sub.unsubscribe()}catch(_){}sub=null}}if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key)});
  const j=sub.toJSON(),args={p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth},{error}=await C.db.rpc('sk_push_subscribe',args);if(error){C.toast('Fejl: '+C.friendly(error.message),true);return}
  await C.db.rpc('jd_admin_push_subscribe',args).then(r=>{if(!r.error)try{localStorage.setItem('jd_push_admin','1')}catch(_){}},()=>{}); // samme telefon = samme nøgle → hold også JustDry-beskeder i live
  try{localStorage.setItem('sk_push','1')}catch(_){}await C.db.functions.invoke('sk-push',{body:{action:'test'}});C.toast('✓ Slået til – der kommer en prøvebesked');C.rerender()}
const CSS=`<style>${window.JDSKG?JDSKG.css:''}.skpl{border:1px solid var(--line);border-radius:12px;margin:0 0 12px;padding:0 14px}.skpl summary{min-height:46px;display:flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;list-style:none}.skpl summary::-webkit-details-marker{display:none}.skpl summary:after{content:'▾';margin-left:auto;transition:transform .2s}.skpl[open] summary:after{transform:rotate(180deg)}.skpl h5{margin:12px 0 4px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;opacity:.75}.skpr{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--line);font-size:14px}.skpl[open]{padding-bottom:12px}.skt{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}.skt button,.skf button{min-height:40px;padding:0 14px;border-radius:99px;border:1px solid var(--line);background:transparent;color:inherit;font-weight:600;cursor:pointer}.skt button.on{background:#C9A45A;color:#071D32;border-color:#C9A45A}.skf{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.skf button{min-height:34px;font-size:13.5px}.skf button.on{background:var(--tealBtn);color:#fff;border-color:var(--tealBtn)}.sko{border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px;background:var(--card)}.sko h3{margin:0;font-size:17px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.skc{font-size:12px;font-weight:700;color:#fff;border-radius:99px;padding:2px 9px}.skm{color:var(--soft);font-size:14px;margin:4px 0}.skmed img,.skmed video{width:140px;height:140px;object-fit:cover;border-radius:10px;background:#0002;cursor:zoom-in}.skoffer{border:1px solid #C9A45A;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:6px}.ski{display:flex;gap:10px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}.ski img,.ski .np{width:56px;height:68px;object-fit:cover;border-radius:8px;background:#0C2A45;flex:none;display:grid;place-items:center;font-size:11px;color:#7F93A8}.ska{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.sks{display:grid;gap:6px;margin-top:8px}.sks label{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:8px 10px;cursor:pointer}.skrow{display:grid;grid-template-columns:1.1fr 1.4fr .6fr .8fr;gap:6px;margin-bottom:6px}.skrow input[type=file]{grid-column:1/-1;font-size:13px}@media(max-width:600px){.skrow{grid-template-columns:1fr 1fr}}.skg{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.skg div{background:var(--tint);border-radius:12px;padding:12px}.skg b{display:block;font-size:22px}.skrad label,form[data-skform=new]>label{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:10px;padding:8px 12px;cursor:pointer}.skrad input,form[data-skform=new]>label input,.sktodo input,.sks input{width:20px!important;height:20px!important;min-height:0!important;flex:none;margin:0}.sktodo label{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--line);cursor:pointer}</style>`;

SK.html=()=>{if(!S.loaded&&!S.loading)load();
  const head=`${CSS}<div class="card"><h2 style="margin:0 0 4px">✂️ Stjerne Skrædderi</h2><p class="hint" style="margin:0 0 12px">Kun i Admin – kunderne på justdry.dk ser intet herfra.</p>${tabs()}`;
  if(S.err)return head+`<p class="msg err">Kunne ikke hente: ${e(S.err)}</p></div>`;
  if(!S.loaded)return head+'<p class="hint">Henter …</p></div>';
  return head+(S.tab==='ny'?newForm():S.tab==='oekonomi'?econ():S.tab==='kanaler'?chan():S.tab==='udgifter'?(window.JDSKU?JDSKU.html():''):S.tab==='galleri'?(window.JDSKG?JDSKG.html():''):list())+'</div>'};

/* v12.49: Stjerne-siden viser ingen priser. Farshids vejledende kundepriser (kun her i Admin) – foldet sammen i én linje. */
const PRIS=[['Bukser og jeans',[['Almindelig oplægning',185],['Jeans med original kant',225],['Usynlig oplægning i hånden',275],['Talje ind/ud',260],['Indsyning af bukseben',275],['Udskiftning af lynlås',265],['Hul/slid i skridtet',180],['Ny lommepose, pr. stk.',220]]],
 ['Jakker, blazere og frakker',[['Ærmer uden foer',395],['Ærmer med foer',445],['Blazerærmer m. flytning af knapper',445],['Afkortning af længde',545],['Tilpasning i siderne',445],['Envejslynlås',460],['Tovejslynlås',605],['Reparation af lomme eller foer',180]]],
 ['Kjoler og nederdele',[['Oplægning ét lag',295],['Oplægning med foer, to lag',545],['Tilpasning i talje eller sider',395],['Afkortning af skulderstropper',180],['Udskiftning af lynlås',315]]],
 ['Skjorter og bluser',[['Afkortning af længde',220],['Ærmer uden manchet',220],['Ærmer med flytning af manchet',330],['Indsyning i siderne',275]]],
 ['Små reparationer',[['Påsyning af én knap (ekskl. knap)',80],['Kort, åben søm',150],['Ny lynlåsglider',140]]]];
function prisliste(){return `<details class="skpl"><summary>💰 Prisliste <span class="hint">(vejledende – læg kørsel og sværhed til)</span></summary>${PRIS.map(([g,r])=>`<h5>${e(g)}</h5>${r.map(([n,v])=>`<div class="skpr"><span>${e(n)}</span><b>${kr(v)}</b></div>`).join('')}`).join('')}</details>`}
function inF(o){const s=o.status;return S.f==='aktive'?!['udleveret','leveret','annulleret'].includes(s):S.f==='far'?['hentet','i_arbejde'].includes(s):S.f==='slut'?['udleveret','leveret','annulleret'].includes(s):s===S.f}
function list(){const cnt=k=>S.orders.filter(o=>{const f=S.f;S.f=k;const r=inF(o);S.f=f;return r}).length;
  const L=S.orders.filter(inF);
  return prisliste()+`<div class="skf">${FILTERS.map(([k,n])=>`<button type="button" class="${S.f===k?'on':''}" data-sk="f" data-v="${k}">${n} (${cnt(k)})</button>`).join('')}</div>`+
   (L.length?L.map(card).join(''):'<p class="hint">Ingen ordrer her endnu. Tryk «+ Ny ordre», når en kunde kommer ind i butikken.</p>')}
function card(o){const it=items(o),open=S.open===o.id;
  return `<div class="sko" id="sk${o.id}"><h3><span>${e(o.code)}</span><span>${e(o.name)}</span><span class="skc" style="background:${COL[o.status]}">${e(ST[o.status])}</span>${o.contact_pref?`<span class="skc" style="background:#1E9E6A">${PREF[o.contact_pref]}</span>`:''}<span class="skc" style="background:${o.service==='rens'?'#1F6F8B':'#6B4FA0'}">${o.service==='rens'?'🧺 Rens':'✂️ Skrædder'}</span><span class="skc" style="background:${o.source==='online'?'#2C5070':'#55606E'}">${o.source==='online'?'Online':'Butik'}</span>${o.also_rens?'<span class="skc" style="background:#0C2A45;border:1px solid #C9A45A">+ rens JustDry</span>':''}${o.paid?'<span class="skc" style="background:#1E9E6A">Betalt</span>':'<span class="skc" style="background:#C4362B">Ikke betalt</span>'}</h3>
   <p class="skm">${nItems(o)} stk. · <b>${kr(o.total)}</b>${o.city||o.postcode?` · ${e(o.postcode||'')} ${e(o.city||'')}`:''}${o.wish_date&&o.status==='afventer'?` · ønsker ${e(dk(o.wish_date))} ${e(o.wish_slot||'')}`:''}${o.pickup_date&&['bekraeftet'].includes(o.status)?` · henter ${e(dk(o.pickup_date))} ${e(o.pickup_slot||'')}`:''}${o.delivery_date&&o.status==='klar'?` · levering ${e(dk(o.delivery_date))} ${e(o.delivery_slot||'')}`:''}</p>
   ${it.map(i=>`<div class="ski">${i.photo_path?`<img data-skp="${e(i.photo_path)}" alt="">`:'<span class="np">intet foto</span>'}${(i.extra_paths||[]).map(p=>`<img data-skp="${e(p)}" alt="">`).join('')}<div><b>${i.qty>1?i.qty+' × ':''}${e(i.kind)}</b> – ${e(i.task)}${i.detail?`<br><span class="hint">${e(i.detail)}</span>`:''}</div><span style="margin-left:auto;white-space:nowrap">${kr(i.price*i.qty)}</span></div>`).join('')}
   ${o.cust_note?`<p class="skm" style="white-space:pre-wrap;color:inherit"><b>Kundens besked:</b> ${e(o.cust_note)}</p>`:''}${(o.media||[]).length?`<div class="ska skmed">${o.media.map(p=>/\.(mp4|mov|webm)$/.test(p)?`<video data-skv="${e(p)}" controls playsinline preload="metadata"></video>`:`<img data-skp="${e(p)}" alt="Kundens billede">`).join('')}</div>`:''}
   ${(o.note_paths||[]).length?`<div class="ska" style="align-items:flex-start"><span class="hint">✏️ Fars note:</span>${o.note_paths.map(p=>`<img data-skp="${e(p)}" alt="note" style="width:150px;background:#fff;border-radius:8px;cursor:zoom-in">`).join('')}</div>`:''}${o.sms_modtaget_at||o.sms_klar_at?`<p class="hint">📱 SMS sendt: ${o.sms_modtaget_at?'modtaget ✓':''} ${o.sms_klar_at?'· klar ✓':''}</p>`:''}
   ${open?detail(o):`<div class="ska"><button class="btn sm" type="button" data-sk="open" data-id="${o.id}">Åbn ›</button>${quick(o)}</div>`}</div>`}
function quick(o){const b=(a,l,cls='line')=>`<button class="btn ${cls} sm" type="button" data-sk="${a}" data-id="${o.id}">${l}</button>`;
  return {afventer:o.wish_date?b('acceptWish','✓ Godkend kundens tid'):'',bekraeftet:b('st','✓ Hentet','')+'',hentet:b('st','→ Givet til far',''),i_arbejde:b('st','✓ Klar',''),klar:o.source==='butik'?b('st','✓ Udleveret',''):b('st','✓ Leveret','')}[o.status]||''}
function detail(o){const id=o.id,b=(a,l,cls='line',x='')=>`<button class="btn ${cls} sm" type="button" data-sk="${a}" data-id="${id}" ${x}>${l}</button>`,sg=S.sug[id];
  let h='<div style="margin-top:10px">';
  if(o.status==='afventer'&&o.source==='online'){h+=offerBox(o);h+=manual(o,'pickup')}
  else if(o.status==='afventer'){
    h+=`<div class="ska">${o.wish_date?b('acceptWish','✓ Godkend kundens tid ('+dk(o.wish_date)+')',''):''}${b('suggest','📅 Foreslå 3 tider')}</div>`;
    if(sg)h+=sugBox(o,sg,'sendOffers','Send de valgte tider');
    h+=manual(o,'pickup')}
  if(o.status==='tider_sendt'&&o.offer_sent_at){h+=`<p class="skm">📱 Sendt ${e(new Date(o.offer_sent_at).toLocaleString('da-DK'))} – kunden godkender via linket (du får en besked på telefonen). Eller tryk her, hvis kunden svarede på anden måde:</p>`}
  if(o.status==='tider_sendt'){h+=`<p class="skm">Sendt til kunden – tryk på den tid, kunden valgte:</p><div class="ska">${(o.offers||[]).map((x,i)=>`<button class="btn sm" type="button" data-sk="chose" data-id="${id}" data-i="${i}">${i+1}) ${e(dk(x.date))} ${e(x.slot)}</button>`).join('')}</div>${o.source==='online'?resend(o):smsBtn(o,'tider','Send tiderne igen')}${manual(o,'pickup')}`}
  if(o.status==='bekraeftet')h+=`<div class="ska">${b('st','✓ Hentet','')}</div>${smsBtn(o,'bekraeftet','SMS: vi henter')}`;
  if(o.status==='hentet')h+=`<div class="ska">${b('st','→ Givet til far','')}</div>`;
  if(o.status==='i_arbejde')h+=`<div class="ska">${b('st','✓ Klar','')}</div>${o.source==='butik'?smsBtn(o,'modtaget','SMS: vi har modtaget tøjet'):''}`;
  if(o.status==='klar'){if(o.source==='butik')h+=`${smsBtn(o,'klar','SMS: klar til afhentning')}<div class="ska">${b('st','✓ Udleveret (tjek billedet!)','')}</div>`;
    else{h+=`<div class="ska">${b('suggestDel','📅 Foreslå 3 leveringstider')}</div>`;if(sg)h+=sugBox(o,sg,'sendDel','Send leveringstiderne');
      if((o.offers||[]).length&&o.offers[0].kind==='delivery')h+=`<p class="skm">Kunden valgte:</p><div class="ska">${o.offers.map((x,i)=>`<button class="btn line sm" type="button" data-sk="choseDel" data-id="${id}" data-i="${i}">${i+1}) ${e(dk(x.date))} ${e(x.slot)}</button>`).join('')}</div>${smsBtn(o,'levtider','Send leveringstiderne')}`;
      if(o.delivery_date)h+=smsBtn(o,'levering','SMS: vi kommer med tøjet');
      h+=manual(o,'delivery')+`<div class="ska">${b('st','✓ Leveret','')}</div>`}}
  h+=`<div class="ska" style="border-top:1px solid var(--line);padding-top:10px">${b('labels','🏷 Print mærker')}${b('paid',o.paid?'Marker som ikke betalt':'✓ Betalt')}${!['udleveret','leveret','annulleret'].includes(o.status)?b('cancel','Annullér'):''}${b('close','Luk')}</div>
   <p class="skm">📞 ${e(o.phone)}${o.email?' · '+e(o.email):''}${o.address?' · '+e(o.address):''}${o.note?`<br>Note: ${e(o.note)}`:''}<br>Fars andel: ${kr(o.tailor_cost)} · Oprettet ${e(new Date(o.created_at).toLocaleString('da-DK'))}</p></div>`;
  return h}
/* v12.48: online-forespørgsel → Farshids forslag: pris (fra kundens valg), 3 tider (ture i nærheden), færdig SMS-tekst. «✓ Godkend og send» = SMS med link. */
const LINK=o=>`https://stjerneskraedderi.dk/s.html?t=${o.public_token}`;
function offerText(o,work,drive,picks){const t=(+work||0)+(+drive||0);return `Hej ${fn(o.name)}, tak for din forespørgsel (${o.code}).\n${+drive>0?`Arbejde: ${work} kr.\nKørsel: ${drive} kr.\nFast pris i alt: ${t} kr.`:`Fast pris: ${t} kr.`}\nVi kan hente dit tøj:\n${picks.map((x,i)=>`${i+1}) ${dk(x.date)} kl. ${x.slot}`).join('\n')}\nSe og godkend her: ${LINK(o)}\nVenlig hilsen\nStjerne Skrædderi`}
function offerBox(o){const sg=S.sug[o.id];
  if(!sg){if(o.postcode&&!S.sugLoading){S.sugLoading=true;C.db.rpc('sk_suggest',{p_postcode:o.postcode,p_kind:'pickup'}).then(r=>{S.sugLoading=false;S.sug[o.id]=r.data||[];C.rerender()})}
    if(o.postcode)return '<p class="hint">Finder tider, hvor vi alligevel kører i nærheden …</p>';S.sug[o.id]=[]}
  const list=S.sug[o.id]||[],picks=list.slice(0,3),dr=o.drive_fee||0,tot=Math.max(0,(o.total||0)-dr);
  return `<div class="skoffer"><h4 style="margin:6px 0">📝 Forslag til kunden</h4>
   ${prisliste()}<div class="ska"><label>Arbejde (kr.) <input type="number" min="0" step="5" value="${tot}" data-skofp="${o.id}" style="width:110px;min-height:40px"></label><label>Kørsel (kr.) <input type="number" min="0" step="5" value="${dr}" data-skofk="${o.id}" style="width:110px;min-height:40px"></label></div><p class="hint" style="margin:4px 0 0">Kunden ser arbejde + kørsel og prisen i alt.</p>
   <p class="skm">Tider (højst 3):</p>${list.length?`<div class="sks">${list.slice(0,6).map((x,i)=>`<label><input type="checkbox" data-skoc="${o.id}" value="${i}" ${i<3?'checked':''}> <b>${e(dk(x.date))} kl. ${e(x.slot)}</b> <span class="hint">${x.same?x.same+' stop i samme postnr.':''}${x.near?' · '+x.near+' i nærheden':''}</span></label>`).join('')}</div>`:'<p class="hint">Ingen ture i nærheden – tilføj selv en tid herunder.</p>'}
   <div class="ska"><input type="date" data-skod="${o.id}" style="min-height:40px"><select data-skos="${o.id}" style="min-height:40px">${SLOTS.map(x=>`<option>${x}</option>`).join('')}</select><button class="btn line sm" type="button" data-sk="offerAdd" data-id="${o.id}">+ Tilføj tid</button></div>
   <p class="skm">Tekst til kunden (sendes fra DIN egen telefon/mail – gratis):</p>
   <textarea data-skot="${o.id}" rows="8" maxlength="600" style="width:100%;font:inherit">${e(offerText(o,tot,dr,picks))}</textarea>
   <div class="ska"><button class="btn line sm" type="button" data-sk="offerRe" data-id="${o.id}">↻ Lav teksten igen</button></div>${via(o)}</div>`}
function via(o){const p=o.contact_pref,c=k=>p===k?'btn sm':'btn line sm';
  return `<p class="skm" style="margin-top:10px">${p?'Kunden ønsker: <b>'+PREF[p]+'</b>':'Kunden har ikke valgt kontaktmåde endnu'}</p><div class="ska"><a class="${c('ring')}" href="tel:+45${e(o.phone)}">📞 Ring ${e(o.phone)}</a><button class="${c('sms')}" type="button" data-sk="offerVia" data-v="sms" data-id="${o.id}">📱 Send SMS fra min telefon</button>${o.email?`<button class="${c('email')}" type="button" data-sk="offerVia" data-v="email" data-id="${o.id}">✉️ Send e-mail</button>`:''}<button class="btn line sm" type="button" data-sk="offerOk" data-id="${o.id}">✓ Aftalt i telefonen</button></div><p class="hint">SMS/e-mail åbner din egen app med teksten – tryk bare send. Kunden godkender via linket, og du får en besked. Har I aftalt det i telefonen, så tryk «✓ Aftalt i telefonen» (den første valgte tid bruges).</p>`}
function resend(o){return `<div class="ska"><a class="btn line sm" href="tel:+45${e(o.phone)}">📞 Ring ${e(o.phone)}</a><a class="btn line sm" href="${smsHref(o,o.offer_text||'')}">📱 Send igen (SMS)</a>${o.email?`<a class="btn line sm" href="${mailHref(o,o.offer_text||'')}">✉️ Send igen (e-mail)</a>`:''}</div>`}
const smsHref=(o,t)=>`sms:+45${o.phone}?body=${encodeURIComponent(t)}`;
const mailHref=(o,t)=>`mailto:${o.email}?subject=${encodeURIComponent('Din forespørgsel hos Stjerne Skrædderi ('+o.code+')')}&body=${encodeURIComponent(t)}`;
function offerPicks(id){const list=S.sug[id]||[];return [...document.querySelectorAll(`[data-skoc="${id}"]:checked`)].map(x=>list[+x.value]).filter(Boolean).slice(0,3)}
function sugBox(o,sg,act,label){if(!sg.length)return `<p class="hint">Ingen ture i nærheden de næste 14 dage – vælg en tid selv herunder.</p>`;
  return `<div class="sks">${sg.map((x,i)=>`<label><input type="checkbox" data-skc="${o.id}" value="${i}" checked> <b>${e(dk(x.date))} kl. ${e(x.slot)}</b> <span class="hint">${x.same?x.same+' stop i samme postnr.':''}${x.same&&x.near?' + ':''}${x.near?x.near+' i nærheden':''}</span></label>`).join('')}</div><div class="ska"><button class="btn sm" type="button" data-sk="${act}" data-id="${o.id}">${e(label)}</button></div>`}
function manual(o,kind){return `<details style="margin-top:8px"><summary class="hint" style="cursor:pointer">Vælg tid selv</summary><form data-skform="${kind}" data-id="${o.id}" class="ska"><input type="date" name="d" required style="min-height:40px"><select name="s" style="min-height:40px">${SLOTS.map(s=>`<option>${s}</option>`).join('')}</select><button class="btn sm" type="submit">Gem ${kind==='pickup'?'afhentning':'levering'}</button></form></details>`}

function newForm(){const row=i=>`<div class="skrow"><select name="kind${i}">${KINDS.map(k=>`<option>${k}</option>`).join('')}</select><select name="task${i}">${TASKS.map(k=>`<option>${k}</option>`).join('')}</select><input name="qty${i}" type="number" min="1" max="50" value="1" aria-label="Antal"><input name="price${i}" type="number" min="0" step="1" placeholder="Pris kr." aria-label="Pris"><input name="detail${i}" placeholder="Detalje, fx 3 cm, sort tråd" style="grid-column:1/-1"><input name="photo${i}" type="file" accept="image/*" capture="environment"></div>`;
  return `<form data-skform="new" class="grid" style="gap:10px">
   <div class="ska skrad"><label><input type="radio" name="source" value="butik" checked> Butik (kunden står her)</label><label><input type="radio" name="source" value="online"> Online / telefon</label></div>
   <h3 style="margin:6px 0 0">Tøjet</h3>${Array.from({length:S.rows},(_,i)=>row(i)).join('')}
   <div><button class="btn line sm" type="button" data-sk="addrow">+ Et stykke mere</button></div>
   <h3 style="margin:6px 0 0">Kunden</h3>
   <input name="name" required maxlength="80" placeholder="Fornavn og efternavn" autocomplete="off">
   <input name="phone" required inputmode="numeric" placeholder="Mobil (8 cifre)" autocomplete="off">
   <input name="email" type="email" placeholder="E-mail (valgfri)">
   <input name="address" placeholder="Adresse (kun online)"><div class="ska"><input name="postcode" inputmode="numeric" maxlength="4" placeholder="Postnr." style="width:110px"><input name="city" placeholder="By"></div>
   <div class="ska"><label>Ønsket dag <input type="date" name="wish_date"></label><select name="wish_slot"><option value="">Tidsrum</option>${SLOTS.map(s=>`<option>${s}</option>`).join('')}</select></div>
   <input name="tailor_cost" type="number" min="0" placeholder="Fars andel kr. (valgfri)">
   <label><input type="checkbox" name="also_rens"> Skal også renses hos JustDry</label>
   <textarea name="note" maxlength="1000" placeholder="Note (valgfri)"></textarea>
   <button class="btn" type="submit">Gem ordre</button><p class="hint" id="skMsg"></p></form>`}

function econ(){const m=S.month,O=S.orders.filter(o=>o.status!=='annulleret'&&(o.done_at||o.created_at).slice(0,7)===m),done=O.filter(o=>['udleveret','leveret'].includes(o.status));
  const tot=done.reduce((a,o)=>a+o.total,0),far=done.reduce((a,o)=>a+o.tailor_cost,0),open=O.filter(o=>!['udleveret','leveret'].includes(o.status));
  return `<div class="ska" style="margin-bottom:10px"><label>Måned <input type="month" value="${e(m)}" data-skmonth></label></div><div class="skg"><div><b>${done.length}</b>afsluttede ordrer</div><div><b>${kr(tot)}</b>omsætning</div><div><b>${kr(far)}</b>til Stjerne Skrædderi</div><div><b>${kr(tot-far)}</b>til dig (kørsel + tillæg)</div><div><b>${open.length}</b>i gang</div><div><b>${done.filter(o=>!o.paid).length}</b>ikke betalt</div></div>
   <p class="hint" style="margin-top:10px">Tallene tæller ordrer, der er udleveret/leveret i måneden. Fars andel skrives på ordren («Fars andel kr.»).</p>`}

const TODO=[['adm_google','Far gør Farshid til administrator på Google-profilen (Stjerne Skrædderi)'],['adm_fb','Far gør Farshid til administrator på Facebook-siden'],['adm_ig','Instagram: få adgang eller opret konto'],['domain','Find ud af, hvor stjerneskraedderi.dk er registreret (og login)'],['tablet','Køb tablet til butikken (Android)'],['printer','Køb labelprinter til butikken (Niimbot B1)'],['sms','SMS-konto (fx GatewayAPI) til automatiske beskeder'],['prices','Fars prisliste (alle ydelser)'],['photos','Fars originale før/efter-billeder (fra hans telefon)']];
function chan(){let t={};try{t=JSON.parse(set('sk_todo')||'{}')}catch(x){}
  const L=[['google','Google-profil (link)'],['facebook','Facebook-side'],['instagram','Instagram'],['web','Hjemmeside']];
  return `<h3>Kanaler</h3><form data-skform="chan" class="grid" style="gap:8px">${L.map(([k,n])=>`<label>${n}<input name="${k}" value="${e(set('sk_channel_'+k))}" placeholder="https://…"></label>${set('sk_channel_'+k)?`<a class="hint" href="${e(set('sk_channel_'+k))}" target="_blank" rel="noopener">Åbn ↗</a>`:''}`).join('')}<button class="btn sm" type="submit">Gem links</button></form>
   <p class="hint" style="margin-top:8px">Når du er administrator på fars Google-profil, svarer Claude på hans anmeldelser på samme måde som for JustDry (5★ selv, 1–3★ som forslag i Kontor).</p>
   <h3 style="margin-top:16px">Opgaver før start</h3><div class="sktodo">${TODO.map(([k,n])=>`<label><input type="checkbox" data-sktodo="${k}" ${t[k]?'checked':''}> <span>${e(n)}</span></label>`).join('')}</div>
   <h3 style="margin-top:16px">Tablet i butikken</h3><p class="hint">Far åbner <b>justdry.dk/skraedder.html</b> på tabletten (læg den på hjemmeskærmen). Persisk, 3 store knapper: ny kunde med foto → kunden skriver navn + mobil → mærker printes; scan → «klar» → «udleveret».</p><div style="margin-top:8px">${C.invites?C.invites():''}</div>
   <h3 style="margin-top:16px">Opslag</h3><p class="hint">Læg fars billeder i 🎬 Medie & Marketing med noten «Skrædderi» – så skriver Claude opslag til hans Facebook/Instagram, som du godkender.</p>`}

async function photoBlob(f){try{const bm=await createImageBitmap(f),k=Math.min(1,1600/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,'image/jpeg',.85))}catch(x){return f}}
async function upd(id,patch,msg){const {data,error}=await C.db.from('sk_orders').update(patch).eq('id',id).select();if(error){C.toast('Fejl: '+C.friendly(error.message),true);return false}const i=S.orders.findIndex(o=>o.id===id);if(i>=0&&data&&data[0])S.orders[i]=data[0];if(msg)C.toast(msg);C.rerender();return true}
const NEXT={bekraeftet:'hentet',hentet:'i_arbejde',i_arbejde:'klar'};
function labels(o){const it=items(o),w=window.open('','_blank');if(!w){C.toast('Tillad pop-up for at printe',true);return}
  let n=0;const tot=it.reduce((a,i)=>a+i.qty,0);
  const L=it.flatMap(i=>Array.from({length:i.qty},()=>{n++;return `<div class="lab">${window.JDQR?JDQR.svg(i.code,100):''}<div><div class="b">Stjerne Skrædderi</div><div class="c">${e(o.code)} · ${n}/${tot}</div><div>${e(i.kind)} · ${e(i.task)}</div>${i.detail?`<div>${e(i.detail)}</div>`:''}<div>Ind: ${e(new Date(o.created_at).toLocaleDateString('da-DK'))} · ${o.source==='butik'?'Butik':'Online'}</div></div></div>`}));
  w.document.write(`<!doctype html><meta charset="utf-8"><title>${e(o.code)}</title><style>body{font:12px system-ui;margin:0}.lab{width:62mm;height:29mm;display:grid;grid-template-columns:24mm 1fr;gap:2mm;align-items:center;padding:1.5mm 2mm;page-break-after:always;overflow:hidden}.lab svg{width:24mm;height:24mm}.b{font:italic 700 11pt Georgia}.c{font:700 11pt monospace}@page{size:62mm 29mm;margin:0}</style>${L.join('')}<script>onload=()=>print()<\/script>`);w.document.close()}

SK.after=root=>{if(!pvDone){pvDone=true;pushVerify().then(ch=>{if(ch)C.rerender()})}if(S.tab==='udgifter'&&window.JDSKU)JDSKU.after(root);if(S.tab==='galleri'&&window.JDSKG){JDSKG.after(root);return}root.querySelectorAll('video[data-skv]:not([src])').forEach(v=>{const p=v.dataset.skv;if(!S.urls.has(p))S.urls.set(p,C.db.storage.from('skraedder').createSignedUrl(p,3600).then(r=>r&&r.data&&r.data.signedUrl||'').catch(()=>''));S.urls.get(p).then(u=>{if(u)v.src=u})});
  root.querySelectorAll('img[data-skp]:not([src])').forEach(im=>{const p=im.dataset.skp;if(!S.urls.has(p))S.urls.set(p,C.db.storage.from('skraedder').createSignedUrl(p,3600).then(r=>r&&r.data&&r.data.signedUrl||'').catch(()=>''));S.urls.get(p).then(u=>{if(u){im.src=u;im.onclick=()=>window.open(u,'_blank')}})});
  const mo=root.querySelector('[data-skmonth]');if(mo)mo.onchange=()=>{S.month=mo.value;C.rerender()};
  root.querySelectorAll('[data-sktodo]').forEach(cb=>cb.onchange=async()=>{let t={};try{t=JSON.parse(set('sk_todo')||'{}')}catch(x){}if(cb.checked)t[cb.dataset.sktodo]=1;else delete t[cb.dataset.sktodo];const v=JSON.stringify(t);const {error}=await C.db.from('settings').upsert([{key:'sk_todo',value:v}]);if(error){C.toast('Fejl: '+C.friendly(error.message),true);return}C.setSetting('sk_todo',v)});
  root.querySelectorAll('form[data-skform]').forEach(f=>f.onsubmit=async ev=>{ev.preventDefault();const k=f.dataset.skform,id=+f.dataset.id,F=new FormData(f);
    if(k==='pickup'||k==='delivery'){const d=F.get('d'),s=F.get('s');if(!d)return;await upd(id,k==='pickup'?{pickup_date:d,pickup_slot:s,status:'bekraeftet'}:{delivery_date:d,delivery_slot:s},k==='pickup'?'Afhentning gemt – send SMS til kunden':'Levering gemt');return}
    if(k==='chan'){const rows=['google','facebook','instagram','web'].map(x=>({key:'sk_channel_'+x,value:String(F.get(x)||'').trim().slice(0,200)}));const {error}=await C.db.from('settings').upsert(rows);if(error){C.toast('Fejl: '+C.friendly(error.message),true);return}rows.forEach(r=>C.setSetting(r.key,r.value));C.toast('Gemt');C.rerender();return}
    if(k==='new'){const btn=f.querySelector('button[type=submit]'),msg=f.querySelector('#skMsg');const phone=String(F.get('phone')||'').replace(/\D/g,'').replace(/^(0045|45)(?=\d{8}$)/,'');
      if(phone.length!==8){msg.textContent='Mobilnummeret skal være 8 cifre.';return}
      const src=F.get('source'),rows=[];for(let i=0;i<S.rows;i++)rows.push({kind:F.get('kind'+i),task:F.get('task'+i),qty:Math.max(1,+F.get('qty'+i)||1),price:Math.max(0,Math.round(+F.get('price'+i)||0)),detail:String(F.get('detail'+i)||'').trim().slice(0,300)||null,file:F.get('photo'+i)});
      const total=rows.reduce((a,r)=>a+r.price*r.qty,0);btn.disabled=true;msg.textContent='Gemmer …';
      const pc=String(F.get('postcode')||'').trim();
      const o={source:src,status:src==='butik'?'i_arbejde':'afventer',name:String(F.get('name')).trim(),phone,email:String(F.get('email')||'').trim()||null,address:String(F.get('address')||'').trim()||null,postcode:/^\d{4}$/.test(pc)?pc:null,city:String(F.get('city')||'').trim()||null,wish_date:F.get('wish_date')||null,wish_slot:F.get('wish_slot')||null,tailor_cost:Math.max(0,Math.round(+F.get('tailor_cost')||0)),also_rens:!!F.get('also_rens'),note:String(F.get('note')||'').trim()||null,total};
      const r=await C.db.from('sk_orders').insert(o).select();if(r.error||!r.data||!r.data[0]){btn.disabled=false;msg.textContent='Fejl: '+C.friendly((r.error||{}).message||'');return}
      const ord=r.data[0],its=[];
      for(const x of rows){let path=null;if(x.file&&x.file.size){const b=await photoBlob(x.file);path='sk/'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(16).padStart(8,'0')+'-0000-4000-8000-'+Math.random().toString(16).slice(2,14).padEnd(12,'0'))+'.jpg';const up=await C.db.storage.from('skraedder').upload(path,b,{contentType:'image/jpeg'});if(up&&up.error){path=null;C.toast('Foto kunne ikke gemmes',true)}}
        its.push({order_id:ord.id,kind:x.kind,task:x.task,qty:x.qty,price:x.price,detail:x.detail,photo_path:path})}
      let bad=null;for(const it of its){const ri=await C.db.from('sk_items').insert(it).select();if(ri.error)bad=ri.error;else(ri.data||[]).forEach(i=>S.items.push(i))}if(bad)C.toast('Fejl: '+C.friendly(bad.message),true);
      S.orders.unshift(ord);S.rows=1;S.tab='ordrer';S.f='aktive';S.open=ord.id;C.toast(`✓ ${ord.code} gemt`);C.rerender();return}
  })};

SK.click=async b=>{const a=b.dataset.sk,id=+b.dataset.id,o=S.orders.find(x=>x.id===id);
  if(/^u-/.test(a)&&window.JDSKU){JDSKU.click(b);return}
  if(/^g-/.test(a)&&window.JDSKG){JDSKG.click(b);return}
  if(a==='tab'){S.tab=b.dataset.v;C.rerender();return}
  if(a==='f'){S.f=b.dataset.v;C.rerender();return}
  if(a==='addrow'){S.rows=Math.min(15,S.rows+1);C.rerender();return}
  if(a==='open'){S.open=id;C.rerender();return}
  if(a==='close'){S.open=null;C.rerender();return}
  if(a==='copy'){try{await navigator.clipboard.writeText(b.dataset.t);C.toast('Kopieret')}catch(x){C.toast('Kunne ikke kopiere',true)}return}
  if(a==='push'){await pushSub();return}
  if(!o)return;
  if(a==='offerAdd'){const d=document.querySelector(`[data-skod="${id}"]`).value,sl=document.querySelector(`[data-skos="${id}"]`).value;if(!d){C.toast('Vælg en dato',true);return}(S.sug[id]=S.sug[id]||[]).unshift({date:d,slot:sl});C.rerender();return}
  if(a==='offerRe'){const t=Math.round(+document.querySelector(`[data-skofp="${id}"]`).value||0),k=Math.round(+document.querySelector(`[data-skofk="${id}"]`).value||0);document.querySelector(`[data-skot="${id}"]`).value=offerText(o,t,k,offerPicks(id));return}
  if(a==='offerVia'||a==='offerOk'){const k=Math.round(+document.querySelector(`[data-skofk="${id}"]`).value||0),w=Math.round(+document.querySelector(`[data-skofp="${id}"]`).value||0),t=w+k,picks=offerPicks(id),text=document.querySelector(`[data-skot="${id}"]`).value.trim();
    if(!picks.length){C.toast('Vælg mindst én tid',true);return}if(!(t>0)){C.toast('Skriv prisen',true);return}
    const offers=picks.map(x=>({date:x.date,slot:x.slot,kind:'pickup'}));
    if(a==='offerOk'){if(!confirm(`Aftalt i telefonen med ${o.name}?\n${dk(picks[0].date)} kl. ${picks[0].slot} – ${t} kr.`))return;
      await upd(id,{offers,total:t,drive_fee:k,offer_text:text,pickup_date:picks[0].date,pickup_slot:picks[0].slot,status:'bekraeftet',accepted_at:new Date().toISOString()},'✓ Aftalt – skal hentes');delete S.sug[id];return}
    if(!text){C.toast('Skriv en tekst',true);return}
    const ok=await upd(id,{offers,total:t,drive_fee:k,offer_text:text,status:'tider_sendt',offer_sent_at:new Date().toISOString()},'Gemt – send nu fra din app');if(!ok)return;delete S.sug[id];
    location.href=b.dataset.v==='email'?mailHref(o,text):smsHref(o,text);return}
  if(a==='offerSend'){const k=Math.round(+document.querySelector(`[data-skofk="${id}"]`).value||0),t=Math.round(+document.querySelector(`[data-skofp="${id}"]`).value||0)+k,picks=offerPicks(id),text=document.querySelector(`[data-skot="${id}"]`).value.trim();
    if(!picks.length){C.toast('Vælg mindst én tid',true);return}if(!text){C.toast('Skriv en tekst',true);return}
    if(!confirm(`Send til ${o.name} (${o.phone})?\n\n${text}`))return;b.disabled=true;
    const r=await C.db.functions.invoke('sk-sms',{body:{order_id:id,kind:'tilbud',text,total:t,drive_fee:k,offers:picks.map(x=>({date:x.date,slot:x.slot}))}});b.disabled=false;
    const d=r&&r.data;if(!d||!d.ok){C.toast(d&&d.error==='nokey'?'SMS er ikke sat op':'SMS kunne ikke sendes – prøv igen',true);return}
    const i=S.orders.findIndex(x=>x.id===id);if(i>=0&&d.order)S.orders[i]=d.order;delete S.sug[id];C.toast('✓ Sendt – kunden vælger tid via linket');C.rerender();return}
  if(a==='acceptWish'){await upd(id,{pickup_date:o.wish_date,pickup_slot:o.wish_slot,status:'bekraeftet'},'Godkendt – send SMS til kunden');S.open=id;C.rerender();return}
  if(a==='suggest'||a==='suggestDel'){if(!o.postcode){C.toast('Ordren mangler postnummer',true);return}b.disabled=true;const {data,error}=await C.db.rpc('sk_suggest',{p_postcode:o.postcode,p_kind:a==='suggest'?'pickup':'delivery'});b.disabled=false;if(error){C.toast('Fejl: '+C.friendly(error.message),true);return}S.sug[id]=data||[];S.open=id;C.rerender();return}
  if(a==='sendOffers'||a==='sendDel'){const sg=S.sug[id]||[],pick=[...document.querySelectorAll(`[data-skc="${id}"]:checked`)].map(x=>sg[+x.value]).filter(Boolean);if(!pick.length){C.toast('Vælg mindst én tid',true);return}
    const kind=a==='sendOffers'?'pickup':'delivery';await upd(id,{offers:pick.map(x=>({date:x.date,slot:x.slot,kind})),...(kind==='pickup'?{status:'tider_sendt'}:{})},'Gemt – tryk «Send SMS»');delete S.sug[id];S.open=id;C.rerender();return}
  if(a==='chose'){const x=(o.offers||[])[+b.dataset.i];if(x)await upd(id,{pickup_date:x.date,pickup_slot:x.slot,status:'bekraeftet'},'Tid valgt – send bekræftelse');return}
  if(a==='choseDel'){const x=(o.offers||[])[+b.dataset.i];if(x)await upd(id,{delivery_date:x.date,delivery_slot:x.slot},'Leveringstid gemt – send SMS');return}
  if(a==='st'){const to=NEXT[o.status]||(o.status==='klar'?(o.source==='butik'?'udleveret':'leveret'):null);if(!to)return;if(['udleveret','leveret'].includes(to)){const now=confirm('Er kunden her nu og henter tøjet?\n\nOK = ja, kunden er her (tak-SMS sendes)\nAnnuller = allerede hentet tidligere (ingen SMS)');await upd(id,now?{status:to}:{status:to,skip_review_sms:true},now?'✓ '+ST[to]:'✓ '+ST[to]+' – ingen SMS');return}await upd(id,{status:to},'✓ '+ST[to]);return}
  if(a==='paid'){await upd(id,{paid:!o.paid},o.paid?'Ikke betalt':'✓ Betalt');return}
  if(a==='cancel'){if(!confirm('Annullér '+o.code+'?'))return;await upd(id,{status:'annulleret'},'Annulleret');return}
  if(a==='labels'){labels(o);return}
};
document.addEventListener('click',ev=>{document.querySelectorAll('details.skpl[open]').forEach(d=>{if(!d.contains(ev.target))d.removeAttribute('open')})});
window.JDSK=SK;
})();
