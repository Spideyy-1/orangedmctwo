/* Orange DMC — shared app: chrome (header/menu/footer), smooth scroll, reveals, home sections. */
const CONFIG = {
  heroInterval: 5000
};
const DESTS = [
  { slug: 'india', name: 'India', tag: 'Sensory Splendour', place: 'Agra', img: 'india', lng: 78.04, lat: 27.17 },
  { slug: 'sri-lanka', name: 'Sri Lanka', tag: 'Tropical Tranquility', place: 'Sigiriya', img: 'srilanka', lng: 80.76, lat: 7.96 },
  { slug: 'bhutan', name: 'Bhutan', tag: 'Himalayan Hideaway', place: 'Paro', img: 'bhutan', lng: 89.36, lat: 27.49 },
  { slug: 'nepal', name: 'Nepal', tag: 'Mystic Mountains', place: 'Himalaya', img: 'nepal', lng: 85.32, lat: 27.72 },
  { slug: 'indochina', name: 'Indochina', tag: 'Cultural Kaleidoscope', place: 'Ha Long Bay', img: 'indochina', lng: 105.85, lat: 16.0 },
  { slug: 'japan', name: 'Japan', tag: 'Ethereal Beauty', place: 'Kyoto', img: 'japan', lng: 135.77, lat: 35.01 }
];
const SAMPLE = { dest: 'sri-lanka', url: 'country.html?destination=sri-lanka' };
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const mq = {
  reduced: matchMedia('(prefers-reduced-motion: reduce)'),
  fine: matchMedia('(hover: hover) and (pointer: fine)'),
  phone: matchMedia('(max-width: 767px)')
};
const destUrl = (slug) => slug === SAMPLE.dest ? SAMPLE.url : `itineraries.html?destination=${slug}`;
const srcset = (n) => `assets/img/site/${n}-640.jpg 640w, assets/img/site/${n}-1280.jpg 1280w, assets/img/site/${n}-1920.jpg 1920w`;
const img = (n, alt, { sizes = '100vw', w = 1280, h = 853, eager = false, cls = '' } = {}) =>
  `<img src="assets/img/site/${n}-1280.jpg" srcset="${srcset(n)}" sizes="${sizes}" width="${w}" height="${h}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" class="${cls}">`;
async function getJSON(p) { if (window.ODMC_DATA && window.ODMC_DATA[p]) return window.ODMC_DATA[p]; const r = await fetch(p); if (!r.ok) throw new Error(p); return r.json(); }
const getWorld = () => (window.ODMC_WORLD ? Promise.resolve(window.ODMC_WORLD) : getJSON('assets/data/countries-110m.json'));
const OD = 'https://orangedmc.com';

/* ---------- Chrome: header + menu ---------- */
function chrome() {
  const hdr = document.createElement('header');
  hdr.className = 'hdr';
  hdr.innerHTML = `<a class="hdr__logo" href="index.html" aria-label="Orange DMC home">
      <img class="l-white" src="assets/img/orange-dmc/orange-dmc-destination-management-logo-white.svg" width="70" height="70" alt="">
      <img class="l-orange" src="assets/img/orange-dmc/orange-dmc-destination-management-logo-orange.svg" width="70" height="70" alt=""></a>
    <button class="hdr__menu" aria-expanded="false" aria-controls="menu"><span class="hdr__label">Menu</span><span class="hdr__bars" aria-hidden="true"></span></button>`;
  document.body.prepend(hdr);
  const li = (items, i0 = 0) => items.map(([t, u], i) => `<li class="menu__line" style="--i:${i + i0}"><a href="${u}">${t}</a></li>`).join('');
  const menu = document.createElement('div');
  menu.id = 'menu'; menu.className = 'menu'; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-label', 'Menu');
  menu.innerHTML = `<div></div><nav class="menu__grid">
    <div class="menu__col"><h2 class="label">Destinations</h2><ul>${li(DESTS.map((d) => [d.name, `${OD}/destinations/${d.slug}/`]))}</ul></div>
    <div class="menu__col"><h2 class="label">Navigate</h2><ul>${li([['Home', 'index.html'], ['Itineraries', 'itineraries.html'], ['Travel Partners/Advisors', 'https://partners.orangedmc.com'], ['Services', `${OD}/services/`], ['About', 'about.html'], ['Contact', `${OD}/contact/`], ['Travel Mood Quiz', 'quiz.html']], 6)}</ul></div>
    <div class="menu__col menu__col--small"><h2 class="label">Contact</h2><ul>${li([['info@orangedmc.com', 'mailto:info@orangedmc.com'], ['+91 124 4225786', 'tel:+911244225786'], ['Instagram', 'https://www.instagram.com/orangedmc.india/'], ['Facebook', 'https://www.facebook.com/orangedmc'], ['LinkedIn', 'https://www.linkedin.com/company/orangedmc/']], 13)}</ul></div>
    </nav><div class="menu__foot"><span>Authentic Travel · Exceptional Service · Trusted Experts</span><span>© Orange DMC 2026</span></div>`;
  hdr.after(menu);
  const btn = $('.hdr__menu', hdr);
  let lastFocus = null;
  const setOpen = (open) => {
    menu.classList.toggle('is-open', open); hdr.classList.toggle('is-menu', open);
    document.documentElement.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open); $('.hdr__label', btn).textContent = open ? 'Close' : 'Menu';
    if (window.lenis) open ? window.lenis.stop() : window.lenis.start();
    if (open) { lastFocus = document.activeElement; hdr.classList.remove('is-hidden'); setTimeout(() => $('a', menu).focus(), 200); }
    else if (lastFocus) lastFocus.focus();
  };
  btn.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => {
    if (!menu.classList.contains('is-open')) return;
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Tab') {
      const f = [btn, ...$$('a', menu)]; const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  footer();
  return hdr;
}

