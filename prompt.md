# Orange DMC — Website Build Brief v2

**For Claude Code.** Read this whole brief before doing anything. It is meant to be executed once, end to end, without redesign rounds. Where it is silent, use good design judgement and note the choice in the README. Where something is unclear in a way that would change the build, ask at the checkpoint. This brief replaces the earlier one; where the two differ, this one wins.

## 0. What you are building

A static HTML/CSS/JS prototype for **Orange DMC**, a destination management company for India, Sri Lanka, Nepal, Bhutan, Japan and Indochina. Genre: premium editorial travel site with cinematic full-bleed photography, generous whitespace, a large serif display face, smooth scroll-triggered reveals, a destination globe, a map-led itineraries experience and a travel-mood quiz. Front end only: no CMS, no backend.

Pages: `index.html` (home), `about.html`, `itineraries.html` (map), `country.html?destination=<slug>` (destination page), `quiz.html`, `result.html?mood=<slug>`.

Four things govern every decision, in this order:

1. **Primary design reference: www.here-away.com** (Section 2). Our experience must match it closely in structure, rhythm, motion and polish.
2. **Originality.** Nothing is copied from it: our code, our images, our words, our fonts and our colours (Section 2.2).
3. **Every device.** Phone, tablet and laptop each get a composition designed for them, not a shrunken desktop (Section 3).
4. **A hard US$10 cap** on total Claude Code spend (Section 4).

The result must never feel sloppy: no jank, no layout shift, no half-finished states, no inconsistent spacing or easing.

## 1. Two phases with a hard stop (most important process rule)

- **Phase 1, GATHER.** I run this at **low** effort. Read the inputs, study the primary reference, fetch our own reference pages, extract data, write notes. Do not write any site HTML, CSS or JS.
- **STOP.** Post the checkpoint report and wait for me.
- **Phase 2, BUILD.** I switch to **medium** effort. Start only after I reply “approved” or clearly tell you to build.

You cannot change the effort level yourself; I do it. Do not continue into Phase 2 because the next step seems obvious. A question or correction from me is not approval: answer it, update your notes and wait again. I may run `/clear` between phases, so everything Phase 2 needs must be saved to disk. When asked to resume, read `research/handoff.md` first.

### Phase 1 tasks

1. List the inputs folder and map each file to its role in Section 6. Names and folders may differ from mine.
2. Read the brand guidelines PDF (`pdftotext`; render pages with `pdftoppm` to catch colour swatches and logo rules). Record fonts, hex colours and logo rules.
3. **Study the primary reference** as described in Section 2.3 and write `research/primary-reference.md`.
4. Extract the itineraries PDF into `data/itineraries.json`: `id, destination, title, duration, route, summary, highlights[], days[], theme, image`. Only include what the PDF says.
5. Extract accommodation types and property names into `data/accommodation.json`.
6. Extract testimonials into `data/testimonials.json` and trade show details into `data/trade.json`.
7. Look through our photos and any video. Write `research/images.md` assigning a photo to every image slot, listing the gaps, and noting each photo’s orientation (portrait or landscape) because phones need portrait-safe crops.
8. Study our two own reference pages and save their HTML, CSS, JS and map data to `research/reference/`: `https://pv.orangedmc.com/option-6-boutique/` (the dotted Asia map; compare it with the screenshot named `itineraries_map`) and `https://pv.orangedmc.com/option-3-atlas/` (the “places we are drawn to” section). For each, note layout, sizing, hover and click behaviour, phone behaviour, and how it is built (SVG, canvas or a library). If a page cannot be fetched, say so and stop. Do not guess its design.
9. From `orangedmc.com`, collect the footer markup, About copy, the four values, navigation URLs, logo files and any banner video.
10. Write `research/adaptation-matrix.md` (Section 3.3), refined from what you measured on the primary reference.
11. Write `spec/budget.md` (Section 4) with the `/cost` reading so far and a per-page forecast.
12. Write `research/handoff.md`: what was found, where it is saved, and decisions so far.

### Checkpoint report (then stop)

- Inputs found and missing.
- Primary reference: one short paragraph each on how its home hero, accommodation list, quiz and stay page actually move and behave on desktop and on a 390px phone, so I can confirm you looked at the right thing. List anything you could not observe.
- Photo plan and gaps, including slots where Orange DMC photos are not aesthetic enough. Propose openly licensed stand-ins per Section 5 but do not download any yet.
- One short paragraph each describing our dotted map and our atlas section as you found them.
- Number of itineraries per destination, and anything ambiguous in the PDF.
- The motion adaptation matrix (laptop / tablet / phone) as a compact list, for my approval.
- Budget: spent so far, forecast per phase, and the cut order you would use if the forecast passes US$10.
- Strings in this brief that sit close to the primary reference’s wording (Section 5), each with your proposed rewrite.
- **All** open questions in one numbered list. Likely ones: the Mapbox public token, which countries make up Indochina, any font mismatch, missing trade details, missing property names.
- End with: `Phase 1 complete. Run /effort medium, answer the questions, then reply "approved" to start the build.`

## 2. PRIMARY REFERENCE: HERE & AWAY (www.here-away.com)

