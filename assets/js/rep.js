/* Pris på tæppereparation på ordresiden (27. dec 2026): Farshid sender prisen fra Admin → Tæppe, kunden svarer her. Ja = betal (egen betaling og egen faktura). */
(function(){
const TX={
 da:{h:'Reparation af dit tæppe',l:'Dit tæppe er vasket og set efter.',y:'Ja tak – betal {a}',p:'Betal {a}',n:'Nej tak',n2:'Tryk igen for nej tak',w:'Vi går i gang, når du har betalt.',go:'Åbner betaling …',ok:'✓ Betalt – vi går i gang',wait:'Tak! Vi venter på bekræftelse af betalingen.',no:'Du har sagt nej tak. Fortryder du, så ring til os.',er:'Det lykkedes ikke. Prøv igen – eller ring 53 25 67 70.',late:'Tæppet er allerede på vej hjem til dig. Ring 53 25 67 70, hvis det skal repareres.',f:'Se faktura'},
 en:{h:'Repair of your rug',l:'Your rug has been washed and checked.',y:'Yes please – pay {a}',p:'Pay {a}',n:'No thanks',n2:'Tap again for no thanks',w:'We start once you have paid.',go:'Opening payment …',ok:'✓ Paid – we are starting',wait:'Thank you! We are waiting for the payment to be confirmed.',no:'You said no thanks. Changed your mind? Call us.',er:'That did not work. Try again – or call +45 53 25 67 70.',late:'The rug is already on its way back to you. Call +45 53 25 67 70 if you want it repaired.',f:'View invoice'},
 de:{h:'Reparatur Ihres Teppichs',l:'Ihr Teppich ist gewaschen und geprüft.',y:'Ja, bitte – {a} zahlen',p:'{a} zahlen',n:'Nein, danke',n2:'Für Nein erneut tippen',w:'Wir beginnen, sobald Sie bezahlt haben.',go:'Zahlung wird geöffnet …',ok:'✓ Bezahlt – wir beginnen',wait:'Danke! Wir warten auf die Bestätigung der Zahlung.',no:'Sie haben abgelehnt. Doch anders entschieden? Rufen Sie uns an.',er:'Das hat nicht geklappt. Bitte erneut versuchen – oder +45 53 25 67 70 anrufen.',late:'Der Teppich ist schon auf dem Weg zu Ihnen. Für eine Reparatur: +45 53 25 67 70.',f:'Rechnung ansehen'},
 sv:{h:'Lagning av din matta',l:'Din matta är tvättad och kontrollerad.',y:'Ja tack – betala {a}',p:'Betala {a}',n:'Nej tack',n2:'Tryck igen för nej tack',w:'Vi börjar när du har betalat.',go:'Öppnar betalningen …',ok:'✓ Betald – vi börjar',wait:'Tack! Vi väntar på att betalningen bekräftas.',no:'Du har tackat nej. Ångrar du dig? Ring oss.',er:'Det gick inte. Försök igen – eller ring +45 53 25 67 70.',late:'Mattan är redan på väg hem till dig. Ring +45 53 25 67 70 om den ska lagas.',f:'Visa faktura'}};
/* c = {token, db, cfg, lang, money, esc} */
function mount(box,c){if(!box||!c.db)return;const T=TX[c.lang]||TX.da,back=/[?&]rep=1/.test(location.search);let tries=0,L=[],msg='';
 const get=()=>c.db.rpc('rug_rep_get',{p_token:c.token}).then(r=>{if(r.error||!Array.isArray(r.data))return;L=r.data;draw();
   if(back&&L.some(x=>x.st==='pay')&&tries++<15)setTimeout(get,2000)}).catch(()=>{});
 const a=(t,x)=>t.replace('{a}',c.money(x.kr));
 function one(x,i){const wait=back&&x.st==='pay'&&tries<15;
  return `<section class="panel rep" data-rep="${Number(x.id)}"><h2>${c.esc(T.h)}</h2>${x.st==='ask'?`<p style="margin:6px 0 0;color:var(--soft)">${c.esc(T.l)}</p>`:''}
  <div class="lines"><div class="tot"><span>${c.esc(x.what)}</span><span>${c.money(x.kr)}</span></div></div>
  ${x.st==='paid'?`<p style="margin:12px 0 0"><span class="badge">${c.esc(T.ok)}</span></p>${x.invoice?`<div class="acts"><a class="btn line" href="/faktura.html?t=${encodeURIComponent(x.token)}" target="_blank" rel="noopener">${c.esc(T.f)}</a></div>`:''}`
   :x.st==='nej'?`<p style="margin:12px 0 0;color:var(--soft)">${c.esc(T.no)}</p>`
   :wait?`<p class="alert" role="status" style="margin-top:12px">${c.esc(T.wait)}</p>`
   :`<div class="repb"><button class="btn main big" type="button" data-ry>${c.esc(a(x.st==='ask'?T.y:T.p,x))}</button>${x.st==='ask'?`<button class="btn line" type="button" data-rn>${c.esc(T.n)}</button>`:''}</div><p style="margin:10px 0 0;color:var(--soft);font-size:14px">${c.esc(T.w)}</p>`}
  ${msg&&!i?`<p class="alert err" role="alert">${c.esc(msg)}</p>`:''}</section>`}
 function draw(){/* skal kunden svare, står boksen øverst; ellers under status */const f=box.parentNode&&box.parentNode.querySelector(':scope > section.panel');if(f){if(L.some(x=>x.st==='ask'||x.st==='pay'))f.before(box);else f.after(box)}
  box.innerHTML=L.length?`<style>.rep .tot{border-top:0}.repb{display:grid;gap:10px;margin-top:14px}.repb .btn{width:100%;margin:0;min-height:52px}</style>`+L.map(one).join(''):''}
 const fail=e=>{msg=/JD:late/.test((e&&e.message)||'')?T.late:T.er;get().then(draw)};
 async function pay(tok){const r=await fetch(c.cfg.supabaseUrl.replace(/\/$/,'')+'/functions/v1/create-payment',{method:'POST',headers:{'Content-Type':'application/json',apikey:c.cfg.supabaseAnonKey,Authorization:'Bearer '+c.cfg.supabaseAnonKey},body:JSON.stringify({token:tok})});
  const j=await r.json().catch(()=>({}));if(r.ok&&/^https:\/\/checkout\.stripe\.com\//.test(j.url||'')){location.href=j.url;return}if(j.error==='already_paid')return get();throw new Error(j.error||'pay')}
 box.onclick=async e=>{const b=e.target.closest('button'),s=e.target.closest('[data-rep]');if(!b||!s)return;const x=L.find(y=>Number(y.id)===Number(s.dataset.rep));if(!x)return;
  if('rn' in b.dataset&&!b.dataset.sure){b.dataset.sure='1';b.textContent=T.n2;return}
  const ja='ry' in b.dataset;msg='';s.querySelectorAll('button').forEach(z=>{z.disabled=true});if(ja)b.textContent=T.go;
  try{let tok=x.token;if(x.st==='ask'){const {data,error}=await c.db.rpc('rug_rep_answer',{p_token:c.token,p_id:x.id,p_ja:ja});if(error)throw error;tok=data.token;L=data.list||L}
   if(ja)await pay(tok);else draw()}catch(er){fail(er)}};
 get()}
window.JDRepBox={mount};
})();
