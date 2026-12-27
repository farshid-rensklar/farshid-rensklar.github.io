/* v13.92 (Farshid 24. dec 2026): på renseriet – Fredensborg ELLER Skovlunde – kommer der ALTID to knapper: «دادن» (giv) og «تحویل» (få tilbage).
   GPS åbner skærmen ved ankomst (når appen er fremme); knappen «🏭» i chauffør-appen åbner den altid i hånden.
   Giv  = renseri-drop.js (én kunde ad gangen, foto af sedlen, nummeret gemmes). Alt, der gives samme dag samme sted, er ét hold.
   Få   = holdene, der ligger derinde. Et hold skal komme samlet tilbage; mangler en kunde, SKAL der vælges en årsag.
   Eqbal scanner intet. RPC renseri_board / driver_renseri_take / driver_renseri_miss. Ingen alert/confirm-dialoger. */
(()=>{
const I={
  da:{rh_open:'🏭 Giv / Få tilbage',rh_btn:'🏭 Renseriet',rh_h:'Renseriet',rh_at:'Du er ved renseriet i {p}',rh_close:'Luk',rh_give:'Giv',rh_give_s:'Snavset tøj til renseriet',rh_give_r:'Tæpper til vask',rh_get_r:'Rene tæpper',rh_none_r:'Der ligger ingen tæpper i Farum.',rh_get:'Få tilbage',rh_get_s:'Rent tøj fra renseriet',rh_n:'{n} kunder',rh_n0:'intet lige nu',rh_load:'Henter …',rh_err:'Ingen forbindelse – prøv igen',
    rh_retry:'Prøv igen',rh_back:'← Tilbage',rh_batch:'Hold fra {d}',rh_batch_p:'{n} kunder blev givet sammen · {g} er kommet tilbage',rh_due:'Ventes {d}',rh_late:'Skulle være kommet {d}',rh_none:'Der ligger intet tøj på renseriet.',rh_pcs:'{n} stk.',rh_got:'✓ Fået',rh_not:'✗ Ikke her',rh_some:'Kun nogle af stykkerne',rh_part:'{g} af {n} stykker fået',
    rh_why_h:'{name} har vi ikke fået endnu',rh_why_p:'{n} stk. blev givet sammen med de andre. Hvad er årsagen?',r_not_ready:'Ikke klar endnu',r_stain:'Pletten sidder der endnu',r_lost:'Tøjet er væk',r_other:'Andet',rh_when:'Hvornår kommer det?',rh_save:'Gem årsagen',rh_missed:'Mangler: {r} · ventes {d}',
    rh_finish:'✓ Færdig',rh_lock:'Vælg «Fået» eller «Ikke her» for: {names}',rh_scan:'📷 Læs sedlens nummer',rh_num:'Sedlens nummer eller tøjmærket',rh_unk:'Ukendt nummer: {c}',rh_two:'Usikker på nummeret: {c}. Tag foto af kun én seddel – eller skriv nummeret.',rh_ok:'✓ {name} – alt er fået',rh_ok1:'✓ {name} – {g} af {n}',rh_car:'I bilen til levering: {d}',rh_reading:'Læser nummeret …',p_renseri:'Fredensborg',p_skov:'Skovlunde',p_farum:'Farum'},
  en:{rh_open:'🏭 Hand over / Collect',rh_btn:'🏭 The cleaner',rh_h:'The cleaner',rh_at:'You are at the cleaner in {p}',rh_close:'Close',rh_give:'Hand over',rh_give_s:'Dirty clothes to the cleaner',rh_give_r:'Rugs to be washed',rh_get_r:'Clean rugs',rh_none_r:'No rugs are in Farum.',rh_get:'Collect',rh_get_s:'Clean clothes from the cleaner',rh_n:'{n} customers',rh_n0:'nothing right now',rh_load:'Loading …',rh_err:'No connection – try again',
    rh_retry:'Try again',rh_back:'← Back',rh_batch:'Batch from {d}',rh_batch_p:'{n} customers were handed over together · {g} are back',rh_due:'Expected {d}',rh_late:'Was due {d}',rh_none:'Nothing is at the cleaner.',rh_pcs:'{n} pcs',rh_got:'✓ Got it',rh_not:'✗ Not here',rh_some:'Only some of the pieces',rh_part:'{g} of {n} pieces collected',
    rh_why_h:'We don\'t have {name} yet',rh_why_p:'{n} pcs were handed over with the others. What is the reason?',r_not_ready:'Not ready yet',r_stain:'The stain is still there',r_lost:'The clothes are lost',r_other:'Other',rh_when:'When will it come?',rh_save:'Save the reason',rh_missed:'Missing: {r} · expected {d}',
    rh_finish:'✓ Done',rh_lock:'Choose «Got it» or «Not here» for: {names}',rh_scan:'📷 Read the slip number',rh_num:'Slip number or garment tag',rh_unk:'Unknown number: {c}',rh_two:'Not sure of the number: {c}. Photograph one slip only – or type the number.',rh_ok:'✓ {name} – everything collected',rh_ok1:'✓ {name} – {g} of {n}',rh_car:'In the car, delivery: {d}',rh_reading:'Reading the number …',p_renseri:'Fredensborg',p_skov:'Skovlunde',p_farum:'Farum'},
  fa:{rh_open:'🏭 دادن / تحویل',rh_btn:'🏭 خشکشویی',rh_h:'خشکشویی',rh_at:'رسیدی به خشکشویی {p}',rh_close:'بستن',rh_give:'دادن',rh_give_s:'لباس کثیف را به خشکشویی می‌دهیم',rh_give_r:'فرش برای شستن',rh_get_r:'فرش‌های تمیز',rh_none_r:'هیچ فرشی در Farum نیست.',rh_get:'تحویل',rh_get_s:'لباس تمیز را از خشکشویی می‌گیریم',rh_n:'{n} مشتری',rh_n0:'الان چیزی نیست',rh_load:'در حال بارگذاری …',rh_err:'اینترنت نیست – دوباره امتحان کن',
    rh_retry:'دوباره',rh_back:'برگشت',rh_batch:'دستهٔ {d}',rh_batch_p:'{n} مشتری با هم داده شد · {g} تا برگشته',rh_due:'موعد: {d}',rh_late:'باید {d} می‌آمد',rh_none:'هیچ لباسی پیش خشکشویی نیست.',rh_pcs:'{n} لباس',rh_got:'✓ گرفتم',rh_not:'✗ نیست',rh_some:'فقط بعضی از لباس‌ها',rh_part:'{g} از {n} لباس را گرفتیم',
    rh_why_h:'{name} را هنوز نداریم',rh_why_p:'{n} لباس با بقیه داده شده بود. علتش چیست؟',r_not_ready:'هنوز آماده نیست',r_stain:'لکه نرفته',r_lost:'گم شده',r_other:'چیز دیگر',rh_when:'کی می‌آید؟',rh_save:'ثبت علت',rh_missed:'نداریم: {r} · موعد {d}',
    rh_finish:'✓ تمام',rh_lock:'برای این‌ها «گرفتم» یا «نیست» را بزن: {names}',rh_scan:'📷 خواندن شمارهٔ رسید',rh_num:'شمارهٔ رسید یا برچسب لباس',rh_unk:'شمارهٔ ناشناس: {c}',rh_two:'مطمئن نیستم کدام شماره است: {c}. فقط از یک کاغذ عکس بگیر – یا شماره را بنویس.',rh_ok:'✓ {name} – همه را گرفتیم',rh_ok1:'✓ {name} – {g} از {n}',rh_car:'در ماشین، تحویل: {d}',rh_reading:'در حال خواندن شماره …',p_renseri:'Fredensborg',p_skov:'Skovlunde',p_farum:'Farum'}};
if(window.JD_DRV_I18N)for(const l in I)Object.assign(window.JD_DRV_I18N[l]=window.JD_DRV_I18N[l]||{},I[l]);
const X=()=>window.JDDRV,T=(k,v)=>X().T(k,v),e=s=>X().esc(s),lang=()=>document.documentElement.lang||'da';
const dt=d=>d?new Date(d+'T12:00:00').toLocaleDateString(lang()==='fa'?'fa-IR-u-ca-gregory':lang()==='en'?'en-GB':'da-DK',{weekday:'long',day:'numeric',month:'long'}):'–';
const iso=d=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Copenhagen'}).format(d);
const plus=(d,n)=>{const x=new Date(d+'T12:00:00Z');do{x.setUTCDate(x.getUTCDate()+1);if(![0,6].includes(x.getUTCDay()))n--}while(n>0);return x.toISOString().slice(0,10)};
const nm=o=>'\u2068'+(o.name||o.tracking)+'\u2069\u200f'; // navnet må ikke bytte plads med tal i persisk tekst
const buzz=ok=>{try{navigator.vibrate&&navigator.vibrate(ok?90:[220,120,220])}catch(_){}};
const CSS=`#rhOv{position:fixed;inset:0;z-index:60;background:#071D32;color:#fff;overflow:auto;padding:14px 14px calc(40px + env(safe-area-inset-bottom))}
#rhOv .w{max-width:560px;margin:0 auto;display:grid;gap:12px}#rhOv button,#rhOv input{font:inherit}#rhOv input{background:#fff;color:#071D32;color-scheme:light}#rhOv p{margin:0}
#rhOv .top{display:flex;justify-content:space-between;align-items:center;gap:8px}#rhOv h2{margin:0;font-size:22px;color:#fff}#rhOv h3{margin:0;font-size:19px;color:#fff}
#rhOv .x{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #3a5a7a;background:transparent;color:#fff}
#rhOv .big{min-height:150px;border:0;border-radius:20px;display:grid;place-content:center;gap:4px;text-align:center;font-weight:800;font-size:32px;color:#fff;background:#0B7F70;width:100%}#rhOv .big.get{background:#C9A45A;color:#071D32}
#rhOv .big small{font-size:16px;font-weight:500}#rhOv .soft{color:#C9D3DD;font-size:15px}
#rhOv .cd{background:#0C2A45;border:1px solid #2c5275;border-radius:16px;padding:14px;display:grid;gap:10px}#rhOv .cd.late{border-color:#E0675B}
#rhOv .rw{border-top:1px solid #24486a;padding-top:10px;display:grid;gap:10px}#rhOv .hd{display:flex;justify-content:space-between;align-items:center;gap:10px}#rhOv .hd b{font-size:18px}
#rhOv .num{font:800 19px ui-monospace,Menlo,monospace;letter-spacing:.08em;background:#051626;border-radius:10px;padding:4px 10px;direction:ltr}
#rhOv .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}#rhOv .two button{min-height:56px;border-radius:14px;border:1px solid #3a5a7a;background:transparent;color:#fff;font-weight:800;font-size:18px}#rhOv .two .g{background:#0B7F70;border-color:#0B7F70}
#rhOv .lnk{justify-self:start;min-height:44px;border:0;background:transparent;color:#E9CC88;text-decoration:underline;padding:0}
#rhOv .pc{display:flex;align-items:center;gap:10px;min-height:60px;border-radius:12px;border:1px solid #3a5a7a;background:transparent;color:#fff;padding:6px 12px;text-align:start;width:100%;font-weight:700}#rhOv .pc img{width:48px;height:48px;border-radius:8px;object-fit:cover}#rhOv .pc span{flex:1}#rhOv .pc.on{background:#14472f;border-color:#2b7a52}
#rhOv .st{border-radius:12px;padding:10px 12px;font-weight:700;font-size:16px}#rhOv .st.ok{background:#14472f}#rhOv .st.no{background:#7a1f1a}
#rhOv .why{border:2px solid #E0675B;border-radius:14px;padding:12px;display:grid;gap:10px}#rhOv .why .two button.on{background:#7A5A12;border-color:#E9CC88}#rhOv .why input{min-height:52px;border-radius:12px;border:0;padding:0 12px;width:100%;font-size:18px}
#rhOv .act{min-height:62px;border-radius:16px;border:0;background:#0B7F70;color:#fff;font-weight:900;font-size:20px;width:100%}#rhOv .act[disabled]{background:#3a4f63;color:#c9d3dd}
#rhOv .msg{padding:12px 14px;border-radius:12px;font-weight:800;font-size:17px;color:#fff}
#rhOv .fnd{display:grid;grid-template-columns:1fr auto;gap:8px}#rhOv .fnd input{min-height:52px;border-radius:12px;border:0;padding:0 12px;font-size:18px;min-width:0}#rhOv .fnd button{min-height:52px;border-radius:12px;border:0;background:#C9A45A;color:#071D32;font-weight:800;padding:0 18px}
#rhOv .cam{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:12px;border:1px solid #C9A45A;color:#E9CC88;font-weight:800;cursor:pointer}`;
/* st = {view:'home'|'get', place, b:board, err, open:orderId(stykker), why:orderId, reason, date, urls, msg, bad} */
let st=null,board=null;
const mine=o=>!!o.rug===(st.place==='farum'); // tæpper → Farum, tøj → Fredensborg/Skovlunde
const at=k=>(st.b.orders||[]).filter(o=>o.where===k&&mine(o));
const left=o=>o.garments.filter(g=>!g.got).length;
async function load(){const r=await X().db.rpc('renseri_board');if(r.error||!r.data)throw r.error||new Error('tom');board=r.data;return r.data}
async function fresh(){try{st.b=await load();st.err=false}catch(_){st.err=true}if(!st)return;
  const need=(st.b?at('renseri'):[]).flatMap(o=>o.garments.map(g=>g.photo)).filter(p=>p&&!st.urls[p]);draw();
  if(need.length)try{const r=await X().db.storage.from('garment-intake').createSignedUrls(need,3600);(r.data||[]).forEach(x=>{if(x.signedUrl)st.urls[x.path]=x.signedUrl});if(st&&st.open)draw()}catch(_){}}
/* hold = samme dag + samme sted. Kunder, der er kommet tilbage i dag, vises stadig i holdet */
function batches(){const m=new Map();for(const o of [...at('renseri'),...at('car_clean').filter(o=>st.back.has(o.id))]){const k=o.day+'|'+o.place;if(!m.has(k))m.set(k,{k,day:o.day,place:o.place,list:[]});m.get(k).list.push(o)}
  for(const b of m.values())b.list.sort((x,y)=>String(x.at||'')<String(y.at||'')?-1:x.at===y.at?x.id-y.id:1);
  return [...m.values()].sort((a,b)=>a.day<b.day?-1:1)}
const isDue=o=>!o.due||o.due<=st.b.today;
const settled=o=>o.where==='car_clean'||(o.miss&&o.miss_at&&iso(new Date(o.miss_at))===st.b.today);
const started=B=>B.list.some(o=>o.where==='car_clean'||o.garments.some(g=>g.got)||settled(o));
const openLeft=()=>batches().filter(B=>started(B)).flatMap(B=>B.list.filter(o=>!settled(o)));
function ov(){let o=document.getElementById('rhOv');if(!o){o=document.createElement('div');o.id='rhOv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.innerHTML=`<style>${CSS}</style><div class="w"></div>`;document.body.append(o);
  o.addEventListener('click',onClick);o.addEventListener('change',onChange);o.addEventListener('submit',ev=>{ev.preventDefault();const i=o.querySelector('#rhNum'),v=i.value;i.value='';find(v)})}return o}
const msgHtml=()=>st.msg?`<div class="msg" role="status" style="background:${st.bad?'#7a1f1a':'#1E7A52'}">${e(st.msg)}</div>`:'';
function home(){const g=at('car_dirty').length,r=at('renseri').length,n=k=>k?T('rh_n',{n:k}):T('rh_n0');
  return `<div class="top"><h2>🏭 ${e(st.gps?T('rh_at',{p:'\u2068'+T('p_'+st.place)+'\u2069'}):T('rh_h'))}</h2><button type="button" class="x" data-rh="close">${e(T('rh_close'))}</button></div>
  ${st.gps?'':`<div class="two" role="group" style="grid-template-columns:repeat(3,1fr)">${['renseri','skov','farum'].map(p=>`<button type="button" data-rh="place" data-p="${p}" style="font-size:15px;padding:0 2px" class="${p===st.place?'g':''}" aria-pressed="${p===st.place}">${e(T('p_'+p))}</button>`).join('')}</div>`}${msgHtml()}
  <button type="button" class="big" data-rh="give">${e(T('rh_give'))}<small>${e(T(st.place==='farum'?'rh_give_r':'rh_give_s'))} · ${e(n(g))}</small></button>
  <button type="button" class="big get" data-rh="get">${e(T('rh_get'))}<small>${e(T(st.place==='farum'?'rh_get_r':'rh_get_s'))} · ${e(n(r))}</small></button>`}
function whyHtml(o){return `<div class="why" role="group"><h3>⚠️ ${e(T('rh_why_h',{name:nm(o)}))}</h3><p class="soft">${e(T('rh_why_p',{n:left(o)||o.garments.length}))}</p>
  <div class="two">${['not_ready','stain','lost','other'].map(k=>`<button type="button" data-rh="reason" data-v="${k}" class="${st.reason===k?'on':''}" aria-pressed="${st.reason===k}">${e(T('r_'+k))}</button>`).join('')}</div>
  <label class="soft">${e(T('rh_when'))}<input type="date" id="rhDate" value="${e(st.date)}" min="${e(st.b.today)}"></label>
  <button type="button" class="act" data-rh="savewhy" data-o="${o.id}" ${st.reason?'':'disabled'}>${e(T('rh_save'))}</button></div>`}
function rowHtml(o){const n=o.garments.length,got=n-left(o),cats=X().cats()||{};
  const head=`<div class="hd"><b>${e(nm(o))} <span class="soft" style="font-weight:400">· ${e(T('rh_pcs',{n}))}</span></b><span class="num">${e(o.ticket||'—')}</span></div>`;
  if(o.where==='car_clean')return `<div class="rw">${head}<div class="st ok">${e(T('rh_got'))} · ${e(T('rh_car',{d:dt(o.delivery)}))}</div></div>`;
  const miss=o.miss?`<div class="st no">${e(T('rh_missed',{r:T('r_'+o.miss),d:dt(o.due)}))}</div>`:'';
  return `<div class="rw" data-row="${o.id}">${head}${got?`<div class="soft">${e(T('rh_part',{g:got,n}))}</div>`:''}${miss}
  ${st.why===o.id?whyHtml(o):`<div class="two"><button type="button" class="g" data-rh="all" data-o="${o.id}">${e(T('rh_got'))}</button><button type="button" data-rh="why" data-o="${o.id}">${e(T('rh_not'))}</button></div>`}
  ${n>1&&st.why!==o.id?(st.open===o.id?o.garments.map(g=>`<button type="button" class="pc${g.got?' on':''}" data-rh="one" data-o="${o.id}" data-g="${g.id}" ${g.got?'disabled':''}>${g.photo&&st.urls[g.photo]?`<img src="${e(st.urls[g.photo])}" alt="">`:''}<span>${e(cats[g.category]||g.category||'')}${g.color?' · '+e(g.color):''}${g.tag?` · <bdi dir="ltr">${e(g.tag)}</bdi>`:''}</span><i style="font-style:normal">${g.got?'✓':'○'}</i></button>`).join(''):`<button type="button" class="lnk" data-rh="some" data-o="${o.id}">${e(T('rh_some'))}</button>`):''}</div>`}
function getHtml(){const B=batches(),L=openLeft();
  return `<div class="top"><button type="button" class="x" data-rh="home">${e(T('rh_back'))}</button><h2>${e(T('rh_get'))}</h2></div>${msgHtml()}
  ${B.length?`<form class="fnd"><input id="rhNum" autocomplete="off" inputmode="text" dir="ltr" placeholder="${e(T('rh_num'))}" aria-label="${e(T('rh_num'))}"><button type="submit">OK</button></form><label class="cam">${e(st.reading?T('rh_reading'):T('rh_scan'))}<input type="file" accept="image/*" capture="environment" hidden id="rhCam"></label>`:`<p>${e(T(st.place==='farum'?'rh_none_r':'rh_none'))}</p>`}
  ${B.map(b=>{const back=b.list.filter(o=>o.where==='car_clean').length,due=b.list.map(o=>o.due).filter(Boolean).sort()[0],late=due&&due<st.b.today&&back<b.list.length;
    return `<section class="cd${late?' late':''}"><div><h3>${e(T('rh_batch',{d:dt(b.day)}))}</h3><p class="soft">${e(T('p_'+b.place))} · ${e(T('rh_batch_p',{n:b.list.length,g:back}))}</p>${due&&back<b.list.length?`<p class="soft"${late?' style="color:#FFB4A9"':''}>${e(T(late?'rh_late':'rh_due',{d:dt(due)}))}</p>`:''}</div>${b.list.map(rowHtml).join('')}</section>`}).join('')}
  ${L.length?`<p class="st no" id="rhLock">${e(T('rh_lock',{names:L.map(nm).join(lang()==='fa'?'، ':', ')}))}</p>`:''}
  <button type="button" class="act" data-rh="finish" ${L.length?'disabled':''}>${e(T('rh_finish'))}</button>`}
function draw(){if(!st)return;const w=ov().querySelector('.w');
  if(!st.b){w.innerHTML=`<div class="top"><h2>🏭 ${e(T('rh_h'))}</h2><button type="button" class="x" data-rh="close">${e(T('rh_close'))}</button></div><p>${e(T(st.err?'rh_err':'rh_load'))}</p>${st.err?`<button type="button" class="act" data-rh="retry">${e(T('rh_retry'))}</button>`:''}`;return}
  w.innerHTML=st.view==='get'?getHtml():home()}
const say=(m,bad)=>{st.msg=m;st.bad=!!bad;buzz(!bad)};
function visit(){ // kørebogen: besøget, når renseriet ikke stod i dagens plan
  try{const k='jd_rh_'+iso(new Date())+'_'+st.place;if(X().hasStop&&X().hasStop(st.place)||localStorage.getItem(k))return;localStorage.setItem(k,'1');
    X().db.rpc('driver_way_done',{p_key:'gps_'+st.place,p_type:st.place,p_at:new Date().toISOString()})}catch(_){}}
async function take(o,ids){const r=await X().db.rpc('driver_renseri_take',{p_order:o.id,p_garments:ids||null});
  if(r.error||!r.data||!r.data.ok){say(T('rh_err'),true);draw();return}
  visit();if(r.data.complete)st.back.add(o.id);st.why=null;say(r.data.complete?T('rh_ok',{name:nm(o)}):T('rh_ok1',{name:nm(o),g:r.data.got,n:r.data.total}));if(r.data.complete)st.open=null;await fresh()}
const digits=v=>String(v||'').replace(/\D/g,'');
async function find(v){const s=String(v||'').toUpperCase().trim();if(!s)return;const L=at('renseri'),d=digits(s);
  const o=L.find(x=>x.ticket&&x.ticket===d);if(o)return take(o);
  for(const x of L){const g=x.garments.find(y=>s.includes(y.code)||(y.partner&&y.partner.toUpperCase()===s)||(y.tag&&/^\d+$/.test(s)&&y.tag===d.replace(/^0+/,'')));if(g){st.open=x.id;return take(x,[g.id])}}
  say(T('rh_unk',{c:s}),true);draw()}
async function onChange(ev){const t=ev.target;if(!st)return;
  if(t.id==='rhDate'){st.date=t.value||st.date;return}
  if(t.id==='rhCam'){const f=t.files&&t.files[0];t.value='';if(!f)return;st.reading=true;st.msg='';draw();let c=[];try{c=await JDRDrop.read(f)}catch(_){}
    if(!st)return;st.reading=false;const known=c.filter(x=>at('renseri').some(o=>o.ticket===x));if(known.length&&known[0]===c[0]&&(c.sure||known.length===1))await find(known[0]);else if(known.length){say(T('rh_two',{c:known.join(' / ')}),true);draw()}else{say(T('rh_unk',{c:c[0]||'–'}),true);draw()}}}
async function onClick(ev){const b=ev.target.closest('[data-rh]');if(!b||!st)return;const a=b.dataset.rh,o=b.dataset.o&&(st.b.orders||[]).find(x=>x.id===+b.dataset.o);
  if(a==='close'||a==='finish'){close();return}
  if(a==='retry'){st.err=false;draw();fresh();return}
  if(a==='place'){st.place=b.dataset.p;draw();return}
  if(a==='home'){st.view='home';st.msg='';draw();return}
  if(a==='give'){visit();JDRDrop.open(st.place,()=>{if(st)fresh()});return}
  if(a==='get'){st.view='get';st.msg='';draw();ov().scrollTo(0,0);return}
  if(a==='some'){st.open=o.id;st.why=null;draw();return}
  if(a==='why'){st.why=o.id;st.open=null;st.reason=null;st.date=plus(st.b.today,1);buzz(false);draw();return}
  if(a==='reason'){st.reason=b.dataset.v;draw();return}
  b.disabled=true;
  if(a==='all'){await take(o);return}
  if(a==='one'){await take(o,[+b.dataset.g]);return}
  if(a==='savewhy'){const r=await X().db.rpc('driver_renseri_miss',{p_order:o.id,p_reason:st.reason,p_due:st.date});if(r.error||!r.data||!r.data.ok)say(T('rh_err'),true);else{visit();st.why=null;st.msg=''}await fresh()}}
function close(){const o=document.getElementById('rhOv');if(o)o.remove();document.body.style.overflow='';st=null;if(X()&&X().reload)X().reload()}
function open(place,gps){if(!X()||st)return;st={view:'home',place:place||'renseri',gps:!!gps,b:null,err:false,urls:{},back:new Set(),open:null,why:null,msg:''};document.body.style.overflow='hidden';draw();fresh()}

/* ---------- GPS: fremme ved et af de to renserier → de to knapper kommer selv ---------- */
let wid=null,inside=null;
const dist=(a,b)=>{const R=6371e3,r=x=>x*Math.PI/180,h=Math.sin(r(b.lat-a.lat)/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(r(b.lng-a.lng)/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
function onPos(p){if(!board)return;const c={lat:p.coords.latitude,lng:p.coords.longitude},near=(board.places||[]).map(x=>({p:x.place,d:dist(c,{lat:+x.lat,lng:+x.lng})})).sort((a,b)=>a.d-b.d)[0];if(!near)return;
  if(near.d>500){inside=null;return}
  if(near.d<200&&inside!==near.p&&!st&&document.visibilityState==='visible'&&!(X().busy&&X().busy())){inside=near.p;try{navigator.vibrate&&navigator.vibrate([80,60,80])}catch(_){}open(near.p,true)}}
async function watch(){if(wid!=null||!navigator.geolocation)return;
  try{const q=navigator.permissions&&await navigator.permissions.query({name:'geolocation'});if(q&&q.state!=='granted'){q.onchange=()=>{if(q.state==='granted')watch()};return}if(!q)return}catch(_){return} // spørger aldrig selv om lov – det gør «På vej»
  try{if(!board)await load()}catch(_){setTimeout(watch,60000);return}
  if(wid==null)wid=navigator.geolocation.watchPosition(onPos,()=>{},{enableHighAccuracy:true,maximumAge:15000,timeout:30000})}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-rhub]');if(b){ev.preventDefault();ev.stopPropagation();open(['skov','farum'].includes(b.dataset.rhub)?b.dataset.rhub:'renseri',!!b.dataset.gps)}},true);
window.JDRHub={open,close,watch,_plus:plus};
})();