This is the site our design is built from. The earlier brief left it out, and it is the main source for how Orange DMC should look, move and feel. Our own two sections (the dotted map and the atlas) are still exact ports of our own pages, as stated in Sections 10 and 11. Everything else takes its character, pacing and polish from this reference.

### 2.1 What it is, and what has been verified

Here & Away is a curated platform for design-led hotels and unique stays. Its pages were fetched and read as text. The structure and wording below are **verified**, so treat them as fact.

- **Home, in order:** header (logo, an All Stays link, a cart count, a Menu button) → full-screen menu overlay with grouped link columns → full-screen hero slider of property photos, each captioned with place and property name, carrying the line “Where You Stay Becomes The Story” → story block (a bracketed eyebrow, one very large paragraph, a single “Our Story” link) → “Explore by Accommodation Type” (a tall list of eleven type names, each a link) → “Explore by Category” (a horizontal row of six category cards) → Travel Mood teaser (heading, one sentence, “Start the Quiz” button) → Latest Stories (six story cards) → store grid with filter tabs → newsletter band → footer with link columns (Navigate, Contact, Follow, Terms), copyright and cookie settings.
- **Quiz:** intro with an H1, a paragraph, a Start Quiz button and three captioned property image slots numbered 1/3 to 3/3; then “Question 1/5” with an H3 question, five single-choice text options and a Next button; a loading line (“Matching you with the perfect stay”); then a result page for each travel mood.
- **Stay page:** location line, very large title, primary call to action, a compact fact grid (accommodation type, rooms, location, setting, who it is best for, travel mood, main activities, signature feature), a standfirst, four editorial paragraphs, a photo credit line, a large pull quote with attribution, “Tips & Recommendations” as a numbered 01/05 series of five titled items, a “Plan Your Stay” panel with perks and booking buttons, an “Other Stays” row of three cards, then the footer.

**Not verifiable from text, so you must measure it** (Section 2.3): CSS, type scale, spacing, easings, durations, smooth-scroll feel, hover behaviour and everything that changes on a phone.

### 2.2 The legal line: same experience, nothing copied

“Same design” means the same **experience**. Match it closely:

- information architecture, section order and section proportions;
- page rhythm, whitespace and the relationship between type sizes;
- what moves, in what order, how fast and with what easing;
- interaction patterns for hover, focus, tap and drag;
- header and menu behaviour, loading and step transitions;
- how each section adapts on a phone;
- the overall tone: quiet, editorial, image-led, unhurried.

**Never copy, in any form:**

- any HTML, CSS, JavaScript, class names, SVG, markup patterns lifted whole, or file structure;
- any image, video, icon, logo, favicon or font file, and no hotlinking, including their CMS and image-optimiser URLs;
- any sentence of copy, quiz question or option wording, mood name, story title or property name;
- their colours (we use the brand palette), their name, logo or the word-marks “Here & Away” and “All Stays”.

Do not mirror, crawl or bulk-download the site, and do not submit forms or use carts or logins.

**The test.** A developer diffing our site against theirs must find no shared markup, CSS, JS, assets or sentences. A designer opening both in a browser must feel the same craft, pacing and behaviour. Where copying a distinctive visual element exactly would make our site look like theirs (a logo mark, a signature ornament), design our own equivalent in Orange DMC’s brand.

### 2.3 Observation protocol (Phase 1, low effort, one pass)

Use Playwright with Chromium in one script, `research/observe.mjs`. Observe only; save nothing but your own notes.

- **Viewports:** 1440×900 with a mouse; 1024×768 touch; 768×1024 touch; 390×844 as a phone (`isMobile`, `hasTouch`).
- **Pages:** home; the quiz (intro, question 1, the loading line, a result); one stay page; the about page. At most about 30 page loads in total, spaced out, no parallel hammering. Stop and report if you are blocked. If the site cannot be loaded, say so at the checkpoint and do not guess.
- **Layout, per section, numbers only:** section height (in vh) and top and bottom padding; container width, gutters, column count and gaps; image sizes and aspect ratios.
- **Type, per viewport:** computed font-size, line-height, letter-spacing, weight and text-transform for h1, h2, h3, body and label styles. Record ratios between sizes, because we apply the ratios to our own fonts.
- **Motion, for every moving element:** trigger (load, in view, scroll-scrubbed, hover, click), property, from and to values, duration, delay, stagger, easing, scroll start and end, pinned or not, reversible or not. Sample `getComputedStyle`, `getBoundingClientRect`, `document.getAnimations()` and `scrollY` over time (for example with `requestAnimationFrame` at 60 Hz), and fit each curve to the nearest power, expo or cubic-bezier.
- **Also measure:** smooth-scroll feel (sample `scrollY` after one wheel event to estimate inertia), the header hide and show threshold, the menu open and close choreography, the hero slide interval and transition, the accommodation-list hover (image positions, offsets, fade time, dimming), the category-row behaviour, quiz step transitions and loading duration, image load-in behaviour, cursor changes, and any page transition.
- **Phone, per item above:** what changes at 390px: layout, what is removed, what is simplified, what turns into a tap.
- **Screenshots:** at most 8, no wider than 1000px, for private comparison only, stored in `research/ref-shots/`. Git-ignore that folder and delete it before delivery.
- **Output:** `research/primary-reference.md`, a compact numeric spec. These numbers feed `spec/contract.json` and `verify.mjs`.

