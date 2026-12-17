/* Privé by Orange, Option 6, Boutique
   Motion: box-assembly preloader, a framed hero that opens to full bleed on scroll,
   a dotted world map with leader-line cards, a cursor image reveal on the ways list,
   and an annotated Japan journey whose route draws as you scroll. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var mqDesk = window.matchMedia('(min-width: 901px)');
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var lenis = null;
  var animate = hasGSAP && !reduce;

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  if (!hasGSAP) {
    root.classList.remove('is-preloading');
  } else {
    gsap.registerPlugin(ST);
    // Phones: ignore the toolbar show/hide resize so pinned sections do not jump.
    ST.config({ ignoreMobileResize: true });
    if (!reduce && typeof window.Lenis !== 'undefined') {
      // Touch keeps native scrolling (syncTouch off); only wheel input is smoothed.
      lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
      lenis.on('scroll', ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ---------------------------------------------------------------------
     Anchors (smooth, and carry choices into the enquiry form)
     --------------------------------------------------------------------- */
  function scrollToTarget(target) {
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.6, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    } else {
      var top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  function prefill(a) {
    var interest = a.getAttribute('data-interest');
    var where = a.getAttribute('data-where');
    if (interest) {
      var box = $('.chip input[value="' + interest + '"]');
      if (box) box.checked = true;
    }
    if (where) {
      var f = $('#f-where');
      if (f) f.value = where;
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id === '#main') return;
    var target = id === '#top' ? 0 : document.querySelector(id);
    if (target === null) return;
    e.preventDefault();
    prefill(a);
    if (sheetOpen) closeSheet(false);
    scrollToTarget(target);
    if (typeof target !== 'number') {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });

  /* ---------------------------------------------------------------------
     Mobile sheet
     --------------------------------------------------------------------- */
  var sheet = $('.sheet');
  var menuBtn = $('.hdr__menu');
  var sheetOpen = false;
  function openSheet() {
    sheet.hidden = false; sheetOpen = true;
    menuBtn.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
    if (animate) gsap.fromTo(sheet, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' });
    if (animate) gsap.fromTo($$('.sheet__nav a'), { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1, stagger: 0.06, ease: 'expo.out', delay: 0.05 });
    $('.sheet__close').focus();
  }
  function closeSheet(restore) {
    sheet.hidden = true; sheetOpen = false;
    menuBtn.setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start();
    document.body.style.overflow = '';
    if (restore !== false) menuBtn.focus();
  }
  menuBtn.addEventListener('click', openSheet);
  $('.sheet__close').addEventListener('click', function () { closeSheet(); });
  sheet.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); return; }
    if (e.key !== 'Tab') return;
    var f = $$('a, button', sheet);
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------------------------------------------------------------------
     Hero: framed island, then full bleed on scroll
     --------------------------------------------------------------------- */
  var hdr = $('.hdr');
  var stage = $('.hero__stage');
  var heroLinesA = $$('.hl--a .hl__in');
  var heroLinesB = $$('.hl--b .hl__in');
  var heroHalvesA = $$('.hl--a');
  var heroHalvesB = $$('.hl--b');
  var heroCaption = $('.hero__caption');
  var heroImg = $('.hero__img');
  var heroFrame = $('.hero__frame');

  function heroIntro() {
    if (!animate) return;
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo(heroImg, { '--z': 1.1 }, { '--z': 1, duration: 2.6, ease: 'expo.out' }, 0)
      .to(heroLinesA, { yPercent: 0, duration: 1.6 }, 0.15)
      .to(heroLinesB, { yPercent: 0, duration: 1.6 }, 0.32)
      .fromTo(heroFrame, { autoAlpha: 0, scale: 0.985 }, { autoAlpha: 1, scale: 1, duration: 1.8 }, 0.4)
      .fromTo(['.hero__sub', '.hero__cue'], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1, clearProps: 'opacity,visibility,transform' }, 0.7)
      .fromTo(hdr, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 1.2, clearProps: 'opacity,visibility,transform' }, 0.55);
  }

  if (animate) {
    gsap.set(heroLinesA.concat(heroLinesB), { yPercent: 112 });
    heroImg.style.transform = 'scale(calc((1.16 - 0.16 * var(--p)) * var(--z, 1)))';

    var mmHero = gsap.matchMedia();
    mmHero.add({ desk: '(min-width: 901px)', mob: '(max-width: 900px)' }, function (ctx) {
      var desk = ctx.conditions.desk;
      var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '.hero', start: 'top top', end: desk ? '+=140%' : '+=95%',
          pin: true, scrub: 0.7, anticipatePin: 1,
          onUpdate: function (self) {
            var light = self.progress > 0.32;
            hdr.setAttribute('data-tone', light ? 'light' : 'dark');
          },
          onLeave: function () { hdr.classList.add('is-solid'); hdr.setAttribute('data-tone', 'dark'); },
          onEnterBack: function () { hdr.classList.remove('is-solid'); }
        }
      });
      tl.to(stage, { '--p': 1, duration: 0.72 }, 0)
        .to(heroHalvesA, { xPercent: -38, autoAlpha: 0, duration: 0.6, ease: 'power1.in' }, 0.04)
        .to(heroHalvesB, { xPercent: 38, autoAlpha: 0, duration: 0.6, ease: 'power1.in' }, 0.04)
        .fromTo(heroCaption, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 0.62)
        .to({}, { duration: 0.18 });
      return function () { stage.style.setProperty('--p', 0); };
    });
  }

  /* Header: hide on scroll down after the hero, show on scroll up */
  (function headerScroll() {
    var last = 0;
    function onScroll(y) {
      var heroEnd = window.innerHeight * 1.2;
      var hero = $('.hero');
      if (hero) heroEnd = hero.offsetTop + hero.offsetHeight - 10;
      if (y > heroEnd) {
        hdr.classList.add('is-solid');
        if (y > last + 4 && y > heroEnd + 200) hdr.classList.add('is-hidden');
        else if (y < last - 4) hdr.classList.remove('is-hidden');
        if (!animate) hdr.setAttribute('data-tone', 'dark');
      } else {
        hdr.classList.remove('is-hidden');
        if (!animate) hdr.classList.toggle('is-solid', y > 10);
      }
      last = y;
    }
    if (lenis) lenis.on('scroll', function (l) { onScroll(l.scroll); });
    else window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
  })();

  /* ---------------------------------------------------------------------
     Preloader A: box assembly
     --------------------------------------------------------------------- */
  function finishPreloader() {
    if (window.__plSafety) clearTimeout(window.__plSafety);
    try { window.sessionStorage.setItem('prive-boutique-intro', '1'); } catch (e) {}
    root.classList.remove('is-preloading');
    if (lenis) lenis.start();
    if (hasGSAP) {
      gsap.set($$('.pm'), { clearProps: 'all' });
      ST.refresh();
    }
    heroIntro();
  }

  function runPreloader() {
    var pl = $('.preloader');
    var box = $('.pl__box path');
    var plStage = $('.pl__stage');
    var P = $('.pm-p'), YA = $('.pm-ya'), STEM = $('.pm-i-stem'), DOT = $('.pm-i-dot'), V = $('.pm-v'), E = $('.pm-e'), BY = $('.pm-by');
    var done = false;
    // The inline safety timer was only for scripts failing to arrive; from here
    // the preloader keeps its own real-time cap so it can never hold the page.
    if (window.__plSafety) clearTimeout(window.__plSafety);
    var cap = setTimeout(function () { end(); }, window.__plCap || 3400);
    if (lenis) lenis.stop();
    window.scrollTo(0, 0);
    gsap.set(hdr, { autoAlpha: 0 });

    // Letters enter through the box edges: the monogram is clipped to the box.
    plStage.style.overflow = 'visible';
    var clip = document.createElement('div');
    clip.className = 'pl__clip';
    clip.style.cssText = 'position:absolute;inset:1px;overflow:hidden;';
    var mono = $('.pl__mono');
    plStage.insertBefore(clip, mono);
    clip.appendChild(mono);
    mono.style.inset = 'calc(17% - 1px) calc(18% - 1px) calc(15% - 1px) calc(18% - 1px)';

    gsap.set([P, YA, STEM, DOT, V, E, BY], { opacity: 1 });

    var boxLen = box.getTotalLength() + 1;
    var tl = gsap.timeline({ onComplete: end });
    tl.fromTo(box, { strokeDasharray: boxLen, strokeDashoffset: boxLen }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, 0)
      .from(P, { x: -560, duration: 1.05, ease: 'expo.out' }, 0.28)
      .from(YA, { y: -620, duration: 1.05, ease: 'expo.out' }, 0.38)
      .from(V, { y: 640, duration: 1.05, ease: 'expo.out' }, 0.48)
      .from(E, { x: 600, duration: 1.05, ease: 'expo.out' }, 0.56)
      .from(STEM, { y: 640, duration: 1.0, ease: 'expo.out' }, 0.64)
      .from(DOT, { y: -760, duration: 0.62, ease: 'power3.out' }, 1.18)
      .from(BY, { opacity: 0, duration: 0.5, ease: 'power2.out' }, 1.5)
      .addLabel('hand', 1.92)
      .to(box, { opacity: 0, duration: 0.35, ease: 'power2.out' }, 'hand')
      .add(function () { handover(); }, 'hand+=0.05');

    function handover() {
      var logo = $('.hdr__logo-img--dark');
      var lr = logo.getBoundingClientRect();
      var sr = plStage.getBoundingClientRect();
      var s = clamp((lr.height * 1.25) / sr.height, 0.12, 0.5);
      var dx = (lr.left + lr.height * 0.6) - (sr.left + sr.width / 2);
      var dy = (lr.top + lr.height / 2) - (sr.top + sr.height / 2);
      gsap.to(plStage, { x: dx, y: dy, scale: s, duration: 0.6, ease: 'expo.inOut' });
      gsap.to(pl, { backgroundColor: 'rgba(215,209,197,0)', duration: 0.45, ease: 'power2.inOut', delay: 0.12 });
      gsap.to(plStage, { autoAlpha: 0, duration: 0.25, delay: 0.42 });
      gsap.delayedCall(0.66, end);
    }

    function end() {
      if (done) return;
      done = true;
      clearTimeout(cap);
      tl.kill();
      gsap.to(hdr, { autoAlpha: 1, duration: 0.6, clearProps: 'opacity,visibility' });
      finishPreloader();
    }

    function skip() {
      if (done) return;
      tl.kill();
      gsap.to(pl, { autoAlpha: 0, duration: 0.35, ease: 'power2.out', onComplete: end });
    }
    pl.addEventListener('click', skip);
    if (!fine) { var hint = $('.pl__hint'); if (hint) hint.textContent = 'Tap to continue'; }
    window.addEventListener('keydown', function onKey(e) {
      if (done) { window.removeEventListener('keydown', onKey); return; }
      if (e.key === 'Tab' || e.key === 'Shift') return;
      skip();
    });
  }

  /* ---------------------------------------------------------------------
     Statement: lines rise from behind a mask, once
     --------------------------------------------------------------------- */
  if (animate) {
    var mlines = $$('.statement__title .ml > span');
    gsap.set(mlines, { yPercent: 108 });
    ST.create({
      trigger: '.statement__title', start: 'top 78%', once: true,
      onEnter: function () { gsap.to(mlines, { yPercent: 0, duration: 1.5, stagger: 0.12, ease: 'expo.out' }); }
    });
  }

  /* ---------------------------------------------------------------------
     Marquee: drifts on its own, quickens and turns with the scroll
     --------------------------------------------------------------------- */
  (function marquee() {
    var track = $('.marquee__track');
    var set = $('.marquee__set');
    if (!track || !animate) return;
    var x = 0, dir = -1, boost = 0, visible = false;
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(track);
    if (lenis) lenis.on('scroll', function (l) {
      var v = l.velocity || 0;
      if (Math.abs(v) > 0.2) dir = v > 0 ? -1 : 1;
      boost = Math.min(Math.abs(v) * 0.6, 14);
    });
    gsap.ticker.add(function (t, dt) {
      if (!visible) return;
      var w = set.offsetWidth;
      boost *= 0.94;
      x += dir * (0.55 + boost) * (dt / 16.7);
      if (x <= -w) x += w;
      if (x > 0) x -= w;
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    });
  })();

  /* ---------------------------------------------------------------------
     Land data (Natural Earth 110m, public domain), shared by both maps
     --------------------------------------------------------------------- */
  var landPromise = null;
  function loadLand() {
    if (landPromise) return landPromise;
    landPromise = fetch('assets/data/land-110m.json')
      .then(function (r) { if (!r.ok) throw new Error('Land data unavailable'); return r.json(); })
      .then(function (topo) {
        if (!window.topojson) throw new Error('topojson-client missing');
        var geo = window.topojson.feature(topo, topo.objects.land);
        var W = 4096, H = 2048;
        var c = document.createElement('canvas');
        c.width = W; c.height = H;
        var ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.fillStyle = '#000';
        var px = function (lon) { return ((lon + 180) / 360) * W; };
        var py = function (lat) { return ((90 - lat) / 180) * H; };
        var polys = [];
        geo.features.forEach(function (f) {
          var g = f.geometry;
          if (!g) return;
          if (g.type === 'Polygon') polys.push(g.coordinates);
          else if (g.type === 'MultiPolygon') g.coordinates.forEach(function (p) { polys.push(p); });
        });
        // Unwrap each ring so it never jumps across the antimeridian, then draw it
        // at -360, 0 and +360 so wrapped islands land on both edges.
        polys.forEach(function (poly) {
          var rings = poly.map(function (ring) {
            var out = [], prev = null, shift = 0;
            ring.forEach(function (pt) {
              var lon = pt[0];
              if (prev !== null) {
                var d = lon + shift - prev;
                if (d > 180) shift -= 360; else if (d < -180) shift += 360;
              }
              var ul = lon + shift;
              out.push([ul, pt[1]]);
              prev = ul;
            });
            return out;
          });
          [-360, 0, 360].forEach(function (off) {
            ctx.beginPath();
            rings.forEach(function (ring) {
              var minLon = 1e9, maxLon = -1e9;
              ring.forEach(function (pt, i) {
                var x = px(pt[0] + off), y = py(pt[1]);
                if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                if (pt[0] < minLon) minLon = pt[0];
                if (pt[0] > maxLon) maxLon = pt[0];
              });
              if (maxLon - minLon > 350) { // Antarctica: close the ring through the pole
                var last = ring[ring.length - 1], first = ring[0];
                ctx.lineTo(px(last[0] + off), H); ctx.lineTo(px(first[0] + off), H);
              }
              ctx.closePath();
            });
            ctx.fill('evenodd');
          });
        });
        var data = ctx.getImageData(0, 0, W, H).data;
        return {
          isLand: function (lat, lon) {
            var x = Math.floor(((lon + 180) / 360) * W);
            var y = Math.floor(((90 - lat) / 180) * H);
            x = ((x % W) + W) % W;
            y = Math.max(0, Math.min(H - 1, y));
            return data[(y * W + x) * 4 + 3] > 127;
          }
        };
      });
    return landPromise;
  }

  /* ---------------------------------------------------------------------
     Atlas device 1: dotted world map, brick pointers, leader-line cards
     --------------------------------------------------------------------- */
  var PLACES = [
    { k: 'kyoto', name: 'Kyoto', region: 'Asia, Japan', view: 'asia', lat: 35.01, lon: 135.77, line: 'Temples, gardens and the quiet hours of the old capital.', img: 'kyoto', alt: 'A pagoda above Kyoto at dusk' },
    { k: 'hokkaido', name: 'Hokkaido', region: 'Asia, Japan', view: 'asia', lat: 43.06, lon: 141.35, line: 'Under fresh powder.', img: 'hokkaido', alt: 'Snow falling on a canal lined with old stone warehouses' },
    { k: 'philippines', name: 'The Philippines', region: 'Asia', view: 'asia', lat: 10.0, lon: 118.8, line: 'Private islands, for you and the people you choose.', img: 'philippines', alt: 'A small palm island at the end of a wooden jetty' },
    { k: 'cambodia', name: 'Cambodia', region: 'Asia', view: 'asia', lat: 13.36, lon: 103.86, line: 'Temple stone and the roots of old trees.', img: 'cambodia', alt: 'Tree roots wrapped over the stone walls of a temple' },
    { k: 'antarctica', name: 'Antarctica', region: 'The far south', view: 'antarctica', lat: -64.5, lon: -62.0, line: 'By expedition ship and zodiac.', img: 'antarctica', alt: 'A zodiac passing beneath an arch of blue ice' },
    { k: 'iceland', name: 'Iceland', region: 'Europe and the North', view: 'north', lat: 64.15, lon: -21.94, line: 'Black sand and a long northern light.', img: 'iceland', alt: 'Basalt sea stacks off a black sand beach' },
    { k: 'vanuatu', name: 'Vanuatu', region: 'Oceania', view: 'oceania', lat: -17.73, lon: 168.32, line: 'Volcanic islands of the South Pacific.', img: 'vanuatu', alt: 'A deep blue hole in green forest beside the reef, from above' },
    { k: 'galapagos', name: 'The Galápagos', region: 'The Americas, Ecuador', view: 'americas', lat: -0.74, lon: -90.31, line: 'Volcanic shores and unhurried wildlife.', img: 'galapagos', alt: 'Dark volcanic cliffs above a turquoise bay' },
    { k: 'ecuador', name: 'Ecuador', region: 'The Americas', view: 'americas', lat: -0.18, lon: -78.47, line: 'From the Andes to the Galápagos.', img: 'ecuador', alt: 'A snow-capped volcano above golden Andean grassland' }
  ];
  var VIEWS = {
    world: { name: 'The world', lon: 5, lat: 4, w: 352, h: 154 },
    asia: { name: 'Asia', lon: 121, lat: 25, w: 58, h: 46 },
    antarctica: { name: 'Antarctica', lon: -60, lat: -56, w: 60, h: 34 },
    north: { name: 'Europe and the North', lon: -4, lat: 60, w: 76, h: 26 },
    oceania: { name: 'Oceania', lon: 152, lat: -22, w: 80, h: 50 },
    americas: { name: 'The Americas', lon: -74, lat: -6, w: 82, h: 66 }
  };

  (function worldMap() {
    var mapEl = $('.map');
    if (!mapEl) return;
    var frame = $('.map__frame', mapEl);
    var canvas = $('.map__dots', mapEl);
    var ctx = canvas.getContext('2d');
    var pinsEl = $('.map__pins', mapEl);
    var lead = $('.map__lead', mapEl);
    var leadPath = $('path', lead);
    var leadDot = $('circle', lead);
    var card = $('.map__card', mapEl);
    var coordEl = $('.map__coord-v', mapEl);
    var tabs = $$('.where__tabs .tab');
    var W = 0, H = 0, dpr = 1;
    var levels = null; // [L0, L1, L2] flat lon/lat arrays
    var cam = { lon: 0, lat: 0, z: 0 }; // z = log(pixels per degree)
    var activeView = 'world';
    var activePin = null;
    var pins = [];
    var camTween = null;

    var startView = mqDesk.matches ? 'world' : 'asia';

    function fit(v) {
      var ppd = Math.min(W / v.w, H / v.h);
      return { lon: v.lon, lat: v.lat, z: Math.log(ppd) };
    }

    function resize() {
      var r = frame.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, mqDesk.matches ? 2 : 1.5);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      var f = fit(VIEWS[activeView]);
      cam.lon = f.lon; cam.lat = f.lat; cam.z = f.z;
      render();
      if (activePin) placeCard(activePin, false);
    }

    function buildDots(land) {
      var L = [[], [], []];
      var step = 0.5;
      for (var lat = 83.75, j = 0; lat > -80; lat -= step, j++) {
        for (var lon = -179.75, i = 0; lon < 205; lon += step, i++) {
          if (!land.isLand(lat, lon)) continue;
          var lv = (i % 4 === 0 && j % 4 === 0) ? 0 : (i % 2 === 0 && j % 2 === 0) ? 1 : 2;
          L[lv].push(lon, lat);
        }
      }
      levels = L.map(function (a) { return new Float32Array(a); });
    }

    function render() {
      if (!W) return;
      var ppd = Math.exp(cam.z);
      var cx = W / 2, cy = H / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Graticule hairlines
      var g = ppd > 9 ? 15 : 30;
      ctx.strokeStyle = 'rgba(24,24,11,0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      var lonMin = cam.lon - cx / ppd, lonMax = cam.lon + cx / ppd;
      var latMax = cam.lat + cy / ppd, latMin = cam.lat - cy / ppd;
      for (var gl = Math.ceil(lonMin / g) * g; gl <= lonMax; gl += g) {
        var gx = Math.round((gl - cam.lon) * ppd + cx) + 0.5;
        ctx.moveTo(gx, 0); ctx.lineTo(gx, H);
      }
      for (var gt = Math.ceil(latMin / g) * g; gt <= latMax; gt += g) {
        var gy = Math.round((cam.lat - gt) * ppd + cy) + 0.5;
        ctx.moveTo(0, gy); ctx.lineTo(W, gy);
      }
      ctx.stroke();

      if (levels) {
        var spacing = [2 * ppd, ppd, 0.5 * ppd];
        var alpha = [1, clamp((spacing[1] - 4.6) / 1.6, 0, 1), clamp((spacing[2] - 4.6) / 1.6, 0, 1)];
        var finest = alpha[2] > 0.5 ? spacing[2] : alpha[1] > 0.5 ? spacing[1] : spacing[0];
        var r = clamp(finest * 0.2, 1.15, 1.8);
        ctx.fillStyle = 'rgb(113,116,87)';
        for (var l = 0; l < 3; l++) {
          if (alpha[l] <= 0.01) continue;
          ctx.globalAlpha = 0.82 * alpha[l];
          var a = levels[l];
          ctx.beginPath();
          for (var k = 0; k < a.length; k += 2) {
            var x = (a[k] - cam.lon) * ppd + cx;
            if (x < -3 || x > W + 3) continue;
            var y = (cam.lat - a[k + 1]) * ppd + cy;
            if (y < -3 || y > H + 3) continue;
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, 6.2832);
          }
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      pins.forEach(function (p) {
        var x = (p.d.lon - cam.lon) * ppd + cx;
        var y = (cam.lat - p.d.lat) * ppd + cy;
        p.x = x; p.y = y;
        p.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
        var out = x < 14 || x > W - 14 || y < 14 || y > H - 14;
        p.el.classList.toggle('is-out', out);
        p.el.tabIndex = out ? -1 : 0;
        p.el.classList.toggle('is-dim', activeView !== 'world' && p.d.view !== activeView);
      });

      var latS = cam.lat >= 0 ? cam.lat.toFixed(1) + ' N' : (-cam.lat).toFixed(1) + ' S';
      var lonN = ((cam.lon + 540) % 360) - 180;
      var lonS = lonN >= 0 ? lonN.toFixed(1) + ' E' : (-lonN).toFixed(1) + ' W';
      coordEl.textContent = VIEWS[activeView].name + '   ' + latS + '  ' + lonS;
    }

    function fmt(d) {
      return Math.abs(d.lat).toFixed(2) + (d.lat >= 0 ? ' N' : ' S') + ', ' + Math.abs(d.lon).toFixed(2) + (d.lon >= 0 ? ' E' : ' W');
    }

    // Pins
    PLACES.forEach(function (d, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pin';
      b.setAttribute('aria-label', d.name + ', show details');
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('data-cursor', 'Open');
      b.style.setProperty('--d', (i * 0.43).toFixed(2) + 's');
      pinsEl.appendChild(b);
      var p = { el: b, d: d, x: 0, y: 0 };
      pins.push(p);
      b.addEventListener('click', function () {
        if (activePin === p) { closeCard(); return; }
        openCard(p);
        // Phones: the card sits below the map, so bring it into view if it opened off screen.
        if (!mqDesk.matches) {
          requestAnimationFrame(function () {
            var r = card.getBoundingClientRect();
            var over = r.bottom - (window.innerHeight - 20);
            if (over > 0) scrollToTarget(window.scrollY + over);
          });
        }
      });
      if (fine) {
        var t = null;
        b.addEventListener('mouseenter', function () { t = setTimeout(function () { if (activePin !== p) openCard(p); }, 110); });
        b.addEventListener('mouseleave', function () { clearTimeout(t); });
      }
    });
    mapEl.addEventListener('keydown', function (e) { if (e.key === 'Escape' && activePin) { var el = activePin.el; closeCard(); el.focus(); } });

    var cardImg = $('img', card);
    function fill(p) {
      var d = p.d;
      $('.map__card-region', card).textContent = d.region;
      $('.map__card-name', card).textContent = d.name;
      $('.map__card-line', card).textContent = d.line;
      $('.map__card-coord', card).textContent = fmt(d);
      $('.map__card-link', card).setAttribute('data-where', d.name);
      cardImg.src = 'assets/img/' + d.img + '-m.webp';
      cardImg.alt = d.alt;
    }

    function placeCard(p, anim) {
      var mobile = !mqDesk.matches;
      card.hidden = false;
      var cw = card.offsetWidth, ch = card.offsetHeight;
      var x = p.x, y = p.y, d;
      if (mobile) {
        var top = card.offsetTop;
        var gapY = H + (top - H) / 2;
        var tx = clamp(x, 34, W - 34);
        d = 'M' + x + ',' + (y + 8) + ' L' + x + ',' + gapY + ' L' + tx + ',' + gapY + ' L' + tx + ',' + top;
        if (Math.abs(tx - x) < 1) d = 'M' + x + ',' + (y + 8) + ' L' + x + ',' + top;
        leadDot.setAttribute('cx', tx); leadDot.setAttribute('cy', top);
      } else {
        var sx = x > W * 0.58 ? -1 : 1;
        var sy = y > H * 0.52 ? -1 : 1;
        var want = y + sy * 38;
        var topC = sy > 0 ? want - 26 : want - ch + 26;
        topC = clamp(topC, -18, H - ch + 46);
        var p2y = clamp(want, topC + 20, topC + ch - 20);
        var dy = p2y - y;
        var diag = Math.max(Math.abs(dy), 14);
        var p1x = x + sx * diag;
        var p2x = p1x + sx * 44;
        var left = sx > 0 ? p2x : p2x - cw;
        if (left < 0) { left = 0; }
        if (left + cw > W) { left = W - cw; }
        card.style.left = left + 'px';
        card.style.top = topC + 'px';
        var ux = (p1x - x) / Math.hypot(p1x - x, dy || 0.001), uy = dy / Math.hypot(p1x - x, dy || 0.001);
        d = 'M' + (x + ux * 8).toFixed(1) + ',' + (y + uy * 8).toFixed(1) + ' L' + p1x.toFixed(1) + ',' + p2y.toFixed(1) + ' L' + p2x.toFixed(1) + ',' + p2y.toFixed(1);
        leadDot.setAttribute('cx', p2x); leadDot.setAttribute('cy', p2y);
        card.dataset.side = sx > 0 ? 'r' : 'l';
      }
      leadPath.setAttribute('d', d);
      var len = leadPath.getTotalLength();
      if (anim && animate) {
        gsap.killTweensOf([leadPath, card, cardImg, leadDot]);
        gsap.set([card, leadPath], { autoAlpha: 1 });
        gsap.fromTo(leadPath, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.7, ease: 'power3.inOut' });
        gsap.fromTo(leadDot, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.55 });
        var from = mobile ? 'inset(0 0 100% 0)' : (card.dataset.side === 'r' ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)');
        gsap.fromTo(card, { clipPath: from }, { clipPath: 'inset(0 0% 0% 0%)', duration: 1.0, ease: 'expo.out', delay: 0.5 });
        gsap.fromTo(cardImg, { scale: 1.18 }, { scale: 1, duration: 1.6, ease: 'expo.out', delay: 0.5 });
      } else {
        leadPath.style.strokeDasharray = 'none';
        gsap && gsap.set && hasGSAP && gsap.set(card, { clipPath: 'none' });
        leadDot.style.opacity = 1;
      }
    }

    function openCard(p) {
      if (activePin) activePin.el.classList.remove('is-active'), activePin.el.setAttribute('aria-expanded', 'false');
      activePin = p;
      p.el.classList.add('is-active');
      p.el.setAttribute('aria-expanded', 'true');
      fill(p);
      placeCard(p, true);
    }
    function closeCard() {
      if (!activePin) return;
      activePin.el.classList.remove('is-active');
      activePin.el.setAttribute('aria-expanded', 'false');
      activePin = null;
      if (animate) {
        gsap.killTweensOf([leadPath, card, leadDot]);
        gsap.to(card, { autoAlpha: 0, duration: 0.3, onComplete: function () { card.hidden = true; gsap.set(card, { autoAlpha: 1 }); } });
        gsap.to([leadPath, leadDot], { opacity: 0, duration: 0.3, onComplete: function () { leadPath.setAttribute('d', ''); gsap.set([leadPath], { opacity: 1 }); gsap.set(leadDot, { opacity: 0 }); } });
      } else {
        card.hidden = true; leadPath.setAttribute('d', ''); leadDot.style.opacity = 0;
      }
    }

    function setView(key, opts) {
      opts = opts || {};
      activeView = key;
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-view') === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      closeCard();
      var f = fit(VIEWS[key]);
      var after = function () {
        if (opts.open === false) return;
        var first = null;
        pins.forEach(function (p) { if (!first && (key === 'world' ? p.d.k === 'kyoto' : p.d.view === key)) first = p; });
        if (first) openCard(first);
      };
      if (camTween) camTween.kill();
      if (animate && !opts.instant) {
        camTween = gsap.to(cam, { lon: f.lon, lat: f.lat, z: f.z, duration: 1.7, ease: 'expo.inOut', onUpdate: render, onComplete: after });
      } else {
        cam.lon = f.lon; cam.lat = f.lat; cam.z = f.z; render(); after();
      }
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { setView(t.getAttribute('data-view')); });
    });

    activeView = startView;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-view') === startView;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    resize();
    if (window.ResizeObserver) new ResizeObserver(function () { resize(); }).observe(frame);
    else window.addEventListener('resize', resize);

    var started = false;
    new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting || started) return;
      started = true;
      loadLand().then(function (land) {
        buildDots(land);
        if (animate) {
          var zf = cam.z;
          cam.z = zf - 0.12;
          gsap.to(cam, { z: zf, duration: 2.2, ease: 'expo.out', onUpdate: render });
          gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power2.out' });
        }
        render();
        setTimeout(function () {
          var k = startView === 'world' ? 'kyoto' : 'kyoto';
          pins.forEach(function (p) { if (p.d.k === k && !activePin) openCard(p); });
        }, animate ? 900 : 0);
      }).catch(function () { render(); });
    }, { rootMargin: '0px 0px -20% 0px' }).observe(frame);
  })();

  /* ---------------------------------------------------------------------
     Ways to travel: hover reveals an image that follows the cursor
     --------------------------------------------------------------------- */
  (function ways() {
    var list = $('.ways__list');
    var reveal = $('.ways__reveal');
    if (!list || !reveal) return;
    var links = $$('.way__link', list);
    var imgs = $$('.ways__reveal-inner img', reveal);
    var current = -1;
    var hideT = null;

    function setImg(i) {
      imgs.forEach(function (im, k) {
        if (k === i) { im.classList.remove('is-leaving'); im.classList.add('is-on'); im.style.zIndex = 2; }
        else if (im.classList.contains('is-on')) {
          im.classList.remove('is-on'); im.classList.add('is-leaving'); im.style.zIndex = 1;
          (function (el) { setTimeout(function () { if (!el.classList.contains('is-on')) el.classList.remove('is-leaving'); }, 1000); })(im);
        }
      });
    }

    links.forEach(function (a, i) {
      a.addEventListener('mouseenter', function () {
        links.forEach(function (l) { l.classList.toggle('is-on', l === a); });
        list.classList.add('is-hovering');
        current = i;
        clearTimeout(hideT);
        if (fine && animate && mqDesk.matches) { reveal.classList.add('is-visible'); setImg(i); }
      });
    });
    list.addEventListener('mouseleave', function () {
      list.classList.remove('is-hovering');
      links.forEach(function (l) { l.classList.remove('is-on'); });
      current = -1;
      setImg(-1);
      clearTimeout(hideT);
      hideT = setTimeout(function () { reveal.classList.remove('is-visible'); }, 1000);
    });

    if (!(fine && animate)) return;
    var tx = 0, ty = 0, cx = 0, cy = 0, seeded = false;
    list.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!seeded) { cx = tx; cy = ty; seeded = true; }
    });
    gsap.ticker.add(function () {
      if (!reveal.classList.contains('is-visible')) return;
      var vx = tx - cx, vy = ty - cy;
      cx += vx * 0.12; cy += vy * 0.12;
      reveal.style.transform = 'translate3d(' + (cx + 40).toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) translate(0,-50%)';
      var ix = clamp(-vx * 0.18, -40, 40), iy = clamp(-vy * 0.18, -40, 40);
      for (var k = 0; k < imgs.length; k++) imgs[k].style.transform = 'translate3d(' + ix.toFixed(1) + 'px,' + iy.toFixed(1) + 'px,0)';
    });
  })();

  /* ---------------------------------------------------------------------
     Atlas device 2: Japan, beyond Tokyo (annotated route that draws on scroll)
     --------------------------------------------------------------------- */
  (function journey() {
    var media = $('.journey__media');
    if (!media) return;
    var svg = $('.journey__chart', media);
    var gDots = $('.jc__dots', svg);
    var gLeads = $('.jc__leads', svg);
    var gNodes = $('.jc__nodes', svg);
    var route = $('.jc__route', svg);
    var routeBase = $('.jc__route-base', svg);
    var img = $('.journey__img', media);
    var callouts = {};
    $$('.co', media).forEach(function (el) { callouts[el.getAttribute('data-key')] = el; });
    var NS = 'http://www.w3.org/2000/svg';
    var land = null;
    var nodes = [];
    var routeLen = 0;
    var progress = animate ? 0 : 1;

    var STOPS = [
      { k: 'hiroshima', lon: 132.46, lat: 34.39 },
      { k: 'kyoto', lon: 135.77, lat: 35.01 },
      { k: 'honshu', lon: 137.6, lat: 36.2 },
      { k: 'hokkaido', lon: 141.35, lat: 43.06 }
    ];
    var VIA = [
      { lon: 132.46, lat: 34.39, n: 0 },
      { lon: 135.77, lat: 35.01, n: 1 },
      { lon: 137.6, lat: 36.2, n: 2 },
      { lon: 140.1, lat: 39.4 },
      { lon: 141.35, lat: 43.06, n: 3 }
    ];
    // Callout offsets (desktop, mobile): [dx, dy]
    var OFF = {
      hiroshima: { d: [44, 98], m: [26, 84] },
      kyoto: { d: [132, 74], m: [70, 40] },
      honshu: { d: [158, -8], m: [-62, -28] },
      hokkaido: { d: [112, -38], m: [-64, -40] }
    };
    var BOX = { lon0: 128.4, lon1: 146.6, lat0: 46.0, lat1: 30.8 };
    var KX = Math.cos(38 * Math.PI / 180);

    function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }

    function catmull(pts) {
      var d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
        var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ' C' + c1x.toFixed(1) + ',' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ',' + c2y.toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
      }
      return d;
    }

    function build() {
      var W = media.clientWidth, H = media.clientHeight;
      if (!W || !H) return;
      var mobile = !mqDesk.matches;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var box = mobile ? { x0: W * 0.08, x1: W * 0.92, y0: H * 0.1, y1: H * 0.84 } : { x0: W * 0.03, x1: W * 0.6, y0: H * 0.05, y1: H * 0.95 };
      var gw = (BOX.lon1 - BOX.lon0) * KX, gh = BOX.lat0 - BOX.lat1;
      var s = Math.min((box.x1 - box.x0) / gw, (box.y1 - box.y0) / gh);
      var ox = box.x0 + ((box.x1 - box.x0) - gw * s) / 2;
      var oy = box.y0 + ((box.y1 - box.y0) - gh * s) / 2;
      function P(lon, lat) { return [ox + (lon - BOX.lon0) * KX * s, oy + (BOX.lat0 - lat) * s]; }

      // Dots
      while (gDots.firstChild) gDots.removeChild(gDots.firstChild);
      if (land) {
        var spacing = mobile ? 6.4 : 6;
        var dLat = spacing / s, dLon = spacing / (s * KX);
        var cxm = ox + gw * s * 0.5, cym = oy + gh * s * 0.5, rad = Math.max(gw * s, gh * s) * 0.62;
        var frag = document.createDocumentFragment();
        for (var lat = BOX.lat0; lat > BOX.lat1; lat -= dLat) {
          for (var lon = BOX.lon0; lon < BOX.lon1; lon += dLon) {
            if (!land.isLand(lat, lon)) continue;
            var q = P(lon, lat);
            var dist = Math.hypot(q[0] - cxm, q[1] - cym) / rad;
            var o = clamp(1.25 - dist, 0, 1);
            // Japan itself reads clearly; the neighbouring coasts stay as quiet context.
            var japan = lon >= 129.3 && !(lat > 34.4 && lon < 130.6) && !(lat > 41.5 && lon < 139.6) && lat < 45.7;
            if (!japan) o *= 0.28;
            if (o <= 0.04) continue;
            frag.appendChild(el('circle', { cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: mobile ? 1.3 : 1.55, opacity: o.toFixed(2) }));
          }
        }
        gDots.appendChild(frag);
      }

      // Route
      var pts = VIA.map(function (v) { return P(v.lon, v.lat); });
      var d = catmull(pts);
      route.setAttribute('d', d);
      routeBase.setAttribute('d', d);
      routeLen = route.getTotalLength();
      route.style.strokeDasharray = routeLen + ' ' + routeLen;

      // Node fractions along the route
      var samples = [];
      for (var i = 0; i <= 240; i++) { var pt = route.getPointAtLength(routeLen * i / 240); samples.push([pt.x, pt.y]); }

      while (gLeads.firstChild) gLeads.removeChild(gLeads.firstChild);
      while (gNodes.firstChild) gNodes.removeChild(gNodes.firstChild);
      nodes = STOPS.map(function (st) {
        var p = P(st.lon, st.lat);
        var best = 0, bd = 1e9;
        samples.forEach(function (sp, k) { var dd = Math.hypot(sp[0] - p[0], sp[1] - p[1]); if (dd < bd) { bd = dd; best = k; } });
        var off = (mobile ? OFF[st.k].m : OFF[st.k].d);
        var dx = off[0], dy = off[1];
        var adx = Math.abs(dx), ady = Math.abs(dy), sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1;
        var diag = Math.min(adx, ady);
        var m = [p[0] + sx * diag, p[1] + sy * diag];
        var e = [p[0] + dx, p[1] + dy];
        if (ady > adx) { m = [p[0], p[1] + dy]; }
        var leadD = 'M' + (p[0] + sx * 7 * (ady > adx ? 0 : 0.707)).toFixed(1) + ',' + (p[1] + sy * 7 * (ady > adx ? 1 : 0.707)).toFixed(1) + ' L' + m[0].toFixed(1) + ',' + m[1].toFixed(1) + ' L' + e[0].toFixed(1) + ',' + e[1].toFixed(1);
        var lp = el('path', { d: leadD, pathLength: 1 });
        gLeads.appendChild(lp);
        var g = el('g', {});
        g.appendChild(el('circle', { class: 'n-ring', cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 9 }));
        g.appendChild(el('circle', { class: 'n-dot', cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 4 }));
        gNodes.appendChild(g);
        var co = callouts[st.k];
        co.classList.toggle('is-left', sx < 0);
        // Phones: keep each callout inside the image by letting it wrap to the room it has.
        if (mobile) {
          var room = sx > 0 ? W - (e[0] + 10) - 18 : e[0] - 10 - 18;
          co.style.maxWidth = Math.round(clamp(room, 84, 170)) + 'px';
        } else co.style.maxWidth = '';
        var ch = co.offsetHeight || 60;
        if (sx > 0) { co.style.left = (e[0] + 10) + 'px'; co.style.right = 'auto'; }
        else { co.style.left = 'auto'; co.style.right = (W - e[0] + 10) + 'px'; }
        co.style.top = (e[1] - ch * 0.42) + 'px';
        return { frac: best / 240, lead: lp, node: g, co: co };
      });
      apply(progress);
    }

    function apply(v) {
      progress = v;
      gDots.style.opacity = clamp(v / 0.12, 0, 1);
      var rp = clamp((v - 0.06) / 0.84, 0, 1);
      route.style.strokeDashoffset = (routeLen * (1 - rp)).toFixed(1);
      nodes.forEach(function (n) {
        var on = rp >= n.frac - 0.004;
        n.lead.classList.toggle('is-on', on);
        n.node.classList.toggle('is-on', on);
        n.co.classList.toggle('is-on', on);
      });
      if (animate) img.style.transform = 'scale(' + (1.1 - 0.1 * v).toFixed(4) + ')';
    }

    var ro = window.ResizeObserver ? new ResizeObserver(function () { build(); }) : null;
    if (ro) ro.observe(media); else window.addEventListener('resize', build);
    build();

    var started = false;
    new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting || started) return;
      started = true;
      loadLand().then(function (l) { land = l; build(); }).catch(function () {});
    }, { rootMargin: '0px 0px 30% 0px' }).observe(media);

    if (!animate) return;
    var proxy = { v: 0 };
    var mm = gsap.matchMedia();
    mm.add({ desk: '(min-width: 901px)', mob: '(max-width: 900px)' }, function (ctx) {
      proxy.v = 0;
      if (ctx.conditions.desk) {
        gsap.to(proxy, {
          v: 1, ease: 'none',
          scrollTrigger: { trigger: '.journey__stage', start: 'center center', end: '+=110%', pin: true, scrub: 0.8, anticipatePin: 1 },
          onUpdate: function () { apply(proxy.v); }
        });
      } else {
        gsap.to(proxy, {
          v: 1, ease: 'none',
          scrollTrigger: { trigger: media, start: 'top 75%', end: 'bottom 45%', scrub: 0.8 },
          onUpdate: function () { apply(proxy.v); }
        });
      }
    });
  })();

  /* ---------------------------------------------------------------------
     Steps: hairline rules draw in as each step arrives
     --------------------------------------------------------------------- */
  if (animate) {
    $$('.step').forEach(function (s) {
      var rule = $('.step__rule', s);
      var no = $('.step__no', s);
      gsap.set(rule, { scaleX: 0 });
      gsap.set(no, { yPercent: 40, opacity: 0 });
      ST.create({
        trigger: s, start: 'top 82%', once: true,
        onEnter: function () {
          gsap.to(rule, { scaleX: 1, duration: 1.8, ease: 'expo.inOut' });
          gsap.to(no, { yPercent: 0, opacity: 1, duration: 1.4, ease: 'expo.out', delay: 0.3, clearProps: 'transform' });
        }
      });
    });

    /* Client content sections: a quiet rise as each arrives */
    $$('.belief__quote, .belief__body, .concierge__card, .concierge__text, .value, .house__inner').forEach(function (n) {
      gsap.fromTo(n, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: 'expo.out', clearProps: 'transform', scrollTrigger: { trigger: n, start: 'top 86%', once: true } });
    });

    /* Inner parallax on framed images */
    $$('.enquire__figure img').forEach(function (im) {
      gsap.fromTo(im, { yPercent: -14 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.fromTo('.spec__media img', { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.spec', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ---------------------------------------------------------------------
     Enquiry form (front end only)
     --------------------------------------------------------------------- */
  (function form() {
    var f = $('.form');
    if (!f) return;
    var err = $('.form__error', f);
    var thanks = $('.form__thanks');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = f.elements.name.value.trim();
      var email = f.elements.email;
      var emailOk = email.value.trim() !== '' && !(email.validity && email.validity.typeMismatch);
      if (!name || !emailOk) {
        err.hidden = false;
        (name ? email : f.elements.name).focus();
        return;
      }
      err.hidden = true;
      f.hidden = true;
      thanks.hidden = false;
      thanks.setAttribute('tabindex', '-1');
      thanks.focus();
      if (animate) gsap.fromTo(thanks, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'expo.out' });
    });
  })();

  /* ---------------------------------------------------------------------
     Magnetic buttons and the cursor (fine pointers only)
     --------------------------------------------------------------------- */
  if (fine && animate) {
    $$('.magnetic').forEach(function (b) {
      var inner = b.querySelector('span');
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        gsap.to(b, { x: dx * 0.28, y: dy * 0.32, duration: 0.8, ease: 'expo.out' });
        if (inner) gsap.to(inner, { x: dx * 0.12, y: dy * 0.12, duration: 0.8, ease: 'expo.out' });
      });
      b.addEventListener('mouseleave', function () {
        gsap.to(b, { x: 0, y: 0, duration: 1.1, ease: 'expo.out' });
        if (inner) gsap.to(inner, { x: 0, y: 0, duration: 1.1, ease: 'expo.out' });
      });
    });

    root.classList.add('has-cursor');
    var cur = $('.cursor');
    var ring = $('.cursor__ring', cur);
    var dot = $('.cursor__dot', cur);
    var label = $('.cursor__label', cur);
    var mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener('mouseleave', function () { cur.classList.add('is-hidden'); });
    document.addEventListener('mouseenter', function () { cur.classList.remove('is-hidden'); });
    document.addEventListener('mouseover', function (e) {
      var t = e.target;
      var lab = t.closest('[data-cursor]');
      var txt = lab ? lab.getAttribute('data-cursor') : '';
      cur.classList.toggle('is-label', !!txt);
      label.textContent = txt || '';
      cur.classList.toggle('is-link', !txt && !!t.closest('a, button, label.chip, input, textarea'));
      cur.classList.toggle('on-dark', !!t.closest('.journey__media, .enquire__panel, .hero__win'));
    });
    gsap.ticker.add(function () {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    });
  }

  /* ---------------------------------------------------------------------
     Start
     --------------------------------------------------------------------- */
  if (hasGSAP && root.classList.contains('is-preloading') && !reduce) {
    runPreloader();
  } else {
    root.classList.remove('is-preloading');
    if (window.__plSafety) clearTimeout(window.__plSafety);
    heroIntro();
  }
  window.addEventListener('load', function () { if (hasGSAP) ST.refresh(); });
})();
