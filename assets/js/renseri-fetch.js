/* v12.55 (Farshid «بزن» 6. dec kl. 21.23): det rene tøj tjekkes på renseriet – som kort i en bunke (Wallet).
   Scan ét stykke (JustDry-mærket eller renseriets eget) → kundens bunke åbner med et kort pr. stykke (foto fra afhentningen).
   Kortet bliver grønt, når stykket scannes, eller ved tryk «✓ Er her» (= set med øjnene, gemmes sådan).
   Alle grønne → stor grøn «✓ OK» → bunken samles og lægges væk. Mangler et stykke → «❌ Er her ikke» → vis billedet til renseriet
   → «Bekræft: var ikke på renseriet» (tid + GPS) – ordren leveres ikke i dag. «⚠️ Problem» = foto på renseriet.
   Til sidst: rækkefølgen i bilen. Samme bunke bruges ved døren (mode 'door': scan_garment 'delivered').
   Bruger window.JDDRV fra driver.js. Ingen alert/confirm-dialoger. */
(()=>{
const I={
  da:{rf_btn:'🧺 Hent det rene tøj',rf_btn_n:'🧺 Hent det rene tøj ({n})',rf_h:'🧺 Det rene tøj',rf_close:'Luk',rf_scan:'Scan et stykke – så åbner kundens kort',
    rf_count:'{d} af {n} kunder tjekket',rf_none:'Intet rent tøj at hente lige nu.',rf_load:'Henter …',rf_open:'Tryk for at åbne',
    rf_here:'✓ Er her',rf_not:'❌ Er her ikke',rf_issue:'⚠️ Problem (foto)',rf_ok:'✓ OK – alt er her',rf_okn:'{d} af {n} tjekket',
    rf_scanned:'✓ scannet',rf_eye:'✓ set med øjnene',rf_done:'✓ OK',rf_miss_h:'Vis billedet til renseriet',rf_miss_p:'Bed dem lede efter netop dette stykke. Finder de det, så scan det.',
    rf_miss_yes:'Bekræft: det var ikke på renseriet',rf_miss_back:'Tilbage',rf_missed:'⚠️ Manglede på renseriet – leveres senere',
    rf_issue_ok:'⚠️ Problem gemt med foto',rf_other:'Dette stykke hører til {l} – læg det i {l}s pose',rf_unknown:'Ukendt mærke',rf_notready:'Den ordre er ikke klar fra renseriet endnu',
    rf_dup:'Allerede tjekket',rf_err:'Kunne ikke gemme – prøv igen',rf_load_h:'🚚 Sådan lægger du poserne i bilen',rf_load_p:'Bagerst først – den første kunde ligger forrest, lige ved hånden.',
    rf_back:'bagerst',rf_front:'forrest',rf_lock:'Tjek først det rene tøj',rf_letter:'Pose {l}',rf_up:'Gemmer …',rf_door_h:'Aflever: {n} stykker'},
  en:{rf_btn:'🧺 Collect the clean clothes',rf_btn_n:'🧺 Collect the clean clothes ({n})',rf_h:'🧺 Clean clothes',rf_close:'Close',rf_scan:'Scan a piece – the customer\'s cards open',
    rf_count:'{d} of {n} customers checked',rf_none:'No clean clothes to collect right now.',rf_load:'Loading …',rf_open:'Tap to open',
    rf_here:'✓ It\'s here',rf_not:'❌ Not here',rf_issue:'⚠️ Problem (photo)',rf_ok:'✓ OK – everything is here',rf_okn:'{d} of {n} checked',
    rf_scanned:'✓ scanned',rf_eye:'✓ seen by eye',rf_done:'✓ OK',rf_miss_h:'Show the photo to the cleaner',rf_miss_p:'Ask them to look for exactly this piece. If they find it, scan it.',
    rf_miss_yes:'Confirm: it was not at the cleaner',rf_miss_back:'Back',rf_missed:'⚠️ Missing at the cleaner – delivered later',
    rf_issue_ok:'⚠️ Problem saved with photo',rf_other:'This piece belongs to {l} – put it in {l}\'s bag',rf_unknown:'Unknown tag',rf_notready:'That order is not ready from the cleaner yet',
    rf_dup:'Already checked',rf_err:'Could not save – try again',rf_load_h:'🚚 How to load the bags',rf_load_p:'Back first – the first customer goes in front, close at hand.',
    rf_back:'back',rf_front:'front',rf_lock:'Check the clean clothes first',rf_letter:'Bag {l}',rf_up:'Saving …',rf_door_h:'Hand over: {n} pieces'},
  fa:{rf_btn:'🧺 برداشتن لباس‌های تمیز',rf_btn_n:'🧺 برداشتن لباس‌های تمیز ({n})',rf_h:'🧺 لباس‌های تمیز',rf_close:'بستن',rf_scan:'یک لباس را اسکن کن – کارت‌های مشتری باز می‌شود',
    rf_count:'{d} از {n} مشتری چک شد',rf_none:'فعلاً لباس تمیزی برای برداشتن نیست.',rf_load:'در حال بارگذاری …',rf_open:'برای باز کردن بزن',
    rf_here:'✓ هست',rf_not:'❌ نیست',rf_issue:'⚠️ مشکل (عکس)',rf_ok:'✓ OK – همه هست',rf_okn:'{d} از {n} چک شد',
    rf_scanned:'✓ اسکن شد',rf_eye:'✓ با چشم دیده شد',rf_done:'✓ OK',rf_miss_h:'عکس را به خشکشویی نشان بده',rf_miss_p:'بگو دقیقاً همین لباس را پیدا کنند. اگر پیدا شد، اسکنش کن.',
    rf_miss_yes:'تأیید: در خشکشویی نبود',rf_miss_back:'برگشت',rf_missed:'⚠️ در خشکشویی کم بود – بعداً تحویل می‌شود',
    rf_issue_ok:'⚠️ مشکل با عکس ثبت شد',rf_other:'این لباس مال {l} است – در کیسهٔ {l} بگذار',rf_unknown:'برچسب ناشناس',rf_notready:'این سفارش هنوز از خشکشویی آماده نشده',
    rf_dup:'قبلاً چک شده',rf_err:'ذخیره نشد – دوباره امتحان کن',rf_load_h:'🚚 ترتیب گذاشتن کیسه‌ها در ماشین',rf_load_p:'اول عقب – مشتری اول جلو، دم دست.',
    rf_back:'عقب',rf_front:'جلو',rf_lock:'اول لباس‌های تمیز را چک کن',rf_letter:'کیسهٔ {l}',rf_up:'در حال ذخیره …',rf_door_h:'تحویل: {n} لباس'}};
if(window.JD_DRV_I18N)for(const l in I)Object.assign(window.JD_DRV_I18N[l]=window.JD_DRV_I18N[l]||{},I[l]);
const FORMATS=['qr_code','code_128','code_39','code_93','codabar','ean_13','ean_8','itf','upc_a','upc_e','data_matrix'];
const X=()=>window.JDDRV,T=(k,v)=>X().T(k,v),e=s=>X().esc(s);
function beep(ok){try{const a=new (window.AudioContext||window.webkitAudioContext)(),t=a.currentTime;(ok?[[880,0],[1320,.14]]:[[230,0],[170,.24]]).forEach(([f,d])=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.type=ok?'sine':'square';g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(ok?.3:.15,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.2);o.connect(g);g.connect(a.destination);o.start(t+d);o.stop(t+d+.22)})}catch(_){}
  try{navigator.vibrate&&navigator.vibrate(ok?90:[220,120,220])}catch(_){}}
function small(file,max=1600){return new Promise(res=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b||file),'image/jpeg',.85)};img.onerror=()=>res(file);img.src=u})}
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16));
const gps=()=>new Promise(res=>{if(!navigator.geolocation)return res(null);navigator.geolocation.getCurrentPosition(p=>res(p.coords),()=>res(null),{timeout:5000,maximumAge:60000})});
const lt=o=>o.letter||String(o.tracking||'').replace(/^JD-/,'');