/* ---------- Footer: copy of orangedmc.com footer (same structure, text, links, art); brand fonts ---------- */
function footer() {
  const ul = (a) => `<ul>${a.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul>`;
  const q = [['Home', `${OD}/`], ['Destinations', `${OD}/destinations/`], ['Itineraries', 'itineraries.html'], ['Services', `${OD}/services/`], ['Orang-ED Experiences', `${OD}/orang-ed-experiences/`], ['Blog', `${OD}/blog/`], ['About', 'about.html'], ['Contact', `${OD}/contact/`], ['CSR', `${OD}/csr/`]];
  const legal = [['Payments', `${OD}/payments/`], ['Privacy Policy', `${OD}/privacy-policy/`], ['Terms &amp; Conditions', `${OD}/terms-conditions/`], ['Refunds &amp; Cancellations', `${OD}/refunds-cancellations/`]];
  const f = document.createElement('footer');
  f.className = 'ftr';
  f.innerHTML = `<div class="ftr__fade" aria-hidden="true"></div>
  <div class="ftr__row ftr__logo"><img src="assets/img/orange-dmc/orange-dmc-destination-management-logo-orange.svg" width="130" height="130" alt="Orange DMC logo" loading="lazy"></div>
  <div class="ftr__row ftr__cols">
    <div class="ftr__about"><h3>Orange DMC</h3><div class="ftr__text"><p>Orange DMC is your premier destination management company specializing in tailor-made journeys and authentic travel experiences across Asia and beyond. We connect travelers with curated adventures, sustainable travel solutions, and local insights for unforgettable memories.</p><p>© Orange DMC 2026 | All Rights Reserved</p></div></div>
    <div class="ftr__col"><h3>Quick Links</h3><nav aria-label="Quick Links">${ul(q)}</nav></div>
    <div class="ftr__col"><h3>Legal &amp; Compliance</h3><nav aria-label="Legal &amp; Compliance">${ul(legal)}</nav></div>
    <div class="ftr__col"><h3>Other Links</h3><p class="ftr__inline"><span><a href="https://www.instagram.com/orangedmc.india/"><span>IN</span></a></span><span> | <a href="https://www.linkedin.com/company/orange-the-destination-management-company/?originalSubdomain=in"><span>LI</span></a></span><span> | <a href="https://www.facebook.com/orangedmc/"><span>FB</span></a></span><span> | <a href="https://www.youtube.com/@Orangedmcindia"><span>YT</span></a></span></p></div>
  </div>`;
  document.body.append(f);
}

/* ---------- Motion core: Lenis (pointer only), header, reveals ---------- */
function motionCore(hdr) {
  const hasGsap = !!window.gsap;
  if (hasGsap) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }
  if (window.Lenis && mq.fine.matches && !mq.reduced.matches) {
    window.lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothTouch: false });
    if (hasGsap) { window.lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => window.lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { window.lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  // Header: hide on scroll down past 120px, show on scroll up; solid when past the hero
  let last = scrollY;
  const solidAt = () => ($('.hero, .teaser-top') ? innerHeight * 0.85 : 10);
  const onScroll = () => {
    const y = scrollY;
    if (!hdr.classList.contains('is-menu')) {
      hdr.classList.toggle('is-hidden', y > 120 && y > last + 2);
      if (y < last - 2) hdr.classList.remove('is-hidden');
    }
    hdr.classList.toggle('is-solid', y > solidAt());
    last = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // Reveals (one shared helper)
  const els = $$('.rv');
  if (mq.reduced.matches || !('IntersectionObserver' in window)) els.forEach((e) => e.classList.add('is-in'));
  else {
    const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    els.forEach((e) => io.observe(e));
  }
  // Image fade-in (no layout shift: sizes set in markup)
  $$('img.fade-img').forEach((i) => { if (i.complete) i.classList.add('is-loaded'); else i.addEventListener('load', () => i.classList.add('is-loaded'), { once: true }); });
  // Debounced refresh on resize/orientation
  if (hasGsap) { let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 250); }); }
}

