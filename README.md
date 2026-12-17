# Orange DMC — static prototype (initial design)
Run: `npx serve .` (serve.json keeps query strings) or `python3 -m http.server 3000`. Open `index.html`.
Pages also open straight from disk (data bundled in data/site-data.js; rebuild with `python3 tools/build-data.py`).
Test: start a server on :3000, then `node verify.mjs` (Playwright-core + local Chrome; 187 checks, no screenshots).

Pages: index (10 sections) · itineraries (map) · country.html?destination=sri-lanka (sample itinerary: Enchanting Sri Lanka)
· quiz · result?mood=<slug> · about. Other destinations show "coming soon" cards (only one itinerary supplied).
Code: styles.css · app.js (chrome, motion core, home) · itineraries.js · country.js · quiz.js · data/*.json · spec/contract.json.

Placeholders: accommodation and hero images are Wikimedia stand-ins (credits.md); gaps in images-needed.md.
About "Our Values" uses the brand guidelines' three pillars + mission (confirm the four values).
Atlas = port of pv.orangedmc.com/option-3-atlas scenes; map = port of option-6-boutique canvas dots (topojson-client 3.1.0).

Decisions: brand PDF fonts (Noto Serif Display, Open Sauce One, Pinyon Script) + palette; 70px logo; header hides
on scroll (brief) though the reference's does not; trade shows as a list; no custom cursor (reference has none);
motion tokens from the reference: 0.5s easeOutCubic, 0.7s reveals, 5s hero, Lenis lerp 0.1.
Mood → destination mapping (data/quiz.json): Slow Horizon → Sri Lanka/Bhutan/Japan; Trail Seeker → Nepal/Bhutan/Indochina;
Heritage Keeper → India/Sri Lanka/Indochina; Curious Palate → India/Japan/Indochina; Quiet Luxe → Japan/India/Sri Lanka.
Cards link to the Sri Lanka itinerary where one exists (via the map), otherwise to the destination's coming-soon state.

Laptop → tablet → phone:
- Hero: clip sweep + name swap, autoplay → same → same + swipe; Story: scrubbed words, shorter range on phone.
- Accommodation: hover images + dim → tap preview → tap expands inline images + 2 property names.
- Testimonials: 3s autoplay, pauses on hover/focus → stops after first touch → native swipe, no autoplay.
- Map: hover lights country dots + cursor Open label → first tap lights + Open pill, second tap opens → same + chips, taller crop.
- Atlas: scrubbed parallax + segment bar → captions fade before the bar → single column, y-proximity snap, tap state.
- Trade shows: 12-hour dial pinned right, needle steps 12→1→…11 o'clock per show, one upright city label; cursor ring + hover preview → same, sticky dial on top → same, label above the dial.
- Itinerary: route draws on scroll (all) · day-by-day pinned horizontal → vertical reveal → vertical reveal.
- Globe: spin + hover/click → tap only, gestures off, DPR ≤1.5 → same; static image without WebGL.
Still needed from you: property photos, Sri Lanka itinerary photos, the four values, more itineraries.
