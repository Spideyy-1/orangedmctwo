# Handoff (read first when resuming Phase 2)

Status: **Phase 1 complete, awaiting "approved".** No site HTML/CSS/JS written in this pass.
Existing `index.html`, `css/`, `js/`, `quiz/`, `data/*.js` are from an earlier build (older brief); Phase 2 will
replace them per brief v2 (ask before deleting).

## Files
- `research/primary-reference.md` — measured numbers (type, layout, motion) → feed `spec/contract.json`.
- `research/observe.mjs`, `observe.json`, `observe-pass1.json` — script + raw numbers. Uses `playwright-core` +
  local Chrome (`channel:'chrome'`); Chromium download fails (corporate TLS). npm needs `--cafile=/tmp/sysca.pem`.
- `research/ref-shots/` — 8 private screenshots. **Git-ignore; delete before delivery.**
- `research/reference/atlas/` and `research/reference/boutique/` — our own pages' HTML, CSS, JS (+ `land-110m.json`).
- `research/images.md`, `research/adaptation-matrix.md`, `spec/budget.md`.
- `research/accommodation.txt`, `research/itineries.txt` — PDF text dumps (do not re-read the PDFs).
- `data/accommodation.json` (9 types + 147 properties by destination), `data/testimonials.json` (14),
  `data/trade.json` (12 shows), `data/itineraries.json` (EMPTY — see below).

## Brand (from orangedmc.com live CSS; no brand PDF supplied)
Colours: orange `#F58220` (logo/accent), dark brown `#402021` (secondary/ink), text brown `#684837`,
sand `#D3B59D` (accent), light sand `#DCC7B6`, stone `#E1D4CB`, white. Fonts on live site: "saudagar"
(display/headings; FR fallback Cormorant Garamond), "messinaSans" (body/UI, 300/400/600), "caltonScript" (script accent).
Brief says Noto Serif Display for display → open question. Logo SVGs in `assets/img/orange-dmc/`.

## Our two sections
- **Atlas** (option-3-atlas "Places we are drawn to"): sticky segment bar (title + 6 progress segments) over six
  100svh full-bleed scenes; image parallax yPercent -7→7 scrubbed, caption y 60→-30; bottom gradient; caption grid:
  region 14px, name clamp(58px,10.5vw,176px), line, right column coords + live local time + pill "Plan this with us" (44px).
  ≤1100px captions fade before bar; ≤760px single column, name clamp(54px,15vw,76px), touch `scroll-snap y proximity`.
  Built with plain DOM + GSAP 3.13/ScrollTrigger + Lenis 1.1.20 (no canvas). Segment click scrolls to scene.
- **Dotted map** (option-6-boutique "where"): canvas dots from Natural Earth land-110m (topojson-client), 0.5° grid in
  3 LOD levels, dot colour rgb(113,116,87) α0.82, r 1.15–1.8, graticule hairlines; region tabs (world, Asia, …) fly the
  camera 1.7s expo.inOut; pins = 44px buttons with an 11px dot + pulse ring; hover (110ms delay) / click opens a card with a
  leader line (stroke draw 0.7s power3.inOut, card clip reveal 1.0s expo.out, img scale 1.18→1 1.6s).
  Frame aspect 2.3:1 desk, 1:0.92 phone (card drops below the map). Starts on "Asia" below 901px.
  For us: Asia view, **country-level highlighting** (needs a countries topojson; `assets/data/countries-50m.json` exists
  locally — check licence/source) + Open label, per brief §11.1.

## Decisions so far
- Trade shows = list layout. No custom cursor (the reference has none). Header hides on scroll (brief) even though the reference's doesn't.
- Hero timing from the reference (5s, 0.7s), clip-path sweep from the brief.
- Globe needs a Mapbox token from the client.

## Proposed rewrites (closeness check, pending approval)
- Teaser: "Every journey starts as a feeling. Answer five quick questions and we'll show you the journeys that fit the way you want to travel right now."
- Quiz intro: "Tell us how you like to travel, from the pace of your days to where you rest at night, and we'll suggest Orange DMC journeys made for your mood."
- Loading line: "Finding the journeys that suit you"

## User answers (2026-12-17) — authoritative
1. Itineraries: build only ONE itineraries page for this initial design (the map page `itineraries.html`), using the
   existing PDF content as reference. No six country pages yet; map clicks go to that one page / anchors (confirm at approval).
2. Fonts + colours from `Orange DMC Brand Guidelines.pdf` (project root):
   - Fonts: **Noto Serif Display** (display), **Open Sauce One** (body/UI; local woff2 in assets/fonts), **Pinyon Script** (accent).
   - Palette: primary accent `#EA672D`, neutral `#F5F1E5`, neutral `#1B1C1B`, secondary `#A6D6D8`, tertiary `#702006`.
     Logo colours `#F5821F`, `#919396`, `#FFFDFC`.
   - Logo rules: no rotate/crop/recolour; secondary logo for small spaces (website); primary not on dark bg (use white/variant);
     PDF says min 125×125px vs brief's 70×70px → conflict, ask.
   - Brand lines: "Luxury is in the Experience"; "Authentic Travel · Exceptional Service · Trusted Experts".
