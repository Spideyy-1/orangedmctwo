# Primary reference — measured numbers (Phase 1)

Measured 2026-12-17 with `research/observe.mjs` (Playwright-core + local Chrome). Raw data in
`observe.json` / `observe-pass1.json` (numbers only). ~20 page loads total, sequential.
Nothing from the reference is copied into the project; these are proportions and timings only.

## Tech observed
- Smooth scroll: Lenis (`html.lenis`). No GSAP global exposed (likely bundled or CSS transitions).
- One wheel notch (300px) settles in ~1.0s: 54px @0ms, 226 @200, 278 @400, 293 @600, 298 @800, 300 @1000
  → exponential lerp ≈ 0.1/frame (Lenis default `lerp: 0.1`). **Contract: Lenis lerp 0.1, wheelMultiplier 1.**
- Site-wide transition set (dominant): **0.5s cubic-bezier(0.215,0.61,0.355,1)** (= easeOutCubic ≈ GSAP `power2.out`)
  on opacity, colour, transform, clip-path. Secondary: 0.4s same curve (transform), 0.6s same curve (height accordions),
  0.15s / 0.3s `cubic-bezier(0.4,0,0.2,1)` for small UI (option hover, buttons).

## Type (computed px; same family for all levels, weight 400, no uppercase except labels)
| level | 1440 desk | 1024 tab | 390 phone | ratio to body (desk) |
|---|---|---|---|---|
| display h1 (stay title, quiz H1) | 100 / lh 1.10 / ls -0.02em | — | 40 / 1.10 / -0.02em | 7.1 |
| h2 section (accom list items, section titles) | 48 / 1.10 | 34 / 1.10 | 32 / 1.10 | 3.4 |
| h3 / hero caption name | 24 / 1.10 | 17 | 20 / 1.10 | 1.7 |
| body / UI | 14 / 1.10 | — | 14 | 1 |
| label (eyebrow, caps) | ~10–11 caps | — | ~10 | 0.75 |
Root scales with viewport between 1024 and 1440 (1024 values ≈ 0.71× desk). Phone has a separate fixed scale.

## Layout
- Gutter 20px both sides at all widths (phone 10–20px). Full-bleed sections, no max container on desktop.
- Home desk (vh=900, doc 6992px ≈ 7.8vh): hero 1.0vh → story 0.87vh (pad 275/275) → find-your-stay 0.86vh
  → accommodation list 1.06vh (pad 140/180) → category row 0.69vh (pad 66/130) → mood teaser 1.07vh full-bleed
  → stories 0.88vh (pad 95/147) → shop 0.88vh (pad 64/194) → footer 0.47vh (pad 60/20).
- Home phone (vh=844, doc ≈ 7.1vh): same order; paddings 100/100, 40/0, 100/94, 80/130, 60/135, 60/60.
- **Section padding contract:** desktop 64–275px (typical 130–180 bottom), phone 60–100px.
- Hero images 1440×900 (cover, ratio = viewport); phone 390×844 portrait crop.
- Quiz intro images 453×680 (2:3 portrait) and 202×251 (4:5) on desk; phone 367×550.
- Stay hero image 1440×853 (1.69) after a 1.45vh text header (H1 centred, location label above, CTA below).

## Motion (measured)
- **Header:** fixed, 48px tall, did NOT hide on scroll at any viewport (top stayed 0 for y 0→1000→700).
  Brief requires hide/show by direction → we keep the brief's behaviour; noted as a deviation.
- **Hero slider:** autoplay **interval 5.0s** (changes at 2.06s and 7.08s). Transition is an **opacity cross-fade
  ~0.7s** on the image; caption name moves **y 0 → -22px, opacity 1 → 0** (out) and **y +22px → 0, 0 → 1** (in),
  overlapping, ~0.65s, easeOutCubic. Caption = name (24px) + place line (14px) left-middle at x=20.
  No clip-path observed → our brief's clip-path sweep is kept (brief rule) using the measured 0.7s / 5s timing.
  Phone: same, plus a thin vertical progress line on the right edge.
- **Menu:** full-screen overlay; ~17 animations start at once and finish by ~1.2s (staggered link rise);
  overlay has a search pill, "Find your stay" grouped columns (label 10px caps + 24px links).
- **Accommodation list:** 11 centred items, 48px/1.1 (phone 32px). Inactive colour grey (~#888), active dark;
  dims via colour, not opacity. Hover shows images flanking: left image at x=20, 453×558 (≈4:5), a second
  smaller 335×255 image; images appear instantly (no fade measured in 1s window → ≤0.5s transition).
- **Category row:** horizontal row, first card inset from left gutter ~600px on desk (starts at text column),
  cards ~313px wide, runs off right edge.
- **Quiz:** desk = split layout: left half image, right column 432px; "1/5" counter 14px, question h3 24px,
  five option boxes 432×61 (1px border, centred 14px text, 0.15s hover), Next button 188×60 filled, disabled grey.
  Phone = single column, options 370×58, full width. Step change: no measurable transform; content swap.
  Loading line duration: **not reliably measured** (the phrase also exists in the menu header) → use 1.8s.
- **Stay page:** h1 100px centred, location caps label above, "● link" CTA below; full-bleed image; then fact grid,
  editorial copy, numbered tips; section paddings 115–230px.

## Not observed / limits
- Story paragraph scroll-darkening could not be isolated (selector found nothing) — follow brief values.
- Per-element easing of JS-driven tweens (no `document.getAnimations()` for rAF tweens).
- Header hide threshold (no hide). Cursor: default (no custom cursor seen) → no custom cursor/magnetic buttons.
- 768×1024 pass: page loaded but home probes timed out on first pass; tablet values interpolated from 1024.
