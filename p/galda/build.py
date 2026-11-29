"""Expand {{pic name | sizes | alt | eager?}} in src/index.html → index.html, using img/images.json (from img.py).
usage: python3 build.py"""
import json, re, os
H = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(os.path.join(H, 'img/images.json')))
WIDTHS = [360, 720, 1200]

def pic(m):
    parts = [p.strip() for p in m.group(1).split('|')]
    name, sizes, alt = parts[0], parts[1], parts[2]
    eager = len(parts) > 3 and parts[3] == 'eager'
    w, h = M[name]['w'], M[name]['h']
    ws = [x for x in WIDTHS if x < w] + [min(w, WIDTHS[-1])]
    ws = sorted(set(ws))
    ss = lambda ext: ', '.join(f'img/{name}-{x}.{ext} {x}w' for x in ws)
    mid = ws[1] if len(ws) > 1 else ws[0]
    load = 'loading="eager" fetchpriority="high"' if eager else 'loading="lazy"'
    return (f'<picture><source type="image/avif" srcset="{ss("avif")}" sizes="{sizes}">'
            f'<source type="image/webp" srcset="{ss("webp")}" sizes="{sizes}">'
            f'<img src="img/{name}-{mid}.jpg" srcset="{ss("jpg")}" sizes="{sizes}" width="{w}" height="{h}" alt="{alt}" {load} decoding="async"></picture>')

src = open(os.path.join(H, 'src/index.html')).read()
out = re.sub(r'\{\{pic (.+?)\}\}', pic, src)
open(os.path.join(H, 'index.html'), 'w').write(out)
print('built index.html', len(out), 'bytes')
