# Builds country.html (Enchanting Sri Lanka) as STATIC HTML from verbatim source content.
# Content: content/enchanting-sri-lanka.md + .days.json (day text from raw source HTML) + .map.json (route geometry).
# Run: python3 tools/build-itinerary.py
import json, os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = html.escape
days = json.load(open(os.path.join(ROOT, 'content', 'enchanting-sri-lanka.days.json')))
geo = json.load(open(os.path.join(ROOT, 'content', 'enchanting-sri-lanka.map.json')))
P = lambda f: open(os.path.join(ROOT, 'tools', 'partials', f)).read()
IMG = 'assets/img/sri-lanka/'
PHOTOS = {
  'cafe': ('cafe', 1707, 2560, "Beachfront cafe with string lights and palm trees above a rocky shore at dusk"),
  'lotus': ('lotus', 1707, 2560, "Lotus Tower in Colombo above railway tracks at sunset"),
  'pickers': ('pickers', 640, 1024, "Tea pickers with cane baskets on their backs working across a terraced tea estate in Sri Lanka's hill country"),
  'window': ('train-window', 640, 853, "Woman leaning from a train window along a winding hill-country railway"),
  'station': ('kandy-station', 640, 960, "Red train carriage at a platform beside a Kandy station sign"),
  'weligama': ('weligama', 1740, 1230, "Aerial view of a sandy cove with beach umbrellas, a resort pool and turquoise sea"),
  'bungalow': ('bungalow', 2175, 1450, "Colonial planter's bungalow with a green tiled roof, a garden table and a stone path across the lawn on a Sri Lankan tea estate"),
  'shophouses': ('shophouses', 2560, 1597, "Dusk street lined with colonial-style shophouses under a pink sky"),
}
SIZES = {k: [w for w in (640, 1280, 1920) if w <= v[1]] for k, v in PHOTOS.items()}
def pic(key, sizes='100vw', eager=False, cls='', pos=None, decorative=False):
  stem, w, h, a = PHOTOS[key]; ws = SIZES[key]
  src = f'{IMG}{stem}-{ws[min(1, len(ws) - 1)]}.webp'
  srcset = ', '.join(f'{IMG}{stem}-{x}.webp {x}w' for x in ws)
  dw = ws[-1]; dh = round(h * dw / w)
  load = 'fetchpriority="high" decoding="async"' if eager else 'loading="lazy" decoding="async"'
  style = f' style="object-position:{pos}"' if pos else ''
  return f'<img class="{cls}" src="{src}" srcset="{srcset}" sizes="{sizes}" width="{dw}" height="{dh}" alt="{"" if decorative else E(a)}" {load}{style}>'
STAYS = [
  dict(id='negombo', no='I', place='Negombo', hotel='Wallawwa', loc='Kotugoda', days=[1], photo='lotus', tone='wine'),
  dict(id='sigiriya', no='II', place='Sigiriya', hotel='Water Garden Sigiriya', loc='Sigiriya', days=[2, 3], photo='shophouses', tone='ink'),
  dict(id='kandy', no='III', place='Kandy', hotel='The Kandy House', loc='Kandy', days=[4], photo='station', tone='wine'),
  dict(id='hatton', no='IV', place='Hatton', hotel='Ceylon Tea Trails', loc='Dickoya', days=[5, 6, 7], photo='pickers', tone='ink'),
  dict(id='weligama', no='V', place='Weligama', hotel='Cape Weligama', loc='Weligama', days=[8, 9], photo='weligama', tone='teal'),
]
nights = lambda st: f"{len(st['days'])} {'night' if len(st['days']) == 1 else 'nights'}"
dayrange = lambda st: f"Day {st['days'][0]}" if len(st['days']) == 1 else f"Days {st['days'][0]}\u2013{st['days'][-1]}"
pad = lambda n: f'{n:02d}'
def day_html(n, chapter):
  d = days[n - 1]; title = d['title']; label = title.split(': ', 1)[1]
  stay = '' if n == 10 else f'<p class="dy__stay"><span class="dy__k">Overnight</span> {E(label)}</p>'
  paras = ''.join(f'<p>{E(p)}</p>' for p in d['paras'])
  return f'''<article class="dy" id="day-{n}" data-day="{n}" aria-labelledby="day-{n}-t">
  <header class="dy__head"><span class="dy__num" aria-hidden="true">{pad(n)}</span>
    <div class="dy__meta"><p class="dy__eyebrow">Day {n} of 10 \u00b7 {E(chapter)}</p>
    <h3 class="dy__title" id="day-{n}-t">{E(title)}</h3>{stay}</div></header>
  <div class="dy__body">{paras}</div>
</article>'''
chapters = ''
for st in STAYS:
  ds = ''.join(day_html(n, st['place']) for n in st['days'])
  span = dayrange(st)
  if st['id'] == 'weligama': ds += day_html(10, 'Departure'); span = 'Days 8\u201310'
  chapters += f'''<section class="ch ch--{st['tone']}" id="ch-{st['id']}" aria-labelledby="ch-{st['id']}-t">
  <div class="ch__open"><figure class="ch__media">{pic(st['photo'], '100vw', pos='50% 45%')}</figure>
    <div class="ch__plate"><p class="ch__no">Chapter {st['no']} \u00b7 {span}</p>
      <h2 class="ch__title" id="ch-{st['id']}-t">{E(st['place'])}</h2>
      <p class="ch__stay"><span>{E(st['hotel'])}</span> \u00b7 {E(st['loc'])} \u00b7 {nights(st)}</p></div></div>
  <div class="ch__days">{ds}</div>
</section>\n'''
S = geo['stops']
legs = 'M' + ' L'.join(f'{S[k][0]},{S[k][1]}' for k in 'ABCDE')
side = {'A': 'l', 'B': 'r', 'C': 'r', 'D': 'r', 'E': 'r'}
stops = ''.join(f'<g class="rt__stop" data-stop="{k}"><circle cx="{S[k][0]}" cy="{S[k][1]}" r="13"/><text class="rt__letter" x="{S[k][0]}" y="{S[k][1] + 4.5}">{k}</text><text class="rt__name" text-anchor="{"end" if side[k] == "l" else "start"}" x="{S[k][0] + (-20 if side[k] == "l" else 20)}" y="{S[k][1] + 5}">{S[k][2]}</text></g>' for k in 'ABCDE')
mapsvg = f'''<svg class="rt__svg" viewBox="-90 0 {geo['W'] + 120} {geo['H']}" role="img" aria-labelledby="rt-svg-t"><title id="rt-svg-t">Route: A Negombo, B Sigiriya, C Kandy, D Hatton, E Weligama</title>
  <path class="rt__land" d="{geo['d']}"/><path class="rt__ghost" d="{legs}"/><path class="rt__line" d="{legs}" pathLength="1"/>
  <g class="rt__aside"><circle cx="{S['anu'][0]}" cy="{S['anu'][1]}" r="4"/><text x="{S['anu'][0] + 10}" y="{S['anu'][1] + 4}">Anuradhapura</text></g>{stops}</svg>'''
