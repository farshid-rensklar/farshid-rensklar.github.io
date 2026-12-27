/* 🏭 Hos renseriet (v13.92, Farshid 24. dec 2026) – erstatter «Scan tøj» i menuen: hvor er tøjet lige nu?
   Kun til at kigge på. Data: rpc renseri_board (samme som chauffør-appen). Tryk på en kunde → fotoet af sedlen. */
(function(){
const P={},S={b:null,err:'',busy:false,open:null,url:{}};let C=null;
const e=s=>C.esc(s);
const dd=d=>d?new Date(String(d).slice(0,10)+'T12:00:00').toLocaleDateString('da-DK',{weekday:'short',day:'numeric',month:'short'}):'–';
const PL={renseri:'Fredensborg',skov:'Skovlunde',farum:'Farum (tæpper)'},WHY={not_ready:'ikke klar endnu',stain:'pletten sidder der endnu',lost:'VÆK',other:'andet'};
const css=`<style>.rn .st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.rn .st div{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:10px 6px;text-align:center}.rn .st b{display:block;font-size:26px}.rn .st span,.rn .k{color:var(--soft);font-size:14px}
.rn .st .al{border-color:#C4362B}.rn h3{margin:18px 0 8px}.rn .cs{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));align-items:start}
.rn .c{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:12px 14px;display:grid;gap:8px;text-align:left;color:inherit;font:inherit;cursor:pointer;width:100%}.rn .c.al{border-color:#C4362B}
.rn .r{display:flex;justify-content:space-between;align-items:center;gap:10px}.rn .n{font:800 17px ui-monospace,Menlo,monospace;letter-spacing:.08em;border:1px solid var(--line);border-radius:8px;padding:2px 8px}
.rn .p{border-radius:99px;padding:3px 11px;font-size:13px;font-weight:700;color:#fff;background:#2C5070;white-space:nowrap}.rn .p.r{background:#A5362D}.rn .p.y{background:#7A5A12}.rn .p.g{background:#0B7F70}
.rn .bar{height:8px;border-radius:9px;background:var(--line);overflow:hidden}.rn .bar i{display:block;height:100%;background:#1E9E6A}.rn .c img{width:100%;max-height:60vh;object-fit:contain;border-radius:10px;background:#000}</style>`;
async function load(){if(S.busy)return;S.busy=true;S.err='';const {data,error}=await C.db.rpc('renseri_board');S.busy=false;if(error)S.err=C.friendly(error.message);else S.b=data;C.rerender()}
P.init=c=>{C=c;setInterval(()=>{if(S.b&&document.visibilityState==='visible'&&C.on())load()},60000)};
P.reset=()=>{S.b=null;S.err='';S.open=null};
function card(o){const n=o.garments.length,got=o.garments.filter(g=>g.got).length,at=o.where==='renseri',late=at&&o.due&&o.due<S.b.today,al=late||(at&&o.miss);
  const pill=!at?(o.where==='car_clean'?`<span class="p g">leveres ${e(dd(o.delivery))}</span>`:'<span class="p y">skal afleveres</span>'):o.miss?`<span class="p r">${e(WHY[o.miss]||'mangler')}</span>`:late?'<span class="p r">for længe</span>':got?`<span class="p y">mangler ${n-got}</span>`:'<span class="p">i rens</span>';
  const u=o.ticket_photo&&S.url[o.ticket_photo];
  return `<button type="button" class="c${al?' al':''}" data-rn="${o.id}" aria-expanded="${S.open===o.id}"><span class="r"><b>${e(o.name||o.tracking)}${o.test?' 🧪':''} <span class="k">· ${e(o.tracking)}</span></b>${o.ticket?`<span class="n">${e(o.ticket)}</span>`:''}</span>
  <span class="r"><span class="k">${at?`${e(PL[o.place]||'')} · afleveret ${e(dd(o.day))}`:e(o.town||'')}</span>${pill}</span>
  ${at?`<span class="r"><span>${got} af ${n} stk. hentet tilbage</span><span class="k">ventes ${e(dd(o.due))}</span></span><span class="bar"><i style="width:${n?got/n*100:0}%"></i></span>`:`<span>${n} stk.</span>`}
  ${S.open===o.id?(o.ticket_photo?(u?`<img src="${e(u)}" alt="Foto af sedlen">`:'<span class="k">Henter fotoet …</span>'):'<span class="k">Der er ikke taget foto af en seddel.</span>'):''}</button>`}
P.html=()=>{if(!S.b&&!S.busy&&!S.err)setTimeout(load,0);
  if(!S.b)return css+`<div class="rn"><h1>🏭 Hos renseriet</h1><p class="hint">${S.err?e(S.err):'Henter …'}</p></div>`;
  const L=S.b.orders||[],R=L.filter(o=>o.where==='renseri'),D=L.filter(o=>o.where==='car_dirty'),K=L.filter(o=>o.where==='car_clean'),
    pcs=R.reduce((a,o)=>a+o.garments.filter(g=>!g.got).length,0),al=R.filter(o=>o.miss||(o.due&&o.due<S.b.today)).length;
  const bad=o=>o.miss||(o.due&&o.due<S.b.today)?0:1;R.sort((a,b)=>bad(a)-bad(b)||(a.day<b.day?-1:a.day>b.day?1:0));
  const sec=(h,l)=>l.length?`<h3>${h}</h3><div class="cs">${l.map(card).join('')}</div>`:'';
  return css+`<div class="rn"><h1>🏭 Hos renseriet</h1><p class="hint">Her kan du se, hvor tøjet er. Chaufføren registrerer det selv med «Giv» og «Få tilbage». Rød = ring til renseriet.</p>
  <div class="st"><div><b>${pcs}</b><span>stk. derinde</span></div><div><b>${R.length}</b><span>kunder</span></div><div class="${al?'al':''}"><b>${al}</b><span>mangler</span></div></div>
  ${L.length?sec('På renseriet',R)+sec('🚐 I bilen – skal til renseriet',D)+sec('🚐 I bilen – rent, på vej til kunden',K):'<p>Intet tøj undervejs lige nu.</p>'}</div>`};
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-rn]');if(!b||!C||!S.b)return;const id=+b.dataset.rn;S.open=S.open===id?null:id;C.rerender();
  const o=(S.b.orders||[]).find(x=>x.id===id),p=o&&o.ticket_photo;if(S.open&&p&&!S.url[p]){const r=await C.db.storage.from('garment-intake').createSignedUrl(p,3600);if(r.data&&r.data.signedUrl){S.url[p]=r.data.signedUrl;C.rerender()}}});
window.JDRens=P;
})();