/* ---------- Newsletter (front end only) ---------- */
function newsletters() {
  $$('form[data-news]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const m = $('.news__msg', f.parentElement); const v = f.email.value.trim();
    m.textContent = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? 'Thank you. You are on the list.' : 'Please enter a valid email address.';
    if (m.textContent.startsWith('Thank')) f.reset();
  }));
}
const newsletterHTML = () => `<section class="news section" aria-labelledby="news-t"><div class="wrap news__inner">
  <div><h2 id="news-t" class="h2">Stay Inspired, Stay Connected</h2><p style="margin-top:14px;max-width:46ch">Join our community to receive destination highlights, travel insights, and curated experiences.</p></div>
  <div><form data-news novalidate><label class="visually-hidden" for="nl-email">Email address</label><input id="nl-email" name="email" type="email" placeholder="Email address" autocomplete="email" required><button type="submit">Subscribe</button></form><p class="news__msg" role="status"></p></div>
</div></section>`;

/* ---------- Story: scroll-darkening words ---------- */
function storyText() {
  const p = $('.story__text'); if (!p) return;
  const text = p.textContent.trim();
  p.setAttribute('aria-label', text);
  p.innerHTML = text.split(/\s+/).map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
  if (mq.reduced.matches || !window.gsap) { p.classList.add('is-static'); return; }
  gsap.matchMedia().add({ phone: '(max-width: 767px)', other: '(min-width: 768px)' }, (ctx) => {
    const ph = ctx.conditions.phone;
    gsap.to($$('.w', p), { opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: p, start: ph ? 'top 85%' : 'top 80%', end: ph ? 'bottom 55%' : 'bottom 40%', scrub: true } });
  });
}

/* ---------- Home hero: clip-path sweep + name swap, 5s, swipe ---------- */
function heroSlider() {
  const hero = $('.hero[data-slider]'); if (!hero) return;
  const slides = $$('.hero__slide', hero), caps = $$('.hero__cap', hero), dots = $$('.hero__dot', hero);
  let i = 0, timer = null, busy = false;
  hero.style.setProperty('--interval', CONFIG.heroInterval + 'ms');
  const anim = !mq.reduced.matches && window.gsap;
  const go = (n) => {
    if (busy || n === i) return; busy = true;
    const from = i; i = (n + slides.length) % slides.length;
    dots.forEach((d, k) => { d.classList.toggle('is-active', k === i); d.setAttribute('aria-current', k === i); });
    const inS = slides[i], outS = slides[from];
    inS.style.zIndex = 2; outS.style.zIndex = 1;
    if (!anim) { inS.classList.add('is-active'); outS.classList.remove('is-active'); caps[from].classList.remove('is-active'); caps[i].classList.add('is-active'); busy = false; return; }
    const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: () => { outS.classList.remove('is-active'); gsap.set(outS, { clearProps: 'clipPath' }); busy = false; } });
    tl.fromTo(inS, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.9, ease: 'power3.inOut', onStart: () => inS.classList.add('is-active') })
      .fromTo($('img', inS), { scale: 1.12 }, { scale: 1, duration: 1.6 }, 0)
      .add(() => { caps[from].classList.add('is-out'); caps[from].classList.remove('is-active'); caps[i].classList.add('is-active'); caps.forEach((c, k) => c.setAttribute('aria-hidden', k !== i)); gsap.set($$('.hero__line > *', caps[i]), { yPercent: 110, opacity: 0 }); }, 0)
      .to($$('.hero__line > *', caps[from]), { yPercent: -110, opacity: 0, duration: 0.65, stagger: 0.06, onComplete: () => { caps[from].classList.remove('is-out'); gsap.set($$('.hero__line > *', caps[from]), { clearProps: 'all' }); } }, 0)
      .fromTo($$('.hero__line > *', caps[i]), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.65, stagger: 0.06 }, 0.35);
  };
  const play = () => { stop(); if (!mq.reduced.matches) { hero.classList.remove('is-paused'); timer = setInterval(() => go(i + 1), CONFIG.heroInterval); } };
  const stop = () => { clearInterval(timer); hero.classList.add('is-paused'); };
  dots.forEach((d, k) => d.addEventListener('click', () => { go(k); play(); }));
  let x0 = null;
  hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); stop(); } x0 = null; }, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : play());
  new IntersectionObserver(([e]) => e.isIntersecting ? play() : stop()).observe(hero);
}

