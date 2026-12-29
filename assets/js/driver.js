/* JustDry – chaufførappen (driver.html).
   Enkelt for chaufføren: ét stort "næste stop"-kort med én knap ad gangen (På vej → Hent/Aflever).
   "På vej" sender en færdig SMS til kunden, starter arbejdsdagen automatisk og gemmer positionen.
   Uden net gemmes handlinger på telefonen og sendes automatisk, når der er forbindelse igen.
   Sprog: dansk, engelsk og persisk (assets/js/driver-i18n.js). RLS i databasen afgør, hvad chaufføren må se. */
(()=>{
const $=id=>document.getElementById(id),cfg=window.JUSTDRY||{};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const SLOTS=['10.00–12.00','12.00–14.00','14.00–16.00','16.00–18.00'];
const ALL=window.JD_DRV_I18N;
/* 21.12: vask & fold vejes ved døren – kunden betaler efter vejning (min. 6,5 kg = 514 kr.) */
Object.assign(ALL.da,{pv_badge:'★ Privé · taske nr. {n}',pv_h:'Tøj og priser',pv_p:'Skriv, hvad der var i tasken.',pv_send:'Send til kunden',pv_later:'Gør det senere',pv_none:'Skriv tøjet først.',pv_ok:'✓ Kunden får billeder og priser',pv_empty:'Tasken er tom',pv_empty_q:'Er tasken tom? Så lukkes stoppet, og kunden betaler intet.'});
Object.assign(ALL.en,{pv_badge:'★ Privé · bag no. {n}',pv_h:'Clothes and prices',pv_p:'Write what was in the bag.',pv_send:'Send to customer',pv_later:'Do it later',pv_none:'Add the clothes first.',pv_ok:'✓ The customer gets photos and prices',pv_empty:'The bag is empty',pv_empty_q:'Is the bag empty? The stop is closed and the customer pays nothing.'});
if(ALL.fa)Object.assign(ALL.fa,{pv_badge:'★ Privé · کیف شماره {n}',pv_h:'لباس‌ها و قیمت',pv_p:'بنویس توی کیف چی بود.',pv_send:'بفرست برای مشتری',pv_later:'بعداً می‌نویسم',pv_none:'اول لباس‌ها رو بنویس.',pv_ok:'✓ عکس‌ها و قیمت برای مشتری رفت',pv_empty:'کیف خالیه',pv_empty_q:'کیف خالیه؟ این توقف بسته می‌شه و مشتری پولی نمی‌ده.'});
Object.assign(ALL.da,{w_min2:'Minimum 500 kr. for hele ordren inkl. afhentning og levering',w_l1:'Vask & fold',w_l2:'Gardiner / møbelbetræk',w_h:'⚖️ Vej vasketøjet',w_p:'Vej posen foran kunden. Skriv kilo og tag et foto af vægtens tal.',w_kg:'Kilo (fx 6,4)',w_cam:'📷 Foto af vægten',w_need:'Skriv kilo først (fx 6,4)',w_ok:'{kg} kg · {kr}',w_min:'Minimum 6,5 kg (514 kr.) inkl. afhentning og levering',w_qr:'📩 Betalingslinket er sendt til kunden på SMS. Kunden kan også scanne koden her og betale med MobilePay eller kort.',w_paid:'✓ Betalt',w_wait:'Venter på betaling …',w_sw:'Videre',w_fix:'Ret vægten',w_reason:'Hvorfor rettes vægten?',w_pend:'⏳ Kunden er i gang med at betale – IKKE betalt endnu. Vent på ✓ Betalt.',w_fail:'✗ Betalingen gik ikke igennem – lad kunden scanne QR-koden igen.',pb_pend:'⏳ Betaling i gang – ikke betalt endnu',pb_fail:'✗ Betaling fejlede: {n}',pb_pre:'✓ Betalt online',pb_top:'✓ Betalt (inkl. restbeløb)',pb_pick:'⚖️ Vej og tag betaling ved døren',pb_due:'⚠ Mangler {n} – kunden betaler resten',pb_wun:'⏳ Vejet – venter på betaling: {n}',pb_un:'✗ Ikke betalt: {n}',pb_ref:'↩ Refunderet',w_err:'Kunne ikke gemme vægten'});
Object.assign(ALL.en,{w_min2:'Minimum DKK 500 for the whole order incl. pickup and delivery',w_l1:'Wash & fold',w_l2:'Curtains / furniture covers',w_h:'⚖️ Weigh the laundry',w_p:'Weigh the bag in front of the customer. Type the kilos and take a photo of the scale.',w_kg:'Kilos (e.g. 6.4)',w_cam:'📷 Photo of the scale',w_need:'Type the kilos first (e.g. 6.4)',w_ok:'{kg} kg · {kr}',w_min:'Minimum 6.5 kg (DKK 514) incl. pickup and delivery',w_qr:'📩 The payment link has been sent to the customer by SMS. They can also scan the code here and pay with MobilePay or card.',w_paid:'✓ Paid',w_wait:'Waiting for payment …',w_sw:'Next',w_fix:'Correct the weight',w_reason:'Why is the weight corrected?',w_pend:'⏳ The customer is paying – NOT paid yet. Wait for ✓ Paid.',w_fail:'✗ The payment did not go through – let the customer scan the QR code again.',pb_pend:'⏳ Payment in progress – not paid yet',pb_fail:'✗ Payment failed: {n}',pb_pre:'✓ Paid online',pb_top:'✓ Paid (incl. top-up)',pb_pick:'⚖️ Weigh and take payment at the door',pb_due:'⚠ {n} still due – customer pays the rest',pb_wun:'⏳ Weighed – waiting for payment: {n}',pb_un:'✗ Not paid: {n}',pb_ref:'↩ Refunded',w_err:'Could not save the weight'});
if(ALL.fa)Object.assign(ALL.fa,{w_min2:'حداقل ۵۰۰ کرون برای کل سفارش با جمع‌آوری و تحویل',w_l1:'شست‌وشو و تا (Vask & fold)',w_l2:'پرده / روکش مبل (Gardiner)',w_h:'⚖️ وزن کردن لباس‌ها',w_p:'کیسه را جلوی مشتری وزن کن. کیلو را بنویس و از عدد ترازو عکس بگیر.',w_kg:'کیلو (مثلاً 6.4)',w_cam:'📷 عکس ترازو',w_need:'اول کیلو را بنویس (مثلاً 6.4)',w_ok:'{kg} کیلو · {kr}',w_min:'حداقل ۶٫۵ کیلو (۵۱۴ کرون) با جمع‌آوری و تحویل',w_qr:'📩 لینک پرداخت با SMS برای مشتری رفت. مشتری می‌تواند همین کد را هم اسکن کند و با MobilePay یا کارت پرداخت کند.',w_paid:'✓ پرداخت شد',w_wait:'منتظر پرداخت …',w_sw:'ادامه',w_fix:'اصلاح وزن',w_reason:'چرا وزن اصلاح می‌شود؟',w_pend:'⏳ مشتری دارد پرداخت می‌کند – هنوز پرداخت نشده. منتظر ✓ پرداخت شد بمان.',w_fail:'✗ پرداخت انجام نشد – بگذار مشتری دوباره QR را اسکن کند.',pb_pend:'⏳ پرداخت در جریان – هنوز پرداخت نشده',pb_fail:'✗ پرداخت ناموفق: {n}',pb_pre:'✓ آنلاین پرداخت شده',pb_top:'✓ پرداخت شده (با باقیمانده)',pb_pick:'⚖️ دم در وزن کن و پول بگیر',pb_due:'⚠ {n} مانده – مشتری بقیه را می‌پردازد',pb_wun:'⏳ وزن شد – منتظر پرداخت: {n}',pb_un:'✗ پرداخت نشده: {n}',pb_ref:'↩ برگشت داده شد',w_err:'وزن ذخیره نشد'});
/* 25.12: tæpper måles ved døren (længde × bredde → pris → QR). Kunden ser kun prisen. */
Object.assign(ALL.da,{r_h:'📏 Mål tæppet',r_one:'Tæppe',r_save:'Gem mål',r_pay:'QR og betalingslink',r_need:'Skriv længde og bredde i meter',r_fix:'Ret målene',r_reason:'Hvorfor rettes målene?',r_err:'Kunne ikke gemme målene',pb_meas:'📏 Mål tæppet og tag betaling ved døren'});
Object.assign(ALL.en,{r_h:'📏 Measure the rug',r_one:'Rug',r_save:'Save size',r_pay:'QR and payment link',r_need:'Type length and width in metres',r_fix:'Correct the size',r_reason:'Why is the size corrected?',r_err:'Could not save the size',pb_meas:'📏 Measure the rug and take payment at the door'});
if(ALL.fa)Object.assign(ALL.fa,{r_h:'📏 متر کردن فرش',r_one:'فرش',r_save:'ذخیره‌ی اندازه‌ها',r_pay:'QR و لینک پرداخت',r_need:'طول و عرض را به متر بنویس',r_fix:'اصلاح اندازه',r_reason:'چرا اندازه اصلاح می‌شود؟',r_err:'اندازه ذخیره نشد',pb_meas:'📏 دم در فرش را متر کن و پول بگیر'});
/* 27.12: plet (+75 kr. pr. stykke) – kunden vælger den i bestillingen; chaufføren kan sætte en glemt plet på ved døren. Prisen regnes i databasen (driver_stain). */
Object.assign(ALL.da,{sp_h:'Hvor er pletten?',sp_p:'Kunden har bestilt for {t} Giv pletten gratis, eller tag {n} pr. stykke.',sp_free:'Gratis – den ordner vi',sp_pay:'{n} – kunden betaler',sp_fok:'✓ Gratis – sig til kunden: «Den ordner vi for dig»',sp_g:'gratis',sp_add:'+ Plet på tøjet',sp_ok:'✓ Pletten er sat på',sp_none:'Vælg det tøj, der har pletten',sp_due:'Kunden mangler at betale {n} Lad kunden scanne koden og betale med MobilePay eller kort.',sp_close:'Færdig',sp_paid:'Ordren er betalt på en anden måde – ring til kontoret.'});
Object.assign(ALL.en,{sp_h:'Where is the stain?',sp_p:'The customer has ordered for {t} Give the stain for free, or charge {n} per item.',sp_free:'Free – on us',sp_pay:'{n} – customer pays',sp_fok:'✓ Free – tell the customer: “This one is on us”',sp_g:'free',sp_add:'+ Stain on an item',sp_ok:'✓ Stain added',sp_none:'Choose the item with the stain',sp_due:'The customer still has to pay {n}. Let them scan the code and pay with MobilePay or card.',sp_close:'Done',sp_paid:'The order was paid another way – call the office.'});
if(ALL.fa)Object.assign(ALL.fa,{sp_h:'لکه روی کدومه؟',sp_p:'مشتری \u2068{t}\u2069 خرید کرده. یا مجانی بده، یا هر لباس \u2068{n}\u2069.',sp_free:'مجانی، این با ما',sp_pay:'\u2068{n}\u2069، مشتری میده',sp_fok:'✓ مجانی شد. به مشتری بگو: این با ما',sp_g:'مجانی',sp_add:'+ لباس لکه داره',sp_ok:'✓ لکه اضافه شد',sp_none:'لباسی که لکه داره رو انتخاب کن',sp_due:'مشتری هنوز \u2068{n}\u2069 بدهکاره. بذار کد رو اسکن کنه و با MobilePay یا کارت پرداخت کنه.',sp_close:'تمام',sp_paid:'این سفارش جور دیگه‌ای پرداخت شده – به دفتر زنگ بزن.'});
const stSvc=()=>services.find(v=>v.code==='stain'),stLine=o=>{const s=stSvc();return s?(o.items||[]).find(x=>+x.id===+s.id):null},stKr=n=>new Intl.NumberFormat('da-DK').format(n||0)+' kr.';
const stItems=o=>(o.items||[]).map(x=>({x,s:services.find(v=>+v.id===+x.id)})).filter(({s})=>s&&!/^(stain|wash-fold|curtains|fill-bag|rug|rug-hand|leather-.*|wedding-dress.*)$/.test(s.code)).map(({x,s})=>({id:+x.id,name:s.name,max:(+x.qty||0)*(s.code==='shirt-5'?5:1)}));
const stFree=o=>Array.isArray(o.free_stain)?o.free_stain:[];
const stainHtml=o=>{const s=stSvc(),l=stLine(o),F=stFree(o);if(!s||o.prive_id)return '';const can=['ny','bekræftet','hentet'].includes(o.status)&&stItems(o).length;
  return (l?`<p class="note"><b>⚠ ${esc(+l.qty>1&&!l.on?l.qty+' × '+l.name:l.name)}</b></p>`:'')+(F.length?`<p class="note"><b>⚠ Pletbehandling – ${esc(F.map(z=>(z.q>1?z.q+' × ':'')+((services.find(v=>+v.id===+z.id)||{}).name||'')).join(', '))} (${esc(T('sp_g'))})</b></p>`:'')+(can?`<button type="button" class="big line" data-stain="${Number(o.id)}" style="margin:8px 0">${esc(T('sp_add'))}</button>`:'')};
function stainSheet(o){const s=stSvc(),l=stLine(o),I=stItems(o),paid={},free={},n={},sum=Number(o.final_amount??o.total)||0;(l&&l.on||[]).forEach(z=>paid[z.id]=+z.q);stFree(o).forEach(z=>free[z.id]=+z.q);
  const top=i=>Math.max(0,i.max-(paid[i.id]||0)-(free[i.id]||0));I.forEach(i=>n[i.id]=0);if(I.length===1&&top(I[0])===1)n[I[0].id]=1;
  const draw=()=>{const R=$('stRows');if(!R)return;R.innerHTML=I.map(i=>`<li><span class="n">${esc(i.name)}</span><span class="qty"><button type="button" data-s="${i.id}" data-d="-1" aria-label="− ${esc(i.name)}"${n[i.id]?'':' disabled'}>−</button><b>${n[i.id]}</b><button type="button" data-s="${i.id}" data-d="1" aria-label="+ ${esc(i.name)}"${n[i.id]<top(i)?'':' disabled'}>＋</button></span></li>`).join('')};
  sheet(`<h2>${esc(T('sp_h'))}</h2><p>${esc(T('sp_p',{n:stKr(s.price),t:stKr(sum)}))}</p><ul class="it-list" id="stRows"></ul><button class="big gold" type="button" id="stFree">${esc(T('sp_free'))}</button><button class="big line" type="button" id="stPay">${esc(T('sp_pay',{n:stKr(s.price)}))}</button><button class="big line" type="button" id="stX">${esc(T('d_cancel'))}</button>`);draw();
  $('stRows').onclick=e=>{const b=e.target.closest('button');if(!b)return;n[b.dataset.s]+=+b.dataset.d;draw()};$('stX').onclick=closeSheet;
  const save=async(b,gratis)=>{const base=gratis?free:paid,on=I.map(i=>({id:i.id,q:(base[i.id]||0)+n[i.id]})).filter(z=>z.q>0),tx=b.textContent;if(!I.some(i=>n[i.id])){toast(T('sp_none'),true);return}
    b.disabled=true;b.textContent=T('saving');const r=await db.rpc(gratis?'driver_stain_free':'driver_stain',{p_order:o.id,p_on:on});
    if(r.error){toast(isNet(r.error)?T('q_nonet'):/JD:paid/.test(r.error.message||'')?T('sp_paid'):T('e_generic'),true);b.disabled=false;b.textContent=tx;return}
    const due=gratis?0:r.data.due;if(navigator.vibrate)navigator.vibrate(40);if(!(due>0))toast(T(gratis?'sp_fok':'sp_ok'));JDItems.reset(o.id);await load();if(flow)flowRender();
    if(due>0){$('sheetIn').innerHTML=`<h2>${esc(T('sp_ok'))}</h2><p>${esc(T('sp_due',{n:stKr(due)}))}</p><div class="revqr" style="text-align:center;margin:0 0 14px">${window.JDQR?JDQR.svg(payUrl({lang:o.lang,public_token:r.data.token}),240):''}</div><button class="big" type="button" id="stX">${esc(T('sp_close'))}</button>`;$('stX').onclick=async()=>{closeSheet();await load();if(flow)flowRender()}}
    else closeSheet()};
  $('stFree').onclick=e=>save(e.currentTarget,true);$('stPay').onclick=e=>save(e.currentTarget,false)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-stain]');if(!b)return;const o=orders.find(x=>x.id===+b.dataset.stain);if(o)stainSheet(o)});
/* 29.12 (Farshid): passer fotoet med bestillingen? Kortet kommer KUN, når AI'en er sikker på noget andet med en anden pris. Reglerne bor i foto-tjek.js, prisen i databasen (driver_swap). */
Object.assign(ALL.da,{tj_h:'Passer det med bestillingen?',tj_o:'Bestilt',tj_f:'På fotoet',tj_d:'Forskel',tj_n:'Foto {n}',tj_p:'Sig det til kunden, før du tager tøjet med.',tj_pay:'Kunden betaler {n}',tj_free:'Behold prisen – gratis for kunden',tj_no:'Fotoet tager fejl – bestillingen passer',tj_less:'Kunden har betalt {n} for meget.',tj_lsend:'Send til kontoret, så kunden får pengene',tj_lok:'✓ Sendt til kontoret',tj_ok:'✓ Rettet',tj_fok:'✓ Prisen er uændret',tj_due:'Kunden mangler at betale {n}. Lad kunden scanne koden – eller betale på det link, der er sendt på SMS.',tj_look:'Ser fotoene igennem …',tj_skip:'Spring over',tj_off:'Ordren er ikke betalt endnu – ring til kontoret.'});
Object.assign(ALL.en,{tj_h:'Does this match the order?',tj_o:'Ordered',tj_f:'In the photo',tj_d:'Difference',tj_n:'Photo {n}',tj_p:'Tell the customer before you take the clothes.',tj_pay:'Customer pays {n}',tj_free:'Keep the price – free for the customer',tj_no:'The photo check is wrong – the order is right',tj_less:'The customer has paid {n} too much.',tj_lsend:'Send to the office so they get the money back',tj_lok:'✓ Sent to the office',tj_ok:'✓ Corrected',tj_fok:'✓ Price unchanged',tj_due:'The customer still has to pay {n}. Let them scan the code – or pay with the link sent by SMS.',tj_look:'Checking the photos …',tj_skip:'Skip',tj_off:'The order is not paid yet – call the office.'});
if(ALL.fa)Object.assign(ALL.fa,{tj_h:'با سفارش جور نیست',tj_o:'سفارش',tj_f:'توی عکس',tj_d:'فرق قیمت',tj_n:'عکس {n}',tj_p:'قبل از اینکه لباس رو ببری، به مشتری بگو.',tj_pay:'مشتری \u2066{n}\u2069 میده',tj_free:'همون قیمت بمونه، این با ما',tj_no:'عکس اشتباه می‌کنه، سفارش درسته',tj_less:'مشتری \u2066{n}\u2069 زیادی داده.',tj_lsend:'بفرست به دفتر که پولش برگرده',tj_lok:'✓ به دفتر رفت',tj_ok:'✓ درست شد',tj_fok:'✓ قیمت همون موند',tj_due:'مشتری هنوز \u2066{n}\u2069 بدهکاره. بذار کد رو اسکن کنه، یا از لینکی که با SMS رفت پرداخت کنه.',tj_look:'دارم عکس‌ها رو نگاه می‌کنم …',tj_skip:'رد کن',tj_off:'این سفارش هنوز پرداخت نشده، به دفتر زنگ بزن.'});
const tjekAll=o=>o.prive_id||!window.JDTjek?[]:JDTjek.worth(JDTjek.find(o,services,allOf(o.id),SVC2CAT),+(o.final_amount??o.total)||0),tjekSaid=o=>(fsGet().tj||{})[o.id]||[],tjekNew=o=>{const a=tjekSaid(o);return tjekAll(o).filter(x=>!a.includes(x.g.garment_uuid))};
const tjekT0={},tjekWait=o=>{if(o.prive_id||!window.JDTjek||fsGet().sw[o.id+':tjek']||!navigator.onLine||!JDTjek.wait(allOf(o.id)))return false;const t=tjekT0[o.id]=tjekT0[o.id]||Date.now();return Date.now()-t<15000}; /* højst 15 sek. – aldrig i vejen */
const tjekDone=o=>{if(tjekNew(o).length||flow&&flow.tjDue===o.id)return false;if(docsOf(o.id).length<needOf(o)||!(pockets[o.id]||fsGet().sw[o.id+':pocket']))return false;return !tjekWait(o)};
const tjekSay=(o,L)=>{const s=fsGet();s.tj=s.tj||{};s.tj[o.id]=[...tjekSaid(o),...L.map(x=>x.g.garment_uuid)];fsSave(s)};
/* svaret bliver til erfaring for næste foto (driver_tjek_svar → describe-garment); gemmes i køen uden net */
const tjekLaer=(o,L,svar)=>rpc('driver_tjek_svar',{p_order:o.id,p_rows:L.map(x=>({u:x.g.garment_uuid,f:+x.f.id})),p_svar:svar},{queue:true});
function tjekCard(o){const D=flow.tjDue===o.id&&flow.tjR;if(D)return `<h2>${esc(T('tj_ok'))}</h2><p>${esc(T('tj_due',{n:stKr(D.due)}))}</p><div class="revqr">${window.JDQR?JDQR.svg(payUrl({lang:o.lang,public_token:D.token}),240):''}</div><button type="button" class="big gold" id="tjOk">${esc(T('sp_close'))}</button>`;
  const A=tjekNew(o),up=A.filter(x=>x.diff>0),L=up.length?up:A,sum=L.reduce((a,x)=>a+Math.abs(x.diff),0),all=docsOf(o.id);
  if(!L.length)return `<h2>${esc(T('tj_look'))}</h2><button type="button" class="lnk" id="tjSkip">${esc(T('tj_skip'))}</button>`;
  return `<h2>${esc(T('tj_h'))}</h2>${L.map(x=>`<div class="tj" data-u="${esc(x.g.garment_uuid)}"><div class="tji" aria-hidden="true"></div><dl><div><dt>${esc(T('tj_o'))}</dt><dd><bdi>${esc(x.f.name)}</bdi></dd></div><div class="tjr"><dt>${esc(T('tj_f'))}</dt><dd><bdi>${esc(x.t.name)}</bdi></dd></div><div><dt>${esc(T('tj_d'))}</dt><dd><bdi dir="ltr">${x.diff>0?'+':'−'}${esc(stKr(Math.abs(x.diff)))}</bdi></dd></div></dl><small>${esc(T('tj_n',{n:all.findIndex(g=>g.garment_uuid===x.g.garment_uuid)+1}))}${x.g.tag_no?` · <bdi>🏷 ${esc(x.g.tag_no)}</bdi>`:''}</small></div>`).join('')}
    ${up.length?`<p class="soft">${esc(T('tj_p'))}</p><button type="button" class="big gold" id="tjPay">${esc(T('tj_pay',{n:stKr(sum)}))}</button><button type="button" class="big line" id="tjFree">${esc(T('tj_free'))}</button>`:`<p class="warn">${esc(T('tj_less',{n:stKr(sum)}))}</p><button type="button" class="big gold" id="tjLess">${esc(T('tj_lsend'))}</button>`}<button type="button" class="lnk" id="tjNo">${esc(T('tj_no'))}</button>`}
function tjekWire(o,C){const A=tjekNew(o),up=A.filter(x=>x.diff>0),L=up.length?up:A,on=(i,f)=>{const b=$(i);if(b)b.onclick=()=>f(b)},next=k=>{tjekSay(o,L);if(k)toast(T(k));if(navigator.vibrate)navigator.vibrate(40);flowRender()};
  L.forEach(async x=>{try{const p=await db.from('garment_photos').select('storage_path').eq('garment_id',x.g.id).order('id').limit(1);const r=p.data&&p.data[0]&&await db.storage.from('garment-intake').createSignedUrl(p.data[0].storage_path,600);const e=C.querySelector(`[data-u="${x.g.garment_uuid}"] .tji`);if(e&&r&&r.data){const i=new Image();i.alt='';i.src=r.data.signedUrl;e.replaceChildren(i)}}catch(_){}});
  if(!L.length&&flow.tjDue!==o.id){const skip=()=>{const s=fsGet();s.sw[o.id+':tjek']=1;fsSave(s);if(flow)flowRender()};on('tjSkip',skip);setTimeout(()=>{if(flow&&$('tjSkip')&&C.dataset.k===o.id+':tjek'&&!tjekNew(o).length&&!tjekWait(o))flowRender()},15200)}
  on('tjOk',async()=>{flow.tjDue=null;await load();if(flow)flowRender()});on('tjFree',()=>{tjekLaer(o,L,'behold');next('tj_fok')});on('tjNo',()=>{tjekLaer(o,L,'fejl');next()});
  on('tjLess',async b=>{b.disabled=true;const r=await rpc('driver_flag',{p_order:o.id,p_note:'Fototjek: kunden har betalt for meget. '+L.map(x=>`Bestilt ${x.f.name}, fik ${x.t.name} (${Math.abs(x.diff)} kr.)`).join('; ')},{queue:true});if(r&&r.error&&!isNet(r.error)){b.disabled=false;toast(T('e_generic'),true);return}tjekLaer(o,L,'mindre');next('tj_lok')});
  on('tjPay',async b=>{const tx=b.textContent,q={};L.forEach(x=>{const k=x.f.id+'>'+x.t.id;q[k]=q[k]||{f:+x.f.id,t:+x.t.id,q:0};q[k].q++});b.disabled=true;b.textContent=T('saving');
    const r=await db.rpc('driver_swap',{p_order:o.id,p_swaps:Object.values(q)});
    if(r.error){b.disabled=false;b.textContent=tx;toast(isNet(r.error)?T('q_nonet'):/JD:paid/.test(r.error.message||'')?T('sp_paid'):/JD:office/.test(r.error.message||'')?T('tj_off'):T('e_generic'),true);return}
    tjekLaer(o,L,'betal');tjekSay(o,L);JDItems.reset(o.id);if(r.data.due>0){flow.tjDue=o.id;flow.tjR=r.data}else toast(T('tj_ok'));if(navigator.vibrate)navigator.vibrate(40);await load();if(flow)flowRender()})}
const hasRug=o=>hasCode(o,'rug')||hasCode(o,'rug-hand'),rugOpt=o=>{const p=c=>{const sv=services.find(v=>v.code===c),it=sv&&(o.items||[]).find(x=>Number(x.id)===Number(sv.id));return Number(it&&it.price)||Number(sv&&sv.price)||0};return {key:'o'+o.id,first:hasCode(o,'rug')?'rug':'rug-hand',prices:{rug:p('rug'),'rug-hand':p('rug-hand')},lang:LANG}};
const hasWF=o=>(Array.isArray(o.items)?o.items:[]).some(x=>{const sv=services.find(v=>Number(v.id)===Number(x.id));return sv&&(sv.code==='wash-fold'||sv.code==='curtains')}),hasCode=(o,c)=>(Array.isArray(o.items)?o.items:[]).some(x=>{const sv=services.find(v=>Number(v.id)===Number(x.id));return sv&&sv.code===c}),kgTx=o=>[o.wash_kg,o.curtain_kg].filter(k=>k!=null).map(k=>String(k).replace('.',',')).join(' + ');
const payUrl=o=>{const P={da:'ordre.html',en:'en/ordre.html',de:'de/ordre.html',sv:'sv/ordre.html'};return 'https://justdry.dk/'+(P[o.lang]||P.da)+'?t='+encodeURIComponent(o.public_token||'')};
let LANG=(()=>{try{const s=localStorage.getItem('jd_drv_lang');if(ALL[s])return s}catch(e){}return 'da'})();
const LOC={da:'da-DK',en:'en-GB',fa:'fa-IR-u-ca-gregory-nu-latn'};
const T=(k,v)=>{let s=(ALL[LANG]&&ALL[LANG][k]);if(s==null)s=ALL.da[k];if(s==null)return k;if(v)for(const x in v)s=String(s).split('{'+x+'}').join(v[x]);return s};
let me=null,orders=[],locs=[],tab='pickup',garments=[],services=[],wst=null;
const tm=d=>new Date(d).toLocaleTimeString(LOC[LANG],{hour:'2-digit',minute:'2-digit'});
function setLang(l){LANG=ALL[l]?l:'da';try{localStorage.setItem('jd_drv_lang',LANG)}catch(e){}
  document.documentElement.lang=LANG;document.documentElement.dir=LANG==='fa'?'rtl':'ltr';
  window.JD_I18N=LANG==='da'?null:ALL[LANG]; // items.js og scanner.js bruger dansk som standard
  document.title=T('title');
  document.querySelectorAll('[data-i]').forEach(el=>el.textContent=T(el.dataset.i));document.querySelectorAll('[data-ia]').forEach(el=>el.setAttribute('aria-label',T(el.dataset.ia).replace(/^\S+\s/,'')));
  $('em').placeholder=T('email');$('em').setAttribute('aria-label',T('email'));$('pw').placeholder=T('pw');$('pw').setAttribute('aria-label',T('pw'));
  $('lang').value=LANG;$('lang').setAttribute('aria-label',T('lang'));$('reload').setAttribute('aria-label',T('reload'));$('day').setAttribute('aria-label',T('day'));
  document.querySelectorAll('.langs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===LANG)));
  if(me){drawWork();draw();drawNext();netBar()}}
setLang(LANG);
if(!cfg.supabaseUrl||!cfg.supabaseAnonKey||!window.supabase){$('noCfg').hidden=false;return}
const db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
// v12.54: renseri-link.js (renseriets egne mærker) bruger disse
window.JDDRV={db,T:(k,v)=>T(k,v),esc:x=>esc(x),orders:()=>orders,cats:()=>CATS(),reload:()=>load(),toast:(m,b)=>toast(m,b),busy:()=>!!flow||!$('sheet').hidden||!!document.getElementById('rdOv')||!!document.getElementById('rfOv'),hasStop:p=>!!(plan&&plan.stops&&plan.stops.some(x=>x.type===p))};
const today=()=>iso(new Date());
$('day').value=today();
function toast(m,bad){const t=document.createElement('div');t.className='toast'+(bad?' err':'');t.setAttribute('role','status');t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3200)}

/* ---------- uden net: kø på telefonen ---------- */
const QK=()=>'jd_q_'+(me?me.user_id:'x');
const qGet=()=>{try{return JSON.parse(localStorage.getItem(QK())||'[]')}catch(e){return []}};
const qSet=q=>{let ok=true;try{localStorage.setItem(QK(),JSON.stringify(q))}catch(e){ok=false;toast(T('q_full'),true)}netBar();return ok}; // v13.18: fuld hukommelse → ikke tavst tab
const isNet=e=>!navigator.onLine||/fetch|network|load failed|timeout|offline/i.test(String(e&&e.message||e||''));
async function rpc(fn,args,{queue=false}={}){let r;try{r=await db.rpc(fn,args)}catch(e){r={error:{message:String(e)}}}
  if(r.error&&queue&&isNet(r.error)){const q=qGet();q.push({fn,args,at:new Date().toISOString()});if(qSet(q))return {queued:true}}return r}
let flushing=false;
async function flush(){if(flushing||!me||!navigator.onLine)return;const q=qGet();if(!q.length)return;flushing=true;let sent=0;
  while(q.length){const x=q[0];let r;
    try{if(x.photo){const blob=await (await fetch(x.photo)).blob();const up=await db.storage.from('garment-intake').upload(x.path,blob,{contentType:'image/jpeg',upsert:false});if(up.error&&!/exists|duplicate/i.test(up.error.message||''))throw up.error;delete x.photo}
      r=await db.rpc(x.fn,x.args)}catch(e){r={error:{message:String(e&&e.message||e)}}}
    if(r.error&&isNet(r.error))break;
    if(r.error){toast(T('e_generic'),true);try{const f=JSON.parse(localStorage.getItem(QK()+'_fail')||'[]');f.push(Object.assign({},x,{err:String(r.error.message||''),failed_at:new Date().toISOString()}));localStorage.setItem(QK()+'_fail',JSON.stringify(f.slice(-50)))}catch(_){}}
    q.shift();qSet(q);sent++}
  flushing=false;if(sent){toast(T('net_sent'));load()}}
/* v13.15: fotokø på telefonen (IndexedDB) – intet net → fotoet gemmes og sendes selv, når der er net igen */
let phN=0,phItems=[];const PQ={db:null,open(){return this.db||(this.db=new Promise((res,rej)=>{const r=indexedDB.open('jd_photoq',1);r.onupgradeneeded=()=>r.result.createObjectStore('q',{keyPath:'k'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
  async tx(m,f){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction('q',m),st=t.objectStore('q');const r=f(st);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)})},
  add(x){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}x.k=x.k||Date.now()+'-'+Math.random().toString(16).slice(2);x.u=me&&me.user_id;return this.tx('readwrite',st=>st.put(x)).then(phCount)},
  all(){return this.tx('readonly',st=>st.getAll()).then(a=>(a||[]).filter(x=>!x.u||!me||x.u===me.user_id))},
  del(k){return this.tx('readwrite',st=>st.delete(k))}};
async function phCount(){try{phItems=await PQ.all();phN=phItems.filter(x=>!x.dead).length}catch(_){phItems=[];phN=0}netBar()}
let phBusy=false;
async function phFlush(){if(phBusy||!me||!navigator.onLine||!window.indexedDB)return;phBusy=true;let sent=0;
  try{for(const x of await PQ.all()){if(x.dead)continue;try{
      const up=await db.storage.from(x.bucket||'garment-intake').upload(x.path,x.blob,{contentType:'image/jpeg',upsert:false});
      if(up.error&&!/exists|duplicate/i.test(up.error.message||''))throw up.error;
      if(x.kind==='garment'){const {error}=await db.rpc('register_garment',{p_order_id:x.order,p_uuid:x.uuid,p_category:x.cat,p_color:'',p_brand:'',p_condition:'',p_photos:[x.path]});if(error&&!/duplicate|exists/i.test(error.message||''))throw error;
        if(x.tag)try{await db.rpc('set_garment_tag',{p_uuid:x.uuid,p_tag:x.tag})}catch(_){}
        if(db.functions)db.functions.invoke('describe-garment',{body:{uuid:x.uuid}}).catch(()=>{})}
      else if(x.kind==='all'){const {error}=await db.rpc('driver_pickup_photo',{p_order:x.order,p_path:x.path});if(error)throw error}
      await PQ.del(x.k);sent++}
    catch(err){if(isNet(err))break;x.fail=(x.fail||0)+1;x.err=String(err.message||'');if(x.fail>=5)x.dead=1;await PQ.tx('readwrite',st=>st.put(x));toast(T('save_err')+' '+(err.message||''),true)}}}
  finally{phBusy=false;await phCount()}if(sent){toast(T('net_sent'));load()}}
function netBar(){const n=qGet().length+phN,b=$('net');b.hidden=!n;if(n)b.textContent=T('net',{n})}
window.addEventListener('online',()=>{flush();phFlush()});setInterval(()=>{flush();phFlush()},20000);

/* ---------- position (kun i arbejdstiden) ---------- */
function pos(){return new Promise(res=>{if(!navigator.geolocation)return res(null);
  navigator.geolocation.getCurrentPosition(p=>res({lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy||0)}),()=>res(null),{enableHighAccuracy:true,timeout:8000,maximumAge:60000})})}
async function ping(kind='ping',order=null){const p=await pos();if(!p)return;
  await rpc('driver_ping',{p_lat:p.lat,p_lng:p.lng,p_acc:p.acc,p_kind:kind,p_order:order,p_at:new Date().toISOString()},{queue:true})}
setInterval(()=>{if(wst&&wst.open&&!wst.paused&&document.visibilityState==='visible')ping()},120000);
// v12.52: planen kan ændre sig i løbet af dagen (samme-dags-kunder, renseriet) – hent den hvert minut, når appen er åben og intet kort er i gang
setInterval(()=>{if(me&&!flow&&navigator.onLine&&document.visibilityState==='visible'&&!document.querySelector('.sheet:not([hidden])'))load()},60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&me){flush();phFlush();if(wst&&wst.open&&!wst.paused)ping()}});
function gpsInfo(){return new Promise(res=>{const k='jd_gps_ok_'+me.user_id;try{if(localStorage.getItem(k))return res()}catch(e){return res()}
  sheet(`<h2>📍 ${esc(T('gps_h'))}</h2><p>${esc(T('gps_text'))}</p><button class="big" type="button" id="gpsOk">${esc(T('gps_ok'))}</button>`);
  $('gpsOk').onclick=()=>{try{localStorage.setItem(k,'1')}catch(e){}closeSheet();res()}})}

/* ---------- login ---------- */
async function start(){
  const {data:{session}}=await db.auth.getSession();
  if(!session){$('login').hidden=false;$('app').hidden=true;return}
  if(!(await JDMFA.gate(db,$('mfaGate')))){$('login').hidden=false;return}
  const {data:st}=await db.from('staff').select('user_id,name,role,active').eq('user_id',session.user.id);
  me=(st||[]).find(s=>s.active);
  if(me&&me.role==='revisor'){location.replace('regnskab.html');return}
  if(!me){$('lmsg').textContent=T('not_driver');await db.auth.signOut();$('login').hidden=false;return}
  try{localStorage.setItem('jd_me','1')}catch(e){} /* personalets telefon tælles ikke i besøgsstatistik */
  $('login').hidden=true;$('app').hidden=false;hist(false);$('who').textContent=me.name;netBar();
  await Promise.all([load(),work()]);flush();phCount().then(phFlush);if(window.JDRHub)JDRHub.watch();
}
let loadSeq=0;
async function load(){const seq=++loadSeq; // svar fra en ældre indlæsning må ikke overskrive en nyere
  // RLS: en chauffør får kun ordrer, hvor driver_id = sit eget id
  let q=db.from('orders').select('id,tracking_code,name,phone,address,postcode,pickup_date,pickup_slot,delivery_date,delivery_slot,status,note,customer_place,customer_place_photo,pickup_photo,prive_id,prive_bill_at,prive_members(bag_no),expert,donate,want_bag,fragrance_free,items,total,coupon_code,paid,payment_status,public_token,wash_kg,curtain_kg,rugs,split_of,free_stain,weighed_at,final_amount,amount_confirmed,driver_id,picked_up_at,delivered_at,picked_up_by,delivered_by,lang,on_way_at,lat,lng').neq('status','annulleret').limit(1000);
  if(me.role!=='driver')q=q.or('driver_id.eq.'+me.user_id+',driver_id.is.null'); // v12.99: admin som chauffør ser også ordrer uden chauffør
  const [o,l,sv]=await Promise.all([q,db.from('locations').select('postcode,town,zone'),db.from('services').select('id,code,name,price,category,sort').eq('active',true).order('sort')]);
  if(seq!==loadSeq)return;
  services=sv.data||[];
  if(o.error){toast(T('e_generic'),true);return}
  orders=o.data||[];locs=l.data||[];
  /* Codex 1 (21.12): betalingsstatus pr. ordre fra serveren (forudbetalt / ved døren / restbeløb) */
  try{const ids=orders.filter(x=>['ny','bekræftet','hentet','klar'].includes(x.status)).map(x=>x.id).slice(0,300);PAYS={};if(ids.length){const ps=await db.rpc('driver_pay_state',{p_ids:ids});(ps.data||[]).forEach(r=>{PAYS[r.order_id]=r})}}catch(_){}
  // v12.51: dagens fælles plan (rækkefølge A→B→C + skrædderi-stop + renseriet)
  try{const pr=await db.rpc('driver_plan',{p_day:today()});plan=pr&&pr.data&&pr.data.ok?pr.data:null;autoSms=!!(pr&&pr.data&&pr.data.sms)}catch(_){plan=null;autoSms=false}
  // manglende kort-koordinater for egne stop slås op i baggrunden (gemmes på ordren til næste gang)
  if(window.JDRoute){const d=today(),need=orders.filter(x=>!JDRoute.has(x)&&['ny','bekræftet','klar'].includes(x.status)&&(x.pickup_date>=d||x.delivery_date>=d));if(need.length&&navigator.onLine)JDRoute.fill(db,cfg,need,10).then(n=>{if(n)drawNext()})}
  // ⚡ ekspres + hotel (express_requests) – samme liste, plan og kørebog som de andre
  try{const xr=await db.rpc('driver_express');if(seq!==loadSeq)return;if(!xr.error)xps=xr.data||[]}catch(_){}
  // ✂️ skrædderordrer (sk_orders, online) – også dem, der ikke står i en sendt plan
  try{const kr=await db.rpc('driver_sk');if(seq!==loadSeq)return;if(!kr.error)sks=kr.data||[]}catch(_){}
  // handlinger, der venter i køen, vises allerede som udført
  for(const x of qGet()){if(x.fn==='driver_express_set'){xpLocal(x.args.p_id,x.args.p_action,x.args.p_at);continue}if(x.fn==='driver_sk_done'){skLocal(x.args.p_id,x.args.p_action,x.at);continue}const ord=orders.find(y=>y.id===(x.args&&(x.args.p_id)));if(!ord)continue;
    if(x.fn==='driver_update')ord.status=x.args.p_action==='picked_up'?'hentet':'leveret';if(x.fn==='driver_on_way')ord.on_way_at=x.at}
  const ids=orders.filter(x=>['ny','bekræftet','hentet','klar'].includes(x.status)).map(x=>x.id);
  garments=[];
  if(ids.length){const g=await db.from('garments').select('id,order_id,garment_uuid,garment_code,tag_no,category,color,intake_condition,ai_description,ai_code,ai_also,ai_sure,ai_at,status').in('order_id',ids);
    const gp=g.data&&g.data.length?await db.from('garment_photos').select('garment_id').in('garment_id',g.data.map(x=>x.id)):{data:[]};
    if(seq!==loadSeq)return;
    garments=(g.data||[]).map(x=>({...x,photos:(gp.data||[]).filter(p=>p.garment_id===x.id).length}))}
  pendG=pendG.filter(t=>!garments.some(g=>g.garment_uuid===t.garment_uuid));garments.push(...pendG);for(const x of phItems)if(x.kind==='garment'&&!garments.some(g=>g.garment_uuid===x.uuid))garments.push({id:-1,order_id:x.order,garment_uuid:x.uuid,garment_code:labCode(x.order,x.uuid),tag_no:x.tag,category:x.cat,status:'collected',photos:1});
  // 🔍 ting fra lommerne (hentet hos kunden – afleveres med det rene tøj, når kunden ikke var hjemme)
  pockets={};if(ids.length){try{const pk=await db.from('pocket_finds').select('order_id,photos,handed,returned_at').in('order_id',ids);if(seq!==loadSeq)return;(pk.data||[]).forEach(x=>pockets[x.order_id]=x)}catch(e){}}
  // 🚗 dagens km-tæller (morgen/aften)
  try{const [od,bi]=await Promise.all([db.from('odometer').select('kind,km,bil').eq('day',today()),BIL.length?{}:db.from('biler').select('id,navn').order('sort')]);if(seq!==loadSeq)return;if(bi.data)BIL=bi.data;if(!od.error){odo={};odoB={};(od.data||[]).forEach(x=>{odo[x.kind]=x.km;odoB[x.kind]=x.bil})}}catch(e){}
  draw();drawNext();drawWork();flowRender();prnBtn();
}
let xps=[],sks=[];
const skOf=id=>sks.find(x=>x.id===id);
function skLocal(id,a,at){const x=skOf(id);if(x){x.status=a;x[a==='hentet'?'picked_up_at':'delivered_at']=at}const p=plan&&plan.stops.find(y=>y.k==='sk'&&y.id===id&&y.type===(a==='hentet'?'pickup':'delivery'));if(p)p.done=true}
const skStop=(x,type)=>type==='pickup'?x.pickup_date===today()&&x.status==='bekraeftet':x.delivery_date===today()&&x.status==='klar';
/* kunden skriver tit hele adressen i ét felt – postnr. og by må ikke stå to gange */
const skAddr=x=>{const a=String(x.address||'');return x.postcode&&!a.includes(x.postcode)?`${a}, ${x.postcode} ${x.town||''}`.trim():a};
const skNav=x=>'https://www.google.com/maps/dir/?api=1&travelmode=driving&dir_action=navigate&destination='+(x.lat&&x.lng?x.lat+','+x.lng:encodeURIComponent(skAddr(x)));
const skInfo=x=>`${(x.items||[]).length?`<ul style="margin:6px 0;padding-inline-start:20px">${xpItems(x)}</ul>`:''}${x.note?`<p class="note" style="color:inherit;background:rgba(127,127,127,.14)">${esc(x.note)}</p>`:''}${x.paid==null?'':`<p><b>${esc(x.paid?T('sk_paid'):T('sk_unpaid')+(x.total>0?' · '+x.total+' kr.':''))}</b></p>`}`;
const xpOf=id=>xps.find(x=>x.id===id),xpTo=x=>(x.day===today()||x.dday===today())&&!x.missed,xpGive=()=>xps.filter(x=>!x.missed&&x.day===today()&&x.picked_up_at).length,xpGet=()=>xps.filter(x=>!x.missed&&x.dday===today()&&x.picked_up_at&&!x.delivered_at).length;
function xpLocal(id,a,at){const x=xpOf(id);if(!x)return;if(a==='on_way')x.on_way_at=at;if(a==='picked_up')x.picked_up_at=at;if(a==='delivered')x.delivered_at=at;if(a==='missed')x.missed=true}
/* ekspres hentes på x.day og leveres næste åbne dag, x.dday (28. dec 2026) */
const xpStop=(x,type)=>!x.missed&&(type==='pickup'?x.day===today()&&!x.picked_up_at:x.dday===today()&&!!x.picked_up_at&&!x.delivered_at);
let odo={},odoB={},BIL=[],pendG=[],upChain=Promise.resolve();
let pockets={};
const CATS=()=>T('cat');
const docsOf=id=>garments.filter(g=>g.order_id===id&&g.photos>0);
const allOf=id=>garments.filter(g=>g.order_id===id);
const loc=o=>locs.find(l=>l.postcode===o.postcode)||{zone:'Øvrige',town:''};
const addr=o=>`${o.address}, ${o.postcode||''} ${loc(o).town}`.trim();
const mapUrl=o=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(addr(o));
const first=n=>String(n||'').trim().split(/\s+/)[0];

/* ---------- næste stop ---------- */
let plan=null,autoSms=false; // autoSms bruges ikke mere: «På vej» sendes altid fra chaufførens egen telefon
const wayKey=k=>'jd_way_'+today()+'_'+k;
const wayDone=k=>{try{return localStorage.getItem(wayKey(k))==='1'}catch(_){return false}};
function todays(){const d=today();
  if(plan&&Array.isArray(plan.stops)&&plan.stops.length){ // v12.51: følg planen fra kontoret
    const out=[];for(const x of plan.stops){
      if(x.k==='jd'){const o=orders.find(y=>y.id===x.id);if(!o)continue;const pick=x.type==='pickup';
        if(pick?(o.pickup_date===d&&['ny','bekræftet'].includes(o.status)):(o.delivery_date===d&&o.status==='klar'))out.push({o,pick,lat:o.lat,lng:o.lng,postcode:o.postcode,plan:x})}
      else if(x.k==='sk'){const q=skOf(x.id);if(!x.done&&(!q||skStop(q,x.type)))out.push({sk:{...x,...(q||{}),type:x.type,window:x.window},plan:x})}
      else if(x.k==='xp'){const q=xpOf(x.id);if(q&&xpStop(q,x.type))out.push({xp:q,xt:x.type,plan:x})}
      else if(!wayDone(x.key)&&(x.type!=='skov'||xps.some(q=>xpTo(q)&&!q.delivered_at)))out.push({way:x,plan:x})}
    // ordrer der ikke står i planen (fx tilføjet i dag) kommer bagefter
    orders.filter(o=>((o.pickup_date===d&&['ny','bekræftet'].includes(o.status))||(o.delivery_date===d&&o.status==='klar'))&&!plan.stops.some(x=>x.k==='jd'&&x.id===o.id))
      .forEach(o=>out.push({o,pick:o.status!=='klar',lat:o.lat,lng:o.lng,postcode:o.postcode}));
    return xpExtra(out,plan.stops)}
  const L=orders.filter(o=>(o.pickup_date===d&&['ny','bekræftet'].includes(o.status))||(o.delivery_date===d&&o.status==='klar'))
    .map(o=>({o,pick:o.status!=='klar',lat:o.lat,lng:o.lng,postcode:o.postcode}));
  // rækkefølge: tidsrum, derefter altid nærmeste næste stop (samme som admin → Ruter)
  return xpExtra(window.JDRoute?JDRoute.order(L,x=>x.pick?x.o.pickup_slot:x.o.delivery_slot):L,[])}
/* ekspres, der ikke står i planen: afhentning først, levering sidst */
function xpExtra(out,stops){const inP=(x,t)=>stops.some(y=>y.k==='xp'&&y.id===x.id&&y.type===t),sk=['pickup','delivery'].flatMap(t=>sks.filter(x=>skStop(x,t)&&!stops.some(y=>y.k==='sk'&&y.id===x.id&&y.type===t)).map(x=>({sk:{...x,type:t,window:t==='pickup'?x.pickup_slot:x.delivery_slot}}))),a=xps.filter(x=>xpStop(x,'pickup')&&!inP(x,'pickup')).map(x=>({xp:x,xt:'pickup'})),b=xps.filter(x=>xpStop(x,'delivery')&&!inP(x,'delivery')).map(x=>({xp:x,xt:'delivery'}));return [...a,...out,...sk,...b]}
/* «Vi er på vej» – sendes fra chaufførens egen telefon (gratis), og minutterne regnes ud fra afstanden (Farshid 24. dec 2026).
   GPS → køretid fra OSRM (reserve: luftlinje), rundet til 5 min., aldrig under 5. Uden GPS sendes beskeden uden minutter. */
const VEJ={da:['Hej {n}, vi er på vej til dig nu',' og er der om ca. {m} min.','Venlig hilsen JustDry'],en:['Hi {n}, we are on our way to you now',' and will be there in about {m} min.','Kind regards JustDry'],
  de:['Hallo {n}, wir sind jetzt unterwegs zu Ihnen',' und in ca. {m} Min. da.','Viele Grüße JustDry'],sv:['Hej {n}, vi är på väg till dig nu',' och är där om ca {m} min.','Vänliga hälsningar JustDry']};
const vejText=(o,m)=>{const t=VEJ[o.lang]||VEJ.da;return t[0].replace('{n}',first(o.name)).replace(/\s+,/,',')+(m?t[1].replace('{m}',m):'.')+'\n'+t[2]};
const ETA={},etaRound=m=>Math.min(90,Math.max(5,Math.round(m/5)*5));
async function etaMin(k,o,maxAge=90000){const c=ETA[k];if(c&&Date.now()-c.at<maxAge)return c.m;
  if(!(+o.lat&&+o.lng))return null;const p=await pos();if(!p)return null;let min=null;
  try{const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${p.lng.toFixed(5)},${p.lat.toFixed(5)};${(+o.lng).toFixed(5)},${(+o.lat).toFixed(5)}?overview=false`,{signal:AbortSignal.timeout(2500)});
    const j=await r.json();if(j.code==='Ok')min=j.routes[0].duration/60*1.15+2}catch(_){}
  if(min==null)min=dist(p,{lat:+o.lat,lng:+o.lng})*1.35/1000/45*60+2;
  const m=etaRound(min);ETA[k]={m,at:Date.now()};return m}
const smsUrl=(o,k)=>'sms:'+String(o.phone||'').replace(/\s/g,'')+'?&body='+encodeURIComponent(vejText(o,ETA[k]&&Date.now()-ETA[k].at<600000?ETA[k].m:null));
const smsLink=(o,k)=>`<a href="${esc(smsUrl(o,k))}" data-smsk="${esc(k)}">💬 SMS</a>`;
/* regn tiden ud på forhånd, så SMS'en åbner med det samme, når der trykkes */
function etaWarm(k,o){let ok=false;try{ok=!!localStorage.getItem('jd_gps_ok_'+me.user_id)}catch(_){}
  if(ok)etaMin(k,o).then(()=>document.querySelectorAll(`#next [data-smsk="${k}"]`).forEach(a=>{a.href=smsUrl(o,k)})).catch(()=>{})}
const smsOpen=u=>{(window.__smsOpen||(x=>{location.href=x}))(u)};
const onWayToday=o=>o.on_way_at&&iso(new Date(o.on_way_at))===today();
const navUrl=o=>'https://www.google.com/maps/dir/?api=1&travelmode=driving&dir_action=navigate&destination='+(o.lat&&o.lng?o.lat+','+o.lng:encodeURIComponent(addr(o)));
function drawNext(){const el=$('next'),n=todays()[0];
  if(!n&&isReady()&&odo.start!=null&&odo.end==null){arriveWatch(null);el.hidden=false; // alle stop klaret → afslut dagen
    el.innerHTML=`<span class="k">${esc(T('end_k'))}</span><h2>${esc(T('end_h'))}</h2><p>${esc(T('end_p'))}</p><button type="button" class="go2" data-n="end">${esc(T('end_btn'))}</button>`;return}
  if(!n){el.hidden=true;arriveWatch(null);return}el.hidden=false;
  if(!isReady()){arriveWatch(null); // tjeklisten (med km-foto) før første stop – også når det er ekspres eller renseriet
    el.innerHTML=`<span class="k">${esc(T('day_k'))}</span><h2>${esc(T('day_h'))}</h2><p>${esc(T('day_p',{n:todays().length}))}</p>
    <button type="button" class="go2" data-n="ready">${esc(T('day_btn'))}</button>`;return}
  if(n.xp){arriveWatch(null);xpNext(el,n);return}
  if(n.sk||n.way){arriveWatch(null);const x=n.sk||n.way,tot=plan?plan.stops.length:0,
    nav='https://www.google.com/maps/dir/?api=1&travelmode=driving&dir_action=navigate&destination='+(x.lat&&x.lng?x.lat+','+x.lng:encodeURIComponent(n.sk?skAddr(x):x.address||''));
    if(n.way){el.innerHTML=`<span class="k">${esc(T('plan_k',{l:x.letter||'',n:tot}))}</span><h2>${esc(T(x.type==='renseri'?'way_renseri':x.type==='skov'?'way_skov1':'way_stjerne'))}</h2><p>${esc(x.address||'')}</p>${x.type==='skov'?`<p><b>${esc(T('xp_n',{a:xpGive(),b:xpGet()}))}</b> · <bdi dir="ltr">${esc(hmPlan(x.eta))}</bdi></p>`:''}
      ${x.type==='renseri'||x.type==='skov'?`<button type="button" class="go2" style="background:#1E7A52;color:#fff;margin-bottom:8px" data-rhub="${x.type}" data-gps="1">${esc(T('rh_open'))}</button>`:''}<button type="button" class="go2" data-n="wayDone" data-k="${esc(x.key)}" data-ty="${esc(x.type)}">${esc(T('way_done'))}</button><div class="sm"><a href="${esc(nav)}" target="_blank" rel="noopener">${esc(T('n_nav'))}</a></div>`;return}
    const pk=x.type==='pickup';el.innerHTML=`<span class="k">${esc(T(pk?'sk_pick':'sk_del'))} · <bdi dir="ltr">${esc(x.window||'')}</bdi></span>
      <h2>${esc(x.name||'')}${x.code?' · '+esc(x.code):''}</h2><p>${esc(skAddr(x))}</p>${skInfo(x)}
      <button type="button" class="go2" data-n="skOnway" data-id="${Number(x.id)}">${esc(T('n_onway'))}</button>
      <button type="button" class="go2" style="margin-top:8px" data-n="skDone" data-id="${Number(x.id)}" data-a="${pk?'hentet':'leveret'}">${esc(T(pk?'sk_picked':'sk_delivered'))}</button>
      <div class="sm">${x.phone?`<a href="tel:${esc(x.phone)}">${esc(T('ring'))}</a>`:''}<a href="${esc(nav)}" target="_blank" rel="noopener">${esc(T('n_nav'))}</a></div>`;return}
  const o=n.o,ow=onWayToday(o);
  const st=stopOf(o),bag=st.some(x=>x.want_bag&&['ny','bekræftet'].includes(x.status));
  el.innerHTML=`<span class="k">${esc(T(n.pick?'n_pick':'n_del'))} · <bdi dir="ltr">${esc((n.pick?o.pickup_slot:o.delivery_slot)||'')}</bdi></span>
  <h2>${esc(o.name)}</h2><p>${esc(addr(o))}</p>${payBadge(o)}${st.length>1?`<p class="twobar">${esc(T('n_both'))}</p>`:''}${(o.customer_place||o.customer_place_photo)&&['ny','bekræftet','klar'].includes(o.status)?`<p class="note ff">📍 Ikke hjemme${o.customer_place?': '+esc(o.customer_place):''}${o.customer_place_photo&&o.status!=='klar'?` <button type="button" class="btn line sm" data-pp="${esc(o.customer_place_photo)}">📷 Se billede</button>`:''}</p>`:''}${o.note?`<p class="note" style="color:inherit;background:rgba(255,255,255,.08)">${esc(o.note)}</p>`:''}
  ${ow?`<button type="button" class="go2" data-n="go" data-id="${Number(o.id)}" data-pick="${n.pick?1:0}">${esc(T('n_here'))}</button><p class="ow">${esc(T('n_onway_at',{t:tm(o.on_way_at)}))}</p>`
       :`<button type="button" class="go2" data-n="onway" data-id="${Number(o.id)}">${esc(T('n_onway'))}</button>`}
  <div class="sm"><a href="tel:${esc(o.phone)}">${esc(T('ring'))}</a>${ow?smsLink(o,'jd'+o.id):''}<a href="${esc(navUrl(o))}" target="_blank" rel="noopener">${esc(T('n_nav'))}</a></div>`;
  etaWarm('jd'+o.id,o);arriveWatch(ow?o:null)}
$('next').addEventListener('click',async e=>{const b=e.target.closest('[data-n]');if(!b)return;
  if(b.dataset.n==='ready'){openDay();return}
  // v12.51: plan-stop (skrædderi + renseriet/Stjernegade)
  if(b.dataset.n==='wayDone'){ // v13.92: ingen lås – tøjet må gerne blive i bilen til næste dag (Farshid 24. dec)
    try{localStorage.setItem(wayKey(b.dataset.k),'1')}catch(_){} // v12.52: på renseriet = snavset tøj afleveret
    rpc('driver_way_done',{p_key:b.dataset.k,p_type:b.dataset.ty,p_at:new Date().toISOString()},{queue:true}); // kørebogen: besøget i rigtig rækkefølge
    drawNext();return}
  if(b.dataset.n==='skOnway'){b.disabled=true;const r=await db.functions.invoke('route-plan',{body:{action:'onway',k:'sk',id:+b.dataset.id,min:(await etaMin('sk'+b.dataset.id,skOf(+b.dataset.id)||{}).catch(()=>null))||15}});b.disabled=false;
    if(r&&r.data&&r.data.ok)toast('✓ SMS');else toast(T('e_generic'),true);return}
  if(b.dataset.n==='skDone'){b.disabled=true;const id=+b.dataset.id,a=b.dataset.a,r=await rpc('driver_sk_done',{p_id:id,p_action:a},{queue:true});b.disabled=false;
    if(r.error){toast(T('e_generic'),true);return}skLocal(id,a,new Date().toISOString());toast(T(a==='hentet'?'t_picked':'t_deliv'));draw();drawNext();return}
  if(b.dataset.n==='xpGo'||b.dataset.n==='xpDone'||b.dataset.n==='xpMiss'){if(b.tagName==='A')e.preventDefault();await xpAct(b);return}
  if(b.dataset.n==='end'){(flow&&flow.wpoll&&clearInterval(flow.wpoll)),flow={mode:'end'};flowShow();return}
  const id=+b.dataset.id,o=orders.find(x=>x.id===id);if(!o)return;
  if(b.dataset.n==='onway'){ // åbner SMS-appen med teksten klar (rigtigt antal minutter); her gemmer vi "på vej" + position og åbner bagefter ruten
    b.disabled=true;let g=false;try{g=!!localStorage.getItem('jd_gps_ok_'+me.user_id)}catch(_){}
    if(!g&&!(wst&&wst.open))await gpsInfo();
    await etaMin('jd'+id,o,120000).catch(()=>null);
    const at=new Date().toISOString(),job=pos().then(p=>rpc('driver_on_way',{p_id:id,p_lat:p&&p.lat,p_lng:p&&p.lng,p_acc:p&&p.acc,p_at:at},{queue:true}));
    pendingNav=navUrl(o);o.on_way_at=at;smsOpen(smsUrl(o,'jd'+id));drawNext();
    const r=await job;
    if(r.error){toast(T('e_generic'),true);o.on_way_at=null;pendingNav=null;drawNext();return}
    if(r.data&&r.data.started)toast(T('t_start'));work();return}
  // "Jeg er fremme": tjeklisten for hele stoppet (ét kort ad gangen)
  openFlow(o)});

/* ---------- ⚡ ekspres og hotel ---------- */
const hmPlan=m=>m==null?'':String(Math.floor(m/60)).padStart(2,'0')+'.'+String(Math.round(m%60)).padStart(2,'0');
const XK='jd_xpph';const xpPh=id=>{try{return (JSON.parse(localStorage.getItem(XK)||'{}')[id])||[]}catch(_){return []}};
const xpPhSet=(id,a)=>{try{const o=JSON.parse(localStorage.getItem(XK)||'{}');if(a)o[id]=a;else delete o[id];localStorage.setItem(XK,JSON.stringify(o))}catch(_){}};
const xpTel=x=>x.phone&&x.phone[0]==='+'?x.phone:'+45'+x.phone;
const xpNav=x=>'https://www.google.com/maps/dir/?api=1&travelmode=driving&dir_action=navigate&destination='+encodeURIComponent(x.hotel?x.hotel+', '+x.address:x.address||(x.lat+','+x.lng));
const xpItems=x=>(x.items||[]).map(i=>`<li>${Number(i.q)||1}× ${esc(i.n)}</li>`).join('');
const xpWho=x=>`<h2>${esc(x.hotel||x.name)}</h2><p>${x.hotel?`<b>${esc(T('xp_room',{r:x.room||'–'}))}</b> · ${esc(x.name)}<br>`:''}${x.hotel&&x.address===x.hotel?'':esc(x.address||'')}</p>${x.prive?priveBadge(x.bag):''}`;
function xpNext(el,n){const x=n.xp,pk=n.xt==='pickup',ph=xpPh(x.id);
  el.innerHTML=`<span class="k">⚡ ${esc(T(pk?'xp_pick':'xp_del'))}${n.plan&&n.plan.eta!=null?` · <bdi dir="ltr">${esc(hmPlan(n.plan.eta))}</bdi>`:''}</span>${xpWho(x)}
  <ul style="margin:6px 0 10px;padding-inline-start:20px">${xpItems(x)}</ul>
  ${x.on_way_at&&(!pk||!x.picked_up_at)?'':`<button type="button" class="go2" data-n="xpGo" data-id="${Number(x.id)}">${esc(T(x.hotel?'xp_go':'n_onway'))}</button>`}
  ${pk?`<label class="go2" style="margin-top:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative">${esc(T(ph.length?'xp_cam2':'xp_cam',{n:ph.length}))}<input type="file" class="xpcam" data-id="${Number(x.id)}" accept="image/*" capture="environment" style="position:absolute;width:1px;height:1px;opacity:0"></label>`:''}
  <button type="button" class="go2" style="margin-top:8px;background:#1E7A52;color:#fff${pk&&!ph.length?';opacity:.45':''}" data-n="xpDone" data-id="${Number(x.id)}" data-a="${pk?'picked_up':'delivered'}" ${pk&&!ph.length?'disabled':''}>${esc(T(pk?'sk_picked':'sk_delivered'))}</button>
  <div class="sm"><a href="tel:${esc(xpTel(x))}">${esc(T('ring'))}</a>${x.on_way_at&&!x.hotel?smsLink({...x,phone:xpTel(x)},'xp'+x.id):''}<a href="${esc(xpNav(x))}" target="_blank" rel="noopener">${esc(T('n_nav'))}</a>${pk?`<a href="#" data-n="xpMiss" data-id="${Number(x.id)}">${esc(T('xp_miss'))}</a>`:''}</div>`;if(!x.hotel)etaWarm('xp'+x.id,{...x,phone:xpTel(x)})}
async function xpAct(b){const id=+b.dataset.id,x=xpOf(id);if(!x)return;const at=new Date().toISOString();
  if(b.dataset.n==='xpGo'){b.disabled=true;const vo={...x,phone:xpTel(x)};if(!x.hotel)await etaMin('xp'+id,vo,120000).catch(()=>null);
    x.on_way_at=at;if(x.hotel)window.open(xpNav(x),'_blank');else{pendingNav=xpNav(x);smsOpen(smsUrl(vo,'xp'+id))}rpc('driver_express_set',{p_id:id,p_action:'on_way',p_photos:[],p_at:at},{queue:true}).then(()=>work());
    drawNext();return}
  if(b.dataset.n==='xpMiss'){if(!confirm(T('xp_miss_q')))return;const r=await rpc('driver_express_set',{p_id:id,p_action:'missed',p_photos:[],p_at:at},{queue:true});if(r.error){toast(T('e_generic'),true);return}xpLocal(id,'missed',at);draw();drawNext();return}
  const a=b.dataset.a;b.disabled=true;const r=await rpc('driver_express_set',{p_id:id,p_action:a,p_photos:a==='picked_up'?xpPh(id):[],p_at:at},{queue:true});
  if(r.error){b.disabled=false;toast(T('e_generic'),true);return}
  xpLocal(id,a,at);if(a==='picked_up'){x.on_way_at=null;xpPhSet(id,null)}toast(T(a==='picked_up'?'t_picked':'t_deliv'));if(navigator.vibrate)navigator.vibrate(40);draw();drawNext();drawWork()}
$('next').addEventListener('change',async e=>{const c=e.target.closest('.xpcam');if(!c)return;const f=c.files[0],id=+c.dataset.id;c.value='';if(!f)return;toast(T('uploading'));
  try{const g=await toJpg(await toCanvas(f,1600),.82),path=id+'/hent-'+crypto.randomUUID()+'.jpg',up=await db.storage.from('express').upload(path,g,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error;
    xpPhSet(id,[...xpPh(id),path]);toast('✓');drawNext()}catch(err){toast(isNet(err)?T('q_nonet'):T('save_err')+' '+(err.message||''),true)}});
/* listen: ekspres øverst */
function xpList(d,isP){const L=xps.filter(x=>(isP?x.day:x.dday)===d&&!x.missed);if(!L.length)return '';
  return `<p class="zone">⚡ ${esc(T('xp_h'))}</p>`+L.map(x=>{const at=isP?x.picked_up_at:x.delivered_at;return `<article class="stop ${at?'done':''}"><span class="t">⚡ ${esc(T(isP?'xp_am':'xp_pm'))}</span> · <bdi dir="ltr">#E${Number(x.id)}</bdi>${xpWho(x)}<ul style="margin:6px 0;padding-inline-start:20px">${xpItems(x)}</ul>
    <div class="acts"><a href="tel:${esc(xpTel(x))}">${esc(T('ring'))}</a><a href="${esc(xpNav(x))}" target="_blank" rel="noopener">${esc(T('map'))}</a>${at?`<p style="grid-column:1/-1;text-align:center;color:var(--soft)">✓ ${esc(T(isP?'picked':'delivered'))} ${esc(tm(at))}</p>`:''}</div></article>`}).join('')}

/* listen: skrædderordrer */
function skList(d,isP){const L=sks.filter(x=>isP?x.pickup_date===d:x.delivery_date===d&&['klar','leveret','udleveret'].includes(x.status));if(!L.length)return '';
  return `<p class="zone">✂️ ${esc(T('sk_h'))}</p>`+L.map(x=>{const dn=isP?x.status!=='bekraeftet':x.status!=='klar',at=isP?x.picked_up_at:x.delivered_at;return `<article class="stop ${dn?'done':''}"><span class="t">✂️ <bdi dir="ltr">${esc((isP?x.pickup_slot:x.delivery_slot)||'')}</bdi></span> · <bdi dir="ltr">${esc(x.code)}</bdi><h2>${esc(x.name)}</h2><p>${esc(skAddr(x))}</p>${skInfo(x)}
    <div class="acts"><a href="tel:${esc(x.phone)}">${esc(T('ring'))}</a><a href="${esc(skNav(x))}" target="_blank" rel="noopener">${esc(T('map'))}</a>${dn?`<p style="grid-column:1/-1;text-align:center;color:var(--soft)">✓ ${esc(T(isP?'picked':'delivered'))} ${at?esc(tm(at)):''}</p>`:''}</div></article>`}).join('')}

/* ---------- mærker (QR) og printer ---------- */
/* Koden på mærket = garment_code i databasen: 'JD-' + ordrenr. (5 cifre) + '-' + de første 6 tegn af stykkets uuid.
   Derfor kan mærkerne printes FØR fotoet: uuid'erne laves her og bruges, når stykket registreres. Ingen navne på mærket. */
const FK='jd_flow';
function fsGet(){let s=null;try{s=JSON.parse(localStorage.getItem(FK)||'null')}catch(e){}
  if(!s||s.d!==today())s={d:today(),sw:{},cnt:{},lab:{},printed:{},noprint:false,allp:{}};return s}
function fsSave(s){try{localStorage.setItem(FK,JSON.stringify(s))}catch(e){}}
const labCode=(id,u)=>'JD-'+String(id).padStart(5,'0')+'-'+String(u).slice(0,6).toUpperCase();
function labs(id,n){const s=fsGet(),L=s.lab[id]=s.lab[id]||[],used=new Set([...L.map(u=>labCode(id,u)),...allOf(id).map(g=>g.garment_code)]);
  while(L.length<n){const u=crypto.randomUUID(),c=labCode(id,u);if(used.has(c))continue;used.add(c);L.push(u)}fsSave(s);return L.slice()}
function nextUuid(id){const have=new Set(allOf(id).map(g=>g.garment_code)),L=labs(id,0);
  const u=L.find(x=>!have.has(labCode(id,x)));return u||labs(id,L.length+1)[L.length]}
async function printLabels(list){if(!window.JDPrint||!JDPrint.connected()||!list.length)return false;
  try{await JDPrint.print(list);const s=fsGet();list.forEach(l=>s.printed[l.code]=1);fsSave(s);return true}
  catch(e){toast(T('prn_fail'),true);return false}}
/* posemærke til hver afhentning i stoppet (kun ordrekoden) */
function printBags(st){const L=st.filter(x=>['ny','bekræftet'].includes(x.status)).map(x=>({code:x.tracking_code||('JD-'+String(x.id).padStart(5,'0')),sub:T('lab_bag')}));
  const s=fsGet();printLabels(L.filter(l=>!s.printed[l.code]))}
/* et stykke registreret uden forud-printet mærke (fx fra listen) → print det med det samme */
function autoLabel(id,uuid){const c=labCode(id,uuid),s=fsGet();if(s.printed[c])return;printLabels([{code:c,sub:''}])}
function prnBtn(){const b=$('prn');if(!b||!window.JDPrint)return;const on=JDPrint.connected();b.textContent=on?'🖨 ✓':'🖨';b.setAttribute('aria-pressed',String(on));b.hidden=true} // v12.99: ingen printer – grønne mærker
if(window.JDPrint)JDPrint.onChange(()=>{prnBtn();if(flow)flowRender()});
$('prn').addEventListener('click',async()=>{try{await JDPrint.connect();toast(T('c_prn_ok'))}catch(e){toast(T('s_lab_err'),true)}prnBtn()});

/* ---------- stop, ankomst og ruten ---------- */
const sKey=o=>String(o.address||'').toLowerCase().replace(/[^a-z0-9æøå]/g,'')+'|'+o.postcode;
function stopOf(o){const L=todays().map(x=>x.o).filter(Boolean).filter(x=>sKey(x)===sKey(o)||(x.phone&&x.phone===o.phone));return L.some(x=>x.id===o.id)?L:[o,...L]}
let pendingNav=null,watchId=null,watchFor=null;const autoShown=new Set();
function dist(a,b){const R=6371e3,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lng-a.lng);
  const h=Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
/* fremme? → hele skærmen bliver til tjeklisten (GPS: ca. 120 m fra adressen) */
function arriveWatch(o){const id=o&&o.lat&&o.lng?o.id:null;if(id===watchFor)return;
  if(watchId!=null&&navigator.geolocation)navigator.geolocation.clearWatch(watchId);watchId=null;watchFor=id;
  if(!id||!navigator.geolocation)return;
  watchId=navigator.geolocation.watchPosition(p=>{const x=orders.find(y=>y.id===watchFor);if(!x||flow||autoShown.has(x.id)||document.visibilityState!=='visible')return;
    if(dist({lat:p.coords.latitude,lng:p.coords.longitude},{lat:+x.lat,lng:+x.lng})<120){autoShown.add(x.id);if(navigator.vibrate)navigator.vibrate([80,60,80]);openFlow(x)}},
    ()=>{},{enableHighAccuracy:true,maximumAge:15000,timeout:20000})}
/* tilbage fra SMS-appen → Google Maps starter selv rutevejledningen */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||!pendingNav)return;const u=pendingNav;pendingNav=null;try{window.open(u,'_blank')}catch(e){}});

/* ---------- tjeklister: ét kort ad gangen, stryg for at bekræfte ---------- */
const isReady=()=>{try{return localStorage.getItem('jd_ready')===today()}catch(e){return true}};
let flow=null,flowPushed=false;
function needOf(o){const s=fsGet();return Math.max(1,s.cnt[o.id]!=null?+s.cnt[o.id]:expected(o).length)}
const picked=o=>!['ny','bekræftet'].includes(o.status);
function daySteps(){const s=fsGet(),L=todays().map(x=>x.o).filter(Boolean),pick=L.filter(o=>['ny','bekræftet'].includes(o.status));
  const labN=pick.reduce((a,o)=>a+Math.max(1,expected(o).length)+1,0),bags=pick.filter(o=>o.want_bag).length;
  const dels=L.filter(o=>o.status==='klar').length,xd=xps.filter(x=>xpStop(x,'pickup')||xpStop(x,'delivery')),kp=sks.filter(x=>skStop(x,'pickup')),kd=sks.filter(x=>skStop(x,'delivery'));
  const S=[{k:'day:odo',t:'odo',kind:'start',done:odo.start!=null},{k:'day:sum',t:'sum',p:pick.length+xd.filter(x=>!x.picked_up_at).length+kp.length,d:dels+xd.filter(x=>x.picked_up_at).length+kd.length,towns:[...new Set([...L.map(townOf),...[...kp,...kd].map(x=>x.town||''),...xd.map(x=>x.hotel||(String(x.address||'').match(/\d{4}\s+(.+)$/)||[])[1]||'')].filter(Boolean))]},
    {k:'day:charge',t:'charge'},{k:'day:phone',t:'phone'},{k:'day:tags',t:'tags',n:pick.reduce((a,o)=>a+Math.max(1,expected(o).length),0)}];
  if(pick.length)S.push({k:'day:bags',t:'bags',n:pick.length+2});
  return S.map(x=>({...x,done:x.done!=null?x.done:!!s.sw[x.k]}))}
function endSteps(){const s=fsGet(),skip=!!plan||!orders.some(o=>o.status==='hentet'); // v13.92: med plan er renseriet et rigtigt stop; tøj, der ikke er afleveret, venter i bilen
  return [...(skip?[]:[{k:'end:drop',t:'drop',done:!!s.sw['end:drop']}]),{k:'end:odo',t:'odo',kind:'end',done:odo.end!=null}]}
const townOf=o=>{const l=locs.find(x=>x.postcode===o.postcode);return l?l.town:o.postcode};
function stopSteps(ids){const s=fsGet(),os=ids.map(i=>orders.find(o=>o.id===i)).filter(Boolean),S=[],seen=new Set();
  const dels=os.filter(o=>flow.kind[o.id]==='del'),picks=os.filter(o=>flow.kind[o.id]==='pick');
  const note=o=>{const t=String(o.note||'').trim();if(t&&!seen.has(t)){seen.add(t);S.push({k:o.id+':note',t:'note',o})}};
  os.forEach(note);
  dels.forEach(o=>{if(allOf(o.id).length)S.push({k:o.id+':scan',t:'scan',o,done:allOf(o.id).every(g=>g.status==='delivered')});
    const pk=pockets[o.id];if(pk&&!pk.returned_at)S.push({k:o.id+':pret',t:'pret',o,done:false});
    S.push({k:o.id+':hand',t:'hand',o,done:o.status==='leveret'})});
  picks.forEach(o=>{if(dels.length)S.push({k:o.id+':dirty',t:'dirty',o});
    const rugS=hasRug(o)?{k:o.id+':rug',t:'rug',o,done:picked(o)||(o.rugs&&o.prive_id)||(o.rugs&&o.amount_confirmed&&(fullyPaid(o)||!!s.sw[o.id+':rug']))}:null;if(rugS&&o.prive_id)S.push(rugS); /* Privé: mål først, så passer antallet af sig selv */
    S.push({k:o.id+':count',t:'count',o});if(hasWF(o)&&!o.prive_id)S.push({k:o.id+':weigh',t:'weigh',o,done:picked(o)||(o.weighed_at&&(hasRug(o)||o.amount_confirmed&&(fullyPaid(o)||!!s.sw[o.id+':weigh'])))});if(rugS&&!o.prive_id)S.push(rugS);S.push({k:o.id+':all',t:'all',o,done:picked(o)||!!o.pickup_photo||!!(s.allp||{})[o.id]},{k:o.id+':photo',t:'photo',o,done:picked(o)||docsOf(o.id).length>=needOf(o)},{k:o.id+':pocket',t:'pocket',o,done:picked(o)||!!pockets[o.id]||!!s.sw[o.id+':pocket']},{k:o.id+':tjek',t:'tjek',o,done:picked(o)||tjekDone(o)},{k:o.id+':done',t:'done',o,done:picked(o)});
    // Privé: tøj og priser skrives i bilen (eller senere i Admin → Privé) → kunden får billeder og priser på SMS
    if(o.prive_id){if(hasWF(o))S.push({k:o.id+':weigh',t:'weigh',o,done:!!o.weighed_at||!!s.sw[o.id+':pris']});S.push({k:o.id+':pris',t:'pris',o,done:!!o.prive_bill_at||!!s.sw[o.id+':pris']})}});
  // datastyrede trin (foto, scan, aflevering, færdig) er klaret, når databasen siger det; de andre, når de er strøget
  const closed=o=>flow.kind[o.id]==='pick'?picked(o):o.status==='leveret';
  return S.map(x=>({...x,done:x.done!=null?x.done:(!!s.sw[x.k]||closed(x.o))}))}
function openDay(){(flow&&flow.wpoll&&clearInterval(flow.wpoll)),flow={mode:'day'};flowShow()}
function openFlow(o){const L=stopOf(o).filter(x=>['ny','bekræftet','klar'].includes(x.status));if(!L.length)return;
  (flow&&flow.wpoll&&clearInterval(flow.wpoll)),flow={mode:'stop',ids:L.map(x=>x.id),kind:Object.fromEntries(L.map(x=>[x.id,x.status==='klar'?'del':'pick']))};flowShow()}
function flowShow(){$('flow').hidden=false;document.documentElement.classList.add('fl-open');
  if(!flowPushed){try{history.pushState({jd:1,tab,flow:1},'',location.pathname);flowPushed=true}catch(e){}}flowRender();window.scrollTo(0,0)}
function flowHide(){if(flow&&flow.wpoll){clearInterval(flow.wpoll);flow.wpoll=null}/* Codex 8: tæl-timer stoppes straks */flow=null;$('flow').hidden=true;$('flCard').innerHTML='';document.documentElement.classList.remove('fl-open');
  if(flowPushed){flowPushed=false;pendingBack++;try{history.back()}catch(e){pendingBack--}}drawNext()}
$('flX').addEventListener('click',flowHide);
const swHtml=(k,label,off)=>`<div class="sw${off?' off':''}" data-sw="${esc(k)}"><span class="sw-t">${esc(label)}</span><button type="button" class="sw-k" aria-label="${esc(label)}"${off?' disabled':''}>➜</button></div>`;
function flowRender(){if(!flow)return;const C=$('flCard'),S=flow.mode==='day'?daySteps():flow.mode==='end'?endSteps():stopSteps(flow.ids),i=S.findIndex(x=>!x.done),cur=S[i];
  const doneN=i<0?S.length:i;$('flBar').style.width=Math.round(100*(i<0?S.length:i+1)/Math.max(1,S.length))+'%';$('flStep').textContent=i<0?'':T('f_step',{i:i+1,n:S.length});
  const who=flow.mode==='stop'?orders.find(o=>o.id===flow.ids[0]):null;$('flWho').textContent=who?who.name:T(flow.mode==='end'?'end_h':'day_h');
  if(!cur){ // alt er klaret
    if(flow.mode==='end'){autoStop();C.innerHTML=`<div class="fc ok"><h2>${esc(odoSkift()?T('end_done2'):T('end_done',{d:odo.end-odo.start}))}</h2><button type="button" class="big" id="flEnd">${esc(T('f_close'))}</button></div>`;$('flEnd').onclick=flowHide;return}
    if(flow.mode==='day'){try{localStorage.setItem('jd_ready',today())}catch(e){}
      C.innerHTML=`<div class="fc ok"><h2>${esc(T('day_done'))}</h2><button type="button" class="big" id="flEnd">${esc(T('f_go'))}</button></div>`}
    else C.innerHTML=`<div class="fc ok"><h2>${esc(T('f_all'))}</h2><button type="button" class="big" id="flEnd">${esc(T(todays().length?'f_next':'f_close'))}</button></div>`;
    $('flEnd').onclick=flowHide;return}
  if(C.dataset.k===cur.k&&cur.t==='scan'&&C.querySelector('.dscan')){ // behold scanneren åben – opdatér kun listen
    const all=allOf(cur.o.id);C.querySelector('.dlist').innerHTML=scanList(cur.o);C.querySelector('h2').textContent=T('s_scan_h',{d:all.filter(g=>g.status==='delivered').length,n:all.length});return}
  C.dataset.k=cur.k;C.innerHTML=`<div class="fc">${card(cur)}</div>`;wire(cur)}
const scanList=o=>allOf(o.id).map(g=>`<li class="${g.status==='delivered'?'ok':''}">${g.status==='delivered'?'✓':'○'} ${g.tag_no?`<b dir="ltr">🏷 ${esc(g.tag_no)}</b> · `:''}<b dir="ltr">${esc(g.garment_code)}</b> · ${esc(CATS()[g.category]||g.category)}</li>`).join('');
function card(x){const o=x.o,s=fsGet();
  switch(x.t){
  case 'odo':{const st=x.kind==='start';
    return `<h2>${esc(T(st?'c_odo_h':'c_odo_end_h'))}</h2><p>${esc(T(st?'c_odo_p':'c_odo_end_p'))}</p>${!st&&odo.start!=null?`<p class="soft">${esc(T('c_odo_start'))}: <b dir="ltr">${Number(odo.start).toLocaleString('da-DK')} km</b></p>`:''}
      <label class="cam big gold"><span>${esc(T('c_odo_cam'))}</span><input class="fodo" type="file" accept="image/*" capture="environment"></label>
      <p class="soft" id="fOdoSt" role="status" hidden></p>
      <div id="fOdoMan" hidden>${BIL.length?`<p class="soft" style="margin:12px 0 6px">${esc(T('c_odo_car'))}</p><div class="odobil" role="group" aria-label="${esc(T('c_odo_car'))}">${BIL.map(b=>`<button type="button" data-bil="${esc(b.id)}" aria-pressed="false">${esc(b.navn)}</button>`).join('')}</div>`:''}<label class="fr">${esc(T('c_odo_km'))}<input id="fOdoKm" type="number" inputmode="numeric" min="0" max="2000000" step="1" dir="ltr" autocomplete="off"></label>
      <button type="button" class="big" id="fOdoOk" style="margin-top:10px">${esc(T('c_odo_save'))}</button></div>`}
  case 'sum':return `<h2>${esc(T('c_sum_h'))}</h2><p>${esc(T('c_sum_p',{p:x.p,d:x.d}))}</p>${x.towns.length?`<p class="soft">${esc(x.towns.join(' · '))}</p>`:''}${swHtml(x.k,T('c_sum_sw'))}`;
  case 'phone':return `<h2>${esc(T('c_phone_h'))}</h2><p>${esc(T('c_phone_p'))}</p>${swHtml(x.k,T('c_phone_sw'))}`;
  case 'drop':return `<h2>${esc(T('c_drop_h'))}</h2><p>${esc(T('c_drop_p'))}</p><button type="button" class="go2" style="margin:10px 0;display:flex;align-items:center;justify-content:center;min-height:56px;width:100%;border-radius:14px;border:0;background:#1E7A52;color:#fff;font-weight:800;font-size:18px" data-rhub="renseri">${esc(T('rh_open'))}</button>${swHtml(x.k,T('c_drop_sw'))}`;
  case 'charge':return `<h2>${esc(T('c_charge_h'))}</h2><p>${esc(T('c_charge_p'))}</p>${swHtml(x.k,T('c_charge_sw'))}`;
  case 'tags':return `<h2>${esc(T('c_tags_h'))}</h2><p>${esc(T('c_tags_p',{n:x.n}))}</p>${swHtml(x.k,T('c_tags_sw'))}`;
  case 'paper':return `<h2>${esc(T('c_paper_h'))}</h2><p>${esc(T('c_paper_p',{n:x.n}))}</p>${swHtml(x.k,T('c_paper_sw'))}`;
  case 'bags':return `<h2>${esc(T('c_bags_h',{n:x.n}))}</h2><p>${esc(T('c_bags_p',{n:x.n}))}</p>${swHtml(x.k,T('c_bags_sw'))}`;
  case 'prn':{const sup=window.JDPrint&&JDPrint.supported(),on=sup&&JDPrint.connected();
    return `<h2>${esc(T('c_prn_h'))}</h2>${!sup?`<p>${esc(T('c_prn_no'))}</p>`:on?`<p class="okline">${esc(T('c_prn_ok'))}</p>`:`<p>${esc(T('c_prn_p'))}</p><button type="button" class="big gold" id="fPrn">${esc(T('c_prn_btn'))}</button>`}
      ${swHtml(x.k,T('c_prn_sw'),!x.ok)}${sup&&!on&&!s.noprint?`<button type="button" class="lnk" id="fNoPrn">${esc(T('c_prn_skip'))}</button>`:''}`}
  case 'note':return `<h2>${esc(T('s_note_h'))}</h2><p class="bignote">${esc(o.note)}</p>${swHtml(x.k,T('s_note_sw'))}`;
  case 'dirty':return `<h2>${esc(T('s_dirty_h'))}</h2><p>${esc(T('s_dirty_p'))}</p>${swHtml(x.k,T('s_dirty_sw'))}`;
  case 'bag':return `<h2>${esc(T('s_bag_h'))}</h2>${swHtml(x.k,T('s_bag_sw'))}<button type="button" class="lnk" data-skip="${esc(x.k)}">${esc(T('s_bag_skip'))}</button>`;
  case 'pris':return `<h2>${esc(T('pv_h'))}</h2><p>${esc(T('pv_p'))}</p>${JDItems.html(o,services,{addOnly:me.role==='driver',free:true})}<button type="button" class="big gold" id="fBill" style="margin-top:12px">${esc(T('pv_send'))}</button><button type="button" class="lnk" id="fBillL">${esc(T('pv_later'))}</button>`;
  case 'count':if(o.prive_id)return `<h2>${esc(T('s_cnt_h'))}</h2><div class="cnt"><button type="button" data-c="-1" aria-label="−"${needOf(o)<=1?' disabled':''}>−</button><b id="fCnt">${needOf(o)}</b><button type="button" data-c="1" aria-label="+">＋</button></div>${swHtml(x.k,T('s_cnt_sw',{n:needOf(o)}))}${hasRug(o)?'':`<button type="button" class="lnk" id="fEmpty">${esc(T('pv_empty'))}</button>`}`;
    {const exp=expected(o).length,c=needOf(o),more=c>exp,less=exp>0&&c<exp;
    return `<h2>${esc(T('s_cnt_h'))}</h2><p>${esc(T('s_cnt_p',{n:exp}))}</p>
      <div class="cnt"><button type="button" data-c="-1" aria-label="−"${c<=1?' disabled':''}>−</button><b id="fCnt">${c}</b><button type="button" data-c="1" aria-label="+">＋</button></div>${stainHtml(o)}
      ${more?`<p class="warn">${esc(T('s_cnt_more',{n:c-exp}))}</p>${JDItems.html(o,services,{addOnly:true})}`:''}
      ${less?`<p class="warn">${esc(T('s_cnt_less'))}</p><label class="fr">${esc(T('s_cnt_reason'))}<textarea id="fWhy" maxlength="300"></textarea></label>`:''}
      ${swHtml(x.k,T('s_cnt_sw',{n:c}),more)}`}
  case 'labels':{const n=needOf(o),L=labs(o.id,n).slice(0,n).map(u=>labCode(o.id,u)),sup=window.JDPrint&&JDPrint.supported(),on=sup&&JDPrint.connected(),pr=L.filter(c=>s.printed[c]).length;
    return `<h2>${esc(T('s_lab_h',{n}))}</h2><p>${esc(T('s_lab_p'))}</p>
      ${on?`<p class="okline" id="fLabSt">${esc(pr>=n?T('s_lab_done',{n}):T('s_lab_printing'))}</p><button type="button" class="big line" id="fReprint">${esc(T('s_lab_again'))}</button>`
          :sup&&!s.noprint?`<button type="button" class="big gold" id="fPrn">${esc(T('s_lab_conn'))}</button><p class="soft">${esc(T('s_lab_none'))}</p>`:`<p class="soft">${esc(T('s_lab_none'))}</p>`}
      ${swHtml(x.k,T('s_lab_sw'))}`}
  case 'rug':{if(!o.rugs||!o.amount_confirmed||flow.rfix===o.id)return `<h2>${esc(T('r_h'))}</h2>${JDRug.html(rugOpt(o))}<button type="button" class="big gold" id="fRug" style="margin-top:12px">${esc(T(o.prive_id?'r_save':'r_pay'))}</button>`;
    const paid=fullyPaid(o),kr=JDRug.kr(o.final_amount||0),m=JDRug.m2(o.rugs.reduce((a,r)=>a+Number(r.m2),0));
    return `<h2>${esc(T('r_h'))}</h2><p class="okline" style="font-size:22px"><bdi>${esc(m)}</bdi> · <bdi>${esc(kr)}</bdi></p>${paid?`<p class="okline">${esc(T('w_paid'))}</p>`:`<div class="revqr">${window.JDQR?JDQR.svg(payUrl(o),240):''}</div><p>${esc(T('w_qr'))}</p>${o.payment_status==='pending'?`<p class="warn">${esc(T('w_pend'))}</p>`:o.payment_status==='failed'?`<p class="warn">${esc(T('w_fail'))}</p>`:''}<p class="soft">${esc(T('w_wait'))}</p>`}${swHtml(x.k,T('w_sw'))}${paid?'':`<button type="button" class="lnk" id="fRFix">${esc(T('r_fix'))}</button>`}`}
  case 'weigh':{if(!o.weighed_at||!o.amount_confirmed||flow.wfix===o.id)return `<h2>${esc(T('w_h'))}</h2><p>${esc(T('w_p'))}</p>${o.prive_id?'':`<p class="soft">${esc(T(hasCode(o,'curtains')||(Number(o.total)||0)>0?'w_min2':'w_min'))}</p>`}${hasCode(o,'wash-fold')?`<label class="field">${hasCode(o,'curtains')?`<b>${esc(T('w_l1'))}</b>`:''}<input id="fWKg" type="text" inputmode="decimal" autocomplete="off" placeholder="${esc(T('w_kg'))}" style="width:100%;min-height:56px;border-radius:14px;font-size:22px;padding:0 16px"></label>`:''}${hasCode(o,'curtains')?`<label class="field" style="display:block;margin-top:10px"><b>${esc(T('w_l2'))}</b><input id="fWKg2" type="text" inputmode="decimal" autocomplete="off" placeholder="${esc(T('w_kg'))}" style="width:100%;min-height:56px;border-radius:14px;font-size:22px;padding:0 16px"></label>`:''}<label class="cam big gold" style="margin-top:10px"><span>${esc(T('w_cam'))}</span><input class="fweigh" type="file" accept="image/*" capture="environment"></label>`;
    const paid=fullyPaid(o),due=PAYS[o.id]&&PAYS[o.id].state==='due'?PAYS[o.id].due:0,kr=new Intl.NumberFormat('da-DK').format(o.final_amount||0)+' kr.';
    return `<h2>${esc(T('w_h'))}</h2><p class="okline" style="font-size:22px">${esc(T('w_ok',{kg:kgTx(o),kr}))}</p>${paid?`<p class="okline">${esc(T('w_paid'))}</p>`:`<div class="revqr">${window.JDQR?JDQR.svg(payUrl(o),240):''}</div>${due?`<p class="warn">${esc(T('pb_due',{n:new Intl.NumberFormat('da-DK').format(due)+' kr.'}))}</p>`:''}<p>${esc(T('w_qr'))}</p>${o.payment_status==='pending'?`<p class="warn">${esc(T('w_pend'))}</p>`:o.payment_status==='failed'?`<p class="warn">${esc(T('w_fail'))}</p>`:''}<p class="soft">${esc(T('w_wait'))}</p>`}${swHtml(x.k,T('w_sw'))}<button type="button" class="lnk" id="fWFix">${esc(T('w_fix'))}</button>`}
  case 'all':return `<h2>${esc(T('s_all_h'))}</h2><p>${esc(T('s_all_p'))}</p><label class="cam big gold"><span>${esc(T('q_cam'))}</span><input class="fall" type="file" accept="image/*" capture="environment"></label>`;
  case 'photo':{const n=needOf(o),k=Math.min(docsOf(o.id).length+1,n),u=nextUuid(o.id),cur=pickCat.get(o.id)||nextCat(o);
    return `<h2>${esc(T('s_ph_h',{k,n}))}</h2><p>${esc(T('s_ph_p'))}</p>
      <div class="qcats">${Object.entries(CATS()).map(([c,v])=>`<button type="button" class="qc" data-fqcat="${c}" aria-pressed="${c===cur}">${esc(v)}</button>`).join('')}</div>
      <label class="ftag">${esc(T('t_lbl'))}<input id="fTag" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="${esc(T('t_ph'))}"></label>
      <label class="cam big gold"><span>${esc(T('q_cam'))}</span><input class="fq-photo" type="file" accept="image/*" capture="environment" data-u="${esc(u)}"></label>
      ${stainHtml(o)}<button type="button" class="lnk" id="fFix">${esc(T('s_ph_fix'))}</button>`}
  case 'pocket':{const P=(s.pk||{})[o.id]||[],found=flow.pkt&&flow.pkt[o.id];
    if(!found)return `<h2>${esc(T('s_pk_h'))}</h2><p>${esc(T('s_pk_p'))}</p><div class="big2"><button class="big line" type="button" id="fPkNo">${esc(T('s_pk_no'))}</button><button class="big gold" type="button" id="fPkYes">${esc(T('s_pk_yes'))}</button></div>`;
    return `<h2>${esc(T('s_pk_h'))}</h2>${P.length?`<p class="okline">${esc(T('s_pk_n',{n:P.length}))}</p>`:`<p>${esc(T('s_pk_photo'))}</p>`}
      ${P.length<4?`<label class="cam big${P.length?' line':' gold'}"><span>${esc(T(P.length?'s_pk_more':'q_cam'))}</span><input class="fpk" type="file" accept="image/*" capture="environment"></label>`:''}
      ${P.length?`<div class="big2"><button class="big" type="button" id="fPkGiven">${esc(T('s_pk_given'))}</button><button class="big line" type="button" id="fPkKept">${esc(T('s_pk_kept'))}</button></div>`:''}`}
  case 'pret':return `<h2>${esc(T('s_pr_h'))}</h2><p class="warn">${esc(T('s_pr_p',{n:(pockets[o.id].photos||[]).length}))}</p>${swHtml(x.k,T('s_pr_sw'))}`;
  case 'tjek':return tjekCard(o);
  case 'done':return `<h2>${esc(T('s_done_h'))}</h2><p>${esc(T('s_done_p',{n:docsOf(o.id).length}))}</p>${swHtml(x.k,T('s_done_sw'))}`;
  case 'scan':{const all=allOf(o.id),d=all.filter(g=>g.status==='delivered').length;
    return `<h2>${esc(T('s_scan_h',{d,n:all.length}))}</h2><button type="button" class="go2" style="margin:0 0 10px;width:100%;min-height:56px;border-radius:14px;border:0;background:#1E7A52;color:#fff;font-weight:800;font-size:18px" data-rfdoor="${Number(o.id)}">🃏 ${esc(T('rf_door_h',{n:all.length}))}</button><ul class="dlist">${scanList(o)}</ul><div class="dscan"></div><p class="dres" role="alert"></p>`}
  case 'hand':return `<h2>${esc(T('s_hand_h'))}</h2><div class="big2"><button class="big" type="button" id="fSelf">${esc(T('d_self'))}</button><button class="big line" type="button" id="fOther">${esc(T('d_other'))}</button></div>`;
  }return ''}
function wire(x){const C=$('flCard'),o=x.o;
  const p=$('fPrn');if(p)p.onclick=async()=>{p.disabled=true;try{await JDPrint.connect();await printLabels([{code:'JD-TEST',sub:'✓ '+tm(new Date())}]);toast(T('c_prn_ok'))}catch(e){toast(T('s_lab_err'),true)}prnBtn();flowRender()};
  const np=$('fNoPrn');if(np)np.onclick=()=>{const s=fsGet();s.noprint=true;fsSave(s);flowRender()};
  C.querySelectorAll('[data-skip]').forEach(b=>b.onclick=()=>skipSheet(b.dataset.skip,o));
  if(x.t==='pris'){JDItems.attach(C,db,async id=>{JDItems.reset(id);await load();flowRender()},toast);
    $('fBillL').onclick=()=>{const s=fsGet();s.sw[x.k]=1;fsSave(s);flowRender()};
    $('fBill').onclick=async e=>{const b=e.target;b.disabled=true;b.textContent=T('saving');let er=await JDItems.save(db,o.id);
      if(!er){const r=await db.rpc('prive_bill',{p_kind:'taske',p_id:o.id});er=r.error}
      if(er){const m=(/JD:(\w+)/.exec(er.message||'')||[])[1];if(m==='weigh'){JDItems.reset(o.id);await load();flowRender();return}toast(m==='items'?T('pv_none'):isNet(er)?T('q_nonet'):T('e_generic'),true);b.disabled=false;b.textContent=T('pv_send');return}
      JDItems.reset(o.id);toast(T('pv_ok'));if(navigator.vibrate)navigator.vibrate(40);const s=fsGet();s.sw[x.k]=1;fsSave(s);await load();flowRender()}}
  if(x.t==='count'&&o.prive_id){const em=$('fEmpty');if(em)em.onclick=async()=>{if(!confirm(T('pv_empty_q')))return;const r=await rpc('prive_empty',{p_order:o.id});if(r.error){toast(isNet(r.error)?T('q_nonet'):T('e_generic'),true);return}orders=orders.filter(y=>y.id!==o.id);flow.ids=flow.ids.filter(i=>i!==o.id);toast('✓');flowRender();draw()}}
  if(x.t==='count'){C.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const s=fsGet();s.cnt[o.id]=Math.max(1,needOf(o)+(+b.dataset.c));fsSave(s);flowRender()});
    if(C.querySelector('[data-items]'))JDItems.attach(C,db,async id=>{JDItems.reset(id);await load()},toast)}
  if(x.t==='labels'&&window.JDPrint&&JDPrint.connected()){const n=needOf(o),s=fsGet(),L=labs(o.id,n).slice(0,n).map((u,i)=>({code:labCode(o.id,u),sub:(i+1)+'/'+n}));
    const todo=L.filter(l=>!s.printed[l.code]);
    if(todo.length&&!flow.printing){flow.printing=true;printLabels(todo).then(()=>{if(flow)flow.printing=false;const e=$('fLabSt');if(e)e.textContent=T('s_lab_done',{n})})}
    const rp=$('fReprint');if(rp)rp.onclick=()=>printLabels(L)}
  if(x.t==='photo'){C.querySelectorAll('[data-fqcat]').forEach(b=>b.onclick=()=>{pickCat.set(o.id,b.dataset.fqcat);C.querySelectorAll('[data-fqcat]').forEach(y=>y.setAttribute('aria-pressed',String(y===b)))});
    const fx=$('fFix');if(fx)fx.onclick=()=>{const s=fsGet();delete s.sw[o.id+':count'];delete s.sw[o.id+':labels'];fsSave(s);flowRender()};
    const inp=C.querySelector('.fq-photo'),tg=$('fTag'),tagOk=()=>{const t=tagNorm(tg.value);if(!t){toast(T('t_need'),true);tg.focus();return null}
      if(garments.some(g=>g.tag_no===t&&g.status!=='delivered')){toast(T('t_taken',{n:t}),true);tg.focus();return null}return t};
    inp.closest('.cam').addEventListener('click',e=>{if(!tagOk())e.preventDefault()},true);
    inp.onchange=()=>{const f=inp.files[0];const u=inp.dataset.u;inp.value='';const t=tagOk();if(f&&t)quickPhoto(o.id,f,inp.closest('.cam'),u,t)}}
  if(x.t==='rug'){const fx=$('fRFix');if(fx)fx.onclick=()=>{JDRug.fill('o'+o.id,o.rugs);flow.rfix=o.id;flowRender()};
    const ro=rugOpt(o),go=$('fRug');JDRug.attach(C,ro,()=>flowRender());
    if(go)go.onclick=async()=>{const a=JDRug.all(ro),half=C.querySelector('[data-rl]').value||C.querySelector('[data-rb]').value;
      if(!a.length||(half&&a.length!==C.querySelectorAll('[data-rx]').length+1)){toast(T('r_need'),true);const i=C.querySelector('[data-rl]'),j=C.querySelector('[data-rb]');(i.value?j:i).focus();return}
      let reason=null;if(o.rugs){reason=prompt(T('r_reason'))||'';if(reason.trim().length<3)return}
      go.disabled=true;go.textContent=T('saving');
      try{const r=await db.rpc('driver_rug',{p_order:o.id,p_rugs:a.map(({t,l,b})=>({t,l,b})),p_reason:reason});if(r.error)throw r.error;
        const was=expected(o).length;o.rugs=r.data.rugs;{const f=fsGet(),d=expected(o).length-was;if(d&&f.cnt[o.id]!=null){f.cnt[o.id]=Math.max(1,+f.cnt[o.id]+d);fsSave(f)}}o.final_amount=r.data.final;o.amount_confirmed=!r.data.wait;if(r.data.token)o.public_token=r.data.token;o.payment_status='unpaid';try{db.functions.invoke('create-payment',{body:{token:o.public_token,expire_only:true}}).catch(()=>{})}catch(_){}
        flow.rfix=null;JDRug.clear('o'+o.id);if(navigator.vibrate)navigator.vibrate(40);flowRender()}
      catch(err){toast((isNet(err)?T('q_nonet'):T('r_err'))+' '+(err&&err.message||''),true);flowRender()}}
  }
  if(x.t==='weigh'){const fx=$('fWFix');if(fx)fx.onclick=()=>{flow.wfix=o.id;flowRender()};
    const inp=C.querySelector('.fweigh');if(inp){const kg1=id=>{const e=$(id);if(!e)return undefined;const v=parseFloat(String(e.value||'').replace(',','.'));return v>=0.1&&v<=200?Math.round(v*10)/10:null},kgOf=()=>{const a=kg1('fWKg'),b=kg1('fWKg2');return a===null||b===null||(a===undefined&&b===undefined)?null:{a:a??null,b:b??null}};
      inp.closest('.cam').addEventListener('click',e=>{if(!kgOf()){e.preventDefault();toast(T('w_need'),true);(kg1('fWKg')===null||!$('fWKg2')?$('fWKg'):$('fWKg2')).focus()}},true);
      inp.onchange=async()=>{const f=inp.files[0];inp.value='';const kg=kgOf();if(!f||!kg)return;let reason=null;if(o.weighed_at){reason=prompt(T('w_reason'))||'';if(reason.trim().length<3)return}
        const lab=inp.closest('.cam');lab.classList.add('busy');lab.querySelector('span').textContent=T('saving');
        try{let b;try{b=await stampPhoto(f,o)}catch(_){b=f}const path=o.id+'/vaegt/'+crypto.randomUUID()+'.jpg';
          const up=await db.storage.from('garment-intake').upload(path,b,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error;
          const r=await db.rpc('driver_weigh',{p_order:o.id,p_kg:kg.a,p_curtain_kg:kg.b,p_path:path,p_reason:reason});if(r.error)throw r.error;
          o.wash_kg=r.data.kg;o.curtain_kg=r.data.curtain_kg;o.weighed_at=new Date().toISOString();o.final_amount=r.data.final;o.amount_confirmed=!r.data.wait;if(r.data.token)o.public_token=r.data.token;o.payment_status='unpaid';/* Codex 8: luk gamle betalingslinks med det gamle beløb */try{db.functions.invoke('create-payment',{body:{token:o.public_token,expire_only:true}}).catch(()=>{})}catch(_){}flow.wfix=null;if(navigator.vibrate)navigator.vibrate(40);flowRender()}
        catch(err){toast((isNet(err)?T('q_nonet'):T('w_err'))+' '+(err&&err.message||''),true);flowRender()}}}
    }if((x.t==='weigh'?o.weighed_at:x.t==='rug'&&o.rugs)&&!fullyPaid(o)&&!flow.wpoll){{let myPoll=0;myPoll=flow.wpoll=setInterval(async()=>{if(!flow||!document.querySelector('[data-sw="'+x.k+'"]')){clearInterval(myPoll);if(flow&&flow.wpoll===myPoll)flow.wpoll=null;return}
      try{const {data}=await db.from('orders').select('payment_status,paid').eq('id',o.id).single();if(data&&data.payment_status!==o.payment_status&&!isPaidSt(data.payment_status)){o.payment_status=data.payment_status;flowRender()}if(data&&isPaidSt(data.payment_status)){o.payment_status=data.payment_status;o.paid=data.paid;clearInterval(flow.wpoll);flow.wpoll=null;if(navigator.vibrate)navigator.vibrate([40,60,40]);flowRender()}}catch(_){}},5000)}}
  if(x.t==='all'){const inp=C.querySelector('.fall');inp.onchange=async()=>{const f=inp.files[0];inp.value='';if(!f)return;const lab=inp.closest('.cam');lab.classList.add('busy');lab.querySelector('span').textContent=T('saving');
    let b;try{b=await stampPhoto(f,o)}catch(_){b=f}
    const s=fsGet();s.allp=s.allp||{};s.allp[o.id]=1;fsSave(s);if(navigator.vibrate)navigator.vibrate(40);toast('✓');flowRender();
    upChain=upChain.then(async()=>{try{const path=o.id+'/samlet/'+crypto.randomUUID()+'.jpg';const up=await db.storage.from('garment-intake').upload(path,b,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error;
      const r=await db.rpc('driver_pickup_photo',{p_order:o.id,p_path:path});if(r.error)throw r.error;o.pickup_photo=path}
      catch(err){if(window.indexedDB){try{await PQ.add({kind:'all',order:o.id,path:o.id+'/samlet/'+crypto.randomUUID()+'.jpg',blob:b});toast(isNet(err)?T('q_later'):T('save_err')+' '+(err.message||'')+' – '+T('q_kept'),!isNet(err));return}catch(_){}}
        const s2=fsGet();if(s2.allp)delete s2.allp[o.id];fsSave(s2);toast(isNet(err)?T('q_nonet'):T('save_err'),true);flowRender()}}).catch(()=>{})}}
  if(x.t==='odo'){const inp=C.querySelector('.fodo'),st=$('fOdoSt'),man=$('fOdoMan');let f=null,bil=null;const pick=v=>{bil=v;C.querySelectorAll('.odobil button').forEach(q=>q.setAttribute('aria-pressed',String(q.dataset.bil===v)))};C.querySelectorAll('.odobil button').forEach(q=>q.onclick=()=>pick(q.dataset.bil)); // foto → tallet læses selv (odo-read); kun i tvivl skal man trykke ok
    const save=async km=>{
      if(!(km>=0)){toast(T('c_odo_need'),true);return}if(BIL.length&&!bil){toast(T('c_odo_carneed'),true);return}
      if(x.kind==='end'&&odo.start!=null&&(!bil||!odoB.start||bil===odoB.start)){if(km<odo.start){toast(T('c_odo_low',{s:odo.start}),true);return}if(km-odo.start>1500){toast(T('c_odo_high'),true);return}}
      odo[x.kind]=km;odoB[x.kind]=bil;toast(T('c_odo_ok',{km:km.toLocaleString('da-DK')})+(bil?' · '+bilNavn(bil):''));if(navigator.vibrate)navigator.vibrate(40);flowRender();drawNext();drawWork();
      try{await odoSave(x.kind,km,f,bil)}
      catch(err){delete odo[x.kind];delete odoB[x.kind];C.dataset.k='';flowRender();drawNext();drawWork();const m=String(err&&err.message||'');
        toast(m.includes('km_low')?T('c_odo_low',{s:odo.start}):m.includes('km_high')?T('c_odo_high'):m.includes('nostart')?T('c_odo_nostart'):isNet(err)?T('q_nonet'):T('save_err')+' '+m,true)}};
    inp.onchange=async()=>{const g=inp.files[0];inp.value='';if(!g)return;f=g;man.hidden=true;st.hidden=false;st.textContent=T('c_odo_read');
      const r=await odoRead(x.kind,g);if(f!==g||!st.isConnected)return;
      pick(r&&r.bil||(x.kind==='end'?odoB.start:null)||null);if(r&&r.sure){await save(r.km);return}
      st.textContent=r&&r.skift?T('c_odo_other',{a:bilNavn(r.bil),b:bilNavn(odoB.start)}):T(r&&r.km!=null?'c_odo_check':'c_odo_hand');$('fOdoKm').value=r&&r.km!=null?r.km:'';man.hidden=false;man.scrollIntoView({block:'center'})};
    $('fOdoOk').onclick=()=>save(parseInt(($('fOdoKm').value||'').replace(/\D/g,''),10))}
  if(x.t==='scan')JDScan.attach(C.querySelector('.dscan'),async code=>{const r=C.querySelector('.dres');
    const {data,error}=await db.rpc('scan_garment',{p_code:code,p_event:'delivered',p_order_id:o.id});
    if(error){r.textContent=T('err')+' '+error.message;return}
    if(!data.ok){if(navigator.vibrate)navigator.vibrate([200,100,200]);r.textContent=data.reason==='wrong_order'?T('wrong_order',{c:data.code,t:data.tracking}):data.reason==='not_packed'?T('not_packed',{c:data.code}):data.reason==='unknown'?T('unknown',{c:data.code}):T('not_allowed');return}
    r.textContent='';if(navigator.vibrate)navigator.vibrate(40);toast('✓ '+data.code+' ('+data.order_done+'/'+data.order_total+')');await load()},{label:T('scan_label'),autofocus:false});
  if(x.t==='pocket'){const yes=$('fPkYes'),no=$('fPkNo');
    if(no)no.onclick=()=>{const s=fsGet();s.sw[x.k]=1;fsSave(s);if(navigator.vibrate)navigator.vibrate(40);flowRender()};
    if(yes)yes.onclick=()=>{flow.pkt=flow.pkt||{};flow.pkt[o.id]=1;flowRender()};
    const inp=C.querySelector('.fpk');if(inp)inp.onchange=async()=>{const f=inp.files[0];inp.value='';if(!f)return;const lab=inp.closest('.cam'),span=lab.querySelector('span');lab.classList.add('busy');span.textContent=T('uploading');
      try{const b=await shrink(f),u=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2)),path=o.id+'/lomme/'+u+'.jpg';
        const up=await db.storage.from('garment-intake').upload(path,b,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error;
        const s=fsGet();s.pk=s.pk||{};s.pk[o.id]=(s.pk[o.id]||[]).concat(path);fsSave(s);flowRender()}
      catch(err){lab.classList.remove('busy');span.textContent=T('q_cam');toast(isNet(err)?T('q_nonet'):T('save_err'),true)}};
    const done=async handed=>{const s=fsGet(),P=(s.pk||{})[o.id]||[];if(!P.length)return;
      const {error}=await db.rpc('driver_pocket',{p_order:o.id,p_paths:P,p_handed:handed});if(error){toast(T('save_err')+' '+error.message,true);return}
      pockets[o.id]={order_id:o.id,photos:P,handed,returned_at:handed?new Date().toISOString():null};delete s.pk[o.id];fsSave(s);if(navigator.vibrate)navigator.vibrate(40);toast(T(handed?'s_pk_ok_given':'s_pk_ok_kept'));flowRender()};
    const g=$('fPkGiven'),k=$('fPkKept');if(g)g.onclick=()=>done(true);if(k)k.onclick=()=>done(false)}
  if(x.t==='tjek')tjekWire(o,C);
  if(x.t==='hand'){$('fSelf').onclick=async e=>{e.target.disabled=true;await mark(o.id,'delivered')};$('fOther').onclick=()=>deliverSheet(o.id)}
  const sw=C.querySelector('.sw:not(.off)');if(sw)swipe(sw,()=>confirmStep(x))}
