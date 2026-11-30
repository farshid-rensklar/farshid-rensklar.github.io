/* 🔔 Push-beskeder på ordresiden: kunden slår selv beskeder til for sin egen ordre.
   JDPush.mount(el, {db, token, status, T}) – T = tekster (status.push). Ingen beskeder før kunden trykker.
   På iPhone virker det kun, når JustDry ligger på hjemmeskærmen (Apples regel) – så vises en vejledning. */
window.JDPush=(()=>{
  const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')),o=new Uint8Array(r.length);for(let i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o};
  const u64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  async function mount(el,{db,token,status,T}){
    if(!el||!db||!T||['leveret','annulleret'].includes(status))return;
    if(document.readyState==='loading')await new Promise(r=>addEventListener('DOMContentLoaded',r,{once:true})); /* pwa.js (defer) er så klar */
    const P=window.JD_PWA||{},ios=!!P.ios,sa=P.standalone?P.standalone():false;
    const can='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
    const box=(inner)=>{el.innerHTML=`<section class="panel push"><h2>${esc(T.h)}</h2><p style="color:var(--soft);margin-top:6px">${esc(T.lead)}</p>${inner}</section>`;el.hidden=false};
    if(!can){
      if(ios&&!sa&&P.iosHelp){box(`<p class="alert" style="margin-top:12px">${esc(T.ios)}</p><div class="acts"><button class="btn line" type="button" id="pushIos">${esc(T.ios_btn)}</button></div>`);
        el.querySelector('#pushIos').addEventListener('click',()=>P.iosHelp())}
      return;
    }
    let key=null;try{const r=await db.rpc('push_public_key');key=r.data||null}catch(_){}
    if(!key)return;
    const reg=await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),6000))]);
    if(!reg)return;
    const render=async()=>{
      const sub=await reg.pushManager.getSubscription().catch(()=>null);
      let on=false;if(sub&&Notification.permission==='granted'){try{const r=await db.rpc('push_status',{p_token:token,p_endpoint:sub.endpoint});on=r.data===true}catch(_){}}
      if(Notification.permission==='denied'){box(`<p class="alert err" style="margin-top:12px">${esc(T.denied)}</p>`);return}
      if(on){box(`<p class="alert ok" role="status" style="margin-top:12px">${esc(T.on)}</p><div class="acts"><button class="btn line" type="button" id="pushOff">${esc(T.off)}</button></div>`);
        el.querySelector('#pushOff').addEventListener('click',async e=>{e.target.disabled=true;await db.rpc('push_unsubscribe',{p_token:token,p_endpoint:sub.endpoint});render()});return}
      box(`<p class="alert err" id="pushErr" hidden role="alert"></p><div class="acts"><button class="btn main" type="button" id="pushOn">${esc(T.btn)}</button></div>`);
      el.querySelector('#pushOn').addEventListener('click',async e=>{
        const b=e.target,er=el.querySelector('#pushErr');b.disabled=true;er.hidden=true;
        try{
          const perm=await Notification.requestPermission();
          if(perm!=='granted'){render();return}
          const s=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key)});
          const {error}=await db.rpc('push_subscribe',{p_token:token,p_endpoint:s.endpoint,p_p256dh:u64(s.getKey('p256dh')),p_auth:u64(s.getKey('auth'))});
          if(error)throw error;
          render();
        }catch(_){b.disabled=false;er.hidden=false;er.textContent=T.err}
      });
    };
    render();
  }
  return {mount};
})();