### 2.4 Section by section: reference to Orange DMC

- **Header** (logo, All Stays, cart count, Menu) → logo left and one large Menu button right. No All Stays link, no cart.
- **Menu overlay** (full-screen takeover with grouped link columns) → our overlay in Section 9: same full-screen takeover and grouped-column feel, staggered link rise.
- **Hero** (full-screen slider, each slide captioned place and property, with a brand line) → six slides captioned “Place, Country”, clip-path sweep and name swap (Section 10.1).
- **Story** (bracketed eyebrow, one very large paragraph, one text link) → Section 10.2 with the scroll-darkening paragraph.
- **Explore by Accommodation Type** (very tall list of type names; images appear on hover; the rest dim) → Section 10.5 with our types from the PDF.
- **Explore by Category** (horizontal row, first card inset from the left gutter, row running off the right edge) → the structure of our testimonials carousel (Section 10.7). The card design is ours.
- **Travel Mood teaser** → Section 10.6.
- **Newsletter band and footer** → Sections 10.9 and 10.10, with orangedmc.com’s footer.
- **Quiz** (intro with three captioned image slots, Question n/5, five options, Next, loading line, per-mood result) → Section 12, same flow and step choreography.
- **Stay page** → our country page (Section 11.2). Borrow the compositional ideas for each itinerary: a compact fact grid (duration, route, theme and any other field that exists in the PDF), a numbered 01/0N day-by-day series, an Enquire panel in place of the booking panel, and an “Other destinations” row of three cards at the end.
- **Out of scope (the reference has them, we do not):** Latest Stories, Shop and cart, affiliate booking buttons, All Stays listing and filter pages, cookie banner. Do not build them or leave placeholders for them.

### 2.5 Craft rules (what “not sloppy” means)

- One shared set of eases and durations, taken from your measurements of the reference, used everywhere.
- 60fps: animate only `transform`, `opacity`, `clip-path` and SVG stroke offsets. Never animate layout.
- No layout shift: set width and height on every image, show a background-colour placeholder while it loads, then fade in. Preload the hero image.
- Everything sits on one grid with one vertical rhythm. Nothing is nudged by eye.
- Display type: balanced headlines (`text-wrap: balance`), no stranded single words, correct optical sizing, real punctuation.
- Every interactive element has hover (pointer devices only), focus-visible and active states in the brand accent.
- Smooth scroll never fights native behaviour: anchor links, keyboard scrolling and find-in-page all work. Menu scroll lock does not make the page jump.
- Fonts load with `font-display: swap` and a metric-matched fallback. Nothing flashes unstyled and nothing animates on load unless it is part of the intended choreography.

## 3. EVERY DEVICE: PHONE, TABLET, LAPTOP

The site must look designed on all three. Many laptop scroll effects cannot work on a phone (no hover, no precise wheel, a moving browser bar, less GPU, a short viewport). So each effect gets a deliberate phone and tablet version that keeps its purpose: reveal, depth, progress or surprise. Never just delete an effect and leave a flat page.

### 3.1 Principles

- Design the phone composition first as its own layout, then enhance upward. Not a shrunken desktop.
- Decide by capability, not only by width. An iPad in landscape is wide but touch-only. Use `(hover: hover) and (pointer: fine)` for pointer effects and `(hover: none), (pointer: coarse)` for touch, together with width ranges.
- Nothing may depend on hover to be reachable. Every hover reveal has a tap and focus equivalent.
- No scroll-jacking on touch: no pinned section taller than the viewport and no horizontal-scroll hijack. Use native scroll and native swipe.
- Reduced motion overrides everything: no reveals, autoplay, globe spin, parallax or pinning.

### 3.2 Breakpoints and contexts (record in `spec/contract.json`)

- **phone:** 0 to 767px. Design at 375 and 390, verify down to 360.
- **tablet:** 768 to 1099px. Design at 768 portrait and 1024 landscape touch.
- **laptop:** 1100 to 1599px. Design at 1440.
- **wide:** 1600px and up. Design at 1920 with a maximum content width; never stretch the layout.

Use `gsap.matchMedia()` with these conditions: desktop = `(min-width: 1100px) and (hover: hover) and (pointer: fine)`; touch = `(hover: none), (pointer: coarse)`; phone = `(max-width: 767px)`; reduced = `(prefers-reduced-motion: reduce)`. Create every ScrollTrigger, listener and tween inside a matchMedia context so it is killed and rebuilt cleanly on resize, rotation and input-mode change. No page reload.

### 3.3 Motion adaptation matrix (default; refine from your measurements and get my approval)

Format: effect — laptop / tablet / phone.

