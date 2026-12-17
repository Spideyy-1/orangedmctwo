/* Enchanting Sri Lanka itinerary page. All text is static HTML; this file only adds motion + the day rail state.
   Animates transform / opacity / clip-path / SVG stroke offset only. Reduced motion: no reveals, no parallax. */
(function () {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) root.classList.add('itn-js');
  window.itineraryPage = function () {
    const { $, $$ } = ODMC;
    const hero = $('.ih');
    const qs = new URLSearchParams(location.search), dest = qs.get('destination');
    if (dest && dest !== 'sri-lanka') { location.replace('itineraries.html?destination=' + encodeURIComponent(dest)); return; }
    if (qs.get('trip') || /^#day-\d+$/.test(location.hash)) setTimeout(() => { const t = document.querySelector(location.hash || '#itinerary') || document.getElementById('itinerary'); window.lenis ? window.lenis.scrollTo(t, { offset: -70 }) : t.scrollIntoView(); }, 450);
    $$('.hm').forEach((f, i) => f.style.setProperty('--i', i));
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in')));

    // Day rail: current day + progress; links scroll smoothly (Lenis when present)
    const days = $$('.dy'), links = $$('[data-rail]'), now = $('[data-rail-now]'), fill = $('[data-rail-fill]'), list = $('.rail__list');
    let cur = 0;
    const setDay = (n) => {
      if (n === cur) return; cur = n;
      links.forEach((a) => { const k = +a.dataset.rail; a.classList.toggle('is-active', k === n); a.classList.toggle('is-done', k < n); if (k === n) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
      days.forEach((d) => d.classList.toggle('is-active', +d.dataset.day === n));
      now.textContent = String(n).padStart(2, '0');
      const a = links[n - 1];
      if (a && list.scrollWidth > list.clientWidth) list.scrollTo({ left: a.offsetLeft - list.clientWidth / 2 + a.offsetWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
    };
    setDay(1);
    links.forEach((a) => a.addEventListener('click', (e) => {
      const t = document.getElementById('day-' + a.dataset.rail); if (!t) return;
      e.preventDefault(); const off = -(matchMedia('(min-width:1100px)').matches ? 90 : 70);
      if (window.lenis) window.lenis.scrollTo(t, { offset: off }); else window.scrollTo({ top: t.getBoundingClientRect().top + scrollY + off, behavior: reduced ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#day-' + a.dataset.rail);
      t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
    }));

    ODMC.afterMotion(() => {
      const G = window.gsap;
      // Rail state works without GSAP too (IntersectionObserver on a reading line)
      let tops = [];
      const measure = () => { tops = days.map((d) => d.getBoundingClientRect().top + scrollY); };
      const pick = () => { const y = scrollY + innerHeight * 0.5; let n = 1; tops.forEach((t, i) => { if (t <= y) n = i + 1; }); setDay(n); };
      measure(); pick();
      addEventListener('scroll', pick, { passive: true });
      addEventListener('resize', () => { measure(); pick(); });
      addEventListener('load', () => { measure(); pick(); });
      if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', () => { measure(); pick(); });
      if (!G || reduced) return;
      const it = $('.it__chapters');
      ScrollTrigger.create({ trigger: it, start: 'top 50%', end: 'bottom 50%', onUpdate: (s) => fill && fill.style.setProperty('--p', s.progress.toFixed(4)) });

      // Signature 2: the route draws itself as you read the route section; stops light in order
      const line = $('.rt__line'), stops = $$('.rt__stop');
      if (line) {
        G.set(line, { strokeDashoffset: 1 });
        G.to(line, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.rt', start: 'top 70%', end: 'bottom 70%', scrub: 0.6,
          onUpdate: (s) => stops.forEach((g, i) => g.classList.toggle('is-on', s.progress >= i / (stops.length - 1) - 0.02)) } });
      }
      // Signature 3: highlights rise and the outlined numerals fill as each crosses the reading line
      $$('.hl__item').forEach((li) => {
        G.from($('.hl__t', li), { yPercent: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 85%', once: true } });
        ScrollTrigger.create({ trigger: li, start: 'top 55%', end: 'bottom 45%', onToggle: (s) => { $('.hl__n', li).style.color = s.isActive ? 'var(--accent)' : ''; } });
      });
      // Rhythm bar grows in proportion
      G.from('.rx__bar i', { scaleX: 0, duration: 1.2, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.rx__bar', start: 'top 80%', once: true } });
      // Chapter openers: gentle image drift (desktop + tablet; none on phones)
      G.matchMedia().add('(min-width: 768px)', () => {
        const tw = $$('.ch__media img').map((img) => G.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.closest('.ch__open'), start: 'top bottom', end: 'bottom top', scrub: true } }));
        return () => tw.forEach((t) => { t.scrollTrigger && t.scrollTrigger.kill(); t.kill(); });
      });
      // Chapter plates slide up once (text is never hidden before the user gets there: starts from 30px, opacity .001 → 1 quickly)
      $$('.ch__plate').forEach((p) => G.from(p, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 92%', once: true } }));
    });
  };
})();