async function confirmStep(x){const o=x.o,s=fsGet();
  if(x.t==='count'){const exp=expected(o).length,c=needOf(o);
    if(c<exp&&!o.prive_id){const why=($('fWhy')&&$('fWhy').value||'').trim();if(why.length<3){toast(T('s_cnt_rneed'),true);flowRender();return}
      await rpc('driver_flag',{p_order:o.id,p_note:`Kunden gav ${c} af ${exp} bestilte stykker. Grund: ${why}`},{queue:true});toast(T('t_flag'))}
    s.cnt[o.id]=c}
  if(x.t==='pret'){const {error}=await db.rpc('driver_pocket_returned',{p_order:o.id});if(error){toast(T('save_err')+' '+error.message,true);flowRender();return}
    if(pockets[o.id])pockets[o.id].returned_at=new Date().toISOString();if(navigator.vibrate)navigator.vibrate(40);flowRender();return}
  if(x.t==='done'){await upChain;s.sw[x.k]=1;fsSave(s);if(!(await mark(o.id,'picked_up'))){delete s.sw[x.k];fsSave(s)}flowRender();return}
  if(x.k==='end:drop')rpc('driver_way_done',{p_key:'enddrop',p_type:'renseri',p_at:new Date().toISOString()},{queue:true});
  s.sw[x.k]=1;fsSave(s);if(navigator.vibrate)navigator.vibrate(40);flowRender()}