- **Smooth scroll** — Lenis wired to ScrollTrigger / native scroll / native scroll. Do not enable Lenis touch smoothing.
- **Header hide and show by scroll direction** — same on all three, Menu button at least 48px tall.
- **Hero (clip-path sweep, scale-down, name swap)** — full effect / full effect / full effect plus swipe to change slide, portrait-cropped art-directed images with `<picture>`, `100svh`, name size by `clamp()`. Autoplay pauses when the tab is hidden or the person swipes.
- **Our Story scroll-darkening** — per letter or word, scrubbed / per word, scrubbed / per word over a shorter scroll distance. With reduced motion the text is simply dark.
- **Globe (Mapbox GL)** — slow rotation, hover on a list name highlights its marker, click flies there / slower rotation, tap on list or marker / same as tablet. On touch disable drag-pan, scroll-zoom and touch-zoom so the page never gets trapped. Cap device pixel ratio at 1.5 on touch. Initialise only when the globe nears the viewport and pause rotation when offscreen. Show a static fallback image if WebGL is unavailable.
- **Atlas (our own port)** — exact port / exact port / the reference page’s own phone layout. Any hover becomes tap-to-activate with a visible active state.
- **Accommodation list** — two flanking images on hover or focus, others dim to 0.3 / same with smaller images kept inside the gutters / tap an item to expand it inline: its two images (offset, staggered) and its property names appear beneath it; tap again or tap another to close; others dim.
- **Testimonials carousel** — auto-advance every 3s, pause on hover, focus or drag / swipe, auto-advance stops after the first touch / native scroll-snap swipe, no auto-advance.
- **Trade shows** — map or list / list / list.
- **Itineraries map** — country hover or focus lights its dots, a floating Open label follows the cursor with `gsap.quickTo` / first tap lights the country and shows an anchored Open pill (at least 48px), second tap opens / same as tablet, plus a row of six destination chips under the map (tapping a chip equals the first tap) because country shapes are small. On phones crop the map taller around Asia so hit areas stay large. Every hit area is at least 44px.
- **Country page wow moment A (route line drawing between stops on a dotted map fragment)** — scrubbed stroke draw on all three, laid out vertically on phone. It is cheap, so it stays everywhere.
- **Country page wow moment B (pinned horizontal day-by-day journey)** — pinned and horizontal / unpinned vertical timeline, each day revealing in view / same as tablet. If you choose the card-to-full-bleed photo instead: scrubbed / scrubbed over a shorter distance / a simple in-view scale and clip reveal that plays once, no scrub.
- **Parallax and depth** — subtle image drift / smaller / none, or 40px at most, on transform only.
- **Custom cursor and magnetic buttons** — only if the reference has them / none / none.
- **Menu overlay** — staggered link rise, focus trap / same / same, using `dvh` and safe-area padding, links at least 56px tall.
- **Quiz** — centred card, options in a column / same / single column, each option a full-width card at least 56px tall, Next fixed to the bottom with safe-area padding.
- **Result grid** — 4 columns / 3 columns / 1 column of tall cards (2 only if the cards stay legible).
- **Banner video** — autoplay, muted, loop / same / same with `playsinline`, metadata-only preload and a poster always set. No autoplay when Data Saver or reduced motion is on.

### 3.4 Engineering rules

- Mobile-first CSS. Fluid type and spacing with `clamp()`. Desktop section padding of 80 to 160px scales down to roughly 56 to 88px on phones.
- Use `100svh` (with a `100vh` fallback) for heroes and `100dvh` for overlays. Respect `env(safe-area-inset-*)`.
- Tap targets are at least 48×48px with at least 8px between them. Hover styles live inside `@media (hover: hover)`. Visible `:focus-visible` everywhere.
- No sideways page scroll at any width: no `100vw` widths, `overflow-x: clip` on the page wrapper. Horizontal carousels scroll inside their own container, with `touch-action: pan-y` on the parent so vertical page scroll is never hijacked.
- Call `ScrollTrigger.config({ ignoreMobileResize: true })` and debounce `ScrollTrigger.refresh()` on resize and orientation change. Do not use `pin` on touch devices.
- Use `will-change` only on the element animating right now.
- Images: resize once with a script (sharp or ImageMagick) into 640, 1280 and 1920px WebP files; use `srcset` and `sizes`, explicit width and height, `loading=lazy` except the hero. Make portrait-crop variants for phone heroes where the photo needs it.
- Performance on a simulated mid-range phone (4× CPU throttle, Slow 4G): LCP 2.5s or less, CLS 0.05 or less, no scroll jank. Load Mapbox GL only on the home page and only when the globe nears the viewport. Load GSAP and its plugins once and share them.
- Test matrix in Playwright (with `isMobile` and `hasTouch` where relevant): 360×740, 375×667, 390×844, 412×915, 768×1024, 1024×768 touch, 1280×800, 1440×900, 1920×1080. At every size there is no horizontal overflow, no overlapping text, tap targets pass, and hero text is readable on every slide.

## 4. BUDGET: HARD CAP OF US$10

The total for Phase 1 plus Phase 2 must stay under US$10. Treat the cap as a design constraint, not a target.