RAILP = ['Negombo', 'Sigiriya', 'Sigiriya', 'Kandy', 'Hatton', 'Hatton', 'Hatton', 'Weligama', 'Weligama', 'Departure']
rail = ''.join(f'<li><a href="#day-{n}" data-rail="{n}"><span class="rail__n">{pad(n)}</span><span class="rail__p">{p}</span></a></li>' for n, p in zip(range(1, 11), RAILP))
HL = ["Visit historic Sigiriya and Anuradhapura", "Scenic drive through the highlands to Hatton", "A special tea experience amid the tea gardens", "Spa sessions at Cape Weligama"]
hl = ''.join(f'<li class="hl__item"><span class="hl__n" aria-hidden="true">{pad(i + 1)}</span><span class="hl__t">{E(t)}</span></li>' for i, t in enumerate(HL))
hotels = ''.join(f'''<li class="st__row"><span class="st__n" aria-hidden="true">{st['no']}</span>
  <div class="st__main"><h3 class="st__name">{E(st['hotel'])}</h3><p class="st__loc">{E(st['loc'])}</p></div>
  <p class="st__when">{dayrange(st)} \u00b7 {nights(st)}</p>
  <p class="st__todo" data-todo="hotel-description">TODO: hotel description and photo \u2014 not provided on the source page</p></li>''' for st in STAYS)
mosaic = ''.join(f'<figure class="hm hm--{i + 1}">{pic(k, "(min-width:1100px) 24vw, 50vw", eager=i < 3)}</figure>' for i, k in enumerate(['cafe', 'lotus', 'pickers', 'window', 'station', 'weligama', 'bungalow', 'shophouses']))
jsonld = {"@context": "https://schema.org", "@type": "TouristTrip", "name": "Enchanting Sri Lanka",
  "description": "Tranquil and tropical, Sri Lanka is a true piece of paradise. This teardrop shaped island is full of wonder and serendipity.",
  "touristType": ["Adventure", "Nature", "Slow Travel"], "provider": {"@type": "TravelAgency", "name": "Orange DMC", "url": "https://orangedmc.com/"},
  "itinerary": {"@type": "ItemList", "numberOfItems": 10, "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": d['title'], "description": ' '.join(d['paras'])} for i, d in enumerate(days)]}}
body = P('itinerary-body.html')
for k, v in dict(MOSAIC=mosaic, HIGHLIGHTS=hl, MAPSVG=mapsvg, HOTELS=hotels, RAIL=rail, CHAPTERS=chapters, HEAD=P('head.html'), SCRIPTS=P('scripts.html'),
                 JSONLD=json.dumps(jsonld, ensure_ascii=False), PIC_BUNGALOW=pic('bungalow', '(min-width:1100px) 50vw, 100vw'),
                 PIC_CAFE=pic('cafe', '(min-width:1100px) 30vw, 70vw', pos='50% 60%'), PIC_WINDOW=pic('window', '(min-width:1100px) 22vw, 50vw')).items():
  body = body.replace('{{' + k + '}}', v)
assert '{{' not in body, body[body.find('{{'):body.find('{{') + 40]
open(os.path.join(ROOT, 'country.html'), 'w').write(body)
print('country.html written', len(body))
