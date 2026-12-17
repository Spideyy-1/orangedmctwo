/* Itineraries map page. Dotted map = port of pv.orangedmc.com/option-6-boutique "where" map (canvas dots from
   Natural Earth 110m via topojson-client, 0.5° grid, 3 LOD levels, graticule, corner ticks, coord readout),
   extended to light whole countries (Indochina = Vietnam + Cambodia + Laos) with an Open label. */
// Key order MUST match ODMC.DESTS order (dot pass k = DESTS[k-1])
const MAP_COUNTRIES = { india: ['356'], 'sri-lanka': ['144'], bhutan: ['064'], nepal: ['524'], indochina: ['704', '116', '418'], japan: ['392'] };
const MAP_VIEW = { desk: { lon: 104, lat: 21, w: 76, h: 33 }, phone: { lon: 103, lat: 22, w: 74, h: 44 } };

// Destination tints (brand palette; neighbours India / Nepal / Bhutan get the strongest contrast)
const MAP_TINT = { india: [112, 32, 6], 'sri-lanka': [184, 71, 24], bhutan: [27, 28, 27], nepal: [63, 127, 130], indochina: [140, 58, 18], japan: [27, 28, 27] };
// Border priority: when two areas touch, the lower-priority side gives up its edge dot (small countries keep theirs)
const MAP_LABEL = { india: [77.5, 20.5, 'c'], 'sri-lanka': [80.7, 6.2, 'b'], bhutan: [92.6, 27.4, 'r'], nepal: [83.8, 29.6, 't'], indochina: [106.5, 13.5, 'c'], japan: [136.5, 35.2, 'l'] };
const MAP_PRIO = { india: 1, indochina: 2, japan: 3, nepal: 4, 'sri-lanka': 5, bhutan: 6 };

function loadWorld() {
  return ODMC.getWorld().then((topo) => {
    const W = 4096, H = 2048;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const px = (lon) => ((lon + 180) / 360) * W, py = (lat) => ((90 - lat) / 180) * H;
    const keys = Object.keys(MAP_COUNTRIES);
    const destOf = {}; keys.forEach((k, i) => MAP_COUNTRIES[k].forEach((id) => { destOf[id] = i + 1; }));
    const geo = topojson.feature(topo, topo.objects.countries);
    // Every country gets an exact colour code (R = index, G = scrambled index). Anti-aliased border pixels blend
    // two codes and fail the exact lookup, so they are recognised as edges instead of being misread as a country.
    const code = new Map(), info = [], shapes = [];
    geo.features.forEach((f, n) => {
      const g = f.geometry; if (!g) return;
      const id = n + 1, r = id & 255, gg = (id * 97 + 31) & 255;
      const dest = destOf[f.id] || 0;
      code.set((r << 8) | gg, id);
      info[id] = { dest, group: dest ? 'd' + dest : 'c' + id, prio: dest ? MAP_PRIO[keys[dest - 1]] : 0, n: id };
      ctx.fillStyle = `rgb(${r},${gg},0)`;
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
      const shape = { dest, rings: [], x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }; shapes.push(shape);
      polys.forEach((poly) => {
        const rings = poly.map((ring) => { const out = []; let prev = null, shift = 0; ring.forEach(([lon, lat]) => { if (prev !== null) { const d = lon + shift - prev; if (d > 180) shift -= 360; else if (d < -180) shift += 360; } const ul = lon + shift; out.push([ul, lat]); prev = ul; }); return out; });
        rings.forEach((ring) => { shape.rings.push(ring); ring.forEach(([lo, la]) => { shape.x0 = Math.min(shape.x0, lo); shape.x1 = Math.max(shape.x1, lo); shape.y0 = Math.min(shape.y0, la); shape.y1 = Math.max(shape.y1, la); }); });
        [-360, 0, 360].forEach((off) => {
          ctx.beginPath();
          rings.forEach((ring) => {
            let mn = 1e9, mx = -1e9;
            ring.forEach(([lon, lat], i) => { const x = px(lon + off), y = py(lat); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); mn = Math.min(mn, lon); mx = Math.max(mx, lon); });
            if (mx - mn > 350) { const l = ring[ring.length - 1], f0 = ring[0]; ctx.lineTo(px(l[0] + off), H); ctx.lineTo(px(f0[0] + off), H); }
            ctx.closePath();
          });
          ctx.fill('evenodd');
        });
      });
    });
    const data = ctx.getImageData(0, 0, W, H).data;
    // raw: 0 = sea, -1 = edge (blended), else country id
    const raw = (lat, lon) => {
      let x = Math.floor(((lon + 180) / 360) * W); const y = Math.max(0, Math.min(H - 1, Math.floor(((90 - lat) / 180) * H)));
      x = ((x % W) + W) % W; const o = (y * W + x) * 4;
      if (data[o + 3] === 0) return 0;
      if (data[o + 3] < 255) return -1;
      return code.get((data[o] << 8) | data[o + 1]) || -1;
    };
    const OFF = [[0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12], [0.12, 0.12], [-0.12, -0.12]];
    const country = (lat, lon) => { // resolve edge pixels from the nearest clean neighbour
      const v = raw(lat, lon); if (v !== -1) return v;
      for (const [a, b] of OFF) { const w = raw(lat + a, lon + b); if (w > 0) return w; }
      return 0;
    };
    return {
      keys, info, shapes: shapes.filter((x) => x.x1 - x.x0 < 300),
      at(lat, lon) { const id = country(lat, lon); return id ? info[id].dest : -1; }, // -1 sea, 0 other land, 1..6 destination
      dot(lat, lon, step) { // destination index for a grid dot, or null when the dot sits on a border gap / sea
        const id = country(lat, lon); if (!id) return null;
        const me = info[id], d = step * 0.55;
        for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) {
          const nid = raw(lat + a, lon + b); if (nid <= 0) continue;
          const nb = info[nid];
          if (nb.group !== me.group && (nb.prio > me.prio || (nb.prio === me.prio && nb.n > me.n))) return null;
        }
        return me.dest;
      }
    };
  });
}

