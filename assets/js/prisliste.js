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

/* Sprogskift (Farshid 27. dec: «گم نشن»): valgt tøj, tæppe, kategori, felter og plads på siden følger med til det andet sprog – på forsider, bysider og bestil */
var SK='jd_sprog',W=null,PL=null,FE=['navn','tlf','adr','post','email','besk'];
try{W=JSON.parse(sessionStorage.getItem(SK)||'null');sessionStorage.removeItem(SK);if(W&&Date.now()-W.at>60000)W=null}catch(e){W=null}
function el(i){return document.getElementById(i)}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.langs a[data-lang]');if(!a)return;
 var w={at:Date.now(),y:Math.round(scrollY)};
 if(PL){w.k='pl';w.cart=PL.cart();w.cur=PL.cur()}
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
var R={da:['Tæppevask','NYHED','Maskinvævet','Håndknyttet','Du betaler ikke nu. Chaufføren måler tæppet hos dig, viser dig prisen, og så betaler du. Klar på ca. 10 dage.'],
 en:['Rug cleaning','NEW','Machine-woven','Hand-knotted','You don’t pay now. The driver measures the rug at your home, shows you the price, and then you pay. Ready in about 10 days.'],
 de:['Teppichwäsche','NEU','Maschinell gewebt','Handgeknüpft','Sie zahlen jetzt nichts. Der Fahrer misst den Teppich bei Ihnen, nennt Ihnen den Preis, und dann zahlen Sie. Fertig in ca. 10 Tagen.'],
 sv:['Mattvätt','NYHET','Maskinvävd','Handknuten','Du betalar inte nu. Föraren mäter mattan hemma hos dig, visar priset och sedan betalar du. Klar på ca 10 dagar.']}[L],from='popular';
function rg(c){return rows.filter(function(li){return li.dataset.code===c&&li.dataset.off!=='1'})[0]}
var rc=document.createElement('button');rc.type='button';rc.className='rugc';
rc.innerHTML='<svg viewBox="0 0 92 124" aria-hidden="true"><g fill="none" stroke="#C9A45A"><path d="M10 4v7M18 4v7M26 4v7M34 4v7M42 4v7M50 4v7M58 4v7M66 4v7M74 4v7M82 4v7M10 113v7M18 113v7M26 113v7M34 113v7M42 113v7M50 113v7M58 113v7M66 113v7M74 113v7M82 113v7" stroke-width="1.6"/><rect x="5" y="11" width="82" height="102" rx="1.5" stroke-width="2" fill="#123253"/><rect x="11" y="17" width="70" height="90"/><rect x="19" y="25" width="54" height="74" stroke-width="1.4" fill="#071D32"/><path d="M46 32 66 62 46 92 26 62Z" stroke-width="1.6"/><path d="M46 44 58 62 46 80 34 62Z" fill="#C9A45A" stroke="none"/><path d="M46 53 52 62 46 71 40 62Z" fill="#071D32" stroke="none"/><path d="M19 25h12L19 41zM73 25H61l12 16zM19 99h12L19 83zM73 99H61l12-16z" fill="#C9A45A" stroke="none" opacity=".75"/></g></svg><span><strong>'+R[0]+' <small>'+R[1]+'</small></strong><span class="rp"><span>'+R[2]+'</span><b></b></span><span class="rp"><span>'+R[3]+'</span><b></b></span></span>';
var rn=document.createElement('p');rn.className='rugn';rn.hidden=true;rn.textContent=R[4];
tabs.parentNode.insertBefore(rc,tabs);box.parentNode.insertBefore(rn,box.nextSibling);
rc.addEventListener('click',function(){if(cur==='rugs')show(from);else{from=cur;show('rugs')}});
rows.forEach(function(li){var n=li.querySelector('.n').textContent,q=document.createElement('span');q.className='q';
 q.innerHTML='<button type="button" data-d="-1">−</button><output aria-live="polite">0</output><button type="button" data-d="1">+</button>';
 q.firstChild.setAttribute('aria-label',X.rem+n);q.lastChild.setAttribute('aria-label',X.add+n);li.appendChild(q)});
