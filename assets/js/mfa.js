/* JustDry – to-trins-login (kode-app / TOTP) til admin og revisor.
   JDMFA.gate(db, el)  → efter adgangskoden: beder om 6-cifret kode; medarbejdere uden kode-app skal slå det til først (påkrævet, ikke butikkens iPad). Giver true når adgang er ok.
   JDMFA.panel(db, el) → "To-trins-login": slå til (QR-kode + kode) eller fra.
   Databasen kræver selv koden (aal2), når den er slået til – så det er ikke kun skjult i siden. */
(function(){
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const css=`.mfa{display:grid;gap:12px;max-width:420px}.mfa h2{font-size:19px;margin:0}.mfa p{margin:0;color:var(--soft);font-size:14px;line-height:1.5}
.mfa input{font-size:24px;letter-spacing:.3em;text-align:center;font-variant-numeric:tabular-nums}
.mfa .qr{background:#fff;border-radius:12px;padding:10px;width:220px;height:220px;display:grid;place-items:center}.mfa .qr img{width:200px;height:200px}
.mfa code{font-size:13px;word-break:break-all;background:var(--tint,#eee);padding:6px 8px;border-radius:8px}
.mfa .ok{color:var(--tealInk,#1a7);font-weight:600}.mfa .err{color:var(--err,#b00);font-size:14px;min-height:1px}`;
  function style(){if(!document.getElementById('mfacss')){const s=document.createElement('style');s.id='mfacss';s.textContent=css;document.head.append(s)}}
  const codeOf=v=>String(v||'').replace(/\D/g,'').slice(0,6);

  async function level(db){
    try{const {data,error}=await db.auth.mfa.getAuthenticatorAssuranceLevel();if(error||!data)return {need:false};
      return {need:data.nextLevel==='aal2'&&data.currentLevel!=='aal2'}}catch(e){return {need:false}}
  }

  /* Viser kode-felt og venter, til koden er rigtig. Resolver false hvis brugeren logger ud. */
  async function gate(db,el){
    style();
    const {data:f}=await db.auth.mfa.listFactors();const fac=(f&&f.totp||[])[0];
    if(!fac){ /* alt personale (ikke butikkens iPad) skal have to-trins-login */
      let req=false;try{const r=await db.rpc('mfa_required');req=!!r.data}catch(e){}
      if(!req)return true;
      return new Promise(res=>{el.hidden=false;
        const done=()=>{el.hidden=true;el.innerHTML='';res(true)};
        const out=async()=>{await db.auth.signOut();el.hidden=true;el.innerHTML='';res(false)};
        el.innerHTML=`<div class="mfa"><h2>Slå to-trins-login til</h2><p>For at beskytte kunder, ordrer og regnskab skal alle medarbejdere bruge to-trins-login. Det tager 1 minut.</p>
          <p>Hent en gratis kode-app på telefonen, fx <b>Google Authenticator</b> eller <b>Microsoft Authenticator</b>.</p>
          <button class="btn" type="button" id="mfaStart">Kom i gang</button><button class="btn line" type="button" id="mfaOut">Log ud</button></div>`;
        el.querySelector('#mfaOut').onclick=out;
        el.querySelector('#mfaStart').onclick=()=>enrollForm(db,el,done,out);
      });
    }
    const lv=await level(db);if(!lv.need)return true;
    return new Promise(res=>{
      el.hidden=false;
      el.innerHTML=`<form class="mfa" novalidate><h2>Indtast koden fra din app</h2><p>Åbn din kode-app (fx Google Authenticator eller Microsoft Authenticator) og skriv den 6-cifrede kode for JustDry.</p>
        <label for="mfaCode">Kode<input id="mfaCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" required></label>
        <p class="err" id="mfaErr" role="alert"></p><button class="btn" type="submit" id="mfaGo">Bekræft</button>
        <button class="btn line" type="button" id="mfaOut">Log ud</button></form>`;
      const inp=el.querySelector('#mfaCode');inp.focus();
      el.querySelector('#mfaOut').onclick=async()=>{await db.auth.signOut();el.hidden=true;el.innerHTML='';res(false)};
      el.querySelector('form').onsubmit=async e=>{e.preventDefault();const code=codeOf(inp.value),err=el.querySelector('#mfaErr'),b=el.querySelector('#mfaGo');
        if(code.length!==6){err.textContent='Skriv de 6 cifre.';return}
        b.disabled=true;err.textContent='';
        const {error}=await db.auth.mfa.challengeAndVerify({factorId:fac.id,code});b.disabled=false;
        if(error){err.textContent='Koden passer ikke. Prøv den nye kode i appen.';inp.select();return}
        el.hidden=true;el.innerHTML='';res(true)};
    });
  }

  async function enrollForm(db,el,onDone,onCancel){
    style();
    try{const {data:f}=await db.auth.mfa.listFactors();for(const x of (f&&f.all||[]))if(x.status!=='verified')await db.auth.mfa.unenroll({factorId:x.id})}catch(e){}
    const {data,error}=await db.auth.mfa.enroll({factorType:'totp',friendlyName:'JustDry '+new Date().toISOString().slice(0,16)});
    if(error||!data){el.innerHTML=`<div class="mfa"><p class="err">Kunne ikke starte: ${esc(error&&error.message||'ukendt fejl')}</p><button class="btn line" type="button" id="mfaX">Tilbage</button></div>`;el.querySelector('#mfaX').onclick=onCancel;return}
    el.innerHTML=`<form class="mfa" novalidate><h2>Slå to-trins-login til</h2>
      <p><b>1.</b> Åbn kode-appen og tryk <b>+</b> → <b>Scan QR-kode</b>.</p>
      <div class="qr"><img alt="QR-kode til kode-appen" src="${esc(data.totp.qr_code)}"></div>
      <p>Er du på telefonen selv, eller kan du ikke scanne? Skriv denne nøgle i appen:</p><code>${esc(data.totp.secret)}</code>
      <p><b>2.</b> Skriv den 6-cifrede kode, appen viser:</p>
      <label for="mfaNew">Kode<input id="mfaNew" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" required></label>
      <p class="err" id="mfaE" role="alert"></p><button class="btn" type="submit" id="mfaV">Bekræft og slå til</button><button class="btn line" type="button" id="mfaX">Annullér</button></form>`;
    el.querySelector('#mfaX').onclick=async()=>{await db.auth.mfa.unenroll({factorId:data.id});onCancel()};
    el.querySelector('form').onsubmit=async e=>{e.preventDefault();const code=codeOf(el.querySelector('#mfaNew').value),err=el.querySelector('#mfaE'),b=el.querySelector('#mfaV');
      if(code.length!==6){err.textContent='Skriv de 6 cifre.';return}
      b.disabled=true;const {error:ve}=await db.auth.mfa.challengeAndVerify({factorId:data.id,code});b.disabled=false;
      if(ve){err.textContent='Koden passer ikke. Vent på den næste kode og prøv igen.';return}
      onDone()};
  }

  async function panel(db,el){
    style();
    const draw=async(msg)=>{
      const {data:f}=await db.auth.mfa.listFactors();const on=(f&&f.totp||[])[0];
      el.innerHTML=`<div class="mfa"><h2>To-trins-login</h2>${on?`<p class="ok">✓ Slået til. Ved login skal du også skrive koden fra din app.</p>
        <p>Har du mistet telefonen? Slå det fra her (mens du er logget ind), og slå det til igen på den nye telefon.</p>
        <button class="btn line" type="button" id="mfaOff">Slå to-trins-login fra</button>`:`<p>Beskytter regnskab, kunder og bilag: selv hvis nogen kender din adgangskode, kan de ikke logge ind uden koden fra din telefon.</p>
        <p>Du skal bruge en gratis kode-app, fx <b>Google Authenticator</b> eller <b>Microsoft Authenticator</b>.</p>
        <button class="btn" type="button" id="mfaOn">Slå to-trins-login til</button>`}<p class="err" id="mfaMsg" role="status">${esc(msg||'')}</p></div>`;
      const off=el.querySelector('#mfaOff'),onb=el.querySelector('#mfaOn');
      if(off)off.onclick=async()=>{let req=false;try{req=!!(await db.rpc('mfa_required')).data}catch(e){}
        if(!confirm(req?'Slå to-trins-login fra? Du bliver bedt om at slå det til igen med det samme (det er påkrævet for medarbejdere). Brug det kun, hvis du skifter telefon.':'Slå to-trins-login fra?'))return;const {error}=await db.auth.mfa.unenroll({factorId:on.id});draw(error?'Kunne ikke slå fra: '+error.message:'To-trins-login er slået fra.')};
      if(onb)onb.onclick=enroll;
    };
    const enroll=()=>enrollForm(db,el,()=>draw('✓ To-trins-login er slået til.'),()=>draw());
    await draw();
  }
  window.JDMFA={gate,panel,level};
})();
