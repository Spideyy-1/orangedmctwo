import { PLACES, formatCoord, localTime } from './places.js?v=202611161744';
import { loadLand, drawLocator } from './land.js?v=202611161744';

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = window.matchMedia('(pointer: coarse)').matches;
const isMobile = () => window.innerWidth <= 760;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const byId = (id) => PLACES.find((p) => p.id === id);

if (coarse) root.classList.add('touch');
if (gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/* ---------------- Smooth scroll ---------------- */
let lenis = null;
if (!reduced && !coarse && window.Lenis && gsap) {
  lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

function scrollToEl(target) {
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href').slice(1);
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  e.preventDefault();
  if (a.hasAttribute('data-panel-plan')) return; // handled by the panel
  scrollToEl(target);
  if (id === 'main' || a.classList.contains('skip')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
});

/* ---------------- Place list (hero) ---------------- */
const listEl = $('[data-placelist]');
PLACES.forEach((p) => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button" data-place="${p.id}" aria-pressed="false" aria-controls="place-panel"><span class="pl-dot" aria-hidden="true"></span><span class="pl-name">${p.short || p.name}</span><span class="pl-region">${p.region}</span></button>`;
  listEl.appendChild(li);
});

/* ---------------- Enquiry chips ---------------- */
const chipsEl = $('[data-chips]');
[...PLACES.map((p) => ({ id: p.id, label: p.short || p.name })), { id: 'elsewhere', label: 'Somewhere else' }].forEach((c) => {
  const label = document.createElement('label');
  label.className = 'chip';
  label.innerHTML = `<input type="checkbox" name="places" value="${c.id}"><span>${c.label}</span>`;
  chipsEl.appendChild(label);
});
function selectChip(id) {
  const input = chipsEl.querySelector(`input[value="${id}"]`);
  if (input) input.checked = true;
}

/* ---------------- Panel ---------------- */
const panel = $('#place-panel');
const panelMedia = $('[data-panel-media]', panel);
let land = null;
let globe = null;
let currentId = null;
let returnFocus = null;
let closeTimer = 0;

function fillPanel(p) {
  $('[data-panel-region]', panel).textContent = p.region;
  $('[data-panel-title]', panel).textContent = p.name;
  $('[data-panel-coord]', panel).textContent = formatCoord(p.lat, p.lon);
  $('[data-panel-time]', panel).textContent = localTime(p.tz);
  $('[data-panel-time]', panel).dataset.tz = p.tz;
  $('[data-panel-lead]', panel).textContent = p.lead;
  $('[data-panel-line]', panel).textContent = p.line;
  const loc = $('[data-panel-locator]', panel);
  loc.hidden = !p.img;
  if (p.img) {
    loc.setAttribute('aria-label', `Map locating ${p.name}`);
    const drawLoc = () => land && drawLocator(loc, land, p.lat, p.lon, { span: 70, step: 7 });
    requestAnimationFrame(drawLoc);
    if (!land) loadLand().then((l) => { land = l; drawLoc(); }).catch(() => {});
  }
  panelMedia.innerHTML = '';
  if (p.img) {
    const img = new Image();
    img.src = `assets/img/${p.img}-m.webp`;
    img.srcset = `assets/img/${p.img}-m.webp 1000w, assets/img/${p.img}.webp 2200w`;
    img.sizes = '(max-width: 760px) 100vw, 420px';
    img.alt = p.alt;
    img.decoding = 'async';
    panelMedia.appendChild(img);
  } else {
    const c = document.createElement('canvas');
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', `Map locating ${p.name}`);
    panelMedia.appendChild(c);
    const draw = () => land && drawLocator(c, land, p.lat, p.lon, { span: 30, step: 8 });
    requestAnimationFrame(draw);
    if (!land) loadLand().then((l) => { land = l; draw(); }).catch(() => {});
  }
}

function openPlace(id, trigger) {
  const p = byId(id);
  if (!p) return;
  clearTimeout(closeTimer);
  currentId = id;
  if (trigger) returnFocus = trigger;
  fillPanel(p);
  $$('[data-place]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.place === id)));
  const wasOpen = panel.classList.contains('is-open');
  panel.hidden = false;
  panel.style.transform = '';
  requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('is-open')));
  hero.classList.add('is-focus');
  if (globe) {
    globe.flyTo(id, { instant: reduced });
    if (isMobile()) {
      // centre the chosen place in the strip of globe left visible above the sheet
      requestAnimationFrame(() => {
        const visible = Math.max(160, window.innerHeight - panel.offsetHeight);
        globe.setPanelShift(0, visible / 2 + 8 - globe.getCenterY());
      });
    } else {
      globe.setPanelShift(-(Math.min(420, window.innerWidth - 32) + 32) / 2 - globe.getBaseShift(), 0);
    }
  }
  if (!wasOpen || trigger) setTimeout(() => $('[data-panel-title]', panel).focus({ preventScroll: true }), wasOpen ? 0 : 60);
}

