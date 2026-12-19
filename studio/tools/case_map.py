# Convertit les comtés cérémoniels du Royaume-Uni (GeoJSON) en chemins SVG pour le moteur (version anglaise).
# Usage : python3 -I tools/case_map.py uk-ceremonial-counties.geojson src/akte/data/uk_counties.json
import json, math, sys
from shapely.geometry import shape, mapping
from shapely.ops import unary_union
src, out = sys.argv[1:3]
PROJ = {'lat0': 54.5, 'minlon': -8.25, 'maxlon': 1.85, 'maxlat': 60.95}
K = math.cos(math.radians(PROJ['lat0']))
MINX, MAXX, MINY, MAXY = PROJ['minlon'] * K, PROJ['maxlon'] * K, 49.85, PROJ['maxlat']
Wm = 1000; S = Wm / (MAXX - MINX); Hm = (MAXY - MINY) * S
def P(lon, lat): return ((lon * K - MINX) * S, (MAXY - lat) * S)
def dp(pts, eps):
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]; dx, dy = b[0]-a[0], b[1]-a[1]; L = math.hypot(dx, dy) or 1e-9
    i, dm = 0, 0
    for k in range(1, len(pts)-1):
        d = abs(dy*pts[k][0] - dx*pts[k][1] + b[0]*a[1] - b[1]*a[0]) / L
        if d > dm: i, dm = k, d
    if dm > eps: return dp(pts[:i+1], eps)[:-1] + dp(pts[i:], eps)
    return [a, b]
def rings(g):
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    for poly in polys:
        for ring in poly: yield ring
def path(g, eps, minpts=3):
    d = []; area = 0; cx = cy = 0
    for ring in rings(g):
        raw = [P(*c[:2]) for c in ring[:-1]]
        h = len(raw) // 2
        pts = dp(raw[:h+1], eps)[:-1] + dp(raw[h:] + raw[:1], eps)[:-1] if len(raw) > 4 else raw
        if len(pts) < minpts: continue
        d.append('M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + 'Z')
        for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
            c = x1*y2 - x2*y1; area += c; cx += (x1+x2)*c; cy += (y1+y2)*c
    area /= 2
    return ''.join(d), (cx/(6*area), cy/(6*area)) if area else (0, 0), abs(area)
feats = [f for f in json.load(open(src))['features'] if f['properties'].get('county')]
res = {'w': Wm, 'h': round(Hm, 1), 'proj': PROJ, 'kreise': []}
for f in feats:
    d, (cx, cy), a = path(f['geometry'], 0.5, 4)
    res['kreise'].append({'n': f['properties']['county'], 't': 'Kreis', 'l': '', 'd': d, 'x': round(cx, 1), 'y': round(cy, 1), 'a': round(a)})
u = unary_union([shape(f['geometry']).buffer(0.002) for f in feats]).simplify(0.002)
res['outline'] = path(mapping(u), 0.7, 4)[0]
json.dump(res, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(res['kreise']), 'comtés', res['h'])
