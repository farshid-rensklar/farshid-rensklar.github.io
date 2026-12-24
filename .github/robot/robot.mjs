// JustDry robot-testkunde (Farshid «فوق حرفه‌ای», 21. dec 2026).
// Går igennem sitet som en rigtig kunde i 4 sprog: siderne indlæses uden fejl, kurv → oplysninger →
// oversigt → «Gå til betaling» skal ende hos Stripe. Ordren oprettes ALDRIG (den oprettes først når betalingen
// er gennemført; Stripe-siden åbnes ikke – sessionen udløber af sig selv efter 45 min.).
// Navnet indeholder «Test» → en evt. ordre markeres automatisk is_test (trigger orders_auto_test).
// ROBOT_LOCAL=<mappe>: siderne hentes fra mappen (de filer der er ved at blive udgivet), men under adressen
//   https://justdry.dk, så database og funktioner er de rigtige. Uden: tester det live site.
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const SITE = 'https://justdry.dk';
const LOCAL = process.env.ROBOT_LOCAL ? path.resolve(process.env.ROBOT_LOCAL) : null;
const KIND = process.env.ROBOT_KIND || (LOCAL ? 'gate' : 'nightly');
const SB = 'https://kcbhtmhgbdbjtfhyfogb.supabase.co';
const KEY = 'sb_publishable_vXGCextcplNLrGtkz6p0Mw_KZU9eye0';
const SHOTS = process.env.SHOTS || 'robot-shots';
fs.mkdirSync(SHOTS, { recursive: true });

let pass = 0, fail = 0; const fails = [];
const ok = (c, name, info = '') => { if (c) { pass++; console.log('  PASS', name) } else { fail++; fails.push(name + (info ? ' – ' + String(info).slice(0, 300) : '')); console.log('  FAIL', name, info) } };

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };

const browser = await chromium.launch();
async function ctx(mobile, lang) {
  const c = await browser.newContext({
    ...(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 900 } }),
    userAgent: (mobile ? 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36' : 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/131 Safari/537.36') + ' JustDryRobot-bot',
    locale: { da: 'da-DK', en: 'en-GB', de: 'de-DE', sv: 'sv-SE' }[lang || 'da'], serviceWorkers: 'block'
  });
  // tælles aldrig med i statistikken
  await c.addInitScript(() => { try { localStorage.setItem('jd_me', '1'); localStorage.setItem('jd_consent', JSON.stringify({ v: 'nec', t: Date.now() })) } catch (_) {} });
  if (LOCAL) await c.route(/^https:\/\/(www\.)?justdry\.dk\//, async r => {
    const u = new URL(r.request().url()); let p = decodeURIComponent(u.pathname);
    if (p.endsWith('/')) p += 'index.html';
    let f = path.join(LOCAL, p); if (!f.startsWith(LOCAL)) return r.fulfill({ status: 403, body: '' });
    if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, contentType: 'text/html', body: fs.existsSync(path.join(LOCAL, '404.html')) ? fs.readFileSync(path.join(LOCAL, '404.html')) : 'not found' });
    r.fulfill({ status: 200, contentType: TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  // Stripe-siden åbnes aldrig – vi ser kun at kunden bliver sendt dertil
  await c.route(/checkout\.stripe\.com/, r => r.fulfill({ status: 200, contentType: 'text/html', body: '<h1>Robot: Stripe nået</h1>' }));
  return c;
}
function watch(p) {
  const e = [];
  p.on('pageerror', x => e.push('JS-fejl: ' + x.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_BLOCKED|googletagmanager|google-analytics|doubleclick|facebook|ERR_ABORTED/i.test(m.text())) e.push('console: ' + m.text()) });
  p.on('response', r => { const u = r.url(); if (r.status() >= 400 && /justdry\.dk|supabase\.co/.test(u) && !/favicon/.test(u)) e.push('HTTP ' + r.status() + ' ' + u) });
  return e;
}

// ---------- 1. de vigtigste sider ----------
console.log('\n== Sider ==');
const PAGES = ['/', '/bestil.html', '/ekspres.html', '/hotel.html', '/renseri-helsingor.html', '/handelsbetingelser.html', '/privatlivspolitik.html',
  '/en/', '/en/order.html', '/en/express-dry-cleaning.html', '/de/', '/de/bestellen.html', '/sv/', '/sv/bestall.html', '/min-konto.html', '/anmeld.html'];
for (const mobile of [true, false]) {
  const c = await ctx(mobile);
  for (const pg of PAGES) {
    const p = await c.newPage(); const e = watch(p);
    let st = 0;
    try { const r = await p.goto(SITE + pg, { waitUntil: 'networkidle', timeout: 30000 }); st = r ? r.status() : 0 } catch (x) { e.push('kunne ikke åbne: ' + x.message) }
    await p.waitForTimeout(500);
    const w = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth).catch(() => 0);
    ok(st === 200 && e.length === 0, `${pg} ${mobile ? 'mobil' : 'computer'} åbner uden fejl`, (st !== 200 ? 'status ' + st + ' ' : '') + e.join(' | '));
    ok(w <= 1, `${pg} ${mobile ? 'mobil' : 'computer'} – intet sidelæns scroll`, '+' + w + 'px');
    await p.close();
  }
  await c.close();
}