/* ---------- Globe (Mapbox GL, lazy) ---------- */
function globe() {
  const el = $('#globe'); if (!el) return;
  const btns = $$('.globe__list button');
  const fallback = () => { el.innerHTML = img('angkor', 'Map of our destinations across Asia', { cls: 'fallback', sizes: '60vw' }); };
  const supportsGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
  if (!supportsGL || !CONFIG.mapboxToken) { fallback(); return; }
  const load = () => new Promise((res, rej) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.css'; document.head.append(css);
    const s = document.createElement('script'); s.src = 'https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.js'; s.onload = res; s.onerror = rej; document.head.append(s);
  });
  const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); load().then(init).catch(fallback); }, { rootMargin: '400px' });
  io.observe(el);
  function init() {
    const touch = !mq.fine.matches;
    mapboxgl.accessToken = CONFIG.mapboxToken;
    const map = new mapboxgl.Map({ container: el, style: 'mapbox://styles/mapbox/light-v11', projection: 'globe', center: [95, 20], zoom: touch ? 1.6 : 2,
      attributionControl: true, cooperativeGestures: false, pixelRatio: touch ? Math.min(devicePixelRatio, 1.5) : devicePixelRatio });
    if (touch) { map.dragPan.disable(); map.scrollZoom.disable(); map.touchZoomRotate.disable(); map.dragRotate.disable(); }
    else map.scrollZoom.disable();
    map.on('style.load', () => {
      map.setFog({ color: '#F5F1E5', 'high-color': '#A6D6D8', 'horizon-blend': 0.06, 'space-color': '#1B1C1B', 'star-intensity': 0.1 });
      ['water'].forEach((l) => map.getLayer(l) && map.setPaintProperty(l, 'fill-color', '#A6D6D8'));
      map.getLayer('land') && map.setPaintProperty('land', 'background-color', '#F5F1E5');
    });
    const markers = DESTS.map((d) => {
      const m = document.createElement('button'); m.className = 'globe__marker'; m.setAttribute('aria-label', d.name);
      const pop = new mapboxgl.Popup({ offset: 14, closeButton: true }).setHTML(`<h3>${d.name}</h3><a class="link" href="${destUrl(d.slug)}"><span>View itineraries</span></a>`);
      const mk = new mapboxgl.Marker({ element: m }).setLngLat([d.lng, d.lat]).setPopup(pop).addTo(map);
      m.addEventListener('click', () => select(d.slug, false));
      return { d, m, mk };
    });
    let spinning = !mq.reduced.matches, visible = true, userBusy = false;
    const spin = () => { if (!spinning || !visible || userBusy) return; const c = map.getCenter(); c.lng += touch ? 2 : 4; map.easeTo({ center: c, duration: 1000, easing: (n) => n }); };
    map.on('moveend', spin); map.on('load', spin);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) spin(); }).observe(el);
    map.on('mousedown', () => { userBusy = true; });
    function select(slug, fly = true) {
      spinning = false;
      btns.forEach((b) => b.classList.toggle('is-active', b.dataset.slug === slug));
      markers.forEach((o) => o.m.classList.toggle('is-active', o.d.slug === slug));
      const o = markers.find((x) => x.d.slug === slug);
      if (fly) map.flyTo({ center: [o.d.lng, o.d.lat], zoom: 3.4, speed: 0.8, essential: true });
      markers.forEach((x) => x !== o && x.mk.getPopup().isOpen() && x.mk.togglePopup());
      if (!o.mk.getPopup().isOpen()) o.mk.togglePopup();
    }
    btns.forEach((b) => {
      b.addEventListener('click', () => select(b.dataset.slug));
      if (mq.fine.matches) b.addEventListener('mouseenter', () => markers.forEach((o) => o.m.classList.toggle('is-active', o.d.slug === b.dataset.slug)));
    });
  }
}