- Run `/cost` at the end of Phase 1 and after each build milestone. Append one line each time to `spec/budget.md`: milestone, cost so far, forecast to finish.
- Planned split: Phase 1 up to about $1.50; build up to about $7; verification and README up to about $1.50. If one phase comes in lower, carry the saving forward.
- If the forecast passes $9 at any point, stop, report, and propose cuts from the cut order below. Never go past $10. Never drop a section silently: simplify first and ask before removing anything.
- **Tier A (must ship):** design system, header, menu and footer; all ten home sections; the map page; the country template with at least two wow moments; quiz and result; About; responsive behaviour and reduced motion; `verify.mjs`.
- **Tier B (polish, simplified first):** extra hover micro-interactions, wow-moment refinements, the trade-show map (fall back to a clean list), accommodation cross-fade refinements, parallax.
- **Cut order:** (1) trade-show map becomes a clean list; (2) parallax and cursor effects; (3) wow moment B becomes its lighter variant; (4) micro-interactions. The atlas, the dotted map, the hero, the quiz flow and responsive behaviour are never cut.
- **Token discipline:** read each input once and keep what you extract in JSON instead of re-reading PDFs or images; use `pdftotext` before rendering any page; downscale screenshots to 1000px wide or less and crop to the area under review; no full-page screenshot loops; at most 10 screenshots in the whole build (plus the 8 reference screenshots in Phase 1); write each file once, then patch with targeted edits; build one reusable component per pattern (one country template, one card, one reveal helper, one menu); pipe long command output through `head` or `tail`; no subagents; no unrequested refactors; verify with scripted assertions in `verify.mjs` instead of eyeballing; keep your own messages short.
- **Build order:** design system and shared elements, home, map page, country page, quiz and result, About, verification. Responsive behaviour is built into each step, never added at the end.

## 5. SOURCES AND ORIGINALITY

- **Our own sites** (`orangedmc.com`, `pv.orangedmc.com`, `partners.orangedmc.com`): fetch them and reuse their design, code and copy.
- **Primary reference** (`www.here-away.com`): observe and measure only, as in Section 2.3. Nothing from it enters the project folder.
- **All other companies’ sites:** do not fetch, crawl or inspect them, and do not reuse their images, video, icons, fonts, code or copy. Screenshots in `inputs/inspiration/` show mood and structure only. Keep other companies’ names out of filenames, code comments and copy.
- **Photographs and video:** the Orange DMC folder first. The Orange DMC video may be used in a hero (home, map page, About, result banner) with a poster fallback. Where an Orange DMC photo is missing or not aesthetic enough (for example accommodation or restaurant imagery), use a clearly labelled placeholder and list it in `images-needed.md`. Only after I approve at the checkpoint may you use openly licensed stock (Unsplash, Pexels, Wikimedia Commons or CC0, with a licence that allows commercial use) as a stand-in. Record author, URL and licence in `credits.md`, mark each in code with a `data-placeholder-stock` attribute so it can be swapped later, and never take images from here-away.com, other travel companies or image-search results.
- **Never invent facts:** itineraries, prices, property names, testimonials, trade show names or dates, company values. If something is missing, use a clearly labelled placeholder and ask.
- **Write from scratch:** the quiz questions, options, five mood names and mood descriptions. Do not reuse the reference’s wording, mood names or option structure.
- **Closeness check:** a few strings in this brief sit close to the reference’s wording: the Travel Mood teaser paragraph, the quiz intro paragraph and the loading line. At the checkpoint give me a rewrite of each in Orange DMC’s own voice, same meaning and length, and use them once I approve.
- If any instruction here conflicts with another, stop and ask.

## 6. INPUTS (in `/inputs`, or the Orange DMC folder I provide)

- **Brand guidelines PDF:** colours, fonts, logo rules.
- **Orange DMC photos folder:** all photography. Do not take photos from websites except as allowed in Section 5.
- **Itineraries PDF:** country pages and quiz result cards.
- **Accommodation types PDF (or `.txt`):** accommodation section.
- **`testimonials.txt`:** testimonial cards.
- **`trade/`:** trade show dates, places, our logos and photos.
- **`itineraries_map` screenshot (file or folder):** the map design.
- **`inspiration/` (optional):** mood screenshots for hero, story, globe and testimonials.
- **`video/` (optional):** banner and hero video.
- **My initial design or mockup** (if present in the folder): treat it as a rough layout hint only. The primary reference and this brief override it.

## 7. TECH AND WORKING DISCIPLINE

**Files**

- `index.html`, `about.html`, `itineraries.html` (map), `country.html?destination=<slug>`, `quiz.html`, `result.html?mood=<slug>`
- `styles.css`, `app.js`, `itineraries.js`, `quiz.js`, `data/*.json`
- `serve.json` with cleanUrls set to false so query strings survive `npx serve .`
- Destination slugs: `india`, `sri-lanka`, `nepal`, `bhutan`, `japan`, `indochina`

**Libraries** (CDN, pinned): GSAP 3.12.5 plus ScrollTrigger, Lenis 1.1.13, mapbox-gl 3.9.0, and whatever our two own reference sections already depend on. No framework, no bundler.

**Discipline**

- Write each file once, then patch. Do not rewrite whole files.
- Commit to your numbers in `spec/contract.json` (150 lines at most), including the values measured from the primary reference and the breakpoints in Section 3.2, and check them with a small `verify.mjs` (Playwright).
- Follow the budget rules in Section 4. If Phase 1 suggests the full scope will not fit, say so at the checkpoint. Never drop a section without asking.

## 8. DESIGN SYSTEM

The brand guidelines PDF is the authority for colours and fonts, including inside the two sections ported from our own reference pages. The **proportions** (type-size ratios, spacing, grid, image ratios) and the **motion values** come from your Phase 1 measurements of the primary reference, applied to our fonts and colours. Never use the reference’s fonts or colours.