/* st = {mode:'fetch'|'door', list:[orders], open:id, miss:garmentId, msg, bad, urls:{path:url}, done:Set, missed:Set} */
let st=null;
async function sign(paths){const need=paths.filter(p=>p&&!st.urls[p]);if(!need.length)return;
  try{const r=await X().db.storage.from('garment-intake').createSignedUrls(need,3600);(r.data||[]).forEach(x=>{if(x.signedUrl)st.urls[x.path]=x.signedUrl})}catch(_){}}
async function loadFetch(){const r=await X().db.rpc('driver_fetch_list');if(r.error)throw r.error;return r.data||[]}
async function loadDoor(id){const db=X().db,o=(X().orders()||[]).find(x=>x.id===id)||{id};
  const g=await db.from('garments').select('id,garment_code,partner_code,category,color,status').eq('order_id',id).order('id');
  const gs=g.data||[],ph=gs.length?await db.from('garment_photos').select('garment_id,storage_path,photo_type').in('garment_id',gs.map(x=>x.id)).order('id'):{data:[]};
  return [{id,tracking:o.tracking_code,name:String(o.name||'').split(' ')[0],letter:'',garments:gs.map(x=>{const p=(ph.data||[]).filter(y=>y.garment_id===x.id);
    return {id:x.id,code:x.garment_code,partner:x.partner_code,category:x.category,color:x.color,ok:x.status==='delivered',how:null,
      photo:(p.find(y=>y.photo_type==='overview')||p[0]||{}).storage_path||null}})}]}
