/* v12.56 (Farshid «بزن» 7. dec kl. 00.40): tøjet AFLEVERES på renseriet som kort-bunker (Wallet) – én kvittering pr. kunde.
   Kundens bunke åbnes → fotos af alle stykker (så intet glemmes) → renseriet giver en kvittering (6-cifret nummer, antal, pris)
   → læg kvitteringen ved siden af kundens QR og tag ÉT foto (bevis) → appen læser nummeret (Tesseract, kun cifre) eller det tastes
   → antal tjekkes mod vores stykker (rødt hvis forskelligt) → «✓ Done» → bunken lægges væk (grøn, med nummeret).
   RPC driver_drop_list / driver_drop_ticket. «✓ Færdig her» på renseriet er låst, til alle hentede ordrer har kvittering.
   Bruger window.JDDRV fra driver.js. Ingen alert/confirm-dialoger. */
(()=>{
const I={
  da:{rd_btn:'🧺 Aflever på renseriet',rd_h:'Giv · {p}',rd_batch:'Hold i dag',rd_batch_p:'Gives sammen og kommer samlet tilbage {d}',rd_now:'nu',rd_wait:'venter',rd_say:'Sig til renseriet: det her er fra',rd_none_r:'Ingen tæpper at aflevere lige nu.',rd_close:'Luk',rd_count:'{d} af {n} kunder afleveret',rd_none:'Intet tøj at aflevere lige nu.',
    rd_load:'Henter …',rd_open:'Tryk for at åbne',rd_pcs:'{n} stk.',rd_stain:'Behandl pletten FØR rensen – varme fra rens og strygning sætter den fast.',rd_give:'Giv disse {n} stykker til renseriet',rd_photo:'📷 Foto: tøjet sammen med sedlen',
    rd_photo2:'📷 Tag fotoet igen',rd_read:'Læser nummeret …',rd_pick:'Er det nummeret?',rd_ticket:'Kvitteringsnummer',rd_cnt:'Antal på kvitteringen',rd_price:'Pris (kr., valgfri)',
    rd_done:'✓ Afleveret',rd_need:'Tag fotoet og skriv nummeret',rd_short:'Nummeret skal have mindst 4 cifre',rd_all:'✓ Alt tøjet er afleveret',rd_mis:'Kvitteringen siger {c} stk. – vi har {n} stk. Tjek posen sammen med renseriet.',rd_force:'Gem alligevel',
    rd_taken:'Nummeret hører allerede til {o}',rd_err:'Kunne ikke gemme – prøv igen',rd_ok:'✓ {name} afleveret · kvittering {t}',rd_up:'Gemmer …',
    rd_lock:'Aflever først alt tøjet (kvittering pr. kunde)',rd_noocr:'Kunne ikke læse nummeret – skriv det'},
  en:{rd_btn:'🧺 Drop off at the cleaner',rd_h:'Hand over · {p}',rd_batch:'Today\'s batch',rd_batch_p:'Handed over together, back together {d}',rd_now:'now',rd_wait:'waiting',rd_say:'Tell the cleaner: this is from',rd_none_r:'No rugs to drop off right now.',rd_close:'Close',rd_count:'{d} of {n} customers dropped off',rd_none:'Nothing to drop off right now.',
    rd_load:'Loading …',rd_open:'Tap to open',rd_pcs:'{n} pcs',rd_stain:'Treat the stain BEFORE cleaning – heat from cleaning and ironing sets it.',rd_give:'Give these {n} pieces to the cleaner',rd_photo:'📷 Photo: the clothes with the slip',
    rd_photo2:'📷 Retake photo',rd_read:'Reading the number …',rd_pick:'Is this the number?',rd_ticket:'Receipt number',rd_cnt:'Count on the receipt',rd_price:'Price (kr., optional)',
    rd_done:'✓ Dropped off',rd_need:'Take the photo and type the number',rd_short:'The number must have at least 4 digits',rd_all:'✓ All clothes are dropped off',rd_mis:'The receipt says {c} pcs – we have {n} pcs. Check the bag with the cleaner.',rd_force:'Save anyway',
    rd_taken:'That number already belongs to {o}',rd_err:'Could not save – try again',rd_ok:'✓ {name} dropped off · receipt {t}',rd_up:'Saving …',
    rd_lock:'Drop off all clothes first (one receipt per customer)',rd_noocr:'Could not read the number – type it'},
  fa:{rd_batch:'دستهٔ امروز',rd_batch_p:'با هم داده می‌شوند و با هم برمی‌گردند: {d}',rd_now:'الان',rd_wait:'در صف',rd_say:'به اقبال بگو: این مالِ',rd_none_r:'فعلاً فرشی برای دادن نیست.',rd_btn:'🧺 دادن به خشکشویی',rd_h:'دادن · {p}',rd_close:'بستن',rd_count:'{d} از {n} مشتری داده شد',rd_none:'فعلاً لباسی برای دادن نیست.',
    rd_load:'در حال بارگذاری …',rd_open:'برای باز کردن بزن',rd_pcs:'{n} لباس',rd_stain:'اول لکه رو بگیر، بعد بده خشکشویی – گرما لکه رو ثابت می‌کنه.',rd_give:'این {n} لباس را به خشکشویی بده',rd_photo:'📷 عکس: لباس‌ها با کاغذ',
    rd_photo2:'📷 دوباره عکس بگیر',rd_read:'در حال خواندن شماره …',rd_pick:'شماره همین است؟',rd_ticket:'شمارهٔ رسید',rd_cnt:'تعداد روی رسید',rd_price:'قیمت (کرون، اختیاری)',
    rd_done:'✓ دادم',rd_need:'عکس بگیر و شماره را بنویس',rd_short:'شماره باید حداقل ۴ رقم باشد',rd_all:'✓ همهٔ لباس‌ها داده شد',rd_mis:'روی رسید {c} تکه نوشته – ما {n} تکه داریم. کیسه را با خشکشویی چک کن.',rd_force:'با این حال ذخیره کن',
    rd_taken:'این شماره مال {o} است',rd_err:'ذخیره نشد – دوباره امتحان کن',rd_ok:'✓ {name} داده شد · رسید {t}',rd_up:'در حال ذخیره …',
    rd_lock:'اول همهٔ لباس‌ها را تحویل بده (یک رسید برای هر مشتری)',rd_noocr:'شماره خوانده نشد – بنویسش'}};
if(window.JD_DRV_I18N)for(const l in I)Object.assign(window.JD_DRV_I18N[l]=window.JD_DRV_I18N[l]||{},I[l]);
const X=()=>window.JDDRV,T=(k,v)=>X().T(k,v),e=s=>X().esc(s);
function beep(ok){try{const a=new (window.AudioContext||window.webkitAudioContext)(),t=a.currentTime;(ok?[[880,0],[1320,.14]]:[[230,0],[170,.24]]).forEach(([f,d])=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.type=ok?'sine':'square';g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.3,t+d+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d+.12);o.connect(g).connect(a.destination);o.start(t+d);o.stop(t+d+.14)})}catch(_){}
  try{navigator.vibrate&&navigator.vibrate(ok?90:[220,120,220])}catch(_){}}