- **Display type:** Noto Serif Display for hero place names, story text, headings, the accommodation list and card titles. If the brand PDF names a different display face, raise it at the checkpoint.
- **Body and UI type:** from the brand PDF.
- **Type scale:** define h1, h2, h3, body and label sizes, line heights and letter spacing, with fluid `clamp()` values for each breakpoint. Large serif for heroes and headlines, a calmer serif for story paragraphs, clean sans for UI.
- **Spacing:** generous and uncluttered, roughly 80 to 160px section padding on desktop, scaling down per Section 3.4.
- **Breakpoints:** as in Section 3.2.
- **Motion:** one small set of eases and durations (power2 and power3 style, about 500 to 900ms for reveals, quicker for hover), taken from the measured reference and reused everywhere.
- **Logo:** exactly 70×70px, top left. White over photos, orange on light backgrounds.
  - `https://orangedmc.com/wp-content/uploads/2025/11/orange-dmc-destination-management-logo-white.svg`
  - `https://orangedmc.com/wp-content/uploads/2025/11/orange-dmc-destination-management-logo-orange.svg`

## 9. ON EVERY PAGE

**Header:** logo left, one Menu button right. The button is clearly larger than a typical minimal nav link, tap height at least 48px. No All Stays link, no cart. The header hides and shows by scroll direction.

**Menu overlay** (full screen, staggered link rise, scroll lock, Esc to close, focus trap, phone-safe per Section 3.3):

- **Destinations:** India, Sri Lanka, Nepal, Bhutan, Japan, Indochina → `https://orangedmc.com/destinations/<slug>/`
- **Navigate:** Home · **Itineraries → `itineraries.html` (the map page)** · Travel Partners/Advisors (`partners.orangedmc.com`) · Services · About → `about.html` · Contact · Travel Mood Quiz → `quiz.html`
- **Contact:** info@orangedmc.com · +91 124 4225786 · Instagram, Facebook, LinkedIn (links as on orangedmc.com)

**Footer:** orangedmc.com’s footer markup, text and links exactly as they are, restyled only to use the brand fonts, and responsive per Section 3.

**Also on every page:** smooth scroll (Lenis wired to ScrollTrigger, on pointer devices only), one shared reveal helper, `prefers-reduced-motion` respected everywhere (no reveals, autoplay or globe spin), fully responsive with no sideways page scroll, lazy-loaded images with set width and height.

## 10. HOME PAGE, IN THIS EXACT ORDER

1. Hero
2. Our Story
3. Globe
4. Atlas: Places We Are Drawn To
5. Explore by Accommodation Type
6. Quiz teaser
7. Testimonials
8. Global trade shows
9. Newsletter
10. Footer

### 10.1 Hero

Full-screen photo slider with six slides (India, Sri Lanka, Bhutan, Nepal, Indochina, Japan), each captioned “Place, Country”. The motion and timing follow the primary reference’s hero as you measured it.

- The incoming image sweeps in bottom to top with a clip-path mask and settles with a slight scale-down.
- The destination name sits left-middle and slides and cross-fades in step with the image.
- Logo top left, Menu top right. Text stays readable on every photo (use a gradient scrim if needed).
- Phone: swipe to change slide, portrait-cropped images, per Section 3.3.

### 10.2 Our Story

- Eyebrow: `[ Evocative Experiences ]`
- Paragraph: “The essence of the journey lies in the experience. At Orange DMC, we go above and beyond to develop inspiring immersions and interactions that bring out the depth of each destination.”
- Link: **Our Story** → `about.html`

The large serif paragraph starts faint and darkens word by word or letter by letter as you scroll (ScrollTrigger, `scrub: true`, `ease: none`). Keep the full sentence readable to screen readers.

### 10.3 Globe: Explore by All Regions

- Mapbox GL globe (`projection: 'globe'`) with a soft atmosphere, facing Asia, slowly rotating, coloured to the brand. If there is a globe screenshot in `inspiration/`, match its general look.
- Use our own Mapbox public token. Never use a token found elsewhere.
- Heading “Explore by / All Regions” with the six destinations as a large serif list. Hovering a name highlights its marker; clicking flies to it. On touch, tapping does both.
- Six markers. Clicking or tapping one opens a popup with the country name and **View itineraries** → `country.html?destination=<slug>`.
- Touch and performance rules from Section 3.3 apply.

### 10.4 Atlas: Places We Are Drawn To

Source: the “places we are drawn to” section of `https://pv.orangedmc.com/option-3-atlas/`. This is our design. **Replicate it exactly:** layout, grid, image proportions, spacing, text placement, hover and click behaviour, mobile behaviour. Port its code instead of approximating it from memory.

Change only these:

- Replace its destinations (Antarctica, Iceland and the rest) with **India, Sri Lanka, Bhutan, Nepal, Indochina, Japan**. If the layout has a different number of slots, keep its proportions and adapt the grid to six.
- Use our photos.
- Use brand fonts and colours.
- If items link somewhere, link to `country.html?destination=<slug>`.

Add no animation that the reference does not have, including the shared reveal effect. Where the reference needs hover, add only a tap equivalent on touch.

### 10.5 Explore by Accommodation Type