var bar=document.createElement('div');bar.className='plbar';bar.hidden=true;bar.innerHTML='<div><b></b><small></small></div><a></a>';document.body.appendChild(bar);
bar.lastChild.textContent=X.go;
function show(k){var ra=rg('rug'),rb=rg('rug-hand');rc.hidden=!(ra&&rb);if(rc.hidden&&k==='rugs')k='popular';cur=k;if(!rc.hidden)[ra,rb].forEach(function(x,i){rc.querySelectorAll('.rp b')[i].textContent=money(x.dataset.price)+'/m²'});
 rc.setAttribute('aria-expanded',String(k==='rugs'));rn.hidden=k!=='rugs';if(k==='rugs')h.textContent=R[0];[].forEach.call(tabs.children,function(b){var on=b.dataset.c===k;b.setAttribute('aria-pressed',String(on));if(on)h.textContent=b.textContent});
 rows.forEach(function(li){li.hidden=li.dataset.off==='1'||(k==='rugs'?!/^rug/.test(li.dataset.code):k==='popular'?li.dataset.pop!=='1':JDPL.cat({code:li.dataset.code})!==k)})}
function kurv(){return Object.keys(cart).map(function(c){return c+':'+cart[c]}).join(',')}
function link(href){var u=new URL(href,location.href);u.searchParams.set('kurv',kurv());return u.pathname+u.search.replace(/%3A/g,':').replace(/%2C/g,',')+u.hash}
function draw(){var n=0,t=0,w=false,m=false;rows.forEach(function(li){var c=li.dataset.code,q=cart[c]||0;li.classList.toggle('on',q>0);li.querySelector('output').textContent=q;
  li.querySelector('[data-d="1"]').disabled=q>=50||(KG[c]&&q>=1);if(q){n+=q;if(KG[c]==='/m²')m=true;else if(KG[c])w=true;else t+=q*li.dataset.price}});
 bar.hidden=!n;document.documentElement.classList.toggle('plon',n>0);if(!n)return;
 bar.querySelector('b').textContent=n+(L==='en'&&n===1?' item':X.pcs)+(t?' · '+money(t):'');bar.querySelector('small').textContent=w||m?(t?'+ ':'')+[w&&X.w,m&&X.m].filter(Boolean).join(' · '):'';
 var pc=document.body.dataset.pc,a=ORDER+(pc?'?post='+pc:'');if(window.JD_TAG)a=JD_TAG(a);bar.lastChild.href=link(a)}
tabs.addEventListener('click',function(e){var b=e.target.closest('button');if(b)show(b.dataset.c)});
box.addEventListener('click',function(e){var b=e.target.closest('.q button');if(!b)return;var c=b.closest('li').dataset.code,q=(cart[c]||0)+ +b.dataset.d;if(q>0)cart[c]=Math.min(50,q);else delete cart[c];draw()});
/* Valgt tøj følger med, uanset hvilken bestil-knap på siden kunden trykker på */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||!kurv()||a===bar.lastChild)return;
 var p=new URL(a.href,location.href);if(p.origin===location.origin&&p.pathname===new URL(ORDER,location.href).pathname)a.setAttribute('href',link(a.href))},true);
PL={cart:function(){return cart},cur:function(){return cur}};
if(W&&W.k==='pl'){rows.forEach(function(li){var q=+(W.cart||{})[li.dataset.code];if(q>0&&q<=50)cart[li.dataset.code]=q});if(W.cur)cur=W.cur}
box.classList.add('ready');show(cur);if(W&&W.k==='pl'){draw();if(document.readyState==='complete')toY();else window.addEventListener('load',toY)}
/* Prisen er altid databasens (samme som i bestillingen) */
function live(){var c=window.JUSTDRY||{};if(!c.supabaseUrl||!c.supabaseAnonKey||!window.fetch)return;
 fetch(c.supabaseUrl.replace(/\/$/,'')+'/rest/v1/services?active=eq.true&select=code,price',{headers:{apikey:c.supabaseAnonKey,Authorization:'Bearer '+c.supabaseAnonKey}})
 .then(function(r){return r.ok?r.json():null}).then(function(j){if(!Array.isArray(j)||!j.length)return;var P={};j.forEach(function(s){P[s.code]=s.price});
  rows.forEach(function(li){var c=li.dataset.code;if(P[c]==null){li.dataset.off='1';delete cart[c];return}if(+li.dataset.price!==+P[c]){li.dataset.price=P[c];li.querySelector('.p').textContent=money(P[c])+(KG[c]||'')}});show(cur);draw()}).catch(function(){})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',live);else live();
})();
