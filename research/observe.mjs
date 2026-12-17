// Phase 1 observation of the primary reference. Numbers only -> observe.json.
import { chromium } from 'playwright-core';
import fs from 'fs';
const BASE = 'https://www.here-away.com';
const VPS = [
  { n: 'desk', o: { viewport: { width: 1440, height: 900 } } },
  { n: 'tab-l', o: { viewport: { width: 1024, height: 768 }, hasTouch: true } },
  { n: 'tab-p', o: { viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true } },
  { n: 'phone', o: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } },
];
const out = {}; let shots = 0;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (page, name, w) => { if (shots >= 8) return; fs.mkdirSync('ref-shots', { recursive: true }); const vp = page.viewportSize(); await page.screenshot({ path: `ref-shots/${name}.jpg`, type: 'jpeg', quality: 45, clip: { x: 0, y: 0, width: Math.min(1000, vp.width), height: vp.height } }); shots++; };

const probe = () => {
  const cs = (el) => { const s = getComputedStyle(el); return { fs: s.fontSize, lh: s.lineHeight, ls: s.letterSpacing, fw: s.fontWeight, tt: s.textTransform }; };
  const type = {};
  for (const sel of ['h1', 'h2', 'h3', 'p', 'a', 'button']) { const el = [...document.querySelectorAll(sel)].find((e) => e.offsetHeight && e.textContent.trim()); if (el) type[sel] = cs(el); }
  const vh = innerHeight;
  const sections = [...document.querySelectorAll('main > *, body > section, header, footer, section')].filter((e) => e.offsetHeight > 80).slice(0, 30).map((e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return { tag: e.tagName, top: Math.round(r.top + scrollY), hVh: +(r.height / vh).toFixed(2), pt: s.paddingTop, pb: s.paddingBottom, pl: s.paddingLeft, maxW: s.maxWidth, h1: (e.querySelector('h1,h2,h3')?.textContent || '').trim().length }; });
  const imgs = [...document.images].filter((i) => i.offsetWidth > 100).slice(0, 15).map((i) => ({ w: i.offsetWidth, h: i.offsetHeight, ar: +(i.offsetWidth / i.offsetHeight).toFixed(2) }));
  const trans = {}; document.querySelectorAll('*').forEach((e) => { const s = getComputedStyle(e); if (s.transitionDuration !== '0s') { const k = s.transitionProperty.slice(0, 30) + '|' + s.transitionDuration.slice(0, 20) + '|' + s.transitionTimingFunction.slice(0, 50); trans[k] = (trans[k] || 0) + 1; } });
  const anims = document.getAnimations().slice(0, 20).map((a) => { const t = a.effect?.getTiming?.() || {}; return { dur: t.duration, ease: t.easing, delay: t.delay, it: t.iterations }; });
  const libs = { gsap: window.gsap?.version || null, scrollTrigger: !!window.ScrollTrigger, lenis: /lenis/.test(document.documentElement.className), swiper: !!document.querySelector('.swiper'), htmlCls: document.documentElement.className.slice(0, 80) };
  return { docH: document.documentElement.scrollHeight, vh, type, sections, imgs, trans, anims, libs };
};
const wheelSample = async (page) => { await page.mouse.move(700, 450); await page.mouse.wheel(0, 300); return page.evaluate(async () => { const s = []; const t0 = performance.now(); while (performance.now() - t0 < 1500) { s.push([Math.round(performance.now() - t0), Math.round(scrollY)]); await new Promise(requestAnimationFrame); } return s.filter((_, i) => i % 6 === 0); }); };
const headerSample = (page) => page.evaluate(async () => { const h = document.querySelector('header'); if (!h) return null; const r = []; for (const y of [0, 60, 200, 600, 1000, 900, 700]) { scrollTo(0, y); await new Promise((q) => setTimeout(q, 800)); const b = h.getBoundingClientRect(); r.push({ y, top: Math.round(b.top), h: Math.round(b.height), tf: getComputedStyle(h).transform, bg: getComputedStyle(h).backgroundColor }); } scrollTo(0, 0); return r; });
const heroSample = (page) => page.evaluate(async () => { const log = []; let last = ''; const t0 = performance.now(); while (performance.now() - t0 < 10000) { const els = [...document.querySelectorAll('img,picture,[class*="slide"],h1,h2')].filter((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && (r.width > innerWidth * 0.8 || /H1|H2/.test(e.tagName)); }).slice(0, 8); const sig = els.map((e) => { const s = getComputedStyle(e); return e.tagName[0] + ':' + s.clipPath + '/' + s.transform + '/' + (+s.opacity).toFixed(2); }).join(' ; '); if (sig !== last) { log.push([Math.round(performance.now() - t0), sig.slice(0, 260)]); last = sig; } await new Promise((q) => setTimeout(q, 40)); } return log.slice(0, 150); });
const b = await chromium.launch({ channel: 'chrome', headless: true });
for (const v of VPS) {
  const ctx = await b.newContext(v.o); const page = await ctx.newPage(); const r = (out[v.n] = {});
  try {
    await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 }); await wait(3000);
    r.home = await page.evaluate(probe);
    r.heads = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,[class*=eyebrow]')].filter((e) => e.offsetHeight).slice(0, 40).map((e) => { const s = getComputedStyle(e); const b = e.getBoundingClientRect(); return [e.tagName, Math.round(b.top + scrollY), s.fontSize, s.lineHeight, s.letterSpacing, e.textContent.trim().length]; }));
    r.story = await page.evaluate(async () => { const p = [...document.querySelectorAll('p,h2,div')].filter((e) => e.children.length > 8 && e.offsetHeight > 150 && [...e.children].every((c) => c.tagName === 'SPAN'))[0]; if (!p) return null; const fs = getComputedStyle(p).fontSize; const top = p.getBoundingClientRect().top + scrollY; const res = []; for (const d of [-1.0, -0.6, -0.3, 0, 0.3]) { scrollTo(0, top + d * innerHeight); await new Promise((q) => setTimeout(q, 700)); const c = [...p.children]; res.push([d, c.length, getComputedStyle(c[0]).opacity, getComputedStyle(c[0]).color, getComputedStyle(c[Math.floor(c.length / 2)]).color, getComputedStyle(c[c.length - 1]).color]); } return { fs, n: p.children.length, res }; });
    if (v.n === 'desk' || v.n === 'phone') { await shot(page, 'home-' + v.n); r.hero = await heroSample(page); }
    r.header = await headerSample(page);
    if (v.n === 'desk') r.wheel = await wheelSample(page);
    const menu = page.getByRole('button', { name: /menu/i }).first();
    if (await menu.count()) { await page.evaluate(() => scrollTo(0, 0)); await wait(500); await menu.click({ timeout: 4000 }).catch(() => {}); r.menu = await page.evaluate(async () => { const c = []; const t0 = performance.now(); while (performance.now() - t0 < 1600) { const a = document.getAnimations(); c.push([Math.round(performance.now() - t0), a.length]); await new Promise((q) => setTimeout(q, 100)); } const ov = [...document.querySelectorAll('nav,div,aside')].filter((e) => e.offsetHeight >= innerHeight * 0.9 && e.querySelectorAll('a').length > 5 && +getComputedStyle(e).opacity > 0.5).pop(); return { c, ovTrans: ov ? getComputedStyle(ov).transition.slice(0, 160) : null, links: ov ? [...ov.querySelectorAll('a')].slice(0, 5).map((a) => [a.textContent.trim().length, getComputedStyle(a).fontSize, getComputedStyle(a).transition.slice(0, 80)]) : [] }; }); if (v.n === 'desk') await shot(page, 'menu-desk'); await page.keyboard.press('Escape'); await wait(800); }
    if (v.n === 'desk' || v.n === 'phone') {
      const a = page.locator('a').filter({ hasText: /^\s*(Hotels?|Villas?|Cabins?|Lodges?|Glamping|Treehouses?|Farm ?stays?|Boutique|Resorts?|Castles?|Apartments?)\s*$/i }).first();
      r.accomFound = await a.count();
      if (r.accomFound) { await a.scrollIntoViewIfNeeded(); await wait(900); r.accomSec = await a.evaluate((el) => { const ul = el.closest('ul,ol,div'); const s = getComputedStyle(el); const sec = el.closest('section') || ul.parentElement; return { n: ul.querySelectorAll('a').length, fs: s.fontSize, lh: s.lineHeight, trans: s.transition.slice(0, 120), secHvh: +(sec.offsetHeight / innerHeight).toFixed(2) }; });
        if (v.n === 'desk') await a.hover(); else await a.tap().catch(() => {});
        const samp = []; const t0 = Date.now(); for (let i = 0; i < 14; i++) { samp.push([Date.now() - t0, await page.evaluate(() => [...document.querySelectorAll('img')].filter((im) => { const r = im.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 60 && +getComputedStyle(im).opacity > 0.02; }).slice(0, 4).map((im) => { const r = im.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), (+getComputedStyle(im).opacity).toFixed(2)]; }))]); await wait(70); }
        r.accomHover = samp; r.accomDim = await a.evaluate((el) => [...el.closest('ul,ol,div').querySelectorAll('a')].slice(0, 4).map((x) => [getComputedStyle(x).opacity, getComputedStyle(x).color]));
        r.url = page.url(); await shot(page, 'accom-' + v.n);
      }
    }
  } catch (e) { r.error = String(e).slice(0, 200); }
  await ctx.close(); await wait(2500);
}
// Quiz, one stay page and about: desktop + phone
for (const v of (process.env.HOME_ONLY ? [] : [VPS[0], VPS[3]])) {
  const ctx = await b.newContext(v.o); const page = await ctx.newPage(); const r = out[v.n];
  try {
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await wait(1500);
    const links = await page.evaluate(() => [...new Set([...document.querySelectorAll('a')].map((a) => a.href))].filter((h) => h.includes(location.host)));
    r.linkShapes = [...new Set(links.map((h) => new URL(h).pathname.split('/').slice(0, 2).join('/')))];
    const quiz = links.find((h) => /quiz/i.test(h));
    if (quiz) {
      await page.goto(quiz, { waitUntil: 'networkidle' }); await wait(1200); r.quizIntro = await page.evaluate(probe); if (v.n === 'phone') await shot(page, 'quiz-phone');
      const start = page.getByRole('button', { name: /start/i }).or(page.getByRole('link', { name: /start/i })).first();
      if (await start.count()) {
        await start.click(); const seq0 = []; for (let i = 0; i < 20; i++) { seq0.push(await page.evaluate(() => { const h = [...document.querySelectorAll('h1,h2,h3')].filter((e) => e.offsetHeight); return h.slice(0, 2).map((e) => e.tagName + ':' + (+getComputedStyle(e).opacity).toFixed(2) + ':' + getComputedStyle(e).transform.slice(0, 40)).join('|'); })); await wait(60); }
        r.quizStartSeq = seq0; r.quizQ1 = await page.evaluate(probe);
        r.quizQ1.opts = await page.evaluate(() => { const o = [...document.querySelectorAll('label,[role=radio],button')].filter((e) => e.offsetHeight && e.offsetWidth > 120 && !/menu|next|start|back/i.test(e.textContent)); return o.slice(0, 6).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), getComputedStyle(e).fontSize, getComputedStyle(e).transition.slice(0, 60)]; }); });
        if (v.n === 'desk') await shot(page, 'quiz-q1-desk');
        r.quizSteps = [];
        for (let q = 0; q < 6; q++) {
          const opts = page.locator('label,[role=radio],button').filter({ hasNotText: /menu|next|start|back|close|accept|cookie/i });
          const cnt = await opts.count(); let clicked = false;
          for (let k = 0; k < cnt && !clicked; k++) { const o = opts.nth(k); const bb = await o.boundingBox().catch(() => null); if (bb && bb.width > 120 && bb.y > 100) { await o.click({ timeout: 2000 }).catch(() => {}); clicked = true; } }
          const next = page.getByRole('button', { name: /next|result|finish|see/i }).first();
          if (!(await next.count())) break;
          const t0 = Date.now(); await next.click({ timeout: 3000 }).catch(() => {});
          const seq = []; for (let i = 0; i < 45; i++) { seq.push([Date.now() - t0, await page.evaluate(() => { const l = [...document.querySelectorAll('p,span,h1,h2,h3,div')].find((e) => e.children.length === 0 && /match/i.test(e.textContent) && e.offsetHeight); const h = [...document.querySelectorAll('h1,h2,h3')].find((e) => e.offsetHeight); return location.pathname + ' | ' + (l ? 'LOADING' : '') + ' | ' + (h ? h.textContent.trim().length + ':' + (+getComputedStyle(h).opacity).toFixed(2) : ''); })]); await wait(100); }
          r.quizSteps.push(seq.filter((s, i, a) => i === 0 || s[1] !== a[i - 1][1]));
          if (!/quiz/i.test(new URL(page.url()).pathname)) break;
        }
        r.quizResultPath = new URL(page.url()).pathname.replace(/[^/]+\/?$/, '<mood>'); r.quizResult = await page.evaluate(probe); if (v.n === 'desk') await shot(page, 'result-desk');
      }
    }
    const stay = links.find((h) => /\/(stays?|hotels?|property)\/[^/]+/i.test(new URL(h).pathname));
    if (stay) { await page.goto(stay, { waitUntil: 'networkidle' }); await wait(1200); r.stay = await page.evaluate(probe); if (v.n === 'desk') await shot(page, 'stay-desk'); }
    const about = links.find((h) => /about|story/i.test(h));
    if (about) { await page.goto(about, { waitUntil: 'networkidle' }); await wait(1000); r.about = await page.evaluate(probe); }
  } catch (e) { r.error2 = String(e).slice(0, 200); }
  await ctx.close(); await wait(2500);
}
await b.close();
fs.writeFileSync('observe.json', JSON.stringify(out, null, 1));
console.log('done, shots', shots);