const okAll=o=>o.garments.length&&o.garments.every(g=>g.ok);

function ov(){let o=document.getElementById('rfOv');if(!o){o=document.createElement('div');o.id='rfOv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.style.cssText='position:fixed;inset:0;z-index:61;background:#071D32;color:#fff;overflow:auto;padding:14px 14px 60px';
  o.innerHTML=`<style>
  #rfOv .rfw{max-width:560px;margin:0 auto;display:grid;gap:12px}#rfOv button{font:inherit}
  #rfOv .top{display:flex;justify-content:space-between;align-items:center;gap:8px}#rfOv h2{margin:0;font-size:22px}
  #rfOv .x{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #3a5a7a;background:transparent;color:#fff}
  #rfOv .sc{background:#0C2A45;border-radius:14px;padding:10px}#rfOv .sc .jds-in{width:100%;min-height:48px;font-size:18px;border-radius:10px;padding:0 10px}
  #rfOv .sc .jds-row{display:flex;gap:8px;margin-top:8px}#rfOv .sc .jds-row button{flex:1;min-height:52px;border-radius:12px;border:0;font-weight:800;font-size:17px}
  #rfOv .sc .jds-cam{background:#C9A45A;color:#071D32}#rfOv .sc video{width:100%;border-radius:12px;margin-top:8px}#rfOv .sc .jds-stop{width:100%;min-height:44px;margin-top:6px;border-radius:10px;border:0}
  #rfOv .msg{padding:12px 14px;border-radius:12px;font-weight:800;font-size:17px;color:#fff !important}
  #rfOv .stk{position:relative;border:0;background:none;color:#fff;text-align:start;padding:0;cursor:pointer;width:100%}
  #rfOv .stk .pile{position:relative;height:96px}
  #rfOv .stk .pc{position:absolute;inset:0 auto auto 0;width:100%;height:84px;border-radius:16px;background:#123554;border:1px solid #2c5275;box-shadow:0 4px 14px rgba(0,0,0,.35);overflow:hidden}
  #rfOv .stk .pc img{position:absolute;inset-inline-end:0;top:0;height:100%;width:40%;object-fit:cover;opacity:.9}
  #rfOv .stk .lab{position:absolute;inset:0;padding:12px 14px;display:grid;align-content:center;gap:2px;z-index:5}
  #rfOv .stk .lab b{font-size:19px}#rfOv .stk .lab span{color:#C9D3DD;font-size:15px}
  #rfOv .done .pc{background:#14472f;border-color:#2b7a52}#rfOv .missd .pc{background:#5a1f1a;border-color:#a33}
  #rfOv .cards{display:grid;gap:12px}
  #rfOv .card{border-radius:18px;background:#fff;color:#071D32;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.35);animation:rfIn .25s ease both}
  #rfOv .card.g{outline:4px solid #1E9A62}#rfOv .card img{display:block;width:100%;max-height:46vh;object-fit:contain;background:#eef1f4}
  #rfOv .card .nf{height:120px;display:grid;place-items:center;background:#eef1f4;font-size:40px}
  #rfOv .card .in{padding:10px 12px;display:grid;gap:8px}#rfOv .card .row{display:flex;justify-content:space-between;gap:8px;align-items:center;font-weight:700}
  #rfOv .card .tag{font-size:13px;color:#506070}#rfOv .card .st{color:#1E7A52;font-weight:800}
  #rfOv .card .bt{display:grid;grid-template-columns:1fr 1fr;gap:8px}#rfOv .card .bt button,#rfOv .card .bt label{min-height:52px;border-radius:12px;border:0;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center;cursor:pointer}
  #rfOv .yes{background:#1E7A52;color:#fff}#rfOv .no{background:#B3261E;color:#fff}#rfOv .iss{background:#F2E3BE;color:#071D32;grid-column:1/-1}
  #rfOv .okb{position:sticky;bottom:10px;min-height:66px;border-radius:18px;border:0;font-weight:900;font-size:21px;background:#1E9A62;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.4)}
  #rfOv .okb[disabled]{background:#3a4f63;color:#c9d3dd}
  #rfOv .miss{background:#5a1f1a;border-radius:16px;padding:14px;display:grid;gap:10px}#rfOv .miss img{width:100%;border-radius:12px;max-height:40vh;object-fit:contain;background:#fff}
  #rfOv .miss button{min-height:54px;border-radius:12px;border:0;font-weight:800;font-size:17px}
  #rfOv .ld{background:#0C2A45;border-radius:14px;padding:12px 14px}#rfOv .ld ol{margin:8px 0 0;padding-inline-start:22px;display:grid;gap:4px;font-size:18px}
  @keyframes rfIn{from{transform:translateY(-30px) scale(.96);opacity:0}to{transform:none;opacity:1}}
  </style><div class="rfw"><div class="top"><h2 id="rfH"></h2><button type="button" class="x" data-rf="close"></button></div><div class="sc" id="rfSc"></div><div id="rfBody"></div></div>`;
  document.body.append(o);o.addEventListener('click',onClick);o.addEventListener('change',onChange)}return o}

