/* JustDry ruteplan: koordinater, rækkefølge (nærmeste næste stop inden for hvert tidsrum) og et lille kort uden eksterne biblioteker.
   Kortet bruger OpenStreetMap-fliser (ingen cookies). Bruges af admin.html og driver.html. */
(function(){
  const SLOTS=['10.00–12.00','12.00–14.00','14.00–16.00','16.00–18.00'];
  const BASE={lat:56.0362,lng:12.6110,name:'JustDry, Stjernegade 16F, 3000 Helsingør'};
  const has=o=>o&&typeof o.lat==='number'&&typeof o.lng==='number';
  const km=(a,b)=>{const R=6371,r=Math.PI/180,dLa=(b.lat-a.lat)*r,dLo=(b.lng-a.lng)*r,x=Math.sin(dLa/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(x))};

  /* Rækkefølge: tidsrummene i orden; inden for hvert tidsrum altid nærmeste næste stop fra hvor bilen er.
     Stop uden koordinater kommer sidst i deres tidsrum (sorteret efter postnummer). */
  function order(stops,slotOf,start){
    let cur=has(start)?start:BASE;const out=[];
    const groups={};stops.forEach(s=>{const k=SLOTS.indexOf(slotOf(s));(groups[k]=groups[k]||[]).push(s)});
    Object.keys(groups).map(Number).sort((a,b)=>a-b).forEach(k=>{
      const left=groups[k].filter(has),rest=groups[k].filter(s=>!has(s)).sort((a,b)=>String(a.postcode).localeCompare(String(b.postcode)));
      while(left.length){let bi=0,bd=Infinity;left.forEach((s,i)=>{const d=km(cur,s);if(d<bd){bd=d;bi=i}});cur=left[bi];out.push(left.splice(bi,1)[0])}
      out.push(...rest)});
    return out}
  /* Korteste rute fra start gennem alle stop og hjem igen (nærmeste nabo + 2-opt). Stop uden koordinater sidst. */
  function shortest(stops,start){const b=has(start)?start:BASE,left=stops.filter(has),rest=stops.filter(s=>!has(s));let cur=b,q=[];
    while(left.length){let bi=0;left.forEach((s,i)=>{if(km(cur,s)<km(cur,left[bi]))bi=i});cur=left[bi];q.push(left.splice(bi,1)[0])}
    const len=l=>{let c=b,t=0;for(const s of l){t+=km(c,s);c=s}return t+km(c,b)};let L=len(q),go=q.length<60,g=0;
    while(go&&g++<40){go=false;for(let i=0;i<q.length-1;i++)for(let j=i+1;j<q.length;j++){const n=q.slice(0,i).concat(q.slice(i,j+1).reverse(),q.slice(j+1)),l=len(n);if(l+1e-6<L){q=n;L=l;go=true}}}
    return q.concat(rest)}
  const total=(list,start)=>{let cur=has(start)?start:BASE,s=0;list.filter(has).forEach(o=>{s+=km(cur,o);cur=o});return Math.round(s+(list.some(has)?km(cur,has(start)?start:BASE):0))};

  /* Koordinater via adressetjenesten (samme Edge Function som bestillingssiden) */
  async function geo(cfg,o){
    if(!cfg||!cfg.addressSuggest||!cfg.supabaseUrl||!o.address)return null;
    try{const u=cfg.supabaseUrl.replace(/\/$/,'')+'/functions/v1/'+(cfg.addressFn||'address-suggest')+'?q='+encodeURIComponent(String(o.address).slice(0,80))+(/^\d{4}$/.test(o.postcode||'')?'&postnr='+o.postcode:'');
      const r=await fetch(u,{headers:{apikey:cfg.supabaseAnonKey}});const j=await r.json();
      const s=(j.suggestions||[]).find(x=>typeof x.lat==='number'&&(!o.postcode||x.postcode===o.postcode))||(j.suggestions||[]).find(x=>typeof x.lat==='number');
      return s?{lat:s.lat,lng:s.lng}:null}catch(e){return null}}
  /* Slå manglende koordinater op og gem dem (højst n pr. gang, så vi ikke bruger for mange opslag) */
  async function fill(db,cfg,list,n=25){let changed=0;
    for(const o of list.filter(x=>!has(x)&&!x._geoTried).slice(0,n)){o._geoTried=true;const g=await geo(cfg,o);if(!g)continue;
      const {error}=await db.rpc('set_order_geo',{p_id:o.id,p_lat:g.lat,p_lng:g.lng});if(!error){o.lat=g.lat;o.lng=g.lng;changed++}}
    return changed}

  /* Google Maps-link i den beregnede rækkefølge (højst 9 mellemstop) */
  function gmaps(list,addr,base){const w=list.slice(0,10).map(addr);if(!w.length)return '';const b=base||BASE.name;
    return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin='+encodeURIComponent(b)+'&destination='+encodeURIComponent(b)+'&waypoints='+encodeURIComponent(w.join('|'))}

  /* ---------- kortet ---------- */
  const T=256,px=(lat,lng,z)=>{const n=T*2**z,s=Math.sin(lat*Math.PI/180);return {x:(lng+180)/360*n,y:(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function map(el,pts,opts={}){
    const HOME=has(opts.base)?opts.base:BASE,P=pts.filter(has),all=[HOME,...P];el.classList.add('jdmap');
    if(!P.length){el.innerHTML='<p class="jdmap-none">'+esc(opts.empty||'Ingen adresser på kortet endnu.')+'</p>';return}
    const W=()=>el.clientWidth||600,H=()=>el.clientHeight||360;
    let z=15;for(;z>8;z--){const a=all.map(p=>px(p.lat,p.lng,z)),w=Math.max(...a.map(q=>q.x))-Math.min(...a.map(q=>q.x)),h=Math.max(...a.map(q=>q.y))-Math.min(...a.map(q=>q.y));if(w<W()-70&&h<H()-70)break}
    let c=(()=>{const a=all.map(p=>px(p.lat,p.lng,z));return {x:(Math.min(...a.map(q=>q.x))+Math.max(...a.map(q=>q.x)))/2,y:(Math.min(...a.map(q=>q.y))+Math.max(...a.map(q=>q.y)))/2}})();
    el.innerHTML='<div class="jdmap-t"></div><svg class="jdmap-l" aria-hidden="true"></svg><div class="jdmap-p"></div><div class="jdmap-z"><button type="button" data-z="1" aria-label="Zoom ind">+</button><button type="button" data-z="-1" aria-label="Zoom ud">−</button></div><a class="jdmap-a" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';
    const tl=el.querySelector('.jdmap-t'),sv=el.querySelector('.jdmap-l'),pl=el.querySelector('.jdmap-p');
    function draw(){const w=W(),h=H(),ox=c.x-w/2,oy=c.y-h/2,n=2**z;
      let t='';for(let tx=Math.floor(ox/T);tx<=Math.floor((ox+w)/T);tx++)for(let ty=Math.floor(oy/T);ty<=Math.floor((oy+h)/T);ty++){if(ty<0||ty>=n)continue;const wx=((tx%n)+n)%n;
        t+=`<img alt="" draggable="false" onerror="this.style.visibility='hidden'" src="https://tile.openstreetmap.org/${z}/${wx}/${ty}.png" style="left:${Math.round(tx*T-ox)}px;top:${Math.round(ty*T-oy)}px">`}
      tl.innerHTML=t;
      const q=p=>{const a=px(p.lat,p.lng,z);return [a.x-ox,a.y-oy]};
      sv.setAttribute('viewBox',`0 0 ${w} ${h}`);sv.innerHTML=`<polyline fill="none" stroke="#071D32" stroke-width="3" stroke-opacity=".55" stroke-dasharray="7 6" points="${[HOME,...P,HOME].map(q).map(a=>a.join(',')).join(' ')}"/>`;
      const [bx,by]=q(HOME);
      pl.innerHTML=`<span class="jdmap-base" style="left:${bx}px;top:${by}px" title="${esc(HOME.name)}">🏠</span>`+P.map(p=>{const [x,y]=q(p);const i=pts.indexOf(p)+1;
        return `<button type="button" class="jdmap-pin${p.done?' done':''}" style="left:${x}px;top:${y}px" data-pin="${esc(p.id)}" title="${esc(p.title||'')}">${i}</button>`}).join('')}
    draw();
    el.querySelector('.jdmap-z').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;const d=+b.dataset.z,nz=Math.min(18,Math.max(7,z+d));if(nz===z)return;const f=2**(nz-z);c={x:c.x*f,y:c.y*f};z=nz;draw()});
    let drag=null;
    el.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;drag={x:e.clientX,y:e.clientY,c:{...c}};el.setPointerCapture(e.pointerId)});
    el.addEventListener('pointermove',e=>{if(!drag)return;c={x:drag.c.x-(e.clientX-drag.x),y:drag.c.y-(e.clientY-drag.y)};draw()});
    el.addEventListener('pointerup',()=>{drag=null});el.addEventListener('pointercancel',()=>{drag=null});
    if(opts.onPin)pl.addEventListener('click',e=>{const b=e.target.closest('[data-pin]');if(b)opts.onPin(b.dataset.pin)});
  }
  window.JDRoute={SLOTS,BASE,order,shortest,total,geo,fill,gmaps,map,has};
})();