function skipSheet(k,o){sheet(`<h2>${esc(T('s_skip_h'))}</h2><label>${esc(T('s_cnt_reason'))}<textarea id="skWhy" maxlength="300"></textarea></label>
  <button class="big" type="button" id="skSend">${esc(T('s_skip_send'))}</button><button class="big line" type="button" id="skX">${esc(T('d_cancel'))}</button>`);
  $('skX').onclick=closeSheet;$('skSend').onclick=async()=>{const w=$('skWhy').value.trim();if(w.length<3){toast(T('s_cnt_rneed'),true);return}
    await rpc('driver_flag',{p_order:o.id,p_note:`Ingen tom pose givet. Grund: ${w}`},{queue:true});const s=fsGet();s.sw[k]=1;fsSave(s);closeSheet();toast(T('t_flag'));flowRender()}}
/* stryg-knappen: træk pilen helt til den anden side (tastatur: Enter) */
function swipe(el,done){const k=el.querySelector('.sw-k'),rtl=document.documentElement.dir==='rtl',sg=rtl?-1:1;let x0=null,dx=0,max=0;
  if(rtl)k.textContent='⬅';
  const set=v=>{k.style.transform=`translateX(${v*sg}px)`;el.style.setProperty('--p',max?v/max:0)};
  k.addEventListener('pointerdown',e=>{x0=e.clientX;max=el.clientWidth-k.offsetWidth-8;k.setPointerCapture(e.pointerId);el.classList.add('drag')});
  k.addEventListener('pointermove',e=>{if(x0==null)return;dx=Math.max(0,Math.min(max,(e.clientX-x0)*sg));set(dx)});
  const up=()=>{if(x0==null)return;x0=null;el.classList.remove('drag');if(max&&dx>=max*.8){set(max);el.classList.add('yes');done()}else{dx=0;set(0)}};
  k.addEventListener('pointerup',up);k.addEventListener('pointercancel',up);
  k.addEventListener('click',e=>{if(e.detail===0){el.classList.add('yes');done()}})}