- A tall, centred list of large serif links, one per type in the accommodation PDF (expected: 9).
- On hover or focus, two images appear, one left and one right, neither flush with the screen edge, the left a little higher and the right a little lower (about 10 to 15% of image height). Cross-fade smoothly between items. Other items dim to about 0.3 opacity.
- The active type also shows its property names from the PDF in small type beneath it (at least four where available). Never invent names.
- Touch: tap to preview, with the inline phone behaviour in Section 3.3.
- Missing images go in `images-needed.md` (two per type).

### 10.6 Quiz teaser

- H2: “Explore Your Travel Mood”
- Text: the approved rewrite from the closeness check (Section 5). The meaning: travel begins with a feeling; a few questions reveal journeys that match your current travel mood.
- Full-bleed photo with a dark overlay.
- Button **Start the Quiz** → `quiz.html#start` (skips the intro, opens question 1).

### 10.7 Testimonials

A carousel built on the structure of the reference’s “Explore by Category” row, with a card design that is entirely our own.

- Horizontal row, first card offset from the left gutter, row running off the right edge.
- One card per testimonial: name, date, text. Brand-colour surface, large quote motif, thin accent line, name in the serif, date as a small label, gentle hover lift.
- Equal heights; long text clamps with **Read more**.
- Advances one card every 3s with a smooth 0.8s move. Pauses on hover, focus or drag. No autoplay under reduced motion. Touch behaviour per Section 3.3.

### 10.8 Global trade shows

An original section in the site’s visual language, showing where and when Orange DMC will be at trade shows, as a map or a clean list layout, using only `trade/` details. Phone: list only.

Heading: “Meet Orange DMC at Global Trade Shows.”

### 10.9 Newsletter

“Stay Inspired, Stay Connected” / “Join our community to receive destination highlights, travel insights, and curated experiences.” Email field and **Subscribe** button (front end only). Reused on the result and About pages.

### 10.10 Footer

As in Section 9.

## 11. ITINERARIES EXPERIENCE

Flow:

- Menu “Itineraries” → `itineraries.html` (hero and map)
- Quiz result, itinerary card → `itineraries.html?destination=<slug>&trip=<id>`
- Map: hover a country → “Open”
- Map: click a country → `country.html?destination=<slug>[&trip=<id>]`

### 11.1 Map page (`itineraries.html`)

**Section 1, hero.** A cinematic full-screen hero in the same family as the home hero: one strong photo (or the Orange DMC video with a poster), a large serif headline, a short line of text, a slow scale on the image, a masked text reveal, and a scroll cue leading to the map. Use `inspiration/` screenshots for the mood.

**Section 2, the map.** Source: the `itineraries_map` screenshot and `https://pv.orangedmc.com/option-6-boutique/`. This is our design. **Copy that map section exactly:** the dotted Asia map, dot size and spacing, composition, labels and surrounding layout. Port its code. Colours and fonts follow the brand guidelines.

- Mark our six destinations. Indochina behaves as one region across its countries.
- On hover or keyboard focus, the country’s dots light up in the brand accent and an **Open** label appears (following the cursor, or anchored to the country). Other countries quieten.
- The hit area covers the whole country, not just individual dots.
- Click or Enter opens that country’s page.
- Touch: first tap highlights and shows **Open**; second tap opens. Phone additions (taller crop, six destination chips) are in Section 3.3.
- If the URL has `destination` and `trip`, start with that country highlighted, show a short prompt that the suggested journey is there, and pass `trip` on.

Then the footer.

### 11.2 Country page (`country.html`)

One template for all six, filled from `data/itineraries.json`.

**Section 1, hero.** Full-screen photo of that country, its name very large in the serif, a short original line, the same masked reveal and motion family as the map hero.

**Section 2 onwards, the itineraries.** Design these yourself in the visual language of this site, using the stay-page compositional ideas from Section 2.4. It should feel like a continuation of the home page, not a template grid.

- Show every itinerary the PDF has for that country: title, duration, route, summary, highlights, photo. Use a compact fact grid for the facts the PDF provides and never invent a field.
- Day-by-day detail opens inline on the same page as a numbered 01/0N series. There are no separate detail pages.
- Include **at least two “wow moments”** with rich scroll-driven motion. Pick what suits the content: a route line drawing itself between stops on a dotted map fragment; a photo that grows from a card to full bleed as you scroll; a pinned, horizontally moving day-by-day journey. Use the laptop, tablet and phone versions in Section 3.3.
- Each itinerary has an **Enquire** link (email to info@orangedmc.com with the itinerary title as subject).
- With `trip=<id>`, scroll to that itinerary, open it and highlight it.
- At the end, an “Other destinations” row of three cards linking to other country pages.
- If a country has no itineraries, show an elegant “coming soon” state with the contact link.
- Motion must stay smooth on mobile; simplify pinned effects there.

Then the footer.

## 12. QUIZ AND RESULT

### 12.1 Quiz (`quiz.html`)