function closePanel({ restoreFocus = true } = {}) {
  if (panel.hidden) return;
  panel.classList.remove('is-open');
  panel.style.transform = '';
  hero.classList.remove('is-focus');
  $$('[data-place]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  if (globe) { globe.clearActive(); globe.setPanelShift(0, 0); }
  closeTimer = setTimeout(() => { panel.hidden = true; }, reduced ? 0 : 900);
  if (restoreFocus && returnFocus && document.contains(returnFocus)) returnFocus.focus({ preventScroll: true });
  currentId = null;
}

function stepPlace(dir) {
  if (!currentId) return;
  const i = PLACES.findIndex((p) => p.id === currentId);
  const next = PLACES[(i + dir + PLACES.length) % PLACES.length];
  openPlace(next.id, null);
}

listEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-place]');
  if (!b) return;
  if (currentId === b.dataset.place) closePanel();
  else openPlace(b.dataset.place, b);
});
$('[data-panel-close]', panel).addEventListener('click', () => closePanel());
$('[data-panel-prev]', panel).addEventListener('click', () => stepPlace(-1));
$('[data-panel-next]', panel).addEventListener('click', () => stepPlace(1));
$('[data-panel-plan]', panel).addEventListener('click', (e) => {
  e.preventDefault();
  if (currentId) selectChip(currentId);
  closePanel({ restoreFocus: false });
  const target = $('#enquire');
  scrollToEl(target);
  setTimeout(() => $('#f-name').focus({ preventScroll: true }), reduced ? 0 : 1200);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !panel.hidden) closePanel();
});

// Swipe down to dismiss the bottom sheet
(() => {
  let startY = 0;
  let dy = 0;
  let tracking = false;
  panel.addEventListener('touchstart', (e) => {
    const body = $('.panel__body', panel);
    if (body.contains(e.target) && body.scrollTop > 0) return;
    startY = e.touches[0].clientY;
    dy = 0;
    tracking = true;
    panel.style.transition = 'none';
  }, { passive: true });
  panel.addEventListener('touchmove', (e) => {
    if (!tracking || !isMobile()) return;
    dy = Math.max(0, e.touches[0].clientY - startY);
    panel.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  panel.addEventListener('touchend', () => {
    if (!tracking) return;
    tracking = false;
    panel.style.transition = '';
    if (dy > 90) closePanel();
    else panel.style.transform = '';
  });
})();

/* ---------------- Globe ---------------- */
function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) {
    return false;
  }
}

const hero = $('#globe');
const stage = $('[data-globe-stage]');
const landReady = window.topojson ? loadLand().then((l) => { land = l; return l; }) : Promise.reject(new Error('topojson missing'));

if (!reduced && webglAvailable()) {
  Promise.all([landReady, import('./globe.js?v=202611161744')])
    .then(([l, mod]) => {
      globe = mod.createGlobe({
        container: stage,
        land: l,
        places: PLACES,
        isMobile,
        onPick: (id) => openPlace(id, listEl.querySelector(`[data-place="${id}"]`))
      });
      root.classList.add('has-globe');
    })
    .catch((err) => {
      console.warn('Globe unavailable, showing the static view.', err && err.message);
      hero.classList.add('no-globe');
    });
} else {
  hero.classList.add('no-globe');
}
landReady.catch(() => {});
const heroSub = $('.hero__sub');
new MutationObserver(() => {
  if (hero.classList.contains('no-globe')) heroSub.textContent = 'Choose a place to begin.';
}).observe(hero, { attributes: true, attributeFilter: ['class'] });
if (hero.classList.contains('no-globe')) heroSub.textContent = 'Choose a place to begin.';

