/* JustDry – labelprinter (Niimbot B1) direkte fra chauffør-appen via Web Bluetooth.
   Kun Android + Chrome (iPhone/Safari har ikke Web Bluetooth). Protokollen kommer fra det åbne bibliotek
   NiimBlueLib (MIT, github.com/MultiMote/niimbluelib), som hentes første gang der forbindes.
   Mærket: 50 × 30 mm (384 × 240 punkter), QR + kode – ALDRIG kundens navn, adresse eller telefon.
   Test: localStorage.jd_fake_printer = '1' giver en "printer", der kun gemmer mærkerne i window.__jdPrinted. */
(()=>{
  const LIB='https://cdn.jsdelivr.net/npm/@mmote/niimbluelib@0.49.1/+esm'; /* fast version – nyere versioner ændrer API'et */
  const W=384,H=240;
  const fake=()=>{try{return localStorage.getItem('jd_fake_printer')==='1'}catch(e){return false}};
  let skipQ=false,lib=null,client=null,busy=Promise.resolve(),fakeOn=false;
  const subs=new Set();const emit=()=>subs.forEach(f=>{try{f(api.connected())}catch(e){}});

  /* tegn ét mærke på et lærred (sort/hvid) */
  function svgImg(svg){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;
    im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}
  /* v12.37: kundens kvittering (Stjerne Skrædderi) – {kind:'kvit', code:<url til QR>, no, line1, line2, paid, date} */
  async function drawKvit(l){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#000';x.textBaseline='top';
    const q=146;if(window.JDQR){try{const im=await svgImg(window.JDQR.svg(l.code,q,{L:1,q:2}));x.drawImage(im,4,8,q,q)}catch(e){}}
    x.font='17px Arial,sans-serif';x.fillText(l.tel||'Tlf. 53 26 95 40',8,163,q);
    const tx=q+12,tw=W-tx-8;
    /* v12.40: «KVITTERING» øverst – så far aldrig blander kundens kvittering og tøjmærket (sort bjælke) sammen */
    x.font='800 22px Arial,sans-serif';try{x.letterSpacing='3px'}catch(e){}x.fillText('KVITTERING',tx,8,tw);try{x.letterSpacing='0px'}catch(e){}
    x.fillRect(tx,34,tw,2);
    x.font='italic 700 23px Georgia,"Times New Roman",serif';x.fillText(l.brand||'Stjerne Skrædderi',tx,42,tw);
    x.font='800 36px Arial,sans-serif';x.fillText(l.no||'',tx,70,tw);
    x.font='19px Arial,sans-serif';x.fillText(l.line1||'',tx,112,tw);if(l.line2){x.fillText(l.line2,tx,132,tw)}
    x.font='800 19px Arial,sans-serif';const pt=l.paid?'BETALT ✓':'IKKE BETALT',pw=Math.min(tw,x.measureText(pt).width+16),py=l.line2?156:142;
    if(l.paid){x.lineWidth=3;x.strokeRect(tx+1.5,py+1.5,pw,27);x.fillText(pt,tx+8,py+6,tw-10)}else{x.fillRect(tx,py,pw,30);x.fillStyle='#fff';x.fillText(pt,tx+8,py+6,tw-10);x.fillStyle='#000'}
    x.fillRect(8,192,W-16,2);x.font='17px Arial,sans-serif';x.fillText('Ind '+(l.date||''),10,202);
    x.font='700 17px Arial,sans-serif';const m='Medbring kvitteringen';x.fillText(m,W-10-x.measureText(m).width,202);
    return c}
  /* v12.40: fars tøjmærke – bred SORT bjælke med «1/2» i hvidt, QR, ordrekode og Ændring/Rens */
  /* v12.70 (Farshid 15. dec): fars tøjmærke = stor QR + kundens FORNAVN + ordrenummer – begge lige store og fede (far skal kunne læse dem). Kun i fars egen butik – JustDry/renseri-mærker har aldrig navn. */
  async function drawSk(l){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#000';
    const nm=String(l.name||'').trim().slice(0,14),no=String(l.no||'').replace(/^SK-/,''),ct=String(l.cnt||'');
    /* v12.72: QR og nummer/«N stk.» har altid fast størrelse – kun et langt navn (>6 tegn) bliver mindre */
    const pay=l.paid===true||l.paid===false,B=pay?50:0,HH=H-B; /* bundbjælke: BETALT ✓ / IKKE BETALT */
    const q=pay?185:200,tx=6+q+10,tw=W-tx-6,F0=ct?(pay?42:46):(pay?52:56);
    if(window.JDQR){try{const im=await svgImg(window.JDQR.svg(l.code,q,{L:1,q:1}));x.imageSmoothingEnabled=false;x.drawImage(im,6,(HH-q)/2,q,q)}catch(e){}}
    const fnt=f=>x.font='800 '+f+'px Arial,sans-serif';
    let fn=nm.length>6?Math.round(F0*0.8):F0;fnt(fn);while(fn>18&&x.measureText(nm).width>tw){fn-=2;fnt(fn)}
    let fs=F0;fnt(fs);while(fs>22&&(x.measureText(no).width>tw||x.measureText(ct).width>tw)){fs-=2;fnt(fs)}
    x.fillStyle='#000';x.textAlign='left';x.textBaseline='middle';
    const L=[[nm,fn],[no,fs],[ct,fs]].filter(r=>r[0]),Y=L.length===3?[0.2,0.5,0.8]:L.length===2?[0.32,0.70]:[0.5];
    L.forEach((r,i)=>{fnt(r[1]);x.fillText(r[0],tx,HH*Y[i],tw)});
    if(pay){const t=l.paid?'BETALT':'IKKE BETALT',by=H-B,cy=by+B/2;fnt(38);const w=x.measureText(t).width,ck=l.paid?46:0,sx=(W-w-ck)/2;
      if(l.paid){x.fillRect(0,by,W,3);x.fillText(t,sx,cy+3);
        x.lineWidth=7;x.lineCap='round';x.lineJoin='round';x.beginPath();const k=sx+w+16;x.moveTo(k,cy+3);x.lineTo(k+10,cy+14);x.lineTo(k+29,cy-11);x.stroke()}
      else{x.fillRect(0,by,W,B);x.fillStyle='#fff';x.fillText(t,sx,cy+2);x.fillStyle='#000'}}
    return c}
  async function draw(l){if(l&&l.kind==='kvit')return drawKvit(l);if(l&&l.kind==='sk')return drawSk(l);const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#000';
    const q=200;
    if(window.JDQR){try{const im=await svgImg(window.JDQR.svg(l.code,q));x.drawImage(im,12,(H-q)/2,q,q)}catch(e){}}
    const tx=12+q+10,tw=W-tx-8;x.textBaseline='top';
    x.font='italic 700 30px Georgia,"Times New Roman",serif';x.fillText(l.brand||'JustDry',tx,22,tw);
    const parts=String(l.text||l.code).split('-'),head=parts.length>2?parts.slice(0,2).join('-'):String(l.text||l.code),tail=parts.length>2?parts.slice(2).join('-'):'';
    x.font='700 24px ui-monospace,Menlo,Consolas,monospace';x.fillText(head,tx,74,tw);if(tail){x.font='800 30px ui-monospace,Menlo,Consolas,monospace';x.fillText(tail,tx,104,tw)}
    if(l.sub){x.font='700 24px Arial,sans-serif';x.fillText(String(l.sub),tx,170,tw)}
    return c}

  async function loadLib(){if(lib)return lib;lib=await import(LIB);return lib}
  async function mk(){const L=await loadLib();
    if(!client){client=new L.NiimbotBluetoothClient();
      try{client.on('disconnect',emit);client.on('connect',emit)}catch(e){}}
    return client}
  /* husk printeren (id + navn) efter første forbindelse */
  const KEY='jd_printer';
  function saved(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
  function remember(){try{const d=client&&client.gattServer&&client.gattServer.device;
    if(d)localStorage.setItem(KEY,JSON.stringify({id:d.id,name:d.name||''}))}catch(e){}}
  /* Chrome giver kun printere, som siden tidligere har fået lov til (getDevices) */
  async function known(){
    if(!navigator.bluetooth||typeof navigator.bluetooth.getDevices!=='function')return null;
    let list=[];try{list=await navigator.bluetooth.getDevices()}catch(e){return null}
    const s=saved();
    return (s&&list.find(d=>d.id===s.id))||(s&&s.name&&list.find(d=>d.name===s.name))
      ||list.find(d=>/^B1/i.test(d.name||''))||list.find(d=>/^(B|D)\d/i.test(d.name||''))||null}
  /* window.JD_PRINTER_STAY_ON (kun fars tablet): sluk aldrig af sig selv. 4 = «aldrig» på B1 (15/30/60 min/aldrig); huskes i printeren. Fejl her må aldrig stoppe print */
  function stayOn(){if(!window.JD_PRINTER_STAY_ON)return;busy=busy.catch(()=>{}).then(()=>Promise.race([(async()=>{
    try{const P=client.protocol||client.abstraction;let v=await P.getAutoShutDownTime().catch(()=>0);
      if(v!==4){await P.setAutoShutDownTime(4);v=await P.getAutoShutDownTime().catch(()=>0)}
      api.stay=v;dbg('ok stay='+v)}catch(e){api.stay=-1;dbg('ok stayErr:'+(e&&e.message||e))}})(),new Promise(r=>setTimeout(r,5000))]))}
  let qBusy=null;
  const dbg=m=>{api.lastDbg=m;try{window.dispatchEvent(new CustomEvent('jdprint-dbg',{detail:m}))}catch(e){}};
  /* vent på at printeren "råber" (reklame), så Chrome kan forbinde til en husket enhed */
  function waitAdv(dev,ms){return new Promise(res=>{
    if(typeof dev.watchAdvertisements!=='function')return res('noWatch');
    let done=false;const ac=('AbortController' in window)?new AbortController():null;
    const fin=r=>{if(done)return;done=true;try{dev.removeEventListener('advertisementreceived',on)}catch(e){}try{ac&&ac.abort()}catch(e){}res(r)};
    const on=()=>fin('adv');
    try{dev.addEventListener('advertisementreceived',on,{once:true})}catch(e){}
    dev.watchAdvertisements(ac?{signal:ac.signal}:undefined).catch(e=>fin('watchErr:'+(e&&e.name||e)));
    setTimeout(()=>fin('advTimeout'),ms)})}
  function quick(){if(qBusy)return qBusy;qBusy=(async()=>{
    let step='start';
    try{if(fake()||api.connected())return api.connected();
      if(!navigator.bluetooth||typeof navigator.bluetooth.getDevices!=='function'){dbg('noGetDevices');return false}
      let list=[];try{list=await navigator.bluetooth.getDevices()}catch(e){dbg('getDevicesErr:'+(e&&e.name||e));return false}
      const dev=await known();
      if(!dev){dbg('known=0 (devices='+list.length+')');return false}
      step='adv';const a=await waitAdv(dev,8000);
      const c=await mk();step='connect('+a+')';
      await Promise.race([c.connect({authorizedDevice:dev}),
        new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),12000))]);
      if(!api.connected()){dbg(step+':notConnected');return false}
      remember();emit();dbg('ok');stayOn();return true}
    catch(e){dbg(step+':'+(e&&(e.name+' '+(e.message||''))||e));try{if(client)await client.disconnect()}catch(_){}return false}
    finally{qBusy=null}})();return qBusy}
  const api={
    /* kan denne telefon overhovedet printe? */
    supported:()=>fake()||!!(navigator.bluetooth&&window.isSecureContext),
    connected:()=>fake()?fakeOn:!!(client&&client.isConnected&&client.isConnected()),
    onChange:f=>{subs.add(f);return ()=>subs.delete(f)},
    /* skal kaldes fra et tryk (Chrome kræver det for at vælge printeren) */
    async connect(){
      if(fake()){fakeOn=true;emit();return true}
      if(!api.supported())throw new Error('nobt');
      if(api.connected()){emit();return true}
      /* 1) den printer, telefonen allerede kender → direkte, uden Chromes liste */
      if(!skipQ){if(await quick())return true;skipQ=true}
      /* 2) ellers Chromes liste (første gang, eller hvis den huskede ikke svarer – næste tryk går direkte hertil) */
      const c=await mk();
      await c.connect();skipQ=false;remember();stayOn();
      emit();return true},
    /* stille forbindelse uden tryk (ved sideindlæsning / når appen kommer frem) */
    auto:()=>quick(),
    async disconnect(){if(fake()){fakeOn=false;emit();return}try{if(client)await client.disconnect()}catch(e){}emit()},
    /* print en række mærker [{code, sub}] – ét ad gangen, i kø */
    print(labels){const ms=20000+4000*((labels||[]).length||1);
      /* printeren må aldrig låse appen: svarer den ikke inden tiden, afbrydes forbindelsen og der meldes fejl */
      const job=busy.then(()=>new Promise((res,rej)=>{let done=false;const t=setTimeout(async()=>{if(done)return;done=true;try{if(client)await client.disconnect()}catch(e){}emit();rej(new Error('timeout'))},ms);
        run(labels).then(v=>{if(done)return;done=true;clearTimeout(t);res(v)},e=>{if(done)return;done=true;clearTimeout(t);rej(e)})}));
      busy=job.catch(()=>{});return job},
    draw
  };
  async function run(labels){labels=(labels||[]).filter(l=>l&&l.code);if(!labels.length)return 0;
    if(fake()){if(!fakeOn)throw new Error('notconn');(window.__jdPrinted=window.__jdPrinted||[]).push(...labels.map(l=>({code:l.code,sub:l.sub||'',kind:l.kind||'',paid:l.paid})));return labels.length}
    if(!api.connected())throw new Error('notconn');
    const L=await loadLib();
    const P=client.protocol||client.abstraction;const task=P.newPrintTask((client.getPrintTaskType&&client.getPrintTaskType())||'B1',{totalPages:labels.length,statusPollIntervalMs:100,statusTimeoutMs:8000});
    try{await task.printInit();
      for(const l of labels){const c=await draw(l);await task.printPage(L.ImageEncoder.encodeCanvas(c,L.PageColorType?L.PageColorType.SingleColor:0,'top'),1)}
      await task.waitForFinished()}
    finally{try{await P.printEnd()}catch(e){}}
    return labels.length}
  window.JDPrint=api;
  /* forbind selv til den huskede printer, når siden åbner, og når appen kommer frem igen */
  if(!fake()&&api.supported()&&navigator.bluetooth&&typeof navigator.bluetooth.getDevices==='function'){
    setTimeout(()=>quick(),800);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!api.connected())quick()});
    try{if(navigator.bluetooth&&navigator.bluetooth.addEventListener)navigator.bluetooth.addEventListener('availabilitychanged',e=>{if(e.value&&!api.connected())quick()})}catch(e){}
  }
})();
