/* JustDry – prislisten i kategorier (26. dec 2026, Farshid). ÉT sted for kategorierne på bestil-siderne (JDPL.cats/JDPL.cat),
   forsiderne og bysiderne (#plist). Ekspres og hotel bruger den IKKE. Nyt tøj: tilføj koden i C herunder, ellers vælges kategorien ud fra databasens category. */
(function(){
var C={sk:'shirt shirt-5 tux-shirt tshirt sweater blouse',bu:'trousers ski-trousers skirt skirt-long skirt-silk',
 js:'blazer suit tux-trousers tux-jacket waistcoat tie scarf pocket-square',
 kj:'dress dress-long evening-dress wedding-dress wedding-dress-xl christening jumpsuit',
 ja:'coat-short coat-long down-jacket down-coat heavy-coat down-vest windbreaker',
 hj:'duvet-single duvet-double pillow throw sleeping-bag bedspread topper-single topper-double cloth-3 cloth-3plus cloth-6plus napkin curtains wash-fold fill-bag rug rug-hand',
 sp:'leather-trousers leather-jacket leather-coat leather-vest leather-dress leather-blouse leather-skirt leather-gloves'};
var K=['popular','sk','bu','js','kj','ja','hj','sp'],N={
 da:['Populære','Skjorter','Bukser & nederdele','Jakkesæt','Kjoler','Jakker','Dyner & hjem','Skind & pels'],
 en:['Popular','Shirts','Trousers & skirts','Suits','Dresses','Jackets','Duvets & home','Leather & fur'],
 de:['Beliebt','Hemden','Hosen & Röcke','Anzüge','Kleider','Jacken','Decken & Haushalt','Leder & Pelz'],
 sv:['Populära','Skjortor','Byxor & kjolar','Kostymer','Klänningar','Jackor','Täcken & hem','Skinn & päls']};
var M={};Object.keys(C).forEach(function(k){C[k].split(' ').forEach(function(c){M[c]=k})});
var FB={'Tøj':'sk','Frakker & kjoler':'ja','Bolig':'hj','Læder':'sp'};
var L=(document.documentElement.lang||'da').slice(0,2);if(!N[L])L='da';
window.JDPL={cats:function(){return K.map(function(k,i){return{key:k,name:N[L][i]}})},cat:function(s){return M[s.code]||FB[s.cat]||'sk'}};

/* «Er der en plet på tøjet?» +75 kr. pr. stykke (Farshid 27. dec: aldrig «svær» plet – en plet er en plet, ingen diskussion ved døren; på alle sprog og alle landingssider). Samme boks på bestil, forsider og bysider.
   Vises først, når der er tøj i kurven. Kunden vælger selv, hvor pletten er. Ikke på vask & fold, gardiner, tæpper, skind/pels og brudekjoler. Prisen er databasens (vare «stain»). */
window.JDStain=(function(){
var X={da:['Er der en plet på tøjet?','Går den ikke af, får du de {p} tilbage.','Hvor er pletten?','Tryk på det tøj, der har pletten.','Flere: ','Færre: '],
 en:['Is there a stain?','If it doesn’t come out, you get the {p} back.','Where is the stain?','Tap the item with the stain.','More: ','Fewer: '],
 de:['Gibt es einen Fleck?','Geht er nicht raus, bekommen Sie die {p} zurück.','Wo ist der Fleck?','Tippen Sie auf das Kleidungsstück mit dem Fleck.','Mehr: ','Weniger: '],
 sv:['Finns det en fläck?','Går den inte bort får du tillbaka {p}.','Var sitter fläcken?','Tryck på plagget med fläcken.','Fler: ','Färre: ']}[L];
var CSS='.plt{margin:14px 0 22px;padding:12px 16px;border:1.5px solid rgba(201,164,90,.75);border-radius:16px;background:rgba(7,29,50,.25);color:#fff;font:15px/1.45 Inter,system-ui,sans-serif;text-align:left}.plt[hidden],.plt [hidden]{display:none!important}'+
 '.plt button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.plt .ph{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:0;border:0;background:none;text-align:left}'+
 '.plt .bx{flex:0 0 26px;height:26px;border:1.5px solid #C9A45A;border-radius:8px;display:grid;place-items:center;color:#071D32;font-weight:700}.plt .ph[aria-checked=true] .bx{background:#E9CC88}.plt .pt{flex:1;min-width:0;font-weight:600}.plt .pp{color:#E9CC88;font-weight:600;white-space:nowrap}'+
 '.plt .ps{margin:0 0 0 38px;color:#B4C2D0;font-size:13.5px}.plt .pw{margin:12px 0 8px;font-size:14px;color:#DCE5EE}.plt .pw.bad{color:#FFC9B8;font-weight:600}.plt .pc{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:4px}'+
 '.plt .c1{min-height:44px;padding:0 14px;border:1px solid rgba(201,164,90,.6);border-radius:99px;background:none;font-size:14.5px;display:inline-flex;align-items:center;gap:6px;text-align:left}.plt .c1.on{background:#C9A45A;border-color:#C9A45A;color:#071D32;font-weight:600}'+
 '.plt span.c1{padding:3px 4px 3px 14px;line-height:1.25}.plt .c1 button{width:36px;height:36px;border:0;background:none;border-radius:50%;font-size:20px;line-height:1;padding:0}.plt .c1 button:disabled{opacity:.35}.plt .c1 output{min-width:14px;text-align:center;font-weight:700}';
var NO=/^(stain|wash-fold|curtains|fill-bag|rug|rug-hand|leather-.*|wedding-dress.*)$/,n={},open=false,price=0,box=null,O=null,css=false;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function kr(v){return L==='da'?v+' kr.':L==='en'?'DKK '+v:v+' DKK'}
function items(){return price?O.items().filter(function(x){return!NO.test(x.code)}).map(function(x){return{code:x.code,name:x.name,max:x.q*(x.code==='shirt-5'?5:1)}}):[]}
function clamp(){if(!price)return[];var I=items(),m={};I.forEach(function(x){if(n[x.code]>0)m[x.code]=Math.min(n[x.code],x.max)});n=m;return I}
var A={
 init:function(o){O=o},                                   /* o = {items:()=>[{code,name,q}], place:el=>…, change:()=>…} */
 price:function(v){price=+v||0},
 list:function(){if(!O)return[];var I=clamp();return I.filter(function(x){return n[x.code]}).map(function(x){return{code:x.code,name:x.name,q:n[x.code]}})},
 count:function(){return A.list().reduce(function(a,x){return a+x.q},0)},
 label:function(){return A.list().map(function(x){return(x.q>1?x.q+' × ':'')+x.name}).join(', ')},
 keys:function(){var r={};Object.keys(n).forEach(function(c){r['plet-'+c]=n[c]});return r},
 load:function(m){Object.keys(m||{}).forEach(function(k){var q=m[k]|0;if(k.indexOf('plet-')===0&&q>0&&q<=250){n[k.slice(5)]=q;open=true}})},
 clear:function(){n={};open=false},
 missing:function(){return!!(box&&!box.hidden&&open&&!A.count())},   /* flueben sat, men intet tøj valgt */
 nag:function(){var w=box.querySelector('.pw');w.textContent=X[3];w.classList.add('bad');box.scrollIntoView({block:'center',behavior:'smooth'})},
 draw:function(){if(!O)return;var I=clamp();
  if(!box){if(!I.length)return;if(!css){css=true;var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st)}
   box=document.createElement('div');box.className='plt';box.innerHTML='<button type="button" class="ph" role="checkbox"><span class="bx" aria-hidden="true"></span><span class="pt"></span><span class="pp"></span></button><p class="ps"></p><div class="pg" hidden><p class="pw"></p><div class="pc"></div></div>';
   box.querySelector('.pt').textContent=X[0];box.querySelector('.pw').textContent=X[2];box.addEventListener('click',tap)}
  if(!box.parentNode)O.place(box);
  box.hidden=!I.length;if(!I.length){open=false;return}
  var p=box.querySelector('.ph');p.setAttribute('aria-checked',String(open));p.querySelector('.bx').textContent=open?'✓':'';
  box.querySelector('.pp').textContent='+'+kr(price);box.querySelector('.ps').textContent=X[1].replace('{p}',kr(price));box.querySelector('.pg').hidden=!open;
  if(A.count()||!open){var w=box.querySelector('.pw');w.textContent=X[2];w.classList.remove('bad')}
  box.querySelector('.pc').innerHTML=I.map(function(x){var q=n[x.code]||0,c=esc(x.code),m=esc(x.name);
   return x.max<2?'<button type="button" class="c1'+(q?' on':'')+'" data-t="'+c+'" aria-pressed="'+!!q+'">'+(q?'✓ ':'')+m+'</button>'
    :'<span class="c1'+(q?' on':'')+'">'+m+' <button type="button" data-p="'+c+'" data-d="-1" aria-label="'+X[5]+m+'"'+(q?'':' disabled')+'>−</button><output>'+q+'</output><button type="button" data-p="'+c+'" data-d="1" aria-label="'+X[4]+m+'"'+(q<x.max?'':' disabled')+'>+</button></span>'}).join('')}};
function tap(e){var b=e.target.closest('button');if(!b)return;e.stopPropagation();
 if(b.classList.contains('ph')){open=!open;n={};var I=items();if(open&&I.length===1&&I[0].max===1)n[I[0].code]=1}
 else if(b.dataset.t)n[b.dataset.t]=n[b.dataset.t]?0:1;else if(b.dataset.p)n[b.dataset.p]=Math.max(0,(n[b.dataset.p]||0)+ +b.dataset.d);
 var f=b.dataset.t?'[data-t="'+b.dataset.t+'"]':b.dataset.p?'[data-p="'+b.dataset.p+'"][data-d="'+b.dataset.d+'"]':'';A.draw();O.change();if(f){var y=box.querySelector(f);if(y&&!y.disabled)y.focus({preventScroll:true})}}
return A})();

/* Kurv-ur (Farshid 27. dec): uret starter, når det første stykke lægges i kurven; efter 30 min. tømmes den af sig selv. Er kunden stadig i gang (rørt siden inden for 5 min.), venter vi, til hun er færdig */
var UR=18e5,RO=3e5,EMPTY=null;
function ses(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){}return null}
function harKurv(){try{var k=JSON.parse(ses('jd_kurv')||'null');return !!(k&&k.items&&Object.keys(k.items).length)}catch(e){return false}}
function ur(ind){if(!harKurv()){ses('jd_t0',null);return}
 var n=Date.now(),t=+ses('jd_t0');if(!t){ses('jd_t0',String(n));ses('jd_akt',String(n));return}
 if(n-t<UR||n-(+ses('jd_akt')||0)<RO)return;
 ses('jd_kurv',null);ses('jd_rep',null);ses('jd_t0',null);ses('jd_sprog',null);try{localStorage.removeItem('jd_cart')}catch(e){}
 if(ind)return;if(EMPTY)return EMPTY();
 if(el('items')&&el('dato')){var w={at:n,y:Math.round(scrollY),k:'be',d:el('dato').value,f:{}};FE.forEach(function(i){if(el(i))w.f[i]=el(i).value});ses('jd_sprog',JSON.stringify(w));location.reload()}}
