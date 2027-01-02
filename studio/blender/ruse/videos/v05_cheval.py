"""Vidéo 05 : le cheval de bois (Sagan, 1943). python v05_cheval.py <cache> <sortie> <n° plan> [W H spp] [aperçu]"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from scene import *
from iles import *
from camp import *
from sauts import *
FPS = 24
CUTS = [0, 3.1, 5.55, 10.1, 12.45, 13.45, 16.3, 18.1, 20.35, 23.55, 26.45, 28.3, 31.6, 34.35, 36.6, 38.8, 41.2, 43.8, 46.2, 48.15, 49.65, 51.6, 55.5, 57.45, 59.3, 61.75, 63.4, 65.6, 68.7, 70.55, 72.45, 75.5]
DECORS = ['camp', 'chambre', 'compartiment', 'suede']
PERSOS = ['sauteur', 'taupe', 'flieger1', 'flieger2', 'flieger3', 'garde', 'controleur', 'voyageur', 'ouvrier']
if __name__ == '__main__':
    C, OUT, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); W, H, SPP = (int(x) for x in (sys.argv[4:7] if len(sys.argv) > 6 else (576, 1024, 8))); AP = len(sys.argv) > 7
    if n == 5: print('plan 5 : rembobinage, fait au montage'); sys.exit()
    t0, t1 = CUTS[n - 1], CUTS[n]; i0, i1 = round(t0 * FPS), round(t1 * FPS); LAB = []; D = t1 - t0; rnd = random.Random(n); P5 = ('sauteur', 'flieger1', 'flieger2', 'ouvrier', 'flieger3')
    def lab(txt, p, on, dx=.0, dy=-.12, coul='v', off=99): LAB.append(dict(txt=txt, p=p, on=on - t0, off=off - t0, dx=dx, dy=dy, coul=coul))
    def monde(o, p): bpy.context.view_layer.update(); return tuple(o.matrix_world @ Vector(p))
    def decor(nom='camp', sun=(-5, 3, 4.6), nuages=.5, expo=.28, **k): ouvre(C, nom) if nom else reset(); su = ciel(sun=sun, nuages=nuages, expo=expo, **k); cam = camera(); cam.data.clip_end = 2500; return cam, su
    def cam_(cam, a, b, t, d=None, l=(28, 28), f=0, sec=0): q = ease(t / (d or D)); look(cam, mixv(a[0], a[1], q), mixv(b[0], b[1], q), lerp(l[0], l[1], q), f, sec)
    def garde(p, rz, arme=True):
        a = Acteur(C, 'garde', p, rz); a.bras_bas()
        if arme: f = rifle('FUSILG'); bake_children(f); f.parent = a.rig; f.scale = (.92,) * 3; a.epaule(f); a.f = f
        return a
    def marche(a, t, p, rz, genre='posee', cad=1., ph=0.):
        d = a.va(t, genre, cad, ph); a.place(Vector(p) + Matrix.Rotation(math.radians(rz), 3, 'Z') @ Vector((0, -d, 0)), rz); getattr(a, 'f', None) and a.epaule(a.f); return d
    def ronde(noms, pas, premier, p=(0, -9, 0), rz=180, gains=(55, -60, 70, -48, 62)):
        """Des hommes qui sautent à la file, un saut tous les « pas » secondes ; premier = instant du premier saut."""
        A = [Acteur(C, w) for w in noms]; cy = pas * len(A)
        def f(t):
            for i, a in enumerate(A): x = (t - premier - i * pas + 2.3) % cy - 2.3; saute(a, x, 0, p, rz, sortie=gains[i % 5]); [setattr(o, 'hide_render', o.name.split('.')[0].split('_')[0] in ('MAIN', 'COUDE', 'PIED', 'GENOU')) for o in a.o[:0]]
        return A, f
    def badauds(L, seed=2):
        """Prisonniers immobiles au fond (maillages figés)."""
        r = random.Random(seed); M_ = {}
        for who, x, y, rz in L:
            if who not in M_: a = Acteur(C, who); [[setattr(q, 'levels', 0), setattr(q, 'render_levels', 0)] for o in a.o for q in o.modifiers if q.type == 'SUBSURF']; a.bras_bas(); a.vit(.9, 2); M_[who] = a.fige(who); [bpy.data.objects.remove(o) for o in a.o]
            o = bpy.data.objects.new('B', M_[who]); bpy.context.scene.collection.objects.link(o); o.location = (x, y, 0); o.rotation_euler.z = math.radians(rz)
    def petits(n_, r0, r1, m, sc=(1, 1, 1), N_=8):
        """n_ petites boules (grains, mottes), copiées d'une seule : rapide."""
        b = bake(ball((0, 0, 0), 1, m, None, N_)); R = []
        for _ in range(n_): o = b.copy(); o.data = b.data.copy(); q = rnd.uniform(r0, r1); o.data.transform(Matrix.Diagonal((q * sc[0] * rnd.uniform(.8, 1.25), q * sc[1], q * sc[2] * rnd.uniform(.8, 1.2), 1))); bpy.context.scene.collection.objects.link(o); R.append(o)
        bpy.data.objects.remove(b); return R
    def onde(p, n_=3):
        """Cercles de bruit qui partent de p, face à la caméra de gauche. Renvoie f(âge en s)."""
        m = lum('onde', (1, .10, .03), 2.2); R = [tore(p, 1, .014, m, (0, math.pi / 2, 0), None, 48) for _ in range(n_)]
        def f(a, vit=2.4, pas=.16, mx=3.2):
            for i, o in enumerate(R): r = (a - i * pas) * vit; o.hide_render = not (.05 < r < mx); o.scale = (max(.01, r),) * 2 + (.5 + r * .3,)
        return f
    VOIT = (('sauteur', 1.25, -.62), ('flieger1', -1.25, -.62), ('flieger2', 1.25, .62), ('ouvrier', -1.25, .62))
    # ------------------------------------------------------------------ plans
    if n == 1:      # ils sautent, encore et encore
        cam, su = decor(sun=(5, 3, 4.5)); Cheval(); A, f = ronde(P5, .74, .46); badauds([('flieger3', -3.6, -12, 120), ('flieger2', -4.4, -11, 110), ('flieger1', 4.6, -14, -130)]); lab('HOLZPFERD', (-.66, -8.9, 1.15), .5, .10, -.17, 'v', 2.95)
        def etat(t, u): f(t); q = ease(t / 2.6); a = lerp(-28, 34, q); r = lerp(3.9, 4.9, q); look(cam, (r * math.sin(math.radians(a)), -9 + r * math.cos(math.radians(a)), lerp(.55, 1.5, q)), (0, -9.3, lerp(1.45, 1.15, q)), lerp(23, 27, q))
    elif n == 2:    # vu du mirador : la clôture, la forêt
        cam, su = decor(sun=(-5, 2, 4.6)); Cheval(); A, f = ronde(P5[:4], .95, .35); g = garde((-15.45, 2.5, 5.3), 0); light('AREA', (-18.2, 7.5, 7.2), (-15.5, 2.6, 6.6), 160, (1, .95, .86), 1.2); lab('WACHE', lambda t: monde(g.rig, (0, 0, 1.75)), 3.35, .0, -.13, 'r', 4.25); lab('RAUS?', (1.8, 12, 2.5), 4.95, .0, -.13)
        def etat(t, u): f(t); g.bras_bas(); g.place((-15.6, 2.75, 5.28), 30); g.rot('head', y=-8 + 6 * math.sin(t * 1.5)); g.epaule(g.f); cam_(cam, ((-17.5, 6.9, 7.05), (-17.1, 6.2, 7.05)), ((-10.5, -4, 5.2), (-10.5, -4, 5.0)), t, 1.2, (24, 26)) if t < 1.17 else cam_(cam, ((1.7, -14.4, 1.2), (.9, -14.0, 3.1)), ((.3, -9, 1.2), (.45, 4, 1.6)), t - 1.17, 1.2, (24, 26))
    elif n == 3:    # chaque jour, au même endroit
        cam, su = decor(sun=(-5, 2, 4.6)); ch = Cheval(); A, f = ronde(P5[:4], .62, .2); m = lum('repere', (1, .62, .05), 3); ma = [box((0, 0, .03), s, m, bev=0) for s in ((.26, 1.9, .03), (.26, 1.9, .03))]; [setattr(o, 'location', (sx * 1.35, -9, .03)) for o, sx in zip(ma, (-1, 1))]; [lab(f'TAG {j}', (0, -9, 1.5), a, 0, -.14, 'v', b) for j, a, b in ((1, 6.64, 7.18), (2, 7.2, 7.68), (3, 7.7, 8.2))]; lab('SELBE STELLE', (0, -9, 1.5), 8.26, 0, -.14, 'v', 9.15); lab('ZAUN', (3.0, 0, 2.2), 9.5, .02, -.13, 'r')
        def etat(t, u):
            T = t + t0; j = 0 if T < 7.19 else 1 if T < 7.69 else 2; a, b = ((5.55, 7.19), (7.19, 7.69), (7.69, 8.9))[j]; v = (T - a) / (b - a); heure(su, lerp(8 if j else 9.5, 15.2, min(1, v)) if T < 8.9 else 15.2); z = 0 if j == 0 or v > .22 else (1 - v / .22) ** 2 * 1.6; ch.place((0, -9, z)); f(T * 1.0)
            for a_ in A: [setattr(o, 'hide_render', z > .02 or o.type != 'MESH') for o in a_.o if o.type in ('MESH', 'CURVE')]
            q = ease((T - 8.75) / .95); look(cam, mixv((-5.6, -15.0, 2.7), (-7.2, -14.2, 3.0), q), mixv((0, -8.8, 1.0), (.5, -3.4, 1.2), q), 26)
    elif n == 4:    # pourquoi si nombreux ?
        cam, su = decor(sun=(4, 3, 4.6)); ch = Cheval(); L, f = porteurs(C, Acteur, VOIT, ch); lab('SO VIELE?', lambda t: monde(ch.e, (0, 0, 1.5)), 11.6, 0, -.13, 'r'); badauds([('flieger3', 3.4, -18, 200), ('flieger2', -4.4, -17, 150)])
        def etat(t, u): d = L[0].va(t, 'lourde', 1.15); f(t, (0, -15.5 + d, 0), 90); y = -15.5 + d; look(cam, mixv((3.7, y + 2.4, 1.0), (1.9, y + 4.0, 2.0), ease(u)), (0, y, .95), 26)
    elif n == 6:    # 1943, le camp vu du ciel
        cam, su = decor(sun=(-5, -3, 4.2)); K = Foule(C, 'flieger2', 12, genres=('posee', 'simple')); [K.ajoute((rnd.uniform(-22, 24), rnd.uniform(-26, -5), 0), rnd.choice((90, -90, 70, 250)), .9, rnd.random()) for _ in range(26)]; lab('1943', (-16, 3.4, 7.5), 13.52, .16, -.10, 'b', 14.85); lab('GEFANGENENLAGER', (-14, -32, 5), 15.24, .10, -.12, 'r')
        def etat(t, u): K.etat(t); cam_(cam, ((-26, 9.5, 8.5), (-34, 20, 25)), ((-10, -10, 3.5), (0, -24, 0)), t, None, (24, 26))
    elif n == 7:    # des aviateurs britanniques
        cam, su = decor('chambre', sun=(-2, 6, 4), nuages=.4); ciel_uni((.35, .42, .5), (.3, .34, .4), (.2, .2, .2), .5, .2); light('AREA', (-1.6, -3.4, 2.5), (0, .3, 1.1), 120, (1, .86, .66), 1.6); light('AREA', (0, 2.2, 1.8), (0, -1, 1), 60, (.8, .9, 1), 1.2); X = [Acteur(C, w, p, rz) for w, p, rz in (('flieger1', (0, -.35, 0), 0), ('flieger2', (-.85, .35, 0), 14), ('ouvrier', (.85, .35, 0), -16))]; X[2].n.get('casq') and setattr(X[2].n['casq'], 'hide_render', True); light('AREA', (.3, -3.9, 1.6), (0, 0, 1.3), 45, (1, .93, .82), 1.5); lab('BRITEN', lambda t: monde(X[0].rig, (0, 0, 1.84)), 16.74, 0, -.12, 'b')
        def etat(t, u):
            for i, a in enumerate(X): neutre(a); a.bras_bas(); a.vit(t, 1.4, i * .3); a.cligne(t, (.45 + .3 * i, 1.5)); a.rot('head', x=-4 + 6 * ease((t - .5 - i * .1) / .5), y=(12, 20, -22)[i] * (1 - ease((t - .2 - i * .1) / .5)))
            cam_(cam, ((-1.5, -3.5, 1.05), (.35, -2.75, 1.5)), ((0, 0, 1.15), (0, 0, 1.42)), t, None, (27, 27))
    elif n == 8:    # dehors !
        cam, su = decor(sun=(-5, -2, 4)); a = Acteur(C, 'flieger1', (0, -1.0, 0), 180); lab('RAUS', (1.6, 17, 4.5), 19.76, 0, -.12)
        def etat(t, u):
            neutre(a); k = ease((t - .35) / .6); a.bras_bas(); a.vit(t, 1.3)
            for sd, s in (('l', 1), ('r', -1)): a.cible('MAIN_' + sd, mixv((s * .27, -.06, .86), (s * .27, -.80, 1.48 + .06 * s), k)); a.cible('COUDE_' + sd, (s * .9, .1, .9)); a.doigts(sd, .7 + .7 * k)
            a.rot('spine_01', x=8 * k); a.rot('head', x=-6, y=14 * math.sin(t * 1.3) * (1 - k * .5)); cam_(cam, ((1.9, -3.6, 1.35), (-.5, -3.0, 2.1)), ((-.1, -.6, 1.45), (.1, 6, 2.1)), t, None, (27, 27))
    elif n in (9, 10):      # micros enterrés sous la baraque
        cam, su = decor(None, sun=(-6, -3, 4.2)); mats(); plaque(XC, 110, 'SOLB'); baraque((XC + 12.1, 0, 0), 0, 24, 'BAR'); PI_ = pins(); [copie(('PIN', 'PINB')[i % 2], (rnd.uniform(28, 75), rnd.uniform(-50, 50), -.1), rnd.uniform(.8, 1.2), rnd.uniform(0, 6)) for i in range(90)]; [setattr(o, 'location', (0, 0, -500)) for o in PI_]; MI = (-2.9, 0, 2.9); nr = P('noirmic', (.012, .012, .014), (.035, .035, .04), 5, .35, .3, 0); gm = P('grillemic', (.30, .30, .29), (.55, .55, .53), 60, .3, .9, .6); rg = lum('temoin', (1, .05, .02), 14); o_, fc = coupe(-8.5, 8.5, -9.5, puits=(-.45, .45) if n == 10 else (50, 51), fin=.46 if n == 10 else 40, boise=False); o_.data.update()
        for y in MI:
            if n == 10 and y == 0: continue
            q = empty('MIC', (XC - .05, y, -1.25)); cyl((0, 0, -.25), (0, 0, .12), .11, nr, 28, None, q); ball((0, 0, .17), .135, gm, q, 28); tore((0, 0, .12), .125, .018, nr, parent=q); ball((-.115, 0, -.05), .028, rg, q, 14); curve([(XC - .05, y, -1.5), (XC - .05, y + .15, -2.0), (XC - .05, y + .5, -2.35), (XC - .04, 8.5, -2.45)], .022, nr)
        if n == 9:
            lab('MIKROFONE', (XC - .1, 0, -1.05), 22.38, .0, -.20, 'r'); A = [Acteur(C, w, (XC - .3, y, .02), -90 + r_) for w, y, r_ in ()]
            def etat(t, u): q = ease((t - .15) / 2.2); look(cam, mixv((-10.5, -6.5, 3.6), (-6.3, -1.6, -.55), q), mixv((XC, .5, 2.3), (XC, .15, -.75), q), lerp(27, 29, q))
        else:
            a = Acteur(C, 'taupe'); b = bol(); w = [onde((XC - .12, y_, -1.25)) for y_ in (0,)]; g = garde((XC - .1, 5.5, 0), 0); bip = [light('POINT', (XC - .5, y, -1.2), (0, 0, 0), 0, (1, .1, .04), .1) for y in (-2.9, 2.9)]; lab('TOCK', (XC - .1, 0, -1.3), 24.0, 0, -.14, 'r', 25.05); lab('WACHE HÖRT', lambda t: monde(g.rig, (0, 0, 1.9)), 25.25, .05, -.11, 'r'); sf = lambda t: max(.01, t)
            def etat(t, u):
                neutre(a); a.place((XC + .42, 0, -2.16), -90); a.root(-.22); s = math.sin(t * 9); a.rot('spine_01', x=16 + 8 * s); a.rot('spine_02', x=10); a.rot('head', x=10 - 34 * ease((t - 1.5) / .35)); [a.cible('MAIN_' + sd, (k * .13, -.40 - .12 * s, .72 + .18 * s)) or a.cible('COUDE_' + sd, (k * .9, .2, .9)) or a.doigts(sd, 1.1) for sd, k in (('l', 1), ('r', -1))]; [a.cible('PIED_' + sd, (k * .15, -.05 * k, .09)) for sd, k in (('l', 1), ('r', -1))]
                b.parent = a.rig; b.location = (0, -.47 - .12 * s, .70 + .18 * s); b.rotation_euler = (.9 + .4 * s, 0, 0); c_ = 2 * math.pi / 9 * 1; w[0](t % 1.4, 2.3, .16, 3.0)
                for l_ in bip: l_.data.energy = 60 * max(0, math.sin((t - .9) * 12)) * (t > .9)
                e = t - 1.35; rz = 0
                if e > 0: d = court(g, e, (XC - .15, 5.5, 0), 0, 1.6, pench=8)
                if e > 0 and d > 3.3: neutre(g); g.bras_bas(); g.place((XC - .15, 2.2, 0), 0); g.rot('spine_01', x=14); g.rot('head', x=22)
                elif e <= 0: g.bras_bas(); g.place((XC - .15, 5.5, 0), 0)
                g.epaule(g.f); q = ease(t / 2.4); look(cam, mixv((-7.0, .2, -.9), (-8.8, 1.4, .5), q), mixv((XC, .1, -1.15), (XC, 1.5, .15), q), lerp(30, 29, q))
    elif n == 11:   # pas dans la baraque
        cam, su = decor('chambre', sun=(-2, 6, 4), nuages=.4); ciel_uni((.35, .42, .5), (.3, .34, .4), (.2, .2, .2), .5, .2); light('AREA', (1.6, -3.4, 2.5), (0, .3, .6), 130, (1, .86, .66), 1.6); light('AREA', (0, 2.2, 1.8), (0, -1, 1), 50, (.8, .9, 1), 1.2); a = Acteur(C, 'flieger1', (-.45, -.1, 0), 20); c = Acteur(C, 'flieger2', (.75, .1, 0), -40); rr = P('craie', (.72, .05, .03), (.90, .10, .06), 9, .8, 0, 0); X = [box((.05, -1.15, .012), (.95, .10, .012), rr, (0, 0, s * .785), .002) for s in (-1, 1)]; lab('NICHT HIER', (.05, -1.15, .05), 27.3, 0, -.16, 'r')
        def etat(t, u):
            k = ease((t - .3) / .35); [setattr(o, 'hide_render', t < .8) for o in X]; neutre(a); neutre(c); a.bras_bas(); c.bras_bas(); a.vit(t); c.vit(t, 1, .4); a.cible('MAIN_r', mixv((-.27, -.06, .86), (-.10, -.58, .98), k)); a.cible('COUDE_r', (-.8, .3, .9)); a.rot('spine_01', x=10 * k); a.rot('head', x=20 * k, y=10 * math.sin(t * 9) * (t > .8)); c.rot('head', x=18 * k, y=-8 * k); a.doigts('r', .4); cam_(cam, ((1.1, -3.9, 2.2), (.3, -3.3, 2.35)), ((0, -.2, 1.1), (.02, -.8, .6)), t, None, (26, 26))
    elif n == 12:   # dehors, devant les gardes
        cam, su = decor(sun=(-5, 2, 4.6)); g1 = garde((-15.5, 2.3, 5.3), 20); g2 = garde((2, -4, 0), 90); a = Acteur(C, 'flieger1'); m = lum('repere', (1, .62, .05), 3); r_ = tore((0, -9, .06), 1.1, .07, m, (0, 0, 0), None, 64); K = Foule(C, 'flieger2', 12, genres=('posee',)); [K.ajoute((x, y, 0), rz, .9, i * .3) for i, (x, y, rz) in enumerate(((-9, -16, 90), (9, -19, -90), (-4, -21, 90), (12, -12, -90)))]; lab('DRAUSSEN', (0, -9, .2), 28.7, 0, -.15, 'v', 30.35); lab('WACHEN', (-15.3, 1.6, 7.3), 31.0, .16, -.12, 'r')
        def etat(t, u): K.etat(t); marche(g2, t, (5.5, -3.2, 0), -90); d = a.va(t, 'ferme', 1.1); a.place((0, -13.2 + min(d, 4.0), 0), 180); s = 1 + .09 * math.sin(t * 9); r_.scale = (s, s, 1); g1.place((-15.5, 2.3, 5.28), 30); q = ease((t - .9) / 2.0); look(cam, mixv((5.5, -17, 8.5), (5.4, -13.6, 2.3), q), mixv((0, -9, 0), (-6.5, -2.6, 2.9), q), 28)
    elif n == 13:   # ils le construisent ; il est creux
        cam, su = decor('chambre', sun=(-2, 6, 4), nuages=.4); ciel_uni((.35, .42, .5), (.3, .34, .4), (.2, .2, .2), .5, .2); light('AREA', (-1.8, -3.6, 2.5), (0, 0, .8), 170, (1, .86, .66), 1.6); light('AREA', (0, 2.2, 1.8), (0, -1, 1), 50, (.8, .9, 1), 1.2); ch = Cheval((0, -.55, 0), 90, barres=False); R = [(o, o.location.copy(), o.rotation_euler.copy(), i) for i, o in enumerate(ch.pan)]; A = [Acteur(C, w, p, rz) for w, p, rz in (('flieger1', (-1.12, -.1, 0), 72), ('flieger2', (1.12, -.1, 0), -72))]; mt = [outil('marteau', a.rig) if 0 else None for a in A]; HM = []
        for a in A: h = empty('MART', parent=a.rig); cyl((0, 0, -.02), (0, -.26, 0), .014, M('wood'), 12, None, h); cyl((0, -.25, -.06), (0, -.25, .07), .022, P('acierm', (.20, .20, .21), (.42, .42, .43), 12, .3, 1, 0), 16, None, h); HM.append(h)
        nb = len(R); lab('INNEN HOHL', lambda t: monde(ch.e, (-.75, 0, .75)), 33.45, 0, -.20); li = light('AREA', (0, -2.2, .9), (0, -.5, .6), 0, (1, .9, .7), .5)
        def etat(t, u):
            av = [x for x in R if abs(x[0].data.vertices[0].co.x) > .5 and x[0].name.startswith('bout') and sum(v.co.x for v in x[0].data.vertices) < 0]; k2 = ease((t - 1.35) / .5)
            for o, p, r, i in R:
                k = ease((t - .03 * i) / .42); o.location = p + Vector((0, 0, 1)) * (1.5 * (1 - k)) + Vector((math.sin(i * 2.1), math.cos(i * 1.7), 0)) * .9 * (1 - k); o.rotation_euler = (r.x + 2 * (1 - k) * math.sin(i), r.y + 1.5 * (1 - k), r.z + (1 - k) * 2)
                if any(o is x[0] for x in av): o.location = p + Vector((0, 0, 0)) + Vector((.9, 0, 0)) * k2 * 0 + Vector((-.5 * k2, 1.5 * k2, 0)); o.rotation_euler.z += 1.2 * k2; o.hide_render = k2 > .97
            li.data.energy = 26 * k2
            for i, (a, h) in enumerate(zip(A, HM)):
                neutre(a); a.bras_bas(); s = max(0, math.sin(t * 11 + i * 2.2)) * (t < 1.55) * (t > .35); a.cible('MAIN_r', (-.20, -.42, 1.12 + .20 * s)); a.cible('COUDE_r', (-.8, .2, 1.0)); a.doigts('r', 1.4); a.cible('MAIN_l', (.16, -.55, 1.05)); a.cible('COUDE_l', (.7, .1, .8)); a.rot('spine_01', x=12); a.rot('head', x=16); h.location = (-.17, -.47, 1.16 + .20 * s); h.rotation_euler = (-.1 - .7 * s, 0, 0)
            cam_(cam, ((1.7, -3.9, 1.9), (-.25, -3.3, 1.25)), ((0, -.4, .85), (0, -.5, .75)), t, 2.1, (27, 29))
    elif n == 14:   # toi, dedans, avec ta bassine
        cam, su = decor(sun=(-5, -5, 4.6)); ch = Cheval(ouvert=True); a = Acteur(C, 'taupe'); b = bol(a.rig, .13); light('AREA', (-2.4, -9.6, 1.0), (0, -9, .6), 30, (1, .93, .80), .7); lab('SCHÜSSEL', lambda t: monde(a.rig, (0, -.50, .62)), 35.48, .0, .10); lab('DU', lambda t: monde(a.rig, (0, -.1, 1.0)), 34.55, .0, -.22, 'b', 35.45)
        def etat(t, u):
            k = ease((t - .85) / .35); h = .48 + .16 * k; accroupi(a, 22, ((.15, -.46, h), (-.15, -.46, h))); a.place((.12, -9, 0), -90); a.rot('head', x=-12 + 10 * math.sin(t * 2), y=10 * math.sin(t * 2.6)); a.cligne(t, (.5, 1.7)); b.location = (0, -.50, h - .03); b.rotation_euler = (.9 * k, 0, .2 * math.sin(t * 3)); cam_(cam, ((-5.0, -12.6, 1.9), (-2.75, -9.5, .95)), ((0, -9, .85), (0, -9, .60)), t, 1.5, (27, 27))
    elif n == 15:   # tes copains te portent dehors
        cam, su = decor(sun=(-5, 3, 4.6)); ch = Cheval(ouvert=True); L, f = porteurs(C, Acteur, VOIT, ch); a = Acteur(C, 'taupe'); ld = light('AREA', (0, 0, 0), (0, 1, 0), 30, (1, .93, .80), .6); lab('DU', lambda t: monde(a.rig, (0, -.1, .75)), 37.0, .0, -.24, 'b', 38.05); lab('ABGESTELLT', lambda t: monde(ch.e, (0, 0, .1)), 38.3, 0, .09)
        def etat(t, u):
            T = t + t0; x = min(t, 38.0 - t0); d = L[0].va(x, 'lourde', 1.15); d1 = L[0].va(38.0 - t0, 'lourde', 1.15); y = -9 - d1 + d; lv = .32 * (1 - ease((T - 38.0) / .36)); f(x, (0, y, 0), 90, lv)
            ch.place((0, y, lv), -90); accroupi(a, 24); a.place((0, y - .05, lv + .02), 180); a.rot('head', x=-10, y=18 * math.sin(t * 2.4)); ld.location = (0, y + 2.2, .9); ld.rotation_euler = (Vector((0, y, .7)) - ld.location).to_track_quat('-Z', 'Y').to_euler(); look(cam, mixv((-1.5, y + 4.9, 1.7), (-.1, y + 3.9, 1.05), ease(t / 1.3)), (0, y, .85), 27)
    elif n == 16:   # encore, encore, des heures
        cam, su = decor(sun=(-5, 2, 4.6)); Cheval(); A, f = ronde(P5, .56, .12); badauds([('flieger3', 3.9, -13, 230), ('flieger2', 4.5, -12, 240)]); [lab(f'{j}', (0, -9, 1.5), a, .26, -.14, 'v', b) for j, a, b in ((1, 38.94, 39.45), (27, 39.5, 39.84), (58, 39.86, 40.2), (96, 40.22, 40.75), (143, 40.78, 99))]
        def etat(t, u): f(t); heure(su, lerp(9, 15.8, ease((t - .6) / 1.7))); q = u; a = lerp(200, 285, ease(q)); look(cam, (4.9 * math.sin(math.radians(a)), -9 + 4.9 * math.cos(math.radians(a)), lerp(.5, 2.2, ease(q))), (0, -9, 1.25), 25)
    elif n in (17, 18):     # dessus : ça cogne ; dessous : tu creuses
        cam, su = decor(sun=(-6, -2, 4)); o_, fc = coupe(-13, -1.5, fin=-7.0 if n == 17 else -6.6); ch = Cheval(ouvert=n == 18, barres=n == 18); a = Acteur(C, 'taupe'); b = bol(); light('AREA', (-4.6, -9, -1.0), (0, -8.6, -1.5), 95, (1, .84, .58), 1.2); sb = bpy.data.materials['terrecoupe']
        if n == 17:
            A, f = ronde(P5, .62, 41.66 - t0); pr = [(o, rnd.uniform(-9.3, -8.7), rnd.uniform(0, .62), rnd.uniform(XC + .1, .2)) for o in petits(46, .012, .03, sb)]; lab('OBEN', (0, -9, 1.5), 41.3, .22, -.10, 'v', 42.55); lab('UNTEN', lambda t: monde(a.rig, (0, .1, 1.3)), 42.66, .10, -.14)
            def etat(t, u):
                f(t); k = (t - (41.66 - t0) + 6.2) % .62; sec = math.exp(-k * 9) * (t > .4); ch.place((0, -9, -.012 * sec)); ventre(a, (XC + .58, -7.95, -2.0), t, 1.5, bol=b)
                for o, y, ph, x in pr: z = (k - ph * .35); o.location = (x, y, -.15 - 4.0 * max(0, z) ** 2 * 1.0); o.hide_render = z <= 0 or o.location.z < -1.95
                q = ease((t - .75) / 1.0); look(cam, mixv((-6.6, -9.2, .95), (-5.6, -8.6, -1.1), q), mixv((XC, -9.0, .85), (XC, -8.6, -.75), q), lerp(29, 31, q), 0, .5 * sec * math.sin(t * 60))
        else:       # le soir : la planche, puis le sable
            ciel_uni; su.data.color = (1, .72, .45); [setattr(x, 'default_value', .55) for x in ()]; pl = box((XC + .62, 0, 0), (1.2, 1.12, .05), P('boardv', (.30, .19, .10), (.50, .34, .19), 3, .7, 0, .3, (1, 7, 7)), bev=.006); sa = petits(150, .07, .15, P('sablesec', (.33, .25, .145), (.60, .47, .28), 9, .97, 0, .9), (1, 1, 1), 14); [setattr(o, 'location', (XC + .02 + rnd.random() * 1.1, -9.55 + 1.1 * rnd.random(), 0)) for o in sa]; gr = [(o, rnd.random(), rnd.uniform(-.1, .1), rnd.uniform(-.1, .1)) for o in petits(80, .008, .018, P('sablesec'), N_=6)]; light('AREA', (-3.2, -10.6, 1.0), (0, -9, .2), 45, (1, .85, .62), .8); lab('BRETT', lambda t: (XC, pl.location.y, .05), 44.56, .0, .09, 'v', 45.5); lab('SAND', (XC, -9, .1), 45.6, .0, .09)
            def etat(t, u):
                T = t + t0; k = ease((T - 44.2) / .75); pl.location = (XC + .62, lerp(-10.25, -9.0, k), lerp(.10, -.06, ease((T - 44.8) / .2))); pl.rotation_euler.x = .10 * (1 - k); v = (T - 45.3) / .7; ch.place((0, -9, 0), 0); accroupi(a, 34, ((.17, -.40, .24), (-.17, -.40, .24)) if T < 45.05 else ((.11, -.34, .42), (-.11, -.34, .42)), 14); a.place((.34, -9, .02), -90); b.parent = a.rig; b.location = (0, -.38, .40); b.rotation_euler = (1.3 * ease((T - 45.3) / .2), 0, 0); b.location.z = .40 if T > 45.05 else -50; a.rot('head', x=8 + 4 * math.sin(t * 5))
                for i, o in enumerate(sa): s = ease(v * 2.0 - (i % 11) * .09); o.scale = (1.1 * max(.01, s), 1.1 * max(.01, s), .32 * max(.01, s)); o.location.z = -.05 + .055 * s; o.hide_render = s <= 0
                for o, ph, dx, dy in gr: w = ((T * 2.4 + ph) % 1); o.location = (-.10 + dx - .15 * w, -9 + dy * (1 + w), .42 - .42 * w * w); o.hide_render = not 45.35 < T < 46.1
                q = ease(t / 1.6); look(cam, mixv((-4.6, -11.2, 1.7), (-3.9, -9.9, .95), q), mixv((XC + .4, -9.0, .2), (XC + .3, -9.0, .22), q), 27)
    elif n == 19:   # le reste du sable, dans le cheval
        cam, su = decor(sun=(-5, -4, 3.4)); su.data.color = (1, .80, .56); ch = Cheval(ouvert=True); L, f = porteurs(C, Acteur, VOIT, ch); a = Acteur(C, 'taupe'); ld = light('AREA', (0, 0, 0), (0, 1, 0), 26, (1, .93, .80), .6); S_ = []
        for i, (x, y, z) in enumerate(((.50, -.24, .74), (.50, .24, .74), (.08, -.25, .84), (.08, .25, .84), (-.42, .25, .84), (-.42, -.25, .84))): o = disp(ball((x, y, z), .15, M('sack'), ch.e, 24, (1, .72, 1.35)), .05, .12, 1) or bpy.context.object; curve([(x, y, z + .18), (x * .98, y * .6, 1.17)], .008, M('rope'), 'corde', ch.e)
        lab('SAND', lambda t: monde(ch.e, (-.42, .25, .84)), 46.66, .20, -.20)
        def etat(t, u): d = L[0].va(t, 'lourde', 1.1); y = -9 - d; f(t, (0, y, 0), -90, .32); ch.place((0, y, .32), 90); accroupi(a, 30); a.place((0, y + .1, .34), 0); a.rot('head', x=-4, y=12 * math.sin(t * 3)); ld.location = (0, y - 2.2, 1.0); ld.rotation_euler = (math.radians(90), 0, 0); ld.rotation_euler = (Vector((0, y, .8)) - ld.location).to_track_quat('-Z', 'Y').to_euler(); look(cam, mixv((-1.6, y - 4.9, 1.6), (.05, y - 3.7, 1.05), ease(t / 1.2)), (0, y, .82), 27)
    elif n == 20:   # les gardes ne voient que du sport
        cam, su = decor(sun=(-4, 4, 4.6)); Cheval(); A, f = ronde(P5[:4], .7, .2); g1, g2 = garde((-.62, -3.6, 0), 8), garde((.72, -3.4, 0), -14, False); lab('NUR SPORT', (0, -9, 2.3), 48.85, 0, -.13)
        def etat(t, u):
            f(t); [x.bras_bas() or x.vit(t, 1.2, i * .4) for i, x in enumerate((g1, g2))]; g1.rot('head', y=-34 * ease(t / .3) * (1 - ease((t - .75) / .3))); g2.rot('head', y=30 * ease((t - .1) / .3)); g2.cible('MAIN_r', (-.12, -.50, 1.28 + .05 * math.sin(t * 9))); g2.cible('COUDE_r', (-.8, .2, .9)); g1.epaule(g1.f); cam_(cam, ((1.3, -.4, 1.4), (.1, -.25, 2.05)), ((-.1, -7, 1.35), (0, -9, 1.0)), t, None, (26, 27))
    elif n == 21:   # plus de cent jours
        cam, su = decor(sun=(-5, 2, 4.6)); ch = Cheval(); A, f = ronde(P5, .62, .1)
        def etat(t, u): f(t * 1.5); heure(su, 7 + 24 * 3.45 * t / D, mini=.62); su.data.energy = max(1.5, su.data.energy); a = lerp(150, 215, u); look(cam, (6.6 * math.sin(math.radians(a)), -9 + 6.6 * math.cos(math.radians(a)), lerp(1.3, 2.4, u)), (0, -8.6, 1.3), 25)
    elif n == 22:   # le tunnel s'allonge sous la clôture
        cam, su = decor(sun=(-6, -2, 4)); o_, fc = coupe(-12.5, 17.5, -9.5); Cheval(); A, f = ronde(P5[:3], .9, .2); a = Acteur(C, 'taupe'); b = bol(); la = light('AREA', (-4, -6, -1.2), (0, -6, -1.7), 72, (1, .84, .58), 1.5); pl = light('POINT', (0, 0, 0), (0, 0, 1), 12, (1, .65, .30), .05); g = garde((.5, 3, 0), 90); lab('LÄNGER', lambda t: (XC, yf(t) - .2, -1.4), 52.1, -.06, -.16, 'v', 53.3); lab('30 METER', (XC, 1.5, -2.0), 53.5, .0, .10, 'v', 54.75); lab('SCHÜSSEL', lambda t: monde(b, (0, 0, .05)), 54.9, .05, -.19)
        yf = lambda t: lerp(-6.5, 12.8, ease((t - .05) / 2.75) * .97 + .03 * min(1, t / D))
        def etat(t, u):
            f(t); y = yf(t); fc(y); v = ease((t - .05) / .3) * (1 - ease((t - 2.5) / .3)); ventre(a, (XC + .58, y - 1.0, -1.99), t, 1.5 if v < .5 else 2.6, bol=b); la.location = (-4, y - .8, -1.1); pl.location = (XC + .3, y - 1.9, -1.55); marche(g, t, (-.4, 3.1, 0), -90); g.place((.2, 4.2 - 1.0 * t * .9, 0), 0)
            q = ease((t - .2) / 2.3); z = ease((t - 2.9) / .8); ym = lerp(y - 2.0, y - .9, z); look(cam, (lerp(lerp(-7.2, -9.4, math.sin(math.pi * q)), -4.9, z), ym - .5, lerp(lerp(-.1, 1.3, math.sin(math.pi * q)), -1.2, z)), (XC, ym, lerp(-.75, -1.45, z)), 29)
    elif n == 23:   # fin octobre, dix-huit heures, il fait nuit
        cam, su = decor(sun=(-5, 3, 2.2), haut=(.035, .06, .17), milieu=(.13, .17, .33), bas=(.62, .33, .20), expo=.45, force=.9, chaud=(.62, .74, 1), f=.95, nuages=.35); g = garde((-15.3, 2.4, 5.3), 150); pr = N('MIRADOR1_PROJ'); light('AREA', (-24, 14, 11), (-16, 3, 5), 2600, (.62, .76, 1), 7); cn = tour('faisceau', [(.20, 0), (4.4, 48)], voile('faisc', (1, .93, .72), .05, .22, .9), 40); cn.visible_shadow = False; sp = light('POINT', (-15.9, 1.8, 6.6), (0, -6, 0), 60000, (1, .93, .75), .3); sp.data.type = 'SPOT'; sp.data.spot_size = math.radians(13); lab('18 UHR', (-16, 2, 8.4), 56.15, .0, -.10, 'b')
        def etat(t, u):
            a_ = lerp(-.75, .55, ease(u * 1.05)); d = Vector((math.sin(a_) * 1.0 + .12, .62 if 0 else -math.cos(a_), -.24)).normalized(); o = Vector((-16, 3.4 - 1.75, 6.5)); pr.rotation_euler = (math.radians(0), 0, math.atan2(d.x, -d.y)); cn.location = o; cn.rotation_mode = 'QUATERNION'; cn.rotation_quaternion = d.to_track_quat('Z', 'Y'); sp.location = o + d * .8; sp.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); g.bras_bas(); g.place((-15.3, 2.4, 5.28), math.degrees(a_) + 6); g.epaule(g.f); cam_(cam, ((-23, 9.5, 3.4), (-20.5, 12.5, 5.6)), ((-15.5, 1, 6.0), (-13, -4, 5.0)), t, None, (25, 25))
    elif n in (24, 25):     # derrière la clôture, le sol s'ouvre ; ils courent
        cam, su = decor(sun=(-5, 3, 2.4), haut=(.03, .055, .16), milieu=(.09, .13, .28), bas=(.50, .33, .30), expo=.75, force=1.1, chaud=(.60, .74, 1), f=1.5, nuages=.35); zs = relief_camp(0, SO); light('AREA', (-7, 20, 6), (0, SO, .5), 950, (.60, .76, 1), 5); light('AREA', (6, 8, 5), (0, SO, .6), 420, (1, .80, .58), 3); tn = P('terrecoupe') if 'terrecoupe' in bpy.data.materials else P('terretas', (.30, .22, .12), (.56, .42, .24), 2, .95, 0, .9); tr = tour('trou', [(.43, .02), (.40, -.2), (.38, -1.2)], P('fondtrou', (.03, .022, .014), (.09, .065, .04), 4, 1, 0, .6), 40); tr.location = (0, SO, zs + .03)
        for nm in ('SOLB',):      # le trou traverse le sol
            bm = bmesh.new(); bm.from_mesh(N(nm).data); F_ = [q for q in bm.faces if abs(q.calc_center_median().x) < .85 and abs(q.calc_center_median().y - SO) < .85]; bmesh.ops.subdivide_edges(bm, edges=list({e_ for q in F_ for e_ in q.edges}), cuts=14, use_grid_fill=True); F_ = [q for q in bm.faces if math.hypot(q.calc_center_median().x, q.calc_center_median().y - SO) < .42]; V_ = [v for v in bm.verts if math.hypot(v.co.x, v.co.y - SO) < .9 and math.hypot(v.co.x, v.co.y - SO) > .38]; bmesh.ops.delete(bm, geom=F_, context='FACES'); [setattr(v.co, 'z', v.co.z + .10 * max(0, 1 - abs(math.hypot(v.co.x, v.co.y - SO) - .58) / .25) * (1 + noise.noise(v.co * 5))) for v in V_ if v.is_valid]; bm.to_mesh(N(nm).data); bm.free()
        fx = lambda a_, y_, z_: None
        if n == 24:
            a = Acteur(C, 'voyageur'); a.n['bord'].hide_render = a.n['calotte'].hide_render = a.n['ruban'].hide_render = True; to = P('terretas', (.30, .22, .12), (.56, .42, .24), 2, .95, 0, .9); tt = 58.5 - t0; MO = []
            for o in petits(190, .022, .075, to, (1, 1, .65), 7): r, an = .44 * math.sqrt(rnd.random()), rnd.uniform(0, 6.283); MO.append((o, r * math.cos(an), SO + r * math.sin(an), rnd.uniform(.5, 1.5), rnd.uniform(-1, 1), rnd.uniform(0, .18)))
            lab('BODEN AUF', (0, SO, .3), 58.66, .0, -.18)
            def etat(t, u):
                for o, x, y, v, w, dl in MO:
                    e = t - tt - dl + .12; s = .03 * math.sin(t * 30 + x * 40) * (t > .5) * (e < 0) * ease((t - .5) / .5)
                    if e < 0: o.location = (x, y, zs + .03 + s + .10 * ease((t - .5) / .6) * (1 - math.hypot(x, y - SO) / .44))
                    else: k = 1.0 + 2.4 * e; o.location = (x * k * 1.25 + w * .25 * e, SO + (y - SO) * k * 1.25, max(zs + .03, zs + .1 + 2.6 * v * e - 4.9 * e * e))
                neutre(a); g_ = ease((t - tt + .15) / .6); a.place((0, SO + .02, zs - 1.95 + .72 * g_), 0); a.cible('MAIN_r', mixv((-.2, -.2, 1.5), (-.34, -.42, 1.27), g_)); a.cible('MAIN_l', mixv((.14, -.1, 2.12), (.34, -.42, 1.27), ease((t - tt - .1) / .5))); [a.cible('COUDE_' + sd, (k * .9, .3, 1.0)) for sd, k in (('l', 1), ('r', -1))]; a.doigts('l', .2); a.doigts('r', .2); a.rot('head', x=-8, y=26 * math.sin((t - tt) * 4.5) * g_); cam_(cam, ((-.9, SO - 4.6, 1.5), (.7, SO - 3.3, .95)), ((0, SO + .6, .9), (0, SO, .42)), t, None, (26, 28))
        else:
            A = [Acteur(C, w) for w in ('voyageur', 'ouvrier', 'flieger2')]; lab('1', lambda t: monde(A[0].rig, (0, 0, 1.9)), 59.55, 0, -.09, 'v', 61.0); lab('2', lambda t: monde(A[1].rig, (0, 0, 1.9)), 59.95, 0, -.09, 'v', 61.0); lab('3', lambda t: monde(A[2].rig, (0, 0, 1.6)), 60.35, 0, -.10, 'v', 61.0); lab('WALD', (1.5, 24, 5.5), 61.2, 0, -.12)
            def etat(t, u):
                for i, a in enumerate(A):
                    s = t + .55 - i * .42
                    if s < .95:      # sort du trou à quatre pattes
                        k = ease(max(0, s) / .55); k2 = ease((s - .5) / .45); neutre(a); ph = lerp(34, 48, k) * (1 - k2) + 10 * k2; z = lerp(-.55, .52, k) * (1 - k2) + .93 * k2; Lc = penche(a, (.1 * (i - 1), SO + .1 + .62 * k + .55 * k2, zs + z), ph, 180)
                        for sd, q_ in (('l', -1), ('r', 1)): a.cible('MAIN_' + sd, Lc((q_ * .26 + .1 * (i - 1), SO + .75 + .35 * k + .5 * k2, zs + .07 + .75 * k2))); a.cible('COUDE_' + sd, (-q_ * .9, .3, .9)); a.cible('PIED_' + sd, Lc((q_ * .12 + .1 * (i - 1), SO + .05 + .38 * k + (.45 if sd == 'l' else .2) * k2, zs + lerp(-1.35, .10, k)))); a.n['PIED_' + sd].rotation_euler = (math.radians(30 - ph), 0, 0)
                    else: court(a, s - .95, (.1 * (i - 1), SO + 1.3, zs), 180 + (8, -7, 2)[i], 2.15, .1, pench=16)
                q = ease(t / D); look(cam, mixv((-2.6, SO - 3.6, 1.0), (-1.4, SO - 4.4, 2.3), q), mixv((.1, SO + .8, .75), (.5, SO + 6, 1.6), q), lerp(27, 25, q))
    elif n == 26:   # un train, au crépuscule
        cam, su = decor(None, sun=(-4, 2, 1.6), haut=(.05, .09, .24), milieu=(.25, .26, .42), bas=(.95, .50, .26), force=1.8, chaud=(1, .72, .48), nuages=.55); mats(); plaque(-110, 110, 'SOLT'); PI_ = pins(); [copie(('PIN', 'PINB')[i % 2], (rnd.uniform(9, 70), rnd.uniform(-95, 95), -.1), rnd.uniform(.8, 1.2), rnd.uniform(0, 6)) for i in range(240)]; [copie('SAPIN', (rnd.uniform(6, 16), rnd.uniform(-60, 60), 0), rnd.uniform(.4, .9), rnd.uniform(0, 6)) for i in range(60)]; [setattr(o, 'location', (0, 0, -500)) for o in PI_]; ba = P('ballast', (.10, .09, .085), (.28, .26, .24), 6, .95, 0, 1.2); disp(box((0, 0, .05), (3.6, 190, .3), ba, bev=.1), .06, .2, 2); [box((0, -40 + .65 * i, .20), (2.5, .24, .10), M('wood'), bev=.01) for i in range(125)]; [box((sx * .75, 0, .31), (.07, 190, .14), M('steel'), bev=0) for sx in (-1, 1)]
        e, f = loco(); e.rotation_euler.z = math.pi; W_ = []; w0 = wagon()
        for i in range(3): w = w0 if i == 0 else w0.copy(); i and bpy.context.scene.collection.objects.link(w); W_.append(w)
        light('AREA', (-16, -14, 8), (0, -4, 2), 2600, (.72, .80, 1), 7); fm = m_fumee('vapeur', (.72, .66, .66), 1, 1.2, 1.6, .5); Q = []
        for i in range(44): bpy.ops.mesh.primitive_plane_add(size=2); o = bpy.context.object; o.data.materials.append(fm); o.visible_shadow = False; Q.append((o, i * .055, rnd.uniform(-.5, .5), rnd.uniform(.8, 1.3)))
        lab('ZUG', lambda t: monde(e, (0, 1.5, 3.4)), 62.4, .0, -.16)
        def etat(t, u):
            y = 18 - 13.5 * t; e.location = (0, y, .38); f(13.5 * t); [setattr(w, 'location', (0, y + 15.6 + 13.4 * i, .34)) for i, w in enumerate(W_)]
            for o, a_, x, r_ in Q: g = (t + 2.4 - a_) % 2.42; o.hide_render = False; yy = y - 4.3 + 13.5 * g; o.location = (x * g * 1.2, yy, 5.0 + 1.7 * g + x); s = r_ * (.45 + 1.05 * g); o.scale = (s, s, s); o.color = (1, 1, 1, .75 * max(0, 1 - g / 2.4)); o.rotation_euler = cam.matrix_basis.to_euler()
            cam_(cam, ((-5.5, -13.5, 1.1), (-9.5, -11.5, 2.3)), ((.2, 2, 2.5), (0, 1, 2.5)), t, None, (25, 25), 0, .25 * math.sin(t * 40) * max(0, 1 - abs(t - .8)))
    elif n == 27:   # margarine, de Norvège
        cam, su = decor('compartiment', sun=(-2, 5, 3), haut=(.05, .09, .24), milieu=(.25, .26, .42), bas=(.95, .50, .26), force=1.2, nuages=.5, f=.8); light('AREA', (.1, -2.1, 2.1), (0, -.7, 1.1), 42, (1, .86, .64), .9); light('AREA', (0, -.1, 1.7), (-.4, -1, 1.0), 14, (.70, .78, 1), .8); a = Acteur(C, 'voyageur'); c = Acteur(C, 'controleur'); ba = P('papiermarg', (.62, .50, .16), (.84, .70, .28), 12, .6, 0, .1); mg = empty('MARG', parent=a.rig); box((0, 0, 0), (.20, .10, .11), ba, bev=.012, parent=mg); box((0, -.052, 0), (.205, .004, .05), P('bandeauv', (.05, .16, .06), (.09, .24, .10), 9, .6, 0, 0), bev=0, parent=mg); pancarte('MARGARINE', (0, -.056, 0), .031, P('blancm', (.85, .83, .76), None, 5, .6, 0, 0), parent=mg); pap = box((0, 0, 0), (.15, .004, .11), P('papier', (.60, .54, .40), (.78, .71, .55), 9, .8, 0, .1), bev=0, parent=c.rig); PI_ = pins(); T_ = [copie('PIN', (x, 9 + rnd.uniform(0, 14), -4), rnd.uniform(.8, 1.1), rnd.uniform(0, 6)) for x in [-34 + i * 2.1 for i in range(33)]]; X0 = [o.location.x for o in T_]; [setattr(o, 'location', (0, 0, -500)) for o in PI_]; box((0, 30, -3.5), (160, 50, .2), P('champ', (.05, .05, .03), (.12, .11, .06), 1, 1, 0, .5), bev=0); lab('MARGARINE', lambda t: monde(mg, (0, 0, .05)), 64.1, .04, -.13, 'v', 64.84); lab('NORWEGEN?', lambda t: monde(a.rig, (0, 0, 1.45)), 64.88, .06, -.14, 'b')
        def etat(t, u):
            for o, x in zip(T_, X0): o.location.x = (x - 15 * t + 34) % 69 - 34
            neutre(a); a.place((-.78, -.95, -.36), 62); a.root(-.10); a.rot('spine_01', x=-3); k = ease((t - .25) / .4); k3 = ease((t - 1.55) / .3)
            for sd, s in (('l', 1), ('r', -1)): a.cible('PIED_' + sd, (s * .13, -.52, .45)); a.cible('GENOU_' + sd, (s * .22, -1.4, 1.1)); a.cible('COUDE_' + sd, (s * .75, .1, .9))
            a.root(-.08); a.cible('MAIN_l', (.17, -.38, .98)); a.cible('MAIN_r', mixv((-.16, -.36, .98), (-.06, -.40, 1.34), k)); a.doigts('r', .9); a.doigts('l', .5); mg.location = mixv((-.02, -.42, 1.02), (.06, -.47, 1.36), k); mg.rotation_euler.z = math.radians(-34); a.rot('head', x=-8, y=10 + 5 * math.sin(t * 7) * (t > .5)); a.visage(jaw=.10 * abs(math.sin(t * 13)) * (.2 < t < 1.9)); a.cligne(t, (.9, 1.8)); neutre(c); c.place((.45, -1.25, 0), -62); c.bras_bas(); c.vit(t, 1.2, .3); c.cible('MAIN_l', (.12, -.34, 1.14)); c.cible('COUDE_l', (.7, .2, .9)); c.doigts('l', .9); pap.location = (.05, -.40, 1.18); pap.rotation_euler = (.5, 0, 0); c.rot('head', x=12 - 8 * k, y=(4 - 9 * math.sin(t * 5) * k3)); cam_(cam, ((.9, -3.6, 1.55), (.25, -3.1, 1.45)), ((-.05, -.9, 1.15), (-.16, -.9, 1.15)), t, None, (26, 27))
    elif n in (28, 29):     # la Suède : un, puis les deux autres ; trois hommes libres
        cam, su = decor('suede', sun=(-4, -4, 4.4), nuages=.5); me = mer((.012, .06, .10)); A = [Acteur(C, w) for w in ('voyageur', 'ouvrier', 'flieger3')]; zq = 1.36; bo = barque(); bo.location = (9, 2, .1); drs = None; ma = cyl((-2.9, 8.4, zq), (-2.9, 8.4, zq + 6.2), .07, P('blancs'), 14); dr, fd = drapeau(2.6, 1.6, ((0, 1, (.01, .10, .32)),)) if 0 else (None, None); bl = P('bleusu', (.006, .10, .32), (.012, .15, .42), 30, .8, 0, .1); ja = P('jaunesu', (.75, .48, .02), (.90, .62, .04), 30, .8, 0, .1); dp = []
        for i in range(26):      # drapeau suédois en lamelles qui ondulent
            x = i * .1; L_ = [(0, 1.6, ja)] if .75 < x < 1.15 else [(0, .62, bl), (.62, .98, ja), (.98, 1.6, bl)]
            for z0, z1, m in L_: o = box((0, 0, 0), (.104, .012, z1 - z0), m, bev=0); dp.append((o, x, (z0 + z1) / 2))
        def flag(t): [(setattr(o, 'location', (-2.8 + x * .8, 8.4 + .16 * x * math.sin(x * 3.2 - t * 7) * .6, zq + 4.5 + z + .05 * math.sin(x * 2.5 - t * 6))), setattr(o, 'rotation_euler', (0, 0, .3 * math.cos(x * 3.2 - t * 7) * min(1, x)))) for o, x, z in dp]
        if n == 28:
            lab('SCHWEDEN', (-1.7, 8.4, zq + 4.6), 66.7, .18, .10, 'b', 67.55); lab('+2', lambda t: monde(A[1].rig, (.3, 0, 2.0)), 67.9, .0, -.11)
            def etat(t, u):
                me(t); flag(t); marche(A[0], t, (-4.2, 9.2, zq), 78, 'posee', 1.05); d = A[0].va(t, 'posee', 1.05); A[0].place((-4.4 + d, 9.2, zq), 90)
                for i, a in enumerate(A[1:]): d = a.va(t, 'normale', 1.15, .4 * i); a.place((-7.0 + d - .7 * i, 9.9 + .7 * i, zq), 90)
                q = ease((t - .2) / 2.2); look(cam, mixv((-7, 1.0, 2.0), (-1.9, 1.4, 2.7), q), mixv((-1.5, 11, 3.4), (-1.3, 10, 3.0), q), 25)
        else:
            [lab(str(i + 1), (lambda t, a=a: monde(a.rig, (0, 0, 1.92))), s, 0, -.09, 'v', 69.95) for i, (a, s) in enumerate(((A[1], 68.8), (A[0], 69.0), (A[2], 69.22)))]; lab('FREI', lambda t: monde(A[0].rig, (0, 0, 1.95)), 70.05, 0, -.12)
            def etat(t, u):
                me(t); flag(t); k = ease((t - .95) / .3)
                for i, a in enumerate(A):
                    x = (0, -.82, .82)[i]; d = a.va(t, 'posee', 1.0, .33 * i) if t < .9 else a.va(.9, 'posee', 1.0, .33 * i); neutre(a) if t >= .9 else None; a.place((x, 12.4 - d, zq), (0, 6, -6)[i])
                    if t >= .9: a.bras_bas(); a.vit(t, 1.2, i * .3); [(a.cible('MAIN_' + sd, mixv((s * .27, -.06, .86), (s * .40, -.20, 2.06 + .04 * math.sin(t * 14 + i)), k)), a.cible('COUDE_' + sd, (s * 1.0, .1, 1.5))) for sd, s in (('l', 1), ('r', -1)) if (i, sd) in ((0, 'l'), (0, 'r'), (1, 'r'), (2, 'l'))]; [a.doigts(sd, 1.5) for sd in 'lr']
                    a.cligne(t, (.6 + .2 * i,))
                cam_(cam, ((-1.5, 6.3, 1.9), (.3, 6.8, 2.5)), ((0, 12, 2.7), (0, 11.6, 2.7)), t, None, (25, 25))
    elif n == 30:   # et le bois du cheval ? il redevient des caisses
        cam, su = decor(sun=(4, 4, 4.6)); ch = Cheval(barres=False); R = [(o, i, rnd.uniform(-1, 1), rnd.uniform(-1, 1)) for i, o in enumerate(ch.pan)]; K = [caisse('ROTES|KREUZ', p, rz, (.98, .6, .58)) for p, rz in (((-.56, -9, 0), 180 * math.pi / 180), ((.56, -9, 0), math.pi), ((0, -9.02, .59), math.pi + .05))]; tb = 71.72 - t0; lab('DAS HOLZ?', (0, -9, 1.3), 71.18, 0, -.15, 'v', 71.72)
        def etat(t, u):
            for o, i, a, b in R: e = max(0, t - tb - .012 * i); k = ease(e / .32); o.location = (a * .8 * k, b * .5 * k, .5 * k); o.rotation_euler = (a * 2.5 * k, b * 2.5 * k, a * k); s = 1 - ease((e - .12) / .25); o.scale = (max(.001, s),) * 3; o.hide_render = s <= .01
            for i, c in enumerate(K): s = ease((t - tb - .10 - .07 * i) / .26); c.scale = (max(.001, s),) * 3; [setattr(o, 'hide_render', s <= .01) for o in c.children_recursive]
            cam_(cam, ((-2.6, -5.2, 1.9), (.4, -5.6, 1.25)), ((0, -9, .75), (0, -9, .72)), t, None, (26, 28))
    elif n == 31:   # par la grande porte
        cam, su = decor(sun=(-4, -4, 4.8)); [setattr(q, 'hide_render', True) for o in bpy.context.scene.objects if o.name.split('.')[0] in ('CLOTURE1A', 'CLOTURE1B', 'CLOTURE2A', 'CLOTURE2B', 'ROULEAUA', 'ROULEAUB', 'HERBEA', 'HERBEB') for q in [o]]; PY = -6; e = N('PORTAIL'); e.location = (0, PY, 0); BT = [(o, 1 if o.location.x > 0 else -1) for o in e.children if o.name.startswith('battant')]; fp = lambda k: [setattr(o.rotation_euler, 'z', math.radians(100 * k * sx)) for o, sx in BT]; cloture(-50, -3.1, PY, 'CG'); cloture(3.1, 50, PY, 'CD'); [setattr(o, 'hide_render', True) for o in bpy.context.scene.objects if o.type == 'MESH' and abs(o.location.x) < 4.6 and 5 < o.location.y < 60]; ro = box((0, 24, .03), (4.4, 62, .05), P('cheminc', (.34, .26, .15), (.60, .47, .29), 1.5, .97, 0, .6), bev=.02)
        g1, g2 = garde((-1.75, PY - 1.5, 0), 40), garde((1.95, PY - 1.3, 0), -40, False); QU = (('flieger1', 'flieger2'), ('ouvrier', 'flieger3')); PQ = []
        for j, (w1, w2) in enumerate(QU): PQ.append((Acteur(C, w1), Acteur(C, w2), caisse('ROTES|KREUZ', (0, 0, 0), 0, (.95, .62, .62)), j))
        lab('ROTES KREUZ', lambda t: monde(PQ[0][2], (0, -.3, .60)), 73.18, .0, -.17, 'v', 74.55); lab('TOR', (0, PY, 4.35), 74.6, .0, -.10)
        def etat(t, u):
            fp(ease((t + .25) / .7))
            for a, b_, c, j in PQ:
                for s, x in ((-1, a), (1, b_)): d = x.va(t, 'lourde', 1.0, .5 * (s > 0) + .2 * j); x.place((s * .80 + (.25 if j else 0), PY + 2.3 + 2.7 * j - d, 0), 0); sd = 'l' if s < 0 else 'r'; k = 1 if s < 0 else -1; x.cible('MAIN_' + sd, (k * .34, -.10, .86)); x.cible('COUDE_' + sd, (k * .7, .6, 1.0)); x.doigts(sd, 1.4); x.cligne(t, (.7 + j, 2.2))
                c.location = (.25 if j else 0, PY + 2.3 + 2.7 * j - d - .08, .50 + .012 * math.sin(t * 9 + j)); c.rotation_euler.z = 0
            g1.bras_bas(); g1.vit(t); g1.rot('head', y=10 * math.sin(t * 1.5)); g1.epaule(g1.f); g2.bras_bas(); g2.vit(t, 1, .4); w = ease((t - .2) / .4); g2.cible('MAIN_r', mixv((-.27, -.06, .86), (-.48, -.42, 1.34 + .13 * math.sin(t * 7)), w)); g2.cible('COUDE_r', (-.9, .2, .9)); g2.doigts('r', .1); g2.rot('head', y=-14)
            q = ease(t / (D * .8)); look(cam, mixv((-1.7, PY - 4.3, .95), (.4, PY - 7.0, 2.1), q), mixv((0, PY + 2, 1.25), (0, PY, 2.0), q), lerp(25, 29, q))
    fondu()
    rendu(etat, i0, i1, t0, OUT, W, H, SPP, LAB, [round((t0 + D * f) * FPS) for f in (float(x) for x in sys.argv[7].split(','))] if AP else None)
