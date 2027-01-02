"""Vidéo 04 : l'île qui bouge (Java, 1942). python v04_ile.py <cache> <sortie> <n° plan> [W H spp] [aperçu]"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from scene import *
from iles import *
from gestes import *
from mathutils import Euler, Quaternion, noise
FPS = 24
CUTS = [0, 3.86, 6.68, 8.56, 10.85, 11.8, 15.3, 17.5, 21.5, 24.2, 27.46, 30.1, 33.0, 35.3, 38.4, 40.15, 42.9, 45.0, 48.55, 51.1, 53.15, 56.2, 58.5, 61.1, 63.6, 67.2, 69.54]
DECORS = ['dragueur', 'lagon', 'java', 'musee']
PERSOS = ['capitaine', 'matelot', 'matelot2', 'matelot3', 'matelot4', 'pilote', 'turc', 'macrae']
if __name__ == '__main__':
    C, OUT, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); W, H, SPP = (int(x) for x in (sys.argv[4:7] if len(sys.argv) > 6 else (576, 1024, 8))); AP = len(sys.argv) > 7
    if n == 5: print('plan 5 : rembobinage, fait au montage'); sys.exit()
    t0, t1 = CUTS[n - 1], CUTS[n]; i0, i1 = round(t0 * FPS), round(t1 * FPS); LAB = []; D = t1 - t0; rnd = random.Random(n)
    def lab(txt, p, on, dx=.0, dy=-.12, coul='v', off=99): LAB.append(dict(txt=txt, p=p, on=on - t0, off=off - t0, dx=dx, dy=dy, coul=coul))
    def monde(o, p): bpy.context.view_layer.update(); return tuple(o.matrix_world @ Vector(p))
    def decor(nom=None, sun=(-4, -3, 5), nuages=.55, **k):
        ouvre(C, nom) if nom else reset(); su = ciel(sun=sun, nuages=nuages, **k); cam = camera(); cam.data.clip_end = 4000; return cam, mer(), su
    def vole(e, p, d, roulis=0):      # avion placé en p, nez vers d
        d = Vector(d).normalized(); e.location = p; e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = (-d).to_track_quat('Y', 'Z') @ Quaternion((0, 1, 0), math.radians(roulis))
    def equipe(L, parent=None):
        R = []
        for w, x, y, rz in L: a = Acteur(C, w, (x, y, pont(y) - .02), rz); a.bras_bas(); parent and setattr(a.rig, 'parent', parent); R.append(a)
        return R
    def branche_tete(a, n_=7):      # branches coincées dans le bonnet
        for i in range(n_): an = i * 6.283 / n_; o = copie('BRANCHE', (0, 0, 0), .26 + .07 * (i % 3)); o.parent = a.rig; o.parent_type = 'BONE'; o.parent_bone = 'head'; bpy.context.view_layer.update(); o.matrix_world = a.rig.matrix_world @ Matrix.Translation((.085 * math.cos(an), .01 + .095 * math.sin(an), 1.765)) @ Euler((.75 * -math.sin(an), .75 * math.cos(an), an)).to_matrix().to_4x4() @ Matrix.Scale(.26 + .07 * (i % 3), 4)
    I1, I3 = (-62, 6), (62, -4)
    # ------------------------------------------------------------------ plans
    if n in (1, 26):      # trois îles, puis deux
        cam, me, su = decor('lagon', nuages=.5); d = Dragueur(C, (0, 0, 0), 90); d.feuilles(1)
        if n == 1:
            A = []
            for i, (dx, dy, dz) in enumerate(((0, 0, 0), (-16, 9, 4), (14, 13, 5))): e, f = chasseur(f'CH{i}'); A.append((e, f, Vector((dx, dy, dz)), i))
            lab('1', (*I1, 15), .30, 0, -.10, 'v', 2.0); lab('2', (0, 0, 13), .68, 0, -.12, 'v', 2.0); lab('3', (*I3, 14), 1.06, 0, -.10, 'v', 2.0); lab('?', (0, 0, 6), 3.28, 0, -.12)
            def etat(t, u):
                me(t); h = 9.5 + 25 * ease((t - 2.02) / 1.25); heure(su, h); g = ease((t - 2.30) / .75); d.place((-150 * g * g, -75 * g, 0), 90 + 20 * g); d.etat(t); d.e.location.z = -60 if t > 2.95 else d.e.location.z
                for e, f, q, i in A: f(t); s = -8 + 92 * t; dr = Vector((.80, .50, -.20 + .15 * t)).normalized(); vole(e, Vector((-148, -112, 56)) + Vector((.80, .50, -.14)).normalized() * s + q + Vector((6, -4, 9)), dr, 14 * math.sin(t * 2 + i)); e.hide_render = False; [setattr(c, 'hide_render', s > 300) for c in e.children_recursive]
                q = ease(t / 2.3); look(cam, mixv((-150, -118, 62), (-100, -120, 66), q), mixv((-20, -6, 4), (-7, -3, -3), q), lerp(25, 22.5, q), 0, 7 * (1 - ease(t / 1.2)))
        else:
            d.place((40, 245, 0), 0); s_, fs = sillage(d.e); lab('1', (*I1, 15), 67.8, 0, -.10, 'v'); lab('2', (*I3, 14), 68.2, 0, -.10, 'v'); lab('?', (0, 0, 4), 68.72, 0, -.14, 'r')
            def etat(t, u): me(t); fs(t); d.place((40 + 2 * t, 245 + 7 * t, 0), -8); d.etat(t); q = ease(u); look(cam, mixv((-112, -126, 50), (-98, -120, 68), q), mixv((-9, -3, 0), (-7, -3, -3), q), 22)
    elif n in (2, 3):     # celle du milieu, de près ; la chaîne
        cam, me, su = decor('lagon', (-2.5, -6, 4)); d = Dragueur(C, (0, 0, 0), 90, pav=False); d.feuilles(1)
        if n == 2:
            lab('ARBRES', (-3, 0, 10.5), 5.24, .0, -.13, 'v', 5.95); lab('FEUILLES', (2.5, -3.8, 4.2), 5.96, .05, -.18, 'v')
            def etat(t, u): me(t); d.etat(t, .2); q = ease(u); look(cam, mixv((-46, -48, 13), (3.5, -19, 6.0), q), mixv((0, 0, 4), (1.5, -2, 5.0), q), lerp(30, 32, q))
        else:
            P0 = Vector((-26.2, -1.6, 3.1)); chaine([P0, P0 + Vector((-1.6, -2.2, -1.9)), P0 + Vector((-3.4, -4.6, -4.6))], .11, .34); light('AREA', (-34, -16, 7), (-27, -2, 2), 900, (1, .96, .88), 4); lab('ANCRE', (-27.5, -3.4, 1.5), 7.98, .12, -.16)
            def etat(t, u): me(t); d.etat(t, .15); q = ease((t - .15) / 1.35); look(cam, mixv((-20, -17, 6.5), (-35.5, -12.5, 2.3), q), mixv((-17, -2, 6.2), (-27.2, -2.8, 1.9), q), lerp(30, 34, q), 0, -3 * (1 - q))
    elif n == 4:    # sous l'eau : l'ancre et la coque
        reset(); ciel_uni((.20, .75, .80), (.04, .36, .46), (.01, .13, .20), 0.62, .15); cam = camera(); light('SUN', (1.5, -2, 6), (0, 0, 0), 3.2, (.75, 1, .95), .03); d = Dragueur(C, (0, 3.5, 11.0), 90, camo=True, pav=False); d.feuilles(1); d.c.data.materials[1].name; bpy.ops.mesh.primitive_grid_add(x_subdivisions=120, y_subdivisions=120, size=130); so = bpy.context.object; so.data.materials.append(P('sablefond', (.34, .31, .20), (.62, .57, .40), 2.2, .95, 0, .7))
        for v in so.data.vertices: v.co.z = .30 * noise.noise((v.co.x * .16, v.co.y * .16, 2)) + .07 * math.sin(v.co.x * 2.4 + 2 * noise.noise((v.co.x * .3, v.co.y * .3, 0)))
        an = ancre_(s=1.15); an.location = (-30.5, -3.0, .35); an.rotation_euler = (math.radians(-38), math.radians(14), .5); tp = Vector(monde(an, (0, 0, 2.2))); hw = Vector((-26.4, 2.3, 11.6)); chaine([tp, tp + Vector((.4, .6, .9)), (tp + hw) / 2 + Vector((.3, .2, -.9)), hw], .10, .30); ro = P('rocher', (.05, .045, .04), (.20, .18, .155), 1.2, .9, 0, 1.0)
        for i in range(26): r_ = rnd.uniform(.2, .8); o = ball((rnd.uniform(-44, -14), rnd.uniform(1, 22), 0), r_, ro, None, 14, (1, 1, .7)); disp(o, r_ * .5, r_ * .6, 1)
        po = P('poisson', (.75, .45, .06), (.9, .62, .12), 6, .4, 0, 0); F_ = []
        for i in range(26): e = empty(f'PO{i}'); ball((0, 0, 0), .11, po, e, 12, (.35, 1.5, .75)); cyl((0, .14, 0), (0, .27, 0), .005, po, 4, .09, e); F_.append((e, rnd.uniform(-5, 5), rnd.uniform(-1.6, 1.6), rnd.uniform(-1, 1)))
        bu = bulles(40, (-34, -26, -5, 1, .3, 9), (.02, .07)); ra = rayons((-29, 2, 11), 9, 13, 3, .07); lab('ANCRE', (-30.5, -3.0, 1.7), 10.2, .02, -.16); bpy.ops.mesh.primitive_plane_add(size=300, location=(0, 0, 11.05)); bpy.context.object.data.materials.append(voile('surfacemer', (.10, .55, .62), .80, .2, .3)); bpy.context.object.visible_shadow = False; brume((.02, .24, .34), 64)
        def etat(t, u):
            d.etat(t, .5); d.e.location.z = 11 + .1 * math.sin(t); bu(t); ra(t)
            for e, x, y, z in F_: e.location = (-33 + x * .55 + 2.0 * t, 1.2 + y + .3 * math.sin(t * 2 + x), 4.3 + z * 1.2); e.rotation_euler = (0, 0, math.pi / 2 + .25 * math.sin(t * 11 + x * 3))
            q = ease(u); look(cam, mixv((-36.5, -9.5, 5.6), (-33.6, -11.2, 1.5), q), mixv((-25, 2, 9.4), (-29.8, -1.8, 3.6), q), 25)
    elif n == 6:    # Java : le débarquement
        cam, me, su = decor('java', (-4, -4, 4.4)); SJ = sol([bpy.data.objects['SOLJAVA']]); sable = (.62, .50, .32); BG = []
        for i, (x, a) in enumerate(((-15, .0), (-3.5, .55), (8.5, .2), (22, .9), (-29, .8))): b, f = peniche(); BG.append((b, f, x, a))
        K = Foule(C, 'turc', 12, genres=('vive',), arme=0); [K.ajoute((rnd.uniform(-25, 20), rnd.uniform(-11.5, -2), 0), 180 + rnd.uniform(-9, 9), 1.9, rnd.random()) for i in range(26)]; K3 = [o for o, *_ in K.s] if hasattr(K, 's') else []
        B = [Boum((-9, 11, 1.2), 12.35 - t0, 13, sable, 1, 3), Boum((13, 15, 1.8), 13.3 - t0, 16, sable, 1, 5), Boum((-21, 13, 1.3), 14.35 - t0, 13, sable, 1, 8)]; lab('1942', (-20, 60, 34), 12.15, .16, -.08, 'b', 13.3); lab('JAVA', (60, 620, 170), 13.42, -.05, -.10, 'b', 14.3); lab('JAPONAIS', (-1, 3, 1.8), 14.3, .04, -.15, 'r'); E = []
        for i in range(3): e, f = chasseur(f'CH{i}'); E.append((e, f, i))
        def etat(t, u):
            me(t); K.etat(t - .9, lambda x, y: max(SJ(x, y), -.3) if y > -4 else .2 if y < -6 else -.1)
            for o, p, *_ in K.o: o.hide_render = o.location.y < -2.2 or t < .5
            for b, f, x, a in BG: q = ease((t + 1.4 - a) / 2.0); b.location = (x, lerp(-46, -7.4, q), .0 + .25 * q + .08 * math.sin(t * 2 + x)); f(ease((t - a - .45) / .4))
            for e, f, i in E: f(t); vole(e, (-60 + 52 * t + i * 9, 40 + 15 * i + 6 * t, 33 - 3 * i), (1, .12, -.02), 10)
            k = sum(b.etat(t) for b in B); q = ease(u); look(cam, mixv((-34, -66, 17), (-9, -25, 5.6), q), mixv((-2, 20, 17), (0, 12, 6.2), q) if 0 else tuple(Vector(mixv((2, 30, 15), (0, 12, 6.0), q)) + Vector((0, 0, .12 * k * math.sin(t * 60)))), lerp(25, 27, q))
    elif n == 7:    # les navires alliés fuient
        cam, me, su = decor(None, (-4, -3, 4)); N_ = []
        for i, (x, y, L_) in enumerate(((-26, 20, 92), (22, 85, 105), (-48, 150, 98), (40, -50, 88))): v = navire(L_, nom=f'NV{i}'); v.rotation_euler = (0, 0, 0); s_, f = sillage(v, L_ * 1.2, L_ * .07, L_ * .2, f'SI{i}', .6, y=-L_ * .42); v.location = (x, y, 0); N_.append((v, f, x, y))
        B = [Boum((2, -8, 0), .25, 34, feu=.0, seed=3), Boum((-52, 62, 0), .95, 38, feu=0, seed=5), Boum((18, 30, 0), 1.45, 36, feu=.3, seed=8)]; lab('AUSTRALIE', (0, 900, 20), 16.84, .0, -.13, 'b'); e, f_ = chasseur()
        def etat(t, u):
            me(t); [(setattr(v, 'location', (x, y + 11 * t, .2 * math.sin(t + x))), setattr(v, 'rotation_euler', (0, math.radians(1.6 * math.sin(t * .9 + x)), 0)), f(t, 11)) for v, f, x, y in N_]; f_(t); vole(e, (34 - 30 * t, -62 + 95 * t, 42 - 6 * t), (-.3, .95, -.06), 22); k = sum(b.etat(t) for b in B); q = ease(u); look(cam, mixv((-14, -150, 44), (-4, -118, 34), q), (.5 * k * math.sin(t * 60), 60, 8), 25, 0, 2 * math.sin(t))
    elif n == 8:    # il en reste un, tout petit ; l'équipage
        cam, me, su = decor(None, (-3, 5, 5), nuages=.6); d = Dragueur(C, (0, 0, 0), 0, camo=False); s_, fs = sillage(d.e, 80, 3.2, 10, force=.8); X = equipe((('capitaine', .0, 13.35, 178), ('matelot', -.72, 12.75, 188), ('matelot2', .72, 12.75, 172), ('matelot4', -1.35, 12.45, 196), ('matelot3', 1.35, 12.45, 164)), d.e); vl, fv = drapeau(2.6, 1.7); vl.parent = d.e; vl.location = (2.9, 11.6, 9.4); vl.rotation_euler.z = math.radians(100); cyl((2.9, 11.6, 5.0), (2.9, 11.6, 10.4), .035, P('grismarine', (1, 1, 1)), 10, None, d.e); lab('56 M', lambda t: monde(d.e, (0, 5, 12)), 18.42, .0, -.10, 'v', 19.3); lab('HOLLANDAIS', lambda t: monde(d.e, (0, 13.35, 4.85)), 20.36, -.03, -.17)
        def etat(t, u):
            me(t); d.p = Vector((0, 2.4 * t, 0)); d.etat(t, .8); fs(t, 2.4); fv(t); [(a.vit(t, 1.2, i * .3), a.cligne(t, (2.3 + .2 * i, 3.5 - .1 * i)), a.rot('head', y=(12 - 6 * i) * math.sin(t * 1.2 + i))) for i, a in enumerate(X)]; X[0].cible('MAIN_r', (-.16, -.30, 1.70)); X[0].cible('COUDE_r', (-.8, .0, 1.3)); X[0].rot('hand_r', y=-20); q = ease((t - .9) / 2.3); look(cam, tuple(Vector(mixv(mixv((70, 110, 52), (58, 92, 42), t / 1.2), (.55, 16.25, 4.75), q)) + Vector((0, 0, 9 * q * q * (1 - q)))  + d.p), tuple(Vector(mixv((0, 2, 4), (-.02, 13.0, 4.55), q)) + d.p), lerp(25, 20, q))
    elif n == 9:    # les avions sont partout
        cam, me, su = decor(None, (-3, -5, 4), nuages=.75); E = []
        for i, (x, y, z) in enumerate(((0, 0, 0), (-13, 12, 2.5), (13, 13, 3), (-26, 25, 5), (26, 26, 6), (-5, 45, 11), (12, 60, 14))): e, f = chasseur(f'CH{i}'); E.append((e, f, Vector((x, y, z)), i))
        lab('AVIONS', lambda t: tuple(E[0][0].location + Vector((0, 0, 1.3))), 22.52, .0, -.17, 'r', 23.35)
        def etat(t, u):
            me(t)
            for e, f, p, i in E: f(t); v = 56 * t ** 1.15; vole(e, p + Vector((1.2 * math.sin(t * 1.6 + i) + 1.0, 112 - v, 40 - .060 * v)), (.02, -1, -.05), 9 * math.sin(t * 1.5 + i * 1.3))
            q = ease(u); look(cam, mixv((-2.6, -8, 31.0), (2.4, -4, 31.2), q), mixv((0, 60, 37.5), (.5, 60, 36.5), q), 30, 0, 3 * math.sin(t * 1.3))
    elif n == 10:   # une cible en pleine mer, vue de l'avion qui plonge
        cam, me, su = decor(None, (-4, -2, 5)); d = Dragueur(C, (0, 0, 0), 0, camo=False); s_, fs = sillage(d.e, 95, 3.2, 12); B = [Boum((-24, 14, 0), 25.05 - t0, 27, feu=0, seed=3), Boum((21, 34, 0), 25.95 - t0, 29, feu=0, seed=6), Boum((-15, 44, 0), 26.75 - t0, 27, feu=0, seed=9)]; G = lum('viseur', (1, .10, .05), 5); v = empty('VISEUR'); [tore((0, 0, 0), r, .0016, G, parent=v) for r in (.052, .105)]; [cyl((a * .03, b * .03, 0), (a * .135, b * .135, 0), .0013, G, 6, None, v) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; ball((0, 0, 0), .0028, G, v, 10); v.parent = cam; lab('CIBLE', lambda t: tuple(d.e.location + Vector((0, 2, 9))), 26.86, .0, -.20, 'r'); [setattr(o, 'visible_shadow', False) for o in v.children]
        def etat(t, u): me(t); d.p = Vector((0, 4.5 * t, 0)); d.etat(t); fs(t, 4.5); k = sum(b.etat(t) for b in B); q = ease(t / D * .92 + .04); p = d.p + Vector((0, 2, 3)); look(cam, mixv((38, -215, 128), (13, -76, 47), q), tuple(p + Vector((6 * (1 - q) * math.sin(t * 2.3), 4 * (1 - q) * math.cos(t * 2), .5 * k * math.sin(t * 64)))), 31, 0, 9 * math.sin(t * 1.4 + .6)); w = ease((t - 1.2) / .9); v.location = (.03 * (1 - w) * math.sin(t * 5), .05 * (1 - w) * math.cos(t * 4), -1); v.scale = (lerp(1.7, 1.0, w),) * 3; v.rotation_euler.z = .3 * (1 - w)
    elif n == 11:   # l'idée folle
        cam, me, su = decor(None, (-3, 5, 5)); d = Dragueur(C, (0, 0, 0), 0, camo=False); X = equipe((('capitaine', .0, 13.35, 180), ('matelot', -.78, 12.85, 188), ('matelot2', .78, 12.8, 172), ('matelot4', -1.42, 12.3, 192), ('matelot3', 1.42, 12.3, 168)), d.e); b = [copie('BRANCHE', (0, 0, 0), s, parent=X[0].rig) for s in (.62, .55, .50)]; lab('UNE IDÉE', lambda t: monde(X[0].rig, (0, -.2, 2.25)), 28.86, .0, -.13)
        def etat(t, u):
            me(t); d.etat(t, .7); m = ease((t - .55) / .6); w = .05 * math.sin(t * 7) * m; c = X[0]; h = Vector(mixv((-.22, -.34, .95), (-.20, -.30, 1.86), m)) + Vector((w, 0, 0)); c.cible('MAIN_r', h); c.cible('COUDE_r', (-.85, .05, 1.35)); c.doigts('r', 1.5)
            for i, o in enumerate(b): o.location = h + Vector((.02, -.05, -.18)); o.rotation_euler = (math.radians(12 + 8 * i), math.radians((i - 1) * 24 + 60 * w), i * 2)
            c.cible('MAIN_l', mixv((.27, -.06, .86), (.42, -.32, 1.22), m)); c.cible('COUDE_l', (.75, .2, .9)); c.visage(**{'eyebrows-left-up': .8 * m, 'eyebrows-right-up': .8 * m, 'mouth-corner-puller': .7 * m})
            for i, a in enumerate(X): a.vit(t, 1.2, i * .3); a.cligne(t, (1.1 + .13 * i, 2.1)); g = ease((t - .75 - .08 * i) / .35); r = ease((t - 1.75 - .1 * i) / .3); i and a.rot('head', y=(1 if a.rig.location.x < 0 else -1) * (-34 * g * (1 - r) + 30 * r), x=-10 * g * (1 - r))
            q = ease(u); look(cam, mixv((-.9, 16.3, 4.45), (.35, 15.75, 4.85), q), (0, 13.0, lerp(4.55, 4.75, q)), lerp(20, 21, q))
    elif n == 12:   # le bateau devient une île
        cam, me, su = decor(None, (-4, -5, 5), nuages=.65); d = Dragueur(C, (0, 0, 0), 90); tg = 31.5 - t0; lab('BATEAU', (-6, 0, 11), 30.84, -.02, -.12, 'b', 31.5); lab('ÎLE', (2, 0, 13), 32.44, .0, -.12)
        def etat(t, u): me(t); d.etat(t, .8); d.feuilles(max(0, min(1, (t - tg) / .98))); q = ease(u); look(cam, mixv((-60, -40, 13), (-40, -54, 19), q), mixv((-6, 0, 5), (-2, 0, 4), q), lerp(27, 26, q))
    elif n in (13, 14):   # branches, filets, et ils recouvrent tout
        cam, me, su = decor('lagon', (-3, 5, 5) if n == 13 else (4, -4, 5)); d = Dragueur(C, (0, 0, 0), 0, pav=n == 14)
        if n == 13:
            d.feuilles(0); cx_ = 17.5; h = lambda x, y: pont(y) + max(.12, 2.55 * math.exp(-((x / 1.75) ** 2 + ((y - 17.6) / 1.15) ** 2) ** 1.5) + .1) + .5 * math.exp(-(x / .8) ** 2) * (1 if y > 17.6 else 0) * math.exp(-((y - 19.2) / 1.5) ** 2); fi, ff = filet(-2.1, 2.1, 15.3, 20.3, h); A, B_, V = equipe((('matelot', -2.35, 16, 180), ('matelot2', 2.35, 16, 180), ('matelot4', -1.25, 20.75, 205)), d.e); br = copie('BRANCHE', (0, 0, 0), 1.15); br2 = copie('FEUILLU', (-.1, 21.15, pont(21)), .01); br2.hide_render = True; ma = empty('MACHETTE', parent=V.rig); box((0, 0, .30), (.006, .055, .42), M('steel'), bev=.002, parent=ma); cyl((0, 0, -.06), (0, 0, .10), .016, M('wood'), 12, None, ma); tas = [copie('BRANCHE', (rnd.uniform(-1.9, -1.2), rnd.uniform(20.6, 22.6), pont(21.5) + .12 + .05 * i), rnd.uniform(.8, 1.2), rnd.uniform(0, 6), (1.45, .1)) for i in range(9)]; lab('BRANCHES', lambda t: tuple(br.location + Vector((.15, 0, .55))), 33.54, .10, -.20, 'v', 34.3); lab('FILET', (.3, 17.6, pont(17.6) + 2.3), 34.56, .06, -.14); G = [(ball((0, 0, 0), rnd.uniform(.008, .018), M('wood'), None, 6), rnd.uniform(-.8, .8), rnd.uniform(-.5, .8), rnd.uniform(.3, 1.6)) for i in range(40)]
            def etat(t, u):
                me(t); d.etat(t, .3); k = .10 + .90 * ease((t - .1) / 2.0); ff(k, t); yy = 15.3 + 5.0 * k
                for a, s in ((A, -1), (B_, 1)): y = min(yy + .35, 19.9); dy = a.va(t, 'lente', 1.2, .3 if s > 0 else 0); a.place((s * min(2.35, large_(y) - .45), y, pont(y) - .02), 180); a.rot('spine_01', x=10); sd = 'r' if s > 0 else 'l'; od = 'l' if s > 0 else 'r'; k2 = 1 if sd == 'l' else -1; [a.cible('MAIN_' + z_, (k2 * (.30 + .0 * j), .18 - .30 * j, 1.10 + .12 * j)) for j, z_ in enumerate((sd,))]; a.doigts(sd, 1.5); a.cligne(t, (.9,))
                c = [33.5 - t0, 34.0 - t0, 34.5 - t0, 35.0 - t0]; z = max([math.exp(-max(0, t - x) * 9) if t >= x else max(0, 1 - (x - t) / .12) for x in c]); up = 1 - z; V.vit(t); V.rot('spine_01', x=14 + 12 * z); V.cible('MAIN_r', (-.16 - .10 * up, -.42 + .10 * up, 1.06 + .62 * up)); V.cible('COUDE_r', (-.9, .1, 1.2)); V.doigts('r', 1.6); V.cible('MAIN_l', (.24, -.46, 1.12)); V.cible('COUDE_l', (.8, .1, .9)); V.doigts('l', 1.5); V.rot('head', x=12); V.cligne(t, (.5, 1.6)); ma.location = (-.15 - .10 * up, -.48 + .10 * up, 1.06 + .62 * up); ma.rotation_euler = (math.radians(95 - 100 * up), math.radians(-25), 0); bpy.context.view_layer.update(); br.location = V.rig.matrix_world @ Vector((.28, -.52, .62)); br.rotation_euler = (.1 + .10 * z, .22 + .12 * z * math.sin(t * 50), .5)
                for o, x, y, v in G: e_ = [t - q for q in c if t >= q]; e_ = e_[-1] if e_ else 9; o.hide_render = e_ > .6; o.location = V.rig.matrix_world @ Vector((.1 + x * e_, -.55 - y * e_, 1.0 + v * 1.6 * e_ - 4.9 * e_ * e_))
                q = ease(u); look(cam, mixv((.45, 22.35, 5.05), (.95, 22.9, 5.6), q), mixv((-1.15, 19.9, 4.55), (-1.05, 19.5, 4.55), q), 18)
        else:
            Y = lambda y: 35.55 + max(0, y + 28) * .088; d.F = [(o, sc, (Y(o.location.y) + rnd.uniform(0, .25) - 35.3) / 3.1) for o, sc, _ in d.F]; lab('PONT', lambda t: monde(d.e, (0, -19.5, 4.3)), 36.48, .0, -.14, 'v', 37.14); lab('CANONS', lambda t: monde(d.e, (0, -14.8, 5.3)), 37.18, .0, -.13, 'v', 37.8); lab('CHEMINÉE', lambda t: monde(d.e, (0, -3.7, 9.6)), 37.84, .0, -.10, 'v')
            def etat(t, u): me(t); d.etat(t, .4); d.feuilles(max(0, t / 3.1)); q = ease(u); look(cam, mixv((11.5, -39, 9.5), (17.5, -27, 14.5), q), mixv((0, -19, 3.4), (0, -4, 5.6), q), 25)
    elif n == 15:   # vu d'en haut
        cam, me, su = decor('lagon', (-4, -3, 6)); d = Dragueur(C, (0, 0, 0), 90, pav=False); d.feuilles(1); e, f = chasseur(); lab('JUNGLE', (0, 0, 8), 39.66, .0, -.13)
        def etat(t, u): me(t); d.etat(t, .2); f(t); q = ease(u); z = lerp(150, 84, q); a = math.radians(lerp(64, 86, q)); cam.location = (lerp(-9, 0, q), -3, z); cam.rotation_euler = (math.radians(1.5), 0, a); vole(e, (26 - 60 * t, -34 + 52 * t, z - 42), (-.75, .65, 0), -10)
    elif n == 16:   # une île, ça avance pas
        cam, me, su = decor('lagon', (2.5, -6, 5)); d = Dragueur(C, (0, 0, 0), -90); d.feuilles(1); s_, fs = sillage(d.e, 90, 3.4, 12); s2, f2 = sillage(d.e, 34, 1.2, 7.5, 'ETRAVE', .8, y=26.5); lab('?', lambda t: monde(d.e, (0, 2, 12)), 41.5, 0, -.10, 'v', 42.26); lab('ELLE AVANCE', lambda t: monde(d.e, (0, 2, 12)), 42.28, .0, -.11, 'r')
        def etat(t, u): me(t); fs(t, 6); f2(t, 6); x = -34 + 12.5 * t; d.place((x, -44, 0)); d.etat(t, 1.2); q = ease(u); look(cam, (x + lerp(50, 34, q), lerp(-88, -98, q), lerp(7, 17, q)), (x + lerp(8, -4, q), -44, 4), 25)
    elif n == 17:   # le pilote te voit bouger
        cam, me, su = decor('lagon', (-4, 2, 5)); d = Dragueur(C, (0, 0, 0), 90); d.feuilles(1); s_, fs = sillage(d.e, 120, 3.6, 14); K = empty('COCK'); a = Acteur(C, 'pilote', (0, 0, 0), 180); a.rig.parent = K; a.rig.location = (-.04, 0, -1.40); gr, no_ = P('intcock', (.05, .07, .055), (.10, .13, .10), 4, .6, .2, .1), P('noircock', (.006, .006, .007), (.014, .014, .015), 8, .5, 0, .1)
        light('AREA', (0, -1.6, 1.6), (0, .6, -.3), 30, (1, .97, .9), 1.2).parent = K; box((0, .78, -.42), (1.0, .10, .42), no_, (math.radians(12), 0, 0), .05, K); [(tore((x, .715, z), .062, .008, M('steel'), (math.radians(102), 0, 0), K, 28), cyl((x, .722, z), (x, .712, z - .002), .056, P('cadran', (.01, .01, .01), None, 5, .3, 0, 0), 24, None, K), cyl((x, .705, z), (x + .03 * math.cos(x * 30), .703, z + .04 * abs(math.sin(x * 30 + 1))), .003, lum('aiguille', (.9, 1, .8), 1.5), 6, None, K)) for x in (-.33, -.17, 0, .17, .33) for z in (-.34, -.49)]; ball((0, 1.9, -.84), 1, P('capot', (.010, .011, .014), (.025, .027, .032), 3, .4, .1, 0), K, 30, (.55, 1.4, .36)); [curve([(.58 * math.cos(b_), y, -.50 + .98 * math.sin(b_)) for b_ in [math.pi * i / 12 for i in range(13)]], .020, gr, 'arceau', K) for y in (.72, -.15)]; [curve([(x, -.9, z), (x, .72, z)], .016, gr, 'longeron', K) for x, z in ((-.58, -.50), (.58, -.50), (-.40, .22))]; [box((sx * .62, 0, -.85), (.06, 2.2, .72), gr, bev=.02, parent=K) for sx in (-1, 1)]; he = voile('disquehelice', (.25, .27, .28), .10, .1, .3); cyl((0, 3.35, -.84), (0, 3.36, -.84), 1.45, he, 40, None, K); bake_children(K) if 0 else None
        cam.parent = K; cam.data.clip_start = .05; lab('ÇA BOUGE', lambda t: tuple(d.e.location + Vector((0, 0, 9))), 43.62, .0, -.13, 'r')
        def etat(t, u):
            me(t); fs(t, 6); x = 34 - 11 * t; d.place((x, -42, 0)); d.etat(t); q = ease(u); y = -172 + 24 * t; K.location = (lerp(4, 10, q), y, 50 - 7 * t); g = d.e.location - K.location; K.rotation_euler = (math.radians(-13), math.radians(-7 + 9 * math.sin(t * 1.2)), -math.atan2(g.x, g.y) - .12); a.root(-.55); [a.cible('PIED_' + s, (k * .16, -.75, .50)) or a.cible('GENOU_' + s, (k * .25, -.8, 1.3)) for s, k in (('l', 1), ('r', -1))]; a.cible('MAIN_r', (-.06, -.44, .58)); a.cible('COUDE_r', (-.7, .2, .4)); a.doigts('r', 1.5); h_ = ease((t - .55) / .35); a.cible('MAIN_l', mixv((.24, -.42, .62), (.16, -.60, 1.22), h_)); a.cible('COUDE_l', (.8, .2, .5)); [a.rot(f'{f_}_0{k_}_l', x=40) for f_ in ('middle', 'ring', 'pinky') for k_ in (1, 2, 3)]; a.rot('head', y=4 * math.sin(t * 2), x=8)
            look(cam, mixv((.52, -1.30, .30), (.42, -1.15, .33), q), mixv((-.02, 1, -.10), (.0, 1, -.08), q), 25)
    elif n == 18:   # le jour, l'ancre à côté des vraies îles
        cam, me, su = decor('lagon', (-4, -5, 5)); d = Dragueur(C, (0, 0, 0), 90, pav=False); d.feuilles(1); ti = 46.42 - t0; a = ancre_(s=1.5); P0 = Vector((-26.0, -3.4, 3.6)); ch = chaine([P0 + Vector((0, 0, .4)), P0 - Vector((0, 0, 4))], .11, .34); B = Boum((P0.x, P0.y, 0), ti, 6.5, feu=0, seed=4); light('AREA', (-34, -18, 8), (-26, -3, 2), 900, (1, .96, .88), 4); lab('ANCRE', lambda t: tuple(a.location + Vector((0, 0, 2.6))), 45.75, .14, -.10, 'v', 46.4); lab('VRAIE', (*I1, 14), 46.98, .02, -.10, 'b'); lab('VRAIE', (*I3, 13), 47.12, .0, -.10, 'b'); lab('FAUSSE', (0, 0, 12), 47.5, .0, -.14, 'v')
        def etat(t, u):
            me(t); d.etat(t, .15); f = max(0, t - ti + .52); z = P0.z - 2.9 - 13 * f * f * .9 if f > 0 else P0.z - 2.9 + .03 * math.sin(t * 9); a.location = (P0.x, P0.y, max(z, -12)); a.rotation_euler = (0, 0, .5 + .3 * math.sin(t * 2)); k = B.etat(t); [setattr(c_, 'hide_render', c_.location.z < a.location.z + 3.0) for c_ in ch]; q = ease((t - 1.5) / 1.35); look(cam, mixv(mixv((-37, -14.5, 3.0), (-36.0, -13.5, 2.6), t / 1.5), (-98, -120, 68), q), mixv((-26, -3, 2.4), (-7, -3, -2), q), lerp(30, 22, q))
    elif n == 19:   # un avion au-dessus de ta tête ; toi, t'es un arbre
        cam, me, su = decor('lagon', (-3, 5, 5)); d = Dragueur(C, (0, 0, 0), 0, pav=False); d.feuilles(1)
        for o, sc, dl in d.F:      # petite clairière pour l'homme
            x, y = o.location.x, o.location.y
            if math.hypot(x, y - 13.6) < 1.5 or (o.data.name.startswith('FEUILLU') and math.hypot(x, y - 13.3) < 3.6) or (13.3 < y < 17.5 and abs(x) < 2.0): o.hide_render = True; o.scale = (.01,) * 3
        a, = equipe((('matelot4', .05, 13.5, 180),), d.e); [copie('BUISSON', (x, y, pont(y) + z), s, x * 3, parent=d.e) for x, y, z, s in ((-.80, 13.5, -.1, .8), (.90, 13.45, -.05, .85), (.1, 12.5, .2, 1.1), (-.9, 12.6, .9, 1.0), (.95, 12.6, .9, 1.0), (-.38, 14.15, -.25, .55), (.45, 14.15, -.25, .55))]; bs = [copie('BRANCHE', (0, 0, 0), .8, parent=a.rig) for _ in range(2)]; bt = [(copie('BRANCHE', (0, 0, 0), 1), i * 6.283 / 9, .24 + .06 * (i % 3)) for i in range(9)]; e, f = chasseur(); tp = 49.45 - t0; lab('UN ARBRE', lambda t: monde(a.rig, (0, 0, 2.15)), 50.5, .0, -.11); light('AREA', (1.6, 17.0, 6.0), (0, 13.5, 4.0), 260, (1, .96, .88), 1.2); [o.rotation_mode for o, *_ in bt]
        def etat(t, u):
            me(t); d.etat(t, .15); f(t); vole(e, (1.0 - .5 * (t - tp), 15 - 62 * (tp - t), 15.0), (0, 1, .02), -8); g = ease((t - .25) / .4); r = ease((t - tp - .45) / .3); a.vit(t, .35); z = math.exp(-abs(t - tp) * 3.0)
            for sd, k, o in (('l', 1, bs[0]), ('r', -1, bs[1])): h_ = Vector((k * .36, -.24, 1.36)); a.cible('MAIN_' + sd, h_); a.cible('COUDE_' + sd, (k * .7, .2, .9)); a.doigts(sd, 1.5); o.location = h_ + Vector((0, -.05, -.30)); o.rotation_euler = (.15 + .12 * z * math.sin(t * 31), k * .16 + .12 * z * math.sin(t * 27 + k), k)
            a.rot('neck_01', x=-9 * g * (1 - r)); a.rot('head', x=-15 * g * (1 - r), y=7 * r * math.sin((t - 1.3) * 3)); a.visage(**{'eyebrows-left-up': .9, 'eyebrows-right-up': .9}); a.cligne(t, (tp + .62, tp + .86)); bpy.context.view_layer.update(); hb = a.pb['head']; HM = a.rig.matrix_world @ hb.matrix @ hb.bone.matrix_local.inverted()
            for o, an, s in bt: o.matrix_world = HM @ Matrix.Translation((.088 * math.cos(an), .005 + .098 * math.sin(an), 1.775)) @ Euler((-.62 * math.sin(an) + .1 * z * math.sin(t * 33 + an), .62 * math.cos(an), 0)).to_matrix().to_4x4() @ Matrix.Rotation(an, 4, 'Z') @ Matrix.Scale(s, 4)
            q = ease((t - .6) / 1.5); look(cam, mixv((.75, 16.2, 3.7), (.12, 15.5, 4.75), q), mixv((.05, 13.2, 5.5), (.04, 13.5, 4.62), q), lerp(18, 29, q), 0, 2.5 * z * math.sin(t * 40))
    elif n == 20:   # la nuit, l'île démarre son moteur
        ouvre(C, 'lagon'); sky('nuit', (-3, 4, 4)); cam = camera(); cam.data.clip_end = 4000; me = mer((.006, .030, .055)); lune(cam, (-.28, 1, .36)); d = Dragueur(C, (0, 0, 0), 0, pav=True); d.feuilles(1); s_, fs = sillage(d.e, 60, 2.6, 8, force=1.0, y=-26.5); s_.scale = (.01, .01, 1); tm = 52.0 - t0; light('AREA', (16, -52, 15), (0, -24, 3), 9000, (.60, .78, 1), 9); fu = [Boum((0, 0, 0), 9, 4)] if 0 else []; fm = m_fumee('fumeecheminee', (.10, .11, .13), 1, 1.2, 1.6, .2); Q = []
        for i in range(26): bpy.ops.mesh.primitive_plane_add(size=2); o = bpy.context.object; o.data.materials.append(fm); o.visible_shadow = False; Q.append((o, i * .07, rnd.uniform(-.5, .5), rnd.uniform(.8, 1.3)))
        lab('MOTEUR', lambda t: monde(d.e, (0, -27.5, 1.2)), 52.46, .10, -.17)
        def etat(t, u):
            me(t); g = max(0, t - tm); v = 2.2 * g * g; d.p = Vector((0, v, 0)); d.etat(t, .6 + .3 * (g > 0)); fs(t * 1.0, 9); k = ease(g / .55); s_.scale = (.35 + .65 * k, max(.01, k * (.35 + .5 * g)), 1); s_.location.y = -26.5 * (1 - s_.scale.y); q = ease(u)
            for o, a_, x, r_ in Q: b_ = g - a_; o.hide_render = b_ <= 0; b_ = max(0, b_); o.location = Vector((x * b_ * 2, v - 3.9 - 3.2 * b_, 9.2 + 4.2 * b_)); s = r_ * (.6 + 1.7 * b_); o.scale = (s, s, s); o.color = (1, 1, 1, .6 * max(0, 1 - b_ / 1.6)); o.rotation_euler = cam.matrix_basis.to_euler()
            look(cam, mixv((13, -58, 7.5), (6.5, -49, 4.2), q), mixv((0, -10, 6), (0, -18, 4.3), q), 25, 0, 1.2 * k * math.sin(t * 38) * .3)
    elif n == 21:   # le choix du capitaine
        cam, me, su = decor(None, (-3, 5, 5)); d = Dragueur(C, (0, 0, 0), 0, camo=False); c, m1, m2, m3, m4 = X = equipe((('capitaine', .78, 14.75, 12), ('matelot', -.25, 13.1, 176), ('matelot4', .55, 13.0, 184), ('matelot2', -1.05, 13.2, 176), ('matelot3', 1.35, 13.1, 188)), d.e); tb = 54.95 - t0; lab('ILS PARTENT', lambda t: monde(m3.rig, (0, 0, 1.95)), 55.3, .05, -.12, 'r')
        def etat(t, u):
            me(t); d.etat(t, .5)
            for i, x in enumerate(X): x.vit(t, 1.1, i * .3); x.cligne(t, (.5 + .17 * i, 1.9 + .1 * i))
            g = ease((t - .15) / .5) * (1 - ease((t - 1.5) / .4)); c.bras_bas(); [c.cible('MAIN_' + s, mixv((k * .27, -.06, .86), (k * .48, -.34, 1.18), g)) for s, k in (('l', 1), ('r', -1))]; c.doigts('l', .2); c.doigts('r', .2); c.rot('head', y=14 * math.sin(t * 2.2))
            for x, x0, y0, dl in ((m2 if 0 else m3, -1.05, 13.2, .0), (m1 if 0 else m1, -.25, 13.1, .28)):
                e_ = t - tb - dl
                if e_ > 0: r = ease(e_ / .35); w = max(0, e_ - .12); dd = x.va(w, 'normale', 1.15); rz = lerp(176, 268, r); x.place((x0 - dd * 1.0, y0 + .35 * r, pont(13.4) - .02), rz)
                else: x.bras_bas()
            for x in (m2, m4): x.rot('head', y=-38 * ease((t - tb - .35) / .4) if 1 else 0)
            q = ease(u); look(cam, mixv((1.55, 16.3, 4.75), (1.25, 16.3, 5.15), q), mixv((.15, 13.2, 4.35), (-.35, 13.2, 4.2), q), 19)
    elif n == 22:   # plus d'une semaine
        cam, me, su = decor('lagon', nuages=.6); d = Dragueur(C, (0, 0, 0), -90); d.feuilles(1); s_, fs = sillage(d.e, 70, 3.2, 10); hp = lambda t: monde(d.e, (0, 0, 13)); [lab(f'JOUR {j}', hp, a_, 0, -.13, 'v', b_) for j, a_, b_ in ((1, 56.3, 56.8), (3, 56.82, 57.35), (6, 57.37, 57.95), (9, 57.97, 99))]
        def etat(t, u):
            me(t); c_ = t / .575; j = math.floor(c_ + .0); f = c_ - j; h = 12 + 24 * (j + ease((f - .12) / .88)) ; heure(su, h, mini=.34); m = j + ease((f - .22) / .66); x = -78 + 42 * m; d.place((x, -46 + 6 * math.sin(m * 2), 0)); d.etat(t); fs(t, 30); nu = math.sin((h - 6) / 24 * 2 * math.pi) < .25; s_.hide_render = not nu; q = ease(u); look(cam, (x - 16, -132, 33), (x + 2, -40, 1), 28)
    elif n == 23:   # l'Australie
        cam, me, su = decor('java', (-4, -4, 5), nuages=.35); ru = P('terrerouge', (.24, .070, .022), (.52, .20, .075), .5, .95, 0, .7); O = bpy.data.objects; O['SOLJAVA'].data.materials[0] = ru; [setattr(o, 'hide_render', True) for o in bpy.context.scene.objects if o.name.startswith('VOLCAN')]; [setattr(o, 'hide_render', True) for o in bpy.context.scene.objects if o.type == 'MESH' and o.data.name.split('.')[0] in ('FEUILLU', 'PALMIER', 'BUISSON') and rnd.random() < (.93 if o.data.name[0] != 'B' else .5)]; d = Dragueur(C, (0, -60, 0), 0, pav=True); d.feuilles(1); s_, fs = sillage(d.e, 90, 3.2, 11); hd = [o for o, *_ in d.F if o.location.y > 15 and abs(o.location.x) < 2.0]; X = []
        lab('AUSTRALIE', (6, 40, 9), 60.4, .0, -.14, 'b'); falaise = [disp(ball((x, 60 + 14 * math.sin(x), 0), 16, ru, None, 30, (1.5, 1, .95)), 6, 9, 2) for x in range(-130, 131, 26)]
        def etat(t, u): me(t); d.place((-2, -108 + 8 * t, 0)); d.etat(t); fs(t, 8); q = ease(u); look(cam, mixv((-26, -176, 13), (-15, -162, 31), q), mixv((0, -80, 7), (1, -48, 7), q), 25)
    elif n == 24:   # le dernier à s'échapper de Java
        cam, me, su = decor('java', (-4, -5, 4), nuages=.6); d = Dragueur(C, (0, -60, 0), 180); d.feuilles(1); s_, fs = sillage(d.e, 90, 3.2, 12); s2, f2 = sillage(d.e, 30, 1.2, 7, 'ETRAVE', .8, y=26.5); B = [Boum((x, y, 1.5), a_ - t0, 24, (.45, .36, .25), 1.2, 3 + i) for i, (x, y, a_) in enumerate(((-26, 16, 60.7), (20, 22, 61.5), (-4, 18, 62.4)))]; lab('LE DERNIER', lambda t: monde(d.e, (0, 10, 11)), 61.36, .0, -.12, 'v', 62.3); lab('JAVA', (60, 620, 165), 63.1, -.05, -.10, 'r')
        def etat(t, u): me(t); d.place((6, -70 - 8 * t, 0)); d.etat(t, 1.1); fs(t, 8); f2(t, 8); [b.etat(t) for b in B]; q = ease(u); look(cam, mixv((-22, -124, 8), (-16, -152, 24), q), mixv((9, -66, 8), (5, -62, 11), q), 25)
    elif n == 25:   # le musée
        cam, me, su = decor('musee', (-4, -5, 5), nuages=.5, haut=(.10, .24, .46), force=3.0); d = Dragueur(C, (0, 0, 0), 90); d.etat(0); K = Foule(C, 'macrae', 10, genres=('normale', 'posee')); [K.ajoute((x, y, 1.35), rz, .8, i * .3) for i, (x, y, rz) in enumerate(((-12, 9.5, 90), (4, 10.5, -90), (15, 9.2, 90), (-20, 11, 90), (24, 11.8, -90)))]; tr = 66.22 - t0; lab('MUSÉE', (14, 10.9, 4.3), 64.8, .0, -.15, 'b', 65.9); R_ = []
        for o, sc, dl in d.F: R_.append((o, sc, rnd.uniform(0, .45), rnd.uniform(5, 11), rnd.uniform(-3, 3), o.location.copy()))
        lab('PAYS-BAS', (-6, 29, 15), 65.36, -.02, -.10, 'v', 66.2)
        def etat(t, u):
            me(t); K.etat(t)
            for o, sc, dl, v, w, p in R_: a_ = max(0, t - tr - dl); o.location = p + Vector((w * a_, 0, v * .9 * a_ - 6 * a_ * a_)); s = max(0, 1 - a_ / .55); o.scale = sc * max(.01, s); o.hide_render = s <= .01
            d.etat(t, .2); q = ease(u); look(cam, mixv((-44, -38, 8), (-26, -47, 13), q), mixv((-4, 4, 6.5), (0, 4, 6.5), q), 25)
    def tout(t, u):
        etat(t, u); [b.face() for b in Boum.tous]
    for b in Boum.tous:
        if not any(L[0] == 'feu' for L in b.L): b.l.hide_render = True      # gerbe d'eau seule : pas de lueur
    fondu()
    rendu(tout, i0, i1, t0, OUT, W, H, SPP, LAB, [round((t0 + D * f) * FPS) for f in (float(x) for x in sys.argv[7].split(','))] if AP else None)