var sidst=0;function rort(){var n=Date.now();if(n-sidst<3000)return;sidst=n;ur();ses('jd_akt',String(n))}
['pointerdown','keydown','scroll'].forEach(function(x){window.addEventListener(x,rort,{passive:true,capture:true})});
document.addEventListener('click',function(){setTimeout(ur,60)});
document.addEventListener('visibilitychange',function(){if(!document.hidden)ur()});window.addEventListener('pageshow',function(e){if(e.persisted)ur()});setInterval(function(){ur()},10000);
if(/[?&](ppc|pp|xppc|xpp|igen)=/.test(location.search))ses('jd_akt',String(Date.now()));/* retur fra betaling: kurven bliver */
ur(true);

/* Tæppereparation (Farshid 27. dec kl. 21.35): egen boks i tæppe-visningen på bestil, forsider og bysider. Priserne er tæpperenseriets + 15 % (P herunder). Flueben → «TILBUD REP» i ordrens besked. Fotos kommer, når tæpperenseriet har sagt ja */
window.JDRep=(function(){
var P=[865,1095,575],K='jd_rep',box=null,HAS=function(){return false};
function k(v){return String(v).replace(/\B(?=(\d{3})+$)/g,L==='en'?',':L==='sv'?'\u00a0':'.')}
var a=k(P[0])+'–'+k(P[1]),X={
 da:['Vi reparerer også tæpper','Frynser og kanter','på håndknyttede tæpper',a+' kr./m','Huller','fra '+k(P[2])+' kr.','Du får den præcise pris, før vi går i gang. Tæppet bliver altid vasket først.','Jeg vil gerne have en pris på reparation','Vælg også dit tæppe ovenfor.','+ pris på reparation'],
 en:['We also repair rugs','Fringes and edges','on hand-knotted rugs','DKK '+a+'/m','Holes','from DKK '+k(P[2]),'You get the exact price before we start. The rug is always washed first.','I would like a price for repair','Please also choose your rug above.','+ price for repair'],
 de:['Wir reparieren auch Teppiche','Fransen und Kanten','bei handgeknüpften Teppichen',a+' DKK/m','Löcher','ab '+k(P[2])+' DKK','Sie bekommen den genauen Preis, bevor wir anfangen. Der Teppich wird immer zuerst gewaschen.','Ich möchte einen Preis für die Reparatur','Wählen Sie oben auch Ihren Teppich.','+ Preis für Reparatur'],
 sv:['Vi lagar också mattor','Fransar och kanter','på handknutna mattor',a+' DKK/m','Hål','från '+k(P[2])+' DKK','Du får det exakta priset innan vi börjar. Mattan tvättas alltid först.','Jag vill ha ett pris på lagning','Välj också din matta ovan.','+ pris på lagning']}[L];
var CSS='.rep{margin:12px 0 0;padding:16px;border:1px solid rgba(201,164,90,.75);border-radius:14px;background:rgba(7,29,50,.25);color:#fff;font:15px/1.45 Inter,system-ui,sans-serif;text-align:left}.rep[hidden],.rep [hidden]{display:none!important}.rep h4{margin:0 0 8px;font:600 22px/1.2 "Cormorant Garamond",serif;color:#fff}'+
 '.rep .rr{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:9px 0;border-top:1px solid rgba(201,164,90,.28)}.rep .rr span{flex:1 1 0;min-width:0}.rep .rr b{flex:none;color:#E9CC88;font-weight:600;white-space:nowrap}.rep small{display:block;color:#B4C2D0;font-size:13.5px}.rep p{margin:8px 0 0;color:#DCE5EE;font-size:14px}'+
 '.rep button{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;margin:12px 0 0;padding:0;border:0;background:none;color:inherit;font:600 15px/1.35 Inter,system-ui,sans-serif;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}.rep .bx{flex:0 0 26px;height:26px;border:1.5px solid #C9A45A;border-radius:8px;display:grid;place-items:center;color:#071D32;font-weight:700}.rep [aria-checked=true] .bx{background:#E9CC88}.rep .rh{margin:4px 0 0 38px;color:#E9CC88}.repli{color:#E9CC88;font-size:14px}';
function on(){try{return sessionStorage.getItem(K)==='1'}catch(e){return false}}
function draw(){if(!box)return;var b=box.querySelector('button'),o=on();b.setAttribute('aria-checked',String(o));b.firstChild.textContent=o?'✓':'';box.querySelector('.rh').hidden=!o||HAS()}
return{
 init:function(has){HAS=has;var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);box=document.createElement('div');box.className='rep';box.hidden=true;
  box.innerHTML='<h4>'+X[0]+'</h4><div class="rr"><span>'+X[1]+'<small>'+X[2]+'</small></span><b>'+X[3]+'</b></div><div class="rr"><span>'+X[4]+'</span><b>'+X[5]+'</b></div><p>'+X[6]+'</p><button type="button" role="checkbox"><span class="bx"></span><span>'+X[7]+'</span></button><p class="rh" hidden>'+X[8]+'</p>';
  box.querySelector('button').addEventListener('click',function(){try{on()?sessionStorage.removeItem(K):sessionStorage.setItem(K,'1')}catch(e){}draw();line()});draw();return box},
 line:function(){line()},
 show:function(v){if(box){box.hidden=!v;draw()}},draw:draw,
 note:function(t){return on()&&HAS()?(t?t+'\n':'')+'TILBUD REP: kunden vil gerne have en pris på reparation af tæppet':t},
 kr:P, /* Privé viser de samme priser */
 clear:function(){try{sessionStorage.removeItem(K)}catch(e){}draw()}};
/* bestil: en lille linje i kurven, så kunden ser, at ønsket er med */
function line(){var ul=document.getElementById('lines');if(!ul||document.getElementById('plist'))return;var x=ul.querySelector('.repli'),w=on()&&HAS();if(!w){if(x)x.remove();return}if(!x){x=document.createElement('li');x.className='repli';x.textContent=X[9];ul.appendChild(x)}}
})();
/* Bestil-siden */
if(!document.getElementById('plist'))document.addEventListener('DOMContentLoaded',function(){var c=document.getElementById('rugc'),it=document.getElementById('items'),ul=document.getElementById('lines');if(!c||!it||!ul)return;
 var b=JDRep.init(function(){try{return/"rug/.test(localStorage.getItem('jd_cart')||'')}catch(e){return false}});
 function f(){var m=document.getElementById('jdMore')||it.nextSibling;if(b.nextSibling!==m||!b.parentNode)it.parentNode.insertBefore(b,m);JDRep.show(!c.hidden&&c.getAttribute('aria-expanded')==='true')}
 f();setTimeout(f,300);new MutationObserver(f).observe(c,{attributes:true});new MutationObserver(function(){setTimeout(function(){JDRep.draw();JDRep.line()},0)}).observe(ul,{childList:true})});

/* Sprogskift (Farshid 27. dec: «گم نشن»): valgt tøj, tæppe, kategori, felter og plads på siden følger med til det andet sprog – på forsider, bysider og bestil */
var SK='jd_sprog',W=null,PL=null,FE=['navn','tlf','adr','post','email','besk'];
try{W=JSON.parse(sessionStorage.getItem(SK)||'null');sessionStorage.removeItem(SK);if(W&&Date.now()-W.at>60000)W=null}catch(e){W=null}
function el(i){return document.getElementById(i)}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.langs a[data-lang]');if(!a)return;
 var w={at:Date.now(),y:Math.round(scrollY)};
 if(PL){w.k='pl';w.cart=PL.cart();w.plet=JDStain.keys();w.cur=PL.cur()}
 else if(el('items')&&el('dato')){w.k='be';try{w.jc=localStorage.getItem('jd_cart')}catch(_){}
  var t=document.querySelector('#tabs [aria-pressed=true]'),r=el('rugc');w.cur=r&&r.getAttribute('aria-expanded')==='true'?'rugs':t&&t.dataset.c;w.d=el('dato').value;w.f={};FE.forEach(function(i){if(el(i))w.f[i]=el(i).value})}
 else return;
 try{sessionStorage.setItem(SK,JSON.stringify(w))}catch(_){}},true);
function toY(){if(W.y>0)requestAnimationFrame(function(){window.scrollTo({top:W.y,behavior:'instant'})})}
if(W&&W.k==='be'&&!document.getElementById('plist')){
 try{if(W.jc)localStorage.setItem('jd_cart',W.jc)}catch(e){} /* restore() på bestil-siden læser den, når varerne er hentet */
 document.addEventListener('DOMContentLoaded',function(){
  FE.forEach(function(i){var x=el(i);if(x&&W.f&&W.f[i]&&!x.value)x.value=W.f[i]}); /* før «+ Tilføj besked» folder feltet sammen */
  setTimeout(function(){
  if(el('adr')&&W.f&&W.f.adr)el('adr').dispatchEvent(new Event('change',{bubbles:true}));
  var d=el('dato');if(d&&W.d&&W.d!==d.value&&W.d>=d.min&&W.d<=d.max&&!(window.JDDays&&JDDays.isClosed(W.d))){d.value=W.d;d.dispatchEvent(new Event('change',{bubbles:true}))}
  var n=0,c=el('catalog');(function wait(){if(c&&c.dataset.live!=='1'&&n++<40)return setTimeout(wait,100);
   var b=W.cur==='rugs'?el('rugc'):document.querySelector('#tabs [data-c="'+W.cur+'"]');if(b&&!b.hidden&&W.cur!=='popular')b.click();toY()})()},60)})}

/* Forside + bysider: listen står færdig i HTML'en (Google + uden JavaScript); her kommer knapper, + / − og bjælken */
var box=document.getElementById('plist');if(!box)return;
var X={da:{add:'Tilføj ',rem:'Fjern ',go:'Bestil →',pcs:' stk.',w:'vejes ved døren',m:'måles ved døren',g:'Kategorier'},en:{add:'Add ',rem:'Remove ',go:'Order →',pcs:' items',w:'weighed at the door',m:'measured at the door',g:'Categories'},
 de:{add:'Hinzufügen: ',rem:'Entfernen: ',go:'Bestellen →',pcs:' Stk.',w:'wird an der Tür gewogen',m:'wird an der Tür gemessen',g:'Kategorien'},sv:{add:'Lägg till ',rem:'Ta bort ',go:'Beställ →',pcs:' st.',w:'vägs vid dörren',m:'mäts vid dörren',g:'Kategorier'}}[L];
var ORDER=box.dataset.order,rows=[].slice.call(box.querySelectorAll('li')),cart={},cur='popular';
var KG={'wash-fold':'/kg',curtains:'/kg',rug:'/m²','rug-hand':'/m²'}; // betales ved døren
function money(v){var n=String(v).replace(/\B(?=(\d{3})+$)/g,L==='en'?',':L==='sv'?'\u00a0':'.');return L==='da'?n+' kr.':L==='en'?'DKK '+n:n+' DKK'}
var tabs=document.createElement('div');tabs.className='pltabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label',X.g);
var h=document.createElement('h3');h.className='plh';
JDPL.cats().forEach(function(c){var b=document.createElement('button');b.type='button';b.dataset.c=c.key;b.textContent=c.name;tabs.appendChild(b)});
box.parentNode.insertBefore(tabs,box);box.parentNode.insertBefore(h,box);
/* Tæppevask øverst – samme kort som på bestil-siden (Farshid 27. dec: på alle landingssider). Tryk → de to tæpper */
var R={da:['Tæppevask','NYHED','Maskinvævet','Håndknyttet','Du betaler ikke nu. Chaufføren måler tæppet hos dig, viser dig prisen, og så betaler du. Klar på ca. 2 uger.'],
 en:['Rug cleaning','NEW','Machine-woven','Hand-knotted','You don’t pay now. The driver measures the rug at your home, shows you the price, and then you pay. Ready in about 2 weeks.'],
 de:['Teppichwäsche','NEU','Maschinell gewebt','Handgeknüpft','Sie zahlen jetzt nichts. Der Fahrer misst den Teppich bei Ihnen, nennt Ihnen den Preis, und dann zahlen Sie. Fertig in ca. 2 Wochen.'],
 sv:['Mattvätt','NYHET','Maskinvävd','Handknuten','Du betalar inte nu. Föraren mäter mattan hemma hos dig, visar priset och sedan betalar du. Klar på ca 2 veckor.']}[L],from='popular';
