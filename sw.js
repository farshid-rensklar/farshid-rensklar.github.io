/* JustDry service worker – bygges af gen/build.py (versionen skiftes automatisk ved hver udgivelse).
   Sider: altid fra nettet (så priser, ordrer og login altid er friske); uden net vises offline.html.
   Sidens egne filer under /assets/ (css, js, billeder) gemmes, så appen åbner hurtigt.
   Supabase, config.js og alt fra andre domæner røres aldrig. Ingen cookies, ingen sporing. */
const V='jd-560f161aa3',OFF='/offline.html';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll([OFF,'/assets/app/icon-192.png'])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('jd-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==self.location.origin)return;
  if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match(OFF)));return}
  if(u.pathname.startsWith('/assets/')&&/\.(css|js|png|jpe?g|webp|avif|svg|woff2?)$/.test(u.pathname)){
    /* Med ?v=<hash> ændrer filen sig aldrig: gemt kopi først. Uden ?v: vis gemt kopi, men hent en ny i baggrunden. */
    const fixed=u.searchParams.has('v');
    e.respondWith(caches.open(V).then(c=>c.match(r).then(hit=>{
      const net=fetch(r).then(res=>{if(res.ok&&res.type==='basic')c.put(r,res.clone());return res});
      if(hit){if(!fixed)e.waitUntil(net.catch(()=>{}));return hit}
      return net})));
  }
});
/* 🔔 Push-beskeder om kundens egen ordre (slås til på ordresiden). Kun https://justdry.dk-links åbnes. */
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'JustDry',{body:d.body||'',tag:d.tag||'jd',renotify:true,
    icon:'/assets/app/icon-192.png',badge:'/assets/app/icon-192.png',data:{url:d.url||'/'},lang:'da'}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  let u='/';try{const x=new URL(e.notification.data&&e.notification.data.url||'/',self.location.origin);if(x.origin===self.location.origin)u=x.href}catch(_){}
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if(c.url===u&&'focus' in c)return c.focus()}
    return self.clients.openWindow(u);
  }));
});
