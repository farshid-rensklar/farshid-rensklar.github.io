/* v12.54 (Farshid «بزن» 6. dec): renseriets egne mærker.
   På renseriet tager chaufføren ÉT foto pr. stykke med JustDry-mærket og renseriets mærke side om side.
   Appen læser begge koder i fotoet (BarcodeDetector), gemmer fotoet i <ordre>/renseri/<uuid>.jpg og kobler dem
   (RPC driver_link_partner). Kan en kode ikke læses → bip + vælg stykket / skriv renseriets nummer selv.
   Renseriet scanner senere sit EGET mærke i renseri.html. Bruger window.JDDRV fra driver.js (db, T, toast, esc, orders). */
(()=>{
const I={
  da:{rl_btn:'🏷 Kobl renseriets mærker',rl_h:'🏷 Renseriets mærker',rl_p:'Læg JustDry-mærket og renseriets mærke ved siden af hinanden – tag ét billede pr. stykke.',
    rl_cam:'📷 Tag billede (begge mærker)',rl_n:'{n} af {t} koblet',rl_ok:'✓ {c} ↔ {p}',rl_none:'Ingen stykker at koble lige nu.',rl_close:'Luk',
    rl_miss:'Kunne ikke læse begge mærker. Vælg stykket og skriv renseriets nummer.',rl_pick:'Stykke',rl_num:'Renseriets nummer',rl_save:'Gem',rl_again:'📷 Prøv billedet igen',
    rl_taken:'Det nummer hører allerede til {o}',rl_state:'Stykket er allerede klar/afleveret',rl_err:'Kunne ikke gemme – prøv igen',rl_nodet:'Telefonen kan ikke læse stregkoder i billeder – skriv nummeret.',rl_up:'Gemmer …'},
  en:{rl_btn:'🏷 Link the cleaner\'s tags',rl_h:'🏷 Cleaner\'s tags',rl_p:'Put the JustDry tag and the cleaner\'s tag side by side – one photo per piece.',
    rl_cam:'📷 Take photo (both tags)',rl_n:'{n} of {t} linked',rl_ok:'✓ {c} ↔ {p}',rl_none:'Nothing to link right now.',rl_close:'Close',
    rl_miss:'Could not read both tags. Choose the piece and type the cleaner\'s number.',rl_pick:'Piece',rl_num:'Cleaner\'s number',rl_save:'Save',rl_again:'📷 Retake photo',
    rl_taken:'That number already belongs to {o}',rl_state:'This piece is already ready/delivered',rl_err:'Could not save – try again',rl_nodet:'This phone cannot read barcodes in photos – type the number.',rl_up:'Saving …'},
  fa:{rl_btn:'🏷 وصل کردن برچسب‌های خشکشویی',rl_h:'🏷 برچسب‌های خشکشویی',rl_p:'برچسب JustDry و برچسب خشکشویی را کنار هم بگذار – برای هر لباس یک عکس.',
    rl_cam:'📷 عکس بگیر (هر دو برچسب)',rl_n:'{n} از {t} وصل شد',rl_ok:'✓ {c} ↔ {p}',rl_none:'فعلاً چیزی برای وصل کردن نیست.',rl_close:'بستن',
    rl_miss:'هر دو برچسب خوانده نشد. لباس را انتخاب کن و شمارهٔ خشکشویی را بنویس.',rl_pick:'لباس',rl_num:'شمارهٔ خشکشویی',rl_save:'ذخیره',rl_again:'📷 دوباره عکس بگیر',
    rl_taken:'این شماره مال {o} است',rl_state:'این لباس قبلاً آماده/تحویل شده',rl_err:'ذخیره نشد – دوباره امتحان کن',rl_nodet:'این گوشی بارکد را در عکس نمی‌خواند – شماره را بنویس.',rl_up:'در حال ذخیره …'}};
if(window.JD_DRV_I18N)for(const l in I)Object.assign(window.JD_DRV_I18N[l]=window.JD_DRV_I18N[l]||{},I[l]);
const JD=/JD-\d{5}-[0-9A-F]{6}/i;
const FORMATS=['qr_code','code_128','code_39','code_93','codabar','ean_13','ean_8','itf','upc_a','upc_e','data_matrix','pdf417','aztec'];
let det=null,detTried=false;
async function detector(){if(detTried)return det;detTried=true;if(!('BarcodeDetector' in window))return null;
  try{let f=FORMATS;try{f=(await BarcodeDetector.getSupportedFormats()).filter(x=>FORMATS.includes(x))}catch(_){}det=new BarcodeDetector({formats:f.length?f:['qr_code']})}catch(_){det=null}return det}
function beep(ok){try{const a=new (window.AudioContext||window.webkitAudioContext)(),t=a.currentTime;(ok?[[880,0],[1320,.14]]:[[230,0],[170,.24]]).forEach(([f,d])=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.type=ok?'sine':'square';g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(ok?.3:.15,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.2);o.connect(g);g.connect(a.destination);o.start(t+d);o.stop(t+d+.22)})}catch(_){}
  try{navigator.vibrate&&navigator.vibrate(ok?90:[220,120,220])}catch(_){}}
function small(file,max=1600){return new Promise(res=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b||file),'image/jpeg',.85)};img.onerror=()=>res(file);img.src=u})}
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16));
// koderne i ét billede: JustDry-koden og renseriets kode
async function readCodes(file){const d=await detector();if(!d)return {nodet:true,codes:[]};
  let vals=[];try{const bm=await createImageBitmap(file);vals=(await d.detect(bm)).map(x=>String(x.rawValue||'').trim()).filter(Boolean)}catch(_){}
  const jd=(vals.map(v=>(v.match(JD)||[])[0]).find(Boolean)||'').toUpperCase(),other=vals.find(v=>!JD.test(v))||'';
  return {jd,other,codes:vals}}