/* ---------- registrering af tøj ---------- */
function deliverPanel(o){const all=allOf(o.id);if(!all.length)return '';const done=all.filter(g=>g.status==='delivered').length;
  return `<section class="docs" data-deliver="${Number(o.id)}"><h3>${esc(T('deliver_h',{d:done,n:all.length}))}</h3><p class="hint">${esc(T('deliver_hint'))}</p>
  <ul>${all.map(g=>`<li>${g.status==='delivered'?'✓':'○'} <b dir="ltr">${esc(g.garment_code)}</b> · ${esc(CATS()[g.category]||g.category)}${g.color?' · '+esc(g.color):''}</li>`).join('')}</ul><div class="dscan"></div><p class="dres" role="alert"></p></section>`}
/* Afhentning (v12.16) – helt enkelt: ét foto pr. stykke. Typen er valgt på forhånd ud fra ordren; ingen skrivning. */
const SVC2CAT=c=>/^(shirt|shirt-5|tux-shirt|tshirt|blouse|leather-blouse)$/.test(c)?'shirt':/trousers$/.test(c)?'trousers':/^(blazer|suit|tux-jacket|waistcoat|leather-jacket|leather-vest)$/.test(c)?'suit'
  :/^(coat-|down-|heavy-coat|windbreaker|leather-coat)/.test(c)?'coat':/^(dress|evening|wedding|christening|jumpsuit|skirt|leather-dress|leather-skirt)/.test(c)?'dress':c==='sweater'?'knitwear':c==='fill-bag'?'bag'
  :/^(duvet|pillow|throw|sleeping|bedspread|topper|cloth|napkin|curtains)/.test(c)?'home':/^rug/.test(c)?'rug':'other'; /* tæppe har sin egen type: serveren skiller det fra tøjet (to leveringer) */
