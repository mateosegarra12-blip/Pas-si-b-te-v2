"""Décors des mers du Sud, 1942 : python tropiques.py <cache> dragueur|lagon|java|musee"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from iles import *
from terrains import fige_tout
ILES = ((-62, 6, 27, 12, 9.5, 3, .25), (62, -4, 25, 13, 8.5, 7, -.15))      # x, y, demi-axes, hauteur, graine, angle ; le navire se cache en (0, 0), couché le long de x
def cache_modeles(L): [(setattr(o, 'location', (0, 0, -500)), setattr(o, 'hide_render', True)) for o in L]
def dragueur():      # un seul objet pour le navire, plus les modèles de plantes
    e = dragueur_(); plantes(); fige_tout(); L = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.parent == e]; o = join(L, 'DRAGUEUR'); o.parent = None; bpy.data.objects.remove(e)
def lagon():      # deux vraies îles de part et d'autre, d'autres au loin
    L = plantes()
    for x, y, a, b, h, s, rz in ILES: ile(x, y, a, b, h, s, rz, 170, 18)
    for i, (x, y, a, b, h) in enumerate(((-260, 420, 90, 30, 34), (210, 520, 120, 36, 46), (20, 760, 200, 50, 60), (-420, 300, 70, 26, 22), (430, 330, 60, 24, 20))): ile(x, y, a, b, h, 20 + i, 0, 120, 0, 'ILOT', False)
    cache_modeles(L)
def java():      # plage le long de x à y=0, mer vers -y, jungle et volcan vers +y
    L = plantes(); r = random.Random(4); bm = bmesh.new(); N, K = 110, 50; h = lambda x, y: (min(1.3, y * .11) if y < 12 else 1.3 + min(1, (y - 12) / 60) * 9 * (.7 + .8 * noise.noise((x * .018, y * .018, 2))) + 3 * noise.noise((x * .05, y * .05, 1))) + .25 * noise.noise((x * .2, y * .2, 1)); G = [[bm.verts.new((x, y, h(x, y))) for x in [-220 + 440 * i / N for i in range(N + 1)]] for y in [-14 + 290 * (j / K) ** 1.7 for j in range(K + 1)]]
    for j in range(K):
        for i in range(N): bm.faces.new((G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i])).smooth = True
    maille('SOLJAVA', bm, (m_ile(),)); vo = P('volcan', (.035, .075, .030), (.13, .16, .085), .02, .95, 0, .6)
    for x, y, R_, H in ((60, 620, 330, 210), (-260, 780, 360, 150)):
        bm = bmesh.new(); S = []
        for k in range(15): t = k / 14; q = R_ * (1 - t) ** 1.55 + R_ * .07; S.append([bm.verts.new((x + q * math.cos(a) * (1 + .07 * noise.noise((math.cos(a) * 4, math.sin(a) * 4, t))), y + q * math.sin(a), H * t + 9 * noise.noise((math.cos(a) * 5, math.sin(a) * 5, t * 2)) * (1 - t) - 4)) for a in [2 * math.pi * i / 72 for i in range(72)]])
        for a, b in zip(S, S[1:]): [setattr(bm.faces.new((a[i], a[(i + 1) % 72], b[(i + 1) % 72], b[i])), 'smooth', True) for i in range(72)]
        maille('VOLCAN', bm, (vo,))
    for i in range(330): y = 15 + 120 * r.random() ** 1.9; x = r.uniform(-120 - y * .3, 120 + y * .3); k = r.choice(('FEUILLU', 'FEUILLU', 'BUISSON')); copie(k, (x, y, h(x, y) - .4), r.uniform(1.2, 2.1), r.uniform(0, 6.28))
    for i in range(60): x = r.uniform(-90, 90); y = r.uniform(9, 19); copie('PALMIER', (x, y, h(x, y) - .1), r.uniform(1.0, 1.7), r.uniform(0, 6.28), (r.uniform(-.15, .15), r.uniform(-.1, .25)))
    haut_fond(0, 0, 320, 42, 0); cache_modeles(L)
def musee():      # quai en brique y>6 (z=1.3), navire amarré le long de x en y=0, maisons hollandaises au fond
    from lieux import m_brique, fenetre
    q = m_brique('quai', (.14, .085, .065), (.24, .145, .11), (.10, .09, .08), 1, .5, .16, .012); box((0, 26, -1.2), (170, 40, 5), q, bev=.04); box((0, 26, 1.32), (170, 40, .06), m_brique('pave', (.20, .17, .15), (.32, .28, .25), (.11, .10, .09), 1, .22, .11, .01, .85, 'XY', .5), bev=0); box((0, 6.3, 1.40), (170, .6, .16), P('granit', (.28, .27, .26), (.42, .41, .39), 6, .8, 0, .2), bev=.03); r = random.Random(3); bl = P('blancm', (.62, .60, .55), (.80, .78, .72), 5, .55, 0, .05); vi = P('vitre', (.01, .02, .03), (.03, .05, .06), 3, .12, .2, 0); to = P('tuiles2', (.12, .05, .035), (.24, .10, .065), 5, .85, 0, .6); x = -56; i = 0
    while x < 56:      # façades à pignon
        w = r.uniform(6.2, 8.4); H = r.uniform(8.5, 11.5); c = r.choice(((.26, .085, .055), (.20, .095, .06), (.13, .06, .05), (.34, .20, .13))); m = m_brique(f'brf{i % 5}', tuple(v * .8 for v in c), tuple(v * 1.25 for v in c), (.36, .33, .29), 1, .24, .08, .008); xc = x + w / 2; box((xc, 29, 1.3 + H / 2), (w - .05, 8, H), m, bev=0); pi = [(-w / 2, H), (-w / 2, H + .8), (-w * .34, H + .8), (-w * .34, H + 2.0), (-w * .20, H + 2.0), (-w * .20, H + 3.1), (w * .20, H + 3.1), (w * .20, H + 2.0), (w * .34, H + 2.0), (w * .34, H + .8), (w / 2, H + .8), (w / 2, H)]; o = prisme('pig', pi, -.2, .2, m); o.location = (xc, 25.1, 1.3); o = prisme('toitm', [(-w / 2, H), (w / 2, H), (0, H + 2.9)], .2, 7.6, to); o.location = (xc, 25.2, 1.3)
        for a, b in zip(pi[1:-1], pi[2:-1]):
            if abs(a[1] - b[1]) < .01: box((xc + (a[0] + b[0]) / 2, 25.0, 1.3 + a[1] + .05), (abs(a[0] - b[0]) + .12, .5, .12), bl, bev=.01)
        for e_ in range(3):
            for k in range(3):
                if e_ == 0 and k == 1: box((xc, 24.94, 2.45), (1.15, .12, 2.3), P(f'portem{i % 3}', ((.03, .09, .05), (.06, .07, .15), (.18, .03, .025))[i % 3], None, 5, .4, 0, 0), bev=.02); continue
                X = xc + (k - 1) * w * .29; Z = 1.3 + 1.7 + e_ * (H - 1.2) / 3; box((X, 24.96, Z), (1.25, .12, 1.75), bl, bev=.01); [box((X + sx * .29, 24.90, Z + sz * .41), (.50, .06, .74), vi, bev=.005) for sx in (-1, 1) for sz in (-1, 1)]
        x += w; i += 1
    for x in range(-40, 41, 10): cyl((x, 8.0, 1.3), (x, 8.0, 2.0), .22, M('steel'), 20, .17); ball((x, 8.0, 2.02), .24, M('steel'), None, 18, (1, 1, .5)); cyl((x + 5, 12, 1.3), (x + 5, 12, 5.6), .06, M('steel'), 12); ball((x + 5, 12, 5.75), .22, lum('lanterne', (1, .86, .62), 3), None, 16)
    box((-3, 3.95, 2.0), (1.3, 5.2, .08), M('plank'), (math.radians(-9), 0, 0), .01); pancarte('MUSEUM', (14, 10.9, 3.6), .75, bl); box((14, 11.0, 3.6), (4.6, .12, 1.3), P('panneaum', (.012, .03, .09), (.02, .05, .13), 5, .5, 0, 0), bev=.03); [cyl((14 + sx * 1.9, 11.05, 1.3), (14 + sx * 1.9, 11.05, 3.6), .06, M('steel'), 12) for sx in (-1, 1)]; [curve([(a, 4.0, 2.9), ((a + b) / 2, 6, 1.9), (b, 7.9, 1.75)], .03, M('rope')) for a, b in ((-25, -30), (24, 30), (-10, -20), (10, 20))]
if __name__ == '__main__':
    cache, which = sys.argv[1], sys.argv[2]; os.makedirs(cache, exist_ok=True); reset(); random.seed(4); globals()[which](); fige_tout(); bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{which}.blend', compress=False); print('OK', which, len(bpy.context.scene.objects), sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH'))