4. Mapbox public token supplied by user (put in one config const in app.js).
5. Indochina = Vietnam, Cambodia, Laos.
6. Stock stand-ins approved (credit in credits.md, `data-placeholder-stock`).
7. Accommodation: show only 2 property names per type.
8. Trade shows: keep all as listed.
9. Replace old build files.
10. Video: compressed to `assets/video/orange-home-1280.mp4` + poster (ffmpeg, if succeeded).
Rewrites + motion matrix: not explicitly answered → confirm at approval.

## User answers round 2 (authoritative)
- Itinerary source: `PDFS/itineries_details.pdf` (copied from Desktop/84) = ONE itinerary, "Enchanting Sri Lanka"
  (10D/9N, Negombo-Sigiriya-Kandy-Hatton-Weligama, 5 hotels, 10 days, highlights, rhythm share 15/20/65%).
  Extracted to `data/itineraries.json`. Text dump: `research/itinerary-details.txt`.
- Build ONE itinerary detail page only (sample design) = `country.html?destination=sri-lanka` showing Enchanting Sri Lanka.
  Map page `itineraries.html` still built (dotted map); Sri Lanka opens the real page; other 5 countries + result cards
  are cards only (link to the Sri Lanka sample / "coming soon" card state). Quiz result cards = destination cards.
- Logo 70x70 in header (confirmed). Rewrites + adaptation matrix APPROVED.
- Next step: wait for explicit "approved" to start Phase 2 build.

## Build status (milestone 1 done — waiting for approval to start HARD animations at high effort)
Built: styles.css, app.js, itineraries.js, country.js, quiz.js, 6 pages, data/quiz.json, verify.mjs (174/174), README,
credits.md, images-needed.md, spec/contract.json. Images: assets/img/site/*-{640,1280,1920}.jpg. Video: assets/video/.
Local server: `python3 -m http.server 3000` (npx serve blocked by TLS).
TODO (high effort):
1. Atlas: port option-3-atlas scenes (index.html section.atlas, data-todo) — sticky segment bar, parallax, live local time.
2. Dotted map: port option-6-boutique canvas dots (research/reference/boutique/main.js L316–705) into itineraries.html
   .dmap__frame, Asia view, country highlight from assets/data/countries-50m.json, keep itineraries.js API (pins/chips/Open).
3. Country wow A: scrubbed SVG route line on [data-wow=route] (vertical on phone).
4. Country wow B: pinned horizontal day-by-day on [data-wow=days] for desktop matchMedia; vertical reveal on touch.
5. Re-run verify.mjs; delete research/ref-shots before delivery.

## Milestone 2 (high effort) done
Atlas port, dotted-map port (country hit-testing, Indochina = 704/116/418), route line wow A, pinned day-by-day wow B; verify.mjs extended.

## Round 3 feedback (medium effort done)
Done: globe removed; hero caption overlap fixed (grid-stacked captions); story centred + smaller; accommodation = reference-style
centred list, smaller type, two flanking images (pre-rendered, clip/fade cross-fade), NO property names; testimonials =
category-row structure (heading column left, cards from content column bleeding right, 3s/0.8s gsap scroll, drag);
footer = copy of orangedmc.com footer (structure/text/links + Group-18.svg art as assets/img/orange-dmc/footer-art.svg);
menu hover = underline wipe + 8px shift + sibling dim (0.6s); About images added; itinerary imagery (wide band,
chapter images, per-day images); map/itinerary now work from file:// (data/site-data.js + assets/data/countries-110m.js,
regenerate with `python3 tools/build-data.py`); topojson vendored in assets/vendor/; `[hidden]` global rule (Open pill bug).
HIGH EFFORT TODO: Trade shows -> port "What we stand for / Five bearings" compass from option-3-atlas (research/reference/atlas:
.compass, setBearing(), ticks) — compass pinned RIGHT, show list LEFT (one city + dates visible at a time, upright,
proper spacing), needle steps 12 o'clock -> 1 o'clock ... per show as you scroll; city-name typography/hover from
https://orangedmcone.vercel.app/ trade show section (fetch + study first). 12 shows = 12 clock positions.

## Round 3 high effort done
Trade-show compass: index.html section.tsc, app.js trade(). Port of option-3-atlas compass (120 ticks, majors, running-angle needle 1.4s,
ticks rotate with scroll) as 12 hours; rows use orangedmcone ts-row typography + 20px cursor ring. Desktop: CSS-sticky dial in right column
(not GSAP pin, so no pin-spacer on touch). Phone/tablet: sticky dial strip on top, rows scroll beneath.