async function small(file,max=1600){try{let im,w,h;if(window.createImageBitmap){im=await createImageBitmap(file)}else{im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(file)})}
  w=im.width||im.naturalWidth;h=im.height||im.naturalHeight;const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);if(im.close)im.close();
  return await new Promise(res=>c.toBlob(b=>res(b||file),'image/jpeg',.85))}catch(_){return file}}
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16));

// --- nummeret læses i fotoet (Tesseract.js, kun cifre; hentes først når der skal læses) ---
let ocrP=null;
function ocrWorker(){if(ocrP)return ocrP;ocrP=new Promise((res,rej)=>{if(window.Tesseract)return res();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)})
  .then(async()=>{const w=await Tesseract.createWorker('eng');await w.setParameters({tessedit_char_whitelist:'0123456789 ',tessedit_pageseg_mode:'11'});return w}).catch(err=>{ocrP=null;throw err});return ocrP}
// Eqbals grønne BK-1-seddel har SAMME nummer trykt ca. 10 gange (halvdelen på hovedet): det tal, der ses flest gange, vinder.
// Telefonnummeret nederst (21493572), årstal og postnumre tæller ikke – undtagen når et tal står 3+ gange (så er det sedlens nummer).
// .sure = klar vinder (udfyldes selv); to sedler på samme foto → chaufføren vælger
const NOT4=/^(20[2-3]\d|3480|2740|3000)$/;
function numbers(text){const all=String(text||'').match(/\d{4,12}/g)||[],n={};all.forEach(x=>{n[x]=(n[x]||0)+1});
  let four=[...new Set(all.filter(x=>x.length===4&&(!NOT4.test(x)||n[x]>=3)))].sort((x,y)=>n[y]-n[x]);const top=n[four[0]]||0;
  if(top>=4)four=four.filter(x=>n[x]>1);
  const long=top>=2?[]:[...all.filter(x=>x.length===6),...all.filter(x=>x.length!==4&&x.length!==6)],r=[...new Set([...four,...long])].slice(0,6);
  r.hits=top;r.sure=r.length===1||(top>=3&&top>=3*(n[four[1]]||0));return r}
