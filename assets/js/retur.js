/* Admin → «Retur» (1. jan 2027, Farshid «بزن»): find ordren → beløb → pengene går tilbage til kundens kort/MobilePay.
   Med vilje enkel (Farshid): ingen fotos, ingen valg af tøj, noten er valgfri og ses kun af os. Kunden ser kun beløb og dato.
   Knappen skal trykkes to gange (ikke confirm(): siden vises også inde i appen JustDry Kort). SMS'en sendes fra Farshids egen SMS-app. */
(function(){
var C=null,box=null,S={v:'find',q:'',hits:null,cur:null,kr:'',note:'',sure:false,busy:false,err:'',rows:null,res:null};
var NM={stjerne:'Stjerne Skrædderi',justdry:'JustDry'};
var CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
var e=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
var kr=function(o){return new Intl.NumberFormat('da-DK',{minimumFractionDigits:o%100?2:0}).format(o/100)+' kr.'};
var how=function(m){return m==='mobilepay'?'MobilePay':m?'kort':''};
var day=function(d){return new Date(d).toLocaleDateString('da-DK',{day:'numeric',month:'short',timeZone:'Europe/Copenhagen'})};
var amt=function(){var s=S.kr.replace(/\s/g,'');if(/,/.test(s))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return /^\d+(\.\d{1,2})?$/.test(s)?Math.round(+s*100):0};
var left=function(h){return Math.max(0,h.paid-h.refunded)};
var WHY={ingen:'Der er ikke betalt endnu.',uden_om:'Betalt kontant eller uden om systemet. Giv pengene tilbage med hånden.',ikke_talt:'Tøjet er ikke talt op endnu. Ret ordren under Ordrer.'};
var why=function(h){return WHY[h.why]||(left(h)?'':'Hele beløbet er givet tilbage.')};
var FEJL={aendret:'Beløbet er ændret imens. Tjek tallet, og prøv igen.',for_meget:'Beløbet er større end det, kunden har betalt.',saldo:'Der er ikke penge nok på Stripe-kontoen lige nu. Prøv igen, når der er kommet nye betalinger.',ikke_talt:WHY.ikke_talt,ingen:WHY.ingen,forbidden:'Log ind igen.'};
// Kundens eget link: ordresiden, skrædderiets side – ellers kvitteringen. Koden i linket er den samme som i de andre SMS'er (o.html)
var link=function(h,t){if(h.kind==='ordre'&&h.token){var b='';h.token.replace(/-/g,'').replace(/../g,function(x){b+=String.fromCharCode(parseInt(x,16))});return 'https://justdry.dk/o?'+btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')+({en:'e',de:'g',sv:'s'}[h.lang]||'d')}
 if(h.kind==='sk'&&h.token)return 'https://stjerneskraedderi.dk/s.html?t='+h.token;return t?'https://'+(h.biz==='stjerne'?'stjerneskraedderi.dk':'justdry.dk')+'/k?'+t+'.r':''};
var TX={da:['Vi har betalt {k} tilbage til dig. Der kan gå 5-10 bankdage, før pengene står på din konto.','Se det her: ','Venlig hilsen'],en:['We have refunded {k} to you. It can take 5-10 business days before the money is in your account.','See it here: ','Kind regards'],de:['Wir haben dir {k} erstattet. Es kann 5-10 Bankarbeitstage dauern, bis das Geld auf deinem Konto ist.','Hier ansehen: ','Viele Grüße'],sv:['Vi har betalat tillbaka {k} till dig. Det kan ta 5-10 bankdagar innan pengarna finns på ditt konto.','Se det här: ','Vänliga hälsningar']};
var sms=function(){var h=S.cur,r=S.res,t=TX[h.lang]||TX.da,l=link(h,r.token),p=String(h.phone||'').replace(/[^\d+]/g,'');if(/^\d{8}$/.test(p))p='+45'+p;
 return 'sms:'+p+'?&body='+encodeURIComponent(t[0].replace('{k}',kr(r.ore))+(l?'\n'+t[1]+l:'')+'\n\n'+t[2]+'\n'+NM[h.biz])};
var card=function(h,b){return (b?'<button type="button" class="rt-c" data-rt="vaelg" data-i="'+b.i+'">':'<div class="rt-c">')+'<b>'+e(h.name||h.code)+'</b><em>'+(h.biz==='stjerne'?'Skrædderi':'JustDry')+'</em><small>'+e((h.name?h.code+' · ':'')+day(h.at))+'</small><small>'+(h.paid?'Betalt '+kr(h.paid)+(how(h.method)?' · '+how(h.method):''):'')+'</small>'+(h.refunded?'<small class="rt-r">Givet tilbage '+kr(h.refunded)+'</small>':'')+(b?'</button>':'</div>')};
function list(){var r=S.rows||[];if(!r.length)return '';return '<div class="nm" style="text-align:left;margin-top:6px">Seneste</div><div class="li">'+r.map(function(x){return '<div><b>'+kr(x.amount)+' · '+e(x.code||'')+'</b><em>'+day(x.created_at)+'</em><small>'+(x.biz==='stjerne'?'Skrædderi':'JustDry')+(how(x.method)?' · '+how(x.method):'')+(x.note?' · '+e(x.note):'')+'</small>'+(x.no?'<div class="ac"><a class="ln" href="/k?'+e(x.token)+'.r" target="_blank" rel="noopener">Se kvittering</a></div>':'')+'</div>'}).join('')+'</div>'}
function view(){var er=S.err?'<p class="err" role="alert">'+e(S.err)+'</p>':'',h=S.cur;
 if(S.v==='ok'){return '<div class="ok" role="status"><div class="ck">'+CK+'</div><div class="kr">'+kr(S.res.ore)+'</div><b>Givet tilbage</b><span>'+e(h.name||h.code)+(how(h.method)?' · '+how(h.method):'')+'</span>'+(h.phone?'<a class="ln w" href="'+e(sms())+'">Send SMS</a>':'')+(S.res.token?'<a class="ln" href="/k?'+e(S.res.token)+'.r" target="_blank" rel="noopener">Se kvittering</a>':'')+'<button type="button" class="ln" data-rt="ny">Færdig</button></div>'}
 if(S.v==='giv'){var w=why(h),a=amt(),L=left(h),over=a>L;if(w)return card(h)+'<p class="hi" style="color:inherit">'+e(w)+'</p><button type="button" class="ln" data-rt="tilbage">Tilbage</button>';
  if(S.sure)return card(h)+'<div><div class="nm">Giv tilbage</div><div class="kr">'+kr(a)+'</div></div><p class="hi">Pengene går til kundens '+(how(h.method)||'kort')+'. Det kan ikke fortrydes.</p>'+er+'<button type="button" class="go" data-rt="giv"'+(S.busy?' disabled':'')+'>'+(S.busy?'Sender …':'Ja, giv '+kr(a)+' tilbage')+'</button><button type="button" class="ln" data-rt="nej"'+(S.busy?' disabled':'')+'>Fortryd</button>';
  return card(h)+'<label class="am"><input id="rtKr" inputmode="decimal" autocomplete="off" maxlength="9" placeholder="0" aria-label="Beløb i kroner" value="'+e(S.kr)+'" style="width:'+wd()+'"><span>kr.</span></label><p class="hi" id="rtHi">'+hint()+'</p><button type="button" class="ln" data-rt="alt">Hele beløbet ('+kr(L)+')</button><label class="rt-l">Note (valgfri, kun til dig)<input class="ph rt-n" id="rtNo" maxlength="200" autocomplete="off" value="'+e(S.note)+'"></label>'+er+'<button type="button" class="go" data-rt="sikker"'+(a&&!over?'':' disabled')+'>'+btn()+'</button><button type="button" class="ln" data-rt="tilbage">Tilbage</button>'}
 var r='<label class="rt-l">Ordrenummer eller mobilnummer<input class="ph" id="rtQ" autocomplete="off" autocapitalize="characters" enterkeyhint="search" maxlength="30" value="'+e(S.q)+'"></label>'+er+'<button type="button" class="go" data-rt="find"'+(S.q.trim().length>2&&!S.busy?'':' disabled')+'>'+(S.busy?'Søger …':'Find')+'</button>';
 if(S.hits)r+=S.hits.length?S.hits.map(function(x,i){return card(x,{i:i})}).join(''):'<p class="hi" style="color:inherit">Ingen ordre fundet. Du kan også skrive nummeret fra kvitteringen.</p>';
 return r+(S.hits?'':list())}
var wd=function(){return Math.max(1.3,S.kr.length*.61+.1).toFixed(2)+'em'};
var hint=function(){return amt()>left(S.cur)?'Højst '+kr(left(S.cur)):''};
var btn=function(){var a=amt();return a&&a<=left(S.cur)?'Giv '+kr(a)+' tilbage':'Giv penge tilbage'};
function draw(){if(box&&box.isConnected)box.innerHTML=view()}
async function load(){var r=await C.from('refusioner').select('token,created_at,biz,code,amount,no,method,note').order('id',{ascending:false}).limit(12);if(!r.error)S.rows=r.data||[]}
async function find(){var q=S.q.trim();if(q.length<3||S.busy)return;S.busy=true;S.err='';S.hits=null;draw();var r;try{r=await C.rpc('retur_find',{p_q:q})}catch(x){r={error:x}}S.busy=false;
 if(r.error){S.err='Kunne ikke søge. Prøv igen.';draw();return}S.hits=r.data||[];if(S.hits.length===1)pick(S.hits[0]);else draw()}
function pick(h){S.cur=h;S.v='giv';S.kr='';S.note='';S.sure=false;S.err='';draw();scrollTo(0,0);var k=document.getElementById('rtKr');if(k)k.focus()}
async function giv(){if(S.busy)return;S.busy=true;S.err='';draw();var h=S.cur,a=amt(),x,f='';
 try{x=await C.functions.invoke('retur',{body:{a:'giv',kind:h.kind,id:h.id,kr:a/100,seen:h.refunded,note:S.note}})}catch(z){x={error:z}}
 S.busy=false;if(x&&!x.error&&x.data&&x.data.ok){S.res={ore:Math.round(x.data.kr*100),token:x.data.token};S.v='ok';draw();scrollTo(0,0);load();return}
 var b={};try{b=await x.error.context.json()}catch(z){}f=b.error||'';S.sure=false;
 S.err=b.sendt?'Kun '+kr(b.sendt)+' blev sendt tilbage. Resten mislykkedes.':FEJL[f]||(f?'Det lykkedes ikke. Der er ikke sendt penge.':'Ingen forbindelse. Tjek «Seneste», før du prøver igen.');
 // Hent altid de rigtige tal igen, så man aldrig trykker på et gammelt beløb
 try{var r=await C.rpc('retur_find',{p_q:h.kind==='ekspres'||h.kind==='direkte'||/Reparation/.test(h.code)?S.q:h.code}),n=(r.data||[]).find(function(y){return y.kind===h.kind&&y.id===h.id});if(n)S.cur=n}catch(z){}
 draw()}
function click(b){var a=b.dataset.rt;
 if(a==='find')return find();if(a==='vaelg')return pick(S.hits[+b.dataset.i]);
 if(a==='alt'){S.kr=String(left(S.cur)/100).replace('.',',');S.err='';return draw()}
 if(a==='sikker'){if(!amt()||amt()>left(S.cur))return;S.sure=true;S.err='';draw();scrollTo(0,0);return}
 if(a==='nej'){S.sure=false;return draw()}if(a==='giv')return giv();
 if(a==='tilbage'){S.v='find';S.cur=null;S.err='';if(S.hits&&S.hits.length<2)S.hits=null;return draw()}
 if(a==='ny'){S.v='find';S.q='';S.hits=null;S.cur=null;S.kr='';S.note='';S.sure=false;S.err='';draw();load().then(draw)}}
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-rt]');if(b&&C&&box&&box.contains(b)){ev.preventDefault();ev.stopPropagation();if(!b.disabled)click(b)}});
document.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&ev.target.id==='rtQ'&&box&&box.contains(ev.target)){ev.preventDefault();find()}});
document.addEventListener('input',function(ev){if(!box||!box.contains(ev.target))return;var t=ev.target;
 if(t.id==='rtQ'){S.q=t.value;box.querySelector('[data-rt=find]').disabled=S.q.trim().length<3}if(t.id==='rtNo')S.note=t.value;
 if(t.id==='rtKr'){S.kr=t.value;t.style.width=wd();document.getElementById('rtHi').textContent=hint();var g=box.querySelector('[data-rt=sikker]');g.textContent=btn();g.disabled=!amt()||amt()>left(S.cur)}});
window.JDRetur={init:function(c){C=c},html:function(){return '<link rel="stylesheet" href="assets/betaling.css?v=71c001ef"><div class="bt" id="rtBox">'+view()+'</div>'},attach:function(){box=document.getElementById('rtBox');if(box&&!S.rows)load().then(function(){if(S.v==='find'&&!S.hits&&!(document.activeElement&&document.activeElement.id==='rtQ'))draw();else if(S.v==='find'&&!S.hits){var q=document.getElementById('rtQ');draw();q=document.getElementById('rtQ');q.focus();q.setSelectionRange(9999,9999)}})}};
})();