function rg(c){return rows.filter(function(li){return li.dataset.code===c&&li.dataset.off!=='1'})[0]}
var rc=document.createElement('button');rc.type='button';rc.className='rugc';
rc.innerHTML='<svg viewBox="0 0 92 124" aria-hidden="true"><g fill="none" stroke="#C9A45A"><path d="M10 4v7M18 4v7M26 4v7M34 4v7M42 4v7M50 4v7M58 4v7M66 4v7M74 4v7M82 4v7M10 113v7M18 113v7M26 113v7M34 113v7M42 113v7M50 113v7M58 113v7M66 113v7M74 113v7M82 113v7" stroke-width="1.6"/><rect x="5" y="11" width="82" height="102" rx="1.5" stroke-width="2" fill="#123253"/><rect x="11" y="17" width="70" height="90"/><rect x="19" y="25" width="54" height="74" stroke-width="1.4" fill="#071D32"/><path d="M46 32 66 62 46 92 26 62Z" stroke-width="1.6"/><path d="M46 44 58 62 46 80 34 62Z" fill="#C9A45A" stroke="none"/><path d="M46 53 52 62 46 71 40 62Z" fill="#071D32" stroke="none"/><path d="M19 25h12L19 41zM73 25H61l12 16zM19 99h12L19 83zM73 99H61l12-16z" fill="#C9A45A" stroke="none" opacity=".75"/></g></svg><span><strong>'+R[0]+' <small>'+R[1]+'</small></strong><span class="rp"><span>'+R[2]+'</span><b></b></span><span class="rp"><span>'+R[3]+'</span><b></b></span></span>';
var rn=document.createElement('p');rn.className='rugn';rn.hidden=true;rn.textContent=R[4];
tabs.parentNode.insertBefore(rc,tabs);box.parentNode.insertBefore(rn,box.nextSibling);
/* I tæppe-visningen er tøj-kategorierne væk (Farshid 27. dec); knappen fører tilbage til tøjet, og kurven bliver */
var BK={da:'← Tilbage',en:'← Back',de:'← Zurück',sv:'← Tillbaka'}[L];
var rb0=document.createElement('button');rb0.type='button';rb0.className='rugb';rb0.hidden=true;rn.parentNode.insertBefore(rb0,rn.nextSibling);
rb0.parentNode.insertBefore(JDRep.init(function(){return!!(cart.rug||cart['rug-hand'])}),rb0);
rb0.addEventListener('click',function(){show(from);window.scrollTo({top:rc.getBoundingClientRect().top+scrollY-90,behavior:'instant'})});
rc.addEventListener('click',function(){if(cur==='rugs')show(from);else{from=cur;show('rugs')}});
rows.forEach(function(li){var n=li.querySelector('.n').textContent,q=document.createElement('span');q.className='q';
 q.innerHTML='<button type="button" data-d="-1">−</button><output aria-live="polite">0</output><button type="button" data-d="1">+</button>';
 q.firstChild.setAttribute('aria-label',X.rem+n);q.lastChild.setAttribute('aria-label',X.add+n);li.appendChild(q)});
