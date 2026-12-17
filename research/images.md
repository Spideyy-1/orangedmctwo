# Image plan (Phase 1)

Sources: `details/Orange DMC/images/orange-dmc/` (OD = client's own) and `details/Orange DMC/images/internet/`
(WM = Wikimedia Commons, already downloaded by the client, CC BY / BY-SA / PD / CC0, credits in `_credits_internet.md`).
P = portrait, L = landscape. Phone heroes need portrait crops (make `-p` 900×1600 variants from L files, centre/subject crop).

## Hero (6 slides, "Place, Country")
| slide | file | src | orient | phone crop note |
|---|---|---|---|---|
| India — Agra | hero-taj-mahal.jpg | WM | L 3840×2525 | centre crop OK |
| Sri Lanka — Sigiriya | srilanka-sigiriya.jpg | WM | L | rock is centre-left, crop x≈40% |
| Bhutan — Paro | bhutan-tigers-nest.jpg | WM | L | monastery right third, crop x≈65% |
| Nepal — Himalaya | hero-himalaya-dawn.jpg | WM | L | centre OK |
| Indochina — Ha Long Bay | indochina-halong.jpg | WM | L 1600×1200 | **low-res for 1920 desktop**: gap, needs ≥2400px |
| Japan — Kyoto | Japan.webp | OD | L 1670×1114 | pagoda right, crop x≈70%; 1670px max (soft at 1920) |

## Atlas (6 scenes, full-bleed, port of option-3-atlas; needs desktop + `-m` versions)
India → india-royal-palace.jpg (WM, P) or hero-udaipur-palace.jpg (WM, L) · Sri Lanka → sri-lanka.webp (OD, L 1392) ·
Bhutan → bhutan-dzong.jpg (WM, L) · Nepal → nepal-boudhanath.jpg (WM, L) · Indochina → atlas-cambodia.webp (OD, L 2200) ·
Japan → atlas-kyoto.webp (OD, L 2200). OD atlas-hokkaido.webp kept as an alternate for Japan.

## Globe fallback / map hero / country heroes
- Map page hero: Orange DMC video `HOME-Orange-DMC.mp4` (orangedmc.com, 15.7 MB) + poster from hero-himalaya-dawn.
  Needs a compressed copy (≤4 MB, 1280px) made with ffmpeg if available.
- Country heroes: India hero-udaipur-palace · Sri Lanka srilanka-tea-hills (P) · Bhutan bhutan-dzong · Nepal nepal-annapurna (L pano, phone crop centre) ·
  Indochina vietnam-sapa-rice (WM CC0) · Japan japan-fushimi.
- Other OD photography (uses TBD, mostly itinerary cards): Qutub-Minar (P 640×800, small), kno.png.webp (663×450, small),
  ammie-ngo…, clay-banks…, hendrik-cornelissen…, raimond-klavins…, pexels-souvenirpixels…, pexels-sujeet-regmi… (all L 1670).

## Accommodation (9 types × 2 images = 18 slots)
| type | have | gap |
|---|---|---|
| Palace Hotels | stay-heritage-suite (Samode suite), hero-udaipur-palace | — (OK) |
| Heritage Hotels, Havelis & Manors | india-royal-palace | 1 |
| Luxury & Boutique Hotels | stay-luxury-infinity-pool (Mauritius — not our region) | 1–2 |
| Resorts | — | 2 |
| Safari Lodges & Tented Camps | stay-safari-camp (South Africa — not our region) | 1–2 |
| Villas & Private Homes | — | 2 |
| Houseboats & River Cruises | stay-kerala-houseboat, indochina-halong | — |
| Luxury Trains | — | 2 |
| Private Islands & Buy-outs | atlas-philippines.webp (OD) | 1 |
**Gaps: ~12 of 18.** Orange DMC has no hotel/room/restaurant photography. Proposed stand-ins (NOT downloaded; need
approval): Unsplash/Pexels/Wikimedia searches for "Kerala resort", "Rajasthan haveli courtyard", "tented camp India",
"private villa Sri Lanka", "luxury train India interior", "Maldives overwater". Each would be credited in `credits.md`
and tagged `data-placeholder-stock`. Better: client supplies property photos (they have the property names).

## Quiz intro (3 slots) and teaser
quiz-mountain-path (P, but US trail — weak), quiz-market-hands (L, Bhangarh), japan-kyoto-temple (P). Teaser bg: nepal-annapurna.
Suggest swapping the US trail for srilanka-tea-hills (P).

## Itinerary cards / result grid
Blocked: no itineraries data. Will reuse country photos per destination.

## Not usable
atlas-antarctica/iceland/vanuatu/galapagos/patagonia/ice-cave (outside our destinations) — excluded from the build.
japan-mount-fuji shows US Navy aircraft — avoid. quiz-mountain-path is a US trail — avoid where it implies Asia.