async function quarter(b){const im=await createImageBitmap(b),c=document.createElement('canvas');c.width=im.height;c.height=im.width;const x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(im,0,0);return new Promise(r=>c.toBlob(r,'image/jpeg',.9))}
async function readNumber(file){if(window.JD_FAKE_OCR)return numbers(window.JD_FAKE_OCR);
  const w=await Promise.race([ocrWorker(),new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),25000))]);
  const rec=async b=>{const r=await Promise.race([w.recognize(b),new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),20000))]);return numbers(r&&r.data&&r.data.text)};
  const b=await small(file,1400),r=await rec(b);if(r.hits>1)return r;
  // intet sikkert: fotoet ligger måske ned
  try{const q=await rec(await quarter(b));if(q.hits>1)return q}catch(_){}return r}

/* st = {list, open, urls, msg, bad, f:{file, preview, cands, ticket, count, price, reading, force}} */
let st=null;
async function sign(paths){const need=paths.filter(p=>p&&!st.urls[p]);if(!need.length)return;
  try{const r=await X().db.storage.from('garment-intake').createSignedUrls(need,3600);(r.data||[]).forEach(x=>{if(x.signedUrl)st.urls[x.path]=x.signedUrl})}catch(_){}}
async function load(){const r=await X().db.rpc('driver_drop_list');if(r.error)throw r.error;return (r.data||[]).filter(o=>!!o.rug===(st&&st.place==='farum'))} // tæpper kun i Farum
const allPhotos=()=>st.list.flatMap(o=>o.garments.map(g=>g.photo)).filter(Boolean);

