/* Admin: pris på tæppereparation (27. dec 2026, Farshid «اره»). Skriv tæpperenseriets pris → kundens pris (+ 15 %) → linket går på SMS → kunden siger ja og betaler, eller nej.
   Almindelige kunder: Admin → Tæppe. Privé-kunder: Admin → Privé. */
(function(){
const W=[['frynser','Frynser'],['kanter','Kanter'],['hul','Hul'],['andet','Andet']],e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const kr=n=>new Intl.NumberFormat('da-DK').format(n)+' kr.',up=n=>Math.ceil(Math.round(n*115)/100/5)*5,num=s=>{const t=String(s||'').replace(/\s|kr\.?/gi,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');return /^\d+(\.\d+)?$/.test(t)?Math.round(+t):0};
const ERR={state:'Tæppet skal være hentet og må ikke være leveret.',norug:'Der er ikke noget tæppe i ordren.',what:'Vælg, hvad der skal repareres.',price:'Prisen skal være mindst 50 kr.',ja:'Kunden har sagt ja, men ikke betalt endnu. Fjern den gamle pris først.',paid:'Den er allerede betalt.',forbidden:'Kun admin kan sende prisen.'};
let R=null,at=0,F={id:null,w:[],f:'',k:'',own:0},busy=0,ask=0,bad='';
const has=o=>(Array.isArray(o.items)?o.items:[]).some(i=>/m²/.test(i.name||''))||Array.isArray(o.rugs);
/* tæpper hos os lige nu: hovedordren – eller pakken, når tøj og tæppe er delt */
function rugs(C,pv){const A=C.orders();return A.filter(o=>!o.split_of&&!o.rep_of&&!!o.prive_id===pv&&o.status!=='annulleret'&&has(o)).filter(o=>{const c=A.find(x=>x.split_of===o.id);return ['hentet','i rens','klar'].includes((c||o).status)})
 .sort((a,b)=>/TILBUD REP/.test(b.note||'')-/TILBUD REP/.test(a.note||'')||a.id-b.id)}
const nm=(C,id)=>{const o=C.orders().find(x=>x.id===id);return o?o.name+' · '+(o.tracking_code||'#'+o.id):'#'+id};
function stat(C,r){const p=r.pay_order&&C.orders().find(x=>x.id===r.pay_order);
 if(r.status==='sendt')return ['Venter på svar',''];if(r.status==='nej')return ['Nej tak – sig nej til tæpperenseriet','new'];
 if(p&&p.paid)return ['Betalt – sig ja til tæpperenseriet','ok'];if(p&&p.prive_fail)return ['Ja tak – men kortet blev afvist','new'];if(p&&p.prive_id)return ['Ja tak – kortet trækkes dagen efter','ok'];return ['Ja tak – ikke betalt endnu','new']}
function html(C,pv){const L=rugs(C,pv),mine=(R||[]).filter(r=>{const o=C.orders().find(x=>x.id===r.order_id);return r.status!=='fjernet'&&(o?!!o.prive_id===pv:!pv)&&Date.now()-new Date(r.created_at)<60*864e5});
 if(pv&&!L.length&&!mine.length)return '';
 const o=L.find(x=>x.id===F.id),f=num(F.f),k=num(F.k),ready=o&&F.w.length&&f>=50&&k>=50;
 return `<style>.rpa .o{display:flex;width:100%;text-align:left;gap:10px;justify-content:space-between;align-items:center;min-height:52px;margin:8px 0 0;padding:8px 14px;border-radius:12px;border:1.5px solid var(--line,#ddd);background:none;color:inherit;font:600 16px/1.3 inherit;font-family:inherit;cursor:pointer}.rpa .o[aria-pressed=true]{border-color:#C9A45A;background:rgba(201,164,90,.14)}.rpa .ch{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}.rpa .ch .o{margin:0;justify-content:center}.rpa .two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;align-items:end}.rpa label{font-size:15px;display:block;margin:0}.rpa input{width:100%;min-height:52px;font-size:18px;margin-top:6px}.rpa .btn{width:100%;min-height:52px;margin:14px 0 0;justify-content:center}.rpa .r{display:flex;justify-content:space-between;gap:10px;align-items:center;border-top:1px solid var(--line,#ddd);padding:12px 0}.rpa .r p{margin:2px 0 0}.rpa .r .btn{width:auto;min-height:44px;margin:0;flex:none}</style>
 <div class="card rpa" data-rpa="${pv?1:0}" style="max-width:560px;margin-top:12px"><h2 style="margin:0">Reparation af tæppe</h2>
 ${L.length?`<p class="hint" style="margin:4px 0 0">Vælg kunden, og skriv prisen fra tæpperenseriet.</p>${L.map(x=>`<button type="button" class="o" data-ro="${Number(x.id)}" aria-pressed="${x.id===F.id}"><span>${e(x.name)}</span><small>${/TILBUD REP/.test(x.note||'')?'Vil have en pris':e(x.tracking_code||'')}</small></button>`).join('')}`:'<p class="hint" style="margin:4px 0 0">Når du har hentet et tæppe, kan du sende prisen på reparation herfra.</p>'}
 ${o?`<div class="ch">${W.map(([c,n])=>`<button type="button" class="o" data-rw="${c}" aria-pressed="${F.w.includes(c)}">${n}</button>`).join('')}</div>
 <div class="two"><label>Deres pris (kr.)<input data-rf inputmode="numeric" autocomplete="off" maxlength="7" value="${e(F.f)}"></label><label>Kunden betaler (kr.)<input data-rk inputmode="numeric" autocomplete="off" maxlength="7" value="${e(F.k)}"></label></div>
 <button type="button" class="btn" data-rs${ready&&!busy?'':' disabled'}>${busy?'Sender …':`Send til ${e(String(o.name).split(' ')[0])}`}</button><p class="msg err" role="alert" data-re style="margin:10px 0 0"${bad?'':' hidden'}>${e(bad)}</p>`:''}
 ${mine.length?`<div style="margin-top:16px">${mine.map(r=>{const s=stat(C,r),p=r.pay_order&&C.orders().find(x=>x.id===r.pay_order),can=r.status==='sendt'||r.status==='ja'&&!(p&&p.paid);return `<div class="r"><div><b>${e(nm(C,r.order_id))}</b><p>${e((r.what||[]).map(c=>(W.find(w=>w[0]===c)||[])[1]).join(', '))} · ${kr(r.kr)}</p><p><span class="pill ${s[1]}">${e(s[0])}</span>${r.status==='sendt'&&!r.sms?' <span class="pill new">SMS ikke sendt</span>':''}</p></div>${can?`<button type="button" class="btn line" data-rd="${Number(r.id)}">${ask===r.id?'Er du sikker?':'Fjern'}</button>`:''}</div>`}).join('')}</div>`:''}</div>`}
/* C = {db, orders:()=>D.orders, render, toast, reload} */
async function load(C,force){if(!force&&Date.now()-at<6e4)return;at=Date.now();const {data,error}=await C.db.from('rug_repairs').select('id,order_id,what,farum_kr,kr,status,pay_order,sms,created_at').order('id',{ascending:false}).limit(200);if(!error&&JSON.stringify(data)!==JSON.stringify(R)){R=data;C.render()}}
function attach(root,C){load(C);const g=root&&root.querySelector('[data-rpa]');if(!g)return;const q=s=>g.querySelector(s);
 const upd=()=>{const b=q('[data-rs]');if(b)b.disabled=!!busy||!(F.w.length&&num(F.f)>=50&&num(F.k)>=50)};
 const fi=q('[data-rf]'),ki=q('[data-rk]');
 if(fi)fi.oninput=()=>{F.f=fi.value;if(!F.own){const n=num(F.f);F.k=n?String(up(n)):'';ki.value=F.k}upd()};
 if(ki)ki.oninput=()=>{F.k=ki.value;F.own=F.k?1:0;upd()};
 const code=x=>(/JD:(\w+)/.exec((x&&x.message)||'')||[])[1];
 g.onclick=async ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.ro){const id=+d.ro;bad='';F=F.id===id?{id:null,w:[],f:'',k:'',own:0}:{id,w:[],f:'',k:'',own:0};return C.render()}
  if(d.rw){F.w=F.w.includes(d.rw)?F.w.filter(x=>x!==d.rw):W.map(x=>x[0]).filter(x=>x===d.rw||F.w.includes(x));b.setAttribute('aria-pressed',String(F.w.includes(d.rw)));return upd()}
  if('rs' in d){if(busy)return;busy=1;bad='';C.render();const r=await C.db.rpc('rug_rep_send',{p_order:F.id,p_what:F.w,p_farum:num(F.f),p_kr:num(F.k)});busy=0;
   if(r.error)bad=ERR[code(r.error)]||'Det lykkedes ikke. Prøv igen.';else{F={id:null,w:[],f:'',k:'',own:0};C.toast(r.data.sms?'✓ Prisen er sendt til kunden':'Prisen ligger på kundens side, men SMS er slået fra',!r.data.sms)}
   C.render();return load(C,1)}
  if(d.rd){const id=+d.rd;if(ask!==id){ask=id;return C.render()}ask=0;b.disabled=true;const r=await C.db.rpc('rug_rep_cancel',{p_id:id});C.toast(r.error?ERR[code(r.error)]||'Det lykkedes ikke. Prøv igen.':'✓ Prisen er fjernet',!!r.error);C.render();return load(C,1)}}}
window.JDRepA={html,attach,up,num};
})();