/* ---------- Accommodation list ---------- */
const ACCOM_IMG = { // two per type; stock/stand-ins flagged in markup (see credits.md / images-needed.md)
  'palace-hotels': ['suite', 'udaipur'], 'heritage-hotels-havelis-manors': ['jaisalmer', 'market'],
  'luxury-boutique-hotels': ['pool', 'kyoto'], 'resorts': ['srilanka2', 'tea'], 'safari-lodges-tented-camps': ['safari', 'annapurna'],
  'villas-private-homes': ['dzong', 'sapa'], 'houseboats-river-cruises': ['houseboat', 'indochina'], 'luxury-trains': ['nepal', 'india'],
  'private-islands-complete-buy-outs': ['island', 'srilanka']
};
async function accommodation() {
  const list = $('.accom__list'); if (!list) return;
  const { types } = await getJSON('data/accommodation.json');
  const L = $('.accom__img--l'), R = $('.accom__img--r');
  list.innerHTML = types.map((t, k) => {
    const [a, b] = ACCOM_IMG[t.slug] || ['india', 'nepal'];
    return `<li class="accom__item" data-k="${k}"><button class="accom__btn" aria-expanded="false">${t.name}</button>
      <div class="accom__inline" aria-hidden="true"><div class="media">${img(a, '', { sizes: '45vw', w: 640, h: 800 })}</div><div class="media">${img(b, '', { sizes: '45vw', w: 640, h: 800 })}</div></div></li>`;
  }).join('');
  // Pre-render one figure per type on each side so hover only toggles classes (smooth cross-fade, no reflow)
  const fig = (n) => `<figure>${img(n, '', { sizes: '18vw', w: 640, h: 800 })}</figure>`;
  L.innerHTML = types.map((t) => fig((ACCOM_IMG[t.slug] || ['india'])[0])).join('');
  R.innerHTML = types.map((t) => fig((ACCOM_IMG[t.slug] || [, 'nepal'])[1])).join('');
  const items = $$('.accom__item', list), lf = $$('figure', L), rf = $$('figure', R);
  let cur = -1, leaveT = null;
  const show = (k) => {
    clearTimeout(leaveT);
    if (k === cur) return; cur = k;
    items.forEach((x, i) => { x.classList.toggle('is-active', i === k); $('button', x).setAttribute('aria-expanded', i === k); });
    list.classList.toggle('has-active', k >= 0);
    lf.forEach((f, i) => f.classList.toggle('is-on', i === k)); rf.forEach((f, i) => f.classList.toggle('is-on', i === k));
  };
  const desk = matchMedia('(min-width: 1100px) and (hover: hover) and (pointer: fine)');
  items.forEach((li, k) => {
    const b = $('button', li);
    li.addEventListener('mouseenter', () => desk.matches && show(k));
    b.addEventListener('focus', () => desk.matches && show(k));
    b.addEventListener('click', () => { if (!desk.matches) show(cur === k ? -1 : k); });
  });
  list.addEventListener('mouseleave', () => { if (desk.matches) leaveT = setTimeout(() => show(-1), 120); });
}

