# Motion adaptation matrix (for approval) — laptop / tablet / phone

Shared motion tokens (from reference): `ease.out = cubic-bezier(.215,.61,.355,1)` (GSAP `power2.out`),
`dur.base 0.5s`, `dur.reveal 0.7s`, `dur.hover 0.3s`, `dur.ui 0.15s`, hero interval 5s, Lenis lerp 0.1.

- **Smooth scroll** — Lenis lerp 0.1 + ScrollTrigger / native / native.
- **Header hide/show** — hide after 120px down, show on any up-scroll, 0.5s; same on all; Menu ≥48px.
- **Hero** — clip-path inset(100%→0) sweep 0.7s + scale 1.06→1, name swap y±22px (yPercent 100) 0.65s, 5s interval /
  same / same + swipe, `<picture>` portrait crops, 100svh, pause on hidden tab or swipe.
- **Story darkening** — per word scrubbed (top 80% → bottom 40%) / per word / per word, shorter (top 85% → center).
- **Globe** — 0.6°/s spin, list hover highlights marker, click flies / 0.3°/s, tap list or marker / same; drag, scroll and
  touch zoom off on touch, DPR ≤1.5, lazy-init near viewport, pause offscreen, static image without WebGL.
- **Atlas** — exact port (scroll parallax -7/+7%, segment bar) / port (caption fade before the bar, as source) /
  source phone layout (100svh scenes, `y proximity` snap as in source; we drop the source dock).
- **Accommodation list** — two flanking images 0.5s fade, others dim to 0.3 / smaller images inside gutters /
  tap expands inline (two staggered images + properties), tap again closes.
- **Testimonials** — 3s auto-advance, 0.8s move, pause on hover/focus/drag / swipe, autoplay stops after first touch /
  native scroll-snap, no autoplay.
- **Trade shows** — clean list on all three (cut-order item 1 pre-applied; 12 shows fit a list better).
- **Itineraries map** — country hover lights dots, quickTo Open label / first tap = highlight + anchored 48px Open pill,
  second tap opens / same + six chips, taller Asia crop; hit areas ≥44px.
- **Country A (route line)** — scrubbed stroke draw on all three, vertical layout on phone.
- **Country B (day-by-day)** — pinned horizontal / unpinned vertical, each day revealing in view / same.
- **Parallax** — ≤8% image drift / ≤4% / none.
- **Custom cursor / magnetic** — none (the reference has neither).
- **Menu** — fade 0.5s + link rise 0.7s with 0.05s stagger, focus trap / same / same, dvh, safe-area, links ≥56px.
- **Quiz** — split layout (image left, 432px column right) like the reference / centred column / single column,
  options ≥56px full width, Next fixed bottom with safe-area. Steps: 0.5s fade + 16px rise. Loading 1.8s.
- **Result grid** — 4 / 3 / 1 column of tall cards.
- **Banner video** — autoplay muted loop / same / same + playsinline, preload=metadata, poster; off under Data Saver/reduced.
- **Reduced motion** — no reveals, autoplay, spin, parallax or pinning; text simply dark.