function ov(){let o=document.getElementById('rdOv');if(!o){o=document.createElement('div');o.id='rdOv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.style.cssText='position:fixed;inset:0;z-index:61;background:#071D32;color:#fff;overflow:auto;padding:14px 14px calc(90px + env(safe-area-inset-bottom))';
  o.innerHTML=`<style>
  #rdOv .w{max-width:560px;margin:0 auto;display:grid;gap:12px}#rdOv button,#rdOv input{font:inherit}#rdOv input{background:#fff;color:#071D32;color-scheme:light}
  #rdOv .top{display:flex;justify-content:space-between;align-items:center;gap:8px}#rdOv h2{margin:0;font-size:22px}
  #rdOv .x{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #3a5a7a;background:transparent;color:#fff}
  #rdOv .msg{padding:12px 14px;border-radius:12px;font-weight:800;font-size:17px;color:#fff !important}
  #rdOv .stk{position:relative;border:0;background:none;color:#fff;text-align:start;padding:0;cursor:pointer;width:100%}
  #rdOv .pile{position:relative;height:96px}
  #rdOv .pc{position:absolute;inset:0 auto auto 0;width:100%;height:84px;border-radius:16px;background:#123554;border:1px solid #2c5275;box-shadow:0 4px 14px rgba(0,0,0,.35);overflow:hidden}
  #rdOv .pc img{position:absolute;inset-inline-end:0;top:0;height:100%;width:40%;object-fit:cover;opacity:.9}
  #rdOv .lab{position:absolute;inset:0;padding:12px 14px;display:grid;align-content:center;gap:2px;z-index:5}
  #rdOv .lab b{font-size:19px}#rdOv .lab span{color:#C9D3DD;font-size:15px}
  #rdOv .done .pc{background:#14472f;border-color:#2b7a52}
  #rdOv .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
  #rdOv .card{border-radius:14px;background:#fff;color:#071D32;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.35);animation:rdIn .25s ease both}
  #rdOv .card img{display:block;width:100%;height:150px;object-fit:cover;background:#eef1f4}#rdOv .card .nf{height:150px;display:grid;place-items:center;background:#eef1f4;font-size:40px}
  #rdOv .card .in{padding:8px 10px;font-size:14px;font-weight:700}#rdOv .card .tg{font-size:28px;font-weight:900;letter-spacing:.06em;color:#1E5B45;margin-top:2px}#rdOv .card .tag{font-size:12px;color:#506070;font-weight:400}
  #rdOv .tk{background:#0C2A45;border-radius:16px;padding:14px;display:grid;gap:10px}
  #rdOv .cam{display:flex;align-items:center;justify-content:center;min-height:64px;border-radius:14px;background:#C9A45A;color:#071D32;font-weight:800;font-size:19px;cursor:pointer;text-align:center;padding:0 10px}
  #rdOv .prev{width:100%;max-height:34vh;object-fit:contain;border-radius:12px;background:#000}
  #rdOv label.f{display:grid;gap:4px;font-weight:700}#rdOv label.f input{min-height:56px;font-size:26px;border-radius:12px;padding:0 14px;border:0;letter-spacing:.06em}
  #rdOv .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}#rdOv .row2 input{font-size:22px}
  #rdOv .cand{display:flex;flex-wrap:wrap;gap:8px}#rdOv .cand button{min-height:52px;padding:0 18px;border-radius:12px;border:2px solid #E9CC88;background:transparent;color:#fff;font-size:22px;font-weight:800;letter-spacing:.06em}
  #rdOv .cand button.on{background:#E9CC88;color:#071D32}
  #rdOv .warn{background:#7a1f1a;border-radius:12px;padding:12px 14px;font-weight:800}
  #rdOv .okb{position:static;min-height:66px;border-radius:18px;border:0;font-weight:900;font-size:21px;background:#1E9A62;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.4)}
  #rdOv .okb[disabled]{background:#3a4f63;color:#c9d3dd}#rdOv .force{min-height:52px;border-radius:12px;border:0;background:#B3261E;color:#fff;font-weight:800}
  #rdOv .soft2{color:#C9D3DD;font-size:15px}#rdOv .bt{background:#0C2A45;border:1px solid #2c5275;border-radius:16px;padding:14px;display:grid;gap:8px}
  #rdOv .br{display:grid;grid-template-columns:1fr auto 74px;gap:10px;align-items:center;border-top:1px solid #24486a;padding-top:8px;font-size:17px}#rdOv .nm{font:800 19px ui-monospace,Menlo,monospace;letter-spacing:.08em;background:#051626;border-radius:10px;padding:4px 10px}
  #rdOv .pl{text-align:center;border-radius:99px;padding:4px 0;font-size:14px;font-weight:800;background:#24486a}#rdOv .pl.k{background:#0B7F70}#rdOv .pl.n{background:#7A5A12}
  @keyframes rdIn{from{transform:translateY(-30px) scale(.96);opacity:0}to{transform:none;opacity:1}}
  </style><div class="w"><div class="top"><h2 id="rdH"></h2><button type="button" class="x" data-rd="close"></button></div><div id="rdBody"></div></div>`;
  document.body.append(o);o.addEventListener('click',onClick);o.addEventListener('change',onChange);o.addEventListener('input',onInput)}return o}

