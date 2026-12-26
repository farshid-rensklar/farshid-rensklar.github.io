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

/* Forside + bysider: listen står færdig i HTML'en (Google + uden JavaScript); her kommer knapper, + / − og bjælken */
var box=document.getElementById('plist');if(!box)return;
var X={da:{add:'Tilføj ',rem:'Fjern ',go:'Bestil →',pcs:' stk.',w:'vejes ved døren',g:'Kategorier'},en:{add:'Add ',rem:'Remove ',go:'Order →',pcs:' items',w:'weighed at the door',g:'Categories'},
 de:{add:'Hinzufügen: ',rem:'Entfernen: ',go:'Bestellen →',pcs:' Stk.',w:'wird an der Tür gewogen',g:'Kategorien'},sv:{add:'Lägg till ',rem:'Ta bort ',go:'Beställ →',pcs:' st.',w:'vägs vid dörren',g:'Kategorier'}}[L];
var ORDER=box.dataset.order,rows=[].slice.call(box.querySelectorAll('li')),cart={},cur='popular';
var KG={'wash-fold':1,curtains:1};
function money(v){var n=String(v).replace(/\B(?=(\d{3})+$)/g,L==='en'?',':L==='sv'?'\u00a0':'.');return L==='da'?n+' kr.':L==='en'?'DKK '+n:n+' DKK'}
var tabs=document.createElement('div');tabs.className='pltabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label',X.g);
var h=document.createElement('h3');h.className='plh';
JDPL.cats().forEach(function(c){var b=document.createElement('button');b.type='button';b.dataset.c=c.key;b.textContent=c.name;tabs.appendChild(b)});
box.parentNode.insertBefore(tabs,box);box.parentNode.insertBefore(h,box);
rows.forEach(function(li){var n=li.querySelector('.n').textContent,q=document.createElement('span');q.className='q';
 q.innerHTML='<button type="button" data-d="-1">−</button><output aria-live="polite">0</output><button type="button" data-d="1">+</button>';
 q.firstChild.setAttribute('aria-label',X.rem+n);q.lastChild.setAttribute('aria-label',X.add+n);li.appendChild(q)});
var bar=document.createElement('div');bar.className='plbar';bar.hidden=true;bar.innerHTML='<div><b></b><small></small></div><a></a>';document.body.appendChild(bar);
bar.lastChild.textContent=X.go;
function show(k){cur=k;[].forEach.call(tabs.children,function(b){var on=b.dataset.c===k;b.setAttribute('aria-pressed',String(on));if(on)h.textContent=b.textContent});
 rows.forEach(function(li){li.hidden=li.dataset.off==='1'||(k==='popular'?li.dataset.pop!=='1':JDPL.cat({code:li.dataset.code})!==k)})}
function kurv(){return Object.keys(cart).map(function(c){return c+':'+cart[c]}).join(',')}
function link(href){var u=new URL(href,location.href);u.searchParams.set('kurv',kurv());return u.pathname+u.search.replace(/%3A/g,':').replace(/%2C/g,',')+u.hash}
function draw(){var n=0,t=0,w=false;rows.forEach(function(li){var c=li.dataset.code,q=cart[c]||0;li.classList.toggle('on',q>0);li.querySelector('output').textContent=q;
  li.querySelector('[data-d="1"]').disabled=q>=50||(KG[c]&&q>=1);if(q){n+=q;if(KG[c])w=true;else t+=q*li.dataset.price}});
 bar.hidden=!n;document.documentElement.classList.toggle('plon',n>0);if(!n)return;
 bar.querySelector('b').textContent=n+(L==='en'&&n===1?' item':X.pcs)+(t?' · '+money(t):'');bar.querySelector('small').textContent=w?(t?'+ ':'')+X.w:'';
 var pc=document.body.dataset.pc,a=ORDER+(pc?'?post='+pc:'');if(window.JD_TAG)a=JD_TAG(a);bar.lastChild.href=link(a)}
tabs.addEventListener('click',function(e){var b=e.target.closest('button');if(b)show(b.dataset.c)});
box.addEventListener('click',function(e){var b=e.target.closest('.q button');if(!b)return;var c=b.closest('li').dataset.code,q=(cart[c]||0)+ +b.dataset.d;if(q>0)cart[c]=Math.min(50,q);else delete cart[c];draw()});
/* Valgt tøj følger med, uanset hvilken bestil-knap på siden kunden trykker på */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||!kurv()||a===bar.lastChild)return;
 var p=new URL(a.href,location.href);if(p.origin===location.origin&&p.pathname===new URL(ORDER,location.href).pathname)a.setAttribute('href',link(a.href))},true);
box.classList.add('ready');show(cur);
/* Prisen er altid databasens (samme som i bestillingen) */
function live(){var c=window.JUSTDRY||{};if(!c.supabaseUrl||!c.supabaseAnonKey||!window.fetch)return;
 fetch(c.supabaseUrl.replace(/\/$/,'')+'/rest/v1/services?active=eq.true&select=code,price',{headers:{apikey:c.supabaseAnonKey,Authorization:'Bearer '+c.supabaseAnonKey}})
 .then(function(r){return r.ok?r.json():null}).then(function(j){if(!Array.isArray(j)||!j.length)return;var P={};j.forEach(function(s){P[s.code]=s.price});
  rows.forEach(function(li){var c=li.dataset.code;if(P[c]==null){li.dataset.off='1';delete cart[c];return}if(+li.dataset.price!==+P[c]){li.dataset.price=P[c];li.querySelector('.p').textContent=money(P[c])+(KG[c]?'/kg':'')}});show(cur);draw()}).catch(function(){})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',live);else live();
})();