// ---------- 2. bestilling i 4 sprog → Stripe ----------
console.log('\n== Bestilling (4 sprog) ==');
const ORDER = { da: '/bestil.html', en: '/en/order.html', de: '/de/bestellen.html', sv: '/sv/bestall.html' };
for (const [lang, pg] of Object.entries(ORDER)) {
  const c = await ctx(true, lang), p = await c.newPage(); const e = watch(p);
  let pp = null, step = 'start';
  const S = n => { step = n };
  p.on('response', async r => { if (/functions\/v1\/prepay-checkout/.test(r.url())) { try { pp = { s: r.status(), b: await r.text() } } catch (_) { pp = { s: r.status() } } } });
  try {
    await p.goto(SITE + pg, { waitUntil: 'networkidle', timeout: 30000 });
    // et gammelt postnummer fra et tidligere besøg må ALDRIG bestemme adressen (fejl fundet 24. dec 2026)
    await p.evaluate(() => { try { localStorage.removeItem('jd_cart'); localStorage.setItem('jd_post', '3460') } catch (_) {} });
    await p.reload({ waitUntil: 'networkidle' });
    ok(await p.locator('#soon').isHidden().catch(() => true), `${lang}: bestilling er åben (ikke «Vi åbner snart»)`);
    await p.waitForSelector('#catalog[data-live]', { timeout: 15000 });
    if (await p.isVisible('#catOpen')) await p.click('#catOpen');
    const first = p.locator('#items li button.plus:not([disabled])').first(); // vask & fold (pr. kg) kan kun vælges én gang
    await first.click(); await first.click(); await p.waitForTimeout(600);
    const sub = (await p.textContent('#sub')) || '';
    ok(/\d/.test(sub) && !/^\s*0\s*kr/.test(sub), `${lang}: 2 stk. i kurven giver en pris`, sub);
    S('navn'); await p.fill('#navn', 'Robot Test', { timeout: 8000 });
    S('tlf'); await p.fill('#tlf', '53256770', { timeout: 8000 });
    S('adr'); await p.fill('#adr', 'Stjernegade 16', { timeout: 8000 });
    // som en kunde: vælg adressen fra forslagene (udfylder postnummeret)
    let picked = false;
    for (let i = 0; i < 30 && !picked; i++) {
      const opt = p.locator('#adrBox [role=option]').filter({ hasText: '3000 Helsingør' }).first();
      if (await opt.count() && await opt.isVisible()) { await opt.click(); picked = true } else await p.waitForTimeout(300);
    }
    ok(picked, `${lang}: adresseforslag vises mens man skriver`);
    await p.waitForTimeout(500);
    S('post');
    if (await p.locator('#post').isVisible()) { if ((await p.inputValue('#post')) !== '3000') await p.fill('#post', '3000') }
    else if (!picked) await p.evaluate(() => { const e = document.getElementById('post'); e.value = '3000'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })) });
    if (await p.locator('#email').isVisible()) { S('email'); await p.fill('#email', 'robot-test@justdry.dk') }
    const day = await p.evaluate(() => {
      const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
      const min = document.getElementById('dato').min || '';
      const d = new Date(); d.setDate(d.getDate() + 1);
      for (let i = 0; i < 90; i++, d.setDate(d.getDate() + 1)) {
        const s = iso(d); if (min && s < min) continue; if (s < '2027-01-04') continue;
        const w = d.getDay(); if (w === 0 || w === 6) continue;
        try { if (window.JDDays && JDDays.holidays(+s.slice(0, 4)).has(s)) continue } catch (_) {}
        return s;
      }
      return null;
    });
    S('dato ' + day); await p.fill('#dato', day, { timeout: 8000 }); await p.dispatchEvent('#dato', 'change'); await p.waitForTimeout(800);
    S('vilkår'); await p.check('#startnow', { timeout: 8000 });
    const rvTxt = await p.evaluate(() => document.getElementById('f').innerText);
    S('send');
    // ét trin: «Gå til betaling» (ældre to-trins-flow: oversigt → Bekræft)
    await p.click('#send', { timeout: 8000 });
    await p.waitForFunction(() => /checkout\.stripe\.com/.test(location.href) || !document.getElementById('review').hidden || (document.getElementById('err2') || {}).textContent || document.getElementById('err').textContent, null, { timeout: 30000 });
    if (!/checkout\.stripe\.com/.test(p.url()) && await p.isVisible('#review')) {
      S('confirm'); await Promise.all([p.waitForURL(/checkout\.stripe\.com/, { timeout: 30000 }), p.click('#confirm')]);
    }
    if (!/checkout\.stripe\.com/.test(p.url())) await p.waitForURL(/checkout\.stripe\.com/, { timeout: 20000 });
    ok(/checkout\.stripe\.com/.test(p.url()), `${lang}: «Gå til betaling» sender kunden til Stripe`);
  } catch (x) {
    const vis = await p.evaluate(() => ['f','formPanel','whenPanel','navn','tlf','post','postLine','postEdit','adr','email','dato','send','review','soon','catalog'].map(i => { const e = document.getElementById(i); if (!e) return i + ':–'; const r = e.getBoundingClientRect(); return i + ':' + (e.hidden || e.closest('[hidden]') ? 'H' : (r.width ? 'v' : '0')) }).join(' ')).catch(() => '');
    const box = await p.evaluate(() => (document.getElementById('adrBox') || {}).outerHTML?.slice(0, 300)).catch(() => '');
    const msg = await p.evaluate(() => [...document.querySelectorAll('.msg,#err,#err2')].map(m => m.id + ':' + m.textContent.trim()).filter(t => !t.endsWith(':')).join(' | ')).catch(() => '');
    ok(false, `${lang}: bestilling kunne gennemføres`, '[' + step + '] ' + x.message.split('\n')[0] + ' · ' + vis + ' · ' + box + ' · ' + msg + (pp ? ' · prepay ' + pp.s + ' ' + String(pp.b || '').slice(0, 200) : ''));
    await p.screenshot({ path: `${SHOTS}/${lang}-fejl.png`, fullPage: true }).catch(() => {});
  }
  ok(e.filter(x => !/stripe/i.test(x)).length === 0, `${lang}: ingen JS-/netværksfejl under bestillingen`, e.join(' | '));
  await c.close();
}

