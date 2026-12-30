"""Vidéo 01 : le fusil qui tire tout seul (Gallipoli 1915). python v01_fusil.py <cache> <sortie> <n° plan> [W H spp] [aperçu]"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from scene import *
FPS = 24
CUTS = [0, 1.78, 3.5, 7.26, 10.0, 12.15, 13.25, 15.62, 19.36, 23.24, 25.78, 27.12, 28.5, 30.9, 34.72, 37.42, 39.56, 42.82, 44.48, 45.56, 48.74, 51.42, 55.74, 58.66, 61.5]
if __name__ == '__main__':
    C, OUT, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); W, H, SPP = (int(x) for x in (sys.argv[4:7] if len(sys.argv) > 6 else (576, 1024, 8))); AP = len(sys.argv) > 7
    t0, t1 = CUTS[n - 1], CUTS[n]; i0, i1 = round(t0 * FPS), round(t1 * FPS); LAB = []; D = t1 - t0
    def lab(txt, p, on, dx=.0, dy=-.12, coul='v', off=99): LAB.append(dict(txt=txt, p=p, on=on - t0, off=off - t0, dx=dx, dy=dy, coul=coul))
    def ficelle(nm='', x=.02):
        cx, cy = x + .17, -.30; r = M('rope'); a = curve([(0, 0, 0)] * 3, .0035, r, 'FILa'); b = curve([(0, 0, 0)] * 3, .0035, r, 'FILb'); c = curve([(0, 0, 0)] * 4, .0045, r, 'FILc'); bas = N('BAS' + nm); det = N('FUSIL' + nm + '_DET')
        def f(zb=-.55, pull=0, sw=0):
            bas.location = (cx + sw, cy, zb); det.rotation_euler = (math.radians(24) * pull, 0, 0); bpy.context.view_layer.update(); top = zb + .315
            for o, sx in ((a, -1), (b, 1)): setcurve(o, [(cx + sw + sx * .085, cy, zb + .18), (cx + sw + sx * .05, cy, zb + .26), (cx + sw * .8, cy, top)])
            tr = det.matrix_world @ Vector((0, -.010, -.044)); k = 1 - pull; setcurve(c, [(cx + sw * .8, cy, top), (cx - .10 - .02 * k + .04 * pull, cy - .02 * k, -.10), (x + .03 * k, -.20, .10), tr])
        return f
    gouttes = []
    def goutte_init(x=.02):
        for i in range(3): gouttes.append(ball((x + .17, -.30, -.1), .0105, water_mat(), seg=16, scale=(1, 1, 1.45)))
        return x + .17
    def goutte(t, x, fond, per=.62):
        for i, o in enumerate(gouttes):
            a = (t / per + i / 3 * 1.0) % 1; T = a * per; z = -.075 - 4.2 * T * T * .55 * 1.0; o.location = (x, -.30, z); o.hide_render = z < fond
    # ------------------------------------------------------------------ plans
    if n in (1, 2, 3, 4, 5, 15, 16, 17, 18, 19, 23, 24):
        pass
    if n == 1:      # le fusil tire seul, personne derrière
        ouvre(C, 'tranchee'); lab('?', (.02, -.12, .19), .42, .20, .17, 'v', 1.7); sky('jour'); cam = camera(); F = ficelle(); T = Tir(N('FUSIL'), [.30, 1.28]); fond(False); light('AREA', (1.6, -1.8, .7), (.1, -.2, -.1), 22, (.55, .8, 1), 1.2)
        def etat(t, u):
            k = T.etat(t); F(-.60, max(0, 1 - abs(min((t - a for a in (.30, 1.28)), key=abs)) / .22)); q = ease(u); look(cam, mixv((1.62, -.92, .66), (1.30, -.80, .50), q), (.03, .30 + .02 * k, .11 + .012 * k), 26, 0, 1.6 * k)
    elif n == 2:    # la tranchée vide
        ouvre(C, 'tranchee'); lab('KEINER', (1.55, -1.25, -.98), 2.7, -.12, -.17, 'v'); sky('jour'); cam = camera(); [N('BAS' + s) for s in 'BCD']; [ficelle(s, x)(-.60) for s, x in (('B', 3.14), ('D', 6.26), ('', .02), ('C', -3.10))]; light('AREA', (1.5, -.9, 1.5), (3, -.6, -1.2), 60, (1, .86, .7), 1.6)
        box((1.55, -1.25, -1.24), (.55, .42, .38), M('plank')); a = Acteur(C, 'aus'); c = a.n['bord'];
        for o in a.o:
            if o.type == 'MESH' and o.name.split('.')[0] not in ('bord', 'ruban') and 'fedora' not in o.name.lower(): o.hide_render = True
        z = -1.05 - 1.80; a.place((1.55, -1.25, z), 40); can('MUG', .045, .10, M('tin'), .5).location = (2.05, -1.2, -1.42); cyl((2.4, -1.1, -1.40), (2.4, -1.1, -1.18), .07, M('leather'))
        def etat(t, u): q = ease(u * .9 + .05); look(cam, mixv((-1.35, -.95, .28), (.15, -.98, -.02), q), mixv((3.4, -.55, -.62), (4.4, -.6, -.50), q), 24)
    elif n in (3, 4, 5, 24):
        ouvre(C, 'tranchee'); sky('jour'); cam = camera(); F = ficelle(); fond(False); light('AREA', (1.6, -1.8, .7), (.1, -.2, -.1), 24, (.55, .8, 1), 1.2); light('AREA', (-.9, -1.6, .3), (.1, -.2, -.3), 9, (1, .85, .65), .8); gx = goutte_init()
        haut, bas = (.19, -.30, .06), (.19, -.30, -.46)
        if n == 3:
            lab('ABZUG', (.02, -.12, .18), 4.5, .05, .15, off=5.25); lab('2 DOSEN', (.19, -.36, -.02), 5.5, .24, -.13, off=6.6); lab('SCHNUR', (.075, -.32, -.12), 6.62, -.27, .06)
            def etat(t, u): F(-.55 + .004 * math.sin(t * 2)); goutte(t, gx, -.5); q = ease((t - 1.15) / 1.5); p = mixv(mixv((-.60, -.72, .10), (-.50, -.62, .12), t / 1.6), (.42, -1.55, .02), q); look(cam, p, mixv((.02, -.06, .19), (.10, -.20, -.32), q), 36, 3.5)
        elif n == 4:
            N('HAUT_EAU').scale.z = .90; N('BAS_EAU').scale.z = .02; lab('VOLL', haut, 7.85, -.24, -.16, off=8.72); lab('LEER', bas, 9.25, .25, -.12)
            def etat(t, u): F(-.55 + .004 * math.sin(t * 2)); goutte(t, gx, -.5, 1.4); q = ease((t - 1.25) / .75); look(cam, mixv(mixv((.62, -.92, .66), (.52, -.80, .58), t / 1.4), mixv((.62, -.92, .10), (.50, -.76, .02), (t - 1.6) / 1.2), q), mixv((.18, -.29, .08), (.17, -.28, -.47), q), 34, 3.2)
        elif n == 5:
            lab('1', haut, 10.8, -.27, -.05); lab('2', bas, 11.15, -.27, .05); lab('?', (.03, -.10, .19), 11.45, -.20, -.13)
            def etat(t, u): F(-.55 + .006 * math.sin(t * 2.4)); goutte(t, gx, -.5); q = ease(u); look(cam, mixv((.95, -1.65, .05), (.62, -1.40, -.02), q), (.10, -.18, -.30), 34, 4)
        else:
            N('BAS_EAU').scale.z = .02; T = Tir(N('FUSIL'), [61.05 - t0]); lab('LEER', bas, 60.55, .25, -.10)
            def etat(t, u): d = t - (61.05 - t0); F(-.55 - .05 * ease((t - 2.1) / .28), ease((t - 2.1) / .28)); k = T.etat(t); goutte(t, gx, -.5); q = ease(t / 2.2); look(cam, mixv((.55, -.95, -.18), (.95, -1.55, .10), q), mixv((.18, -.28, -.42), (.09, -.15, -.32), q), 34, 3.5, 1.5 * k)
    elif n in (7, 8):
        s = ouvre(C, 'cote'); sky('jour', (-4, -2, 2.6)); cam = camera(); G = max((o for o in s.objects if o.type == 'MESH' and o.name != 'MER' and len(o.data.polygons) > 40000), key=lambda o: len(o.data.polygons)); so = sol([G])
        if n == 7:
            lab('GALLIPOLI', (0, 5.0, 1.2), 14.1, 0, -.22, 'b')
            def etat(t, u): nodes(bpy.data.materials['mer'])[0]['VAGUE'].inputs['Location'].default_value = (0, t * .25, t * .1); q = ease(u * .85 + .08); look(cam, mixv((-13, -30, 9.5), (-6, -17, 7.6), q), mixv((2, 8, 1.2), (1, 7, 1.0), q), 30)
        else:
            K = Foule(C, 'aus', 14, genres=('normale', 'lente', 'simple')); rnd = random.Random(5)
            for i in range(46): K.ajoute((rnd.uniform(-7, 7), rnd.uniform(.9, 6.0), 0), rnd.uniform(0, 360), rnd.uniform(.85, 1.1), rnd.random(), .42)
            lab('MEER', (0, -8.0, 0), 18.2, 0, 0, 'v'); lab('FEIND', (1.2, 10.2, 3.4), 18.9, -.16, -.11, 'r')
            def etat(t, u): nodes(bpy.data.materials['mer'])[0]['VAGUE'].inputs['Location'].default_value = (0, t * .25, t * .1); K.etat(t, so); [setattr(o[0], 'hide_render', o[0].location.z < .04) for o in K.o]; q = ease(u); look(cam, mixv((5.5, -7.5, 6.5), (2.5, -14.5, 15.5), q), mixv((0, 3.5, .5), (0, 2.6, .5), q), 30)
    elif n in (9, 10, 14, 21):
        s = ouvre(C, 'front'); nuit = n in (14, 21); sky('nuit' if nuit else 'jour', (-3, 1, 4) if n != 9 else (-5, -1.5, 4)); cam = camera()
        def viseur(a, x, y, rz, zf=.36):   # personnage qui vise, fusil posé sur les sacs
            a.place((x, y, -1.42), rz); f = rifle('FUSILP'); bake_children(f); R = Matrix.Rotation(math.radians(rz), 3, 'Z'); f.rotation_euler = (math.radians(-1), 0, math.radians(rz + 180)); f.location = Vector((x, y, zf)) + R @ Vector((-.13, -.42, 0)); a.cible('MAIN_r', (-.145, -.25, 1.42 + zf - .13)); a.cible('MAIN_l', (-.075, -.60, 1.42 + zf - .10)); a.cible('COUDE_r', (-.75, .1, 1.1)); a.cible('COUDE_l', (.45, -.2, .8)); a.doigts('l', 1.1); a.doigts('r', 1.0); a.rot('spine_01', x=5); a.rot('neck_01', x=8); a.rot('head', x=6, z=0); return f
        if n == 9:
            a = Acteur(C, 'aus'); b = Acteur(C, 'turc'); viseur(a, .15, -.12, 180); viseur(b, -.35, 7.32, 0); p = Acteur(C, 'pote', (1.25, -.9, -1.42), 150); p.bras_bas(); p2 = Acteur(C, 'turc'); viseur(p2, 1.5, 7.32, 0)
            A, B = (.55, .95, .30), (.55, 6.25, .30); lab('15 METER', (.55, 3.3, .10), 21.9, 0, 0, 'v'); lab('@A', A, 21.9, 0, 0); lab('@B', B, 21.9, 0, 0); lab('TÜRKEN', (-.35, 7.3, .55), 21.45, -.06, -.12, 'r')
            def etat(t, u): p.vit(t, 1.6, .3); a.cligne(t); b.cligne(t, (.7, 3)); q = ease((t - .95) / 1.4); look(cam, mixv(mixv((2.3, -2.5, .75), (2.0, -2.6, .85), t), (1.3, -3.6, 2.9), q), mixv((.35, .2, -.1), (.30, 3.1, -.30), q), 29)
        elif n == 10:
            b = Acteur(C, 'turc'); f = viseur(b, 1.2, 7.32, 0); T = Tir(f, [25.40 - t0]); p = Acteur(C, 'aus'); so = lambda x, y: -.04
            def etat(t, u):
                d = p.va(t, 'voutee', 1.12, .15); p.place((.55, 3.4 - d, 0), 0); T.etat(t); q = ease(u); b.cligne(t, (.5,)); look(cam, mixv((1.95, 8.9, .74), (1.70, 8.45, .66), q), mixv((.75, 4, .45), (.75, 4, .42), q), 32, 0)
        elif n == 14:
            b = Acteur(C, 'turc'); b.place((1.2, 7.30, -1.12), 0); lune(cam, (-.35, 1, .36)); light('AREA', (3.0, 5.6, 1.4), (1.2, 7.2, .2), 55, (.62, .78, 1), 1.2); light('POINT', (2.1, 8.5, -.5), (0, 0, 0), 26, (1, .55, .22), .15); lab('?', (1.2, 7.2, .72), 33.9, .20, -.10, 'v')
            b.bras_bas(); b.cible('MAIN_l', (.205, -.075, 1.625)); b.cible('COUDE_l', (.75, .15, 1.0)); b.rot('hand_l', x=-20); b.doigts('l', .5); b.cible('MAIN_r', (-.24, -.40, 1.50)); b.cible('COUDE_r', (-.7, .2, 1.0))
            def etat(t, u): b.vit(t, 1.3); b.cligne(t, (.9, 2.5)); q = ease((t - .3) / .9) - ease((t - 1.9) / .7); b.rot('neck_01', y=9 * q); b.rot('head', x=2, y=-22 * ease(t / .7) + 34 * ease((t - 1.7) / .8), z=8 * q); b.visage(**{'eyebrows-left-up': .8 * ease((t - 2.6) / .4), 'eyebrows-right-up': .8 * ease((t - 2.6) / .4)}); look(cam, mixv((.35, 4.9, .80), (.80, 5.75, .70), ease(u)), (1.17, 7.3, .50), 42, 4)
        else:
            b = Acteur(C, 'turc'); b.place((-.62, 7.42, -1.30), 0); c = Acteur(C, 'turc'); viseur(c, .72, 7.32, 0); tl = []
            for i, (x, ts) in enumerate(((-2.6, (.42, 1.9)), (.3, (.95, 2.35)), (3.0, (.62, 1.45)))): f = rifle('FL'); bake_children(f); f.location = (x, 0, .30); tl.append(Tir(f, list(ts), 6)); tl[-1].e.children[0].scale = (3, 3, 3); [setattr(o, 'scale', (3, 3, 3)) for o in tl[-1].e.children if o.type == 'MESH']
            light('POINT', (-.2, 8.6, -.4), (0, 0, 0), 30, (1, .55, .22), .15); light('AREA', (2, 10, 2), (0, 7, .2), 40, (.55, .72, 1), 1.5); b.bras_bas(); lab('?', (0, 0, 0), 99); LAB.clear()
            def etat(t, u):
                d = max([0] + [math.exp(-(t - a) * 2.2) for a in (.42, .95) if t >= a]); [x.etat(t) for x in tl]; b.root(-.20 * d); b.rot('spine_01', x=8 + 20 * d); b.rot('head', x=-6 + 18 * d); b.cible('MAIN_l', (.24, -.42, 1.46 - .1 * d)); b.cible('MAIN_r', (-.24, -.42, 1.46 - .1 * d)); q = ease(u); look(cam, mixv((-.15, 10.6, .95), (.05, 10.0, .82), q), mixv((0, 5, .12), (0, 4, .16), q), 34)
    elif n in (11, 13, 20, 22):
        s = ouvre(C, 'plage'); sky('aube' if n == 22 else 'nuit', (-2, 3, 4) if n != 22 else (-5, -1.5, 2.4)); cam = camera(); g = max((o for o in s.objects if o.type == 'MESH' and o.name != 'MER' and abs(o.dimensions.x - 60) < 4), key=lambda o: len(o.data.polygons)); so0 = sol([g])
        def so(x, y): return .665 if abs(x) < .85 and y < 3.35 else so0(x, y)
        mer = nodes(bpy.data.materials['mer'])[0]['VAGUE'].inputs['Location']
        def vag(t):
            mer.default_value = (t * .1, t * .22, t * .15)
            for i in range(4): o = N(f'BARQUE{i}'); o.location.z = .05 + .05 * math.sin(t * 1.7 + i * 2); o.rotation_euler.y = .05 * math.sin(t * 1.3 + i)
        if n == 11:
            K = Foule(C, 'aus', 24, genres=('normale', 'simple'), pench=5, arme=1); K2 = Foule(C, 'pote', 24, genres=('lente', 'normale'), pench=5); lune(cam, (-.12, 1, .34)); light('AREA', (5, 6, 5), (0, 3, .8), 260, (.6, .78, 1), 3)
            for i in range(12): (K if i % 2 else K2).ajoute((-.35 if i % 2 else .3, 1.0 + i * 1.25, 0), 0, 1, i * .37)
            def etat(t, u): vag(t); K.etat(t, so); K2.etat(t, so); look(cam, mixv((3.4, -.9, 1.35), (2.7, -1.9, 1.25), ease(u)), mixv((-.2, 6, 1.5), (0, 4.6, 1.5), ease(u)), 30)
        elif n == 13:
            K = Foule(C, 'aus', 24, sacs=True, genres=('lente', 'simple'), pench=4); K2 = Foule(C, 'pote', 24, sacs=True, genres=('simple', 'lente'), pench=4, arme=1); lm = bpy.data.materials.new('lampe'); lm.use_nodes = True; bsdf(lm).inputs['Emission Color'].default_value = (1, .55, .2, 1); bsdf(lm).inputs['Emission Strength'].default_value = 9; lune(cam, (.22, 1, .34)); light('AREA', (3, -8, 3), (0, -3, .8), 90, (.6, .78, 1), 2); light('POINT', (.72, -6.2, 1.25), (0, 0, 0), 22, (1, .6, .28), .06); cyl((.72, -6.2, 1.02), (.72, -6.2, 1.17), .042, lm, 16); cyl((.72, -6.2, 1.17), (.72, -6.2, 1.22), .055, M('steel'), 16, .02); cyl((.72, -6.2, .97), (.72, -6.2, 1.02), .055, M('steel'), 16)
            for i in range(9): (K if i % 2 else K2).ajoute((-.28 if i % 2 else .28, -1.9 + i * 1.05, 0), 0, 1, i * .41)
            lab('DECKEN', (-.15, -6.0, .68), 29.5, -.24, -.12, 'v')
            def etat(t, u): vag(t); K.etat(t, so); K2.etat(t, so); look(cam, mixv((.55, -8.6, 1.02), (.45, -8.0, 1.10), ease(u)), mixv((0, -5.2, .86), (0, -4.2, 1.10), ease(u)), 28, 0)
        elif n == 20:
            p = Acteur(C, 'pote'); p.sacs(); lune(cam, (-.45, 1, .5)); f = rifle('DOS'); bake_children(f); f.scale = (.92,) * 3; f.parent = p.rig; light('AREA', (-3.5, 1.0, 3.5), (0, 4, 1), 200, (.62, .8, 1), 2); light('AREA', (2.5, 2, 1.5), (0, 5, 1.2), 26, (1, .72, .45), 1)
            def etat(t, u):
                vag(t); y = 8.0 - p.va(t, 'simple', pench=4, porte='bretelle'); p.epaule(f); x = 1.9; p.place((x, y, so0(x, y)), 0); hd = ease((t - .7) / .5) - ease((t - 1.9) / .5); p.rot('head', y=48 * hd, x=0); p.rot('neck_01', y=16 * hd); p.cligne(t, (1.3, 2.7)); look(cam, (x + lerp(1.9, 1.3, u), y - lerp(2.8, 2.35, u), so0(x, y) + 1.45), (x - .02, y, so0(x, y) + 1.28), 32, 0)
        else:
            K = Foule(C, 'aus', 16, sacs=True, genres=('normale', 'vive', 'ferme'), pench=4); rnd = random.Random(8); light('AREA', (-9, -10, 9), (0, 3, 0), 500, (1, .75, .55), 6)
            for i in range(20): K.ajoute((-.35 if i % 2 else .35, -8.5 + i * .85, 0), 0, 1, i * .37, genre='normale')
            for i in range(54): K.ajoute((rnd.choice((-1, 1)) * rnd.uniform(1.2, 7.5), rnd.uniform(1.6, 11), 0), rnd.uniform(-14, 14), rnd.uniform(.9, 1.1), rnd.random())
            def etat(t, u):
                vag(t); K.etat(t, so)
                for o, *_ in K.o: o.hide_render = o.location.y < (-9.6 if abs(o.location.x) < .85 else -1.2)
                for i in range(4): o = N(f'BARQUE{i}'); o.location.y = (-3.5, -5.4, -9, -10.5)[i] - 1.1 * t * (.6 + .15 * i)
                q = ease(u); look(cam, mixv((5.5, -11.5, 4.6), (-1.5, -16.5, 8.6), q), mixv((0, 2, .8), (0, 1.0, .3), q), 29)
    elif n == 12:   # les sacs autour des bottes
        ouvre(C, 'tranchee'); sky('nuit'); cam = camera(); p = Acteur(C, 'aus'); light('AREA', (.9, -2.4, -.5), (0, -.8, -1.3), 9, (.5, .72, 1), .8); light('POINT', (-1.5, -.1, -.7), (0, 0, 0), 9, (1, .58, .26), .08); fond(False)
        p.sacs()
        lab('SÄCKE', lambda t: tuple(p.n['PIED_r'].matrix_world @ Vector((0, -.05, .03))), 27.45, .16, -.24, 'v')
        def etat(t, u): x = -.75 + p.va(t, 'lente', 1, .12, bras=.6); p.place((x, -.85, -1.42), 90); look(cam, (x + lerp(.95, .72, u), -1.95, -1.10), (x + .05, -.85, -1.24), 38, 0)
    elif n in (15, 16):
        ouvre(C, 'tranchee'); sky('jour'); cam = camera(); a = Acteur(C, 'aus'); a.place((-.55, -.80, -1.42), 12); light('AREA', (.9, -2.6, .9), (-.5, -.8, .1), 34, (1, .93, .82), 1); fond(False); bt = can('BOITE', .064, .16, M('tin'), .001, None); bt.parent = a.rig
        clou = empty('CLOU', parent=a.rig); cyl((0, 0, 0), (0, 0, .11), .0012, M('steel'), 10, .004, clou); cyl((0, 0, .11), (0, 0, .20), .011, M('wood'), 14, .013, clou); a.bras_bas()
        if n == 15:
            bt.location = (0, -.36, 1.12); a.cible('MAIN_l', (.128, -.285, 1.205)); a.cible('MAIN_r', (-.128, -.285, 1.205)); a.cible('COUDE_l', (.45, .3, .5)); a.cible('COUDE_r', (-.45, .3, .5)); a.doigts('l', 1); a.doigts('r', 1); clou.scale = (.001,) * 3; lab('20 JAHRE', (-.62, -.90, .42), 35.55, .22, -.13, 'v', 36.9)
            def etat(t, u): a.vit(t, 1.2); a.cligne(t, (1.05, 2.2)); q = ease((t - .55) / .5) - ease((t - 1.95) / .5); a.rot('neck_01', x=12 - 9 * q); a.rot('head', x=22 - 20 * q, y=-4); bt.rotation_euler = (math.radians(-10 + 6 * math.sin(t * 2)), 0, .5 * math.sin(t * 1.5)); look(cam, mixv((-.05, -2.45, .28), (-.28, -2.05, .20), ease(u)), (-.62, -.85, .07), 44, 3.5)
        else:
            tr = cyl((0, 0, -.0015), (0, 0, .001), .0075, mat('trou', (.004, .003, .003), (.01, .008, .006), 5, 1, 0, 0), 20, None, bt);
            bt.location = (.01, -.40, 1.17); bt.rotation_euler = (math.radians(12), math.radians(80), 0); a.cible('MAIN_l', (.205, -.255, 1.155)); a.cible('COUDE_l', (.6, .3, .5)); a.cible('COUDE_r', (-.7, .2, .6)); a.doigts('l', 1.0); a.doigts('r', 1.7); a.rot('neck_01', x=14); a.rot('head', x=24); bpy.context.view_layer.update(); inv = a.rig.matrix_world.inverted()
            lab('LOCH', lambda t: tuple(bt.matrix_world @ Vector((0, 0, 0))), 38.65, -.12, -.17, 'v')
            def etat(t, u):
                a.vit(t, 1); tr.hide_render = t < .3; h = max([0] + [math.exp(-((t - c) / .07) ** 2) for c in (.35, .75, 1.15)]); d = .055 * (1 - h) if t < 1.25 else .055 + .10 * ease((t - 1.25) / .4); fond = bt.matrix_basis @ Vector((0, 0, 0)); ax = (bt.matrix_basis.to_3x3() @ Vector((0, 0, -1))).normalized(); clou.location = fond + ax * d; clou.rotation_euler = ax.to_track_quat('Z', 'Y').to_euler(); a.cible('MAIN_r', fond + ax * (d + .20) + Vector((-.015, .055, .035))); q = ease(u); look(cam, mixv((-1.25, -2.05, .28), (-1.02, -1.75, .10), q), mixv((-.50, -1.15, -.18), (-.50, -1.19, -.24), q), 46, 4)
    elif n in (17, 18):
        ouvre(C, 'tranchee'); sky('jour'); cam = camera(); F = ficelle(); fond(False); light('AREA', (1.6, -1.8, .4), (.1, -.2, -.3), 26, (.55, .8, 1), 1.2); light('AREA', (-.9, -1.6, .3), (.1, -.2, -.3), 9, (1, .85, .65), .8); gx = goutte_init()
        if n == 17:
            lab('SCHWERER', (.19, -.30, -.42), 41.95, .20, -.17, 'v')
            def etat(t, u): lv = .05 + .75 * ease(t / 3.1); N('BAS_EAU').scale.z = lv; N('HAUT_EAU').scale.z = .85 - .5 * u; z = -.55 - .035 * ease((t - 1.4) / 1.8); F(z, 0, .004 * math.sin(t * 3)); goutte(t, gx, z + .18 * lv, .5); look(cam, mixv((.62, -1.02, -.06), (.44, -.80, -.20), ease(u)), mixv((.16, -.28, -.28), (.17, -.28, -.53), ease(u)), 34, 3.2)
        else:
            N('BAS_EAU').scale.z = .85; lab('SCHNUR', (.04, -.21, .07), 43.35, .16, .16, 'v')
            def etat(t, u): pl = ease((t - .95) / .62); F(-.585 - .05 * pl, pl); goutte(t, gx, -.45, .5); look(cam, mixv((-.52, -.86, .02), (-.44, -.52, .12), ease(u)), mixv((.05, -.16, .06), (.02, -.08, .19), ease(u)), 36, 4)
    elif n == 19:   # le coup part, vu de face
        ouvre(C, 'tranchee'); sky('jour', (-3, 3, 3.6)); cam = camera(); F = ficelle(); T = Tir(N('FUSIL'), [.32], 1.3)
        def etat(t, u): k = T.etat(t); F(-.63, 1); look(cam, mixv((.52, 2.00, .46), (.40, 1.78, .42), ease(u)), (.03, .5, .27), 38, 5, 3 * k)
    elif n == 23:   # la rangée de fusils tire dans le vide
        ouvre(C, 'tranchee'); sky('aube', (-4, 2.5, 2.8)); cam = camera(); T = []
        for s, x, ts in (('C', -3.10, (1.85,)), ('', .02, (.25, 2.35)), ('B', 3.14, (.95, 2.6)), ('D', 6.26, (1.45,))): ficelle(s, x)(-.60, .4); T.append(Tir(N('FUSIL' + s), list(ts), 1.4))
        light('AREA', (-2.5, -1.4, 1.4), (1.5, -.3, -.2), 60, (1, .75, .55), 1.5)
        def etat(t, u): k = max(x.etat(t) for x in T); q = ease(u); look(cam, mixv((-2.4, -1.35, .75), (-1.35, -1.45, 1.05), q), mixv((3.2, .25, .10), (3.4, .4, -.05), q), 26, 0, .8 * k)
    if n == 6: print('plan 6 : rembobinage, fait au montage'); sys.exit()
    only = None
    if AP: only = [round((t0 + D * f) * FPS) for f in ([float(x) for x in sys.argv[7].split(',')])]
    rendu(etat, i0, i1, t0, OUT, W, H, SPP, LAB, only)