function itinerariesPage() {
  const { DESTS, destUrl, img, $, $$, mq } = ODMC;
  const params = new URLSearchParams(location.search);
  const pre = params.get('destination'), trip = params.get('trip');
  const frame = $('.dmap__frame'), canvas = $('.dmap__dots'), chips = $('.dmap__chips'), label = $('.dmap__open'), coordEl = $('.dmap__coord');
  const ctx = canvas.getContext('2d');
  const urlFor = (slug) => destUrl(slug) + (trip && slug === pre ? `&trip=${encodeURIComponent(trip)}` : '');
  const animate = !!window.gsap && !mq.reduced.matches;
  let W = 0, H = 0, dpr = 1, cam = { lon: 0, lat: 0, z: 0 }, world = null, levels = null, active = null, hover = null;
  const lit = DESTS.map(() => ({ v: 0 })); // per-destination highlight 0..1 (tweened)
  const view = () => (mq.phone.matches ? MAP_VIEW.phone : MAP_VIEW.desk);
  const fit = (v) => ({ lon: v.lon, lat: v.lat, z: Math.log(Math.min(W / v.w, H / v.h)) });
  const toScreen = (lon, lat) => { const ppd = Math.exp(cam.z); return [(lon - cam.lon) * ppd + W / 2, (cam.lat - lat) * ppd + H / 2]; };
  const toGeo = (x, y) => { const ppd = Math.exp(cam.z); return [cam.lon + (x - W / 2) / ppd, cam.lat - (y - H / 2) / ppd]; };
  const idx = (slug) => DESTS.findIndex((d) => d.slug === slug);

  // Labels (one per destination, positioned on its centroid)
  frame.insertAdjacentHTML('beforeend', DESTS.map((d) => `<a class="dmap__label dmap__label--${MAP_LABEL[d.slug][2]}" data-slug="${d.slug}" href="${urlFor(d.slug)}"><span>${d.name}</span></a>`).join(''));
  const labels = $$('.dmap__label', frame);
  chips.innerHTML = DESTS.map((d) => `<button class="chip" data-slug="${d.slug}" aria-pressed="false">${d.name}</button>`).join('');

  function resize() {
    const r = frame.getBoundingClientRect(); W = r.width; H = r.height;
    dpr = Math.min(devicePixelRatio || 1, mq.fine.matches ? 2 : 1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    Object.assign(cam, fit(view())); render();
  }
  function buildDots() {
    const L = [[], [], []];
    for (let lat = 83.75, j = 0; lat > -80; lat -= 0.5, j++) for (let lon = -179.75, i = 0; lon < 205; lon += 0.5, i++) {
      const lv = (i % 4 === 0 && j % 4 === 0) ? 0 : (i % 2 === 0 && j % 2 === 0) ? 1 : 2;
      const k = world.dot(lat, lon, 0.5); if (k === null) continue;
      L[lv].push(lon, lat, k);
    }
    levels = L.map((a) => new Float32Array(a));
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function render() {
    if (!W) return;
    const ppd = Math.exp(cam.z), cx = W / 2, cy = H / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const g = ppd > 9 ? 15 : 30; ctx.strokeStyle = 'rgba(27,28,27,0.07)'; ctx.lineWidth = 1; ctx.beginPath();
    const lonMin = cam.lon - cx / ppd, lonMax = cam.lon + cx / ppd, latMax = cam.lat + cy / ppd, latMin = cam.lat - cy / ppd;
    for (let gl = Math.ceil(lonMin / g) * g; gl <= lonMax; gl += g) { const x = Math.round((gl - cam.lon) * ppd + cx) + 0.5; ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let gt = Math.ceil(latMin / g) * g; gt <= latMax; gt += g) { const y = Math.round((cam.lat - gt) * ppd + cy) + 0.5; ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
    if (world) {
      const anyLit0 = lit.some((l) => l.v > 0.01);
      world.shapes.forEach((sh) => {
        if (sh.x1 < lonMin - 1 || sh.x0 > lonMax + 1 || sh.y1 < latMin - 1 || sh.y0 > latMax + 1) return;
        ctx.beginPath();
        sh.rings.forEach((ring) => ring.forEach(([lo, la], q) => { const x = (lo - cam.lon) * ppd + cx, y = (cam.lat - la) * ppd + cy; q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }));
        if (sh.dest) {
          const lv = lit[sh.dest - 1].v, t = MAP_TINT[DESTS[sh.dest - 1].slug], A = [234, 103, 45];
          const col = t.map((v, q) => Math.round(v + (A[q] - v) * lv)).join(',');
          const quiet = anyLit0 && lv < 0.01;
          ctx.fillStyle = `rgba(${col},${(quiet ? 0.04 : 0.08) + 0.14 * lv})`; ctx.fill('evenodd');
          ctx.strokeStyle = `rgba(${col},${quiet ? 0.25 : 0.6 + 0.4 * lv})`; ctx.lineWidth = 1 + lv; ctx.stroke();
        } else { ctx.strokeStyle = 'rgba(27,28,27,0.13)'; ctx.lineWidth = 0.6; ctx.stroke(); }
      });
    }
    if (levels) {
      const sp = [2 * ppd, ppd, 0.5 * ppd];
      const th = W < 768 ? 3.2 : 4.6; const alpha = [1, clamp((sp[1] - th) / 1.4, 0, 1), clamp((sp[2] - th) / 1.4, 0, 1)];
      const finest = alpha[2] > 0.5 ? sp[2] : alpha[1] > 0.5 ? sp[1] : sp[0];
      const r = clamp(finest * 0.2, W < 768 ? 0.9 : 1.15, 1.8);
      const anyLit = lit.some((l) => l.v > 0.01);
      // pass 0: other land (pewter-olive), pass k: destination k (wine -> accent when lit)
      for (let pass = 0; pass <= DESTS.length; pass++) {
        const lv = pass ? lit[pass - 1].v : 0;
        if (pass === 0) ctx.fillStyle = 'rgb(160,160,156)';
        else { const t = MAP_TINT[DESTS[pass - 1].slug], A = [234, 103, 45]; ctx.fillStyle = `rgb(${t.map((v, q) => Math.round(v + (A[q] - v) * lv)).join(',')})`; }
        const dim = pass ? (anyLit && lv < 0.01 ? 0.4 : 1) : (anyLit ? 0.4 : 0.6);
        const rr = pass ? r * (1.15 + 0.35 * lv) : r * 0.85;
        for (let l = 0; l < 3; l++) {
          if (alpha[l] <= 0.01) continue;
          ctx.globalAlpha = dim * alpha[l]; const a = levels[l]; ctx.beginPath();
          for (let k = 0; k < a.length; k += 3) {
            if (a[k + 2] !== pass) continue;
            const x = (a[k] - cam.lon) * ppd + cx; if (x < -3 || x > W + 3) continue;
            const y = (cam.lat - a[k + 1]) * ppd + cy; if (y < -3 || y > H + 3) continue;
            ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, 6.2832);
          }
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    labels.forEach((el, i) => { const a = MAP_LABEL[DESTS[i].slug], [x, y] = toScreen(a[0], a[1]), [mx, my] = toScreen(DESTS[i].lng, DESTS[i].lat); el.dataset.mx = mx; el.dataset.my = my; el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; el.dataset.x = x; el.dataset.y = y; });
    const latS = cam.lat >= 0 ? cam.lat.toFixed(1) + ' N' : (-cam.lat).toFixed(1) + ' S';
    coordEl.textContent = `Asia   ${latS}  ${cam.lon.toFixed(1)} E`;
  }

  // ---- Highlight state ----
  function setLit(slug) {
    DESTS.forEach((d, i) => {
      const to = d.slug === slug ? 1 : 0;
      if (animate) gsap.to(lit[i], { v: to, duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: render });
      else { lit[i].v = to; }
    });
    if (!animate) render();
    labels.forEach((l) => l.classList.toggle('is-active', l.dataset.slug === slug));
    frame.classList.toggle('has-active', !!slug);
  }
  function select(slug) { // touch first tap / chip / preselect: anchored pill
    active = slug; setLit(slug);
    $$('.chip', chips).forEach((c) => { const on = c.dataset.slug === slug; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', on); });
    frame.classList.toggle('is-pill', !!slug);
    if (!slug) { label.hidden = true; return; }
    const l = labels[idx(slug)];
    label.href = l.href; label.classList.add('is-anchored'); label.hidden = false;
    label.style.transform = `translate3d(${(+l.dataset.x).toFixed(1)}px,${(+l.dataset.y).toFixed(1)}px,0) translate(-50%,-150%)`;
    label.setAttribute('aria-label', `Open ${DESTS[idx(slug)].name}`);
  }
  // Country under a point; small countries get a 28px radius around their marker so hit areas stay large
  function hit(x, y) {
    if (!world) return null;
    const [lon, lat] = toGeo(x, y); const k = world.at(lat, lon);
    if (k > 0) return world.keys[k - 1];
    let best = null, bd = 28;
    labels.forEach((l, i) => { const d = Math.hypot(x - l.dataset.mx, y - l.dataset.my); if (d < bd) { bd = d; best = DESTS[i].slug; } });
    return best;
  }
  const local = (e) => { const r = frame.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  if (mq.fine.matches) {
    // Pointer: hover lights the country, a floating Open label follows the cursor (gsap.quickTo)
    label.classList.remove('is-anchored');
    let qx = (v) => { label.style.left = v + 'px'; }, qy = (v) => { label.style.top = v + 'px'; };
    if (animate) { qx = gsap.quickTo(label, 'x', { duration: 0.45, ease: 'power3' }); qy = gsap.quickTo(label, 'y', { duration: 0.45, ease: 'power3' }); }
    frame.addEventListener('pointermove', (e) => {
      const [x, y] = local(e); const s = hit(x, y);
      qx(x + 16); qy(y + 16);
      if (s !== hover) { hover = s; setLit(s || active); label.hidden = !s; frame.style.cursor = s ? 'pointer' : ''; if (s) label.href = urlFor(s); }
    });
    frame.addEventListener('pointerleave', () => { hover = null; label.hidden = true; setLit(active); frame.style.cursor = ''; });
    frame.addEventListener('click', (e) => { if (e.target.closest('a')) return; const [x, y] = local(e); const s = hit(x, y); if (s) location.href = urlFor(s); });
    labels.forEach((l) => {
      l.addEventListener('focus', () => { setLit(l.dataset.slug); label.hidden = true; });
      l.addEventListener('blur', () => setLit(active));
    });
  } else {
    // Touch: first tap lights the country and shows an anchored Open pill; second tap (on country or pill) opens
    frame.addEventListener('click', (e) => {
      if (e.target.closest('.dmap__open')) return;
      e.preventDefault();
      const [x, y] = local(e); const s = hit(x, y);
      if (!s) { select(null); return; }
      if (s === active) location.href = urlFor(s); else select(s);
    });
  }
  $$('.chip', chips).forEach((c) => c.addEventListener('click', () => select(c.dataset.slug === active && !mq.fine.matches ? null : c.dataset.slug)));
  frame.addEventListener('keydown', (e) => { if (e.key === 'Escape') select(null); });

  resize();
  if (window.ResizeObserver) new ResizeObserver(() => { resize(); if (active) select(active); }).observe(frame);
  let started = false;
  const hasPre = pre && idx(pre) >= 0;
  const start = () => {
    if (started) return; started = true;
    loadWorld().then((w) => {
      world = w; buildDots();
      if (animate) { const zf = cam.z; cam.z = zf - 0.12; gsap.to(cam, { z: zf, duration: 2.2, ease: 'expo.out', onUpdate: render }); gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power2.out' }); }
      render();
      if (hasPre) { select(pre); if (trip) $('.dmap__prompt').hidden = false; }
    }).catch(() => { frame.classList.add('is-error'); render(); });
  };
  new IntersectionObserver(([en]) => { if (en.isIntersecting) start(); }, { rootMargin: '200px' }).observe(frame);
  if (hasPre) { // arriving from a quiz card: load now and bring the map into view
    start();
    setTimeout(() => { const m = document.getElementById('map'); if (window.lenis) window.lenis.scrollTo(m, { offset: -20 }); else m.scrollIntoView({ behavior: mq.reduced.matches ? 'auto' : 'smooth' }); }, 700);
  }
  if (pre && idx(pre) >= 0) { // highlight chip immediately; dots light once data loads
    $$('.chip', chips).forEach((c) => c.classList.toggle('is-active', c.dataset.slug === pre));
    labels[idx(pre)].classList.add('is-active');
    if (trip) $('.dmap__prompt').hidden = false;
  }

  // Destination cards: one live sample itinerary, others "coming soon"
  $('.cards').innerHTML = DESTS.map((d) => `<a class="card rv${d.slug === pre ? ' is-hl' : ''}" href="${urlFor(d.slug)}">
    <div class="media">${img(d.img, '', { sizes: '(min-width: 768px) 33vw, 100vw', w: 640, h: 853 })}</div>
    <span class="card__place label">${d.tag}</span><h3 class="card__title">${d.name}</h3>
    ${d.slug === ODMC.SAMPLE.dest ? '<span class="link"><span>Enchanting Sri Lanka</span></span>' : '<span class="card__soon">Itineraries coming soon</span>'}</a>`).join('');
  requestAnimationFrame(() => $('.hero--inner')?.classList.add('is-ready'));
}
