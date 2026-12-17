/* ==========================================================================
   Orange DMC — Section 6 ("Trade Shows") controller
   - Sticky SVG star chart (viewBox 0 0 930 608) with CSS sticky only
   - 12 real trade show rows from shows.js
   - scrollIndex / hoverIndex / activeIndex / progressIndex state model
   - 20x20px pointer hover ring + 4:5 floating photo card in ONE rAF loop
   - Collision guard so floating card never covers active city or tagline
   ========================================================================== */
(function () {
  'use strict';

  var M = window.ODMC_PLATE_MATH;
  var CFG = window.ODMC_TRADE_SHOWS;
  if (!M || !CFG || !CFG.shows || !CFG.shows.length) return;

  var SHOWS = CFG.shows;
  var N = SHOWS.length;
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var section = document.getElementById('tradeshows');
  if (!section) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var plateWrap = section.querySelector('[data-ts-plate]');
  var svgEl = section.querySelector('[data-ts-svg]');
  var listCol = section.querySelector('[data-ts-listcol]');
  var listEl = section.querySelector('[data-ts-list]');
  var ringEl = section.querySelector('[data-ts-ring]');
  var cardEl = section.querySelector('[data-ts-card]');
  var cardMedia = cardEl ? cardEl.querySelector('[data-ts-card-media]') : null;
  var cardCapNum = cardEl ? cardEl.querySelector('[data-ts-card-num]') : null;
  var cardCapCity = cardEl ? cardEl.querySelector('[data-ts-card-city]') : null;

  var scrollIndex = 0;
  var hoverIndex = null;
  var activeIndex = 0;
  var progressIndex = 0;

  var nowMs = Date.now();

  /* ------------------------------------------------------------------------
     1. Build Show List rows
     ------------------------------------------------------------------------ */
  var rowEls = [];
  var rowInnerEls = [];
  var rowTitleEls = [];
  var rowLineEls = [];
  var rowThumbEls = [];

  if (listEl) {
    listEl.innerHTML = '';
    SHOWS.forEach(function (s, i) {
      var li = document.createElement('li');
      li.className = 'ts-row';
      li.setAttribute('data-ts-index', String(i));
      li.setAttribute('data-ts-id', s.id);

      var endT = s.endDate ? new Date(s.endDate + 'T23:59:59').getTime() : NaN;
      if (!isNaN(endT) && endT < nowMs) li.classList.add('is-past');

      var inner = document.createElement(s.href ? 'a' : 'div');
      inner.className = 'ts-row__inner';
      if (s.href) inner.href = s.href;
      else inner.tabIndex = 0;

      var city = document.createElement('h3');
      city.className = 'ts-row__city';
      city.textContent = s.city;

      var coords = document.createElement('span');
      coords.className = 'ts-row__coords';
      coords.textContent = M.fmtCoords(s.lat, s.lng);
      coords.setAttribute('aria-label', M.fmtCoordsAria(s.lat, s.lng));

      var line = document.createElement('p');
      line.className = 'ts-row__line';
      line.textContent = s.line;

      var region = document.createElement('span');
      region.className = 'ts-row__region';
      region.textContent = s.region;

      var thumb = document.createElement('img');
      thumb.className = 'ts-row__thumb';
      thumb.alt = '';
      thumb.width = 88;
      thumb.height = 110;
      thumb.loading = 'lazy';
      thumb.decoding = 'async';
      thumb.src = s.image.src;

      inner.appendChild(city);
      inner.appendChild(coords);
      inner.appendChild(line);
      inner.appendChild(region);
      inner.appendChild(thumb);
      li.appendChild(inner);
      listEl.appendChild(li);

      rowEls.push(li);
      rowInnerEls.push(inner);
      rowTitleEls.push(city);
      rowLineEls.push(line);
      rowThumbEls.push(thumb);
    });
  }

  /* ------------------------------------------------------------------------
     2. Build SVG Plate (viewBox 0 0 930 608)
     ------------------------------------------------------------------------ */
  function svgNode(tag, attrs, parent) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          el.setAttribute(k, String(attrs[k]));
        }
      }
    }
    if (parent) parent.appendChild(el);
    return el;
  }

  var projectedPts = SHOWS.map(function (s) { return M.project(s.lng, s.lat); });
  var labelSlots = M.placeLabels(SHOWS);
  var stars = M.seededStars(SHOWS, labelSlots, 202612);

  var arcEls = [];        // i=1..N-1 -> { el, len, split: boolean }
  var markerGroups = [];  // per show: { plus, star }
  var labelGroups = [];   // per show: { textEl, chipEl, leaderEl, slot }
  var activeDotGroup = null;
  var activeDotCircle = null;
  var activeDotRing = null;
  var activeRipple = null;
  var guideLineX = null;
  var guideLineY = null;
  var lockTickTop = null;
  var lockTickBot = null;
  var lockTickLeft = null;
  var lockTickRight = null;
  var counterText = null;
  var labelsGroup = null;

  function buildPlateSvg() {
    if (!svgEl) return;
    svgEl.innerHTML = '';

    // Static group
    var gStatic = svgNode('g', { 'class': 'ts__static' }, svgEl);

    // Outer frame (930 x 608)
    svgNode('rect', {
      x: 0.5, y: 0.5, width: 929, height: 607,
      fill: 'none', stroke: 'currentColor', 'stroke-opacity': 0.24, 'stroke-width': 1,
      'vector-effect': 'non-scaling-stroke'
    }, gStatic);

    // 4 outside L-shaped corner brackets (~22 long, 2px)
    var brackets = [
      'M -6 16 L -6 -6 L 16 -6',
      'M 914 -6 L 936 -6 L 936 16',
      'M -6 592 L -6 614 L 16 614',
      'M 914 614 L 936 614 L 936 592'
    ];
    brackets.forEach(function (d) {
      svgNode('path', {
        d: d, fill: 'none', stroke: 'currentColor',
        'stroke-opacity': 0.78, 'stroke-width': 2,
        'vector-effect': 'non-scaling-stroke'
      }, gStatic);
    });

    // Chart box x: 15..915, y: 15..525 (900x510) with subtle lift
    svgNode('rect', {
      x: 15, y: 15, width: 900, height: 510,
      fill: 'rgba(255, 253, 252, 0.22)',
      stroke: 'currentColor', 'stroke-opacity': 0.18, 'stroke-width': 0.8,
      'vector-effect': 'non-scaling-stroke'
    }, gStatic);

    // Clip path for chart contents
    var defs = svgNode('defs', null, svgEl);
    var clip = svgNode('clipPath', { id: 'ts-chart-clip' }, defs);
    svgNode('rect', { x: 15, y: 15, width: 900, height: 510 }, clip);

    // Dotted graticule every 30 deg
    var gGrat = svgNode('g', { 'clip-path': 'url(#ts-chart-clip)' }, gStatic);
    for (var lng = -180; lng <= 180; lng += 30) {
      var px = M.project(lng, 0).x;
      svgNode('line', {
        x1: px.toFixed(1), y1: 15, x2: px.toFixed(1), y2: 525,
        stroke: 'currentColor', 'stroke-width': 0.6,
        'stroke-dasharray': '1.2 4',
        'stroke-opacity': lng === 0 ? 0.22 : 0.14,
        'vector-effect': 'non-scaling-stroke'
      }, gGrat);
    }
    for (var lat = -60; lat <= 60; lat += 30) {
      var py = M.project(0, lat).y;
      svgNode('line', {
        x1: 15, y1: py.toFixed(1), x2: 915, y2: py.toFixed(1),
        stroke: 'currentColor', 'stroke-width': 0.6,
        'stroke-dasharray': '1.2 4',
        'stroke-opacity': lat === 0 ? 0.26 : 0.14,
        'vector-effect': 'non-scaling-stroke'
      }, gGrat);
    }

    // Rulers on all 4 inner edges: major ticks every 30 deg (10 long), minor every 10 deg (5 long)
    for (var rl = -180; rl <= 180; rl += 10) {
      var rx = M.project(rl, 0).x;
      var majX = rl % 30 === 0;
      var lenX = majX ? 10 : 5;
      svgNode('line', { x1: rx.toFixed(1), y1: 15, x2: rx.toFixed(1), y2: 15 + lenX, stroke: 'currentColor', 'stroke-width': 0.7, 'stroke-opacity': majX ? 0.5 : 0.3 }, gStatic);
      svgNode('line', { x1: rx.toFixed(1), y1: 525, x2: rx.toFixed(1), y2: 525 - lenX, stroke: 'currentColor', 'stroke-width': 0.7, 'stroke-opacity': majX ? 0.5 : 0.3 }, gStatic);
    }
    for (var rla = -80; rla <= 80; rla += 10) {
      var ry = M.project(0, rla).y;
      var majY = rla % 30 === 0;
      var lenY = majY ? 10 : 5;
      svgNode('line', { x1: 15, y1: ry.toFixed(1), x2: 15 + lenY, y2: ry.toFixed(1), stroke: 'currentColor', 'stroke-width': 0.7, 'stroke-opacity': majY ? 0.5 : 0.3 }, gStatic);
      svgNode('line', { x1: 915, y1: ry.toFixed(1), x2: 915 - lenY, y2: ry.toFixed(1), stroke: 'currentColor', 'stroke-width': 0.7, 'stroke-opacity': majY ? 0.5 : 0.3 }, gStatic);
    }

    // Ecliptic sine curve
    svgNode('path', {
      d: M.eclipticPath(), fill: 'none', stroke: 'currentColor',
      'stroke-width': 1, 'stroke-opacity': 0.32, 'clip-path': 'url(#ts-chart-clip)',
      'vector-effect': 'non-scaling-stroke'
    }, gStatic);

    // Seeded stars
    var gStars = svgNode('g', { fill: 'currentColor', stroke: 'none', 'clip-path': 'url(#ts-chart-clip)' }, gStatic);
    stars.forEach(function (st) {
      svgNode('circle', { cx: st.x, cy: st.y, r: st.r, opacity: st.o }, gStars);
    });

    // Compass rose at (75, 464), ~40 across, N at (75, 433)
    var gComp = svgNode('g', { opacity: 0.72 }, gStatic);
    svgNode('circle', { cx: 75, cy: 464, r: 15, fill: 'none', stroke: 'currentColor', 'stroke-width': 0.7 }, gComp);
    svgNode('path', {
      d: 'M 75 444 L 78.4 460.6 L 95 464 L 78.4 467.4 L 75 484 L 71.6 467.4 L 55 464 L 71.6 460.6 Z',
      fill: 'none', stroke: 'currentColor', 'stroke-width': 0.9
    }, gComp);
    var nTxt = svgNode('text', {
      x: 75, y: 433, 'text-anchor': 'middle', fill: 'currentColor',
      'font-size': 10, 'font-weight': 500, 'letter-spacing': '0.1em'
    }, gComp);
    nTxt.textContent = 'N';

    // Caption row, baseline y=578
    var gCap = svgNode('g', { fill: 'currentColor' }, gStatic);
    var codeTxt = svgNode('text', {
      x: 15, y: 578, 'font-size': 12.5, 'font-weight': 500, 'letter-spacing': '0.22em'
    }, gCap);
    codeTxt.textContent = CFG.plateCode;

    svgNode('line', {
      x1: 154, y1: 573.5, x2: 200, y2: 573.5,
      stroke: 'currentColor', 'stroke-width': 0.9, 'stroke-opacity': 0.55
    }, gCap);

    var capTxt = svgNode('text', {
      x: 224, y: 578, 'class': 'ts__caption-text',
      'font-size': 13, 'font-weight': 400, opacity: 0.84
    }, gCap);
    capTxt.textContent = CFG.plateCaption;

    counterText = svgNode('text', {
      x: 915, y: 578, 'text-anchor': 'end',
      'font-size': 12.5, 'font-weight': 500, 'letter-spacing': '0.12em',
      style: 'font-variant-numeric: tabular-nums', opacity: 0.78
    }, gCap);
    counterText.textContent = '01 / ' + (N < 10 ? '0' : '') + N;

    /* ---- Dynamic layers ---- */
    var gDyn = svgNode('g', { 'clip-path': 'url(#ts-chart-clip)' }, svgEl);

    // P3: Ruler lock guides & ticks
    guideLineX = svgNode('line', {
      x1: 0, y1: 15, x2: 0, y2: 525,
      stroke: 'currentColor', 'stroke-width': 0.7, 'stroke-dasharray': '2 4',
      'stroke-opacity': 0.25, 'vector-effect': 'non-scaling-stroke'
    }, gDyn);
    guideLineY = svgNode('line', {
      x1: 15, y1: 0, x2: 915, y2: 0,
      stroke: 'currentColor', 'stroke-width': 0.7, 'stroke-dasharray': '2 4',
      'stroke-opacity': 0.25, 'vector-effect': 'non-scaling-stroke'
    }, gDyn);

    lockTickTop = svgNode('line', { x1: 0, y1: 15, x2: 0, y2: 29, stroke: 'var(--ts-accent)', 'stroke-width': 1.5 }, svgEl);
    lockTickBot = svgNode('line', { x1: 0, y1: 525, x2: 0, y2: 511, stroke: 'var(--ts-accent)', 'stroke-width': 1.5 }, svgEl);
    lockTickLeft = svgNode('line', { x1: 15, y1: 0, x2: 29, y2: 0, stroke: 'var(--ts-accent)', 'stroke-width': 1.5 }, svgEl);
    lockTickRight = svgNode('line', { x1: 915, y1: 0, x2: 901, y2: 0, stroke: 'var(--ts-accent)', 'stroke-width': 1.5 }, svgEl);

    // Great-circle joining arcs (i=1..N-1)
    arcEls = [null];
    for (var i = 1; i < N; i++) {
      var rawArc = M.arc(SHOWS[i - 1], SHOWS[i]);
      var polylines = M.splitProjectedArc(rawArc);
      var pathD = polylines.map(function (seg) {
        return seg.map(function (pt, idx) {
          return (idx === 0 ? 'M ' : ' L ') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1);
        }).join('');
      }).join(' ');

      var pEl = svgNode('path', { d: pathD, 'class': 'ts__arc' }, gDyn);
      var len = pEl.getTotalLength ? pEl.getTotalLength() : 0;
      pEl.style.strokeDasharray = String(len);
      pEl.style.strokeDashoffset = String(len);
      arcEls.push({ el: pEl, len: len });
    }

    // Markers (upcoming '+' and visited four-point star)
    markerGroups = [];
    for (var m = 0; m < N; m++) {
      var pt = projectedPts[m];
      var mg = svgNode('g', {
        transform: 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')'
      }, gDyn);

      var plus = svgNode('path', {
        'class': 'ts__marker-glyph',
        d: 'M -5 0 L 5 0 M 0 -5 L 0 5',
        fill: 'none', stroke: 'currentColor',
        'stroke-width': 1.1, 'stroke-opacity': 0.45,
        'vector-effect': 'non-scaling-stroke'
      }, mg);

      var star = svgNode('path', {
        'class': 'ts__marker-glyph',
        d: 'M 0 -7.5 L 1.7 -1.7 L 7.5 0 L 1.7 1.7 L 0 7.5 L -1.7 1.7 L -7.5 0 L -1.7 -1.7 Z',
        fill: 'currentColor', opacity: 0
      }, mg);

      markerGroups.push({ g: mg, plus: plus, star: star });
    }

    // Labels (placed deterministically via placeLabels)
    labelsGroup = svgNode('g', { 'class': 'ts__labels' }, gDyn);
    labelGroups = [];
    for (var l = 0; l < N; l++) {
      var slot = labelSlots[l];
      var lg = svgNode('g', null, labelsGroup);
      var leaderEl = null;
      if (slot.leader && !slot.sharedWith) {
        leaderEl = svgNode('line', {
          x1: slot.mx.toFixed(1), y1: slot.my.toFixed(1),
          x2: slot.x.toFixed(1), y2: (slot.y - 3).toFixed(1),
          stroke: 'currentColor', 'stroke-width': 0.5, 'stroke-opacity': 0.42
        }, lg);
      }

      var chipEl = null;
      if (slot.onDemand) {
        chipEl = svgNode('rect', {
          x: (slot.box.minX - 4).toFixed(1),
          y: (slot.box.minY - 2).toFixed(1),
          width: (slot.box.w + 8).toFixed(1),
          height: (slot.box.h + 4).toFixed(1),
          rx: 2,
          fill: 'var(--ts-bg)',
          opacity: 0
        }, lg);
      }

      var txt = svgNode('text', {
        x: slot.x.toFixed(1),
        y: slot.y.toFixed(1),
        'text-anchor': slot.anchor,
        'class': 'ts__label',
        fill: 'currentColor',
        'font-size': 11,
        opacity: slot.sharedWith || slot.onDemand ? 0 : 0.58
      }, lg);
      txt.textContent = slot.text;

      labelGroups.push({ g: lg, txt: txt, chip: chipEl, leader: leaderEl, slot: slot });
    }

    // Active dot + skin ring + ripple
    activeDotGroup = svgNode('g', {
      transform: 'translate(' + projectedPts[0].x.toFixed(1) + ' ' + projectedPts[0].y.toFixed(1) + ')'
    }, gDyn);
    activeRipple = svgNode('circle', {
      cx: 0, cy: 0, r: 4, 'class': 'ts__ripple'
    }, activeDotGroup);
    activeDotRing = svgNode('circle', {
      cx: 0, cy: 0, r: 5.5, fill: 'var(--ts-bg)', 'class': 'ts__active-dot'
    }, activeDotGroup);
    activeDotCircle = svgNode('circle', {
      cx: 0, cy: 0, r: 4, fill: 'var(--ts-accent)', 'class': 'ts__active-dot'
    }, activeDotGroup);
  }

  /* Scale SVG label font-size so rendered size never drops below 9px */
  function syncSvgFontScale() {
    if (!svgEl || !labelsGroup) return;
    var w = svgEl.getBoundingClientRect().width;
    if (!w) return;
    var scale = w / 930;
    var svgUnits = Math.max(9.5, 9.2 / scale);
    labelGroups.forEach(function (lg) {
      lg.txt.setAttribute('font-size', svgUnits.toFixed(2));
    });
  }

  /* ------------------------------------------------------------------------
     3. Active dot spring glide (omega=7) & Plate state sync
     ------------------------------------------------------------------------ */
  var dotState = {
    x: projectedPts[0].x,
    y: projectedPts[0].y,
    vx: 0,
    vy: 0,
    tx: projectedPts[0].x,
    ty: projectedPts[0].y,
    raf: 0,
    lastT: 0
  };

  function applyDotPosition(x, y) {
    if (activeDotGroup) activeDotGroup.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')');
    if (guideLineX) { guideLineX.setAttribute('x1', x.toFixed(2)); guideLineX.setAttribute('x2', x.toFixed(2)); }
    if (guideLineY) { guideLineY.setAttribute('y1', y.toFixed(2)); guideLineY.setAttribute('y2', y.toFixed(2)); }
    if (lockTickTop) { lockTickTop.setAttribute('x1', x.toFixed(2)); lockTickTop.setAttribute('x2', x.toFixed(2)); }
    if (lockTickBot) { lockTickBot.setAttribute('x1', x.toFixed(2)); lockTickBot.setAttribute('x2', x.toFixed(2)); }
    if (lockTickLeft) { lockTickLeft.setAttribute('y1', y.toFixed(2)); lockTickLeft.setAttribute('y2', y.toFixed(2)); }
    if (lockTickRight) { lockTickRight.setAttribute('y1', y.toFixed(2)); lockTickRight.setAttribute('y2', y.toFixed(2)); }
  }

  function stepDot(now) {
    dotState.raf = 0;
    var dt = dotState.lastT ? Math.min(0.05, (now - dotState.lastT) / 1000) : 0.016;
    dotState.lastT = now;

    var sx = M.spring(dotState.x, dotState.vx, dotState.tx, 7.0, dt);
    var sy = M.spring(dotState.y, dotState.vy, dotState.ty, 7.0, dt);
    dotState.x = sx.x; dotState.vx = sx.v;
    dotState.y = sy.x; dotState.vy = sy.v;

    applyDotPosition(dotState.x, dotState.y);

    if (Math.hypot(dotState.tx - dotState.x, dotState.ty - dotState.y) < 0.08 &&
        Math.hypot(dotState.vx, dotState.vy) < 0.2) {
      dotState.x = dotState.tx;
      dotState.y = dotState.ty;
      dotState.vx = dotState.vy = 0;
      applyDotPosition(dotState.x, dotState.y);
      return;
    }
    dotState.raf = requestAnimationFrame(stepDot);
  }

  function moveDotTo(idx, immediate) {
    var pt = projectedPts[idx];
    if (!pt) return;

    // Antimeridian crossfade check (> half chart width = 450 units)
    var jumpX = Math.abs(pt.x - dotState.x);
    if (reduce || immediate || jumpX > 450) {
      if (dotState.raf) { cancelAnimationFrame(dotState.raf); dotState.raf = 0; }
      if (!reduce && !immediate && activeDotCircle && activeDotRing && jumpX > 450) {
        activeDotCircle.style.opacity = '0';
        activeDotRing.style.opacity = '0';
        window.setTimeout(function () {
          dotState.x = dotState.tx = pt.x;
          dotState.y = dotState.ty = pt.y;
          dotState.vx = dotState.vy = 0;
          applyDotPosition(pt.x, pt.y);
          activeDotCircle.style.opacity = '1';
          activeDotRing.style.opacity = '1';
        }, 160);
      } else {
        dotState.x = dotState.tx = pt.x;
        dotState.y = dotState.ty = pt.y;
        dotState.vx = dotState.vy = 0;
        applyDotPosition(pt.x, pt.y);
      }
      return;
    }

    dotState.tx = pt.x;
    dotState.ty = pt.y;
    if (!dotState.raf) {
      dotState.lastT = performance.now();
      dotState.raf = requestAnimationFrame(stepDot);
    }
  }

  function syncPlateState() {
    // 1. Paths (driven solely by progressIndex = scrollIndex)
    for (var i = 1; i < arcEls.length; i++) {
      var a = arcEls[i];
      if (!a) continue;
      a.el.style.strokeDashoffset = (i <= progressIndex) ? '0' : String(a.len);
    }

    // 2. Markers & labels
    var activeShow = SHOWS[activeIndex];
    var activeCoordKey = activeShow ? activeShow.lat.toFixed(2) + ',' + activeShow.lng.toFixed(2) : '';

    for (var m = 0; m < N; m++) {
      var mg = markerGroups[m];
      var isActive = m === activeIndex;
      var isVisited = m <= progressIndex;

      if (mg) {
        if (isActive) {
          mg.plus.style.opacity = '0';
          mg.plus.style.transform = 'scale(0)';
          mg.star.style.opacity = '0';
          mg.star.style.transform = 'scale(0)';
        } else if (isVisited) {
          mg.plus.style.opacity = '0';
          mg.plus.style.transform = 'scale(0)';
          mg.star.style.opacity = '0.92';
          mg.star.style.transform = 'scale(1)';
        } else {
          mg.plus.style.opacity = '1';
          mg.plus.style.transform = 'scale(1)';
          mg.star.style.opacity = '0';
          mg.star.style.transform = 'scale(0)';
        }
      }

      var lg = labelGroups[m];
      if (lg) {
        var s = SHOWS[m];
        var sameCityAsActive = (s.lat.toFixed(2) + ',' + s.lng.toFixed(2)) === activeCoordKey;
        if (lg.slot.sharedWith) {
          lg.txt.style.opacity = '0';
        } else if (lg.slot.onDemand) {
          var showDemand = isActive || sameCityAsActive;
          lg.txt.style.opacity = showDemand ? '1' : '0';
          if (lg.chip) lg.chip.setAttribute('opacity', showDemand ? '0.92' : '0');
        } else {
          lg.txt.style.opacity = (isActive || sameCityAsActive) ? '1' : isVisited ? '0.90' : '0.58';
        }
      }
    }

    if (counterText) {
      var idxStr = (activeIndex < 9 ? '0' : '') + (activeIndex + 1);
      counterText.textContent = idxStr + ' / ' + (N < 10 ? '0' : '') + N;
    }

    moveDotTo(activeIndex, false);
  }

  function syncRowClasses() {
    for (var i = 0; i < N; i++) {
      rowEls[i].classList.toggle('is-active', i === activeIndex);
      rowEls[i].classList.toggle('is-scroll-active', i === scrollIndex);
      rowEls[i].classList.toggle('is-card-active', i === cardOwnerIdx);
    }
  }

  function setIndices(nextScroll, nextHover) {
    if (nextScroll !== undefined) scrollIndex = nextScroll;
    if (nextHover !== undefined) hoverIndex = nextHover;
    progressIndex = scrollIndex;
    var nextActive = hoverIndex !== null ? hoverIndex : scrollIndex;
    var changed = nextActive !== activeIndex || nextScroll !== undefined;
    activeIndex = nextActive;
    syncRowClasses();
    if (changed) syncPlateState();
  }

  /* ------------------------------------------------------------------------
     4. Row top cache & sticky bottom padding (§4 & §7)
     ------------------------------------------------------------------------ */
  var cachedRowTops = [];
  var headerHeight = 64;

  function recomputeLayoutCache() {
    var menuBtn = document.querySelector('.menu-btn');
    headerHeight = menuBtn ? Math.max(56, menuBtn.getBoundingClientRect().bottom) : 64;
    section.style.setProperty('--header-h', Math.round(headerHeight) + 'px');

    if (listCol && plateWrap) {
      var isSingleCol = window.innerWidth < 900;
      if (isSingleCol) {
        listCol.style.paddingBottom = '24px';
      } else {
        var stickyTop = parseFloat(getComputedStyle(plateWrap).top) || (headerHeight + 36);
        var plateH = plateWrap.getBoundingClientRect().height || 400;
        var lastH = rowEls[N - 1] ? rowEls[N - 1].getBoundingClientRect().height : 136;
        /* Keep the star-chart pinned for the whole list. Without bottom padding
           the sticky containing block ends at the last row, so the plate
           detaches ("keeps moving along with the cities" / "settles down at the
           bottom") as Berlin arrives. Pad the list so the plate stays pinned
           until the final row scrolls up near the top of the viewport. */
        var holdUntil = 0.10 * window.innerHeight;
        var needBottom = Math.max(24, stickyTop + plateH - lastH - holdUntil);
        listCol.style.paddingBottom = Math.round(needBottom) + 'px';
      }
    }

    cachedRowTops = rowEls.map(function (el) {
      return el.getBoundingClientRect().top + window.scrollY;
    });

    syncSvgFontScale();
    updateScrollIndex();
  }

  function updateScrollIndex() {
    if (!cachedRowTops.length) return;
    var triggerY = window.scrollY + 0.55 * window.innerHeight;
    var idx = 0;
    for (var i = 0; i < cachedRowTops.length; i++) {
      if (cachedRowTops[i] <= triggerY) idx = i;
    }
    if (idx !== scrollIndex) {
      setIndices(idx, hoverIndex);
    }
  }

  /* ------------------------------------------------------------------------
     5. Hover Ring (20x20) + Floating Photo Card (ONE shared rAF loop)
     ------------------------------------------------------------------------ */
  var ptr = { x: -200, y: -200, inside: false, pressed: false };
  var ring = { x: -200, y: -200, scale: 0, targetScale: 0 };
  var card = { x: -200, y: -200, tilt: 0, visible: false, docked: false, dockRow: -1 };
  var cardOwnerIdx = -1;
  var currentPhotoIdx = -1;
  var photoIntentTimer = 0;
  var uiRaf = 0;
  var uiLastT = 0;
  var prefetched = false;

  function prefetchShowImages() {
    if (prefetched) return;
    prefetched = true;
    var run = function () {
      SHOWS.forEach(function (s) {
        var im = new Image();
        im.src = s.image.src;
        if (im.decode) im.decode().catch(function () {});
      });
    };
    if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 1500 });
    else window.setTimeout(run, 150);
  }

  function swapCardPhoto(idx) {
    if (!cardEl || !cardMedia || idx < 0 || idx >= N) return;
    if (idx === currentPhotoIdx) return;
    currentPhotoIdx = idx;
    cardOwnerIdx = idx;
    syncRowClasses();

    var s = SHOWS[idx];
    if (cardCapNum) cardCapNum.textContent = 'FIG. ' + (idx < 9 ? '0' : '') + (idx + 1);
    if (cardCapCity) cardCapCity.textContent = s.city;

    var layer = document.createElement('div');
    layer.className = reduce ? 'ts-card__layer' : 'ts-card__layer is-wiping';
    if (s.image.lqip) layer.style.backgroundImage = 'url("' + s.image.lqip + '")';

    var img = document.createElement('img');
    img.alt = '';
    img.width = s.image.width;
    img.height = s.image.height;
    img.decoding = 'async';
    img.src = s.image.src;
    if (img.decode) img.decode().catch(function () {});

    layer.appendChild(img);
    cardMedia.appendChild(layer);

    // Keep at most 2 buffered layers (old underneath, new wiping on top)
    while (cardMedia.children.length > 2) {
      cardMedia.removeChild(cardMedia.firstElementChild);
    }
  }

  function computeFloatingTarget(rowIdx, px, py) {
    if (!cardEl) return { x: px + 36, y: py, docked: false };
    var cw = cardEl.offsetWidth || 220;
    var ch = cw * 1.25 + 24;
    var rowRect = rowEls[rowIdx] ? rowEls[rowIdx].getBoundingClientRect() : null;
    var titleRect = rowTitleEls[rowIdx] ? rowTitleEls[rowIdx].getBoundingClientRect() : null;
    var lineRect = rowLineEls[rowIdx] ? rowLineEls[rowIdx].getBoundingClientRect() : null;

    var textRight = Math.max(
      titleRect ? titleRect.right : 0,
      lineRect ? lineRect.right : 0
    );
    var minSafeX = textRight + 24;
    var maxX = window.innerWidth - cw - 12;

    if (rowRect && minSafeX <= maxX) {
      // Float beside pointer, clamped right of title/tagline & within viewport
      var tx = Math.max(minSafeX, Math.min(maxX, px + 36));
      var ty = Math.max(headerHeight + 12, Math.min(window.innerHeight - ch - 12, py - ch * 0.5));
      return { x: tx, y: ty, docked: false };
    }

    // No room to float safely beside text -> dock cleanly on row's right zone
    var dockX = rowRect ? Math.min(maxX, rowRect.right - cw) : maxX;
    var dockY = rowRect ? Math.max(headerHeight + 12, Math.min(window.innerHeight - ch - 12, rowRect.top + (rowRect.height - ch) * 0.5)) : py;
    return { x: dockX, y: dockY, docked: true };
  }

  function stepUiLoop(now) {
    uiRaf = 0;
    var dt = uiLastT ? Math.min(0.05, (now - uiLastT) / 1000) : 0.016;
    uiLastT = now;

    if (ringEl) {
      if (reduce) {
        ring.x = ptr.x;
        ring.y = ptr.y;
        ring.scale = ring.targetScale;
      } else {
        ring.x = M.smooth(ring.x, ptr.x, 0.35, dt);
        ring.y = M.smooth(ring.y, ptr.y, 0.35, dt);
        var scaleK = ring.targetScale > ring.scale ? 0.24 : 0.32;
        ring.scale = M.smooth(ring.scale, ring.targetScale, scaleK, dt);
      }
      ringEl.style.transform = 'translate3d(' + ring.x.toFixed(1) + 'px,' + ring.y.toFixed(1) + 'px,0) scale(' + ring.scale.toFixed(3) + ')';
    }

    if (cardEl && (card.visible || card.docked)) {
      var targetIdx = hoverIndex !== null ? hoverIndex : card.dockRow;
      if (targetIdx >= 0) {
        var tgt = card.docked
          ? computeDockedTarget(targetIdx)
          : computeFloatingTarget(targetIdx, ptr.x, ptr.y);

        if (reduce || card.docked) {
          card.x = tgt.x;
          card.y = tgt.y;
          card.tilt = 0;
        } else {
          var prevX = card.x;
          card.x = M.smooth(card.x, tgt.x, 0.12, dt);
          card.y = M.smooth(card.y, tgt.y, 0.12, dt);
          var vx = (card.x - prevX) / Math.max(0.008, dt);
          var targetTilt = Math.max(-4, Math.min(4, vx * 0.015));
          card.tilt = M.smooth(card.tilt, targetTilt, 0.14, dt);
        }
        cardEl.style.transform = 'translate3d(' + card.x.toFixed(1) + 'px,' + card.y.toFixed(1) + 'px,0) rotate(' + card.tilt.toFixed(2) + 'deg)';
      }
    }

    var ringActive = ptr.inside || ring.scale > 0.02;
    if (ringActive || (card.visible && !card.docked && !reduce)) {
      uiRaf = requestAnimationFrame(stepUiLoop);
    }
  }

  function computeDockedTarget(rowIdx) {
    var cw = cardEl ? cardEl.offsetWidth || 220 : 220;
    var ch = cw * 1.25 + 24;
    var rowRect = rowEls[rowIdx] ? rowEls[rowIdx].getBoundingClientRect() : null;
    var maxX = window.innerWidth - cw - 12;
    var dockX = rowRect ? Math.min(maxX, rowRect.right - cw) : maxX;
    var dockY = rowRect ? Math.max(headerHeight + 12, Math.min(window.innerHeight - ch - 12, rowRect.top + (rowRect.height - ch) * 0.5)) : 120;
    return { x: dockX, y: dockY, docked: true };
  }

  function startUiLoop() {
    if (!uiRaf) {
      uiLastT = performance.now();
      uiRaf = requestAnimationFrame(stepUiLoop);
    }
  }

  function showCardFor(idx, docked) {
    if (!cardEl) return;
    card.docked = !!docked;
    card.dockRow = idx;
    if (!card.visible) {
      var initPos = docked ? computeDockedTarget(idx) : computeFloatingTarget(idx, ptr.x, ptr.y);
      card.x = initPos.x;
      card.y = initPos.y;
      card.tilt = 0;
    }
    card.visible = true;
    cardEl.classList.add('is-visible');
    swapCardPhoto(idx);
    startUiLoop();
  }

  function hideCard() {
    window.clearTimeout(photoIntentTimer);
    card.visible = false;
    card.docked = false;
    card.dockRow = -1;
    cardOwnerIdx = -1;
    syncRowClasses();
    if (cardEl) cardEl.classList.remove('is-visible');
  }

  function leaveHoverState() {
    ptr.inside = false;
    ring.targetScale = 0;
    if (listEl) listEl.classList.remove('has-ring');
    if (ringEl) ringEl.classList.remove('is-visible');
    if (hoverIndex !== null) {
      setIndices(undefined, null);
    }
    hideCard();
    startUiLoop();
  }

  /* Pointer & Keyboard handlers on list */
  if (listEl) {
    if (finePointer) {
      listEl.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        ptr.inside = true;
        ptr.x = e.clientX;
        ptr.y = e.clientY;
        ring.x = e.clientX;
        ring.y = e.clientY;
        ring.targetScale = 1;
        listEl.classList.add('has-ring');
        if (ringEl) ringEl.classList.add('is-visible');
        prefetchShowImages();
        startUiLoop();
      });

      listEl.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        ptr.inside = true;
        ptr.x = e.clientX;
        ptr.y = e.clientY;
        ring.targetScale = ptr.pressed ? 0.85 : 1;
        listEl.classList.add('has-ring');
        if (ringEl) ringEl.classList.add('is-visible');

        var row = e.target.closest ? e.target.closest('.ts-row') : null;
        if (!row) return;
        var idx = parseInt(row.getAttribute('data-ts-index'), 10);
        if (isNaN(idx)) return;

        if (idx !== hoverIndex) {
          // Rule & map dot update immediately (0ms)
          setIndices(undefined, idx);
          // Photo swaps after 60ms hover intent (or immediately if card not yet open)
          window.clearTimeout(photoIntentTimer);
          if (!card.visible) {
            showCardFor(idx, false);
          } else {
            photoIntentTimer = window.setTimeout(function () {
              showCardFor(idx, false);
            }, 60);
          }
        }
        startUiLoop();
      });

      listEl.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        ptr.pressed = true;
        ring.targetScale = 0.85;
        startUiLoop();
      });
      window.addEventListener('pointerup', function () {
        if (ptr.pressed) {
          ptr.pressed = false;
          if (ptr.inside) ring.targetScale = 1;
        }
      });

      listEl.addEventListener('pointerleave', leaveHoverState);
    }

    // Keyboard focus: active row + docked static card, no ring
    rowInnerEls.forEach(function (inner, idx) {
      inner.addEventListener('focus', function () {
        if (finePointer && !ptr.inside) {
          setIndices(undefined, idx);
          showCardFor(idx, true);
        } else if (!finePointer) {
          setIndices(idx, null);
        }
      });
      inner.addEventListener('blur', function () {
        if (card.docked && card.dockRow === idx) {
          setIndices(undefined, null);
          hideCard();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Scroll listener (passive, rAF-throttled) & Observers
     ------------------------------------------------------------------------ */
  var scrollRaf = 0;
  window.addEventListener('scroll', function () {
    if (ptr.inside) {
      // Two-finger / trackpad scroll (iPad): the pointer stays parked over the
      // list while the rows move beneath it. Keep the hover ring + floating
      // photo visible and re-resolve the row now under the pointer.
      var under = document.elementFromPoint ? document.elementFromPoint(ptr.x, ptr.y) : null;
      var rowUnder = under && under.closest ? under.closest('.ts-row') : null;
      if (rowUnder) {
        var idxUnder = parseInt(rowUnder.getAttribute('data-ts-index'), 10);
        if (!isNaN(idxUnder) && idxUnder !== hoverIndex) setIndices(undefined, idxUnder);
        /* Swap the photo whenever the row under the parked pointer changes.
           Previously this only ran while the card was hidden, so once a photo
           was on screen it never swapped (stuck on Helsinki while Moscow and
           Berlin scrolled past) and fast/smooth scrolling made it worse.
           swapCardPhoto() already no-ops when the index is unchanged. */
        if (!isNaN(idxUnder) && idxUnder !== card.dockRow) showCardFor(idxUnder, false);
      }
      startUiLoop();
    } else if (hoverIndex !== null || card.visible) {
      // Pointer has left the list: scroll-driven state takes over.
      setIndices(undefined, null);
      hideCard();
    }
    if (!scrollRaf) {
      scrollRaf = requestAnimationFrame(function () {
        scrollRaf = 0;
        updateScrollIndex();
      });
    }
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && uiRaf) {
      cancelAnimationFrame(uiRaf);
      uiRaf = 0;
    }
  });

  if (window.IntersectionObserver) {
    var ioPre = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        prefetchShowImages();
        ioPre.disconnect();
      }
    }, { rootMargin: '800px 0px' });
    ioPre.observe(section);
  }

  /* ------------------------------------------------------------------------
     7. Boot & Font/Resize sync
     ------------------------------------------------------------------------ */
  buildPlateSvg();
  syncPlateState();
  syncRowClasses();
  moveDotTo(0, true);
  recomputeLayoutCache();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (labelsGroup) labelsGroup.classList.add('is-ready');
      recomputeLayoutCache();
    });
  } else if (labelsGroup) {
    labelsGroup.classList.add('is-ready');
  }

  if (window.ResizeObserver) {
    var roT = 0;
    new ResizeObserver(function () {
      cancelAnimationFrame(roT);
      roT = requestAnimationFrame(recomputeLayoutCache);
    }).observe(section);
  } else {
    window.addEventListener('resize', recomputeLayoutCache);
  }

  window.ODMC_TRADE_SHOWS_API = {
    getState: function () { return { scrollIndex: scrollIndex, hoverIndex: hoverIndex, activeIndex: activeIndex, progressIndex: progressIndex }; },
    getProjected: function (idx) { return projectedPts[idx]; },
    getLabels: function () { return labelSlots; },
    getStars: function () { return stars; }
  };
})();