var bar=document.createElement('div');bar.className='plbar';bar.hidden=true;bar.innerHTML='<div><b></b><small></small></div><a></a>';document.body.appendChild(bar);
bar.lastChild.textContent=X.go;
function show(k){var ra=rg('rug'),rb=rg('rug-hand');rc.hidden=!(ra&&rb);if(rc.hidden&&k==='rugs')k='popular';cur=k;if(!rc.hidden)[ra,rb].forEach(function(x,i){rc.querySelectorAll('.rp b')[i].textContent=money(x.dataset.price)+'/m²'});
 rc.setAttribute('aria-expanded',String(k==='rugs'));rn.hidden=rb0.hidden=k!=='rugs';JDRep.show(k==='rugs');tabs.style.display=k==='rugs'?'none':'';if(k==='rugs')h.textContent=R[0];[].forEach.call(tabs.children,function(b){var on=b.dataset.c===k;b.setAttribute('aria-pressed',String(on));if(on)h.textContent=b.textContent});
 rows.forEach(function(li){li.hidden=li.dataset.off==='1'||(k==='rugs'?!/^rug/.test(li.dataset.code):k==='popular'?li.dataset.pop!=='1':JDPL.cat({code:li.dataset.code})!==k)})}
function kurv(){JDStain.count();var k=JDStain.keys();return Object.keys(cart).map(function(c){return c+':'+cart[c]}).concat(Object.keys(cart).length?Object.keys(k).map(function(c){return c+':'+k[c]}):[]).join(',')}
JDStain.init({items:function(){return rows.filter(function(li){return cart[li.dataset.code]}).map(function(li){return{code:li.dataset.code,name:li.querySelector('.n').textContent.trim(),q:cart[li.dataset.code]}})},place:function(b){rb0.parentNode.insertBefore(b,rb0.nextSibling)},change:function(){draw()}});var SP=75;JDStain.price(SP);/* som priserne i HTML'en: databasen retter den i live() */
function link(href){var u=new URL(href,location.href);u.searchParams.set('kurv',kurv());return u.pathname+u.search.replace(/%3A/g,':').replace(/%2C/g,',')+u.hash}
/* Kurven følger kunden rundt på sitet (samme fane, 30 min. – se «Kurv-ur»): forside, bysider og bestil deler sessionStorage «jd_kurv». Kommer kunden ind udefra, er den tom (Farshid 27. dec) */
var KK='jd_kurv',CP=null;
function keep(){try{if(!Object.keys(cart).length)return sessionStorage.removeItem(KK);var it={},k=JDStain.keys(),c;for(c in cart)it[c]=cart[c];for(c in k)it[c]=k[c];sessionStorage.setItem(KK,JSON.stringify({v:1,items:it,coupon:CP,at:Date.now()}))}catch(_){}}
function fetchCart(back){try{var k=JSON.parse(sessionStorage.getItem(KK)||'null'),t=(performance.getEntriesByType('navigation')[0]||{}).type||'navigate',inne=back||t!=='navigate'||(document.referrer&&new URL(document.referrer).origin===location.origin);
 cart={};JDStain.clear();if(!k||!k.items||!inne||Date.now()-k.at>72e5)return sessionStorage.removeItem(KK);CP=k.coupon||null;
 rows.forEach(function(li){var q=+k.items[li.dataset.code];if(q>0&&q<=50&&li.dataset.off!=='1')cart[li.dataset.code]=q});JDStain.load(k.items)}catch(_){}}