function cardHtml(o,g){const cat=(X().cats()||{})[g.category]||g.category||'',url=g.photo&&st.urls[g.photo];
  const stt=g.ok?`<span class="st">${e(T(g.how==='eye'?'rf_eye':'rf_scanned'))}</span>`:'';
  return `<div class="card${g.ok?' g':''}" data-gid="${g.id}">${url?`<img src="${e(url)}" alt="">`:`<div class="nf">👕</div>`}
  <div class="in"><div class="row"><span>${e(cat)}${g.color?' · '+e(g.color):''}</span>${stt}</div>
  <div class="tag" dir="ltr">${e(g.code)}${g.partner?' · '+e(g.partner):''}</div>
  ${g.ok?'':`<div class="bt"><button type="button" class="yes" data-rf="here" data-g="${g.id}">${e(T('rf_here'))}</button>${st.mode==='fetch'?`<button type="button" class="no" data-rf="not" data-g="${g.id}">${e(T('rf_not'))}</button>`:''}</div>`}
  ${st.mode==='fetch'?`<div class="bt"><label class="iss">${e(T('rf_issue'))}<input type="file" accept="image/*" capture="environment" hidden data-rf="issue" data-g="${g.id}"></label></div>`:''}</div></div>`}
function stackHtml(o){const n=o.garments.length,d=o.garments.filter(g=>g.ok).length,done=st.done.has(o.id),missd=st.missed.has(o.id);
  const imgs=o.garments.slice(0,3);
  return `<button type="button" class="stk${done?' done':''}${missd?' missd':''}" data-rf="open" data-o="${o.id}"><div class="pile">
    ${imgs.map((g,i)=>`<div class="pc" style="transform:translateY(${(imgs.length-1-i)*6}px) scale(${1-(imgs.length-1-i)*.03});z-index:${i+1}">${g.photo&&st.urls[g.photo]?`<img src="${e(st.urls[g.photo])}" alt="">`:''}</div>`).join('')}
    <div class="lab"><b>${o.letter?e(T('rf_letter',{l:o.letter}))+' · ':''}${e(o.name||'')}</b><span dir="ltr">${e(o.tracking||'')}${o.town?' · '+e(o.town):''}${o.ticket?' · 🧾 '+e(o.ticket):''}</span>
    <span>${done?e(T('rf_done')):missd?e(T('rf_missed')):e(T('rf_okn',{d,n}))+' · '+e(T('rf_open'))}</span></div></div></button>`}