function stackHtml(o){const n=o.garments.length,imgs=o.garments.slice(0,3);
  return `<button type="button" class="stk${o.done?' done':''}" data-rd="open" data-o="${o.id}"><div class="pile">
    ${imgs.map((g,i)=>`<div class="pc" style="transform:translateY(${(imgs.length-1-i)*6}px) scale(${1-(imgs.length-1-i)*.03});z-index:${i+1}">${g.photo&&st.urls[g.photo]?`<img src="${e(st.urls[g.photo])}" alt="">`:''}</div>`).join('')}
    <div class="lab"><b>${e(o.name||'')} · ${e(T('rd_pcs',{n}))}</b><span dir="ltr">${e(o.tracking||'')}${o.town?' · '+e(o.town):''}</span>
    <span>${o.done?'✓ 🧾 <span dir="ltr">'+e(o.ticket||'')+'</span>':e(T('rd_open'))}</span></div></div></button>`}
// holdet: alle, der gives sammen i dag, med deres nummer – de skal komme samlet tilbage
function batchHtml(L,cur,d){return `<div class="bt"><b style="font-size:18px">${e(T('rd_batch'))} · ${e(T('rd_count',{d,n:L.length}))}</b>${st.due?`<span class="soft2">${e(T('rd_batch_p',{d:st.due}))}</span>`:''}${L.map(o=>`<div class="br"><span><b>${e('\u2068'+(o.name||o.tracking||'')+'\u2069\u200f')}</b> · ${e(T('rd_pcs',{n:o.garments.length}))}</span><span class="nm" dir="ltr">${e(o.done?o.ticket||'':'····')}</span><span class="pl ${o.done?'k':o===cur?'n':''}">${e(o.done?'✓':T(o===cur?'rd_now':'rd_wait'))}</span></div>`).join('')}</div>`}
function btnTxt(){const f=st.f||{};return ready()?T('rd_done'):(f.file&&f.ticket&&f.ticket.length<4)?T('rd_short'):T('rd_need')}
function ready(){const f=st.f;return !!(f&&f.file&&/^\d{4,12}$/.test(f.ticket||''))}
function draw(){const O=ov(),L=st.list;O.querySelector('#rdH').textContent=T('rd_h',{p:T('p_'+(st.place||'renseri'))});O.querySelector('[data-rd=close]').textContent=T('rd_close');
  const body=O.querySelector('#rdBody'),msg=st.msg?`<div class="msg" role="status" style="background:${st.bad?'#7a1f1a':'#1E7A52'}">${e(st.msg)}</div>`:'';
  if(st.loading){body.innerHTML=`<p>${e(T('rd_load'))}</p>`;return}
  if(!L.length){body.innerHTML=msg+`<p>${e(T(st.place==='farum'?'rd_none_r':'rd_none'))}</p>`;return}
  const d=L.filter(o=>o.done).length,cur=L.find(o=>o.id===st.open&&!o.done);
  let h=`<div class="w" style="padding:0">${msg}${batchHtml(L,cur,d)}`;
  if(cur){const n=cur.garments.length,f=st.f||{},mis=f.count&&+f.count!==n;
    h+=`<div class="soft2">${e(T('rd_say'))}</div><div style="font-size:26px;font-weight:800">${e(cur.name||'')} <span dir="ltr" style="color:#C9D3DD;font-size:15px">${e(cur.tracking||'')}</span></div>
      <div style="color:#E9CC88;font-weight:800">${e(T('rd_give',{n}))}</div>${cur.stain?`<div style="background:#7a1f1a;color:#fff;border-radius:12px;padding:10px 12px;font-weight:700">⚠ ${e(cur.stain)}<br>${e(T('rd_stain'))}</div>`:''}
      <div class="cards">${cur.garments.map(g=>{const url=g.photo&&st.urls[g.photo],cat=(X().cats()||{})[g.category]||g.category||'';
        return `<div class="card">${url?`<img src="${e(url)}" alt="">`:`<div class="nf">👕</div>`}<div class="in">${e(cat)}${g.color?' · '+e(g.color):''}${g.tag?`<div class="tg" dir="ltr">🏷 ${e(g.tag)}</div>`:''}</div></div>`}).join('')}</div>
      <div class="tk"><label class="cam">${e(T(f.file?'rd_photo2':'rd_photo'))}<input type="file" accept="image/*" capture="environment" hidden data-rd="photo"></label>
      ${f.preview?`<img class="prev" src="${e(f.preview)}" alt="">`:''}
      ${f.reading?`<p style="margin:0">${e(T('rd_read'))}</p>`:''}
      ${f.cands&&f.cands.length?`<div><b>${e(T('rd_pick'))}</b><div class="cand">${f.cands.map(c=>`<button type="button" data-rd="cand" data-v="${e(c)}" class="${c===f.ticket?'on':''}" dir="ltr">${e(c)}</button>`).join('')}</div></div>`:''}
      ${f.noocr?`<p style="margin:0;color:#F2E3BE">${e(T('rd_noocr'))}</p>`:''}
      <label class="f">${e(T('rd_ticket'))}<input data-rd="ticket" inputmode="numeric" pattern="[0-9]*" maxlength="12" autocomplete="off" dir="ltr" value="${e(f.ticket||'')}"></label>
      <div class="row2"><label class="f">${e(T('rd_cnt'))}<input data-rd="count" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" dir="ltr" value="${e(f.count||'')}"></label>
      <label class="f">${e(T('rd_price'))}<input data-rd="price" inputmode="decimal" maxlength="8" autocomplete="off" dir="ltr" value="${e(f.price||'')}"></label></div>
      ${mis?`<div class="warn" role="alert">${e(T('rd_mis',{c:f.count,n}))}</div>${f.force?'':`<button type="button" class="force" data-rd="force">${e(T('rd_force'))}</button>`}`:''}
      </div>
      ${mis&&!f.force?'':`<button type="button" class="okb" data-rd="done" ${ready()&&(!mis||f.force)?'':'disabled'}>${e(btnTxt())}</button>`}`}
  h+=L.filter(o=>o!==cur&&!o.done).map(stackHtml).join('');
  body.innerHTML=h+'</div>'}
