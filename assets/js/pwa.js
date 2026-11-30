/* JustDry som app (PWA): service worker + "Installer appen"-knap.
   Android/Chrome: browserens egen installation (beforeinstallprompt).
   iPhone/iPad: en kort vejledning (Del → Føj til hjemmeskærm), fordi Safari ikke har en installationsknap.
   Ingen cookies, ingen sporing. Teksterne kommer fra window.JD_APP (sat i _base.html). */
(()=>{
  const A=window.JD_APP||{};
  if('serviceWorker' in navigator&&(location.protocol==='https:'||/^(127\.0\.0\.1|localhost)$/.test(location.hostname))){
    const reg=()=>navigator.serviceWorker.register('/sw.js').catch(()=>{});
    document.readyState==='complete'?reg():addEventListener('load',reg);
  }
  const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const btns=()=>[...document.querySelectorAll('.pwa-btn')];
  const show=on=>btns().forEach(b=>{b.hidden=!on});
  let deferred=null;
  if(standalone()){show(false);return}
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;show(true)});
  addEventListener('appinstalled',()=>{deferred=null;show(false)});
  if(ios)show(true);
  let dlg=null;
  const iosHelp=()=>{
    if(!dlg){
      dlg=document.createElement('dialog');dlg.className='pwa-dlg';dlg.setAttribute('aria-labelledby','pwaT');
      const share='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M6 10H5v11h14V10h-1"/></svg>';
      const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
      dlg.innerHTML=`<h2 id="pwaT">${esc(A.ios_title)}</h2><ol>${(A.ios_steps||[]).map((s,i)=>`<li>${i===0?share:''}${esc(s)}</li>`).join('')}</ol><p class="pn">${esc(A.ios_note)}</p><button class="btn main" type="button">${esc(A.ok)}</button>`;
      dlg.querySelector('button').addEventListener('click',()=>dlg.close());
      dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
      document.body.appendChild(dlg);
    }
    if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');
  };
  document.addEventListener('click',async e=>{
    const b=e.target.closest('.pwa-btn');if(!b)return;e.preventDefault();
    if(deferred){deferred.prompt();try{const r=await deferred.userChoice;if(r&&r.outcome==='accepted')show(false)}catch(_){}deferred=null;return}
    if(ios)iosHelp();
  });
})();