function draw(){const O=ov(),L=st.list;
  O.querySelector('#rfH').textContent=st.mode==='door'?T('rf_door_h',{n:(L[0]||{garments:[]}).garments.length}):T('rf_h');
  O.querySelector('[data-rf=close]').textContent=T('rf_close');
  const body=O.querySelector('#rfBody'),msg=st.msg?`<div class="msg" role="status" style="background:${st.bad?'#7a1f1a':'#1E7A52'}">${e(st.msg)}</div>`:'';
  if(st.loading){body.innerHTML=`<p>${e(T('rf_load'))}</p>`;return}
  if(!L.length){body.innerHTML=msg+`<p>${e(T('rf_none'))}</p>`;return}
  const cur=L.find(o=>o.id===st.open),handled=L.filter(o=>st.done.has(o.id)||st.missed.has(o.id)).length;
  let h=`<div class="rfw" style="padding:0">`+(st.mode==='fetch'?`<div style="font-weight:800;color:#E9CC88;font-size:18px">${e(T('rf_count',{d:handled,n:L.length}))}</div>`:'')+msg;
  if(cur&&st.miss){const g=cur.garments.find(x=>x.id===st.miss)||{};const url=g.photo&&st.urls[g.photo];
    h+=`<div class="miss"><b style="font-size:20px">${e(T('rf_miss_h'))}</b>${url?`<img src="${e(url)}" alt="">`:''}<div dir="ltr" style="font-weight:800">${e(g.code||'')}${g.partner?' · '+e(g.partner):''}</div>
      <p style="margin:0">${e(T('rf_miss_p'))}</p><button type="button" class="no" data-rf="missyes" data-g="${g.id}">${e(T('rf_miss_yes'))}</button>
      <button type="button" class="x" data-rf="missback">${e(T('rf_miss_back'))}</button></div>`}
  else if(cur&&!st.done.has(cur.id)&&!st.missed.has(cur.id)){const n=cur.garments.length,d=cur.garments.filter(g=>g.ok).length;
    h+=`<div style="font-size:20px;font-weight:800">${cur.letter?e(T('rf_letter',{l:cur.letter}))+' · ':''}${e(cur.name||'')} <span dir="ltr" style="color:#C9D3DD;font-size:15px">${e(cur.tracking||'')}</span></div>
      <div class="cards">${cur.garments.slice().sort((a,b)=>a.ok-b.ok).map(g=>cardHtml(cur,g)).join('')}</div>
      <button type="button" class="okb" data-rf="ok" data-o="${cur.id}" ${okAll(cur)?'':'disabled'}>${e(okAll(cur)?T('rf_ok'):T('rf_okn',{d,n}))}</button>`}
  if(st.mode==='fetch'){const rest=L.filter(o=>o!==cur||st.done.has(o.id)||st.missed.has(o.id));
    h+=rest.map(stackHtml).join('');
    if(handled===L.length&&L.some(o=>st.done.has(o.id))){const order=L.filter(o=>st.done.has(o.id)).slice().reverse();
      h+=`<div class="ld"><b>${e(T('rf_load_h'))}</b><p style="margin:6px 0 0;color:#C9D3DD">${e(T('rf_load_p'))}</p><ol>${order.map((o,i)=>`<li>${e(T('rf_letter',{l:lt(o)}))} · ${e(o.name||'')}${i===0?' – '+e(T('rf_back')):i===order.length-1?' – '+e(T('rf_front')):''}</li>`).join('')}</ol></div>`}}
  body.innerHTML=h+'</div>'}