/* ---------------- Live local times ---------------- */
function tickTimes() {
  $$('[data-tz]').forEach((el) => { el.textContent = localTime(el.dataset.tz); });
}
setInterval(tickTimes, 15000);

/* ---------------- Scenes ---------------- */
const SCENES = [
  { id: 'antarctica', name: 'Antarctica', region: 'The Antarctic Peninsula' },
  { id: 'iceland', name: 'Iceland', region: 'North Atlantic' },
  { id: 'vanuatu', name: 'Vanuatu', region: 'South Pacific' },
  { id: 'galapagos', name: 'Galápagos', region: 'Ecuador' },
  { id: 'palawan', name: 'Philippines', region: 'Private islands' },
  { id: 'siem-reap', name: 'Cambodia', region: 'Siem Reap and Angkor' }
];
const scenesEl = $('[data-scenes]');
const segsEl = $('[data-segments]');
SCENES.forEach((s, i) => {
  const p = byId(s.id);
  const art = document.createElement('article');
  art.className = 'scene';
  art.id = `scene-${s.id}`;
  art.setAttribute('aria-labelledby', `scene-${s.id}-name`);
  const pos = s.id === 'vanuatu' ? '50% 55%' : s.id === 'antarctica' ? '24% 60%' : s.id === 'iceland' ? '58% 50%' : '50% 50%';
  art.innerHTML = `
    <div class="scene__media">
      <img src="assets/img/${p.img}-m.webp" srcset="assets/img/${p.img}-m.webp 1000w, assets/img/${p.img}.webp 2200w" sizes="100vw" width="1000" height="667" loading="lazy" decoding="async" alt="${p.alt}" style="object-position:${pos}">
    </div>
    <div class="scene__content">
      <div>
        <p class="scene__region">${s.region}</p>
        <h3 class="scene__name display" id="scene-${s.id}-name">${s.name}</h3>
        <p class="scene__line">${p.line}</p>
      </div>
      <div class="scene__side">
        <p class="scene__data tabular">
          <span>${formatCoord(p.lat, p.lon)}</span>
          <span>Local time <strong data-tz="${p.tz}">${localTime(p.tz)}</strong></span>
        </p>
        <a class="scene__plan" href="#enquire" data-plan="${s.id}">Plan this with us</a>
      </div>
    </div>`;
  scenesEl.appendChild(art);
  const seg = document.createElement('button');
  seg.type = 'button';
  seg.className = 'segment';
  seg.setAttribute('aria-label', s.name);
  seg.innerHTML = '<span></span>';
  seg.addEventListener('click', () => scrollToEl(art));
  segsEl.appendChild(seg);
});
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-plan]');
  if (a) selectChip(a.dataset.plan);
});

/* ---------------- Journey map ---------------- */
const svgNS = 'http://www.w3.org/2000/svg';
const jsvg = $('[data-journey-svg]');
const J = { lon0: 137.3, lat0: 38.4, kx: Math.cos(38 * Math.PI / 180), s: 55 };
const proj = (lat, lon) => [500 + (lon - J.lon0) * J.kx * J.s, 500 - (lat - J.lat0) * J.s];
const unproj = (x, y) => [J.lat0 - (y - 500) / J.s, J.lon0 + (x - 500) / (J.kx * J.s)];
const STOPS = [
  { name: 'Tokyo', lat: 35.68, lon: 139.69, dx: 18, dy: 30, anchor: 'start' },
  { name: 'Kyoto', lat: 35.01, lon: 135.77, dx: 6, dy: 38, anchor: 'middle' },
  { name: 'Hiroshima', lat: 34.39, lon: 132.46, dx: -16, dy: 34, anchor: 'end' },
  { name: 'Hokkaido', lat: 43.06, lon: 141.35, dx: 22, dy: 8, anchor: 'start' }
];