window.addEventListener('pageshow',function(e){if(e.persisted){fetchCart(true);draw()}});
function draw(){var n=0,t=0,w=false,m=false;rows.forEach(function(li){var c=li.dataset.code,q=cart[c]||0;li.classList.toggle('on',q>0);li.querySelector('output').textContent=q;
  li.querySelector('[data-d="1"]').disabled=q>=50||(KG[c]&&q>=1);if(q){n+=q;if(KG[c]==='/m²')m=true;else if(KG[c])w=true;else t+=q*li.dataset.price}});
 JDStain.draw();t+=SP*JDStain.count();rb0.textContent=BK;JDRep.draw();keep();
 bar.hidden=!n;document.documentElement.classList.toggle('plon',n>0);if(!n)return;
 bar.querySelector('b').textContent=n+(L==='en'&&n===1?' item':X.pcs)+(t?' · '+money(t):'');bar.querySelector('small').textContent=w||m?(t?'+ ':'')+[w&&X.w,m&&X.m].filter(Boolean).join(' · '):'';
 var pc=document.body.dataset.pc,a=ORDER+(pc?'?post='+pc:'');if(window.JD_TAG)a=JD_TAG(a);bar.lastChild.href=link(a)}
tabs.addEventListener('click',function(e){var b=e.target.closest('button');if(b)show(b.dataset.c)});
box.addEventListener('click',function(e){var b=e.target.closest('.q button');if(!b)return;var c=b.closest('li').dataset.code,q=(cart[c]||0)+ +b.dataset.d;if(q>0)cart[c]=Math.min(50,q);else delete cart[c];draw()});
/* Valgt tøj følger med, uanset hvilken bestil-knap på siden kunden trykker på */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||!kurv()||a===bar.lastChild)return;
 var p=new URL(a.href,location.href);if(p.origin===location.origin&&p.pathname===new URL(ORDER,location.href).pathname)a.setAttribute('href',link(a.href))},true);
