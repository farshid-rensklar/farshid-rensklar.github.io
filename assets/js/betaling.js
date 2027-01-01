/* Admin → «Betaling» + chaufførens QR-side b.html (31. dec 2026, Farshid «بزن»).
   Skrædderi/JustDry → beløb → «Vis QR» her, eller «Send link»: Farshids egen SMS-app åbner med et link til chaufføren, som viser QR'en.
   «Kort»: vores egen app «JustDry Kort» åbner med beløbet, og kunden holder kort/telefon mod Farshids telefon (Tap to Pay).
   Er appen ikke installeret på telefonen, bruges Stripe-appen: beløbet tastes dér, og vi finder betalingen i Stripe.
   Kunden scanner og vælger selv MobilePay eller kort. Grøn kommer KUN, når stripe-webhook har sat betalingen til betalt. */
(function(){
var NM={stjerne:'Stjerne Skrædderi',justdry:'JustDry'},SV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
IC={stjerne:SV+'<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/></svg>',justdry:SV+'<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23"/></svg>',
ck:SV.replace('1.8','3')+'<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'};
var e=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
var kr=function(o){return new Intl.NumberFormat('da-DK',{minimumFractionDigits:o%100?2:0}).format(o/100)+' kr.'};
var U=function(t,x){return 'https://justdry.dk/b?'+t+(x||'')};
var how=function(m){return m==='mobilepay'?'MobilePay':m?'Kort':''};
var paid=function(s){return s==='paid'||s==='partially_refunded'||s==='refunded'};
var ac=null;function snd(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(x){}}
function ding(){try{navigator.vibrate&&navigator.vibrate([60,60,120])}catch(x){}try{if(!ac||ac.state!=='running')return;[880,1320].forEach(function(f,i){var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.16;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.32)})}catch(x){}}
var qr=function(t){return '<div class="qb">'+JDQR.svg(U(t,'.p'),300)+'</div>'};
var wait='<div class="wt"><i></i>Venter på betaling …</div>';
var green=function(biz,amt,m,btn){return '<div class="ok" role="status"><div class="ck">'+IC.ck+'</div><div class="kr">'+kr(amt)+'</div><b>Betalt</b><span>'+e(NM[biz])+(how(m)?' · '+how(m):'')+'</span>'+(btn||'')+'</div>'};

/* ---------- Admin ---------- */
var C=null,S={v:'ny',sk:null,ref:'',biz:'',kr:'',ph:'',kp:'',ks:false,fra:'',busy:false,err:'',cur:null,rows:null},box=null,tm=0;
try{S.ph=localStorage.getItem('jd_bt_ph')||''}catch(x){}
var amt=function(){var s=S.kr.replace(/\s/g,'');if(/,/.test(s))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return /^\d+(\.\d{1,2})?$/.test(s)?+s:0};
var wd=function(){return Math.max(1.3,S.kr.length*.61+.1).toFixed(2)+'em'};
var okA=function(){var a=amt();return S.biz&&a>=3&&a<=50000};
var hint=function(){var a=amt();return !S.kr?'':a<3?'Mindst 3 kr.':a>50000?'Højst 50.000 kr.':!S.biz?'Vælg Skrædderi eller JustDry':''};
var APP=/Android/i.test(navigator.userAgent)?'intent://dashboard.stripe.com/payments#Intent;scheme=https;package=com.stripe.android.dashboard;end':'https://dashboard.stripe.com/payments';
// Appen åbner admin.html?kortapp=1 efter installationen → så ved siden, at den findes på DENNE telefon
var EGEN=false;try{if(/[?&]kortapp=1/.test(location.search)){localStorage.setItem('jd_kortapp','1');history.replaceState(null,'',location.pathname+location.hash)}EGEN=/Android/i.test(navigator.userAgent)&&localStorage.getItem('jd_kortapp')==='1'}catch(x){}
var kortUrl=function(t){return 'intent://kort?'+t+'#Intent;scheme=justdry;package=dk.justdry.kort;end'};
var tel=function(q){var p=(q==null?S.ph:q).replace(/[^\d+]/g,'').replace(/^00/,'+');return /^\d{8}$/.test(p)?'+45'+p:/^\+\d{8,15}$/.test(p)?p:''};
var sms=function(r){return 'sms:'+r.phone+'?&body='+encodeURIComponent('Betaling: '+kr(r.amount)+' – '+NM[r.biz]+'\n'+U(r.token,'.d')+'\nÅbn linket, og vis koden til kunden.')};
// Kvittering til kunden: Farshids egen SMS-app åbner med teksten (1. jan 2027). «.k» og «.d» sidst i linket, fordi en kode, der slutter på «-», ellers klippes af i SMS'en. Kundens nummer gemmes ikke.
var ksms=function(r){return 'sms:'+tel(S.kp)+'?&body='+encodeURIComponent('Hej. Tak for i dag. Her er din kvittering på '+kr(r.amount)+':\nhttps://'+(r.biz==='stjerne'?'stjerneskraedderi.dk':'justdry.dk')+'/k?'+r.token+'.k\n\nVenlig hilsen\n'+NM[r.biz])};
function list(){var r=(S.rows||[]).filter(function(x){return x.status!=='cancelled'}).slice(0,12);if(!r.length)return '';
 return '<div class="li">'+r.map(function(x){var y=paid(x.status),d=new Date(x.created_at),t=d.toLocaleDateString('da-DK',{day:'numeric',month:'short',timeZone:'Europe/Copenhagen'})+' '+d.toLocaleTimeString('da-DK',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Copenhagen'});
  return '<div><b>'+kr(x.amount)+' · '+e(NM[x.biz])+'</b><em class="'+(x.status==='paid'?'y':'')+'">'+(x.status==='paid'?'✓ Betalt':x.status==='refunded'?'Refunderet':x.status==='partially_refunded'?'Delvist refunderet':'Ikke betalt')+'</em><small>'+e(t)+(how(x.method)?' · '+how(x.method):'')+'</small>'
  +(y?'<div class="ac"><button type="button" class="ln" data-bt="kvit" data-id="'+x.id+'">Send kvittering</button></div>':'<div class="ac"><button type="button" class="ln" data-bt="vis" data-id="'+x.id+'">'+(x.way==='kort'?'Åbn':'Vis QR')+'</button>'+(x.phone?'<a class="ln" href="'+e(sms(x))+'">Send igen</a>':'')+'<button type="button" class="ln" data-bt="luk" data-id="'+x.id+'">Annullér</button></div>')+'</div>'}).join('')+'</div>'}
function view(){var er=S.err?'<p class="err" role="alert">'+e(S.err)+'</p>':'';
 if(S.v==='ok')return green(S.cur.biz,S.cur.amount,S.cur.method,'<button type="button" class="ln w" data-bt="kvit">Send kvittering</button><button type="button" class="ln" data-bt="ny">Ny betaling</button>');
 if(S.v==='kvit')return '<div><div class="nm">Kvittering · '+e(NM[S.cur.biz])+'</div><div class="kr">'+kr(S.cur.amount)+'</div></div><label style="display:grid;gap:6px">Kundens mobilnummer<input class="ph" id="btKp" type="tel" inputmode="tel" autocomplete="off" maxlength="20" value="'+e(S.kp)+'"></label><button type="button" class="go" data-bt="ksend"'+(tel(S.kp)?'':' disabled')+'>'+(S.ks?'Åbn SMS igen':'Åbn SMS')+'</button><button type="button" class="ln" data-bt="'+(S.ks?'ny':'kbag')+'">'+(S.ks?'Færdig':'Tilbage')+'</button>';
 if(S.v==='qr')return '<div><div class="nm">'+e(NM[S.cur.biz])+'</div><div class="kr">'+kr(S.cur.amount)+'</div></div>'+qr(S.cur.token)+wait+er+'<div class="two"><button type="button" class="ln" data-bt="ny">Tilbage</button><button type="button" class="ln" data-bt="luk" data-id="'+S.cur.id+'">Annullér</button></div>';
 if(S.v==='kort')return '<div><div class="nm">'+e(NM[S.cur.biz])+'</div><div class="kr">'+kr(S.cur.amount)+'</div></div>'+(EGEN?'<a class="go lk" href="'+e(kortUrl(S.cur.token))+'">Åbn kortlæser</a>'+wait+er+'<div class="two"><button type="button" class="ln" data-bt="ny">Tilbage</button><button type="button" class="ln" data-bt="luk" data-id="'+S.cur.id+'">Annullér</button></div>':'<a class="go lk" href="'+e(APP)+'">Åbn Stripe</a><ol class="tr"><li><b>+</b> → Create payment → <b>Tap to Pay</b></li><li>Tast <strong>'+S.cur.amount+'</strong></li><li>Hold kort eller telefon bag på din telefon</li></ol>'+wait+er+'<div class="two"><button type="button" class="ln" data-bt="ny">Tilbage</button><button type="button" class="ln" data-bt="luk" data-id="'+S.cur.id+'">Annullér</button></div>');
 if(S.v==='sendt')return '<div><div class="nm">'+e(NM[S.cur.biz])+'</div><div class="kr">'+kr(S.cur.amount)+'</div></div>'+wait+er+'<a class="ln" href="'+e(sms(S.cur))+'">Åbn SMS igen</a><div class="two"><button type="button" class="ln" data-bt="ny">Tilbage</button><button type="button" class="ln" data-bt="luk" data-id="'+S.cur.id+'">Annullér</button></div>';
 if(S.v==='tel')return '<div><div class="nm">'+e(NM[S.biz])+'</div><div class="kr">'+kr(amt()*100)+'</div></div><label style="display:grid;gap:6px">Chaufførens mobil<input class="ph" id="btPh" type="tel" inputmode="tel" autocomplete="off" value="'+e(S.ph)+'"></label>'+er+'<button type="button" class="go" data-bt="send"'+(tel()&&!S.busy?'':' disabled')+'>Åbn SMS</button><button type="button" class="ln" data-bt="ny">Tilbage</button>';
 return '<div class="two">'+['stjerne','justdry'].map(function(b){return '<button type="button" class="ch" data-bt="biz" data-b="'+b+'" aria-pressed="'+(S.biz===b)+'">'+IC[b]+(b==='stjerne'?'Skrædderi':'JustDry')+'</button>'}).join('')+'</div>'
 +'<label class="am"><input id="btKr" inputmode="decimal" autocomplete="off" aria-label="Beløb i kroner" placeholder="0" maxlength="9" style="width:'+wd()+'" value="'+e(S.kr)+'"><span>kr.</span></label><p class="hi" id="btHi" role="status">'+hint()+'</p>'+skSel()+er
 +'<div class="tre"><button type="button" class="go" data-bt="qr"'+(okA()&&!S.busy?'':' disabled')+'>Vis QR</button><button type="button" class="go" data-bt="kort"'+(okA()&&!S.busy?'':' disabled')+'>Kort</button><button type="button" class="go n" data-bt="tel"'+(okA()&&!S.busy?'':' disabled')+'>Send link</button></div>'+list()}
function draw(){if(box&&box.isConnected)box.innerHTML=view()}
async function load(){var r=await C.db.from('direkte_betalinger').select('id,created_at,token,biz,amount,way,phone,status,method').order('id',{ascending:false}).limit(30);if(r.error){if(!S.rows)S.err='Kunne ikke hente betalingerne.';return false}S.rows=r.data||[];return true}
// Skrædderordrer, der ikke er betalt: vælges ordren, bliver den selv sat til betalt, og «Retur» finder betalingen på SK-nummeret (1. jan 2027)
async function loadSk(){var r=await C.db.from('sk_orders').select('id,code,name,total,status,paid,source').eq('source','online').eq('paid',false).order('id',{ascending:false}).limit(40);if(!r.error)S.sk=(r.data||[]).filter(function(x){return x.code&&x.source==='online'&&!x.paid&&['bekraeftet','hentet','i_arbejde','klar','leveret'].indexOf(x.status)>=0})}
var skSel=function(){return S.biz==='stjerne'&&S.sk&&S.sk.length?'<label style="display:grid;gap:6px">Ordre (valgfri)<select class="ph" id="btRef" style="font-size:17px;font-weight:400"><option value="">Ingen</option>'+S.sk.map(function(x){return '<option value="'+e(x.code)+'"'+(S.ref===x.code?' selected':'')+'>'+e(x.code+' · '+(x.name||'')+(x.total?' · '+kr(x.total*100):''))+'</option>'}).join('')+'</select></label>':''};
async function make(way){if(S.busy)return null;S.busy=true;S.err='';draw();var r;try{r=await C.db.rpc('betaling_ny',{p_biz:S.biz,p_kr:amt(),p_way:way,p_phone:way==='link'?tel():null,p_ref:S.biz==='stjerne'&&S.ref?S.ref:null})}catch(x){r={error:x}}S.busy=false;
 if(r.error||!r.data){S.err='Det lykkedes ikke. Prøv igen.';draw();return null}return {id:r.data.id,token:r.data.token,amount:r.data.amount,biz:r.data.biz,phone:way==='link'?tel():null,status:'open'}}
var igang=false;
var igen=false;
async function look(){if(igang){igen=true;return}if(document.visibilityState!=='visible'||!navigator.onLine)return;igang=true;
 try{var before=JSON.stringify(S.rows),ok=false,hit=function(){return S.cur&&S.rows&&S.rows.find(function(x){return x.id===S.cur.id&&x.status==='paid'})};
  try{ok=await load()}catch(x){}
  // Appen har allerede skrevet «betalt» → grøn med det samme. Ellers leder serveren i Stripe
  if(S.v==='kort'&&S.cur&&!hit()){try{await C.db.functions.invoke('betaling',{body:{a:'kort',id:S.cur.id}})}catch(x){}try{ok=await load()}catch(x){}}
  if(ok&&S.cur&&(S.v==='qr'||S.v==='sendt'||S.v==='kort')){var c=hit();if(c){S.cur=c;S.v='ok';S.kr='';ding();draw()}}
  else if(ok&&S.v==='ny'&&JSON.stringify(S.rows)!==before){var a=document.activeElement;if(!(a&&a.id==='btKr'))draw()}
 }finally{igang=false}if(igen){igen=false;return look()}}
function tick(){clearTimeout(tm);if(!box||!box.isConnected)return;tm=setTimeout(async function(){await look();tick()},S.v==='qr'||S.v==='sendt'?2000:S.v==='kort'?3000:8000)}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&box&&box.isConnected&&(S.v==='kort'||S.v==='qr'||S.v==='sendt'))look().then(tick)});
async function click(b){var a=b.dataset.bt;snd();
 if(a==='biz'){S.biz=b.dataset.b;S.ref='';S.err='';draw();if(S.biz==='stjerne'&&!S.sk)loadSk().then(function(){var s=document.getElementById('btKr');if(S.v!=='ny')return;var f=document.activeElement===s;draw();if(f){s=document.getElementById('btKr');s.focus()}});if(!S.kr){var k=document.getElementById('btKr');if(k)k.focus()}return}
 if(a==='ny'){if(S.v==='ok'||(S.v==='kvit'&&S.fra==='ok')){S.biz='';S.kr='';S.ref='';S.sk=null}S.v='ny';S.cur=null;S.err='';draw();load().then(draw);tick();return}
 if(a==='kvit'){var w=b.dataset.id?(S.rows||[]).find(function(x){return x.id===+b.dataset.id}):S.cur;if(!w)return;S.fra=S.v;S.cur=w;S.v='kvit';S.kp='';S.ks=false;S.err='';draw();scrollTo(0,0);var i=document.getElementById('btKp');if(i)i.focus();return}
 if(a==='kbag'){S.v=S.fra==='ok'?'ok':'ny';if(S.v==='ny')S.cur=null;draw();tick();return}
 if(a==='ksend'){if(!tel(S.kp))return;S.ks=true;draw();location.href=ksms(S.cur);return}
 if(a==='tel'){if(!okA())return;S.v='tel';S.err='';draw();var p=document.getElementById('btPh');if(p&&!S.ph)p.focus();return}
 if(a==='qr'||a==='kort'){if(!okA())return;var r=await make(a);if(!r)return;S.cur=r;S.v=a;draw();tick();if(a==='kort'&&EGEN)location.href=kortUrl(r.token);return}
 if(a==='send'){if(!tel())return;try{localStorage.setItem('jd_bt_ph',S.ph)}catch(x){}var q=await make('link');if(!q)return;S.cur=q;S.v='sendt';draw();tick();location.href=sms(q);return}
 if(a==='vis'){var v=(S.rows||[]).find(function(x){return x.id===+b.dataset.id});if(v){S.cur=v;S.v=v.way==='kort'?'kort':'qr';S.err='';draw();tick();scrollTo(0,0)}return}
 if(a==='luk'){if(!confirm('Annullér betalingen? Linket virker ikke mere.'))return;b.disabled=true;var x=null;try{x=await C.db.functions.invoke('betaling',{body:{a:'luk',id:+b.dataset.id}})}catch(z){}
  if(!x||x.error||!x.data){S.err='Kunne ikke annulleres. Prøv igen.';draw();return}
  if(x.data.state==='cancelled'){S.v='ny';S.cur=null;S.err='';await load();draw();tick()}else{S.err='Kunden har lige betalt.';draw();tick()}}}
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-bt]');if(b&&C&&box&&box.contains(b)){ev.preventDefault();ev.stopPropagation();if(!b.disabled)click(b)}});
document.addEventListener('input',function(ev){if(!box||!box.contains(ev.target))return;if(ev.target.id==='btKr'){S.kr=ev.target.value;ev.target.style.width=wd();document.getElementById('btHi').textContent=hint();box.querySelectorAll('[data-bt=qr],[data-bt=kort],[data-bt=tel]').forEach(function(b){b.disabled=!okA()})}if(ev.target.id==='btKp'){S.kp=ev.target.value;box.querySelector('[data-bt=ksend]').disabled=!tel(S.kp)}if(ev.target.id==='btPh'){S.ph=ev.target.value;box.querySelector('[data-bt=send]').disabled=!tel()}});

