/* Tæppe-beregner (25. dec 2026): længde × bredde → pris. Bruges i chauffør-appen (ved døren) og på Admin → Dashboard.
   Offentlig fil: ingen indkøbspriser her – Admin henter dem selv fra databasen (kun admin kan læse dem). */
(function(){
const ST={},TX={
 da:{a:'Maskinvævet',b:'Håndknyttet',u:'kr./m²',l:'Længde (m)',w:'Bredde (m)',n:'Tæppe',more:'+ Tilføj et tæppe',tot:'I alt',bad:'Skriv målene i meter (fx 2,5 × 3,6)',del:'Fjern'},
 en:{a:'Machine-woven',b:'Hand-knotted',u:'DKK/m²',l:'Length (m)',w:'Width (m)',n:'Rug',more:'+ Add a rug',tot:'Total',bad:'Type the size in metres (e.g. 2,5 × 3,6)',del:'Remove'},
 fa:{a:'ماشینی',b:'دست‌باف',u:'کرون هر متر',l:'طول (متر)',w:'عرض (متر)',n:'فرش',more:'+ فرش بعدی',tot:'جمع',bad:'اندازه را به متر بنویس (مثلاً 2,5 × 3,6)',del:'حذف'}};
const css='<style>.rg{display:grid;gap:12px;margin-top:12px}.rg .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.rg .ty{min-height:60px;margin:0;border-radius:14px;border:1.5px solid rgba(201,164,90,.6);background:none;color:inherit;font:600 16px/1.3 inherit;font-family:inherit;padding:8px;cursor:pointer}.rg .ty small{display:block;font-weight:400;font-size:14px}.rg .ty[aria-pressed=true]{background:#C9A45A;color:#071D32;border-color:#C9A45A}.rg label{display:block;font-size:16px;margin:0}.rg input{display:block;width:100%;box-sizing:border-box;margin:6px 0 0;min-height:60px;border:1.5px solid #C9B78F;border-radius:14px;background:#fff;color:#071D32;font-size:25px;font-weight:700;padding:0 12px;text-align:center;direction:ltr}.rg input:focus{outline:2px solid #C9A45A;outline-offset:1px}.rg .pr{padding:13px 16px;border:1.5px solid #C9A45A;border-radius:16px;background:#fff;color:#071D32;text-align:center;font-size:17px}.rg .pr bdi{display:block}.rg .pr b{display:block;font-size:40px;line-height:1.15;direction:ltr}.rg .ln{min-height:48px;margin:0;border-radius:14px;border:1px solid rgba(201,164,90,.6);background:none;color:inherit;font:600 16px/1.3 inherit;font-family:inherit;cursor:pointer}.rg h3{margin:4px 0 0;font:600 19px/1.3 inherit;font-family:inherit}.rg .ln.ad{min-height:58px;border:2px solid #C9A45A;font-size:18px}.rg ul{list-style:none;margin:0;padding:0}.rg li{display:flex;align-items:center;gap:10px;min-height:48px;border-bottom:1px solid rgba(201,164,90,.35);font-size:16px}.rg li b{margin-inline-start:auto;white-space:nowrap}.rg li button{min-width:44px;min-height:44px;margin:0;padding:0;border:0;background:none;color:inherit;font-size:20px;cursor:pointer}.rg .co{margin:0;text-align:center;font-size:15px;line-height:1.6}</style>';
const kr=n=>new Intl.NumberFormat('da-DK').format(Math.round(n))+' kr.',m2=n=>new Intl.NumberFormat('da-DK',{maximumFractionDigits:2}).format(n)+' m²';
/* Meter: «2,5», «2.5» eller «2». Skrives der hele cm (30 og op, fx 250), forstås det også. Resultatet er altid hele cm. */
const num=v=>{const t=String(v||'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[.٫،]/g,',').trim();if(!/^\d+(,\d*)?$/.test(t))return null;const x=parseFloat(t.replace(',','.')),n=Math.round(t.includes(',')||x<30?x*100:x);return n>=30&&n<=1500?n:null};
const mtr=n=>new Intl.NumberFormat('da-DK',{maximumFractionDigits:2,useGrouping:false}).format(n/100);
/* samme afrunding som driver_rug i databasen: m² med 2 decimaler, så hele kroner */
const calc=(r,p)=>{const l=num(r.l),b=num(r.b);if(!l||!b)return null;const m=Math.round(l*b/100)/100;return {t:r.t,l,b,m2:m,kr:Math.round(+(m*p[r.t]).toFixed(4))}};
const st=k=>ST[k]||(ST[k]={cur:{t:'rug',l:'',b:''},done:[]});
/* o = {key, prices:{rug,'rug-hand'}, lang, cost:{rug,'rug-hand'} (inkl. moms, kun admin)} */
function all(o){const s=st(o.key),c=calc(s.cur,o.prices),d=s.done.map(r=>calc(r,o.prices));return c?d.concat(c):d}
function html(o){if(!ST[o.key]&&o.first)st(o.key).cur.t=o.first;const s=st(o.key),T=TX[o.lang]||TX.da;
 return css+`<div class="rg" data-rg="${o.key}">${s.done.length?`<ul>${s.done.map((r,i)=>{const c=calc(r,o.prices);return `<li><span>${i+1}. ${r.t==='rug'?T.a:T.b} · <bdi>${mtr(c.l)} × ${mtr(c.b)} m</bdi></span><b>${kr(c.kr)}</b><button type="button" data-rx="${i}" aria-label="${T.del}">×</button></li>`}).join('')}</ul>`:''}
 <h3>${T.n} <bdi>${s.done.length+1}</bdi></h3><div class="two">${['rug','rug-hand'].map((t,i)=>`<button type="button" class="ty" data-rt="${t}" aria-pressed="${s.cur.t===t}">${i?T.b:T.a}<small>${o.prices[t]} ${T.u}</small></button>`).join('')}</div>
 <div class="two"><label>${T.l}<input data-rl inputmode="decimal" autocomplete="off" maxlength="5" value="${s.cur.l}"></label><label>${T.w}<input data-rb inputmode="decimal" autocomplete="off" maxlength="5" value="${s.cur.b}"></label></div>
 <div class="pr" aria-live="polite"><bdi data-ra></bdi><b data-rp></b></div>${o.cost?'<p class="co" data-rc></p>':''}<button type="button" class="ln ad" data-rm>${T.more}</button></div>`}
function attach(root,o,redraw){const g=root&&root.querySelector(`[data-rg="${o.key}"]`);if(!g)return;const s=st(o.key),T=TX[o.lang]||TX.da,q=x=>g.querySelector(x);
 const upd=()=>{const c=calc(s.cur,o.prices),a=all(o),sum=a.reduce((x,r)=>x+r.kr,0),m=a.reduce((x,r)=>x+r.m2,0);
  q('[data-ra]').textContent=a.length?(s.done.length?T.tot+' · ':'')+m2(m):(s.cur.l&&s.cur.b?T.bad:'');q('[data-rp]').textContent=a.length?kr(sum):'–';
  const cc=q('[data-rc]');if(cc){const k=a.reduce((x,r)=>x+r.m2*(o.cost[r.t]||0),0)*.8,ok=a.length&&a.every(r=>o.cost[r.t]!=null);cc.innerHTML=ok?`Til Farum: <b>${kr(k)}</b> · Til os: <b>${kr(sum*.8-k)}</b><br><small>uden moms, før kørsel</small>`:''}};
 for(const [sel,k] of [['[data-rl]','l'],['[data-rb]','b']])q(sel).addEventListener('input',e=>{s.cur[k]=e.target.value.replace(/[^\d۰-۹,.٫،]/g,'');upd()});
 g.addEventListener('click',e=>{const t=e.target.closest('[data-rt]'),x=e.target.closest('[data-rx]');
  if(t){s.cur.t=t.dataset.rt;g.querySelectorAll('[data-rt]').forEach(b=>b.setAttribute('aria-pressed',String(b===t)));upd()}
  else if(x){s.done.splice(+x.dataset.rx,1);redraw()}
  else if(e.target.closest('[data-rm]')){if(!calc(s.cur,o.prices)){q('[data-ra]').textContent=T.bad;q(num(s.cur.l)?'[data-rb]':'[data-rl]').focus();return}
   s.done.push(s.cur);s.cur={t:s.cur.t,l:'',b:''};redraw();const f=document.querySelector(`[data-rg="${o.key}"] [data-rl]`);if(f)f.focus()}});
 upd()}
window.JDRug={html,attach,all,clear:k=>{delete ST[k]},fill:(k,rugs)=>{const a=(rugs||[]).map(r=>({t:r.t,l:mtr(r.l),b:mtr(r.b)}));ST[k]={cur:a.pop()||{t:'rug',l:'',b:''},done:a}},pending:(k)=>{const s=st(k);return !!(s.cur.l||s.cur.b)},kr,m2};
})();
