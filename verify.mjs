// node verify.mjs  (needs `npx serve .` on :3000 or set BASE). Scripted checks, no screenshots.
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('./research/node_modules/playwright-core');
const BASE = process.env.BASE || 'http://localhost:3000';
const PAGES = ['index.html', 'itineraries.html', 'country.html?destination=sri-lanka', 'country.html?destination=japan', 'quiz.html', 'result.html?mood=slow-horizon', 'about.html'];
const VPS = [[360, 740, 1], [390, 844, 1], [768, 1024, 1], [1024, 768, 1], [1440, 900, 0], [1920, 1080, 0]];
const res = []; const ok = (n, p, d = '') => res.push([p ? 'PASS' : 'FAIL', n, d]);
const b = await chromium.launch({ channel: 'chrome' });
for (const [w, h, touch] of VPS) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch && w < 1000 });
  for (const p of PAGES) {
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => m.type() === 'error' && !/mapbox|webgl|events\.mapbox/i.test(m.text()) && errs.push(m.text()));
    page.on('requestfailed', (r) => !/mapbox|fonts\.g/.test(r.url()) && errs.push('fail ' + r.url()));
    await page.goto(`${BASE}/${p}`, { waitUntil: 'networkidle', timeout: 30000 }).catch((e) => errs.push(String(e).slice(0, 80)));
    await page.waitForTimeout(600);
    const r = await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((q) => setTimeout(q, 40)); }
      scrollTo(0, 0);
      const over = document.documentElement.scrollWidth - innerWidth;
      const broken = [...document.images].filter((i) => i.complete && i.currentSrc && i.naturalWidth === 0).map((i) => i.currentSrc);
      const small = [...document.querySelectorAll('a,button')].filter((e) => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width && b.height && s.visibility !== 'hidden' && !e.closest('[hidden],.menu,.mapboxgl-ctrl,p') && !(e.closest('.ftr') && innerWidth >= 768) && (b.height < 44 || b.width < 44); }).map((e) => e.textContent.trim().slice(0, 20) || e.className).slice(0, 5);
      return { over, broken, small };
    });
    const tag = `${p} @${w}`;
    ok(`${tag} no console errors`, !errs.length, errs.slice(0, 2).join(' | '));
    ok(`${tag} no horizontal overflow`, r.over <= 1, r.over + 'px');
    ok(`${tag} no broken images`, !r.broken.length, r.broken.slice(0, 2).join(','));
    ok(`${tag} tap targets >=44px`, !r.small.length, r.small.join(','));
    await page.close();
  }
  await ctx.close();
}
// Flow + order checks (desktop)
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const pg = await ctx.newPage();
await pg.goto(`${BASE}/index.html`, { waitUntil: 'networkidle' });
const order = await pg.evaluate(() => [...document.querySelectorAll('main > section, main > div, body > footer')].map((s) => s.className.split(' ')[0] || s.tagName));
ok('home section order', JSON.stringify(order) === JSON.stringify(['hero', 'story', 'scenes', 'accom', 'teaser', 'tst', 'tsc', 'news', 'ftr']), order.join(','));
await pg.click('.hdr__menu'); await pg.click('.menu a[href="itineraries.html"]'); await pg.waitForURL(/itineraries/);
ok('menu -> itineraries', pg.url().includes('itineraries.html'));
await pg.goto(`${BASE}/quiz.html#start`, { waitUntil: 'networkidle' });
for (let i = 0; i < 5; i++) { await pg.click('.opt[data-k="0"]'); await pg.click('.quiz__next .btn'); await pg.waitForTimeout(650); }
await pg.waitForURL(/result\.html\?mood=slow-horizon/, { timeout: 5000 }).catch(() => {});
ok('quiz -> result', pg.url().includes('mood=slow-horizon'), pg.url());
await pg.click('.cards a[href*="trip="]'); await pg.waitForURL(/itineraries.*trip=/);
await pg.waitForTimeout(1500); const hl = await pg.evaluate(() => !!document.querySelector('.dmap__label.is-active[data-slug="sri-lanka"]') && !document.querySelector('.dmap__open').hidden);
ok('result card -> map, country highlighted', hl);
await pg.goto(`${BASE}/itineraries.html`, { waitUntil: 'networkidle' });
await pg.locator('.dmap__frame').scrollIntoViewIfNeeded(); await pg.waitForTimeout(1500);
for (const s of ['india', 'sri-lanka', 'bhutan', 'nepal', 'indochina', 'japan']) {
  const p = await pg.evaluate((s) => { const l = document.querySelector(`.dmap__label[data-slug="${s}"]`); const f = document.querySelector('.dmap__frame').getBoundingClientRect(); return [f.left + +l.dataset.mx, f.top + +l.dataset.my]; }, s);
  await pg.mouse.move(p[0] - 5, p[1] - 5); await pg.mouse.move(p[0], p[1]); await pg.waitForTimeout(250);
  ok(`map hover ${s} shows Open + lit`, await pg.evaluate((s) => !document.querySelector('.dmap__open').hidden && document.querySelector(`.dmap__label[data-slug="${s}"]`).classList.contains('is-active'), s));
}
await pg.mouse.click(...(await pg.evaluate(() => { const l = document.querySelector('.dmap__label[data-slug="sri-lanka"]'); const f = document.querySelector('.dmap__frame').getBoundingClientRect(); return [f.left + +l.dataset.mx, f.top + +l.dataset.my]; })));
await pg.waitForURL(/country\.html\?destination=sri-lanka/, { timeout: 4000 }).catch(() => {}); ok('map click opens country page', pg.url().includes('destination=sri-lanka'), pg.url());
// touch: first tap highlights, second opens
const tctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const tp = await tctx.newPage();
await tp.goto(`${BASE}/itineraries.html`, { waitUntil: 'networkidle' }); await tp.locator('.dmap__frame').scrollIntoViewIfNeeded(); await tp.waitForTimeout(1500);
const jp = await tp.evaluate(() => { const l = document.querySelector('.dmap__label[data-slug="japan"]'); const f = document.querySelector('.dmap__frame').getBoundingClientRect(); return [f.left + +l.dataset.mx, f.top + +l.dataset.my]; });
await tp.touchscreen.tap(jp[0], jp[1]); await tp.waitForTimeout(400);
ok('touch first tap highlights + Open pill', tp.url().includes('itineraries') && await tp.evaluate(() => !document.querySelector('.dmap__open').hidden && document.querySelector('.chip[data-slug="japan"]').classList.contains('is-active')));
await tp.touchscreen.tap(jp[0], jp[1]); await tp.waitForURL(/destination=japan/, { timeout: 4000 }).catch(() => {});
ok('touch second tap opens', tp.url().includes('destination=japan'), tp.url());
ok('no pin on touch (itinerary)', await (async () => { await tp.goto(`${BASE}/country.html?destination=sri-lanka`, { waitUntil: 'networkidle' }); await tp.waitForTimeout(800); return tp.evaluate(() => !document.querySelector('.pin-spacer')); })());
await tctx.close();
await pg.goto(`${BASE}/country.html?destination=sri-lanka`, { waitUntil: 'networkidle' }); await pg.waitForTimeout(1200);
ok('itinerary: body text >= 18px desktop, route map', await pg.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.dy__body p')).fontSize) >= 18 && !!document.querySelector('.rt__line') && document.querySelectorAll('.rt__stop').length === 5));
await pg.goto(`${BASE}/index.html`, { waitUntil: 'networkidle' });
const tsr = [];
for (const k of [0, 1, 2, 11]) {
  await pg.evaluate((k) => { const s = document.querySelector('.tsc'); scrollTo(0, s.getBoundingClientRect().top + scrollY + ((k + 0.5) / 12) * (s.offsetHeight - innerHeight)); }, k); await pg.waitForTimeout(500);
  tsr.push(await pg.evaluate(() => { const d = document.querySelector('.tsc__dial').getBoundingClientRect(); return [document.querySelector('[data-needle]').style.transform, document.querySelectorAll('.dial-label.is-active').length, Math.round(d.top) >= 0 && Math.round(d.bottom) <= innerHeight, Math.round(d.left) > innerWidth / 2 - 40]; }));
}
ok('trade dial: 12,1,2,11 o\'clock, one label, pinned right', JSON.stringify(tsr.map((t) => t[0])) === JSON.stringify(['rotate(0deg)', 'rotate(30deg)', 'rotate(60deg)', 'rotate(330deg)']) && tsr.every((t) => t[1] === 1 && t[2] && t[3]), JSON.stringify(tsr));
ok('atlas: 6 scenes + 6 segments + live time', await pg.evaluate(() => document.querySelectorAll('.scene').length === 6 && document.querySelectorAll('.segment').length === 6 && /\d\d:\d\d/.test(document.querySelector('[data-tz]').textContent)));
await pg.goto(`${BASE}/country.html?destination=sri-lanka&trip=enchanting-sri-lanka`, { waitUntil: 'networkidle' }); await pg.waitForTimeout(900);
ok('itinerary page: 10 days, full text, rail', await pg.evaluate(() => document.querySelectorAll('.dy').length === 10 && document.querySelectorAll('.dy__body p').length === 12 && document.querySelectorAll('[data-rail]').length === 10 && document.querySelectorAll('h1').length === 1));
await b.close();
const fails = res.filter((r) => r[0] === 'FAIL');
fails.forEach((r) => console.log(r.join(' | ')));
console.log(`\n${res.length - fails.length}/${res.length} passed`);
process.exit(fails.length ? 1 : 0);