PL={cart:function(){return cart},cur:function(){return cur}};
EMPTY=function(){fetchCart(true);show(cur);draw()};
fetchCart();
if(W&&W.k==='pl'){rows.forEach(function(li){var q=+(W.cart||{})[li.dataset.code];if(q>0&&q<=50)cart[li.dataset.code]=q});JDStain.load(W.plet);if(W.cur)cur=W.cur}
box.classList.add('ready');show(cur);draw();if(W&&W.k==='pl'){if(document.readyState==='complete')toY();else window.addEventListener('load',toY)}
/* Prisen er altid databasens (samme som i bestillingen) */
function live(){var c=window.JUSTDRY||{};if(!c.supabaseUrl||!c.supabaseAnonKey||!window.fetch)return;
 fetch(c.supabaseUrl.replace(/\/$/,'')+'/rest/v1/services?active=eq.true&select=code,price',{headers:{apikey:c.supabaseAnonKey,Authorization:'Bearer '+c.supabaseAnonKey}})
 .then(function(r){return r.ok?r.json():null}).then(function(j){if(!Array.isArray(j)||!j.length)return;var P={};j.forEach(function(s){P[s.code]=s.price});SP=P.stain||0;JDStain.price(SP);
  rows.forEach(function(li){var c=li.dataset.code;if(P[c]==null){li.dataset.off='1';delete cart[c];return}if(+li.dataset.price!==+P[c]){li.dataset.price=P[c];li.querySelector('.p').textContent=money(P[c])+(KG[c]||'')}});show(cur);draw()}).catch(function(){})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',live);else live();
})();
