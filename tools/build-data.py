# Bundles data/*.json + the world topojson into JS so pages also work when opened from file:// (no fetch needed).
# Run after editing any JSON:  python3 tools/build-data.py
import json, glob, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = {os.path.basename(p): json.load(open(p)) for p in sorted(glob.glob(os.path.join(root, 'data', '*.json')))}
open(os.path.join(root, 'data', 'site-data.js'), 'w').write('window.ODMC_DATA=' + json.dumps({'data/' + k: v for k, v in d.items()}, ensure_ascii=False, separators=(',', ':')) + ';\n')
w = json.load(open(os.path.join(root, 'assets', 'data', 'countries-110m.json')))
open(os.path.join(root, 'assets', 'data', 'countries-110m.js'), 'w').write('window.ODMC_WORLD=' + json.dumps(w, separators=(',', ':')) + ';\n')
print('ok', list(d))
