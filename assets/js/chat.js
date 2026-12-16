/* JustDry – kundechat på hjemmesiden (Edge Function "chat"). Ingen cookies; samtalen ligger kun i hukommelsen, til siden lukkes.
   Svar laves af AI ud fra JustDrys egne oplysninger. Vil kunden tale med et menneske, sendes navn/telefon til info@justdry.dk. */
(function(){
  const cfg=window.JUSTDRY||{};if(!cfg.supabaseUrl||!cfg.supabaseAnonKey||cfg.chat===false||window.__jdChat)return;window.__jdChat=1;
  const L=(document.documentElement.lang||'da').slice(0,2),lang=['da','en','de','sv'].includes(L)?L:'da';
  const T={
    da:{open:'Spørg os',title:'Spørg JustDry',hi:'Velkommen til JustDry! Hvordan kan vi hjælpe dig?',ph:'Skriv dit spørgsmål …',send:'Send',ai:'Svarene laves af AI og kan tage fejl. Skriv ikke personlige oplysninger her.',priv:'Privatliv',
      human:'Kontakt en medarbejder',name:'Navn',phone:'Telefon',email:'E-mail (valgfri)',msg:'Hvad drejer det sig om?',cSend:'Bed om at blive kontaktet',cOk:'Tak! Vi kontakter dig hurtigst muligt.',cErr:'Det lykkedes ikke. Skriv til info@justdry.dk eller ring 53 25 67 70.',err:'Der skete en fejl. Prøv igen om lidt.',close:'Luk',need:'Skriv dit navn og telefonnummer eller e-mail.'},
    en:{open:'Ask us',title:'Ask JustDry',hi:'Welcome to JustDry! How can we help you?',ph:'Type your question …',send:'Send',ai:'Answers are made by AI and can be wrong. Please don’t share personal details here.',priv:'Privacy',
      human:'Contact a person',name:'Name',phone:'Phone',email:'E-mail (optional)',msg:'What is it about?',cSend:'Ask us to contact me',cOk:'Thank you! We will contact you as soon as possible.',cErr:'That didn’t work. Write to info@justdry.dk or call +45 53 25 67 70.',err:'Something went wrong. Please try again.',close:'Close',need:'Please enter your name and phone or e-mail.'},
    de:{open:'Fragen Sie uns',title:'Fragen Sie JustDry',hi:'Willkommen bei JustDry! Wie können wir Ihnen helfen?',ph:'Ihre Frage …',send:'Senden',ai:'Die Antworten erstellt eine KI, sie können Fehler enthalten. Bitte keine persönlichen Daten eingeben.',priv:'Datenschutz',
      human:'Mitarbeiter kontaktieren',name:'Name',phone:'Telefon',email:'E-Mail (optional)',msg:'Worum geht es?',cSend:'Um Rückmeldung bitten',cOk:'Danke! Wir melden uns so schnell wie möglich.',cErr:'Das hat nicht geklappt. Schreiben Sie an info@justdry.dk oder rufen Sie +45 53 25 67 70 an.',err:'Ein Fehler ist aufgetreten. Bitte später erneut versuchen.',close:'Schließen',need:'Bitte Name und Telefon oder E-Mail angeben.'},
    sv:{open:'Fråga oss',title:'Fråga JustDry',hi:'Välkommen till JustDry! Hur kan vi hjälpa dig?',ph:'Skriv din fråga …',send:'Skicka',ai:'Svaren skapas av AI och kan vara fel. Skriv inga personuppgifter här.',priv:'Integritet',
      human:'Kontakta en medarbetare',name:'Namn',phone:'Telefon',email:'E-post (valfritt)',msg:'Vad gäller det?',cSend:'Be oss kontakta mig',cOk:'Tack! Vi kontaktar dig så snart som möjligt.',cErr:'Det gick inte. Skriv till info@justdry.dk eller ring +45 53 25 67 70.',err:'Något gick fel. Försök igen om en stund.',close:'Stäng',need:'Skriv ditt namn och telefon eller e-post.'}}[lang];
  const PRIV={da:'privatlivspolitik.html',en:'privacy.html',de:'datenschutz.html',sv:'integritet.html'}[lang];
  const root=(document.querySelector('script[src*="assets/js/chat.js"]')||{}).getAttribute?.('src').replace(/assets\/js\/chat\.js.*$/,'')||'';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const css=`.jdc-b{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:150;display:flex;align-items:center;justify-content:center;gap:8px;height:56px;min-width:56px;border:0;border-radius:999px;padding:0 22px 0 18px;background:#C9A45A;color:#071D32;font:600 15px Inter,system-ui,sans-serif;box-shadow:0 6px 18px rgba(4,16,28,.35),0 1px 3px rgba(4,16,28,.25);cursor:pointer;transition:transform .15s ease,box-shadow .15s ease,background .15s ease,bottom .25s ease}
@media (hover:hover){.jdc-b:hover{background:#D4B26B;transform:translateY(-1px);box-shadow:0 10px 24px rgba(4,16,28,.4),0 1px 3px rgba(4,16,28,.25)}}
.jdc-b:focus-visible{outline:3px solid #E9CC88;outline-offset:3px}
.jdc-b svg{width:24px;height:24px;flex:none}
.jdc-b{width:56px;padding:0}.jdc-b span{display:none} /* altid kun den runde knap (også på computer) */
@media (max-width:760px){.jdc-b.sm{width:48px;height:48px;min-width:48px;right:10px}.jdc-b.sm svg{width:21px;height:21px}}
.jdc-b{transition-property:transform,box-shadow,background,bottom,opacity}.jdc-b.scr{opacity:0;transform:scale(.6);pointer-events:none}
@media (prefers-reduced-motion:reduce){.jdc-b{transition:none}.jdc-b:hover{transform:none}}
.jdc-p{position:fixed;right:16px;bottom:20px;z-index:9991;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 40px));display:flex;flex-direction:column;background:#fff;border-radius:18px;box-shadow:0 18px 50px rgba(7,29,50,.3);overflow:hidden;font:15px/1.45 Inter,system-ui,sans-serif;color:#1D2B3A}
@media (max-width:760px){.jdc-p{right:0;left:0;width:auto;bottom:0;height:85vh;height:85dvh;border-radius:18px 18px 0 0;padding-bottom:env(safe-area-inset-bottom);background:#fff}
.jdc-s{position:fixed;inset:0;z-index:9990;background:rgba(4,16,28,.55)}
.jdc-g{position:absolute;top:7px;left:50%;width:40px;height:5px;margin-left:-20px;border-radius:3px;background:rgba(233,204,136,.55)}
.jdc-h{position:relative;padding-top:20px;touch-action:none}
.jdc-p.drag{transition:none}.jdc-p{transition:transform .22s ease}
html.jdc-open,html.jdc-open body{overflow:hidden}}
@media (min-width:761px){.jdc-s,.jdc-g{display:none}}
.jdc-h{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;background:#071D32;color:#E9CC88;font-weight:700}
.jdc-h button{background:none;border:0;color:#E9CC88;font-size:24px;line-height:1;cursor:pointer;padding:0 4px}
.jdc-m{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#F7F4EE}.jdc-m>:first-child{margin-top:auto}
.jdc-m .u,.jdc-m .a{max-width:85%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}
.jdc-m .u{align-self:flex-end;background:#071D32;color:#fff;border-bottom-right-radius:4px}
.jdc-m .a{align-self:flex-start;background:#fff;border:1px solid #E8E2D6;border-bottom-left-radius:4px}
.jdc-m .a a{color:#071D32}.jdc-m .dots{opacity:.6}
.jdc-c{display:grid;gap:6px;background:#fff;border:1px solid #E8E2D6;border-radius:14px;padding:10px}
.jdc-c input,.jdc-c textarea{font:inherit;border:1px solid #DDD5C6;border-radius:10px;padding:8px 10px;font-size:16px}
.jdc-c button,.jdc-hb{border:0;border-radius:10px;padding:10px;background:#C9A45A;color:#071D32;font-weight:700;cursor:pointer;font:inherit;font-weight:700}
.jdc-hb{background:none;border:1px solid #C9A45A;padding:6px 10px;align-self:flex-start;font-size:14px}
.jdc-f{display:flex;gap:8px;padding:10px;border-top:1px solid #EEE9DD;background:#fff}
.jdc-f textarea{flex:1;resize:none;font:inherit;font-size:16px;border:1px solid #DDD5C6;border-radius:12px;padding:9px 11px;height:44px}
.jdc-f button{border:0;border-radius:12px;padding:0 16px;background:#C9A45A;color:#071D32;font-weight:700;cursor:pointer}
.jdc-n{padding:6px 14px 10px;font-size:12px;color:#6B7785;background:#fff}.jdc-n a{color:#6B7785}`;
  const st=document.createElement('style');st.textContent=css;document.head.append(st);
  const btn=document.createElement('button');btn.type='button';btn.className='jdc-b';btn.setAttribute('aria-label',T.open);
  btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c5 0 9 3.4 9 7.6s-4 7.6-9 7.6c-1 0-2-.1-2.9-.4L5 20l1-3.6C4.2 15 3 13.1 3 11.1 3 6.9 7 3.5 12 3.5z" fill="currentColor"/><circle cx="8.2" cy="11.1" r="1.35" fill="#E9CC88"/><circle cx="12" cy="11.1" r="1.35" fill="#E9CC88"/><circle cx="15.8" cy="11.1" r="1.35" fill="#E9CC88"/></svg><span>'+esc(T.open)+'</span>';
  document.body.append(btn);
  // mens man scroller, forsvinder knappen helt (dækker ikke priser/tal) – kommer igen 1,2 sek. efter man stopper
  {let st=null;addEventListener('scroll',()=>{btn.classList.add('scr');clearTimeout(st);st=setTimeout(()=>btn.classList.remove('scr'),1200)},{passive:true})}
  // ligger der en bjælke i bunden (kurven på bestillingssiden, «Bestil»-pillen på mobilen), sidder chat-knappen lige over den
  if(document.getElementById('mbar'))btn.classList.add('sm'); // bestillingssiden: lidt mindre, så den ikke dækker formularen
  const bars=['mbar','scta'].map(id=>document.getElementById(id)).filter(Boolean);
  const shown=el=>getComputedStyle(el).display!=='none'&&(el.id!=='scta'||el.classList.contains('on'));
  const lift=()=>{let h=0;for(const el of bars)if(shown(el))h=Math.max(h,el.offsetHeight+(parseFloat(getComputedStyle(el).bottom)||0));btn.style.bottom=h?(h+12)+'px':''};
  if(bars.length){const mo=new MutationObserver(lift);bars.forEach(el=>mo.observe(el,{attributes:true,attributeFilter:['hidden','class','style']}));addEventListener('resize',lift);lift()}
  let panel=null,scrim=null,pushed=false,msgs=[],busy=false,ended=false;const mob=()=>matchMedia('(max-width:760px)').matches;
  const url=cfg.supabaseUrl.replace(/\/$/,'')+'/functions/v1/chat';
  const post=b=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json',apikey:cfg.supabaseAnonKey,Authorization:'Bearer '+cfg.supabaseAnonKey},body:JSON.stringify(b)}).then(r=>r.json());
  const link=t=>esc(t).replace(/https:\/\/justdry\.dk\/[A-Za-z0-9/._-]*/g,u=>`<a href="${u}">${u.replace('https://','')}</a>`).replace(/info@justdry\.dk/g,'<a href="mailto:info@justdry.dk">info@justdry.dk</a>');
  function add(cls,html){const d=document.createElement('div');d.className=cls;d.innerHTML=html;panel.querySelector('.jdc-m').append(d);d.scrollIntoView({block:'end'});return d}
  function contactForm(){if(panel.querySelector('.jdc-c'))return;const f=document.createElement('form');f.className='jdc-c';
    f.innerHTML=`<b>${esc(T.human)}</b><input name="n" autocomplete="name" placeholder="${esc(T.name)}" maxlength="80"><input name="p" type="tel" autocomplete="tel" placeholder="${esc(T.phone)}" maxlength="20"><input name="e" type="email" autocomplete="email" placeholder="${esc(T.email)}" maxlength="120"><textarea name="m" rows="2" placeholder="${esc(T.msg)}" maxlength="1000"></textarea><button type="submit">${esc(T.cSend)}</button>`;
    panel.querySelector('.jdc-m').append(f);f.scrollIntoView({block:'end'});f.n.focus();
    f.addEventListener('submit',async e=>{e.preventDefault();const n=f.n.value.trim(),p=f.p.value.trim(),em=f.e.value.trim();if(!n||(!p&&!em)){alertMsg(T.need);return}
      f.querySelector('button').disabled=true;
      const tr=msgs.map(m=>(m.role==='user'?'Kunde: ':'Chat: ')+m.content).join('\n');
      try{const r=await post({lang,contact:{name:n,phone:p,email:em,message:f.m.value.trim(),transcript:tr,lang}});if(r&&r.ok){f.replaceWith(Object.assign(document.createElement('div'),{className:'a',textContent:T.cOk}))}else throw 0}
      catch(_){f.querySelector('button').disabled=false;alertMsg(T.cErr)}})}
  function alertMsg(t){add('a',esc(t))}
  async function send(text){if(busy||ended||!text)return;busy=true;msgs.push({role:'user',content:text});add('u',esc(text));const w=add('a dots','…');
    try{const r=await post({lang,messages:msgs,page:/\/hotel(\.html)?$/.test(location.pathname)?'hotel':/\/ekspres(\.html)?$/.test(location.pathname)?'ekspres':'other'});w.remove();const rep=(r&&r.reply)||T.err;msgs.push({role:'assistant',content:rep});add('a',link(rep));if(r&&r.contact)contactForm();if(r&&r.end)ended=true}
    catch(_){w.remove();add('a',esc(T.err))}busy=false}
  function open(){if(!panel){panel=document.createElement('div');panel.className='jdc-p';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',T.title);
      panel.innerHTML=`<div class="jdc-h"><i class="jdc-g" aria-hidden="true"></i><span>${esc(T.title)}</span><button type="button" aria-label="${esc(T.close)}">×</button></div><div class="jdc-m" aria-live="polite"><div class="a">${esc(T.hi)}</div><button type="button" class="jdc-hb">${esc(T.human)}</button></div>
        <form class="jdc-f"><textarea rows="1" maxlength="600" placeholder="${esc(T.ph)}" aria-label="${esc(T.ph)}"></textarea><button type="submit">${esc(T.send)}</button></form><div class="jdc-n">${esc(T.ai)} <a href="${PRIV}">${esc(T.priv)}</a></div>`;
      scrim=document.createElement('div');scrim.className='jdc-s';scrim.hidden=true;scrim.addEventListener('click',close);
      document.body.append(scrim,panel);
      panel.querySelector('.jdc-h button').onclick=close;
      // træk ned i den øverste bjælke (med det lille håndtag) for at lukke – kun på mobil
      {const h=panel.querySelector('.jdc-h');let y0=null,dy=0,t0=0;
        h.addEventListener('touchstart',e=>{if(e.target.closest('button')||!mob())return;y0=e.touches[0].clientY;dy=0;t0=Date.now();panel.classList.add('drag')},{passive:true});
        h.addEventListener('touchmove',e=>{if(y0===null)return;dy=Math.max(0,e.touches[0].clientY-y0);panel.style.transform=dy?`translateY(${dy}px)`:''},{passive:true});
        const end=()=>{if(y0===null)return;y0=null;panel.classList.remove('drag');const fast=dy>40&&Date.now()-t0<250;
          if(dy>panel.offsetHeight*.25||fast){panel.style.transform=`translateY(${panel.offsetHeight}px)`;setTimeout(()=>{close();panel.style.transform=''},200)}else panel.style.transform=''};
        h.addEventListener('touchend',end);h.addEventListener('touchcancel',end)}panel.querySelector('.jdc-hb').onclick=contactForm;
      const f=panel.querySelector('.jdc-f'),ta=f.querySelector('textarea');
      f.addEventListener('submit',e=>{e.preventDefault();const t=ta.value.trim();ta.value='';send(t)});
      ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();f.requestSubmit()}});
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel&&!panel.hidden)close()})}
    panel.hidden=false;btn.hidden=true;
    if(mob()){scrim.hidden=false;document.documentElement.classList.add('jdc-open')}
    // telefonens tilbage-knap lukker chatten i stedet for at forlade siden
    if(!pushed){try{history.pushState({jdChat:1},'',location.href);pushed=true}catch(_){}}
    if(!mob())panel.querySelector('textarea').focus()}
  function hide(){if(!panel||panel.hidden)return false;panel.hidden=true;scrim.hidden=true;document.documentElement.classList.remove('jdc-open');btn.hidden=false;return true}
  function close(){if(!hide())return;if(pushed){pushed=false;try{history.back()}catch(_){}}btn.focus({preventScroll:true})}
  addEventListener('popstate',()=>{if(panel&&!panel.hidden){pushed=false;hide()}});
  btn.addEventListener('click',open);
})();