function say(m,bad){st.msg=m;st.bad=!!bad;beep(!bad)}
// tasterne må ikke tegne skærmen om (fokus/tastatur bevares) – kun knappen opdateres
function refreshBtn(){const O=ov(),b=O.querySelector('[data-rd=done]');if(!b)return;const cur=st.list.find(o=>o.id===st.open),n=cur?cur.garments.length:0,f=st.f||{},mis=f.count&&+f.count!==n;
  const want=ready()&&(!mis||f.force);b.disabled=!want;b.textContent=btnTxt();
  const had=!!O.querySelector('.warn');if(had!==!!mis){const a=document.activeElement&&document.activeElement.dataset.rd;draw();const el=a&&ov().querySelector(`[data-rd=${a}]`);if(el){el.focus();const v=el.value;el.value='';el.value=v}}}

function onInput(ev){const t=ev.target,k=t.dataset.rd;if(!st||!st.f||!['ticket','count','price'].includes(k))return;
  if(k==='ticket'||k==='count')t.value=t.value.replace(/\D/g,'');st.f[k]=t.value;if(k==='count')st.f.force=false;refreshBtn()}
async function onChange(ev){const t=ev.target;if(t.dataset.rd!=='photo'||!st)return;const file=t.files&&t.files[0];t.value='';if(!file)return;
  const f=st.f=st.f||{};if(f.preview)try{URL.revokeObjectURL(f.preview)}catch(_){}
  f.file=file;f.preview=URL.createObjectURL(file);f.cands=[];f.noocr=false;f.reading=true;st.msg='';draw();
  try{f.cands=await readNumber(file)}catch(_){f.cands=[]}
  if(!st||st.f!==f)return;f.reading=false;if(f.cands.sure&&!f.ticket)f.ticket=f.cands[0];f.noocr=!f.cands.length;beep(!!f.cands.length);draw()}