let st=null; // {list, pending:{file, jd, other}}
async function loadList(){const X=window.JDDRV,ids=(X.orders()||[]).filter(o=>['hentet','i rens'].includes(o.status)).map(o=>o.id);
  if(!ids.length)return [];const r=await X.db.from('garments').select('id,order_id,garment_code,category,status,partner_code').in('order_id',ids).order('id');
  return (r.data||[]).filter(g=>!['packed','out_for_delivery','delivered'].includes(g.status))}
function ov(){let o=document.getElementById('rlOv');if(!o){o=document.createElement('div');o.id='rlOv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.style.cssText='position:fixed;inset:0;z-index:60;background:#071D32;color:#fff;overflow:auto;padding:16px 16px 40px';document.body.append(o);
  o.addEventListener('click',onClick);o.addEventListener('change',onChange)}return o}
function draw(msg,bad){const X=window.JDDRV,T=X.T,e=X.esc,L=st.list,done=L.filter(g=>g.partner_code).length,o=ov();
  const pd=st.pending;o.innerHTML=`<div style="max-width:560px;margin:0 auto;display:grid;gap:14px">
  <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:22px">${e(T('rl_h'))}</h2><button type="button" data-rl="close" style="min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #3a5a7a;background:transparent;color:#fff">${e(T('rl_close'))}</button></div>
  <p style="margin:0;color:#C9D3DD">${e(T('rl_p'))}</p>
  ${L.length?`<div style="font-weight:800;color:#E9CC88;font-size:18px">${e(T('rl_n',{n:done,t:L.length}))}</div>`:`<p>${e(T('rl_none'))}</p>`}
  ${msg?`<div role="status" style="padding:12px 14px;border-radius:12px;font-weight:700;background:${bad?'#7a1f1a':'#1E7A52'}">${e(msg)}</div>`:''}
  ${L.length?`<label style="display:flex;align-items:center;justify-content:center;min-height:72px;border-radius:16px;background:#C9A45A;color:#071D32;font-weight:800;font-size:21px;cursor:pointer">${e(T(pd?'rl_again':'rl_cam'))}<input type="file" accept="image/*" capture="environment" data-rl="file" hidden></label>`:''}
  ${pd?`<div style="background:#0C2A45;border:1px solid #3a5a7a;border-radius:14px;padding:14px;display:grid;gap:10px">
    <p style="margin:0">${e(pd.nodet?T('rl_nodet'):T('rl_miss'))}</p>
    <label>${e(T('rl_pick'))}<select data-rl="g" style="width:100%;min-height:50px;font-size:18px;border-radius:10px;margin-top:4px">${L.map(g=>`<option value="${e(g.garment_code)}" ${g.garment_code===pd.jd?'selected':''}>${e(g.garment_code)}${g.partner_code?' ✓ '+e(g.partner_code):''}</option>`).join('')}</select></label>
    <label>${e(T('rl_num'))}<input data-rl="num" value="${e(pd.other||'')}" autocomplete="off" style="width:100%;min-height:50px;font-size:20px;border-radius:10px;margin-top:4px;padding:0 12px"></label>
    <button type="button" data-rl="save" style="min-height:56px;border-radius:14px;border:0;background:#1E7A52;color:#fff;font-weight:800;font-size:19px">${e(T('rl_save'))}</button></div>`:''}
  <ul style="list-style:none;margin:0;padding:0;display:grid;gap:6px">${L.map(g=>`<li style="display:flex;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:10px;background:${g.partner_code?'#123d2b':'#0C2A45'}"><b dir="ltr">${e(g.garment_code)}</b><span dir="ltr">${g.partner_code?'✓ '+e(g.partner_code):'○'}</span></li>`).join('')}</ul></div>`}