function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(svgNS, tag);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  if (parent) parent.appendChild(n);
  return n;
}

// Value noise for the contour field
function makeNoise(seed = 7) {
  const perm = new Uint8Array(512);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const vals = Array.from({ length: 256 }, () => rnd());
  const fade = (t) => t * t * (3 - 2 * t);
  const v = (x, y) => vals[perm[(x & 255) + perm[y & 255]]];
  return (x, y) => {
    const xi = Math.floor(x); const yi = Math.floor(y);
    const xf = x - xi; const yf = y - yi;
    const a = v(xi, yi); const b = v(xi + 1, yi); const c = v(xi, yi + 1); const d = v(xi + 1, yi + 1);
    const u = fade(xf); const w = fade(yf);
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
}

function drawContours() {
  const g = $('[data-contours]', jsvg);
  const noise = makeNoise(11);
  const N = 84;
  const step = 1000 / N;
  const field = [];
  for (let j = 0; j <= N; j++) {
    field[j] = [];
    for (let i = 0; i <= N; i++) {
      const x = i / N * 3.2; const y = j / N * 3.2;
      field[j][i] = noise(x, y) * 0.62 + noise(x * 2.1 + 5, y * 2.1 + 9) * 0.28 + noise(x * 4.3, y * 4.3) * 0.1;
    }
  }
  const levels = 14;
  for (let L = 1; L < levels; L++) {
    const t = 0.18 + (L / levels) * 0.64;
    let d = '';
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const a = field[j][i]; const b = field[j][i + 1]; const c = field[j + 1][i + 1]; const e = field[j + 1][i];
        const idx = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (e > t ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const x = i * step; const y = j * step;
        const lerp = (v1, v2) => (t - v1) / (v2 - v1);
        const top = [x + step * lerp(a, b), y];
        const right = [x + step, y + step * lerp(b, c)];
        const bottom = [x + step * lerp(e, c), y + step];
        const left = [x, y + step * lerp(a, e)];
        const seg = (p1, p2) => { d += `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`; };
        switch (idx) {
          case 1: case 14: seg(left, bottom); break;
          case 2: case 13: seg(bottom, right); break;
          case 3: case 12: seg(left, right); break;
          case 4: case 11: seg(top, right); break;
          case 5: seg(left, top); seg(bottom, right); break;
          case 6: case 9: seg(top, bottom); break;
          case 7: case 8: seg(left, top); break;
          case 10: seg(left, bottom); seg(top, right); break;
          default: break;
        }
      }
    }
    el('path', { d, class: L % 4 === 0 ? 'major' : '' }, g);
  }
}

function drawLandDots(l) {
  const g = $('[data-landdots]', jsvg);
  const step = 11;
  let html = '';
  for (let y = step / 2; y < 1000; y += step) {
    for (let x = step / 2; x < 1000; x += step) {
      const [lat, lon] = unproj(x, y);
      if (!l.isLand(lat, lon)) continue;
      const far = lon < 129.6 || lat > 45.7 || (lat > 41.7 && lon < 139.7);
      html += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.5"${far ? ' class="far"' : ''}></circle>`;
    }
  }
  g.innerHTML = html;
}

const legs = [];
const stopGroups = [];
function drawRoute() {
  const g = $('[data-route]', jsvg);
  const sg = $('[data-stops]', jsvg);
  const pts = STOPS.map((s) => proj(s.lat, s.lon));
  const bends = [0.18, -0.22, -0.32];
  let ghost = '';
  const legDs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i]; const [x2, y2] = pts[i + 1];
    const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
    const dx = x2 - x1; const dy = y2 - y1;
    const cx = mx - dy * bends[i]; const cy = my + dx * bends[i];
    const d = `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    legDs.push(d);
    ghost += d;
  }
  el('path', { d: ghost, class: 'route__ghost' }, g);
  legDs.forEach((d) => {
    const p = el('path', { d }, g);
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${len} ${len}`;
    p.style.strokeDashoffset = reduced ? '0' : `${len}`;
    legs.push({ p, len });
  });
  STOPS.forEach((s, i) => {
    const [x, y] = pts[i];
    const grp = el('g', { class: reduced ? 'is-on' : '' }, sg);
    el('circle', { cx: x, cy: y, r: 22, class: 'stop-halo' }, grp);
    el('circle', { cx: x, cy: y, r: 7, class: 'stop-dot' }, grp);
    const t = el('text', { x: x + s.dx, y: y + s.dy, 'text-anchor': s.anchor }, grp);
    t.textContent = s.name;
    stopGroups.push(grp);
  });
}

