/* Country / itinerary page. Sample: Enchanting Sri Lanka (only itinerary supplied).
   Wow moments (route-line draw, pinned day-by-day) are added in the high-effort step; layout + data are final. */
async function countryPage() {
  const { DESTS, img, getJSON, $, $$ } = ODMC;
  const p = new URLSearchParams(location.search);
  const slug = p.get('destination') || 'sri-lanka';
  const dest = DESTS.find((d) => d.slug === slug) || DESTS[1];
  const { itineraries } = await getJSON('data/itineraries.json');
  const list = itineraries.filter((i) => i.destination === dest.slug);
  document.title = `${dest.name} | Orange DMC`;
  const heroImg = { 'sri-lanka': 'slTrain', india: 'udaipur', bhutan: 'dzong', nepal: 'annapurna', indochina: 'sapa', japan: 'kyoto' }[dest.slug];
  $('.hero__media').innerHTML = img(heroImg, '', { eager: true, w: 1920, h: 1280 });
  $('[data-name]').textContent = dest.name; $('[data-tag]').textContent = dest.tag;
  const root = $('[data-itins]');
  if (!list.length) {
    root.innerHTML = `<section class="section"><div class="wrap" style="max-width:760px"><span class="label" style="color:var(--accent)">Coming soon</span>
      <h2 class="h2" style="margin:14px 0 20px">Journeys to ${dest.name} are being written</h2>
      <p>Our team designs every ${dest.name} journey privately. Tell us what you have in mind and we will shape one around you.</p>
      <p style="margin-top:24px"><a class="link" href="mailto:info@orangedmc.com?subject=${encodeURIComponent(dest.name + ' journey')}"><span>Contact our team</span></a></p></div></section>`;
  } else root.innerHTML = list.map(itinHTML).join('');
  // Day accordions
  $$('.day__btn').forEach((b) => b.addEventListener('click', () => { const d = b.closest('.day'); const o = d.classList.toggle('is-open'); b.setAttribute('aria-expanded', o); }));
  // Other destinations: three cards
  $('.other .cards').innerHTML = DESTS.filter((d) => d.slug !== dest.slug).slice(0, 3).map((d) => `<a class="card" href="${ODMC.destUrl(d.slug)}">
    <div class="media">${img(d.img, '', { sizes: '(min-width:768px) 33vw, 100vw', w: 640, h: 853 })}</div>
    <span class="card__place label">${d.tag}</span><h3 class="card__title">${d.name}</h3><span class="card__soon">Itineraries coming soon</span></a>`).join('');
  // trip=<id>: scroll to, open and highlight
  const trip = p.get('trip');
  const target = trip && document.getElementById(trip);
  if (target) { target.classList.add('is-hl'); const first = $('.day', target); first && $('.day__btn', first).click(); setTimeout(() => (window.lenis ? lenis.scrollTo(target, { offset: -40 }) : target.scrollIntoView({ behavior: 'smooth' })), 400); }
  requestAnimationFrame(() => $('.hero--inner').classList.add('is-ready'));
  ODMC.afterMotion(() => { list.forEach((it) => { const el = document.getElementById(it.id); routeWow(it, $('[data-wow=route]', el)).then(() => window.ScrollTrigger && ScrollTrigger.refresh()); daysWow($('[data-wow=days]', el)); }); });
}

