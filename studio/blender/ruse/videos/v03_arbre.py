"""Vidéo 03 : le faux arbre (France, 1915). python v03_arbre.py <cache> <sortie> <n° plan> [W H spp] [aperçu]"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from scene import *
from arbres import *
from gestes import *
from terrains import sol_champ
FPS = 24
CUTS = [0, 1.48, 3.66, 5.98, 8.3, 9.66, 10.7, 13.12, 16.76, 19.42, 21.86, 23.4, 26.5, 28.6, 31.3, 34.0, 37.1, 39.16, 41.8, 44.38, 46.4, 47.8, 50.06, 52.86, 55.46, 58.46, 60.56, 62.0, 65.28, 67.5, 69.44, 71.05]
DECORS = ['champ', 'hangar', 'front']
PERSOS = ['poilu', 'poilu2', 'allemand', 'peintre', 'vendeur']
if __name__ == '__main__':
    C, OUT, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); W, H, SPP = (int(x) for x in (sys.argv[4:7] if len(sys.argv) > 6 else (576, 1024, 8))); AP = len(sys.argv) > 7
    if n == 6: print('plan 6 : rembobinage, fait au montage'); sys.exit()
    t0, t1 = CUTS[n - 1], CUTS[n]; i0, i1 = round(t0 * FPS), round(t1 * FPS); LAB = []; D = t1 - t0; rnd = random.Random(n)
    def lab(txt, p, on, dx=.0, dy=-.12, coul='v', off=99): LAB.append(dict(txt=txt, p=p, on=on - t0, off=off - t0, dx=dx, dy=dy, coul=coul))
    TERRE, NUIT_T = (.20, .145, .095), (.055, .062, .075); FOND = -1.575      # fond des tranchées
    def champ_(ciel='jour', soleil=(-4, -3, 4.2)): ouvre(C, 'champ'); sky(ciel, soleil); P('gouttelette', (.05, .035, .02), (.13, .09, .055), 4, .9, 0, 0); return camera()
    def nuit_(d=(-.45, 1, .5)): cam = champ_('nuit', (-3, -2.2, 4)); lune(cam, d); return cam
    def obus(p, t, h=5, nuit=False, feu=.8, seed=3): return Boum(p, t - t0, h, eau=NUIT_T if nuit else TERRE, feu=feu, seed=seed, force=1.0)
    def monde(o, p): bpy.context.view_layer.update(); return tuple(o.matrix_world @ Vector(p))
    def lueur(arbre, e=5): l = light('POINT', (0, 0, 0), (0, 0, 1), e * .16, (1, .93, .82), .03); l.parent = arbre.e; l.location = (.10, -.29, ZF - .12); l = light('AREA', (0, 0, 0), (0, 0, 1), e * .5, (1, .93, .82), .2); l.parent = arbre.e; l.location = (0, -.9, ZF + .02); l.rotation_euler = (math.radians(90), 0, 0)
    def vise(a, x, y, rz, zf=.30):      # fusil posé sur les sacs
        a.place((x, y, zf - 1.80), rz); f = rifle('FUSILP'); bake_children(f); R = Matrix.Rotation(math.radians(rz), 3, 'Z'); f.rotation_euler = (math.radians(-1), 0, math.radians(rz + 180)); f.location = Vector((x, y, zf)) + R @ Vector((-.13, -.42, 0)); a.cible('MAIN_r', (-.145, -.25, 1.67)); a.cible('MAIN_l', (-.075, -.60, 1.70)); a.cible('COUDE_r', (-.75, .1, 1.1)); a.cible('COUDE_l', (.45, -.2, .8)); a.doigts('l', 1.1); a.doigts('r', 1.0); a.rot('spine_01', x=5); a.rot('neck_01', x=8); a.rot('head', x=6); return f
    def jumeaux():      # le faux à gauche, le vrai à droite, vus du côté allemand
        cam = champ_('jour', (4, 4.5, 4.6)); g = Arbre((1.12, 14, 0), 180, True); d = Arbre((-1.12, 14, 0), 180, False); a = Acteur(C, 'poilu'); guette(a, g); return cam, g, d, a
    # ------------------------------------------------------------------ plans
    if n in (1, 2, 4, 27):
        cam = champ_('jour', (4, 4.5, 4.6)); zo = {1: None, 2: (1.35, 4.05), 4: (1.9, 4.0), 27: (2.3, 4.05)}[n]; A = Arbre((0, 14, 0), 180, True, zo=zo); a = Acteur(C, 'poilu'); guette(a, A); fente = (0, 14.42, ZF); lueur(A, 10 if n == 1 else 3)
        if n == 1:      # l'arbre te regarde
            B = obus((-5.5, 5.5, 0), .16, 7); lab('DES YEUX', (.02, 14.42, ZF), .56, .0, -.19)
            def etat(t, u): a.cligne(t, (.98,)); q = ease((t + .12) / 1.15); look(cam, mixv((1.9, 19.0, 1.0), (.14, 15.10, 3.27), q), mixv((-.2, 14, 2.3), (0, 14.3, ZF), q), lerp(29, 44, q ** 3), 0, 5 * (1 - q)); B.etat(t); B.face()
        elif n == 2:    # il s'ouvre
            light('AREA', (1.4, 17.0, 3.4), (0, 14, 2.6), 60, (1, .92, .80), 1.0); lab('FAUX ARBRE', (.36, 14.2, 3.55), 2.5, .0, -.17)
            def etat(t, u): a.vit(t, .8); a.cligne(t, (1.25,)); a.rot('head', y=10 * math.sin(t * 1.6)); A.ouvre(128 * ease((t - .10) / .75)); q = ease(u); look(cam, mixv((.75, 18.0, 2.55), (-.35, 17.1, 2.85), q), mixv((0, 14, 2.75), (0, 14, 2.80), q), 33)
        elif n == 4:    # l'acier, l'homme : de très près, sans dire lequel des deux
            light('AREA', (-1.2, 16.2, 3.6), (0, 14, 2.8), 40, (1, .92, .80), .8); A.ouvre(120); lab('ACIER', lambda t: monde(A.e, (.29, -.12, 3.05)), 6.72, .10, -.17, off=7.55); lab('UN HOMME', lambda t: monde(A.e, (0, -.05, 3.38)), 7.62, .05, -.17)
            def etat(t, u): a.vit(t, 1); a.cligne(t, (.7, 1.9)); a.rot('head', y=14 * math.sin(t * 1.3 - .6)); q = ease(u); look(cam, mixv((-1.3, 16.0, 2.05), (.55, 15.95, 3.15), q), mixv((-.10, 14.1, 2.35), (0, 14, 3.02), q), 32, 4)
        else:           # dedans, pendant les obus
            light('AREA', (.9, 15.9, 3.7), (0, 14, 3.1), 26, (1, .90, .76), .7); A.ouvre(125); a.visage(**{'eyebrows-left-up': .9, 'eyebrows-right-up': .9}); G = [(ball((0, 0, 0), rnd.uniform(.006, .016), m_boue_(), seg=8), rnd.uniform(-.3, .3), rnd.uniform(.0, .32), rnd.random()) for i in range(34)] if 0 else []; pl = P('miette', (.10, .07, .045), (.2, .14, .09), 9, .9, 0, 0)
            for i in range(40): o = ball((0, 0, 0), rnd.uniform(.004, .013), pl, None, 8); G.append((o, rnd.uniform(-.30, .30), rnd.uniform(.05, .38), rnd.uniform(-.25, 1.1)))
            def etat(t, u):
                for o, x, y, h in G: d = t - h; o.hide_render = d < 0; o.location = (x, 14 + y, 4.1 - 2.6 * d * max(d, .15))
                k = math.exp(-((t * 1.0) % .72) * 7); a.cligne(t, (.10, .74)); a.rot('neck_01', x=6 * k); a.rot('head', x=10 * k, y=6 * math.sin(t * 3)); look(cam, mixv((.30, 15.62, 3.35), (.10, 15.30, 3.32), ease(u)), (.012 * k * math.sin(t * 70), 14.05, 3.24 + .012 * k * math.cos(t * 63)), 34, 4)
    elif n in (3, 5, 28):    # les deux troncs
        cam, g, d, a = jumeaux(); lueur(g, 9 if n == 28 else .2); F_ = (1.12, 14.42, ZF)
        if n == 3:
            lab('GAUCHE', (1.12, 14.35, 3.9), 4.48, .02, -.13, 'b', 5.9); lab('DROITE', (-1.12, 14.35, 3.9), 4.8, -.02, -.13, 'b', 5.9)
            def etat(t, u): q = ease(u); look(cam, mixv((2.6, 21.2, 1.0), (.5, 20.6, 1.9), q), mixv((.2, 14, 1.9), (0, 14, 2.35), q), 31)
        elif n == 5:
            lab('?', (1.12, 14.3, 4.55), 8.42, 0, -.10); lab('?', (-1.12, 14.3, 4.55), 8.76, 0, -.10)
            def etat(t, u): q = ease(u); look(cam, mixv((-.9, 20.6, 1.5), (-.1, 19.9, 1.8), q), (0, 14, 2.55), 30)
        else:
            lab('FAUX', (1.12, 14.35, 4.0), 62.72, .0, -.14, 'v', 63.7); lab('LA FENTE', F_, 64.5, -.02, -.19)
            def etat(t, u): a.cligne(t, (2.72,)); q = ease((t - .75) / 1.75); look(cam, mixv(mixv((-.3, 20.4, 1.7), (0, 19.9, 1.8), t), (1.22, 15.08, 3.28), q), mixv((0, 14, 2.45), (1.12, 14.3, ZF), ease((t - .7) / 1.4)), lerp(31, 44, q ** 3))
    elif n == 7:    # le nord de la France vu d'en haut
        cam = champ_('jour', (-5, -2.0, 3.4)); Arbre((0, 14, 0), 180, False); B = [obus((-8, 19, 0), 11.0, 7), obus((7.5, 10, 0), 12.0, 6, seed=6)]; K = Foule(C, 'poilu', 8, genres=('normale',), arme=1); K2 = Foule(C, 'allemand', 8, genres=('normale',))
        for i in range(7): K.ajoute((-8 + i * 2.3, -.70, FOND), 90, .9, i * .37); K2.ajoute((-7 + i * 2.3, 28.7, FOND), -90, .9, i * .29)
        lab('FRANCE', (0, 14, 3.5), 12.3, .04, -.16, 'b')
        def etat(t, u): K.etat(t); K2.etat(t); q = ease(u); look(cam, mixv((-15, -12, 12.5), (-6.5, -7.5, 7.6), q), mixv((0, 14, .5), (0, 13, 1.4), q), 30); [(b.etat(t), b.face()) for b in B]
    elif n == 8:    # face à face
        ouvre(C, 'front'); sky('jour', (5, -1.5, 4)); cam = camera(); a = Acteur(C, 'poilu'); b = Acteur(C, 'allemand'); c = Acteur(C, 'poilu2'); d = Acteur(C, 'allemand'); vise(a, .35, -.12, 180, .36); vise(b, .30, 7.32, 0, .36); vise(c, -1.35, -.12, 180, .36); vise(d, -1.5, 7.32, 0, .36); ar = Arbre((-1.9, 3.6, -.15), 90, False)
        lab('FRANÇAIS', (.35, -.15, .62), 13.5, .03, -.15, 'b', 14.1); lab('ALLEMANDS', (.30, 7.3, .62), 14.3, -.02, -.15, 'r', 15.4)
        def etat(t, u): [(x.vit(t, 1, i * .3), x.cligne(t, (.5 + i * .4, 2.2 + i * .3))) for i, x in enumerate((a, b, c, d))]; q = ease((t - .62) / .80); r = ease((t - 1.95) / 1.4); look(cam, mixv(mixv((1.75, -1.75, .80), (1.75, 9.0, .80), q), (1.0, 11.4, 2.9), r), mixv(mixv((.15, .15, .32), (.10, 7.05, .32), q), (.05, 3.9, -.35), r), lerp(32, 28, r))
    elif n == 9:    # la tête dehors, la balle
        cam = champ_('jour', (3, 5, 4.4)); a = Acteur(C, 'poilu'); ti = 18.62 - t0; B = Boum((.34, .40, .30), ti, 1.15, eau=TERRE, feu=0, seed=4); B.l.hide_render = True; et = ball((.34, .52, .30), .024, lum('etin', (1, .7, .3), 7), seg=10); lab('TOI', (0, -.4, .40), 16.95, .16, -.10, 'v', 18.4); a.bras_bas()
        def etat(t, u):
            m = ease((t - .10) / .55); f = ease((t - ti - .03) / .22); z = FOND - .42 + (.50) * m - .75 * f; a.place((0, -.42, z), 180); [a.cible('MAIN_' + s, (k * .24, -.42, 1.50 - z * 0 + .02)) or a.cible('COUDE_' + s, (k * .7, .1, 1.0)) for s, k in (('l', 1), ('r', -1))]; a.rot('head', y=26 * math.sin((t - .5) * 2.0) * (1 - f), x=4 + 24 * f); a.rot('spine_01', x=22 * f); a.cligne(t, (.9, ti + .08)); et.hide_render = not (0 <= t - ti < .09); k = math.exp(-max(0, t - ti) * 7) if t > ti else 0; look(cam, mixv((.95, 2.7, .75), (.60, 2.05, .70), ease(u)), (.05 + .02 * k * math.sin(t * 80), -.2, .32), 38); B.etat(t); B.face()
    elif n == 10:   # il reste un arbre
        cam = champ_('jour', (-4, -3, 4.2)); Arbre((0, 14, 0), 180, False); a = Acteur(C, 'poilu'); c = Acteur(C, 'poilu2'); a.place((-.75, -.45, -1.32), 180); a.bras_bas(); c.place((1.15, -.45, -1.36), 172); c.bras_bas(); lab('ARBRE', (0, 14, 3.2), 20.9, .08, -.15)
        def etat(t, u): a.vit(t); c.vit(t, 1, .4); q = ease(u); look(cam, mixv((.10, -2.6, 1.0), (.15, 5.2, 1.65), q), mixv((0, 14, 1.4), (0, 14, 2.3), q), lerp(36, 40, q))
    elif n in (11, 25):     # tout voir
        cam = champ_('jour', (-4, -3, 4.2)); K = Foule(C, 'allemand', 16, genres=('normale', 'lente'), arme=1)
        for i in range(6): K.ajoute((-6 + i * 1.9, 28.7, -1.18), -90, 1, i * .37)
        for i in range(5): K.ajoute((6.5 - i * 1.9, 31.4 + (i % 2) * .8, 0), 90, .9, i * .23)
        if n == 11:
            Arbre((0, 14, 0), 180, False); lab('ALLEMANDS', (.3, 28.7, .35), 22.3, .06, -.16, 'r')
            def etat(t, u): K.etat(t); q = ease(u); look(cam, mixv((1.5, 11.4, 5.6), (.9, 13.2, 6.2), q), mixv((0, 24, .8), (0, 28.6, -.6), q), lerp(32, 54, q))
        else:
            A = Arbre((0, 14, 0), 180, True); l = light('POINT', (.1, 13.85, 3.75), (0, 0, 0), 1.2, (1, .85, .65), .04); a = Acteur(C, 'poilu'); a.rig.parent = A.e; b = A.e; tv = 57.10 - t0; lab('LA FENTE', (0, 14.40, ZF), 56.3, 0, -.17, 'v', 57.05); lab('ALLEMANDS', (.4, 28.7, .35), 57.75, .04, -.17, 'r'); [setattr(o, 'hide_render', True) for o in a.o]
            def etat(t, u): K.etat(t); q = ease((t - .25) / (tv - .25)); cam.data.clip_start = .004; r = ease((t - tv + .2) / 1.0); look(cam, mixv(mixv((0, 13.72, ZF - .02), (0, 13.80, ZF), t / .6), (0, 14.44, ZF + .003), q), mixv((0, 16, ZF + .02), (0, 28.7, .1), ease((t - .7) / 1.0)), lerp(20, 74, r)); l.data.energy = 1.2 * (1 - q)
    elif n == 12:   # si tu grimpes, ils te voient
        cam = champ_('jour', (3.5, 5, 4.4)); Arbre((0, 14, 0), 180, False); a = Acteur(C, 'poilu'); b = Acteur(C, 'allemand'); f = vise(b, .42, 28.45, 0, .30); b.f = f; T = Tir(f, [26.02 - t0], 1.4); lab('TOI', lambda t: tuple(a.rig.location + Vector((0, .1, 1.55))), 24.55, .22, -.06, 'v')
        def etat(t, u):
            h = min(2.2, .55 + .62 * t); s = math.sin(t * 5.2); a.place((.05, 14.72, h), 0)
            for sd, k in (('l', 1), ('r', -1)): a.cible('MAIN_' + sd, (k * .30, -.62, 1.62 + .16 * k * s)); a.cible('COUDE_' + sd, (k * .8, .1, 1.2)); a.cible('PIED_' + sd, (k * .24, -.24, .28 - .18 * k * s)); a.cible('GENOU_' + sd, (k * .8, -.9, .8)); a.doigts(sd, .8)
            b.cligne(t, (.6, 1.9)); q = ease(u); look(cam, mixv((.02, 31.3, .85), (.10, 30.7, .85), q), mixv((.12, 14, 1.9), (.10, 14, 2.3), q), lerp(42, 52, q)); T.etat(t)
    elif n == 13:   # le peintre
        cam = champ_('jour', (3, -4, 4.4)); a = Acteur(C, 'peintre'); b = Acteur(C, 'poilu2'); b.place((-3.3, -.62, FOND), 96); b.bras_bas(); k_ = Carnet(a.rig); k_.etat(1); k_.e.rotation_euler = (math.radians(72), 0, math.radians(8)); k_.e.location = (.10, -.27, 1.20); lab('PEINTRE', lambda t: tuple(a.rig.location + Vector((0, 0, 1.80))), 27.75, .06, -.12); light('AREA', (2.6, -.9, 1.1), (-.5, -.7, -.2), 70, (1, .93, .82), .8)
        def etat(t, u): d = a.va(t, 'normale', .95, .2); x = -2.1 + d; a.place((x, -.72, FOND), 90); a.cible('MAIN_l', (.20, -.30, 1.10)); a.cible('COUDE_l', (.65, .1, .95)); a.doigts('l', .9); a.cible('MAIN_r', (-.05, -.33, 1.12)); a.cible('COUDE_r', (-.6, .1, .9)); a.doigts('r', .9); a.cligne(t, (.7, 1.7)); b.vit(t); b.rot('head', y=-20 + 30 * u); look(cam, (x + lerp(2.5, 1.75, ease(u)), -.80, lerp(-.10, .12, u)), (x, -.72, -.28), 32)
    elif n in (14, 15):     # il dessine l'arbre en cachette
        cam = champ_('jour', (-4, -2, 4.2)); Arbre((0, 14, 0), 180, False); a = Acteur(C, 'peintre'); px, py = 1.25, 8.3; pz = min(sol_champ(px + i * .2, py + j * .2) for i in (-1, 0, 1) for j in (-1, 0, 1)); a.place((px, py, pz - .05), 180); assis(a, 24 if n == 14 else 2, False); ca = Carnet(a.rig); ca.e.location = (0, -.60, .58); ca.e.rotation_euler = (math.radians(38), 0, math.pi)
        for x, y, r in ((-.75, 1.05, .42), (0, 1.25, .46), (.75, 1.1, .40)): o = ball((px + x, py + y, sol_champ(px + x, py + y) - .06), r, M('earth') if 0 else bpy.data.objects['SOL'].data.materials[0], seg=32, scale=(1.35, .8, 1)); disp(o, .16, .3, 1)
        def main(t, u):
            p = ca.etat(u); bpy.context.view_layer.update(); w = ca.e.matrix_basis @ (p + Vector((.045, -.045, .080))); a.cible('MAIN_r', w + Vector((-.03, .055, .03))); a.cible('COUDE_r', (-.8, .1, .5)); a.doigts('r', 1.25); a.cible('MAIN_l', ca.e.matrix_basis @ Vector((-.155, -.10, -.03))); a.cible('COUDE_l', (.8, 0, .4)); a.doigts('l', .8)
        if n == 14:
            lab('ALLEMANDS', (-1.6, 27.7, .45), 29.35, -.02, -.15, 'r')
            def etat(t, u): main(t, .30 * u); q = ease(t / .8) - ease((t - 1.5) / .5); a.rot('neck_01', x=16 - 14 * q); a.rot('head', x=16 - 18 * q); a.cligne(t, (.9, 2.2)); look(cam, mixv((2.85, 5.6, 1.25), (2.35, 6.05, .95), ease(u)), mixv((.7, 10.5, .95), (.55, 11, 1.15), ease(u)), 31)
        else:
            cu = [sum(x[2] for x in ca.T[:i]) / ca.tot for i in (3, 7, 11)]; lab('BRANCHE', lambda t: monde(ca.e, (.085, .085, 0)), 31.75, .04, -.17, 'v', 32.75); lab('TROU', lambda t: monde(ca.e, (-.008, -.050, 0)), 32.95, -.16, -.15, 'v'); light('AREA', (px + .8, py - .9, pz + 1.9), (px, py + .4, pz + .5), 14, (1, .94, .84), .6)
            def etat(t, u): v = lerp(cu[0] * .75, cu[0], t / .3) if t < .3 else lerp(cu[0], cu[1], (t - .3) / 1.15) if t < 1.45 else lerp(cu[1], cu[2], (t - 1.45) / .6) if t < 2.05 else lerp(cu[2], 1, (t - 2.05) / .75); main(t, v); a.rot('neck_01', x=6); a.rot('head', x=10); q = ease(u); c = Vector(monde(ca.e, (0, 0, 0))); up = Vector(monde(ca.e, (0, 0, 1))) - c; look(cam, tuple(c + up * lerp(.50, .42, q) + Vector((-.05 + .06 * q, .02, .03))), tuple(c + Vector((0, 0, .0))), 30)
    elif n in (16, 17, 18):     # l'atelier des artistes
        ouvre(C, 'hangar'); ciel_uni((.6, .56, .48), (.5, .44, .34), (.16, .12, .09), .6, .5); cam = camera(); light('AREA', (-3.2, -2.6, 4.2), (0, 0, 2), 210, (1, .92, .78), 1.8); light('AREA', (3.2, -2.4, 3.4), (0, 0, 1.8), 95, (.78, .88, 1), 1.5); light('AREA', (0, 2.6, 4.6), (0, 0, 2.5), 60, (1, .85, .62), 1.2); A = Arbre((0, 0, 0), 0, True, zo=(.95, 4.05)); g = Acteur(C, 'poilu')
        if n == 16:
            a = Acteur(C, 'peintre', (-.86, -.48, 0), 128); b = Acteur(C, 'vendeur', (.90, -.42, 0), -118); [setattr(o, 'hide_render', True) for o in g.o]; pi = empty('PINCEAU', parent=a.rig); cyl((0, 0, 0), (0, 0, .17), .007, M('wood'), 10, None, pi); cyl((0, 0, .17), (0, 0, .225), .011, P('poils', (.10, .07, .05)), 10, .004, pi); pi.rotation_euler = (math.radians(80), 0, 0); a.bras_bas(); b.bras_bas(); mo = cyl((0, 0, 0), (0, 0, .30), .034, M('wood'), 14); mo.parent = b.rig; lab('FAUX ARBRE', (.0, -.4, 3.1), 35.7, .14, -.15)
            def etat(t, u): w = math.sin(t * 5.5); a.vit(t); b.vit(t, 1, .5); a.cible('MAIN_r', (-.10, -.36, 1.48 + .10 * w)); a.cible('COUDE_r', (-.7, 0, 1.1)); a.doigts('r', 1.2); pi.location = (-.10, -.42, 1.47 + .10 * w); a.rot('head', x=-4); k = abs(math.sin(t * 4.2)); b.cible('MAIN_l', (.10, -.34 - .05 * k, 1.36)); b.cible('COUDE_l', (.7, 0, 1.0)); b.doigts('l', 1.4); b.cible('MAIN_r', (-.12, -.36, 1.30)); b.cible('COUDE_r', (-.7, 0, 1)); b.doigts('r', .5); mo.location = (.10, -.40 - .05 * k, 1.30); mo.rotation_euler = (math.radians(20 - 25 * k), 0, 0); a.cligne(t, (.8,)); q = ease(u); look(cam, mixv((-1.9, -5.7, 1.25), (.75, -5.1, 1.75), q), mixv((0, 0, 1.75), (0, 0, 2.05), q), 28)
        else:
            guette(g, A); lueur(A, 2)
            if n == 17:
                lab('ÉCORCE', (.10, -.41, 2.62), 37.75, .10, -.17, 'v', 38.5)
                def etat(t, u): g.vit(t, .6); A.ouvre(130 * ease((t - 1.35) / .62)); q = ease(u); look(cam, mixv((1.35, -1.75, 2.35), (.25, -2.75, 2.70), q), mixv((.10, -.2, 2.55), (0, 0, 2.75), q), 32, 5)
            else:
                lab('ACIER', (.29, -.12, 3.60), 39.68, .06, -.12, 'v', 40.7); lab('@A', (-.30, -.02, 2.55), 40.72); lab('@B', (.30, -.02, 2.55), 40.72)
                def etat(t, u): g.vit(t, .8); g.cligne(t, (.8, 2.1)); g.rot('head', y=16 * math.sin(t * 1.7), x=4); A.ouvre(130); q = ease(u); look(cam, mixv((.25, -2.75, 2.70), (-.45, -2.15, 2.85), q), mixv((0, 0, 2.72), (0, 0, 2.80), q), 32)
    elif n in (19, 23):     # l'ennemi surveille l'arbre ; au matin, le même arbre
        cam = champ_('jour' if n == 19 else 'aube', (3.5, 5, 4.4) if n == 19 else (5, 4, 2.4)); Arbre((0, 14, 0), 180, n == 23); a = Acteur(C, 'allemand'); b = Acteur(C, 'allemand'); a.place((.62, 28.42, -1.36), 14); a.bras_bas(); vise(b, -1.7, 28.45, 0, .30); light('AREA', (2.6, 27.0, 1.2), (.6, 28.4, .3), 18, (1, .92, .80), .8)
        if n == 19:
            lab('ENNEMI', (.62, 28.42, .52), 43.6, .05, -.13, 'r'); lab('ARBRE', (0, 14, 3.2), 42.6, -.12, -.12, 'v', 43.5)
            def etat(t, u): a.vit(t); b.vit(t, 1, .4); a.cligne(t, (.6, 1.9)); a.rot('head', y=-6 + 8 * math.sin(t * 1.2)); a.cible('MAIN_l', (.24, -.42, 1.52)); a.cible('MAIN_r', (-.24, -.42, 1.52)); q = ease(u); look(cam, mixv((1.12, 30.7, .66), (1.05, 30.2, .62), q), mixv((.32, 22, .85), (.36, 22, .80), q), 36)
        else:
            lab('MÊME ARBRE', (0, 14, 3.2), 51.76, -.10, -.12, 'v')
            def etat(t, u): a.vit(t, 1.3); b.vit(t, 1, .4); a.cligne(t, (.5, .8, 2.0)); s = ease((t - 1.0) / .3) - ease((t - 1.7) / .35); a.rot('clavicle_l', z=-14 * s); a.rot('clavicle_r', z=14 * s); a.rot('head', y=-6 + 40 * ease((t - 2.0) / .5), z=6 * s); [a.cible('MAIN_' + sd, mixv((k * .24, -.42, 1.52), (k * .48, -.34, 1.36), s)) for sd, k in (('l', 1), ('r', -1))]; q = ease(u); look(cam, mixv((1.05, 30.2, .62), (1.12, 30.7, .66), q), mixv((.36, 22, .80), (.32, 22, .85), q), 36)
    elif n == 20:   # la nuit, les canons
        cam = nuit_((-.5, 1, .42)); e, tu = canon75((0, -6.6, sol_champ(0, -6.6) + .02)); z0 = e.location.z; bo = Vector((0, -4.55, z0 + 1.46)); F_ = [45.46 - t0, 46.06 - t0]; B = [Boum(bo, f, 2.3, eau=(.34, .33, .33), feu=.9, seed=3 + i, force=1.0) for i, f in enumerate(F_)]; a = Acteur(C, 'poilu', (.62, -7.75, z0), 160); b = Acteur(C, 'poilu2', (-.95, -7.4, z0), 200); a.bras_bas(); b.bras_bas(); light('AREA', (3.4, -3.6, 2.6), (0, -6.6, 1), 60, (.62, .78, 1), 1.5); lab('CANON', (.1, -5.3, z0 + 1.25), 45.2, .15, -.13)
        def etat(t, u):
            d = min([t - f for f in F_ if t >= f] or [9]); k = math.exp(-d * 7) if d < 3 else 0; tu.location = Vector((0, 0, 1.02)) - Vector((0, math.cos(.227), math.sin(.227))) * .55 * k; e.location.z = z0 + .03 * k; m = ease((t - .35) / .4)
            for x in (a, b): x.vit(t); [x.cible('MAIN_' + s, mixv((q_ * .27, -.06, .86), (q_ * .115, -.06, 1.66), m)) or x.cible('COUDE_' + s, (q_ * 1.0, .0, 1.5)) for s, q_ in (('l', 1), ('r', -1))]; x.rot('spine_01', x=10 * m); x.cligne(t, tuple(f + .05 for f in F_))
            q = ease(u); look(cam, mixv((3.7, -3.1, 1.35), (3.1, -3.4, 1.55), q), (.02 * k * math.sin(t * 70), -5.75, z0 + 1.15 + .03 * k * math.cos(t * 66)), 29); [(x.etat(t), x.face()) for x in B]
    elif n in (21, 22):     # on coupe le vrai, le faux prend sa place
        cam = nuit_((-.35, 1, .55) if n == 22 else (.3, 1, .45)); FL = [.12, .62, 1.05, 1.5, 1.95]; ec = light('AREA', (-5, -4, 6), (0, 14, 1.5), 0, (1, .72, .42), 4); light('AREA', (3.5, 9.5, 3.4), (0, 14, 1.4), 120, (.62, .78, 1), 2)
        eclat = lambda t: setattr(ec.data, 'energy', 2600 * max([0] + [math.exp(-(t - f) * 9) for f in FL if t >= f]))
        if n == 21:
            V = Arbre((0, 14, 0), 180, False); s = scie_longue(1.9); a = Acteur(C, 'poilu', (1.42, 13.72, 0), -90); b = Acteur(C, 'poilu2', (-1.42, 13.72, 0), 90); pou = P('sciure', (.55, .40, .20), (.75, .58, .33), 9, .9, 0, 0); G = [(ball((0, 0, 0), rnd.uniform(.004, .009), pou, None, 6), rnd.uniform(-.25, .25), rnd.uniform(-.5, .5), rnd.random()) for i in range(60)]; lab('SCIE', lambda t: tuple(s.location + Vector((-.62, 0, -.02))), 47.1, -.02, .13)
            def etat(t, u):
                eclat(t); w = .20 * math.sin(t * 9.5); y = 13.60 + .10 * u; s.location = (w, y, .92)
                for x, k in ((a, 1), (b, -1)):
                    x.root(-.16); x.rot('spine_01', x=22 - k * 30 * w); x.rot('head', x=-6); [x.cible('MAIN_' + sd, x.rig.matrix_world.inverted() @ Vector((w + k * .95, y + dy, .92 + dz))) or x.cible('COUDE_' + sd, (q_ * .8, .1, .8)) or x.doigts(sd, 1.4) for sd, q_, dy, dz in (('l', 1, .05, .16), ('r', -1, -.05, .06))]
                for o, x, vx, h in G: d = (t * 1.6 + h) % 1 * .45; o.location = (x + vx * d, y - .08 - .3 * d, .86 - 4.2 * d * d)
                look(cam, mixv((.95, 8.3, 1.45), (.45, 8.8, 1.25), ease(u)), mixv((0, 13.8, 1.35), (0, 13.8, 1.25), u), 30)
        else:
            tour('souche', [(.40, 0), (.385, .10), (.30, .12), (.001, .13)], m_coeur(), 40).location = (0, 14, 0); V = Arbre((0, 14, 0), 180, False); F2 = Arbre((0, 14, 0), 180, True); Q = [Acteur(C, w_, (x, y, sol_champ(x, y)), rz) for w_, x, y, rz in (('poilu', -1.45, 12.3, 62), ('poilu2', -2.15, 12.75, 70), ('poilu', 1.55, 12.95, -128))]; R_ = [curve([(0, 0, 0)] * 3, .012, M('rope'), 'FILr') for _ in range(2)]; lab('VRAI', lambda t: monde(V.e, (0, 0, 3.0)), 47.94, .0, -.14, 'b', 48.7); lab('FAUX', lambda t: monde(F2.e, (0, 0, 3.4)), 48.98, .10, -.14, 'v')
            def etat(t, u):
                eclat(t); f = min(1, max(0, (t - .08) / .75)) ** 2; V.e.rotation_euler = (0, math.radians(86 * f), math.pi); V.e.location = (.15 * f, 14 + .5 * f, .1 + .3 * f); r = 1 - ease((t - .75) / 1.05); F2.e.rotation_euler = (0, math.radians(-80 * r), math.pi); F2.e.location = (-.25 * r, 14, .02 + .32 * r); cor = ease((t - .5) / .3) ; bpy.context.view_layer.update(); hh = F2.e.matrix_world @ Vector((0, 0, 3.55))
                for i, x in enumerate(Q[:2]):
                    p = 14 * math.sin(t * 5 + i); x.rot('spine_01', x=-14); x.rot('head', x=6); x.cible('MAIN_l', (.10, -.52, 1.28)); x.cible('MAIN_r', (-.06, -.36, 1.18)); x.cible('COUDE_l', (.8, 0, .8)); x.cible('COUDE_r', (-.8, .1, .8)); [x.doigts(s, 1.5) for s in 'lr']; x.cible('PIED_l', (.14, -.30, x.rest['PIED_l'].z)); m = Vector(monde(x.rig, (.02, -.46, 1.24))); setcurve(R_[i], [m, (m + hh) / 2 + Vector((0, 0, -.14)), hh])
                x = Q[2]; x.rot('spine_01', x=16); [x.cible('MAIN_' + s, (k * .20, -.58, 1.42)) or x.cible('COUDE_' + s, (k * .8, 0, 1)) or x.doigts(s, .3) for s, k in (('l', 1), ('r', -1))]
                look(cam, mixv((.2, 7.0, 1.0), (-.35, 7.6, 1.15), ease(u)), (-.15, 14, 2.15), 29)
    elif n == 24:   # tu grimpes à l'intérieur
        cam = champ_('jour', (4, 4.5, 4.6)); A = Arbre((0, 14, 0), 180, True, zo=(.30, 4.05)); A.ouvre(150); light('AREA', (1.3, 17.2, 2.6), (0, 14, 2.0), 60, (1, .92, .80), 1.0); a = Acteur(C, 'poilu'); a.rig.parent = A.e; a.rig.rotation_euler = (0, 0, math.pi); l2 = light('AREA', (-1.0, 16.6, 3.6), (0, 14, 3), 25, (1, .92, .8), .6); lab('TOI', lambda t: monde(a.rig, (0, 0, 1.75)), 53.02, .20, -.08, 'v', 54.2); lab('ÉCHELLE', lambda t: (-.10, 13.74, 1.8), 54.4, -.24, .10, 'v') if 0 else None
        def etat(t, u):
            v = .62; z = -.02 + v * t; ph = z / .30; a.rig.location = (0, -.10, z)
            for sd, k, o in (('l', 1, 0), ('r', -1, 1)):      # chaque main et chaque pied saute d'un barreau sur deux
                g = lambda base: (lambda c: (math.floor(c) + ease((c % 1 - .5) / .5)) * .60 + o * .30)((z + base - o * .30) / .60); hz = g(1.62) - z; fz = g(.12) - z + .07; a.cible('MAIN_' + sd, (k * .10, -.33, hz)); a.cible('COUDE_' + sd, (k * .34, .15, 1.0)); a.doigts(sd, 1.5); a.cible('PIED_' + sd, (k * .10, -.14, fz + .03)); a.cible('GENOU_' + sd, (k * .22, -.9, .8))
            A.palier.hide_render = z < ZF - 1.80; a.rot('head', x=-16); q = ease(u); look(cam, mixv((.55, 18.2, 1.75), (-.25, 17.5, 2.75), q), mixv((0, 14, 1.45), (0, 14, 2.65), q), 31)
    elif n == 26:   # l'obus à côté
        cam = champ_('jour', (4, 4.5, 4.6)); A = Arbre((0, 14, 0), 180, True); a = Acteur(C, 'poilu'); guette(a, A); lueur(A, 3); te = 59.16 - t0; B = obus((-2.5, 12.9, 0), 59.16, 6.5, feu=1.0); ob = empty('OBUS'); cyl((0, 0, -.18), (0, 0, .06), .045, M('steel'), 20, None, ob); cyl((0, 0, .06), (0, 0, .20), .045, M('brass'), 20, .004, ob); lab('OBUS', lambda t: tuple(ob.location), 58.72, -.20, -.10, 'r', 59.12)
        def etat(t, u):
            v = Vector((.35, -.25, -1)).normalized(); s = max(0, te - t) * 17; ob.location = Vector((-2.5, 12.9, 0)) - v * s; ob.rotation_euler = v.to_track_quat('Z', 'Y').to_euler(); ob.children[0].hide_render = ob.children[1].hide_render = t >= te; k = math.exp(-(t - te) * 3.2) if t > te else 0; a.cligne(t, (te + .06,)); q = ease(u); look(cam, mixv((1.5, 20.4, 1.3), (1.0, 19.5, 1.8), q), (-.75 + .10 * k * math.sin(t * 62), 14, 2.45 + .10 * k * math.cos(t * 55)), 29, 0, 1.5 * k * math.sin(t * 47)); B.etat(t); B.face()
    elif n == 29:   # les Allemands ont eu la même idée
        cam = champ_('jour', (-4, -3, 4.2)); A = Arbre((0, 25.6, sol_champ(0, 25.6)), 0, True, seed=3, zo=(1.35, 4.05)); a = Acteur(C, 'allemand'); guette(a, A); b = Acteur(C, 'allemand', (1.18, 25.0, sol_champ(1.18, 25.0)), -52); b.bras_bas(); light('AREA', (-1.6, 22.4, 3.0), (0, 25.6, 2.4), 50, (1, .92, .80), 1.0); lab('ALLEMAND', lambda t: monde(A.e, (0, -.1, 3.30)), 66.14, -.02, -.17, 'r', 66.95)
        def etat(t, u): f = ease((t - 1.35) / .6); A.ouvre(128 * (1 - f)); a.vit(t, .8); a.cligne(t, (.7,)); a.rot('head', y=10 * math.sin(t * 2)); b.vit(t); b.cible('MAIN_r', mixv((-.14, -.45, 1.42), (-.05, -.55, 1.50), f)); b.cible('COUDE_r', (-.7, 0, 1.1)); b.rot('head', x=-14, y=8); q = ease(u); look(cam, mixv((-1.1, 21.0, 1.7), (.1, 21.3, 2.1), q), mixv((.22, 25.6, 2.05), (.28, 25.6, 2.30), q), 30)
    elif n == 30:   # celui que tu surveilles depuis ce matin
        cam = champ_('jour', (-4, -3, 4.2)); A = Arbre((0, 14, 0), 0, True, seed=3); a = Acteur(C, 'poilu'); b = Acteur(C, 'poilu2'); vise(b, 1.75, -.45, 180, .30); a.place((-.62, -.42, -1.36), 194); a.bras_bas(); light('AREA', (-2.6, 1.0, 1.2), (-.6, -.4, .3), 18, (1, .92, .80), .8); lab('TOI', (-.62, -.42, .52), 68.2, -.06, -.13, 'v', 69.1)
        def etat(t, u): a.vit(t); b.vit(t, 1, .4); a.cligne(t, (.6, 1.5)); a.rot('head', y=-6 + 6 * math.sin(t)); [a.cible('MAIN_' + s, (k * .24, -.42, 1.52)) for s, k in (('l', 1), ('r', -1))]; q = ease(u); look(cam, mixv((-1.12, -2.75, .70), (-1.05, -2.25, .66), q), mixv((-.32, 6, .90), (-.36, 6, .86), q), 36)
    else:           # lui aussi, il te regarde
        cam = champ_('jour', (-4, -4.5, 4.6)); A = Arbre((0, 14, 0), 0, True, seed=3); a = Acteur(C, 'allemand'); guette(a, A); lueur(A, 10)
        def etat(t, u): a.cligne(t, (1.12,)); q = ease(t / 1.25); look(cam, mixv((-1.5, 8.6, 1.4), (-.07, 13.00, 3.28), q), mixv((0, 14, 2.5), (0, 13.7, ZF), q), lerp(31, 48, q ** 3), 0, -4 * (1 - q))
    def tout(t, u):
        etat(t, u); [b.face() for b in Boum.tous]
    fondu()
    rendu(tout, i0, i1, t0, OUT, W, H, SPP, LAB, [round((t0 + D * f) * FPS) for f in (float(x) for x in sys.argv[7].split(','))] if AP else None)