function sizeJourneyText() {
  const r = jsvg.getBoundingClientRect();
  const scale = Math.min(r.width, r.height) / 1000 || 1;
  const px = isMobile() ? 12.5 : 14;
  $$('text', jsvg).forEach((t) => {
    t.setAttribute('font-size', (px / scale).toFixed(1));
    t.setAttribute('stroke-width', (5 / scale).toFixed(1));
  });
}

drawContours();
drawRoute();
sizeJourneyText();
window.addEventListener('resize', sizeJourneyText);
landReady.then(drawLandDots).catch(() => {});

/* ---------------- Private by design (tabs) ---------------- */
const tabs = $$('.segmented__btn');
const thumb = $('.segmented__thumb');
let tabIndex = 0;
function selectTab(i, focus) {
  if (i === tabIndex && !focus) return;
  const prev = tabIndex;
  tabIndex = i;
  tabs.forEach((t, k) => {
    const on = k === i;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $(`#${t.getAttribute('aria-controls')}`).hidden = !on;
  });
  thumb.style.transform = `translateX(${i * 100}%)`;
  const key = tabs[i].id.replace('tab-', '');
  const prevKey = tabs[prev].id.replace('tab-', '');
  $$('[data-panel-img]').forEach((f) => {
    f.classList.remove('is-leaving');
    if (f.dataset.panelImg === prevKey && prev !== i) f.classList.add('is-leaving');
    f.classList.toggle('is-active', f.dataset.panelImg === key);
  });
  if (focus) tabs[i].focus();
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectTab(i));
  t.addEventListener('keydown', (e) => {
    let n = null;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') n = 0;
    if (e.key === 'End') n = tabs.length - 1;
    if (n !== null) { e.preventDefault(); selectTab(n, true); }
  });
});

/* ---------------- Compass ---------------- */
const NAMES = ['Exclusive', 'Personalised', 'Discerning', 'Seamless', 'Trustworthy'];
const ticks = $('[data-ticks]');
for (let k = 0; k < 120; k++) {
  const a = (k / 120) * Math.PI * 2;
  el('line', {
    x1: (Math.sin(a) * 230).toFixed(2), y1: (-Math.cos(a) * 230).toFixed(2),
    x2: (Math.sin(a) * 242).toFixed(2), y2: (-Math.cos(a) * 242).toFixed(2),
    class: 'minor'
  }, ticks);
}
const majors = $('[data-majors]');
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2;
  el('line', {
    x1: (Math.sin(a) * 214).toFixed(2), y1: (-Math.cos(a) * 214).toFixed(2),
    x2: (Math.sin(a) * 250).toFixed(2), y2: (-Math.cos(a) * 250).toFixed(2)
  }, majors);
}
const labelsEl = $('[data-dial-labels]');
NAMES.forEach((n, i) => {
  const a = (i / 5) * Math.PI * 2;
  const r = 46.5;
  const lab = document.createElement('span');
  lab.className = `dial-label${i === 0 ? ' is-active' : ''}`;
  lab.textContent = n;
  lab.style.left = `${50 + r * Math.sin(a)}%`;
  lab.style.top = `${50 - r * Math.cos(a)}%`;
  labelsEl.appendChild(lab);
});
const bearings = $$('.bearing');
const needle = $('[data-needle]');
let bearingIdx = 0;
let needleTurns = 0;
function setBearing(i) {
  if (i === bearingIdx) return;
  // rotate the shortest way, keeping a running angle
  const diff = i - bearingIdx;
  needleTurns += diff * 72;
  bearingIdx = i;
  needle.style.transform = `rotate(${needleTurns}deg)`;
  bearings.forEach((b, k) => b.classList.toggle('is-active', k === i));
  $$('.dial-label', labelsEl).forEach((l, k) => l.classList.toggle('is-active', k === i));
}

