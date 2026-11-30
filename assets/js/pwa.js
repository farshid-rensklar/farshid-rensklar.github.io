/* JustDry som app (PWA): service worker + "Installer appen"-knap.
   Android/Chrome: browserens egen installation (beforeinstallprompt).
   iPhone/iPad: en kort vejledning (Del → Føj til hjemmeskærm), fordi Safari ikke har en installationsknap.
   Bruges af kundesiderne og af personale-apps (admin, chauffør, regnskab) – dér ligger knappen inde i den
   del af siden, der først vises efter login. Ingen cookies, ingen sporing.
   Teksterne: window.JD_APP – et objekt eller en funktion, der giver objektet (fx efter chaufførens sprog). */
(()=>{
  const txt=()=>{const a=window.JD_APP;return (typeof a==='function'?a():a)||{}};
  if('serviceWorker' in navigator&&(location.protocol==='https:'||/^(127\.0\.0\.1|localhost)$/.test(location.hostname))){
    const reg=()=>navigator.serviceWorker.register('/sw.js').catch(()=>{});
    document.readyState==='complete'?reg():addEventListener('load',reg);
  }
  const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const android=/android/i.test(navigator.userAgent);
  const btns=()=>[...document.querySelectorAll('.pwa-btn')];
  const show=on=>btns().forEach(b=>{b.hidden=!on});
  let deferred=null;
  window.JD_PWA={standalone,ios,android};
  if(standalone()){show(false);return}
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;show(true)});
  addEventListener('appinstalled',()=>{deferred=null;show(false)});
  if(ios||android)show(true); /* Android: knappen vises altid – tilbyder Chrome ikke selv installation endnu, viser vi vejen via ⋮-menuen */
  const css=`.pwa-dlg{max-width:min(420px,calc(100vw - 32px));border:1px solid rgba(201,164,90,.5);border-radius:18px;background:#0C2A45;color:#EAF0F5;padding:24px 22px 20px;font:400 16px/1.45 Inter,system-ui,sans-serif}
.pwa-dlg::backdrop{background:rgba(3,12,22,.72)}
.pwa-dlg h2{font:600 26px/1.15 "Cormorant Garamond",Georgia,serif;color:#fff;margin:0 0 14px}
.pwa-dlg ol{margin:0;padding-inline-start:22px;display:grid;gap:10px}
.pwa-dlg li svg{width:20px;height:20px;vertical-align:-4px;margin-inline-end:6px;fill:none;stroke:#E9CC88;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pwa-dlg .pn{color:#AFBCC9;font-size:14px;margin:14px 0 18px}
.pwa-dlg ol+button{margin-top:20px}
.pwa-dlg button{width:100%;min-height:48px;border:0;border-radius:999px;background:linear-gradient(180deg,#D9B76E,#C9A45A);color:#071D32;font:600 16px Inter,system-ui,sans-serif;cursor:pointer}`;
  let dlg=null;
  const help=(kind)=>{
    const A=txt(),and=kind==='android';
    if(!dlg){
      const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
      dlg=document.createElement('dialog');dlg.className='pwa-dlg';dlg.setAttribute('aria-labelledby','pwaT');
      dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('button'))dlg.close()});
      document.body.appendChild(dlg);
    }
    const share='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M6 10H5v11h14V10h-1"/></svg>';
    const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    dlg.dir=A.dir||'ltr';
    const steps=and?(A.and_steps||[]):(A.ios_steps||[]);
    dlg.innerHTML=`<h2 id="pwaT">${esc(and?A.and_title:A.ios_title)}</h2><ol>${steps.map((s,i)=>`<li>${i===0&&!and?share:''}${esc(s)}</li>`).join('')}</ol>${and?'':`<p class="pn">${esc(A.ios_note)}</p>`}<button class="btn main" type="button">${esc(A.ok)}</button>`;
    if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');
  };
  const iosHelp=()=>help('ios');
  window.JD_PWA.iosHelp=iosHelp;
  document.addEventListener('click',async e=>{
    const b=e.target.closest('.pwa-btn');if(!b)return;e.preventDefault();
    if(deferred){deferred.prompt();try{const r=await deferred.userChoice;if(r&&r.outcome==='accepted')show(false)}catch(_){}deferred=null;return}
    if(ios)iosHelp();else if(android)help('android');
  });
})();