function say(m,bad){st.msg=m;st.bad=!!bad;beep(!bad)}

async function onCode(code){if(!st)return;
  if(st.mode==='door'){const o=st.list[0],r=await X().db.rpc('scan_garment',{p_code:code,p_event:'delivered',p_order_id:o.id});
    if(r.error||!r.data||!r.data.ok){const d=r.data||{};say(d.reason==='wrong_order'?T('wrong_order',{c:d.code,t:d.tracking}):d.reason==='unknown'?T('rf_unknown'):T('rf_err'),true);draw();return}
    const g=o.garments.find(x=>x.code===r.data.code);if(g){g.ok=true;g.how='scan'}say('✓ '+r.data.code+' ('+r.data.order_done+'/'+r.data.order_total+')');draw();return}
  // v12.56: renseriets kvitteringsnummer (tastet/scannet) åbner kundens bunke
  const tn=String(code||'').replace(/\s+/g,'');if(/^\d{4,12}$/.test(tn)){const t=st.list.find(o=>o.ticket===tn&&!st.done.has(o.id)&&!st.missed.has(o.id));
    if(t){st.open=t.id;st.miss=null;say('🧾 '+tn+' · '+(t.name||t.tracking));draw();return}}
  const r=await X().db.rpc('driver_fetch_check',{p_code:code});
  if(r.error){say(T('rf_err'),true);draw();return}const d=r.data||{};
  if(!d.ok){say(d.reason==='not_ready'?T('rf_notready'):T('rf_unknown'),true);draw();return}
  const o=st.list.find(x=>x.id===d.order_id);if(!o){st.list=await loadFetch();st.open=d.order_id;await sign(allPhotos());}
  const oo=st.list.find(x=>x.id===d.order_id);if(oo){const g=oo.garments.find(x=>x.id===d.garment);if(g){g.ok=true;g.how=g.how||'scan'}}
  const cur=st.list.find(x=>x.id===st.open);
  if(cur&&cur.id!==d.order_id&&!st.done.has(cur.id)&&!okAll(cur)){say(T('rf_other',{l:oo?lt(oo):d.order_id}),true)} // et andet stykke midt i en bunke
  else{st.open=d.order_id;st.miss=null;say(d.dup?T('rf_dup'):'✓ '+d.code+' ('+d.done+'/'+d.total+')')}
  draw()}
const allPhotos=()=>st.list.flatMap(o=>o.garments.map(g=>g.photo)).filter(Boolean);