/* ---------------- Concierge: a clock that is always running ---------------- */
const alwaysTicks = $('[data-always-ticks]');
const alwaysHand = $('[data-always-hand]');
if (alwaysTicks) {
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    const r1 = k % 6 === 0 ? 92 : 98;
    el('line', {
      x1: (Math.sin(a) * r1).toFixed(2), y1: (-Math.cos(a) * r1).toFixed(2),
      x2: (Math.sin(a) * 106).toFixed(2), y2: (-Math.cos(a) * 106).toFixed(2),
      class: k % 6 === 0 ? 'major' : ''
    }, alwaysTicks);
  }
}
const clocksEl = $('[data-always-clocks]');
['kyoto', 'iceland', 'galapagos', 'palawan'].forEach((id) => {
  const p = byId(id);
  if (!p || !clocksEl) return;
  const li = document.createElement('li');
  li.innerHTML = `<span class="always__place">${p.short || p.name}</span><span class="always__time tabular" data-tz="${p.tz}">${localTime(p.tz)}</span>`;
  clocksEl.appendChild(li);
});
function setHand() {
  if (!alwaysHand) return;
  const d = new Date();
  const deg = ((d.getHours() % 24) + d.getMinutes() / 60) / 24 * 360;
  alwaysHand.setAttribute('transform', `rotate(${deg.toFixed(2)})`);
}
setHand();
setInterval(setHand, 30000);

/* ---------------- Steps ---------------- */
const stepEls = $$('.step');