document.addEventListener('change',function(ev){if(!box||ev.target.id!=='btRef'||!box.contains(ev.target))return;S.ref=ev.target.value;var x=(S.sk||[]).find(function(y){return y.code===S.ref});if(x&&x.total)S.kr=String(x.total);draw()});

/* ---------- b.html ---------- */
async function side(el){var m=/^\?([\w-]{16})(\.[pkad])?$/.exec(location.search),t=m&&m[1],k=m&&m[2]&&m[2]!=='.d'?m[2]:'',J=window.JUSTDRY,seen=false,n=0;
 var api=async function(a){var r=await fetch(J.supabaseUrl+'/functions/v1/betaling',{method:'POST',headers:{'Content-Type':'application/json',apikey:J.supabaseAnonKey},body:JSON.stringify({t:t,a:a})});var j=await r.json().catch(function(){return {}});j._s=r.status;return j};
 var msg=function(x,b){el.innerHTML='<div class="in"><div class="kr" style="font-size:26px;line-height:1.3;letter-spacing:0">'+e(x)+'</div>'+(b||'')+'</div>'};
 var dead=function(){msg('Linket virker ikke længere.')};if(!t)return dead();
 var done=function(d){el.innerHTML=green(d.biz,d.amount,d.method);ding()};
 var again='<button type="button" class="go" id="btGo">Prøv igen</button>';
 var open=async function(){msg('Åbner betaling …');var r;try{r=await api('pay')}catch(x){r={}}if(r.url&&/^https:\/\/checkout\.stripe\.com\//.test(r.url)){location.replace(r.url);return}if(r.paid){k='.k';return poll()}if(r._s===409||r._s===404||r._s===400)return dead();msg('Der er ingen forbindelse lige nu.',again);document.getElementById('btGo').onclick=open};
 if(k==='.p')return open();
 if(k==='.a'){msg('Der er ikke betalt endnu.',again);document.getElementById('btGo').onclick=open;return}
 document.addEventListener('pointerdown',snd);var lock=function(){try{if(navigator.wakeLock&&document.visibilityState==='visible')navigator.wakeLock.request('screen').catch(function(){})}catch(x){}};if(!k){lock();document.addEventListener('visibilitychange',lock)}
 async function poll(){var d=null;if(!seen||document.visibilityState==='visible'){try{d=await api('se')}catch(x){}}
  if(d&&d.state){if(paid(d.state))return done(d);if(d.state==='cancelled')return dead();
   if(!seen){seen=true;if(k==='.k')msg('Et øjeblik …');else el.innerHTML='<div class="in"><div><div class="nm">'+e(NM[d.biz])+'</div><div class="kr">'+kr(d.amount)+'</div></div>'+qr(t)+'<div class="nm" style="color:inherit">Scan koden med din telefon</div>'+wait+'</div>'}}
  else if(d&&(d._s===404||d._s===400))return dead();else if(!seen&&(d||!navigator.onLine))msg('Der er ingen forbindelse lige nu.');
  setTimeout(poll,++n>300?10000:2000)}
 poll()}
// Appen «JustDry Kort» viser denne side og henter selv adgang til kortlæseren, mens beløbet tastes
var adg='';
var app={klar:function(){return !!(C&&box&&box.isConnected)},svar:function(){return adg},groen:function(){return S.v==='ok'},nu:function(){look().then(tick);return true},
 hent:function(){adg='';if(!C)return false;C.db.functions.invoke('betaling',{body:{a:'adgang'}}).then(function(r){adg=JSON.stringify(r&&!r.error&&r.data&&r.data.secrets?r.data:{error:1})},function(){adg='{"error":1}'});return true}};
window.JDBetal={app:app,init:function(c){C=c},html:function(){return '<link rel="stylesheet" href="assets/betaling.css?v=71c001ef"><div class="bt" id="btBox">'+view()+'</div>'},attach:function(){box=document.getElementById('btBox');if(!box)return;if(!S.rows)load().then(draw);tick()},side:side};
})();
