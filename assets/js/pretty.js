/* 📸 Pæne tøjfotos (v12.29, TEST) – bruges af chauffør-appen og admin.
   Originalen (med JustDry-stempel) er bevis og ændres aldrig. Her laves en ekstra version:
   1) stempel-bjælken i bunden skæres af  2) Photoroom fjerner baggrunden (Edge Function pretty-photo)
   3) tøjets farve vælger baggrund: lyst → navy, mørkt → champagne, farvet → sten
   4) logo øverst til venstre + justdry.dk nederst til højre  5) gemmes som <ordre>/<tøj>/pretty-<uuid>.jpg (RPC set_pretty_photo).
   Ser udklippet forkert ud (for lidt tøj tilbage), gemmes intet – så bruges originalen. */
(function(){
  const W=1080,H=1350,BG={navy:'assets/brand/bg-navy.jpg',champagne:'assets/brand/bg-champagne.jpg',sten:'assets/brand/bg-sten.jpg'};
  const LOGO={navy:'assets/brand/logo-light.png',champagne:'assets/brand/logo-dark.png',sten:'assets/brand/logo-dark.png'};
  const cache=new Map();
  const img=src=>{if(!cache.has(src))cache.set(src,new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>{cache.delete(src);no(new Error('img'))};i.src=src}));return cache.get(src)};
  const blobImg=b=>new Promise((ok,no)=>{const u=URL.createObjectURL(b),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);no(new Error('img'))};i.src=u});
  const toBlob=(c,q)=>new Promise(r=>c.toBlob(r,'image/jpeg',q));
  /* chaufførens stempel: bjælke på max(28, 5,5 % af højden) nederst */
  async function cropStamp(b,stamp){const i=await blobImg(b),bar=stamp===false?0:Math.max(28,Math.round(i.height*.055)),m=1600,k=Math.min(1,m/Math.max(i.width,i.height-bar));
    const c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round((i.height-bar)*k);c.getContext('2d').drawImage(i,0,0,i.width,i.height-bar,0,0,c.width,c.height);return toBlob(c,.9)}
  /* farve + dækning + kant (bbox) ud fra de synlige pixels i udklippet */
  function analyse(cut){const s=Math.min(1,200/Math.max(cut.width,cut.height)),w=Math.max(1,Math.round(cut.width*s)),h=Math.max(1,Math.round(cut.height*s));
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(cut,0,0,w,h);const d=x.getImageData(0,0,w,h).data;
    let n=0,L=0,S=0,x0=w,y0=h,x1=-1,y1=-1;
    for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const p=(y*w+xx)*4;if(d[p+3]<160)continue;const r=d[p]/255,g=d[p+1]/255,b=d[p+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);
      n++;L+=.2126*r+.7152*g+.0722*b;S+=mx?(mx-mn)/mx:0;if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}
    if(!n)return {coverage:0};L/=n;S/=n;
    const bg=S>.35&&L>.12&&L<.85?'sten':L>.5?'navy':'champagne';
    return {coverage:n/(w*h),bg,box:[x0/s,y0/s,(x1+1)/s,(y1+1)/s],L,S}}
  async function compose(cut,a){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    const bg=await img(BG[a.bg]),r0=Math.max(W/bg.width,H/bg.height);x.drawImage(bg,(W-bg.width*r0)/2,(H-bg.height*r0)/2,bg.width*r0,bg.height*r0);
    const [bx0,by0,bx1,by1]=a.box,bw=bx1-bx0,bh=by1-by0,k=Math.min(W*.82/bw,H*.66/bh),dw=bw*k,dh=bh*k,dx=(W-dw)/2,dy=H*.56-dh/2;
    x.save();x.shadowColor='rgba(0,0,0,.32)';x.shadowBlur=42;x.shadowOffsetY=20;x.drawImage(cut,bx0,by0,bw,bh,dx,dy,dw,dh);x.restore();
    const lg=await img(LOGO[a.bg]),lw=170;x.drawImage(lg,44,40,lw,lg.height*lw/lg.width);
    x.font='500 30px Inter, Arial, sans-serif';x.textAlign='right';x.textBaseline='alphabetic';x.fillStyle=a.bg==='navy'?'#C9A45A':'#071D32';x.fillText('justdry.dk',W-44,H-48);
    return toBlob(c,.88)}
  /* p = {id: garment_photos.id, path: original-sti, blob?: originalfilen hvis den allerede er i telefonen, stamp: false hvis fotoet ikke har stempel-bjælken} */
  async function make(db,p){
    let b=p.blob;if(!b){const {data,error}=await db.storage.from('garment-intake').download(p.path);if(error||!data)throw new Error('download');b=data}
    const fd=new FormData();fd.append('image',await cropStamp(b,p.stamp),'p.jpg');fd.append('photo_id',String(p.id));
    const r=await db.functions.invoke('pretty-photo',{body:fd});if(r.error)throw r.error;
    if(!(r.data instanceof Blob))return {skipped:true,reason:(r.data&&r.data.disabled)?'disabled':'other'};
    const cut=await blobImg(r.data),a=analyse(cut);
    if(!(a.coverage>=.03))return {skipped:true,reason:'bad_cut'};
    const out=await compose(cut,a),dir=p.path.split('/').slice(0,2).join('/'),path=`${dir}/pretty-${crypto.randomUUID()}.jpg`;
    const up=await db.storage.from('garment-intake').upload(path,out,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error;
    const {error}=await db.rpc('set_pretty_photo',{p_photo:p.id,p_path:path,p_bg:a.bg});if(error)throw error;
    return {ok:true,path,bg:a.bg}}
  /* MIDLERTIDIG prøve i admin (Medie & Marketing): ét foto ind → pæn version ud, intet gemmes. Fjernes senere. */
  async function preview(db,file){const fd=new FormData();fd.append('image',await cropStamp(file,false),'p.jpg');fd.append('test','1');
    const r=await db.functions.invoke('pretty-photo',{body:fd});if(r.error)throw r.error;
    if(!(r.data instanceof Blob))return {skipped:true,reason:(r.data&&r.data.disabled)?'disabled':'other'};
    const cut=await blobImg(r.data),a=analyse(cut);if(!(a.coverage>=.03))return {skipped:true,reason:'bad_cut'};
    return {ok:true,blob:await compose(cut,a),bg:a.bg}}
  /* i baggrunden, én ad gangen – chaufføren venter aldrig */
  let q=Promise.resolve();
  function queue(db,p){q=q.then(()=>make(db,p)).then(r=>{if(r&&r.ok&&window.JDPretty.onDone)window.JDPretty.onDone(r)},e=>console.warn('pretty-photo',e&&e.message||e));return q}
  window.JDPretty={make,queue,preview,analyse,compose,onDone:null};
})();