- **Intro** (direct visit): H1 “Explore Your Travel Mood”, a paragraph (approved rewrite), **Start Quiz** button, three captioned image slots numbered 1/3, 2/3, 3/3. Arriving with `#start` skips it.
- **Flow:** “Question n/5”, H3 question, five single-choice options, **Next**. Then a loading screen (about 1.5 to 2s, matched to the reference’s measured duration) with the approved loading line (the meaning: matching you with the perfect journey), then redirect to `result.html?mood=<slug>`.
- Write five original questions with five original options each, warm and evocative, about pace, morning rituals, ways of exploring, food and culture, and where to stay.
- Option position 1 to 5 maps to mood 1 to 5 in every question. The most picked wins; a tie goes to the earliest pick.
- Invent five original mood names.
- Step transitions follow the reference’s measured choreography. Phone layout per Section 3.3.

### 12.2 Result (`result.html`)

In order:

1. Eyebrow “Travel Mood”, H2 mood name, a short warm original description, a “(Best For: …)” line.
2. Grid of up to 12 itinerary cards: photo, “Place, Country”, name. Use only real itineraries matching the mood. If the PDF has no mood mapping, map them by theme and record the mapping in the README.
3. **Each card links to** `itineraries.html?destination=<slug>&trip=<id>`.
4. “Save Your Results” email field (front end only) and “Share with Friends” (Web Share, falling back to copy link).
5. Banner video with **\[ Explore All Itineraries \]** → `itineraries.html`.
6. Newsletter, then footer.

## 13. ABOUT (`about.html`)

1. Full-bleed banner video (autoplay, muted, loop, `object-fit: cover`) with “Transcending Travel” in the large serif. Use our own video, otherwise a placeholder.
2. Eyebrow and sub-line, then Orange DMC’s About copy from orangedmc.com as a large scroll-darkening paragraph, a second paragraph, and **Explore Itineraries** → `itineraries.html`.
3. “Our Values”: four items numbered 01/04 to 04/04, using our own values from orangedmc.com.
4. “Contact Us”: short heading and sentence, info@orangedmc.com, +91 124 4225786, link to `https://orangedmc.com/contact/`.
5. Newsletter, then footer.

## 14. TECHNIQUE NOTES

- **Hero reveal:** layered slides; animate `clip-path: inset(100% 0 0 0)` to `inset(0)` with a slight scale-down.
- **Name swap:** each name in an `overflow: hidden` line; outgoing `yPercent` 0 to -100, incoming 100 to 0, on the same timeline.
- **Darkening text:** split into spans; scrubbed, staggered ScrollTrigger tween. Keep the full sentence readable to screen readers.
- **Accommodation dimming:** `ul:has(li:hover) li:not(:hover) { opacity: .3 }`, inside the hover-capable media query; touch uses a class toggled on tap.
- **Carousel:** flex row, `overflow-x: auto`, scroll snap; pause on interaction.
- **Open label:** one floating element moved with `gsap.quickTo`.
- **Header:** hide and show by scroll direction.
- **Route line:** SVG path with `stroke-dasharray` and `stroke-dashoffset` scrubbed by ScrollTrigger; works on every device.
- **Capability switching:** one `gsap.matchMedia()` setup per page, as in Section 3.2.

## 15. DONE MEANS

Test each item in the browser and report PASS or FAIL. Fix failures before finishing.

- [ ] Home sections appear in the order in Section 10.
- [ ] Menu → Itineraries opens the map page.
- [ ] Hovering or focusing each of the six destinations shows **Open**; clicking opens the right country page. On touch emulation, first tap highlights, second tap opens.
- [ ] Quiz → result → card → map (country highlighted) → country page scrolled to that itinerary.
- [ ] Atlas and dotted map match our own references side by side, apart from the listed changes.
- [ ] Motion matches the values in `spec/contract.json` (taken from the primary reference) within tolerance, and the same easing and duration set is used site-wide.
- [ ] Cross-device: layout and motion correct at 360, 375, 390, 412, 768, 1024 (touch), 1280, 1440 and 1920 widths. No horizontal overflow, no overlap, tap targets of 48px or more, no hover-only features, no pinned sections on touch.
- [ ] Each laptop effect has its phone and tablet version from the approved adaptation matrix.
- [ ] Mobile performance: LCP 2.5s or less and CLS 0.05 or less on the simulated mid-range phone.
- [ ] Reduced-motion mode works.
- [ ] No console errors and no broken links or images.
- [ ] Originality audit: search the project for the reference site’s name, domain, class names, copy, image or font filenames and CMS URLs; there must be no hits. No reference HTML, CSS, JS, images or fonts exist in the project, and `research/ref-shots/` is deleted.
- [ ] No third-party assets or names beyond those approved in Section 5; no invented facts; no borrowed tokens or keys.
- [ ] `node verify.mjs` passes against your contract (tolerance 1px / 0.05s).
- [ ] Total spend is under US$10, with the final `/cost` reading in `spec/budget.md`.

Take no more than 10 screenshots, covering the hero, story mid-scroll, atlas, accommodation hover, globe popup, map hover, country page, quiz question and result, and include at least two at 390px width among them.

## 16. DELIVERABLES

- **README.md** (40 lines at most): how to run (`npx serve .`), where placeholders are, decisions you made, the mood-to-itinerary mapping if you made one, a three-line summary of how each laptop effect adapts on phone and tablet, the stock-image credits file, and what I still need to supply.
- **Final message** (15 lines at most): what is built, what is placeholder, open questions, and a reminder for me to check `/cost`.
