/* JustDry – labelprinter (Niimbot B1) direkte fra chauffør-appen via Web Bluetooth.
   Kun Android + Chrome (iPhone/Safari har ikke Web Bluetooth). Protokollen kommer fra det åbne bibliotek
   NiimBlueLib (MIT, github.com/MultiMote/niimbluelib), som hentes første gang der forbindes.
   Mærket: 50 × 30 mm (384 × 240 punkter), QR + kode – ALDRIG kundens navn, adresse eller telefon.
   Test: localStorage.jd_fake_printer = '1' giver en "printer", der kun gemmer mærkerne i window.__jdPrinted. */
(()=>{
  const LIB='https://cdn.jsdelivr.net/npm/@mmote/niimbluelib/+esm';
  const W=384,H=240;
  const fake=()=>{try{return localStorage.getItem('jd_fake_printer')==='1'}catch(e){return false}};
  let lib=null,client=null,busy=Promise.resolve(),fakeOn=false;
  const subs=new Set();const emit=()=>subs.forEach(f=>{try{f(api.connected())}catch(e){}});

  /* tegn ét mærke på et lærred (sort/hvid) */
  function svgImg(svg){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;
    im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}
  async function draw(l){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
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
  const api={
    /* kan denne telefon overhovedet printe? */
    supported:()=>fake()||!!(navigator.bluetooth&&window.isSecureContext),
    connected:()=>fake()?fakeOn:!!(client&&client.isConnected&&client.isConnected()),
    onChange:f=>{subs.add(f);return ()=>subs.delete(f)},
    /* skal kaldes fra et tryk (Chrome kræver det for at vælge printeren) */
    async connect(){
      if(fake()){fakeOn=true;emit();return true}
      if(!api.supported())throw new Error('nobt');
      const L=await loadLib();
      if(!client){client=new L.NiimbotBluetoothClient();
        try{client.on('disconnect',emit);client.on('connect',emit)}catch(e){}}
      if(!api.connected())await client.connect();
      emit();return true},
    async disconnect(){if(fake()){fakeOn=false;emit();return}try{if(client)await client.disconnect()}catch(e){}emit()},
    /* print en række mærker [{code, sub}] – ét ad gangen, i kø */
    print(labels){const job=busy.then(()=>run(labels));busy=job.catch(()=>{});return job},
    draw
  };
  async function run(labels){labels=(labels||[]).filter(l=>l&&l.code);if(!labels.length)return 0;
    if(fake()){if(!fakeOn)throw new Error('notconn');(window.__jdPrinted=window.__jdPrinted||[]).push(...labels.map(l=>({code:l.code,sub:l.sub||''})));return labels.length}
    if(!api.connected())throw new Error('notconn');
    const L=await loadLib();
    const task=client.abstraction.newPrintTask((client.getPrintTaskType&&client.getPrintTaskType())||'B1',{totalPages:labels.length,statusPollIntervalMs:100,statusTimeoutMs:8000});
    try{await task.printInit();
      for(const l of labels){const c=await draw(l);await task.printPage(L.ImageEncoder.encodeCanvas(c,'top'),1)}
      await task.waitForFinished()}
    finally{try{await client.abstraction.printEnd()}catch(e){}}
    return labels.length}
  window.JDPrint=api;
})();