function expected(o){const out=[],R=Array.isArray(o.rugs)?o.rugs:null;if(R)R.forEach(()=>out.push({cat:'rug',name:T('r_one')})); /* hvert målt tæppe = ét stykke med eget foto */
  (Array.isArray(o.items)?o.items:[]).forEach(x=>{const s=services.find(v=>v.id===+x.id),cat=SVC2CAT(s&&s.code||'');if(R&&s&&/^rug/.test(s.code)||s&&s.code==='stain')return;
  const per=s&&s.code==='shirt-5'?5:1; /* skjortepakke = 5 skjorter */
  for(let i=0;i<Math.min((+x.qty||0)*per,30);i++)out.push({cat,name:x.name||(s&&s.name)||CATS()[cat]})});return out}
function nextCat(o){const have={};allOf(o.id).filter(g=>g.photos>0).forEach(g=>have[g.category]=(have[g.category]||0)+1);
  for(const e of expected(o)){if(have[e.cat])have[e.cat]--;else return e.cat}return 'other'}
const pickCat=new Map(); // ordre-id -> type til næste foto (kun hvis chaufføren selv har valgt)
function docsPanel(o){const exp=expected(o),list=docsOf(o.id),n=Math.max(exp.length,list.length),cur=pickCat.get(o.id)||nextCat(o),have={};
  list.forEach(g=>have[g.category]=(have[g.category]||0)+1);
  const rows=exp.map(e=>{const ok=have[e.cat]>0;if(ok)have[e.cat]--;return `<li class="${ok?'ok':''}">${ok?'✓':'○'} ${esc(e.name)}</li>`}).join('')
    +Object.entries(have).map(([c,k])=>Array.from({length:k},()=>`<li class="ok">✓ ${esc(CATS()[c]||c)} <small>(${esc(T('q_extra'))})</small></li>`).join('')).join('');
  return `<section class="docs quick" data-docs="${Number(o.id)}"><h3>📷 ${esc(T('q_h',{d:list.length,n}))}</h3>
  ${rows?`<ul class="exp">${rows}</ul>`:''}
  <p class="hint">${esc(T('q_next'))}</p><div class="qcats">${Object.entries(CATS()).filter(([k])=>k!=='rug'||hasRug(o)).map(([k,v])=>`<button type="button" class="qc" data-qcat="${k}" aria-pressed="${k===cur}">${esc(v)}</button>`).join('')}</div>
  <label class="cam"><span>${esc(T('q_cam'))}</span><input class="q-photo" type="file" accept="image/*" capture="environment"></label>
  ${list.length?`<div class="tagl"><p class="hint">${esc(T('t_list'))}</p>${list.map((g,i)=>`<label>${i+1}. ${esc(CATS()[g.category]||g.category)}<input class="g-tag" data-u="${esc(g.garment_uuid)}" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="${esc(T('t_ph'))}" value="${esc(g.tag_no||'')}"></label>`).join('')}</div>`:''}
  ${exp.length>list.length&&list.length?`<p class="qwarn">⚠ ${esc(T('q_missing',{n:exp.length-list.length}))}</p>`:''}</section>`}