const ITIN_IMG = { // place -> photo (Orange DMC / Wikimedia stand-ins; see credits.md)
  Kotugoda: 'srilanka2', Sigiriya: 'srilanka', Kandy: 'temple', Dickoya: 'tea', Weligama: 'srilanka2', end: 'slTrain',
  chapters: ['srilanka', 'slTrain', 'srilanka2'], wide: 'slTrain'
};
const ALT = { srilanka: 'Sigiriya rock fortress rising above the forest', srilanka2: 'Green hills and forest in Sri Lanka', tea: 'A young boy in the Sri Lankan tea country', temple: 'A carved and painted temple tower', slTrain: 'A blue train crossing a stone arch bridge through the jungle' };
function itinHTML(it) {
  const { img } = ODMC;
  const dayImg = (d) => ITIN_IMG[d.place] || ITIN_IMG.end;
  const n = it.days.length, pad = (k) => String(k).padStart(2, '0');
  const subj = encodeURIComponent(it.title);
  return `<article class="itin" id="${it.id}">
  <section class="section"><div class="wrap">
    <div class="head"><span class="label">${it.style}</span><h2 class="display" style="font-size:clamp(40px,6vw,96px)">${it.title}</h2><p class="h3" style="color:var(--ink-60)">${it.subtitle}</p></div>
    <dl class="facts rv">
      <div class="fact"><dt class="label">Duration</dt><dd>${it.duration}</dd></div>
      <div class="fact"><dt class="label">Style</dt><dd>${it.style}</dd></div>
      <div class="fact"><dt class="label">Themes</dt><dd>${it.theme.join(', ')}</dd></div>
      <div class="fact"><dt class="label">Rhythm</dt><dd>${it.rhythm}</dd></div>
    </dl>
    <div style="display:flex;flex-wrap:wrap;gap:16px;margin-top:32px"><a class="btn" href="mailto:info@orangedmc.com?subject=${subj}">Enquire</a><a class="link" href="#${it.id}-days"><span>Day by day</span></a></div>
  </div></section>
  <figure class="itin-wide rv"><div class="media">${img(ITIN_IMG.wide, ALT[ITIN_IMG.wide], { w: 1920, h: 1200 })}</div><figcaption class="label">Through the hill country</figcaption></figure>
  <section class="section section--dark route-sec" data-wow="route" aria-labelledby="${it.id}-rt"><div class="wrap route-grid">
    <div><span class="label" style="color:var(--accent)">The route</span><h3 id="${it.id}-rt" class="h2" style="margin:12px 0 32px">${it.route.length} stops, ${it.duration.split(' / ')[0].toLowerCase()}</h3>
      <ol class="route-stops">${it.route.map((r, i) => `<li class="route-stop"><span class="label">${pad(i + 1)}</span>${r}</li>`).join('')}</ol></div>
    <div class="route-map"><svg role="img" aria-label="Route across ${it.route.join(', ')}" preserveAspectRatio="xMidYMid meet"></svg></div>
  </div></section>
  <section class="section"><div class="wrap prose">
    <p class="prose__lead rv">${it.standfirst}</p>
    <div class="prose__cols"><p>${it.overview.join(' ')}</p><p>${it.summary}</p></div>
    <div class="chapters">${it.chapters.map((c, k) => `<div class="chapter rv"><div class="media chapter__img">${img(ITIN_IMG.chapters[k] || 'srilanka', ALT[ITIN_IMG.chapters[k]] || '', { sizes: '(min-width:1100px) 30vw, 100vw', w: 640, h: 800 })}</div><span class="chapter__n label">${pad(k + 1)}/${pad(it.chapters.length)}</span><h3 class="h3">${c.title}</h3><p style="color:var(--ink-60)">${c.text}</p></div>`).join('')}</div>
  </div></section>
  <section class="section" style="background:var(--paper)"><div class="wrap two">
    <div><span class="label" style="color:var(--accent)">Rhythm &amp; intensity: ${it.rhythm}</span><h3 class="h2" style="margin:12px 0 28px">What it covers</h3>
      <div class="share__bar" aria-hidden="true">${it.share.map((s, k) => `<i style="width:${s.pct}%;background:${['var(--wine)', 'var(--teal)', 'var(--accent)'][k % 3]}"></i>`).join('')}</div>
      ${it.share.map((s) => `<div class="share__row"><span class="share__pct">${s.pct}%</span><div><strong>${s.label}</strong><p style="color:var(--ink-60)">${s.text}</p></div></div>`).join('')}
      <p style="margin-top:20px;color:var(--ink-60)">${it.shareNote}</p></div>
    <div><span class="label" style="color:var(--accent)">Key highlights</span>
      <ol class="hl-list" style="margin-top:20px">${it.highlights.map((h) => `<li data-total="${it.highlights.length}">${h}</li>`).join('')}</ol>
      <p style="margin-top:28px;color:var(--ink-60)">${it.essence}</p></div>
  </div></section>
  <section class="section" id="${it.id}-days" data-wow="days" aria-labelledby="${it.id}-dt"><div class="wrap">
    <div class="head head--split"><h3 id="${it.id}-dt" class="h2">Day by day</h3><p style="max-width:46ch;color:var(--ink-60)">${it.details}</p></div>
    <div class="days-pin"><div class="days-progress" aria-hidden="true"><i></i></div>
    <ol class="days">${it.days.map((d) => `<li class="day"><button class="day__btn" aria-expanded="false" aria-controls="${it.id}-d${d.day}">
      <span class="day__n">${pad(d.day)}/${pad(n)}</span><span class="day__t">${d.title}</span><span class="day__icon" aria-hidden="true"></span></button>
      <div class="day__body" id="${it.id}-d${d.day}"><div><div class="media day__img">${img(dayImg(d), '', { sizes: '(min-width:1100px) 340px, 90vw', w: 640, h: 427 })}</div><p>${d.text}</p></div></div></li>`).join('')}</ol></div>
  </div></section>
  <section class="section" style="padding-top:0"><div class="wrap two">
    <div><span class="label" style="color:var(--accent)">Where you stay</span><h3 class="h2" style="margin-top:12px">Hotels</h3></div>
    <ul class="hotels">${it.hotels.map((h) => `<li><strong>${h.property}</strong><span>${h.location}</span></li>`).join('')}</ul>
  </div></section>
  <section class="enquire section"><div class="wrap enquire__inner">
    <div><span class="label">Plan your journey</span><h3 class="h2" style="margin-top:12px">${it.title}, shaped around you</h3>
      <p style="margin-top:16px;max-width:52ch">Every journey is private and tailor-made. Tell us your dates and how you like to travel, and we will refine the route, the pace and the hotels with you.</p></div>
    <div style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn" href="mailto:info@orangedmc.com?subject=${subj}">Enquire</a><a class="btn btn--light" href="tel:+911244225786">Call us</a></div>
  </div></section>
</article>`;
}

