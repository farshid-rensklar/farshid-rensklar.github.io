/* v12.58: 📸 Galleri – Stjerne Skrædderi i Admin (kun admin).
   Alle fotos fra fars tablet: før (sk_items.photo_path/extra_paths), undervejs, efter og ved udlevering (sk_photos).
   ⭐ «Til reklame» (sk_mkt) kun hvis kunden har sagt ja (sk_orders.mkt_ok; med ansigt kræver også mkt_face_ok).
   Mærkevarer først (kendteste mærke først), derefter nyeste. «⬇ Hent ⭐» = ZIP med de udvalgte. */
(function(){
const G={};let C=null;
const S={loaded:false,loading:false,err:'',orders:[],items:[],photos:[],stars:new Set(),phase:'alle',month:'alle',only:'samtykke',urls:(()=>{const m=new Map(),t=new Map(),H=m.has.bind(m),S=m.set.bind(m);m.has=k=>H(k)&&Date.now()-t.get(k)<3e6;m.set=(k,v)=>{t.set(k,Date.now());Promise.resolve(v).then(u=>{if(!u)m.delete(k)});return S(k,v)};return m})(),busy:false};
const BRANDS=['Louis Vuitton','Gucci','Chanel','Prada','Burberry','Moncler','Canada Goose','Max Mara','Mulberry','Hugo Boss','Ralph Lauren','Barbour','Diesel',"Levi's",'Ferrari','Patagonia'];
const PH={foer:'Før',undervejs:'Undervejs',efter:'Efter',udlevering:'Udlevering'};
const e=s=>C.esc(s);
const rank=b=>{if(!b)return 999;const i=BRANDS.findIndex(x=>x.toLowerCase()===String(b).toLowerCase());return i<0?BRANDS.length:i};
const slug=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'toej';

async function load(){if(S.loading)return;S.loading=true;S.err='';let r;
  try{r=await Promise.all([C.db.from('sk_orders').select('id,code,name,status,created_at,mkt_ok,mkt_face_ok').order('id',{ascending:false}).limit(3000),
    C.db.from('sk_items').select('id,order_id,kind,brand,photo_path,extra_paths,created_at').order('id',{ascending:false}).limit(10000),
    C.db.from('sk_photos').select('*').order('id',{ascending:false}).limit(10000),C.db.from('sk_mkt').select('path')])}catch(x){r=[{error:{message:x.message}}]}
  S.loading=false;const er=r.find(x=>x&&x.error);
  if(er){S.err=C.friendly(er.error.message)}else{S.orders=r[0].data||[];S.items=r[1].data||[];S.photos=r[2].data||[];S.stars=new Set((r[3].data||[]).map(x=>x.path));S.loaded=true}
  C.rerender()}
G.init=c=>{C=c};
G.reset=()=>{S.loaded=false};

function all(){const O=new Map(S.orders.map(o=>[o.id,o])),L=[];
  for(const i of S.items){const o=O.get(i.order_id);if(!o)continue;[i.photo_path,...(i.extra_paths||[])].filter(Boolean).forEach((p,n)=>L.push({path:p,phase:'foer',o,item:i,brand:i.brand,face:false,at:i.created_at,n}))}
  for(const p of S.photos){const o=O.get(p.order_id);if(!o)continue;const it=S.items.filter(i=>i.order_id===o.id),br=(it.find(i=>i.brand)||{}).brand;L.push({path:p.path,phase:p.phase,o,item:null,brand:br,face:p.face,at:p.created_at,n:0})}
  return L}
const allowed=x=>x.o.mkt_ok&&(!x.face||x.o.mkt_face_ok);
function shown(){return all().filter(x=>(S.phase==='alle'||x.phase===S.phase)&&(S.month==='alle'||String(x.at).slice(0,7)===S.month)&&(S.only==='alle'||(S.only==='samtykke'?allowed(x):S.stars.has(x.path))))
  .sort((a,b)=>rank(a.brand)-rank(b.brand)||String(b.at).localeCompare(String(a.at)))}
function months(){return [...new Set(all().map(x=>String(x.at).slice(0,7)))].sort().reverse()}

G.html=()=>{if(!S.loaded&&!S.loading)load();
  let h=`<h3 style="margin:14px 0 4px">📸 Galleri – fotos til reklame</h3><p class="hint" style="margin:0 0 10px">Fars fotos fra tabletten: før, undervejs, efter og ved udlevering. Tryk ⭐ på de bedste – kun fotos hvor kunden har sagt ja. Mærkevarer står først. Tjek altid at der ikke ses navn, telefonnummer eller adresse.</p>`;
  if(S.err)return h+`<p class="msg err">Kunne ikke hente: ${e(S.err)}</p>`;
  if(!S.loaded)return h+'<p class="hint">Henter …</p>';
  const L=shown(),nStar=all().filter(x=>S.stars.has(x.path)).length,pill=(k,v,l)=>`<button type="button" class="${S[k]===v?'on':''}" data-sk="g-f" data-k="${k}" data-v="${e(v)}">${l}</button>`;
  h+=`<div class="skf">${pill('only','samtykke','✓ Må bruges')}${pill('only','stjerne','⭐ Udvalgte ('+nStar+')')}${pill('only','alle','Alle')}</div>
  <div class="skf">${pill('phase','alle','Alle faser')}${Object.entries(PH).map(([k,v])=>pill('phase',k,v)).join('')}</div>
  <div class="skf">${pill('month','alle','Alle måneder')}${months().map(m=>pill('month',m,new Date(m+'-15').toLocaleDateString('da-DK',{month:'short',year:'numeric'}))).join('')}</div>
  ${nStar?`<p><button class="btn sm" type="button" data-sk="g-zip" ${S.busy?'disabled':''}>${S.busy?'Pakker …':`⬇ Hent ⭐ udvalgte (${nStar}) som ZIP`}</button></p>`:''}`;
  if(!L.length)return h+`<p class="hint">${S.only==='samtykke'?'Ingen fotos med kundens ja endnu. Far spørger kunden på tabletten («Billeder af dit tøj»).':'Ingen fotos her.'}</p>`;
  return h+`<div class="skg">${L.map(x=>{const ok=allowed(x),st=S.stars.has(x.path);return `<figure class="${ok?'':'no'}"><img data-skp="${e(x.path)}" alt="" data-sk="g-big">
    <figcaption><b>${x.brand?e(x.brand):'<span class="hint">uden mærke</span>'}</b><span>${PH[x.phase]}${x.face?' · 👤 med kunden':''}</span><span class="hint">${e(x.o.code)} · ${new Date(x.at).toLocaleDateString('da-DK',{day:'numeric',month:'short'})}</span>
    <span class="skgb">${ok?`<button type="button" class="btn ${st?'':'line'} sm" data-sk="g-star" data-p="${e(x.path)}" data-o="${x.o.id}">${st?'⭐ Udvalgt':'☆ Til reklame'}</button>`:`<span class="skc" style="background:#55606E">${x.o.mkt_ok?'Intet ja til ansigt':'Kunden sagde nej'}</span>`}${x.item?`<button type="button" class="btn line sm" data-sk="g-brand" data-i="${x.item.id}">Mærke</button>`:''}</span></figcaption></figure>`}).join('')}</div>`};

G.after=root=>{root.querySelectorAll('img[data-skp]:not([src])').forEach(im=>{const p=im.dataset.skp;if(!S.urls.has(p))S.urls.set(p,C.db.storage.from('skraedder').createSignedUrl(p,3600).then(r=>r&&r.data&&r.data.signedUrl||'').catch(()=>''));S.urls.get(p).then(u=>{if(u)im.src=u})})};

const sign=p=>{if(!S.urls.has(p))S.urls.set(p,C.db.storage.from('skraedder').createSignedUrl(p,3600).then(r=>r&&r.data&&r.data.signedUrl||'').catch(()=>''));return S.urls.get(p)};
G.click=async b=>{const a=b.dataset.sk;
  if(a==='g-f'){S[b.dataset.k]=b.dataset.v;C.rerender();return}
  if(a==='g-big'){const u=await sign(b.dataset.skp);if(u)window.open(u,'_blank','noopener');return}
  if(a==='g-star'){const p=b.dataset.p,oid=+b.dataset.o;b.disabled=true;let r;
    if(S.stars.has(p)){r=await C.db.from('sk_mkt').delete().eq('path',p);if(!r.error)S.stars.delete(p)}
    else{r=await C.db.from('sk_mkt').insert({path:p,order_id:oid});if(!r.error)S.stars.add(p)}
    if(r.error){const m=r.error.message;C.toast(/no_face/.test(m)?'Kunden har ikke sagt ja til billeder med ansigt':/no_consent/.test(m)?'Kunden har ikke sagt ja til billeder':'Fejl: '+C.friendly(m),true)}
    C.rerender();return}
  if(a==='g-brand'){const id=+b.dataset.i,it=S.items.find(x=>x.id===id);if(!it)return;const v=prompt('Mærke (tomt = intet mærke). Fx Prada, Mulberry, Canada Goose',it.brand||'');if(v===null)return;const br=v.trim().slice(0,40)||null;
    const r=await C.db.from('sk_items').update({brand:br}).eq('id',id);if(r.error){C.toast('Fejl: '+C.friendly(r.error.message),true);return}it.brand=br;C.toast('✓ Mærke gemt');C.rerender();return}
  if(a==='g-zip'){if(!window.JDZIP){C.toast('ZIP er ikke klar – genindlæs siden',true);return}S.busy=true;C.rerender();
    const L=all().filter(x=>S.stars.has(x.path)).sort((x,y)=>rank(x.brand)-rank(y.brand)),files=[],seen=new Map();
    for(const x of L){try{const u=await sign(x.path);if(!u)continue;const d=new Uint8Array(await (await fetch(u)).arrayBuffer());
      const base=`${slug(x.brand||'toej')}-${x.o.code}-${x.phase}`,k=(seen.get(base)||0)+1;seen.set(base,k);files.push({name:`${base}-${k}.jpg`,data:d})}catch(_){}}
    S.busy=false;if(!files.length){C.toast('Kunne ikke hente fotos',true);C.rerender();return}
    const blob=JDZIP.make(files),a2=document.createElement('a');a2.href=URL.createObjectURL(blob);a2.download=`stjerne-reklame-${new Date().toISOString().slice(0,10)}.zip`;document.body.append(a2);a2.click();setTimeout(()=>{URL.revokeObjectURL(a2.href);a2.remove()},2000);
    C.toast(`✓ ${files.length} fotos hentet`);C.rerender();return}
};
G.css=`.skg{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;margin-top:10px}.skg figure{margin:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:rgba(255,255,255,.03)}.skg figure.no{opacity:.45}.skg img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block;cursor:zoom-in;background:#0B2238}.skg figcaption{display:grid;gap:3px;padding:8px 10px 10px;font-size:13px}.skgb{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}`;
window.JDSKG=G;
})();