// ---------- 3. retur fra Stripe (afbrudt betaling) på alle sprog – 404 fundet 24. dec 2026 ----------
console.log('\n== Retur fra betaling ==');
for (const [lang, back] of Object.entries({ da: '/bestil.html', en: '/en/bestil.html', de: '/de/bestil.html', sv: '/sv/bestil.html' })) {
  const c = await ctx(true, lang), p = await c.newPage(); const e = watch(p);
  try {
    await p.goto(SITE + back + '?ppc=1', { waitUntil: 'networkidle', timeout: 30000 });
    await p.waitForSelector('#ppBox', { timeout: 10000 });
    ok(new URL(p.url()).pathname === ORDER[lang] && e.length === 0, `${lang}: tilbage fra betaling lander på bestillingssiden`, p.url() + ' ' + e.join(' | '));
  } catch (x) { ok(false, `${lang}: tilbage fra betaling lander på bestillingssiden`, p.url() + ' ' + x.message.split('\n')[0]) }
  await c.close();
}

// ---------- 4. ekspres i 4 sprog → Stripe ----------
console.log('\n== Ekspres (4 sprog) ==');
for (const [lang, pg] of Object.entries({ da: '/ekspres.html', en: '/en/express-dry-cleaning.html', de: '/de/express-reinigung.html', sv: '/sv/express-kemtvatt.html' })) {
  const c = await ctx(true, lang), p = await c.newPage(); const e = watch(p);
  try {
    await p.goto(SITE + pg, { waitUntil: 'networkidle', timeout: 30000 });
    await p.locator('#xpDays button').first().click({ timeout: 8000 });
    const suit = p.locator('.xp li[data-n="Jakkesæt"] .pl'); await suit.click(); await suit.click();
    await p.fill('#xpA', 'Stjernegade 16F, 3000 Helsingør'); await p.fill('#xpF', 'Robot Test'); await p.fill('#xpP', '53256770');
    await p.waitForTimeout(800);
    if (await p.locator('#xpAcc').count()) await p.locator('#xpAcc').check();
    await p.click('#xpB', { timeout: 8000 });
    await p.waitForURL(/checkout\.stripe\.com/, { timeout: 30000 });
    ok(e.filter(x => !/stripe/i.test(x)).length === 0, `${lang}: ekspres sender kunden til Stripe`, e.join(' | '));
  } catch (x) { ok(false, `${lang}: ekspres sender kunden til Stripe`, x.message.split('\n')[0] + ' · ' + await p.innerText('#xpE').catch(() => '')); await p.screenshot({ path: `${SHOTS}/xp-${lang}-fejl.png`, fullPage: true }).catch(() => {}) }
  await c.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
const detail = fails.join('\n');
if (fails.length) console.log('FEJL:\n' + detail);
// rapport til admin (push ved fejl) – kun det natlige tjek på det live site
if (KIND === 'nightly' || process.env.ROBOT_REPORT === '1') {
  const url = process.env.GITHUB_SERVER_URL ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : null;
  try {
    const r = await fetch(SB + '/rest/v1/rpc/robot_report', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_kind: KIND, p_ok: fail === 0, p_passed: pass, p_failed: fail, p_detail: detail || null, p_run_url: url }) });
    console.log('rapport:', r.status, await r.text());
  } catch (x) { console.log('rapport fejlede:', x.message) }
}
process.exit(fail ? 1 : 0);
