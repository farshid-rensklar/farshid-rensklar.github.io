/* JustDry – fælles anmeldelsesformular (forsiden + /anmeld).
   Kender vi kunden (logget ind, eller QR-link fra chaufføren ?o=<token>), vises intet navnefelt:
   serveren sætter selv navnet («Farshid H.»). Billeder: maks. 3, gøres 1600 px + ny jpeg på telefonen
   (så forsvinder GPS/EXIF), og lægges i Storage review-photos/<uuid>/<1-3>.jpg. */
window.JDReview={init(o){
  const $=id=>document.getElementById(id),db=o.db,S=o.S,rmsg=$('rmsg'),form=$('rf');if(!form)return;
  const tok=o.token&&/^[0-9a-f-]{36}$/i.test(o.token)?o.token:null;
  let known=false;
  const showName=v=>{$('rnWrap').hidden=!v};
  if(!db)showName(true);
  else db.rpc('review_state',{p_token:tok}).then(({data,error})=>{
    if(error||!data){showName(true);return}
    known=!!data.known;showName(!known);
    if(data.order&&(data.site!==undefined?data.site:data.done)&&o.onDone)o.onDone();
  }).catch(()=>showName(true));
  const pics=[];
  const shrink=f=>new Promise(res=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b),'image/jpeg',.85)};im.onerror=()=>{URL.revokeObjectURL(u);res(null)};im.src=u});
  const drawPics=()=>{const t=$('thumbs');t.innerHTML='';pics.forEach((p,i)=>{const d=document.createElement('div'),im=document.createElement('img'),x=document.createElement('button');
    im.src=p.url;im.alt='';x.type='button';x.textContent='×';x.setAttribute('aria-label',S.rm);x.onclick=()=>{URL.revokeObjectURL(p.url);pics.splice(i,1);drawPics()};d.append(im,x);t.append(d)});
    $('camBtn').disabled=$('galBtn').disabled=pics.length>=3};
  const addPics=async e=>{for(const f of [...e.target.files]){if(pics.length>=3)break;if(!/^image\//.test(f.type))continue;const b=await shrink(f);if(b&&b.size<=3145728)pics.push({blob:b,url:URL.createObjectURL(b)})}e.target.value='';drawPics()};
  $('camBtn').addEventListener('click',()=>$('camIn').click());$('galBtn').addEventListener('click',()=>$('galIn').click());
  $('camIn').addEventListener('change',addPics);$('galIn').addEventListener('change',addPics);
  form.querySelectorAll('input[name=rr]').forEach(r=>r.addEventListener('change',()=>{$('picked').textContent=S.picked[+r.value-1]||'';rmsg.textContent=''}));
  const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
  form.addEventListener('submit',async e=>{
    e.preventDefault();const g=id=>$(id).value.trim(),btn=$('rsend'),r=form.querySelector('input[name=rr]:checked');
    rmsg.className='msg';
    if(!r){rmsg.textContent=S.pickerr;return}
    if(g('rx').length<3){rmsg.textContent=S.need;$('rx').focus();return}
    if(!db){rmsg.textContent=S.nodb;return}
    btn.disabled=true;const old=btn.textContent,paths=[];
    if(pics.length){btn.textContent=S.upl;const dir=uuid();
      for(let i=0;i<pics.length;i++){const path=dir+'/'+(i+1)+'.jpg';const {error:ue}=await db.storage.from('review-photos').upload(path,pics[i].blob,{contentType:'image/jpeg',upsert:false});
        if(ue){btn.disabled=false;btn.textContent=old;rmsg.textContent=S.perr;return}paths.push(path)}}
    btn.textContent=old;
    const {error}=await db.rpc('submit_review',{p_photos:paths,p_name:known?null:g('rn'),p_town:null,p_rating:+r.value,p_text:g('rx'),p_token:tok});
    btn.disabled=false;
    if(error){if(/JD:done/.test(error.message||'')){if(o.onDone)o.onDone();rmsg.textContent=S.already;rmsg.className='msg ok';return}rmsg.textContent=S.error;return}
    form.reset();$('picked').textContent='';pics.splice(0).forEach(p=>URL.revokeObjectURL(p.url));drawPics();rmsg.textContent=S.thanks;rmsg.className='msg ok';
    if(o.onSent)o.onSent();
  });
  /* Google/Trustpilot/Facebook fra vores side: husk det, så chaufføren ikke spørger igen */
  (o.links||[]).forEach(([el,via])=>{if(el&&db)el.addEventListener('click',()=>{db.rpc('review_click',{p_via:via,p_token:tok}).then(()=>{},()=>{})})});
}};