async function link(code,partner,file){const X=window.JDDRV,T=X.T,g=st.list.find(x=>x.garment_code===code);if(!g)return {err:T('rl_err')};
  let path=null;if(file){try{const b=await small(file),p=g.order_id+'/renseri/'+uuid()+'.jpg',up=await X.db.storage.from('garment-intake').upload(p,b,{contentType:'image/jpeg',upsert:false});if(!up.error)path=p}catch(_){}}
  const r=await X.db.rpc('driver_link_partner',{p_code:code,p_partner:partner,p_photo:path});
  if(r.error){const m=r.error.message||'';return {err:/JD:state/.test(m)?T('rl_state'):T('rl_err')}}
  if(r.data&&r.data.reason==='taken')return {err:T('rl_taken',{o:r.data.other})};
  g.partner_code=r.data.partner;return {ok:T('rl_ok',{c:code,p:r.data.partner})}}
async function onChange(e){const t=e.target;if(t.dataset.rl!=='file')return;const f=t.files&&t.files[0];t.value='';if(!f)return;
  draw(window.JDDRV.T('rl_up'));const c=await readCodes(f);
  if(c.jd&&c.other&&st.list.some(g=>g.garment_code===c.jd)){const r=await link(c.jd,c.other,f);st.pending=r.err?{file:f,jd:c.jd,other:c.other}:null;beep(!r.err);draw(r.ok||r.err,!!r.err);return}
  beep(false);st.pending={file:f,jd:c.jd,other:c.other,nodet:c.nodet};draw()}
async function onClick(e){const b=e.target.closest('[data-rl]');if(!b)return;const a=b.dataset.rl;
  if(a==='close'){const o=document.getElementById('rlOv');if(o)o.remove();document.body.style.overflow='';st=null;return}
  if(a==='save'){const o=ov(),code=o.querySelector('[data-rl=g]').value,num=o.querySelector('[data-rl=num]').value.trim();if(!num){o.querySelector('[data-rl=num]').focus();return}
    b.disabled=true;const r=await link(code,num,st.pending&&st.pending.file);if(!r.err)st.pending=null;beep(!r.err);draw(r.ok||r.err,!!r.err)}}
async function open(){if(!window.JDDRV)return;st={list:[],pending:null};document.body.style.overflow='hidden';draw(window.JDDRV.T('rl_up'));st.list=await loadList();draw();detector()}
document.addEventListener('click',e=>{if(e.target.closest('[data-rlink]')){e.preventDefault();e.stopPropagation();open()}},true);
window.JDRLink={open,readCodes};
})();