/* ---------- Testimonials carousel ---------- */
async function testimonials() {
  const track = $('.tst__track'); if (!track) return;
  const data = await getJSON('data/testimonials.json');
  track.innerHTML = data.map((t) => `<article class="tcard" tabindex="0"><span class="tcard__rule"></span>
    <p class="tcard__text">${t.text}</p><button class="tcard__more" hidden>Read more</button>
    <div class="tcard__foot"><p class="tcard__name">${t.name}</p><p class="tcard__date label">${t.date}</p></div></article>`).join('');
  $$('.tcard', track).forEach((c) => { const p = $('.tcard__text', c), b = $('.tcard__more', c);
    if (p.scrollHeight > p.clientHeight + 4) { b.hidden = false; b.addEventListener('click', () => { const o = c.classList.toggle('is-open'); b.textContent = o ? 'Read less' : 'Read more'; }); } });
  const step = () => { const c = $('.tcard', track); return c ? c.offsetWidth + 20 : 300; };
  const move = (dir) => {
    const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    const to = dir > 0 && end ? 0 : Math.max(0, Math.round((track.scrollLeft + dir * step()) / step()) * step());
    if (mq.reduced.matches || !window.gsap) { track.scrollLeft = to; return; }
    track.style.scrollSnapType = 'none';
    const o = { x: track.scrollLeft };
    gsap.to(o, { x: to, duration: 0.8, ease: 'power2.inOut', overwrite: true, onUpdate: () => { track.scrollLeft = o.x; }, onComplete: () => { track.style.scrollSnapType = ''; } });
  };
  if (mq.fine.matches) { // mouse drag
    let x0 = null, s0 = 0;
    track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.target.closest('button')) return; x0 = e.clientX; s0 = track.scrollLeft; track.classList.add('is-drag'); });
    addEventListener('pointermove', (e) => { if (x0 !== null) track.scrollLeft = s0 - (e.clientX - x0); });
    addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; track.classList.remove('is-drag'); move(0); });
  }
  $('.tst__prev')?.addEventListener('click', () => move(-1)); $('.tst__next')?.addEventListener('click', () => move(1));
  if (mq.reduced.matches || mq.phone.matches) return; // phone: native swipe only
  let paused = false, touched = false;
  ['mouseenter', 'focusin', 'pointerdown'].forEach((e) => track.addEventListener(e, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((e) => track.addEventListener(e, () => { paused = touched; }));
  track.addEventListener('touchstart', () => { touched = paused = true; }, { passive: true });
  let vis = false; new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(track);
  setInterval(() => { if (!paused && vis && !document.hidden) move(1); }, 3000);
}

/* ---------- Trade shows: 12-hour compass dial (port of option-3-atlas "What we stand for") ----------
   Show i sits at hour i (12, 1, 2 ... 11). Needle keeps a running angle like the source setBearing(). */
const SVGNS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(SVGNS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); parent.appendChild(e); return e; };
async function trade() {
  const list = $('[data-ts-list]'); if (!list) return;
  const { shows } = await getJSON('data/trade.json');
  const N = shows.length, pad = (n) => String(n).padStart(2, '0');
  // Rows = atlas "bearings" list: hairline rule, light serif name, detail line revealed when active
  list.innerHTML = shows.map((s, i) => `<li class="tsc-row${i === 0 ? ' is-active' : ''}" data-i="${i}"><div class="tsc-row__inner" tabindex="0">
    <h3 class="tsc-row__city">${s.city}</h3>
    <div class="tsc-row__body"><p><span class="tsc-row__dates">${s.dates}</span> · ${s.country}<br>${s.show}</p></div></div></li>`).join('');
  // Dial furniture (source: 120 minor ticks + majors; majors here = 12 hours)
  const ticks = $('[data-ticks]'), majors = $('[data-majors]');
  for (let k = 0; k < 120; k++) { const a = (k / 120) * Math.PI * 2; svgEl('line', { x1: (Math.sin(a) * 230).toFixed(2), y1: (-Math.cos(a) * 230).toFixed(2), x2: (Math.sin(a) * 242).toFixed(2), y2: (-Math.cos(a) * 242).toFixed(2), class: k % 10 ? 'minor' : '' }, ticks); }
  const majorEls = shows.map((_, k) => { const a = (k / N) * Math.PI * 2; return svgEl('line', { x1: (Math.sin(a) * 214).toFixed(2), y1: (-Math.cos(a) * 214).toFixed(2), x2: (Math.sin(a) * 250).toFixed(2), y2: (-Math.cos(a) * 250).toFixed(2) }, majors); });
  // Upright labels, anchored outward from their hour so text never crosses the ring
  const labelsEl = $('[data-dial-labels]'), count = $('[data-count]');
  const labels = shows.map((s, i) => { const l = document.createElement('span'); l.className = 'dial-label'; l.innerHTML = `${s.city}<small>${s.dates}</small>`; labelsEl.appendChild(l); return l; });
  const compact = matchMedia('(max-width: 767px)');
  const place = () => labels.forEach((l, i) => {
    const a = (i / N) * Math.PI * 2, sx = Math.sin(a), cy = -Math.cos(a);
    if (compact.matches) { // phone: every label sits centred above the dial so it never runs off screen
      l.style.left = '50%'; l.style.top = '2%'; l.style.textAlign = 'center'; l.style.transform = 'translate(-50%,-100%)'; return;
    }
    const r = 46; // % of dial box (ring at 39.3%, ticks to 41.7%): clear gap between label and ring
    l.style.left = `${50 + r * sx}%`; l.style.top = `${50 + r * cy}%`;
    l.style.textAlign = Math.abs(sx) < 0.2 ? 'center' : sx > 0 ? 'left' : 'right';
    l.style.transform = `translate(${(-50 + 50 * sx).toFixed(1)}%, ${(-50 + 50 * cy).toFixed(1)}%) translate(${(sx * 10).toFixed(1)}px, ${(cy * 10).toFixed(1)}px)`;
  });
  place(); compact.addEventListener('change', place);
  const needle = $('[data-needle]'), rows = $$('.tsc-row', list);
  let idx = -1, turns = 0, scrollIdx = 0, hoverIdx = null;
  const set = (i) => {
    if (i === idx) return;
    turns += idx < 0 ? 0 : (i - idx) * (360 / N); idx = i;
    needle.style.transform = `rotate(${turns}deg)`;
    labels.forEach((l, k) => l.classList.toggle('is-active', k === i));
    majorEls.forEach((m, k) => m.classList.toggle('is-on', k === i));
    rows.forEach((r, k) => r.classList.toggle('is-active', k === i));
    count.textContent = `${pad(i + 1)} / ${pad(N)}`;
  };
  set(0);
  const sync = () => set(hoverIdx ?? scrollIdx);
  rows.forEach((r, i) => {
    const inner = $('.tsc-row__inner', r);
    inner.addEventListener('focus', () => { hoverIdx = i; sync(); });
    inner.addEventListener('blur', () => { hoverIdx = null; sync(); });
    inner.addEventListener('click', () => goTo(i));
  });
  // Pointer: 20px ring follows the cursor over the list (rAF lerp); hovering a row previews it on the dial
  if (mq.fine.matches) {
    const ring = $('.tsc-ring'); let tx = 0, ty = 0, x = 0, y = 0, raf = null;
    const loop = () => { x += (tx - x) * 0.22; y += (ty - y) * 0.22; ring.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : null; };
    list.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(loop); const row = e.target.closest('.tsc-row'); ring.classList.toggle('is-row', !!row); if (row && +row.dataset.i !== hoverIdx) { hoverIdx = +row.dataset.i; sync(); } });
    list.addEventListener('pointerenter', (e) => { x = tx = e.clientX; y = ty = e.clientY; ring.classList.add('is-on'); list.classList.add('has-ring'); });
    list.addEventListener('pointerleave', () => { ring.classList.remove('is-on'); list.classList.remove('has-ring'); hoverIdx = null; sync(); });
  }
  // Scroll. Desktop: atlas compass pattern — sticky stage, section progress picks the show (12 equal steps).
  // Touch/smaller: rows scroll past a sticky dial; the row crossing the reading line drives it.
  const sec = $('.tsc'), desk = '(min-width: 1100px) and (hover: hover) and (pointer: fine)';
  const scrollTo2 = (y) => (window.lenis ? window.lenis.scrollTo(y) : scrollTo({ top: y, behavior: mq.reduced.matches ? 'auto' : 'smooth' }));
  function goTo(i) {
    if (matchMedia(desk).matches) { const top = sec.getBoundingClientRect().top + scrollY, len = sec.offsetHeight - innerHeight; scrollTo2(top + ((i + 0.5) / N) * len); }
    else { const r = rows[i]; scrollTo2(r.getBoundingClientRect().top + scrollY - innerHeight * 0.72 + 10); }
  }
  afterMotion(() => {
    if (!window.gsap) return;
    gsap.matchMedia().add({ desk, other: `not all and ${desk}` }, (ctx) => {
      const sts = [];
      if (ctx.conditions.desk) {
        sts.push(ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: (st) => {
          scrollIdx = Math.min(N - 1, Math.floor(st.progress * N)); sync();
          if (!mq.reduced.matches) ticks.style.transform = `rotate(${(st.progress * 36 - 18).toFixed(2)}deg)`;
        } }));
      } else {
        rows.forEach((r, i) => sts.push(ScrollTrigger.create({ trigger: r, start: 'top 72%', end: 'bottom 72%', onToggle: (st) => { if (st.isActive) { scrollIdx = i; sync(); } } })));
      }
      return () => sts.forEach((t) => t.kill());
    });
  });
}