/* v12.99: hurtig afkodning af store telefonfotos */
async function decodeImg(file){if(window.createImageBitmap){try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch(_){try{return await createImageBitmap(file)}catch(__){}}}
  return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{res(img)};img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('foto'))};img.src=u})}
async function toCanvas(file,max){const im=await decodeImg(file),w=im.width||im.naturalWidth,h=im.height||im.naturalHeight,k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');
  c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);if(im.close)im.close();return c}
const toJpg=(c,q)=>new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('foto')),'image/jpeg',q));
/* Foto med JustDry-stempel (ordrenr. + tidspunkt) i bunden, maks 1600 px, JPEG */
async function stampPhoto(file,o,max=2000){if(!/^image\//.test(file.type||'image/jpeg'))return file;
  const c=await toCanvas(file,max),x=c.getContext('2d');
  const h=Math.max(28,Math.round(c.height*.055));x.fillStyle='rgba(7,29,50,.8)';x.fillRect(0,c.height-h,c.width,h);
  const d=new Date(),txt=`${o&&o.tracking_code||'#'+(o&&o.id)} · ${d.toLocaleDateString('da-DK')} ${d.toLocaleTimeString('da-DK',{hour:'2-digit',minute:'2-digit'})}`;
  x.textBaseline='middle';x.font=`italic 600 ${Math.round(h*.55)}px Georgia,serif`;x.fillStyle='#E9CC88';x.fillText('JustDry',Math.round(h*.4),c.height-h/2);
  x.font=`600 ${Math.round(h*.45)}px Arial,sans-serif`;x.fillStyle='#fff';x.textAlign='right';x.fillText(txt,c.width-Math.round(h*.4),c.height-h/2);
  const b=await toJpg(c,.86);return new File([b],'p.jpg',{type:'image/jpeg'})}
const tagNorm=v=>{const t=String(v||'').replace(/\D/g,'').replace(/^0+/,'');return /^[1-9]\d{3}$/.test(t)?t:''};
async function saveTag(uuid,tag){const {data,error}=await db.rpc('set_garment_tag',{p_uuid:uuid,p_tag:tag});if(error)throw error;
  if(data&&data.ok===false){toast(T('t_taken',{n:data.tag}),true);return false}toast(data.tag?T('t_saved',{n:data.tag}):'✓');return true}
async function quickPhoto(id,file,lab,uuid0,tag){const o=orders.find(x=>x.id===id);if(!o)return; // v12.99: vises med det samme – upload i baggrunden
  if(file.size>25*1024*1024){toast(T('photo_big'),true);return}
  const span=lab.querySelector('span');lab.classList.add('busy');span.textContent=T('saving');
  let f;try{f=await stampPhoto(file,o)}catch(_){f=file}
  const uuid=uuid0||nextUuid(id),cat=pickCat.get(id)||nextCat(o);pickCat.delete(id);
  const tmp={id:-Date.now(),order_id:id,garment_uuid:uuid,garment_code:labCode(id,uuid),tag_no:tag||null,category:cat,status:'collected',photos:1};
  pendG.push(tmp);garments.push(tmp);if(navigator.vibrate)navigator.vibrate(40);toast('✓ '+T('q_saved',{n:docsOf(id).length}));flowRender();draw();
  upChain=upChain.then(()=>upGarment(id,f,uuid,cat,tag,tmp)).catch(()=>{})}
async function upGarment(id,f,uuid,cat,tag,tmp){try{
    const path=`${id}/${uuid}/${crypto.randomUUID()}.jpg`;
    const up=await db.storage.from('garment-intake').upload(path,f,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error;
    const {error}=await db.rpc('register_garment',{p_order_id:id,p_uuid:uuid,p_category:cat,p_color:'',p_brand:'',p_condition:'',p_photos:[path]});if(error)throw error;
    if(tag)try{const r=await db.rpc('set_garment_tag',{p_uuid:uuid,p_tag:tag});if(r.data&&r.data.ok===false)toast(T('t_taken',{n:tag}),true)}catch(_){}
    prettyLater([path],f,true);
    if(db.functions)db.functions.invoke('describe-garment',{body:{uuid}}).then(()=>load()).catch(()=>{});
    load()
  }catch(err){if(window.indexedDB){try{await PQ.add({kind:'garment',order:id,uuid,cat,tag:tag||null,path:`${id}/${uuid}/${crypto.randomUUID()}.jpg`,blob:f});toast(isNet(err)?T('q_later'):T('save_err')+' '+(err.message||'')+' – '+T('q_kept'),!isNet(err));return}catch(_){}}
    pendG=pendG.filter(g=>g!==tmp);garments=garments.filter(g=>g!==tmp);toast((isNet(err)?T('q_nonet'):T('save_err')+' '+(err.message||'')),true);flowRender();draw()}}
/* 📸 pæn version (v12.29, test) i baggrunden – Photoroom + JustDry-baggrund; originalen er uændret */
async function prettyLater(paths,blob,stamp){if(!window.JDPretty||!db.functions)return;try{
  const {data}=await db.from('garment_photos').select('id,storage_path').in('storage_path',paths);
  for(const r of data||[])JDPretty.queue(db,{id:r.id,path:r.storage_path,blob:paths.length===1?blob:null,stamp})}catch(_){}}
/* 🚗 Km-tæller: foto med stempel (dato, tid, position, km, chauffør) brændt ind → bucket «odometer» → RPC odo_save */
async function odoStamp(file,lines){const c=await toCanvas(file,1200),x=c.getContext('2d'),fs=Math.max(16,Math.round(c.width*.032)),lh=Math.round(fs*1.35),h=lh*lines.length+Math.round(fs*.9);
  x.fillStyle='rgba(7,29,50,.86)';x.fillRect(0,c.height-h,c.width,h);x.textBaseline='top';
  lines.forEach((t,i)=>{x.font=(i===0?'italic 600 ':'600 ')+fs+'px '+(i===0?'Georgia,serif':'Arial,sans-serif');x.fillStyle=i===0?'#E9CC88':'#fff';x.fillText(t,Math.round(fs*.6),c.height-h+Math.round(fs*.45)+i*lh)});
  return toJpg(c,.82)}
/* læs km-tallet på fotoet – aldrig en fejl udad: null = skriv selv */
async function odoRead(kind,file){if(!db.functions||!navigator.onLine)return null;try{
  const b=await toJpg(await toCanvas(file,1600),.88),u=new Uint8Array(await b.arrayBuffer());let t='';for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode(...u.subarray(i,i+8192));
  const r=await Promise.race([db.functions.invoke('odo-read',{body:{kind,image:btoa(t)}}),new Promise(z=>setTimeout(()=>z(null),25000))]);
  return r&&!r.error?r.data:null}catch(_){return null}}
const bilNavn=id=>(BIL.find(b=>b.id===id)||{}).navn||'',odoSkift=()=>!!(odoB.start&&odoB.end&&odoB.start!==odoB.end);
async function odoSave(kind,km,file,bil){const p=await pos(),d=new Date(),day=today();
  const lines=['JustDry · '+T(kind==='start'?'c_odo_start':'c_odo_end'),d.toLocaleDateString('da-DK',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · '+d.toLocaleTimeString('da-DK',{hour:'2-digit',minute:'2-digit'}),
    km.toLocaleString('da-DK')+' km · '+(bil?bilNavn(bil)+' · ':'')+(p?p.lat.toFixed(5)+', '+p.lng.toFixed(5)+' (±'+p.acc+' m)':'uden GPS')+' · '+(me&&me.name||'')];
  const b=await odoStamp(file,lines),path=day+'/'+kind+'-'+crypto.randomUUID()+'.jpg';
  const up=await db.storage.from('odometer').upload(path,b,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error;
  const {error}=await db.rpc('odo_save',{p_kind:kind,p_km:km,p_path:path,p_lat:p?p.lat:null,p_lng:p?p.lng:null,p_bil:bil||null});if(error)throw error;odo[kind]=km}
/* Fotos gøres mindre på telefonen før upload (maks 1600 px, JPEG) */
async function shrink(file,max=1600){if(!/^image\/(jpeg|png|webp)$/.test(file.type))return file;
  try{const b=await toJpg(await toCanvas(file,max),.82);return b.size<file.size?new File([b],'p.jpg',{type:'image/jpeg'}):file}catch(_){return file}}
const pending=new Map();
async function saveGarment(orderId,btn){
  const panel=btn.closest('[data-docs]'),files=[...panel.querySelector('.g-photos').files].slice(0,5);
  if(!files.length){toast(T('min_photo'),true);return}
  if(files.some(f=>f.size>12*1024*1024)){toast(T('photo_big'),true);return}
  let st=pending.get(panel);if(!st){st={uuid:crypto.randomUUID(),uploaded:[]};pending.set(panel,st)}
  btn.disabled=true;btn.textContent=T('uploading');
  try{
    for(let i=st.uploaded.length;i<files.length;i++){
      const f=await shrink(files[i]),ext=f.type==='image/png'?'png':f.type==='image/webp'?'webp':f.type==='image/heic'?'heic':'jpg';
      const path=`${orderId}/${st.uuid}/${crypto.randomUUID()}.${ext}`;
      const up=await db.storage.from('garment-intake').upload(path,f,{contentType:f.type||'image/jpeg',upsert:false});
      if(up.error)throw up.error;st.uploaded.push(path)}
    const {error}=await db.rpc('register_garment',{p_order_id:orderId,p_uuid:st.uuid,p_category:panel.querySelector('.g-cat').value,p_color:panel.querySelector('.g-color').value,p_brand:panel.querySelector('.g-brand').value,p_condition:panel.querySelector('.g-cond').value,p_photos:st.uploaded});
    if(error)throw error;
    const gu=st.uuid;pending.delete(panel);toast(T('saved'));await load();
    prettyLater(st.uploaded,null,false);
    /* 🤖 beskriv tøjet ud fra fotoene (farve, mærke, pletter) – i baggrunden */
    if(db.functions)db.functions.invoke('describe-garment',{body:{uuid:gu}}).then(r=>{if(r&&r.data&&r.data.ok)load()}).catch(()=>{});
  }catch(err){btn.disabled=false;btn.textContent=T('retry');toast(T('save_err')+' '+(err.message||''),true)}
}

/* ---------- listen ---------- */
/* Codex runde 7: kun paid/partially_refunded = betalt (pending = kunden er i gang, failed = fejlet) */
const isPaidSt=s=>s==='paid'||s==='partially_refunded';
/* Codex 8: betalt OG intet restbeløb (driver_pay_state 'due' = der mangler penge) */
const fullyPaid=o=>isPaidSt(o.payment_status)&&!(PAYS[o.id]&&PAYS[o.id].state==='due');
const priveNo=o=>o.prive_id?(o.prive_members&&o.prive_members.bag_no)||'':'';
const priveBadge=n=>`<p class="paystate" style="display:inline-block;margin:6px 6px 2px 0;padding:5px 12px;border-radius:999px;font-weight:700;font-size:14px;background:#C9A45A;color:#071D32">${esc(T('pv_badge',{n:n||'–'}))}</p>`;
let PAYS={};function payBadge(o){if(o.prive_id)return priveBadge(priveNo(o));const p=PAYS[o.id];if(!p)return '';const kr=n=>new Intl.NumberFormat('da-DK').format(n||0)+' kr.';const M={pending:['pb_pend','wf'],failed:['pb_fail','bad'],prepaid:['pb_pre','ok'],paid_topup:['pb_top','ok'],pay_pickup:['pb_pick','wf'],due:['pb_due','bad'],weighed_unpaid:['pb_wun','wf'],unpaid:['pb_un','bad'],refunded:['pb_ref','soft']}[p.state];if(!M)return '';if(p.state==='pay_pickup'&&hasRug(o)&&!hasWF(o))M[0]='pb_meas';const c={ok:'background:#E3F4EC;color:#1E7A52',wf:'background:#FFF4DC;color:#7A5A12',bad:'background:#FDE8E8;color:#A33',soft:'background:#EEF1F4;color:#55606B'}[M[1]];return `<p class="paystate" style="display:inline-block;margin:6px 0 2px;padding:5px 10px;border-radius:999px;font-weight:700;font-size:14px;${c}">${esc(T(M[0],{n:kr(p.state==='due'?p.due:p.amount)}))}</p>`}
function draw(){
  const d=$('day').value,L=$('list');
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===tab)));
  if(tab==='report'){
    const m=d.slice(0,7),mine=f=>orders.filter(o=>o[f+'_by']===me.user_id&&(o[f+'_at']||'').slice(0,7)===m);
    const p=mine('picked_up'),v=mine('delivered'),day=orders.filter(o=>(o.delivered_at||'').slice(0,10)===d&&o.delivered_by===me.user_id).length+orders.filter(o=>(o.picked_up_at||'').slice(0,10)===d&&o.picked_up_by===me.user_id).length;
    L.innerHTML=`<div class="stop"><h2>${esc(T('report_h',{m:new Date(d+'T12:00').toLocaleDateString(LOC[LANG],{month:'long',year:'numeric'})}))}</h2><table><tr><td>${esc(T('r_picked'))}</td><td>${p.length}</td></tr><tr><td>${esc(T('r_deliv'))}</td><td>${v.length}</td></tr><tr><td>${esc(T('r_day'))}</td><td>${day}</td></tr></table></div>`;return}
  const isP=tab==='pickup';
  const list=orders.filter(o=>isP?!o.split_of&&o.pickup_date===d&&['ny','bekræftet','hentet'].includes(o.status):o.delivery_date===d&&['klar','leveret'].includes(o.status))
    .sort((a,b)=>loc(a).zone.localeCompare(loc(b).zone)||SLOTS.indexOf(isP?a.pickup_slot:a.delivery_slot)-SLOTS.indexOf(isP?b.pickup_slot:b.delivery_slot)||String(a.postcode).localeCompare(String(b.postcode)));
  // samme rækkefølge som «Næste stop»: tidsrum, så nærmeste stop (uden koordinater: postnummer)
  if(window.JDRoute){const r=JDRoute.order(list,o=>isP?o.pickup_slot:o.delivery_slot);list.length=0;list.push(...r)}
  const xl=xpList(d,isP)+skList(d,isP);if(!list.length){L.innerHTML=xl||`<p class="empty">${esc(T('no_stops'))}</p>`;return}
  const todo=list.filter(o=>isP?o.status!=='hentet':o.status!=='leveret');
  const route=todo.length?'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination='+encodeURIComponent(addr(todo[todo.length-1]))+(todo.length>1?'&waypoints='+encodeURIComponent(todo.slice(0,-1).slice(0,9).map(addr).join('|')):''):'';
  let z='';
  let n=0;L.innerHTML=xl+(route?`<a class="route" href="${esc(route)}" target="_blank" rel="noopener">${esc(T('route',{n:todo.length}))}</a>`:'')+list.map(o=>{
    const done=isP?o.status==='hentet':o.status==='leveret';
    const zh=loc(o).zone!==z?(z=loc(o).zone,`<p class="zone">${esc(z)}</p>`):'';
    const when=isP?o.pickup_slot:o.delivery_slot,at=isP?o.picked_up_at:o.delivered_at;
    return zh+`<article class="stop ${done?'done':''}" data-id="${Number(o.id)}">
      <span class="t">${done?'':`<b class="sn">${++n}</b> `}<bdi dir="ltr">${esc(when||'')}</bdi></span> · #${Number(o.id)}
      <h2>${esc(o.name)}</h2><p>${esc(addr(o))}</p>${payBadge(o)}
      ${(o.customer_place||o.customer_place_photo)&&['ny','bekræftet','klar'].includes(o.status)?`<p class="note ff">📍 Ikke hjemme${o.customer_place?': '+esc(o.customer_place):''}${o.customer_place_photo&&o.status!=='klar'?` <button type="button" class="btn line sm" data-pp="${esc(o.customer_place_photo)}">📷 Se billede</button>`:''}</p>`:''}${o.note?`<p class="note">${esc(o.note)}</p>`:''}${o.expert?`<p class="note">${esc(T('expert'))}</p>`:''}${o.donate?`<p class="note">${esc(T('donate'))}</p>`:''}${o.fragrance_free?`<p class="note ff">${esc(T('ff_badge'))}</p>`:''}${!isP&&pockets[o.id]&&!pockets[o.id].returned_at?`<p class="note"><b>${esc(T('pk_badge'))}</b></p>`:''}
      <div class="acts"><a href="tel:${esc(o.phone)}">${esc(T('ring'))}</a><a href="${esc(mapUrl(o))}" target="_blank" rel="noopener">${esc(T('map'))}</a>
      ${done?`<p style="grid-column:1/-1;text-align:center;color:var(--soft)">✓ ${esc(T(isP?'picked':'delivered'))} ${at?esc(tm(at)):''}${isP?' · '+docsOf(o.id).length+' '+esc(T('reg_count')):''}</p>`:`<button class="go" type="button" data-a="${isP?'picked_up':'delivered'}" ${isP&&docsOf(o.id).length<needOf(o)?`disabled title="${esc(T('reg_first'))}"`:''}${!isP&&allOf(o.id).some(g=>g.status!=='delivered')?`disabled title="${esc(T('scan_first'))}"`:''}>${esc(T(isP?'mark_pick':'mark_del'))}</button>`}</div>
      ${isP&&['ny','bekræftet','hentet'].includes(o.status)&&!o.paid&&!o.prive_id?JDItems.html(o,services,{addOnly:true}):''}
      ${isP?stainHtml(o):''}${isP&&!done?docsPanel(o):''}${!isP&&!done?deliverPanel(o):''}</article>`}).join('');
  JDItems.attach(L,db,async id=>{JDItems.reset(id);await load()},toast);
  if(!isP)document.querySelectorAll('[data-deliver]').forEach(sec=>{const id=+sec.dataset.deliver;
    JDScan.attach(sec.querySelector('.dscan'),async code=>{const r=sec.querySelector('.dres');
      const {data,error}=await db.rpc('scan_garment',{p_code:code,p_event:'delivered',p_order_id:id});
      if(error){r.textContent=T('err')+' '+error.message;return}
      if(!data.ok){if(navigator.vibrate)navigator.vibrate([200,100,200]);r.textContent=data.reason==='wrong_order'?T('wrong_order',{c:data.code,t:data.tracking}):data.reason==='not_packed'?T('not_packed',{c:data.code}):data.reason==='unknown'?T('unknown',{c:data.code}):T('not_allowed');return}
      toast('✓ '+data.code+' ('+data.order_done+'/'+data.order_total+')');await load()},{label:T('scan_label'),autofocus:false})})
}
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.t!==tab){tab=b.dataset.t;hist(true);draw();window.scrollTo(0,0)}});
$('day').addEventListener('change',draw);
$('reload').addEventListener('click',()=>{load();work();flush();phFlush()});
$('lang').addEventListener('change',e=>setLang(e.target.value));
document.querySelectorAll('.langs button').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.lang)));

