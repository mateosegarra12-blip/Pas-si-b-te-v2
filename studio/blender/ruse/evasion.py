"""Décors du camp, 1943 : python evasion.py <cache> camp|chambre|compartiment|suede"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from camp import *
from terrains import fige_tout
def cache_modeles(L): [(setattr(o, 'location', (0, 0, -500)), setattr(o, 'hide_render', True)) for o in L]
def camp():      # camp vers -y, clôture en y=0 et 1.6, forêt après y=18
    def doubles(e, L_):      # mêmes objets recopiés : rapide et léger
        for nom, p in L_:
            q = empty(nom, p)
            for o in list(e.children): c = o.copy(); bpy.context.scene.collection.objects.link(c); c.parent = q; [setattr(k := d.copy(), 'parent', c) or bpy.context.scene.collection.objects.link(k) for d in o.children]
    mats(); portail((0, -6, -500)); L = pins(); r = random.Random(6); e = mirador((-16, 3.4, 0), 0, 'MIRADOR1'); bpy.context.view_layer.update(); doubles(e, [('MIRADOR2', (15, 3.4, 0)), ('MIRADOR3', (50, 3.4, 0)), ('MIRADOR4', (-50, 3.4, 0))]); e = baraque((-16, -34, 0), 0, 24, 'BARAQUE0'); doubles(e, [(f'BARAQUE{i + 1}', p) for i, p in enumerate(((14, -34, 0), (44, -34, 0), (-46, -34, 0), (-16, -54, 0), (14, -54, 0), (44, -54, 0), (-46, -54, 0)))]); plaque(-110, XC, 'SOLA'); plaque(XC, 110, 'SOLB')
    for y, n in ((0, 'CLOTURE1'), (1.6, 'CLOTURE2')): cloture(-60, XC, y, n + 'A'); cloture(XC, 62, y, n + 'B')
    rouleau(-60, XC, .8, nom='ROULEAUA'); rouleau(XC, 62, .8, nom='ROULEAUB')
    for cote in (-1, 1):      # herbes sèches entre la clôture et la forêt
        bm = bmesh.new()
        for i in range(900):
            x, y = (XC - r.uniform(.1, 15) if cote < 0 else XC + r.uniform(.1, 17)), r.uniform(2.5, 21)
            if math.hypot(x, y - SO) > .8: [feuille(bm, (x + r.uniform(-.06, .06), y + r.uniform(-.06, .06), relief_camp(x, y) - .02), (r.uniform(-.35, .35), r.uniform(-.35, .35), 1), r.uniform(.12, .34), .008, .15, 2) for _ in range(4)]
        maille('HERBEA' if cote < 0 else 'HERBEB', bm, (P('herbe43', (.13, .13, .04), (.34, .30, .13), 3, .95, 0, 0),))
    k = 0
    while k < 620:
        x, y = r.uniform(-105, 105), 19 + 90 * r.random() ** 1.5
        if y < 21 and abs(x) < 3: continue
        s = r.uniform(.8, 1.3); copie('PIN' if k % 3 else 'PINB', (x, y, relief_camp(x, y) - .1), (s, s, s * r.uniform(.9, 1.15)), r.uniform(0, 6.28)); k += 1
    for i in range(170): x, y = r.uniform(-80, 80), r.uniform(-95, -68); copie('PIN' if i % 3 else 'PINB', (x, y, -.1), r.uniform(.8, 1.3), r.uniform(0, 6.28))
    for i in range(150): x, y = r.uniform(-60, 60), r.uniform(17.5, 42); copie('SAPIN', (x, y, relief_camp(x, y)), r.uniform(.3, .9), r.uniform(0, 6)) if abs(x) > 3.5 or y > 22 else None
    for i in range(330): x, y = r.uniform(-35, 35), r.uniform(8, 32); copie('FOUGERE', (x, y, relief_camp(x, y)), r.uniform(.5, 1.2), r.uniform(0, 6)) if math.hypot(x, y - SO) > 2 else None
    cache_modeles(L)
def chambre():      # pièce de baraque : sol z=0, mur du fond y=2.4, fenêtre, lits superposés
    from lieux import fenetre, lampe
    w = P('murbar', (.17, .115, .07), (.38, .27, .17), 2.5, .8, 0, .35, (7, 7, .6)); s = P('solbar', (.13, .085, .05), (.30, .205, .125), 3, .8, 0, .3, (7, .6, 1)); li = P('boislit', (.24, .16, .09), (.44, .31, .19), 3, .75, 0, .25, (6, 1, 1)); co = [P(f'couv{i}', tuple(x * .6 for x in c), c, 50, 1, 0, .6) for i, c in enumerate(((.20, .22, .25), (.25, .19, .12), (.17, .20, .13)))]; r = random.Random(3)
    for i in range(32): box((-4 + i * .26, -1.2, -.02), (.25, 8, .04), s, bev=.004); box((-4 + i * .26, 2.45, 1.4), (.25, .05, 2.8), w, bev=.005)
    for sx in (-1, 1): [box((sx * 4.05, -5 + i * .26, 1.4), (.05, .25, 2.8), w, bev=.005) for i in range(30)]
    box((0, -1.2, 2.82), (8.3, 8, .05), w, bev=0); [box((0, y, 2.72), (8.2, .14, .16), li, bev=.01) for y in (-3, -1, 1)]; fenetre((0, 2.42, 1.65), 1.5, 1.2, 'y', (3, 2), (.92, .95, 1), 3.0)
    for x, y, rz in ((-3.25, 1.3, 0), (3.25, 1.3, 0), (-3.25, -1.5, 0), (3.25, -1.5, 0)):
        for sx in (-1, 1): [box((x + sx * .42, y + sy * .95, .95), (.08, .08, 1.9), li, bev=.006) for sy in (-1, 1)]; [box((x + sx * .42, y, z), (.05, 1.95, .14), li, bev=.005) for z in (.42, 1.42)]
        for z in (.42, 1.42): o = box((x, y, z + .12), (.78, 1.85, .16), co[r.randrange(3)], bev=.05); disp(o, .06, .25, 3); o = ball((x, y + .72, z + .26), .2, P('oreiller', (.42, .40, .34), (.62, .60, .53), 30, .9, 0, .2), None, 18, (1.5, .8, .45))
    lampe((0, -.4, 2.0), .65, (.05, .07, .06)); po = P('poele', (.014, .013, .013), (.045, .042, .04), 7, .55, .5, .2); cyl((1.75, 1.9, .1), (1.75, 1.9, .95), .22, po, 28); cyl((1.75, 1.9, .95), (1.75, 1.9, 2.8), .06, po, 16); [cyl((1.75 + .18 * math.cos(a), 1.9 + .18 * math.sin(a), 0), (1.75 + .18 * math.cos(a), 1.9 + .18 * math.sin(a), .12), .02, po, 8) for a in (.5, 2.6, 4.7)]
    for i in range(5): box((-1.5 + .07 * i, 2.25 - .03 * i, .55), (.55, .02, 1.05), P('contreplaque', (.38, .25, .13), (.62, .45, .26), 2.2, .6, 0, .15, (1, 9, 9)), (-.16, .02 * i, 0), .003)
def compartiment():      # compartiment de train : fenêtre en y=0 (extérieur y>0), banquettes face à face en x=-1 et 1
    b = P('boiswag', (.20, .095, .035), (.38, .20, .08), 2.5, .35, 0, .1, (1, 1, 7)); v = P('velours', (.045, .085, .055), (.10, .165, .105), 35, .95, 0, .3); la = M('brass'); c = P('creme2', (.48, .42, .30), (.62, .55, .41), 3, .7, 0, .05)
    box((0, -1, -.03), (2.8, 2.2, .06), P('lino', (.06, .045, .035), (.13, .10, .08), 5, .5, 0, .1), bev=0); box((0, .03, .42), (2.8, .06, .85), b, bev=0); box((0, .03, 2.13), (2.8, .06, .5), b, bev=0); [box((sx * 1.08, .03, 1.37), (.64, .06, 1.1), b, bev=0) for sx in (-1, 1)]; [box((sx * .74, .00, 1.37), (.05, .10, 1.1), la, bev=.01) for sx in (-1, 1)]; [box((0, 0, z), (1.5, .10, .05), la, bev=.01) for z in (.85, 1.90)]; box((0, -1, 2.40), (2.8, 2.2, .05), c, bev=0)
    for sx in (-1, 1):
        box((sx * 1.38, -1, 1.2), (.06, 2.2, 2.4), b, bev=0); o = box((sx * 1.05, -.98, .40), (.62, 1.9, .20), v, bev=.07); o = box((sx * 1.28, -.98, .95), (.14, 1.9, .95), v, (0, sx * .10, 0), .06); box((sx * 1.05, -.98, .16), (.55, 1.9, .3), b, bev=.01); box((sx * 1.24, -.98, 1.55), (.10, .5, .22), P('dentelle', (.62, .58, .48), (.78, .74, .64), 60, .9, 0, .2), bev=.03); [cyl((sx * 1.05, y, 1.98), (sx * 1.36, y, 1.98), .012, la, 8) for y in (-1.8, -1.0, -.2)]; [cyl((sx * (1.05 + .07 * i), -1.9, 1.98), (sx * (1.05 + .07 * i), -.1, 1.98), .006, la, 6) for i in range(5)]; box((sx * 1.18, -1.2, 2.10), (.34, .62, .22), P('valise', (.12, .055, .025), (.24, .12, .055), 8, .5, 0, .2), bev=.03)
        bm = bmesh.new(); R = [[bm.verts.new((sx * (.52 + .22 * i / 14), -.05 - .03 * math.sin(i * 2.1), .88 + 1.04 * j / 6)) for i in range(15)] for j in range(7)]; [setattr(bm.faces.new((R[j][i], R[j][i + 1], R[j + 1][i + 1], R[j + 1][i])), 'smooth', True) for j in range(6) for i in range(14)]; maille('rideau', bm, (P('rideaut', (.16, .045, .03), (.30, .09, .06), 30, .9, 0, .2),))
    box((0, -.17, .80), (.62, .34, .03), b, bev=.008); ball((0, -1, 2.33), .09, lum('ampoulew', (1, .80, .52), 6), None, 20, (1, 1, .6))
def suede():      # port suédois : quai y>6 (z=1.3), maisons rouges, rochers et pins, eau y<6
    L = pins(); r = random.Random(9); gr = P('granits', (.20, .18, .17), (.40, .37, .35), .7, .9, 0, .8); bm = bmesh.new(); N = 90; h = lambda x, y: 1.25 if y < 26 and abs(x) < 46 else 1.25 + max(0, (max(y - 26, (abs(x) - 46) * .8)) / 40) * 16 * (.8 + .6 * noise.noise((x * .03, y * .03, 4))) + 1.2 * noise.noise((x * .12, y * .12, 2)) * min(1, max(y - 26, abs(x) - 46) / 8); G = [[bm.verts.new((x, y, h(x, y))) for x in [-180 + 360 * i / N for i in range(N + 1)]] for y in [6 + 160 * (j / 44) ** 1.5 for j in range(45)]]
    for j in range(44): [setattr(bm.faces.new((G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i])), 'smooth', True) for i in range(N)]
    maille('SOLS', bm, (gr,)); w = P('quaibois', (.20, .16, .12), (.42, .35, .27), 2, .85, 0, .4, (.5, 7, 1)); box((0, 10, 1.12), (92, 9, .4), w, bev=.03); [box((-45.8 + i * .5, 10, 1.335), (.47, 9, .05), w, bev=.008) for i in range(184)]; [cyl((x, 5.6, -2), (x, 5.6, 2.0), .17, w, 12) for x in range(-44, 46, 4)]; fa = P('faluns', (.28, .030, .018), (.40, .058, .032), 1.5, .85, 0, .25, (6, 6, .5)); bl = P('blancs', (.66, .64, .59), (.80, .78, .73), 5, .6, 0, .05); to = P('tuiless', (.07, .05, .045), (.15, .11, .095), 5, .85, 0, .6); vi = P('vitre', (.01, .02, .03), (.03, .05, .06), 3, .12, .2, 0); ja = P('ocre', (.50, .33, .09), (.64, .45, .15), 1.5, .8, 0, .2, (6, 6, .5))
    for i, (x, y, l, H) in enumerate(((-38, 20, 8, 5), (-27, 21, 9, 6.5), (-15.5, 20, 8, 5), (-5, 21, 9, 6.8), (6, 20, 8, 5.2), (16.5, 21, 9, 6.5), (28, 20, 9, 5), (39, 21, 8, 6.2), (-20, 34, 9, 6), (2, 36, 10, 6), (24, 35, 9, 6))):
        m = ja if i in (3, 6, 8) else fa; z = h(x, y) - .2; box((x, y, z + H / 2), (l, 7, H), m, bev=0); prisme('pis', [(-l / 2, 0), (l / 2, 0), (0, l * .48)], -3.5, 3.5, m).location = (x, y, z + H); a = math.atan2(l * .48, l / 2); [box((x + sx * (l / 4 + .12), y, z + H + l * .24 + .05), (math.hypot(l / 2, l * .48) + .5, 7.7, .14), to, (0, sx * a, 0), .02) for sx in (-1, 1)]; [box((x + sx * l / 2, y - 3.52, z + H / 2), (.22, .1, H), bl, bev=.01) for sx in (-1, 1)]; [box((x + sx * l * .25, y - 3.62, z + H + l * .24 - .08), (math.hypot(l / 2, l * .48) + .5, .1, .24), bl, (0, sx * a, 0), .01) for sx in (-1, 1)]
        for e_ in range(2 if H > 6 else 1):
            for k in (-1, 0, 1):
                if e_ == 0 and k == 0: box((x, y - 3.54, z + 1.25), (1.1, .1, 2.2), bl, bev=.02); continue
                X, Z = x + k * l * .30, z + 1.8 + e_ * 2.7; box((X, y - 3.54, Z), (1.15, .1, 1.35), bl, bev=.01); [box((X + a_ * .26, y - 3.60, Z + b_ * .31), (.45, .04, .55), vi, bev=0) for a_ in (-1, 1) for b_ in (-1, 1)]
        box((x, y - 3.54, z + H + l * .16), (.9, .1, 1.0), bl, bev=.01); box((x, y - 3.60, z + H + l * .16), (.7, .04, .8), vi, bev=0)
    for i in range(260):
        x, y = r.uniform(-150, 150), r.uniform(31, 140)
        if any(abs(x - a) < 7 and abs(y - b) < 6 for a, b in ((-20, 34), (2, 36), (24, 35))): continue
        copie('PIN' if i % 2 else 'SAPIN', (x, y, h(x, y) - .2), r.uniform(.8, 1.2) * (1 if i % 2 else 2), r.uniform(0, 6))
    for i in range(9): x = -40 + i * 10 + r.uniform(-2, 2); [box((x + r.uniform(-.8, .8), 12.5 + r.uniform(-.5, .5), 1.36 + .28 + .5 * j), (.8, .7, .5), M('plank'), (0, 0, r.uniform(-.2, .2)), .01) for j in range(1 + i % 2)]; tour('tonneau', [(.26, 0), (.33, .22), (.34, .42), (.33, .62), (.26, .86), (.001, .86)], M('wood'), 24).location = (x + 2, 12.6, 1.36)
    cache_modeles(L)
if __name__ == '__main__':
    cache, which = sys.argv[1], sys.argv[2]; os.makedirs(cache, exist_ok=True); reset(); random.seed(4); globals()[which](); fige_tout(); bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{which}.blend', compress=False); print('OK', which, len(bpy.context.scene.objects), sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH'))