/* ---------- Atlas: port of option-3-atlas scenes (scene markup, segments, local time, parallax) ---------- */
const ATLAS = [
  { slug: 'india', name: 'India', region: 'Rajasthan', line: 'Dynamic. Dramatic. Deep. India keeps evolving at every turn.', img: 'jaisalmer', alt: 'Carved sandstone halls of the Jaisalmer Fort palace', lat: 26.91, lon: 70.91, tz: 'Asia/Kolkata', pos: '50% 50%' },
  { slug: 'sri-lanka', name: 'Sri Lanka', region: 'The Indian Ocean', line: 'A stunning confluence of tropical charm and ancient heritage.', img: 'srilanka2', alt: 'Green hills and forest in Sri Lanka', lat: 7.96, lon: 80.76, tz: 'Asia/Colombo', pos: '50% 50%' },
  { slug: 'bhutan', name: 'Bhutan', region: 'Eastern Himalaya', line: 'Mystical and magical, one of the last cultural frontiers on the planet.', img: 'dzong', alt: 'Punakha Dzong on the river in Bhutan', lat: 27.58, lon: 89.86, tz: 'Asia/Thimphu', pos: '50% 50%' },
  { slug: 'nepal', name: 'Nepal', region: 'Kathmandu Valley', line: 'The once-in-a-lifetime destination that tops every adventurer’s list.', img: 'boudha', alt: 'The white dome of Boudhanath Stupa under prayer flags', lat: 27.72, lon: 85.36, tz: 'Asia/Kathmandu', pos: '50% 45%' },
  { slug: 'indochina', name: 'Indochina', region: 'Vietnam, Cambodia and Laos', line: 'Serendipity underscores the journey when you travel across Indochina.', img: 'angkor', alt: 'Tree roots wrapping the stone walls of a temple near Siem Reap', lat: 13.36, lon: 103.86, tz: 'Asia/Ho_Chi_Minh', pos: '50% 50%' },
  { slug: 'japan', name: 'Japan', region: 'Kyoto, Honshu', line: 'Islands with an ethereal quality, each with its own stamp of authenticity.', img: 'kyoto', alt: 'A pagoda above Kyoto at dusk', lat: 35.01, lon: 135.77, tz: 'Asia/Tokyo', pos: '70% 50%' }
];
const fmtCoord = (lat, lon) => `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`;
const localTime = (tz) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(new Date());
function atlas() {
  const scenesEl = $('[data-scenes]'), segsEl = $('[data-segments]'); if (!scenesEl) return;
  const touch = !mq.fine.matches;
  document.documentElement.classList.add('has-scenes'); document.documentElement.classList.toggle('touch', touch);
  ATLAS.forEach((p) => {
    const art = document.createElement('article');
    art.className = 'scene'; art.id = `scene-${p.slug}`; art.setAttribute('aria-labelledby', `scene-${p.slug}-name`);
    art.innerHTML = `<div class="scene__media"><img src="assets/img/site/${p.img}-1280.jpg" srcset="${srcset(p.img)}" sizes="100vw" width="1280" height="853" loading="lazy" decoding="async" alt="${p.alt}" style="object-position:${p.pos}"></div>
      <div class="scene__content"><div><p class="scene__region">${p.region}</p><h3 class="scene__name" id="scene-${p.slug}-name">${p.name}</h3><p class="scene__line">${p.line}</p></div>
      <div class="scene__side"><p class="scene__data"><span>${fmtCoord(p.lat, p.lon)}</span><span>Local time <strong data-tz="${p.tz}">${localTime(p.tz)}</strong></span></p>
      <a class="scene__plan" href="${destUrl(p.slug)}">Plan this with us</a></div></div>`;
    scenesEl.appendChild(art);
    const seg = document.createElement('button');
    seg.type = 'button'; seg.className = 'segment'; seg.setAttribute('aria-label', p.name); seg.innerHTML = '<span></span>';
    seg.addEventListener('click', () => (window.lenis ? window.lenis.scrollTo(art) : art.scrollIntoView({ behavior: mq.reduced.matches ? 'auto' : 'smooth' })));
    segsEl.appendChild(seg);
  });
  // Touch: the hover state on the pill becomes a visible tapped state
  if (touch) $$('.scene__plan', scenesEl).forEach((a) => a.addEventListener('touchstart', () => a.classList.add('is-tapped'), { passive: true }));
  setInterval(() => $$('[data-tz]', scenesEl).forEach((el) => { el.textContent = localTime(el.dataset.tz); }), 15000);
  if (!window.gsap || mq.reduced.matches) { $$('.segment span', segsEl).forEach((s) => { s.style.transform = 'scaleX(1)'; }); return; }
  $$('.scene', scenesEl).forEach((scene, i) => {
    gsap.fromTo($('.scene__media', scene), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo($('.scene__content', scene), { y: 60 }, { y: -30, ease: 'none', scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo(segsEl.children[i].firstElementChild, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: scene, start: 'top 60%', end: 'bottom 60%', scrub: true } });
  });
  gsap.matchMedia().add('(max-width: 1100px), (max-height: 520px)', () => {
    const tweens = $$('.scene', scenesEl).map((scene) => gsap.to($('.scene__content', scene), { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: scene, start: 'bottom 78%', end: 'bottom 40%', scrub: true } }));
    const bar = $('.scenes__bar');
    const st = ScrollTrigger.create({ trigger: '.scenes__track', start: 'bottom 42%', onToggle: (self) => bar.classList.toggle('is-past', self.isActive) });
    return () => { tweens.forEach((t) => t.scrollTrigger && t.scrollTrigger.kill()); st.kill(); bar.classList.remove('is-past'); };
  });
}

/* ---------- Boot ---------- */
function boot(pageInit) {
  const hdr = chrome();
  document.querySelectorAll('[data-newsletter]').forEach((n) => { n.outerHTML = newsletterHTML(); });
  newsletters();
  const done = () => { motionCore(hdr); storyText(); if (window.__afterMotion) window.__afterMotion.forEach((f) => f()); };
  Promise.resolve(pageInit && pageInit()).catch((e) => console.warn(e)).finally(done);
}
const afterMotion = (f) => { (window.__afterMotion = window.__afterMotion || []).push(f); };
window.ODMC = { getWorld, boot, atlas, afterMotion, heroSlider, globe, accommodation, testimonials, trade, DESTS, SAMPLE, destUrl, img, getJSON, newsletterHTML, mq, $, $$ };
