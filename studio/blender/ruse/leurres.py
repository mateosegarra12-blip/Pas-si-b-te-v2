"""Décors de l'armée fantôme : python leurres.py <cache> bocage|grange|rhin|archives|salon50"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fantome import *
from terrains import fige_tout
from lieux import maison, fenetre, lampe, m_brique
def range_(L): [(setattr(o, 'location', (0, 0, -500)), setattr(o, 'hide_render', True)) for o in L]
def relief_pre(x, y): d = min(1, max(0, math.hypot(x, y) - 9) / 14); return d * (.55 * noise.noise((x * .035, y * .035, 2)) + .10 * noise.noise((x * .2, y * .2, 5))) + .02 * noise.noise((x * .8, y * .8, 1)) + max(0, y - 60) * .05 * (1 + .6 * noise.noise((x * .02, y * .02, 8)))
def m_pre(nom='pre', a=(.085, .130, .024), b=(.225, .275, .075), t=(.24, .18, .10)):
    """Herbe de près, avec des plaques plus sèches ; chemin de terre le long de x = 8."""
    m = bpy.data.materials.get(nom)
    if m: return m
    m = P(nom, a, b, .35, .95, 0, .6); n, l = nodes(m); d = bsdf(m); s = d.inputs['Base Color'].links[0].from_socket; g = n.new('ShaderNodeNewGeometry'); z = n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 7; z.inputs['Detail'].default_value = 8; l.new(g.outputs['Position'], z.inputs['Vector']); r = n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7; r.inputs['To Min'].default_value = .55; r.inputs['To Max'].default_value = 1.35; l.new(z.outputs[0], r.inputs[0]); h = n.new('ShaderNodeHueSaturation'); l.new(r.outputs[0], h.inputs['Value']); l.new(s, h.inputs['Color']); l.new(h.outputs[0], d.inputs['Base Color']); return m
def terrain(nom, f, m, X, Y):
    bm = bmesh.new(); V = [[bm.verts.new((x, y, f(x, y))) for x in X] for y in Y]
    for a, b in zip(V, V[1:]): [setattr(bm.faces.new((a[i], a[i + 1], b[i + 1], b[i])), 'smooth', True) for i in range(len(X) - 1)]
    return maille(nom, bm, (m,))
def touffes(nom, n, zone, f, r, evite=lambda x, y: False, h=(.08, .24), c=((.06, .10, .018), (.24, .27, .08))):
    bm = bmesh.new()
    for i in range(n):
        x, y = zone(r)
        if evite(x, y): continue
        for _ in range(5): feuille(bm, (x + r.uniform(-.07, .07), y + r.uniform(-.07, .07), f(x, y) - .02), (r.uniform(-.45, .45), r.uniform(-.45, .45), 1), r.uniform(*h), .010, .2, 2)
    return maille(nom, bm, (P('brin' + nom, *c, 3, .95, 0, 0),))
def tous_modeles(): return [char(), char('VRAICHAR', True), canon(), avion_g(), halftrack(), pavillon()]
def bocage():      # pré normand : scène autour de (0, 0), route le long de y en x=9, haie au fond en y=26, ferme et clocher
    L = plantes(); r = random.Random(4); MD = tous_modeles(); f = relief_pre; X = [-160, -120, -90, -70] + [-54 + i * 1.5 for i in range(72)] + [70, 90, 120, 160]; Y = [-90, -70, -55] + [-42 + i * 1.5 for i in range(72)] + [75, 90, 110, 140, 180, 230]; terrain('PRE', f, m_pre(), X, Y)
    bm = bmesh.new(); R = [[bm.verts.new((9 + u * 1.9 + .5 * math.sin(y * .06), y, f(9, y) + .11 - .07 * (abs(u) > .8) + .025 * noise.noise((u * 3, y, 2)) - .03 * (abs(abs(u) - .45) < .15))) for u in [-1 + i * .1 for i in range(21)]] for y in [-60 + i * .9 for i in range(135)]]
    for a, b in zip(R, R[1:]): [setattr(bm.faces.new((a[i], a[i + 1], b[i + 1], b[i])), 'smooth', True) for i in range(20)]
    maille('ROUTE', bm, (P('cheminb', (.20, .145, .085), (.42, .33, .21), 1.4, .97, 0, .8),)); z9 = lambda x, y: abs(x - 9 - .5 * math.sin(y * .06)) < 2.0
    touffes('HERBE1', 5200, lambda q: (q.gauss(0, 9), q.gauss(-1, 9)), f, r, z9, (.05, .16)); touffes('HERBE2', 2600, lambda q: (q.choice((-1, 1)) * q.uniform(1.9, 3.2) + 9, q.uniform(-45, 45)), f, r, z9, (.15, .42)); fl = touffes('FLEURS', 420, lambda q: (q.uniform(-16, 16), q.uniform(-14, 18)), f, r, z9, (.04, .09), ((.55, .50, .38), (.85, .80, .62)))
    for i in range(330):      # haies
        k = i % 5; x, y = ((r.uniform(-95, 95), 27 + r.uniform(-1.4, 1.4)), (-34 + r.uniform(-1.4, 1.4), r.uniform(-50, 90)), (13.2 + r.uniform(-.5, .5), r.uniform(-50, 24)), (r.uniform(-95, 95), 62 + r.uniform(-1.5, 1.5)), (46 + r.uniform(-1.5, 1.5), r.uniform(-50, 90)))[k]
        if abs(y - 27) < 2.5 and abs(x - 9) < 4: continue
        s = r.uniform(.9, 1.5); copie('BUISSON', (x, y, f(x, y) - .1), (s, s, s * r.uniform(1.0, 1.7)), r.uniform(0, 6))
    for i in range(120):
        k = i % 4; x, y = ((r.uniform(-95, 95), 28 + r.uniform(-1.5, 2.5)), (-35 + r.uniform(-2, 2), r.uniform(-50, 90)), (r.uniform(-120, 120), 63 + r.uniform(0, 9)), (r.uniform(-150, 150), r.uniform(80, 170)))[k]; s = r.uniform(1.1, 2.1)
        if abs(x - 9) > 4: copie('FEUILLU', (x, y, f(x, y) - .2), (s, s, s * r.uniform(.9, 1.2)), r.uniform(0, 6))
    for x, y, rz, w in ((-17, 40, .15, 10), (-29, 44, -.5, 8), (24, 46, -.25, 9)): m = maison(x, y, rz, w, 6, 3.4); m.location.z = f(x, y) - .2
    pi = P('pierrec', (.26, .24, .20), (.46, .43, .37), 2.5, .9, 0, .6); ar = P('ardoiseb', (.04, .045, .055), (.10, .11, .13), 6, .7, 0, .4); x, y = -4, 84; z = f(x, y) - .5; box((x, y, z + 5), (4.4, 4.4, 11), pi, bev=.05); cyl((x, y, z + 10.4), (x, y, z + 20), 3.0, ar, 4, .05); box((x + 8, y + 1, z + 3), (13, 7, 6.5), pi, bev=.05); prisme('nef', [(-4, z + 6.2), (4, z + 6.2), (0, z + 10.5)], x + 1.6, x + 15, ar).rotation_euler = (0, 0, math.radians(90)); bpy.context.object and None; o = bpy.data.objects['nef']; o.location = (x + 8 + 8.3 - 8.3, 0, 0); bpy.data.objects.remove(o); [box((x + 8, y + 1 + s * 2.0, z + 8.0), (13.4, 5.2, .25), ar, (s * -.75, 0, 0), .02) for s in (-1, 1)]; [box((x, y - 2.22, z + 8), (1.1, .1, 2.0), P('noirtente', (.01, .01, .008), (.03, .03, .02), 5, 1, 0, 0), bev=0)]
    for x, y, rz in ((-13, 15, 10), (-20, 16, -6), (-27, 14, 4), (-16.5, 21.5, 0)): tente((x, y, f(x, y)), rz)
    cb = P('caisse44', (.12, .12, .055), (.24, .23, .12), 4, .8, 0, .3); [box((-8.5 + (i % 4) * 1.02 + r.uniform(-.1, .1), 13.5 + (i // 4) * .8, f(-8, 13) + .26 + .5 * (i % 3 == 0)), (.95, .6, .5), cb, (0, 0, r.uniform(-.1, .1)), .012) for i in range(8)]; range_(L + MD)
def grange():      # atelier dans une grange : flanc de char à peindre à gauche (x -3), table à dessin au milieu (x 0), table de son à droite (x 3) ; mur y=3
    r = random.Random(7); w = P('bardage', (.11, .078, .048), (.31, .225, .145), 2.6, .88, 0, .45, (7, 7, .6)); po = P('poutre', (.10, .066, .036), (.25, .17, .10), 3, .85, 0, .5, (1, 1, 5)); s = P('terrebattue', (.20, .15, .095), (.37, .29, .19), 2.2, .97, 0, .5); disp(box((0, -1, -.05), (15, 12, .1), s, bev=0), .03, .5, 5)
    for i in range(44): box((-6.6 + i * .30, 3.1, 2.6), (.285, .05, 5.2), w, bev=.005)
    for sx in (-1, 1): [box((sx * 6.6, -5 + i * .30, 2.6), (.05, .285, 5.2), w, bev=.005) for i in range(28)]
    for x in (-4.4, -1.5, 1.5, 4.4): box((x, 2.95, 2.6), (.2, .2, 5.2), po, bev=.015); [box((x + k * .5, 2.93, 4.0), (.13, .13, 1.5), po, (0, k * .78, 0), .01) for k in (-1, 1)]
    for z in (3.4, 5.1): box((0, 2.9, z), (13.4, .2, .22), po, bev=.015)
    [fenetre((x, 3.06, 2.05), 1.25, 1.25, 'y', (3, 3), (1, .93, .80), 3.0) for x in (-3.0, 0, 3.0)]; [lampe((x, .3, 3.05), 1.6, (.05, .07, .035)) for x in (-3, 0, 3)]; pa = P('paille', (.34, .24, .08), (.66, .51, .22), 24, .95, 0, 1.0, (1, 6, 1))
    for i, (x, y, z) in enumerate(((-5.6, 2.3, .28), (-5.5, 2.2, .82), (5.7, 2.3, .28), (5.6, 2.2, .82), (5.6, 1.1, .28))): disp(box((x, y, z), (1.1, .6, .5), pa, (0, 0, r.uniform(-.1, .1)), .04), .05, .12, 3)
    bm = bmesh.new()
    for i in range(1500): a = r.uniform(0, 6.28); feuille(bm, (r.uniform(-6, 6), r.uniform(-4, 2.8), .012), (math.cos(a), math.sin(a), .05), r.uniform(.08, .22), .006, .02, 1)
    maille('BRINS', bm, (pa,)); tb = P('tablebois', (.19, .12, .065), (.40, .28, .165), 3, .6, 0, .3, (1, 6, 1))
    for x, L_ in ((3.0, 2.0),): box((x, .6, .78), (L_, .8, .05), tb, bev=.008); [box((x + a * (L_ / 2 - .08), .6 + b * .32, .38), (.07, .07, .76), tb, bev=.005) for a in (-1, 1) for b in (-1, 1)]
    for i, c in enumerate(((.10, .115, .05), (.62, .61, .57), (.20, .15, .08))): cyl((-4.35 + i * .22, .25, 0), (-4.35 + i * .22, .25, .24), .085, M('tin'), 24); cyl((-4.35 + i * .22, .25, .235), (-4.35 + i * .22, .25, .243), .078, P(f'peint44{i}', c, None, 4, .2, 0, 0), 24)
    kp = P('papier44', (.62, .57, .45), (.78, .73, .61), 5, .95, 0, 0); en = P('encre44', (.03, .03, .035), None, 5, .9, 0, 0)      # plans de chars épinglés
    for x, z, k in ((-1.0, 2.2, 0), (1.0, 2.15, 1), (-1.05, 1.45, 1), (1.05, 1.4, 0)): box((x, 3.05, z), (.62, .01, .46), kp, (0, r.uniform(-.06, .06), 0), .001); [curve([(x + a * .5, 3.04, z + b * .5) for a, b in S], .004, en) for S in (([(-.45, -.18), (.45, -.18), (.5, -.02), (-.5, -.02), (-.45, -.18)], [(-.4, 0), (-.25, .14), (.3, .14), (.42, 0)], [(-.12, .14), (-.1, .32), (.18, .32), (.22, .14)], [(-.1, .24), (-.55, .24)]) if k == 0 else ([(-.5, .1), (.5, .1)], [(-.1, .3), (-.1, -.3)], [(.35, .25), (.35, -.05)]))]
    range_([char()])
def relief_rhin(x, y):
    """Fleuve le long de x entre y=0 et y=60 ; berges, plaines, collines au nord."""
    b = 60; n = noise.noise((x * .03, y * .03, 3)); w = 1.5 * math.sin(x * .045)
    d = min(y - w, b + w - y) if 0 < y < b else max(w - y, y - b - w) * -1; z = 1.5 * min(1, max(-1, -d / 3.5)) + .12 * noise.noise((x * .25, y * .25, 2)); return z + .5 * n * min(1, max(0, -d) / 12) + max(0, y - 92) * .16 * (1 + .9 * noise.noise((x * .012, y * .012, 5)))
def rhin():      # le Rhin, mars 1945 : armée américaine côté y<0, Allemands côté y>60 ; eau z=0
    r = random.Random(11); L = plantes(); MD = tous_modeles() + [canot()]; f = relief_rhin; X = [-400, -300, -230] + [-180 + i * 3 for i in range(121)] + [230, 300, 400]; Y = [-220, -160, -120, -90] + [-69 + i * 3 for i in range(21)] + [-6 + i * .9 for i in range(14)] + [9, 20, 30, 40, 50, 54] + [55 + i * .9 for i in range(14)] + [70 + i * 4 for i in range(20)] + [160, 180, 210, 250, 300, 360]; terrain('BERGES', f, m_pre('premars', (.095, .092, .038), (.225, .205, .095)), X, sorted(Y))
    no = P('arbrenu', (.045, .036, .028), (.13, .105, .08), 5, .95, 0, .4); AN = []      # arbres sans feuilles (fin d'hiver)
    for k in range(3):
        bm = bmesh.new()
        def br(p, d, lg, ra, n):
            q = p + d * lg; tige(bm, [p, (p + q) / 2 + Vector((r.uniform(-.05, .05), r.uniform(-.05, .05), 0)) * lg, q], ra, ra * .62, 0, 6 if n > 2 else 4)
            if n: [br(q, (d + Vector((r.uniform(-.75, .75), r.uniform(-.75, .75), r.uniform(-.1, .5)))).normalized(), lg * r.uniform(.62, .82), ra * .6, n - 1) for _ in range(3)]
        br(Vector((0, 0, 0)), Vector((0, 0, 1)), 2.6, .17, 4); AN.append(maille(f'ARBRENU{k}', bm, (no,)))
    for i in range(420):
        c = i % 3; x = r.uniform(-175, 175); y = (-r.uniform(24, 75), r.uniform(74, 100), r.uniform(95, 190))[c]
        if c == 0 and (20 < x < 120 or -62 < x < 2): continue
        copie(f'ARBRENU{i % 3}', (x, y, f(x, y) - .1), r.uniform(.8, 1.5), r.uniform(0, 6))
    for i in range(160): x = r.uniform(-175, 175); y = r.choice((r.uniform(-60, -14), r.uniform(66, 90))); (20 < x < 120 or -62 < x < 2) and y < 0 or copie('BUISSON', (x, y, f(x, y) - .15), r.uniform(.7, 1.4), r.uniform(0, 6))
    for i, (x, y, rz) in enumerate(((-70, 84, .1), (-58, 88, -.2), (-82, 90, .3), (30, 86, .1), (42, 90, -.1), (54, 85, .2), (64, 92, 0), (-46, 84, .1), (20, 91, .2))): m = maison(x, y, rz, 9, 6, 4.2); m.location.z = f(x, y) - .3
    pi = P('pierrec', (.26, .24, .20), (.46, .43, .37), 2.5, .9, 0, .6); x, y = 47, 99; z = f(x, y); box((x, y, z + 6), (5, 5, 14), pi, bev=.05); cyl((x, y, z + 13), (x, y, z + 25), 3.4, P('ardoiseb', (.04, .045, .055), (.10, .11, .13), 6, .7, 0, .4), 4, .05); touffes('ROSEAUX', 1500, lambda q: (q.uniform(-70, 110), q.choice((q.uniform(-4.5, -1), q.uniform(61.5, 66)))), f, r, h=(.4, 1.0), c=((.20, .16, .07), (.42, .35, .17))); range_(L + MD + AN)
def archives():      # bureau de l'officier devant (y=0), armoires d'archives derrière (y=3) ; sol z=0
    r = random.Random(3); mu = P('murvert', (.20, .235, .19), (.29, .33, .27), 1.5, .85, 0, .1); gr = P('meublefer', (.085, .100, .070), (.145, .165, .115), 2, .45, .3, .05); bo = P('bureau', (.13, .065, .03), (.27, .145, .07), 3, .4, 0, .15, (1, 7, 1)); pa = P('papiera', (.58, .50, .36), (.76, .68, .52), 6, .9, 0, .1); la = M('brass')
    box((0, -1, -.03), (12, 11, .06), P('lino45', (.10, .075, .055), (.20, .155, .115), 4, .45, 0, .1), bev=0); box((0, 3.5, 1.8), (12, .1, 3.7), mu, bev=0); [box((s * 5, -1, 1.8), (.1, 11, 3.7), mu, bev=0) for s in (-1, 1)]; box((0, 3.43, .10), (12, .05, .2), bo, bev=.01)
    box((0, -1, 3.72), (12, 11, .1), P('plafond45', (.50, .50, .45), (.62, .61, .55), 2, .9, 0, .1), bev=0)
    for i in range(7):
        x = -3.9 + i * 1.3
        if i == 3: continue
        box((x, 3.05, .95), (1.2, .7, 1.9), gr, bev=.02)
        for k in range(4): z = .27 + k * .455; box((x, 2.685, z), (1.10, .03, .42), gr, bev=.012); box((x, 2.66, z + .08), (.26, .02, .09), pa, bev=.003); curve([(x - .10, 2.66, z - .05), (x - .08, 2.62, z - .06), (x + .08, 2.62, z - .06), (x + .10, 2.66, z - .05)], .010, la)
        [box((x + r.uniform(-.3, .3), 3.0, 1.97 + .09 * k), (.45, .34, .085), P(f'dossierv{(i + k) % 3}', *(((.30, .22, .12), (.46, .36, .21)), ((.22, .23, .17), (.36, .37, .28)), ((.35, .30, .22), (.52, .46, .35)))[(i + k) % 3], 8, .9, 0, .1), (0, 0, r.uniform(-.2, .2)), .006) for k in range(r.randrange(1, 4))]
    fenetre((0, 3.44, 2.05), 1.25, 1.5, 'y', (2, 3), (.92, .96, 1), 3.2); box((0, 0, .76), (1.9, .9, .05), bo, bev=.012); [box((s * .68, .02, .37), (.46, .8, .74), bo, bev=.012) for s in (-1, 1)]; lampe((-.78, .2, 1.28), .02, (.02, .14, .06)); cyl((-.78, .2, .78), (-.78, .2, 1.34), .012, la, 12); cyl((-.78, .2, .785), (-.78, .2, .80), .10, la, 28); tp = P('ebonite', (.008, .008, .009), (.02, .02, .022), 9, .2, 0, 0); box((.72, .22, .82), (.20, .17, .09), tp, bev=.03); curve([(.60, .20, .92), (.62, .20, .95), (.82, .20, .95), (.84, .20, .92)], .022, tp)
    for i, c in enumerate(((.50, .02, .02), (.75, .73, .69), (.50, .02, .02), (.75, .73, .69), (.50, .02, .02), (.75, .73, .69), (.50, .02, .02))): box((2.05 + .02 * math.sin(i * 2), 2.55, 2.25 - i * .155), (.55, .03, .155), P('drapr' if i % 2 == 0 else 'drapb', c, tuple(x * 1.15 for x in c), 9, .9, 0, .1), (0, .03, .25 * math.sin(i)), .004)
    box((1.92, 2.52, 2.05), (.30, .035, .58), P('drapbl', (.01, .025, .11), (.02, .04, .16), 9, .9, 0, .1), bev=.004); cyl((1.74, 2.58, 0), (1.74, 2.58, 2.5), .018, la, 12); ball((1.74, 2.58, 2.53), .035, la)
def salon50():      # salon des années 50 : fauteuil du père en (0, .5) tourné vers -y, mur du fond y=2.6
    r = random.Random(5); pp = P('papierpeint', (.30, .36, .31), (.38, .44, .38), 2, .9, 0, 0); n, l = nodes(pp); b = bsdf(pp); s = b.inputs['Base Color'].links[0].from_socket; g = n.new('ShaderNodeNewGeometry'); wv = n.new('ShaderNodeTexWave'); wv.bands_direction = 'X'; wv.inputs['Scale'].default_value = 2.6; l.new(g.outputs['Position'], wv.inputs['Vector']); cr = n.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'; cr.color_ramp.elements[1].position = .55; cr.color_ramp.elements[0].color = (.80, .80, .80, 1); cr.color_ramp.elements[1].color = (1.12, 1.10, 1.02, 1); l.new(wv.outputs[0], cr.inputs[0]); x = n.new('ShaderNodeMixRGB'); x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; l.new(s, x.inputs[1]); l.new(cr.outputs[0], x.inputs[2]); l.new(x.outputs[0], b.inputs['Base Color'])
    bo = P('noyer', (.12, .055, .022), (.27, .135, .06), 3, .35, 0, .1, (1, 1, 7)); bl = P('plinthe', (.60, .57, .49), (.72, .69, .61), 4, .6, 0, 0); cu = P('tissufaut', (.36, .13, .05), (.55, .22, .09), 50, .95, 0, .5)
    [box((-4 + .2 * i, -1, -.02), (.195, 8, .04), P('parquet', (.19, .10, .045), (.38, .22, .11), 3, .35, 0, .1, (6, .7, 1)), bev=.003) for i in range(41)]; box((0, 2.65, 1.4), (8.4, .1, 2.8), pp, bev=0); [box((s * 4.1, -1, 1.4), (.1, 8, 2.8), pp, bev=0) for s in (-1, 1)]; box((0, 2.58, .09), (8.4, .05, .18), bl, bev=.01); box((0, 2.56, 2.70), (8.4, .08, .12), bl, bev=.02); ta = P('tapis', (.22, .045, .035), (.34, .085, .06), 30, 1, 0, .6); box((0, -.9, .012), (3.6, 2.6, .02), ta, bev=.006); box((0, -.9, .018), (3.1, 2.1, .02), P('tapis2', (.48, .38, .24), (.60, .50, .34), 30, 1, 0, .6), bev=.004); box((0, -.9, .022), (2.9, 1.9, .02), ta, bev=.004)
    box((0, -1, 2.86), (8.6, 8, .1), P('plafond50', (.66, .63, .55), (.76, .73, .65), 2, .9, 0, .1), bev=0)
    def fauteuil(x, y, rz):
        e = empty('FAUTEUIL', (x, y, 0)); e.rotation_euler.z = math.radians(rz); k = dict(parent=e); box((0, 0, .32), (.66, .68, .24), cu, bev=.07, **k); box((0, -.04, .43), (.60, .62, .12), cu, bev=.05, **k); box((0, .33, .74), (.68, .18, .78), cu, (-.16, 0, 0), .07, e); [box((s * .41, -.02, .45), (.16, .76, .42), cu, bev=.06, **k) for s in (-1, 1)]; [cyl((s * .33, t * .28, 0), (s * .33, t * .28, .22), .025, bo, 10, .035, e) for s in (-1, 1) for t in (-1, 1)]; return e
    fauteuil(0, .5, 0); fauteuil(1.75, .75, -24); fenetre((-2.35, 2.6, 1.55), 1.3, 1.5, 'y', (2, 3), (1, .95, .84), 3.2)
    for s in (-1, 1): disp(box((-2.35 + s * .85, 2.48, 1.5), (.42, .10, 2.1), P('rideau50', (.50, .40, .22), (.66, .55, .34), 20, .95, 0, .3), bev=.03), .05, .12, 4)
    box((1.1, 2.3, .42), (1.5, .42, .84), bo, bev=.02); [box((1.1 + s * .37, 2.08, .42), (.70, .02, .72), bo, bev=.01) for s in (-1, 1)]; [ball((1.1 + s * .05, 2.06, .46), .016, M('brass')) for s in (-1, 1)]; rd = P('radio50', (.24, .11, .045), (.36, .18, .08), 4, .3, 0, 0); box((.72, 2.3, 1.03), (.56, .28, .36), rd, bev=.07); box((.63, 2.155, 1.05), (.30, .012, .22), P('tissurad', (.46, .36, .20), (.60, .49, .30), 70, .9, 0, .4), bev=.004); cyl((.90, 2.155, 1.09), (.90, 2.14, 1.09), .075, lum('cadran', (1, .78, .42), 1.6), 28); [cyl((.86 + .08 * i, 2.16, .94), (.86 + .08 * i, 2.13, .94), .02, M('brass'), 16) for i in (0, 1)]
    cyl((1.55, 2.3, .84), (1.55, 2.3, 1.16), .03, M('brass'), 16, .02); tour('abat50', [(.19, 0), (.12, .24)], lum('abatj', (1, .80, .52), 1.5), 36).location = (1.55, 2.3, 1.16); box((-1.15, .35, .48), (.46, .46, .03), bo, bev=.01); [cyl((-1.15 + a * .18, .35 + b * .18, 0), (-1.15 + a * .18, .35 + b * .18, .48), .016, bo, 8) for a in (-1, 1) for b in (-1, 1)]
    for x, z, w, h in ((-.55, 1.75, .5, .4), (.15, 1.9, .36, .46), (.85, 1.8, .46, .36)): box((x, 2.57, z), (w, .03, h), bo, bev=.008); box((x, 2.552, z), (w - .07, .005, h - .07), P(f'tableau{int(x * 9)}', (.10, .17, .20), (.55, .50, .32), 3.5, .6, 0, 0), bev=0)
if __name__ == '__main__':
    cache, which = sys.argv[1], sys.argv[2]; os.makedirs(cache, exist_ok=True); reset(); random.seed(4); globals()[which](); fige_tout(); bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{which}.blend', compress=False); print('OK', which, len(bpy.context.scene.objects), sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH'))
