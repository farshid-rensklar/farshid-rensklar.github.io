/* 🤝 Partnere – JustDry Certified Partners i Admin (kun admin).
   SOVENDE indtil settings.partners_enabled=true (Farshid: «آزادش کن»). Mens den sover kan der kun laves TEST-invitationer,
   og testpartnere kan aldrig få rigtige ordrer. Alt håndhæves i databasen (rpc partner_admin_*), ikke kun her. */
(function(){
const P={};let C=null;
const S={data:null,open:null,det:null,loading:false,err:'',link:''};
const ST={onboarding:'Under oprettelse',pending_approval:'Klar til godkendelse',trial:'Prøveperiode',active:'Aktiv',paused:'Pause',removed:'Fjernet'};
const STC={onboarding:'#2C5070',pending_approval:'#C98A12',trial:'#6B4FA0',active:'#1E9E6A',paused:'#B4541A',removed:'#8A2A22'};
const STEP={cvr:'CVR-opslag',company:'Firma, kapacitet og konto',insurance:'Forsikring uploadet',rules:'Regler læst punkt for punkt',quiz:'Quiz bestået',contract:'Kontrakt underskrevet (MitID)',deposit:'Depositum betalt',insurance_ok:'Forsikring godkendt af os',training:'Oplæring',test_order:'Testordre godkendt',approved:'Endelig godkendelse'};
const e=s=>C.esc(s),kr=n=>(+n||0).toLocaleString('da-DK')+' kr.';
const dt=d=>d?new Date(d).toLocaleString('da-DK',{day:'numeric',month:'short',year:'2-digit',hour:'2-digit',minute:'2-digit'}):'–';
const dd=d=>d?new Date(String(d).length===10?d+'T12:00:00':d).toLocaleDateString('da-DK',{day:'numeric',month:'short',year:'numeric'}):'–';
const pill=s=>`<span style="display:inline-block;padding:2px 9px;border-radius:99px;font-size:12px;font-weight:700;color:#fff;background:${STC[s]||'#555'}">${e(ST[s]||s)}</span>`;
const ERR={'JD:file':'Upload PDF-filen igen.','JD:fields':'Udfyld alle felter.','JD:partners_off':'Partnernetværket er slukket – kun testinvitationer.','JD:reason':'Skriv en begrundelse (partneren ser den).','JD:evidence':'Advarsel kræver bevis: foto eller tag-scanning.','JD:no_test_job':'Partneren har ikke lavet en testordre endnu.','JD:signer':'Underskriveren matcher ikke CVR – kan ikke godkendes.','JD:not_test_order':'Ordren skal være en testordre (is_test).','JD:ref':'Skriv bankens reference.'};
const msg=m=>{for(const k in ERR)if(String(m).includes(k))return ERR[k];if(String(m).includes('JD:step_order'))return 'Trin mangler først: '+(STEP[String(m).split(' ').pop()]||String(m).split(' ').pop());return C.friendly(m)};
async function rpc(fn,args){const {data,error}=await C.db.rpc(fn,args||{});if(error){C.toast(msg(error.message),true);throw error}return data}
async function load(){if(S.loading)return;S.loading=true;S.err='';
  try{S.data=await rpc('partner_admin_list');if(S.open)S.det=await rpc('partner_admin_get',{p_id:S.open})}catch(x){S.err=msg(x.message)}
  S.loading=false;C.rerender()}
P.init=c=>{C=c};P.reset=()=>{S.data=null};
const css=`<style>.pa .card{margin-top:12px}.pa .grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}.pa .pc{border:1px solid var(--line);border-radius:14px;padding:12px;background:var(--card);cursor:pointer;display:grid;gap:6px;text-align:left;color:inherit;font:inherit}
.pa .pc:hover{border-color:var(--teal)}.pa .k{color:var(--soft);font-size:13px}.pa .steps{display:grid;gap:4px;margin:8px 0}.pa .steps div{display:flex;gap:8px;font-size:14px}.pa .ban{border-radius:12px;padding:12px 14px;background:#2C5070;color:#fff;font-weight:600}
.pa .row{display:flex;gap:8px;flex-wrap:wrap;align-items:end}.pa .row>label{flex:1 1 160px}.pa table{width:100%;border-collapse:collapse;font-size:13px}.pa td,.pa th{padding:6px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}.pa pre{white-space:pre-wrap;font-size:12px;margin:0}</style>`;

function listHtml(){const d=S.data;
  const inv=(d.invites||[]).filter(i=>!i.used_at&&!i.revoked&&new Date(i.expires_at)>new Date());
  return `${d.enabled?'<div class="ban" style="background:#1E9E6A">✅ Partnernetværket er TÆNDT.</div>':'<div class="ban">🔒 Sovende – intet er synligt for nogen. Kun testinvitationer virker. Tændes, når Farshid siger «آزادش کن».</div>'}
  <div class="card"><h2>Inviter en partner</h2><p class="hint">Linket virker én gang og udløber. Partneren skal selv: CVR → firma → forsikring → læse alle 17 regler → quiz → MitID-underskrift → depositum → oplæring → testordre → vores godkendelse.</p>
  <form class="row" data-paform="invite"><label>E-mail (valgfri)<input name="email" type="email"></label><label>Note<input name="note" placeholder="fx Rens på Østerbro"></label><label>Gyldig (dage)<input name="days" type="number" min="1" max="30" value="7"></label>
  <label class="chk"><input type="checkbox" name="test" ${d.enabled?'':'checked disabled'}> Test</label><button class="btn" type="submit">Lav link</button></form>
  ${S.link?`<p style="margin-top:10px"><code style="word-break:break-all">${e(S.link)}</code> <button class="btn line sm" type="button" data-pa="copy">Kopiér</button></p>`:''}
  ${inv.length?`<table style="margin-top:10px"><tr><th>Oprettet</th><th>E-mail / note</th><th>Udløber</th><th></th></tr>${inv.map(i=>`<tr><td>${dt(i.created_at)}${i.is_test?' 🧪':''}</td><td>${e(i.email||'')} ${e(i.note||'')}</td><td>${dt(i.expires_at)}</td><td><button class="btn del sm" type="button" data-pa="revoke" data-t="${e(i.token)}">Tilbagekald</button></td></tr>`).join('')}</table>`:''}</div>
  ${(d.payouts||[]).length?`<div class="card"><h2>💸 Udbetalinger der venter</h2><table><tr><th>Partner</th><th>Periode slut</th><th>Netto</th><th>Status</th><th></th></tr>${d.payouts.map(x=>`<tr><td>#${x.partner_id}</td><td>${dd(x.period_end)}</td><td>${kr(x.net)}</td><td>${e(x.status)}</td><td>${x.status!=='approved'?`<button class="btn sm" type="button" data-pa="pay" data-a="approve" data-id="${x.id}">Godkend</button>`:`<button class="btn sm" type="button" data-pa="pay" data-a="paid" data-id="${x.id}">Markér betalt</button>`}</td></tr>`).join('')}</table></div>`:''}
  ${(d.equipment||[]).length?`<div class="card"><h2>📦 Udstyr bestilt</h2>${d.equipment.map(q=>`<p>#${q.partner_id} · ${e(q.kind==='lease'?'leje':'køb')} · ${e((q.items||[]).map(i=>(i.qty||1)+'× '+i.name).join(', '))} · ${dt(q.created_at)}</p>`).join('')}</div>`:''}
  <div class="card"><h2>Partnere (${(d.partners||[]).length})</h2>${(d.partners||[]).length?`<div class="grid">${d.partners.map(p=>`<button type="button" class="pc" data-pa="open" data-id="${p.id}">
    <div style="display:flex;justify-content:space-between;gap:8px"><b>${e(p.company_name||'Partner #'+p.id)}${p.is_test?' 🧪':''}</b>${pill(p.status)}</div>
    <div class="k">${e(p.city||'')} ${p.cvr?'· CVR '+e(p.cvr):''}</div>
    <div>Score <b>${p.score??'–'}</b> · Advarsler <b>${p.warnings_active}</b>/3 · Åbne ordrer ${p.open_jobs}${p.late_jobs?` · <b style="color:var(--err)">${p.late_jobs} forsinket</b>`:''}</div>
    <div class="k">${p.steps&&p.steps.next!=='done'?'Næste trin: '+e(STEP[p.steps.next]||p.steps.next):'Alle trin gennemført'}${p.insurance?' · Forsikring til '+dd(p.insurance.expires_on):''}${p.appeals_open?' · ⚖️ klage venter':''}</div></button>`).join('')}</div>`:'<p class="hint">Ingen partnere endnu.</p>'}</div>
  <div class="card"><h2>Regler</h2><p>Version ${e(d.rules&&d.rules.version)} – ${d.rules&&d.rules.lawyer_reviewed_at?'gennemgået af advokat '+dd(d.rules.lawyer_reviewed_at):'<b style="color:var(--warn)">UDKAST – skal gennemgås af erhvervsadvokat før første rigtige partner</b>'}</p>
  <p class="hint">Provision ${e(d.settings.partner_commission_pct)} % · depositum ${kr(d.settings.partner_deposit_dkk)} · svartid ${e(d.settings.partner_offer_minutes)} min (ekspres ${e(d.settings.partner_offer_minutes_express)}) · prøveordrer ${e(d.settings.partner_trial_orders)} · min. forsikring ${kr(d.settings.partner_min_insurance_dkk)}</p></div>`}

function detHtml(){const p=S.det;if(!p)return '<p>Henter…</p>';const s=p.steps||{};const ins=(p.insurance||[])[0];
  const w=(p.warnings||[]);
  return `<button class="btn line sm" type="button" data-pa="back">← Alle partnere</button>
  <div class="card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h2>${e(p.company_name||'Partner #'+p.id)}${p.is_test?' 🧪 TEST':''}</h2>${pill(p.status)}</div>
   <p class="k">CVR ${e(p.cvr||'–')} · ${e(p.address||'')} ${e(p.postcode||'')} ${e(p.city||'')} · ${p.cvr_active===false?'<b style="color:var(--err)">CVR IKKE AKTIV</b>':''}</p>
   <p>Underskriver: <b>${e(p.signer_name||'–')}</b> ${p.signer_verified?'✅ matcher CVR':'⚠️ ikke bekræftet'} · Kontakt ${e(p.contact_name||'')} ${e(p.phone||'')} ${e(p.email||'')}</p>
   <p>Zoner ${e((p.zones||[]).join(', '))} · Ydelser ${e((p.services||[]).join(', '))} · Kapacitet ${p.daily_capacity}/dag · ${p.open_sunday?'Søndagsåbent ✓':'Lukket søndag'} · Konto ****${e(p.payout_account_last4||'')}</p>
   <p>Score <b>${p.score??'–'}</b> · Provision ${e(p.commission_pct)} % · Depositum ${kr(p.deposit_amount)} · Prøveordrer tilbage ${p.trial_orders_left}${p.paused_reason?' · Pause: '+e(p.paused_reason):''}${p.removed_reason?' · Fjernet: '+e(p.removed_reason):''}</p>
   <div class="steps">${Object.keys(STEP).map(k=>`<div>${s[k]?'✅':'⬜'} ${e(STEP[k])}</div>`).join('')}</div></div>
  <div class="card"><h2>Handlinger</h2>
   ${ins?`<p>Forsikring: ${e(ins.insurer)} nr. ${e(ins.policy_no)} · sum ${kr(ins.sum_insured)} · selvrisiko ${kr(ins.deductible)} · udløber ${dd(ins.expires_on)} · <b>${e(ins.status)}</b> <button class="btn line sm" type="button" data-pa="file" data-f="${e(ins.file_path)}">Se police</button></p>
   ${ins.status==='pending'?`<div class="row"><label>Note<input id="paInsNote"></label><button class="btn sm" type="button" data-pa="act" data-a="insurance" data-ok="1">Godkend forsikring</button><button class="btn del sm" type="button" data-pa="act" data-a="insurance" data-ok="0">Afvis</button></div>`:''}`:'<p class="hint">Ingen forsikring uploadet.</p>'}
   ${!s.contract&&s.quiz?`<form class="row" data-paform="contract" style="margin-top:8px"><label>Underskrevet kontrakt (PDF fra Addo Sign)<input name="pdf" type="file" accept="application/pdf" required></label><label>Underskriver (navn som i MitID)<input name="signer" value="${e(p.signer_name||'')}" required></label><label>Addo-reference<input name="ref" required></label><button class="btn line sm" type="submit">Registrér underskrift</button><button class="btn line sm" type="button" data-pa="pdf">📄 Kontrakt til Addo (PDF)</button></form><p class="hint">Underskriveren tjekkes automatisk mod ejerne i CVR.</p>`:''}
   <div class="row" style="margin-top:8px"><label>Depositum modtaget (kr.)<input id="paDep" type="number" min="1" value="${e(S.data&&S.data.settings.partner_deposit_dkk)}"></label><button class="btn line sm" type="button" data-pa="act" data-a="deposit">Registrér depositum</button></div>
   <div class="row" style="margin-top:8px"><label>Testordre nr. (is_test)<input id="paTest" type="number" min="1"></label><button class="btn line sm" type="button" data-pa="act" data-a="test_offer">Send testordre</button><button class="btn line sm" type="button" data-pa="act" data-a="test_order_ok">Testordre godkendt</button></div>
   <div class="row" style="margin-top:8px">${p.status==='pending_approval'||s.next==='approval'?'<button class="btn" type="button" data-pa="act" data-a="approve">Godkend → prøveperiode</button>':''}
    ${['trial','paused'].includes(p.status)&&p.approved_at?'<button class="btn" type="button" data-pa="act" data-a="activate">Sæt Aktiv</button>':''}</div>
   <div class="row" style="margin-top:8px"><label>Begrundelse (partneren ser den)<input id="paReason"></label>${['trial','active'].includes(p.status)?'<button class="btn line sm" type="button" data-pa="act" data-a="pause">Pause</button>':''}${p.status!=='removed'?'<button class="btn del sm" type="button" data-pa="act" data-a="remove">Fjern fra netværket</button>':''}</div>
   <div class="row" style="margin-top:8px"><label>Provision %<input id="paCom" type="number" step="0.5" value="${e(p.commission_pct)}"></label><label>Prøveordrer<input id="paTrial" type="number" min="0" value="${p.trial_orders_left}"></label><button class="btn line sm" type="button" data-pa="act" data-a="settings">Gem</button></div></div>
  <div class="card"><h2>Advarsel (kun med bevis)</h2><form class="row" data-paform="warn"><label>Ordre nr.<input name="order" type="number"></label><label>Type<select name="sev"><option value="minor">Mindre (udløber 90 dage)</option><option value="serious">Alvorlig (udløber ikke)</option></select></label>
   <label style="flex-basis:100%">Begrundelse<input name="reason" required minlength="5"></label><label>Foto-stier (komma)<input name="photos" placeholder="${p.id}/skade/…"></label><label>Tag-numre (komma)<input name="tags"></label><label class="chk"><input type="checkbox" name="suspend"> Pause straks</label><button class="btn del" type="submit">Giv advarsel</button></form>
   ${w.length?`<table style="margin-top:10px"><tr><th>Dato</th><th>Type</th><th>Begrundelse</th><th>Status</th><th>Klage</th></tr>${w.map(x=>`<tr><td>${dt(x.created_at)}</td><td>${x.severity==='serious'?'Alvorlig':'Mindre'}</td><td>${e(x.reason)}${x.order_id?' (#'+x.order_id+')':''}</td><td>${e(x.status)}</td><td>${x.appeal_text?e(x.appeal_text)+(x.decided_at?'<br><i>'+e(x.appeal_decision)+'</i>':`<br><input id="paAp${x.id}" placeholder="Svar"><button class="btn sm" type="button" data-pa="appeal" data-id="${x.id}" data-r="1">Tilbagekald</button> <button class="btn line sm" type="button" data-pa="appeal" data-id="${x.id}" data-r="0">Fasthold</button>`):''}</td></tr>`).join('')}</table>`:''}</div>
  <div class="card"><h2>Modregning</h2><form class="row" data-paform="offset"><label>Beløb (kr.)<input name="amount" type="number" min="1" required></label><label>Fra<select name="src"><option value="payout">Næste udbetaling</option><option value="deposit">Depositum</option></select></label><label style="flex-basis:100%">Begrundelse (partneren ser den)<input name="reason" required minlength="5"></label><label>Ordre nr.<input name="order" type="number"></label><button class="btn line" type="submit">Modregn</button></form></div>
  <div class="card"><h2>Ordrer (${(p.jobs||[]).length})</h2>${(p.jobs||[]).length?`<table><tr><th>Ordre</th><th>Status</th><th>Lovet</th><th>Til tiden</th><th>Udbetaling</th></tr>${p.jobs.map(j=>`<tr><td>#${j.order_id}${j.is_trial?' (prøve)':''}${j.is_mystery?' 🕵️':''}</td><td>${e(j.status)}</td><td>${dd(j.promised_date)}</td><td>${j.on_time==null?'–':j.on_time?'✅':'❌'}</td><td>${kr(j.payout)}</td></tr>`).join('')}</table>`:'<p class="hint">Ingen endnu.</p>'}</div>
  <div class="card"><h2>Underskrifter og accept (bevis)</h2>${(p.acceptances||[]).length?`<table><tr><th>Tid</th><th>Hvad</th><th>Version</th><th>IP</th><th>Enhed</th></tr>${p.acceptances.map(a=>`<tr><td>${dt(a.at)}</td><td>${e(a.kind)} ${e(a.section_key||'')}${a.kind==='quiz'&&a.data?' '+a.data.right+'/'+a.data.total:''}</td><td>v${a.rules_version}</td><td>${e(a.ip||'')}</td><td style="max-width:220px">${e((a.user_agent||'').slice(0,80))}</td></tr>`).join('')}</table>`:'<p class="hint">Intet endnu.</p>'}
   ${p.contract_pdf_path?`<p><button class="btn line sm" type="button" data-pa="file" data-f="${e(p.contract_pdf_path)}">Se underskrevet kontrakt (PDF)</button></p>`:''}</div>
  <div class="card"><h2>Udbetalinger</h2>${(p.payouts||[]).length?`<table><tr><th>Periode</th><th>Brutto</th><th>Provision</th><th>Modregnet</th><th>Netto</th><th>Status</th></tr>${p.payouts.map(x=>`<tr><td>${dd(x.period_start)}–${dd(x.period_end)}</td><td>${kr(x.gross)}</td><td>${kr(x.commission)}</td><td>${kr(x.offsets)}</td><td><b>${kr(x.net)}</b></td><td>${e(x.status)}${x.reference?' · '+e(x.reference):''}</td></tr>`).join('')}</table>`:'<p class="hint">Ingen endnu.</p>'}</div>
  <details class="card"><summary style="cursor:pointer;font-weight:600">Hændelseslog (${(p.events||[]).length})</summary><table>${(p.events||[]).map(v=>`<tr><td>${dt(v.at)}</td><td>${e(v.kind)}</td><td><pre>${e(JSON.stringify(v.data||{}))}</pre></td></tr>`).join('')}</table></details>`}

P.html=()=>{if(!S.data&&!S.loading){load()}
  return css+`<div class="pa">${C.head?'':''}<div class="head"><div><h1>🤝 Partnere</h1><p>JustDry Certified Partners – underleverandører under JustDry-navnet</p></div></div>
  ${S.err?`<p class="msg">${e(S.err)}</p>`:''}${!S.data?'<p>Henter…</p>':S.open?detHtml():listHtml()}</div>`};

async function act(a,el){const p={};
  if(a==='insurance'){p.approve=el.dataset.ok==='1';p.reason=(document.getElementById('paInsNote')||{}).value||''}
  if(a==='deposit')p.amount=+document.getElementById('paDep').value;
  if(a==='test_offer')p.order_id=+document.getElementById('paTest').value;
  if(a==='pause'||a==='remove'){p.reason=document.getElementById('paReason').value.trim();if(!p.reason){C.toast(ERR['JD:reason'],true);return}
    if(!confirm(a==='remove'?'Fjerne partneren fra netværket? Login lukkes med det samme.':'Sætte partneren på pause?'))return}
  if(a==='approve'&&!confirm('Godkende partneren til prøveperiode? Partneren kan derefter få rigtige ordrer (når netværket er tændt).'))return;
  if(a==='settings'){p.commission_pct=+document.getElementById('paCom').value;p.trial_orders_left=+document.getElementById('paTrial').value}
  try{await rpc('partner_admin_action',{p_id:S.open,p_action:a,p});C.toast('Gemt');load()}catch(_){}}

P.click=async el=>{const a=el.dataset.pa;
  if(a==='open'){S.open=+el.dataset.id;S.det=null;load();C.rerender();return}
  if(a==='back'){S.open=null;S.det=null;C.rerender();return}
  if(a==='copy'){try{await navigator.clipboard.writeText(S.link);C.toast('Kopieret')}catch(_){}return}
  if(a==='revoke'){if(!confirm('Tilbagekald linket?'))return;try{await rpc('partner_admin_revoke_invite',{p_token:el.dataset.t});load()}catch(_){}return}
  if(a==='file'){const {data,error}=await C.db.storage.from('partner-docs').createSignedUrl(el.dataset.f,300);if(error){C.toast(msg(error.message),true);return}window.open(data.signedUrl,'_blank','noopener');return}
  if(a==='act'){act(el.dataset.a,el);return}
  if(a==='pdf'){const p=S.det,v=+(S.data.settings.partner_rules_version||1);
    const {data:r,error}=await C.db.from('partner_rules_versions').select('*').eq('version',v).single();if(error){C.toast(msg(error.message),true);return}
    const md=e(r.contract_md).replace(/^# (.*)$/gm,'<h1>$1</h1>').replace(/\*\*(.*?)\*\*/g,'<b>$1</b>').replace(/\*(.*?)\*/g,'<i>$1</i>').replace(/\n\n/g,'</p><p>');
    const w=window.open('','_blank');if(!w){C.toast('Tillad pop-up for at lave PDF.',true);return}
    w.document.write(`<!doctype html><html lang="da"><head><meta charset="utf-8"><title>JustDry partneraftale – ${e(p.company_name||'')}</title><style>body{font:11.5pt/1.55 Georgia,serif;color:#111;max-width:720px;margin:28px auto;padding:0 18px}h1{font-size:20pt}h2{font-size:13pt;margin:18px 0 4px}table{border-collapse:collapse;width:100%;margin:10px 0}td{border:1px solid #bbb;padding:6px 8px;vertical-align:top}.k{width:38%;color:#444}@media print{button{display:none}}</style></head><body>
    <p><button onclick="print()">Gem som PDF / Udskriv</button></p><p>${md}</p>
    <table><tr><td class="k">Partner</td><td>${e(p.company_name||'')}</td></tr><tr><td class="k">CVR</td><td>${e(p.cvr||'')}</td></tr><tr><td class="k">Adresse</td><td>${e(p.address||'')}, ${e(p.postcode||'')} ${e(p.city||'')}</td></tr><tr><td class="k">Underskriver (ifølge CVR)</td><td>${e(p.signer_name||'')}</td></tr><tr><td class="k">Provision</td><td>${e(p.commission_pct)} % af ordrens værdi</td></tr><tr><td class="k">Depositum</td><td>${kr(S.data.settings.partner_deposit_dkk)}</td></tr><tr><td class="k">Zoner / kapacitet</td><td>${e((p.zones||[]).join(', '))} / ${p.daily_capacity} stk. pr. dag</td></tr><tr><td class="k">Regler</td><td>Version ${v} – accepteret punkt for punkt i JustDry-appen (log med tid og IP)</td></tr></table>
    <h1>Regler (bilag 1)</h1>${(r.sections||[]).map(x=>`<h2>${e(x.title)}</h2><p>${e(x.text)}</p>`).join('')}
    <p style="margin-top:30px">Underskrives digitalt med MitID.</p></body></html>`);w.document.close();return}
  if(a==='appeal'){const t=(document.getElementById('paAp'+el.dataset.id)||{}).value||'';if(t.trim().length<5){C.toast('Skriv et svar til partneren.',true);return}
    try{await rpc('partner_admin_appeal',{p_warning:+el.dataset.id,p_revoke:el.dataset.r==='1',p_text:t});load()}catch(_){}return}
  if(a==='pay'){let ref=null;if(el.dataset.a==='paid'){ref=prompt('Bankens reference for overførslen:');if(!ref)return}
    try{await rpc('partner_admin_payout',{p_id:+el.dataset.id,p_action:el.dataset.a,p_ref:ref});load()}catch(_){}return}
};
P.submit=async f=>{const k=f.dataset.paform,v=n=>(f.elements[n]&&f.elements[n].value||'').trim(),list=n=>v(n).split(',').map(x=>x.trim()).filter(Boolean);
  try{
    if(k==='invite'){const t=await rpc('partner_admin_invite',{p_email:v('email'),p_note:v('note'),p_is_test:!S.data.enabled||f.elements.test.checked,p_days:+v('days')||7});
      S.link=location.origin+'/partner.html?i='+t;load();return}
    if(k==='warn'){if(!confirm('Give advarsel? Partneren kan se den og klage inden for 14 dage.'))return;
      await rpc('partner_admin_warn',{p_partner:S.open,p_order:+v('order')||null,p_severity:v('sev'),p_reason:v('reason'),p_evidence:{photos:list('photos'),tags:list('tags')},p_suspend:f.elements.suspend.checked});C.toast('Advarsel givet');load();return}
    if(k==='contract'){const f0=f.elements.pdf.files[0];if(!f0)return;const path=`${S.open}/kontrakt/${Date.now()}.pdf`;
      const up=await C.db.storage.from('partner-docs').upload(path,f0,{contentType:'application/pdf'});if(up.error){C.toast(msg(up.error.message),true);return}
      const r=await rpc('partner_admin_contract',{p_partner:S.open,p_signer:v('signer'),p_ref:v('ref'),p_pdf:path});C.toast(r&&r.contract?'Underskrift registreret ✓':'Gemt – men underskriveren matcher ikke CVR ⚠️',!(r&&r.contract));load();return}
    if(k==='offset'){if(!confirm('Modregne '+v('amount')+' kr.?'))return;
      await rpc('partner_admin_offset',{p_partner:S.open,p_amount:+v('amount'),p_reason:v('reason'),p_source:v('src'),p_warning:null,p_order:+v('order')||null});C.toast('Modregnet');load();return}
  }catch(_){}};
window.JDPartners=P;
})();