async function onClick(ev){const b=ev.target.closest('[data-rd]');if(!b||!st)return;const a=b.dataset.rd;
  if(a==='close'){close();return}
  if(a==='open'){const o=st.list.find(x=>x.id===+b.dataset.o);if(!o||o.done)return;if(st.open!==o.id){st.open=o.id;st.f={}}st.msg='';draw();ov().scrollTo({top:0,behavior:'smooth'});return}
  if(a==='cand'&&st.f){st.f.ticket=b.dataset.v;draw();return}
  if(a==='force'&&st.f){st.f.force=true;draw();return}
  if(a==='done'){const cur=st.list.find(o=>o.id===st.open),f=st.f;if(!cur||!ready())return;b.disabled=true;b.textContent=T('rd_up');
    let path=null;try{const blob=await small(f.file),p=cur.id+'/renseri/'+uuid()+'.jpg',up=await X().db.storage.from('garment-intake').upload(p,blob,{contentType:'image/jpeg',upsert:false});if(!up.error)path=p}catch(_){}
    const price=f.price?Number(String(f.price).replace(',','.')):null;
    const r=await X().db.rpc('driver_drop_ticket',{p_order:cur.id,p_ticket:f.ticket,p_count:f.count?+f.count:null,p_price:Number.isFinite(price)?price:null,p_photo:path,p_place:st.place||'renseri'});
    if(r.error||!r.data){say(T('rd_err'),true);draw();return}
    if(!r.data.ok){say(r.data.reason==='taken'?T('rd_taken',{o:r.data.other}):T('rd_err'),true);draw();return}
    cur.done=true;cur.ticket=r.data.ticket;if(f.preview)try{URL.revokeObjectURL(f.preview)}catch(_){}
    st.open=null;st.f=null;say(T('rd_ok',{name:'\u2068'+(cur.name||cur.tracking)+'\u2069\u200f',t:r.data.ticket}));
    const next=st.list.find(o=>!o.done);if(next){st.open=next.id;st.f={}}else{st.msg=T('rd_all');setTimeout(()=>{if(st&&!st.list.some(o=>!o.done))close()},1600)}draw();ov().scrollTo({top:0,behavior:'smooth'});return}}

function close(){const o=document.getElementById('rdOv');if(o)o.remove();document.body.style.overflow='';if(st&&st.f&&st.f.preview)try{URL.revokeObjectURL(st.f.preview)}catch(_){}const cb=st&&st.cb;st=null;if(cb)cb();else if(X()&&X().reload)X().reload()}
async function open(place,cb){if(!X())return;st={place:['skov','farum'].includes(place)?place:'renseri',cb:typeof cb==='function'?cb:null,due:'',list:[],open:null,urls:{},msg:'',bad:false,f:null,loading:true};document.body.style.overflow='hidden';draw();
  try{st.list=await load()}catch(_){st.list=[];st.msg=T('rd_err');st.bad=true}
  const first=st.list.find(o=>!o.done);if(first){st.open=first.id;st.f={}}
  X().db.rpc('renseri_board').then(r=>{if(st&&r&&r.data&&st.place==='farum')r.data.due=r.data.due_rug;if(st&&r&&r.data&&r.data.due){const l=document.documentElement.lang;st.due=new Date(r.data.due+'T12:00:00').toLocaleDateString(l==='fa'?'fa-IR-u-ca-gregory':l==='en'?'en-GB':'da-DK',{weekday:'long',day:'numeric',month:'long'});if(!st.f||!st.f.file)draw()}},()=>{});
  st.loading=false;draw();await sign(allPhotos());if(st)draw();
  if(st&&!window.JD_FAKE_OCR&&st.list.some(o=>!o.done))ocrWorker().catch(()=>{})} // hent læseren i forvejen, mens han giver tøjet
// låsen på renseriet: hvor mange hentede ordrer mangler kvittering?
async function pending(){try{const r=await X().db.rpc('driver_drop_list');return (r.data||[]).filter(o=>!o.done&&!o.rug).length}catch(_){return 0}}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-rdrop]');if(b){ev.preventDefault();ev.stopPropagation();open()}},true);
window.JDRDrop={open,pending,close,read:readNumber,_numbers:numbers};
})();