/* ---------------- Scroll choreography ---------------- */
if (gsap && ScrollTrigger && !reduced) {
  // Globe recedes as the visitor leaves the hero
  gsap.to(stage, {
    scale: 0.82, autoAlpha: 0, yPercent: -8, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
  });
  gsap.to(['.hero__copy', '.hero__places', '.hero__top', '.hero__scroll'], {
    autoAlpha: 0, y: -40, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: '55% top', scrub: true }
  });
  ScrollTrigger.create({
    trigger: hero, start: 'bottom 40%',
    onEnter: () => closePanel({ restoreFocus: false })
  });

  // Journey: stops light up, route legs draw between them
  const stopItems = $$('.stop');
  stopItems.forEach((s, i) => {
    ScrollTrigger.create({
      trigger: s, start: 'top 68%',
      onEnter: () => { s.classList.add('is-on'); stopGroups[i] && stopGroups[i].classList.add('is-on'); },
      onLeaveBack: () => { if (i > 0) { s.classList.remove('is-on'); stopGroups[i] && stopGroups[i].classList.remove('is-on'); } }
    });
  });
  // first stop is lit when the section arrives
  ScrollTrigger.create({
    trigger: '.journey', start: 'top 40%',
    onEnter: () => { stopItems[0].classList.add('is-on'); stopGroups[0] && stopGroups[0].classList.add('is-on'); },
    onLeaveBack: () => { stopItems[0].classList.remove('is-on'); stopGroups[0] && stopGroups[0].classList.remove('is-on'); }
  });
  legs.forEach((leg, i) => {
    gsap.to(leg.p, {
      strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: stopItems[i], endTrigger: stopItems[i + 1], start: 'top 68%', end: 'top 68%', scrub: 0.6 }
    });
  });

  // Scenes: parallax depth and story segments
  $$('.scene').forEach((scene, i) => {
    const media = $('.scene__media', scene);
    gsap.fromTo(media, { yPercent: -7 }, {
      yPercent: 7, ease: 'none',
      scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom top', scrub: true }
    });
    gsap.fromTo($('.scene__content', scene), { y: 60 }, {
      y: -30, ease: 'none',
      scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom top', scrub: true }
    });
    const fill = segsEl.children[i].firstElementChild;
    gsap.fromTo(fill, { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: scene, start: 'top 60%', end: 'bottom 60%', scrub: true }
    });
  });

  // Phones, tablets and short screens: scene captions fade before they slide under the
  // sticky place bar, and the bar steps aside once the last scene is leaving
  const mm = gsap.matchMedia();
  mm.add('(max-width: 1100px), (max-height: 520px)', () => {
    const tweens = $$('.scene').map((scene) => gsap.to($('.scene__content', scene), {
      autoAlpha: 0, ease: 'none',
      scrollTrigger: { trigger: scene, start: 'bottom 78%', end: 'bottom 40%', scrub: true }
    }));
    const bar = $('.scenes__bar');
    const st = ScrollTrigger.create({
      trigger: '.scenes__track', start: 'bottom 42%',
      onToggle: (self) => bar.classList.toggle('is-past', self.isActive)
    });
    return () => { tweens.forEach((t) => t.scrollTrigger && t.scrollTrigger.kill()); st.kill(); bar.classList.remove('is-past'); };
  });

  // Compass: scroll turns the needle (desktop only)
  mm.add('(min-width: 761px) and (min-height: 521px)', () => {
    const st = ScrollTrigger.create({
      trigger: '.compass', start: 'top top', end: 'bottom bottom',
      onUpdate: (self) => {
        setBearing(Math.min(4, Math.floor(self.progress * 5)));
        ticks.style.transform = `rotate(${(self.progress * 36 - 18).toFixed(2)}deg)`;
      }
    });
    return () => st.kill();
  });

  // Steps: the line draws once, nodes light in order
  const line = $('.steps__line span');
  gsap.set(line, { scaleX: isMobile() ? 1 : 0, scaleY: isMobile() ? 0 : 1 });
  ScrollTrigger.create({
    trigger: '.steps', start: 'top 72%', once: true,
    onEnter: () => {
      const vertical = isMobile();
      gsap.to(line, { scaleX: 1, scaleY: 1, duration: vertical ? 1.6 : 1.8, ease: 'expo.inOut' });
      stepEls.forEach((s, i) => setTimeout(() => s.classList.add('is-on'), 300 + i * 520));
    }
  });
} else {
  // Reduced motion or no GSAP: everything in its final state
  $$('.stop').forEach((s) => s.classList.add('is-on'));
  stopGroups.forEach((g) => g.classList.add('is-on'));
  legs.forEach((l) => { l.p.style.strokeDashoffset = '0'; });
  stepEls.forEach((s) => s.classList.add('is-on'));
  $$('.segment span').forEach((s) => { s.style.transform = 'scaleX(1)'; });
  bearings.forEach((b) => b.classList.add('is-active'));
}

/* ---------------- Navigation state ---------------- */
const navMap = { globe: 'globe', intro: 'globe', journey: 'journey', places: 'places', belief: null, private: 'journey', concierge: null, attributes: null, begin: null, heritage: null, enquire: 'enquire' };
const navLinks = $$('[data-nav]');
const sectionIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const key = navMap[en.target.id];
    navLinks.forEach((a) => {
      if (key && a.dataset.nav === key) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });
Object.keys(navMap).forEach((id) => { const s = document.getElementById(id); if (s) sectionIO.observe(s); });

/* ---------------- Enquiry form ---------------- */
const form = $('[data-form]');
const thanks = $('[data-thanks]');
const errEl = $('[data-form-error]');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#f-name');
  const contact = $('#f-email');
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.value.trim());
  const missing = [name, contact].filter((f) => (f === contact ? !emailOk : !f.value.trim()));
  [name, contact].forEach((f) => f.setAttribute('aria-invalid', String(missing.includes(f))));
  if (missing.length) {
    errEl.hidden = false;
    errEl.textContent = missing.length === 2
      ? 'Please add your name and an email address so we can reply.'
      : missing[0] === name ? 'Please add your name.' : 'Please add an email address so we can reply.';
    missing[0].focus();
    return;
  }
  errEl.hidden = true;
  form.hidden = true;
  thanks.hidden = false;
  thanks.focus();
  if (ScrollTrigger) ScrollTrigger.refresh();
});

window.addEventListener('load', () => { if (ScrollTrigger) ScrollTrigger.refresh(); });