/* ---------- Wow A: route line drawn over a dotted map fragment (scrubbed, all devices) ---------- */
const STOP_COORDS = { Negombo: [79.84, 7.21], Sigiriya: [80.76, 7.96], Kandy: [80.63, 7.29], Hatton: [80.6, 6.89], Weligama: [80.43, 5.97] };
const DEST_IDS = { 'sri-lanka': ['144'], india: ['356'], nepal: ['524'], bhutan: ['064'], japan: ['392'], indochina: ['704', '116', '418'] };
async function routeWow(it, sec) {
  const { $, $$, mq } = ODMC;
  const svg = $('.route-map svg', sec); const stops = it.route.map((n) => STOP_COORDS[n]).filter(Boolean);
  if (!svg || stops.length < 2 || !window.topojson) return;
  const topo = await ODMC.getWorld();
  const geo = topojson.feature(topo, topo.objects.countries);
  const own = geo.features.filter((f) => (DEST_IDS[it.destination] || []).includes(f.id));
  // bounds of the destination
  let x0 = 180, x1 = -180, y0 = 90, y1 = -90;
  own.forEach((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flat(2).forEach(([lo, la]) => { x0 = Math.min(x0, lo); x1 = Math.max(x1, lo); y0 = Math.min(y0, la); y1 = Math.max(y1, la); }));
  const pad = 0.35; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
  const k = Math.cos(((y0 + y1) / 2) * Math.PI / 180);
  const VW = 400, s = VW / ((x1 - x0) * k), VH = Math.round((y1 - y0) * s);
  const P = ([lo, la]) => [(lo - x0) * k * s, (y1 - la) * s];
  svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
  // rasterise: red channel 1 = destination, 2 = other land
  const c = document.createElement('canvas'); c.width = VW; c.height = VH; const ctx = c.getContext('2d', { willReadFrequently: true });
  geo.features.forEach((f) => {
    const isOwn = own.includes(f); ctx.fillStyle = isOwn ? 'rgb(200,0,0)' : 'rgb(100,0,0)';
    (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).forEach((poly) => {
      ctx.beginPath(); poly.forEach((ring) => ring.forEach((pt, i) => { const [x, y] = P(pt); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); })); ctx.fill('evenodd');
    });
  });
  const data = ctx.getImageData(0, 0, VW, VH).data; const step = 7; let dots = '';
  for (let y = step / 2; y < VH; y += step) for (let x = step / 2; x < VW; x += step) {
    const o = (Math.floor(y) * VW + Math.floor(x)) * 4; if (data[o + 3] < 128) continue;
    dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" class="${data[o] > 150 ? 'rd' : 'rd rd--o'}"/>`;
  }
  const pts = stops.map(P);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  svg.innerHTML = `<g>${dots}</g><path class="route-base" d="${d}"/><path class="route-line" d="${d}"/>` +
    pts.map(([x, y], i) => `<g class="route-node" data-i="${i}"><circle cx="${x}" cy="${y}" r="9" class="route-halo"/><circle cx="${x}" cy="${y}" r="4.5"/><text x="${x + 12}" y="${y + 4}">${it.route[i]}</text></g>`).join('');
  const line = $('.route-line', svg), len = line.getTotalLength();
  const segLen = [0]; for (let i = 1; i < pts.length; i++) segLen.push(segLen[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = segLen[segLen.length - 1];
  const nodes = $$('.route-node', svg), items = $$('.route-stop', sec);
  const light = (p) => nodes.forEach((n, i) => { const on = p >= segLen[i] / total - 0.001; n.classList.toggle('is-on', on); items[i] && items[i].classList.toggle('is-on', on); });
  line.style.strokeDasharray = len;
  if (mq.reduced.matches || !window.gsap) { line.style.strokeDashoffset = 0; light(1); return; }
  gsap.fromTo(line, { strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none',
    scrollTrigger: { trigger: sec, start: mq.phone.matches ? 'top 60%' : 'top 55%', end: mq.phone.matches ? 'bottom 80%' : 'bottom 75%', scrub: 0.6, onUpdate: (st) => light(st.progress) } });
  light(0);
}

/* ---------- Wow B: pinned horizontal day-by-day (desktop) / in-view reveal accordion (touch) ---------- */
function daysWow(sec) {
  const { $, $$, mq } = ODMC;
  const pin = $('.days-pin', sec), track = $('.days', sec), bar = $('.days-progress i', sec);
  if (!window.gsap || mq.reduced.matches) return;
  gsap.matchMedia().add({
    desktop: '(min-width: 1100px) and (hover: hover) and (pointer: fine)',
    touch: '(max-width: 1099px), (hover: none), (pointer: coarse)'
  }, (ctx) => {
    if (ctx.conditions.desktop) {
      sec.classList.add('is-h');
      $$('.day', track).forEach((d) => { d.classList.add('is-open'); $('.day__btn', d).setAttribute('aria-expanded', 'true'); });
      const dist = () => Math.max(0, track.scrollWidth - pin.clientWidth);
      const tw = gsap.to(track, { x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: pin, start: 'top 14%', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (st) => { bar.style.transform = `scaleX(${st.progress})`; } } });
      gsap.from($$('.day', track), { opacity: 0, y: 40, duration: 0.7, ease: 'power2.out', stagger: 0.08, scrollTrigger: { trigger: pin, start: 'top 75%', once: true } });
      return () => { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); gsap.set(track, { clearProps: 'x' }); sec.classList.remove('is-h'); };
    }
    // touch / tablet / phone: unpinned vertical timeline, each day reveals as it enters
    const tws = $$('.day', track).map((d) => gsap.from(d, { opacity: 0, y: 28, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: d, start: 'top 88%', once: true } }));
    return () => tws.forEach((t) => { t.scrollTrigger && t.scrollTrigger.kill(); t.progress(1).kill(); });
  });
}