/* ---------- hent / aflever ---------- */
async function mark(id,action){
  const r=await rpc('driver_update',{p_id:id,p_action:action},{queue:true});
  if(r.error){toast(/JD:notscanned/.test(r.error.message)?T('e_notscanned'):/JD:nodocs/.test(r.error.message)?T('e_nodocs'):/JD:state/.test(r.error.message)?T('e_state'):T('e_generic'),true);return false}
  const o=orders.find(x=>x.id===id);if(o){o.status=action==='picked_up'?'hentet':'leveret';o[action==='picked_up'?'picked_up_at':'delivered_at']=new Date().toISOString()}
  toast(T(action==='picked_up'?'t_picked':'t_deliv'));ping(action==='picked_up'?'pickup':'delivery',id);
  if(!r.queued)await load();else{draw();drawNext();drawWork();flowRender()}return true}
let dPhotoFile=null;
function deliverSheet(id){dPhotoFile=null;
  sheet(`<h2>${esc(T('d_h'))}</h2><div class="big2"><button class="big" type="button" id="dlvSelf">${esc(T('d_self'))}</button><button class="big line" type="button" id="dlvOther">${esc(T('d_other'))}</button></div>
  <div id="dlvMore" hidden class="big2"><label>${esc(T('d_where'))}<textarea id="dlvWhere" maxlength="300"></textarea></label>
  <label for="dPhoto" class="big line" style="display:flex;align-items:center;justify-content:center" id="dlvPh">${esc(T('d_photo'))}</label><img class="kprev" id="dlvPrev" alt="" hidden>
  <button class="big" type="button" id="dlvSave">${esc(T('d_ok'))}</button></div>
  <button class="big line" type="button" id="dlvX">${esc(T('d_cancel'))}</button>`);
  $('dlvX').onclick=closeSheet;
  $('dlvSelf').onclick=async e=>{e.target.disabled=true;closeSheet();await mark(id,'delivered')};
  $('dlvOther').onclick=()=>{$('dlvMore').hidden=false;$('dlvOther').hidden=true;$('dlvSelf').hidden=true;$('dlvWhere').focus()};
  $('dlvSave').onclick=async e=>{const note=$('dlvWhere').value.trim();if(!note){toast(T('d_where_need'),true);return}e.target.disabled=true;e.target.textContent=T('saving');
    let path=null,dataUrl=null;
    if(dPhotoFile){const f=await shrink(dPhotoFile,1400);path=`${id}/levering/${crypto.randomUUID()}.jpg`;
      try{const up=await db.storage.from('garment-intake').upload(path,f,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error}
      catch(err){if(isNet(err))dataUrl=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)});else path=null}}
    closeSheet();
    if(!(await mark(id,'delivered')))return;
    if(dataUrl){const q=qGet();q.push({fn:'driver_delivery_proof',args:{p_id:id,p_note:note,p_photo:path},photo:dataUrl,path,at:new Date().toISOString()});qSet(q)}
    else await rpc('driver_delivery_proof',{p_id:id,p_note:note,p_photo:path},{queue:true})}}