async function onClick(ev){const b=ev.target.closest('[data-rf]');if(!b||!st)return;const a=b.dataset.rf;
  if(a==='close'){close();return}
  if(a==='open'){const id=+b.dataset.o;if(st.done.has(id)||st.missed.has(id))return;st.open=id;st.miss=null;st.msg='';draw();ov().scrollTo({top:0,behavior:'smooth'});return}
  const cur=st.list.find(x=>x.id===st.open);
  if(a==='here'&&cur){const g=cur.garments.find(x=>x.id===+b.dataset.g);if(!g)return;b.disabled=true;
    const r=st.mode==='door'?await X().db.rpc('scan_garment',{p_code:g.code,p_event:'delivered',p_order_id:cur.id,p_note:'Set med øjnene'})
                            :await X().db.rpc('driver_fetch_check',{p_code:null,p_garment:g.id});
    if(r.error||!r.data||!r.data.ok){b.disabled=false;say(T('rf_err'),true);draw();return}g.ok=true;g.how='eye';st.msg='';beep(true);draw();return}
  if(a==='not'){st.miss=+b.dataset.g;st.msg='';beep(false);draw();return}
  if(a==='missback'){st.miss=null;draw();return}
  if(a==='missyes'&&cur){b.disabled=true;const c=await gps();const r=await X().db.rpc('driver_fetch_missing',{p_garment:+b.dataset.g,p_lat:c?c.latitude:null,p_lng:c?c.longitude:null});
    if(r.error){b.disabled=false;say(T('rf_err'),true);draw();return}st.missed.add(cur.id);st.miss=null;st.open=null;say(T('rf_missed'),true);draw();return}
  if(a==='ok'&&cur){b.disabled=true;const r=st.mode==='door'?{data:{ok:okAll(cur)}}:await X().db.rpc('driver_fetch_ok',{p_order:cur.id});
    if(r.error||!r.data||!r.data.ok){b.disabled=false;say(T('rf_err'),true);draw();return}
    beep(true);if(st.mode==='door'){close();return}st.done.add(cur.id);st.open=null;st.msg=T('rf_done')+' · '+(cur.letter?T('rf_letter',{l:cur.letter}):cur.tracking);st.bad=false;draw();ov().scrollTo({top:0,behavior:'smooth'});return}}
async function onChange(ev){const t=ev.target;if(t.dataset.rf!=='issue'||!st)return;const f=t.files&&t.files[0];t.value='';if(!f)return;
  const cur=st.list.find(x=>x.id===st.open);if(!cur)return;st.msg=T('rf_up');st.bad=false;draw();
  try{const blob=await small(f),p=cur.id+'/levering/rens-'+uuid()+'.jpg',up=await X().db.storage.from('garment-intake').upload(p,blob,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error;
    const r=await X().db.rpc('driver_fetch_issue',{p_garment:+t.dataset.g,p_photo:p,p_note:null});if(r.error)throw r.error;say(T('rf_issue_ok'))}
  catch(_){say(T('rf_err'),true)}draw()}

let scanner=null;
function close(){try{scanner&&scanner.stop()}catch(_){}scanner=null;const o=document.getElementById('rfOv');if(o)o.remove();document.body.style.overflow='';const m=st&&st.mode;st=null;if(X()&&X().reload)X().reload()}
async function open(mode,orderId){if(!X())return;st={mode:mode||'fetch',list:[],open:null,miss:null,msg:'',bad:false,urls:{},done:new Set(),missed:new Set(),loading:true};
  document.body.style.overflow='hidden';const O=ov();draw();
  scanner=window.JDScan?JDScan.attach(O.querySelector('#rfSc'),onCode,{label:T('rf_scan'),autofocus:false,formats:FORMATS}):null;
  try{st.list=st.mode==='door'?await loadDoor(orderId):await loadFetch()}catch(_){st.list=[];st.msg=T('rf_err');st.bad=true}
  if(st.mode==='door')st.open=(st.list[0]||{}).id;
  st.loading=false;draw();await sign(allPhotos());if(st)draw()}
// låsen på renseriet: hvor mange ordrer mangler at blive tjekket?
async function pending(){try{const r=await X().db.rpc('driver_fetch_list');return (r.data||[]).length}catch(_){return 0}}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-rfetch]');if(b){ev.preventDefault();ev.stopPropagation();open('fetch')}
  const d=ev.target.closest('[data-rfdoor]');if(d){ev.preventDefault();ev.stopPropagation();open('door',+d.dataset.rfdoor)}},true);
window.JDRFetch={open,pending,close};
})();