$('dPhoto').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(!f)return;dPhotoFile=f;const im=$('dlvPrev');if(im){im.src=URL.createObjectURL(f);im.hidden=false;$('dlvPh').textContent=T('d_photo_ok')}});
$('list').addEventListener('change',e=>{const gt=e.target.closest('.g-tag');if(gt){const v=gt.value.trim(),t=tagNorm(v);if(v&&!t){toast(T('t_need'),true);return}
    saveTag(gt.dataset.u,t).then(ok=>{if(ok)load();else gt.value=(garments.find(g=>g.garment_uuid===gt.dataset.u)||{}).tag_no||''}).catch(err=>toast(T('save_err')+' '+(err.message||''),true));return}
  const qp=e.target.closest('.q-photo');if(qp){const f=qp.files[0];qp.value='';if(f)quickPhoto(+qp.closest('[data-docs]').dataset.docs,f,qp.closest('.cam'));return}
  const f=e.target.closest('.g-photos');if(!f)return;const p=f.closest('[data-docs]');pending.delete(p);
  p.querySelector('.prev').replaceChildren(...[...f.files].slice(0,5).map(x=>{const i=document.createElement('img');i.alt='';i.src=URL.createObjectURL(x);return i}))});
$('list').addEventListener('click',async e=>{const qc=e.target.closest('[data-qcat]');if(qc){const sec=qc.closest('[data-docs]');pickCat.set(+sec.dataset.docs,qc.dataset.qcat);sec.querySelectorAll('[data-qcat]').forEach(b=>b.setAttribute('aria-pressed',String(b===qc)));return}
  const sg=e.target.closest('button[data-savegarment]');if(sg){await saveGarment(+sg.dataset.savegarment,sg);return}
  const b=e.target.closest('button[data-a]');if(!b)return;const id=+b.closest('[data-id]').dataset.id;
  if(b.dataset.a==='delivered'){deliverSheet(id);return}
  b.disabled=true;b.textContent=T('saving');if(!(await mark(id,b.dataset.a))){b.disabled=false;b.textContent=T('retry')}});

/* ---------- arbejdstid og kørebog ---------- */
const hmin=m=>Math.floor(m/60)+' '+T('h')+' '+String(m%60).padStart(2,'0')+' '+T('min');
setInterval(()=>{if(me&&wst&&wst.open&&!wst.paused&&document.visibilityState==='visible')work()},60000); // v12.99: tiden tæller live
let stopping=false;
async function autoStop(){if(stopping||!wst||!wst.open)return;stopping=true;try{await ping('stop');const {error}=await db.rpc('time_punch',{p_action:'stop'});if(!error)await work()}catch(_){}stopping=false}
async function work(){const {data,error}=await db.rpc('time_status');if(error){$('work').hidden=true;return}wst=data;drawWork();
  if(wst.open&&!wst.paused)ping()}
function drawWork(){const w=$('work');if(!wst){w.hidden=true;return}w.hidden=false;const data=wst,k=data.km;
  $('gps').hidden=!(data.open&&!data.paused);$('gps').textContent=T('gps');
  const left=todays().length,doneToday=orders.some(o=>(o.picked_up_by===me.user_id&&iso(new Date(o.picked_up_at||0))===today())||(o.delivered_by===me.user_id&&iso(new Date(o.delivered_at||0))===today()))||xps.some(x=>x.delivered_at&&iso(new Date(x.delivered_at))===today());
  w.innerHTML=`<div class="st"><b>⏱ ${esc(T(data.open?(data.paused?'w_paused':'w_on'):'w_title'))}</b><span>${data.open?esc(T('w_started',{t:tm(data.started_at)}))+' · ':''}${esc(T('w_today',{h:hmin(data.today_min||0)}))}</span></div>
  ${data.open&&!data.paused&&!left&&doneToday?`<p class="done-all">${esc(T('all_done'))}</p>`:''}
  <div class="wb">${!data.open?`<button type="button" class="go" data-w="start">${esc(T('start'))}</button>`:data.paused?`<button type="button" class="go" data-w="resume">${esc(T('resume'))}</button>${isReady()?'':`<button type="button" class="stop2" data-w="stop" style="grid-column:1/-1">${esc(T('stop'))}</button>`}`:(isReady()?`<button type="button" data-w="pause" style="grid-column:1/-1">${esc(T('pause'))}</button>`:`<button type="button" data-w="pause">${esc(T('pause'))}</button><button type="button" class="stop2" data-w="stop">${esc(T('stop'))}</button>`)}</div>`}
$('work').addEventListener('click',async e=>{const b=e.target.closest('[data-w]');if(!b)return;const a=b.dataset.w;
  if(a==='stop'&&!confirm(T('stop_q')))return;
  if(a==='start')await gpsInfo();
  b.disabled=true;
  if(a==='stop')await ping('stop');
  const {error}=await db.rpc('time_punch',{p_action:a});if(error){toast(T('e_generic'),true);b.disabled=false;return}
  toast(T({start:'t_start',pause:'t_pause',resume:'t_resume',stop:'t_stop'}[a]));await work();if(a==='start')ping('start')});
$('work').addEventListener('submit',async e=>{const f=e.target.closest('form[data-km]');if(!f)return;e.preventDefault();const v=parseInt(String(f.querySelector('input').value).replace(/\D/g,''),10);
  if(!(v>=0)){toast(T('km_enter'),true);return}
  if(f.dataset.km==='end'&&wst&&wst.km&&v<wst.km.km_start){toast(T('km_low',{s:wst.km.km_start}),true);return}
  const r=f.dataset.km==='start'?await db.from('mileage').insert({user_id:me.user_id,km_start:v}):await db.from('mileage').update({km_end:v}).eq('id',+f.dataset.id);
  if(r.error){toast(/check/.test(r.error.message)?T('km_bad'):T('e_generic'),true);return}toast(T('km_saved'));await work()});

/* ---------- kvittering (chaufføren kan kun sende – aldrig se bilag) ---------- */
let kFile=null;
/* Telefonens tilbage-knap: lukker et åbent vindue (sheet) eller går til forrige fane – kun på startfanen lukkes appen */
let sheetPushed=false,pendingBack=0,wantPush=false;
const hState=()=>({jd:1,tab});
function hist(push){try{history[push?'pushState':'replaceState'](hState(),'',location.pathname)}catch(e){}}
function sheet(html){$('sheetIn').innerHTML=html;$('sheet').hidden=false;
  if(!sheetPushed){if(pendingBack)wantPush=true;else{try{history.pushState({jd:1,tab,sheet:1},'',location.pathname);sheetPushed=true}catch(e){}}}}
function closeSheet(){$('sheet').hidden=true;$('sheetIn').innerHTML='';wantPush=false;
  if(sheetPushed){sheetPushed=false;pendingBack++;try{history.back()}catch(e){pendingBack--}}}
window.addEventListener('popstate',e=>{
  if(pendingBack){pendingBack--;if(wantPush&&!$('sheet').hidden){wantPush=false;try{history.pushState({jd:1,tab,sheet:1},'',location.pathname);sheetPushed=true}catch(_){}}return}
  if(!$('sheet').hidden){sheetPushed=false;$('sheet').hidden=true;$('sheetIn').innerHTML='';return}
  if(flow){flowPushed=false;flowHide();return}
  const st=e.state;if(st&&st.jd&&st.tab&&st.tab!==tab){tab=st.tab;draw();window.scrollTo(0,0)}});
$('sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sheet').hidden)closeSheet()});
function kSheet(){kFile=null;const c=T('k_cat');
  sheet(`<h2>${esc(T('k_h'))}</h2>
  <div class="pick3"><label for="kCam">📷<span>${esc(T('cam'))}</span></label><label for="kImg">🖼<span>${esc(T('img'))}</span></label><label for="kFile">📄<span>${esc(T('file'))}</span></label></div>
  <div id="kPrev"></div>
  <label>${esc(T('k_type'))}<select id="kCat">${Object.entries(c).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
  <label>${esc(T('k_amount'))}<input id="kAmt" inputmode="decimal" dir="ltr"></label>
  <label>${esc(T('k_date'))}<input id="kDate" type="date" value="${today()}" dir="ltr"></label>
  <div class="seg" role="radiogroup" aria-label="${esc(T('k_paid'))}"><span style="font-size:14px;color:var(--soft)">${esc(T('k_paid'))}</span>
    <label><input type="radio" name="kPaid" value="firma" checked> ${esc(T('k_firma'))}</label><label><input type="radio" name="kPaid" value="egne"> ${esc(T('k_egne'))}</label></div>
  <label>${esc(T('k_note'))}<input id="kNote" maxlength="200"></label>
  <button class="big" type="button" id="kSend">${esc(T('k_send'))}</button><button class="big line" type="button" id="kX">${esc(T('k_close'))}</button>`);
  $('kX').onclick=closeSheet;$('kSend').onclick=kSend}
$('kbtn').addEventListener('click',kSheet);
['kCam','kImg','kFile'].forEach(id=>$(id).addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(!f)return;kFile=f;
  const p=$('kPrev');if(p)p.innerHTML=f.type.startsWith('image/')?`<img class="kprev" src="${URL.createObjectURL(f)}" alt="">`:`<p>📄 ${esc(f.name)}</p>`;const a=$('kAmt');if(a)a.focus()}));
async function kSend(){const btn=$('kSend');if(!kFile){toast(T('k_pick'),true);return}
  const am=Number(String($('kAmt').value).replace(/\s/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'));if(!(am>0)){toast(T('k_amt'),true);$('kAmt').focus();return}
  if(!navigator.onLine){toast(T('k_offline'),true);return}
  btn.disabled=true;btn.textContent=T('saving');
  const date=$('kDate').value||today(),f=kFile.type.startsWith('image/')?await shrink(kFile,2000):kFile;
  const ext=f.type==='application/pdf'?'pdf':f.type==='image/png'?'png':f.type==='image/webp'?'webp':f.type==='image/heic'?'heic':'jpg';
  const path=date.slice(0,7)+'/d-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;
  const up=await db.storage.from('bilag').upload(path,f,{contentType:f.type||'image/jpeg',upsert:false});
  if(up.error){btn.disabled=false;btn.textContent=T('k_send');toast(isNet(up.error)?T('k_offline'):T('e_generic'),true);return}
  // kun insert – chaufføren har ikke lov at læse bilag, derfor ingen .select()
  const {error}=await db.from('bilag').insert({bilag_date:date,category:$('kCat').value,amount:Math.round(am*100)/100,vat:$('kCat').value==='andet'?null:Math.round(am*20)/100,
    paid_by:document.querySelector('input[name=kPaid]:checked').value,note:$('kNote').value.trim()||null,file_path:path,file_name:String(kFile.name||'').slice(0,200),file_type:f.type||'image/jpeg',created_by:me.user_id});
  if(error){btn.disabled=false;btn.textContent=T('k_send');toast(T('e_generic'),true);return}
  closeSheet();toast(T('k_sent'))}

$('out').addEventListener('click',async()=>{await db.auth.signOut();location.reload()});
$('login').addEventListener('submit',async e=>{e.preventDefault();$('lmsg').textContent='';const {error}=await db.auth.signInWithPassword({email:$('em').value.trim(),password:$('pw').value});if(error){$('lmsg').textContent=T('bad_login');return}$('login').hidden=true;start()});
start();
})();

/* v12.92: kundens billede af posen («Ikke hjemme?») – privat bucket, signeret link i 10 min. */
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-pp]');if(!b)return;e.preventDefault();e.stopPropagation();
  try{const r=await db.storage.from('customer-place').createSignedUrl(b.dataset.pp,600);if(r.error)throw r.error;window.open(r.data.signedUrl,'_blank')}catch(_){alert('Billedet kunne ikke åbnes.')}},true);
