"""Vidéo 02 : le bonbon qui doit couler un navire (mine ventouse, 1939). python v02_bonbon.py <cache> <sortie> <n° plan> [W H spp] [aperçu]"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from scene import *
from objets import *
from gestes import *
FPS = 24
CUTS = [0, 2.2, 3.92, 7.1, 9.05, 10.96, 12.3, 15.2, 18.24, 20.36, 22.9, 24.46, 26.9, 30.6, 33.04, 35.98, 39.58, 43.5, 47.6, 50.34, 53.55, 56.82, 59.54, 62.64, 64.38, 66.82, 69.4]
DECORS = ['atelier', 'boutique', 'piscine', 'village', 'port', 'large', 'dessous', 'plage']
PERSOS = ['clarke', 'macrae', 'vendeur', 'nageur', 'commando']
if __name__ == '__main__':
    C, OUT, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); W, H, SPP = (int(x) for x in (sys.argv[4:7] if len(sys.argv) > 6 else (576, 1024, 8))); AP = len(sys.argv) > 7
    if n == 6: print('plan 6 : rembobinage, fait au montage'); sys.exit()
    t0, t1 = CUTS[n - 1], CUTS[n]; i0, i1 = round(t0 * FPS), round(t1 * FPS); LAB = []; D = t1 - t0
    def lab(txt, p, on, dx=.0, dy=-.12, coul='v', off=99): LAB.append(dict(txt=txt, p=p, on=on - t0, off=off - t0, dx=dx, dy=dy, coul=coul))
    Zt = .92      # dessus de l'établi
    MER_F = (.012, .20, .24); rnd = random.Random(n)
    def atelier_():
        ouvre(C, 'atelier'); ciel_uni((.5, .48, .42), (.42, .36, .28), (.10, .07, .05), .55, .55); cam = camera(); light('AREA', (-1.35, .50, 1.95), (.1, -.5, .9), 55, (1, .88, .68), 1.1); light('AREA', (1.4, -1.5, 2.2), (.1, 0, .9), 26, (.72, .85, 1), 1.0); light('POINT', (-.1, -.35, 2.05), (0, 0, 0), 16, (1, .68, .36), .08); return cam
    def boutique_():
        ouvre(C, 'boutique'); ciel_uni((.6, .55, .45), (.5, .42, .32), (.12, .09, .06), .6, .5); cam = camera(); light('AREA', (-2.9, -1.8, 2.3), (.4, .2, 1.1), 130, (1, .92, .76), 1.6); light('AREA', (1.8, -2.4, 2.4), (0, .8, 1.3), 60, (.85, .92, 1), 1.4)
        for x in (-1, 1): light('POINT', (x, -.2, 2.28), (0, 0, 0), 26, (1, .70, .38), .08)
        return cam
    def dessous_(proche=14.0, soleil=5.0):
        ouvre(C, 'dessous'); ciel_uni((.30, .85, .86), (.030, .30, .35), (.004, .05, .075), .85, .55); cam = camera(); light('SUN', (-5, -3, 5), (0, 0, 0), soleil, (.72, .98, 1), .02); light('AREA', (-3.4, -2.6, -.6), (-.4, 0, -1.4), 45, (.75, .97, 1), 1.6); R = rayons((-2.5, 2, .3)); B = bulles(34, (-3.2, -.3, -2, 2.5, -3.6, .1), (.004, .022)); s_, f = vagues('SURFACE', 40, 40, 90, .12, None, .16); s_.visible_shadow = False; m = s_.data.materials[0]; b = bsdf(m); b.inputs['Emission Color'].default_value = (.45, .95, 1, 1); b.inputs['Emission Strength'].default_value = .35
        def e(t): R(t); B(t); f(t)
        return cam, e, lambda: brume(MER_F, proche, ('rayon', 'bulle', 'gerbe', 'flamme', 'fumeenoire'))
    # ------------------------------------------------------------------ plans
    if n == 1:      # le bonbon tombe à l'eau, le navire saute
        ouvre(C, 'large'); sky('jour', (-5, -2.2, 3.4)); cam = camera(); ve = vagues('PRES', 34, 26, 220, 0, None, .16); ve[0].location = (-118, 0, 0); bpy.ops.mesh.primitive_plane_add(size=1600, location=(0, 0, -.10)); add(bpy.context.object, sea_mat()); vg = nodes(bpy.context.object.data.materials[0])[0]['VAGUE'].inputs['Location']; b = bonbon(.17); tb = 1.24; B = Boum((-6.5, 6, 0), tb, 46, force=.95); P_ = Boum((-117.4, .0, 0), 1.08, 1.7, feu=0, seed=5); N('NAVIRE').rotation_euler = (0, 0, math.radians(180))
        zb = lambda t: 2.62 + .25 * t - 1.75 * t * t; pb = lambda t: (-117.4, .0 + .06 * t, zb(t)); lab('BONBON', pb, .22, .0, .15, 'v', 1.12)
        def etat(t, u): ve[1](t); vg.default_value = (t * .3, t * .5, 0); b.location = pb(t); b.rotation_euler = (t * 7, t * 4, 0); b.hide_render = zb(t) < -.2; k = B.etat(t); q = ease(t / 2.2); s = .16 * k * math.sin(t * 60); cam.data.clip_end = 2000; look(cam, (-120.6 + 1.0 * q, -.2, 1.75 + .15 * q), (-60, 1.0 + s, lerp(3.2, 7.5, ease((t - 1.0) / .6)) + s), 40, 0); P_.etat(t)
    elif n == 2:    # le magasin de bonbons
        cam = boutique_(); v = Acteur(C, 'vendeur'); v.place((.42, .66, .0), -18); v.bras_bas(); Bo = m_bonbon(); bocal((0, -.06, 1.027), Bo, .105, .27, .62, n=190, rb=.0165, couv=0, seed=2); bocal((-.42, .10, 1.027), P('sucre1', (.72, .45, .06), (.9, .6, .1), 55, .3, 0, 1), .09, .26); bocal((.40, -.02, 1.027), P('sucre2', (.12, .38, .14), (.2, .5, .2), 55, .3, 0, 1), .09, .26); G = [ball((0, 0, 0), .0165, Bo, None, 16) for i in range(44)]; J = [(rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), rnd.uniform(-.35, 1.7)) for _ in G]
        v.cible('MAIN_r', (-.30, -.52, 1.42)); v.cible('COUDE_r', (-.8, -.1, 1.1)); v.doigts('r', 1.2); lab('BONBONS', (0, -.06, 1.18), 2.62, .20, -.17)
        def etat(t, u):
            for o, (x, y, a) in zip(G, J): d = t - a; z = 1.62 - 1.6 * d * d if d > 0 else 9; zf = 1.205; o.hide_render = d < 0 or z < zf - .5; o.location = (x, -.06 + y, max(z, zf + .012 * math.sin(a * 40)))
            v.vit(t); v.cligne(t, (.8,)); v.rot('head', x=16); v.rot('neck_01', x=8); look(cam, mixv((-.52, -.92, 1.34), (-.26, -.66, 1.36), ease(u)), (.03, .0, 1.21), 30, 5)
    elif n in (3, 4, 5):    # la table et ses quatre objets
        cam = atelier_(); ba = bassine(.17, .10); ba.location = (-.42, .02, Zt); ai = [aimant((x, y, Zt + .010), (0, 0, r), 1.25) for x, y, r in ((-.10, -.10, .3), (-.02, .03, 2.0), (.07, -.13, 4.4), (.10, .06, 5.6))]; bo = bonbon(.0115, (.265, -.13, Zt + .0115)); ca = capote_roulee((.375, -.135, Zt), .019)
        outils = [cyl((-.10, .27, Zt + .012), (.18, .24, Zt + .012), .011, M('wood')), box((.23, .235, Zt + .016), (.03, .11, .03), M('steel'), (0, 0, -.1))]
        if n == 3:
            lab('SCHÜSSEL', (-.42, -.10, Zt + .09), 5.5, .06, -.17, off=6.36); lab('MAGNETE', (.0, -.06, Zt + .02), 6.5, -.02, -.20)
            def etat(t, u): q = ease((t - 1.75) / 1.15) * .88 + .12 * ease(t / 3.1); look(cam, mixv((-.92, -.72, 1.42), (-.02, -.70, 1.30), q), mixv((-.44, .05, .98), (.02, -.02, .95), q), 34, 5)
        elif n == 4:
            lab('BONBON', tuple(bo.location + Vector((0, 0, .008))), 7.28, -.16, -.13); lab('KONDOM', (.375, -.14, Zt + .008), 8.42, .10, .16)
            def etat(t, u): q = ease(u); bo.rotation_euler = (0, t * .8, 0); look(cam, mixv((.12, -.50, 1.16), (.27, -.44, 1.10), q), mixv((.26, -.10, .935), (.325, -.125, .925), q), 40, 4)
        else:
            lab('?', (.375, -.135, Zt + .012), 9.5, .0, -.19)
            def etat(t, u): a = math.radians(-110 + 50 * ease(u)); r = lerp(.24, .15, ease(u)); look(cam, (.375 + r * math.cos(a), -.135 + r * math.sin(a), Zt + lerp(.13, .10, u)), (.372, -.135, Zt + .005), 40, 5)
    elif n == 7:    # Angleterre 1939
        ouvre(C, 'village'); sky('jour', (-4, -3, 3.6)); cam = camera(); ca = caravane(); ca.location = (2.6, 7.4, .04); ca.rotation_euler = (0, 0, math.radians(-24)); a = Acteur(C, 'clarke'); b = Acteur(C, 'macrae'); A = [avion() for _ in range(5)]; lab('ENGLAND', (-2.5, 10.4, 3.7), 13.4, .02, -.13, 'b', 14.5)
        def etat(t, u):
            d = a.va(t, 'normale', 1, .1); a.place((-.55, 6.3 - d, .05), 0); d = b.va(t, 'normale', 1, .6); b.place((.40, 6.6 - d, .05), 0); up = ease((t - 1.5) / .5)
            for o, h, k in ((a, -20, 1), (b, 24, -1)): o.rot('head', x=-15 * up, y=(1 - up) * h); o.rot('neck_01', x=-8 * up)
            for i, o in enumerate(A): j = (0, -1, 1, -2, 2)[i]; o.location = (-6 + j * 17, 175 + abs(j) * 15 - 62 * t, 42 + 2 * math.sin(i)); o.rotation_euler = (0, .03 * math.sin(t + i), 0)
            look(cam, mixv((.3, -.6, 1.30), (.05, -.1, 1.35), ease(u)), mixv((-.1, 9, 1.9), (-.2, 9, 3.6), ease((t - 1.2) / 1.2)), 30)
    elif n == 8:    # les deux inventeurs
        cam = atelier_(); light('AREA', (.2, .5, 2.3), (0, -1, 1.4), 42, (1, .90, .74), 1.0); a = Acteur(C, 'clarke', (-.29, -.86, 0), 172); b = Acteur(C, 'macrae', (.33, -.90, 0), 192); ba = bassine(.17, .10); ba.parent = a.rig; [aimant((x, y, Zt + .01), (0, 0, r), 1.25) for x, y, r in ((.32, .05, .4), (.18, .18, 2))]; box((.55, -.28, Zt + .006), (.16, .22, .012), P('papier', (.62, .56, .42), (.75, .70, .56), 4, .9, 0, 0), (0, 0, .2)); lab('BASTLER', (-.29, -.86, 1.86), 15.4, -.04, -.10, 'v', 16.4); lab('JOURNALIST', (.33, -.90, 1.86), 16.5, .02, -.10, 'v', 17.4); lab('BOMBE', lambda t: tuple(a.rig.matrix_world @ ba.location + Vector((0, 0, .06))), 17.5, .16, .13, 'r')
        def etat(t, u):
            a.vit(t); b.vit(t, 1, .4); a.cligne(t, (.9, 2.3)); b.cligne(t, (.5, 1.9)); c = (0, -.40, 1.22 + .05 * ease((t - 1.9) / .5)); ba.location = (c[0], c[1], c[2] - .03); ba.rotation_euler = (math.radians(-22 + 5 * math.sin(t * 2)), 0, 0); tient(a, c, .165); b.bras_bas(); b.cible('MAIN_r', (-.16, -.42, 1.02)); b.cible('COUDE_r', (-.8, 0, .9)); w = ease((t - .7) / .6); b.cible('MAIN_l', mixv((.27, -.06, .86), (.10, -.36, 1.42), w)); b.cible('COUDE_l', (.7, .0, 1.0)); b.rot('hand_l', x=-20 * w); a.rot('head', x=16 - 14 * ease((t - 1.5) / .5), y=-14 * ease((t - 1.5) / .5)); b.rot('head', x=12, y=26 * ease(t / .7)); look(cam, mixv((.52, .60, 1.70), (.20, .55, 1.62), ease(u)), mixv((-.03, -.9, 1.42), (.0, -.9, 1.40), ease(u)), 22)
    elif n in (9, 13, 26):      # sous l'eau contre la coque
        cam, eau, fin = dessous_(14); a = Acteur(C, 'nageur'); mi = mine(.15); mi.rotation_euler = (0, math.radians(-90), 0); bl = bulles(16, (-.9, -.5, -.15, .15, -1.3, .1), (.006, .02), 7)
        if n == 9:
            tc = 1.48; lab('MINE', lambda t: tuple(mi.location), 18.6, -.02, -.17, 'v')
            def etat(t, u):
                eau(t); bl(t); k = ease(t / tc); x = lerp(-1.35, -.012, k * k if t < tc else 1); zc = -1.45; mi.location = (x, 0, zc); rec = ease((t - tc - .12) / .5); oriente(a, (x - .72 - .25 * rec, 0, zc - .03), (1, 0, .05), (0, 0, -1)); battement(a, t, 40, 1.6); a.rig.location.z += .02 * math.sin(t * 5); bpy.context.view_layer.update(); inv = a.rig.matrix_world.inverted(); L_ = inv @ (mi.matrix_basis @ Vector((0, 0, .06)))
                for sd, s_ in (('l', 1), ('r', -1)): p = L_ + Vector((s_ * .175, .0, -.02)); q = Vector((s_ * .33, -.22, 1.72)); a.cible('MAIN_' + sd, p.lerp(q, rec)); a.cible('COUDE_' + sd, (s_ * 1.1, .3, 1.1)); a.doigts(sd, .55 * (1 - rec) + .1)
                look(cam, mixv((-2.75, -3.0, -1.10), (-2.25, -2.35, -1.35), ease(u)), mixv((-1.25, 0, -1.40), (-.80, 0, -1.42), ease(u)), 30)
        elif n == 13:
            tb = 29.12 - t0; mi.location = (-.012, 0, -1.45); B = Boum((-.25, 0, -1.45), tb, 4.2, eau=(.62, .93, .96), feu=.7, sousleau=True, force=1.0); lab('DU', lambda t: (-.72, .1, -1.25), 27.04, -.10, -.15, 'v', 29.0); lab('BOMBE', (-.06, 0, -1.45), 28.0, -.05, .17, 'r', 29.1); lab('?', (-1.1, 0, -1.2), 29.95, 0, 0, 'v')
            def etat(t, u):
                eau(t); bl(t); oriente(a, (-.95 + .05 * math.sin(t), .10, -1.38 + .03 * math.sin(t * 2)), (.98, 0, .18), (0, -.25, -1)); battement(a, t, 40, 1.0); w = math.sin(t * 4)
                for sd, s_ in (('l', 1), ('r', -1)): a.cible('MAIN_' + sd, (s_ * (.42 + .16 * w), -.20 + .14 * w, 1.55)); a.cible('COUDE_' + sd, (s_ * 1.1, .4, 1.1)); a.doigts(sd, .2)
                k = B.etat(t); [setattr(o, 'hide_render', t > tb + .06) for o in a.o if o.type == 'MESH']; [setattr(o, 'hide_render', t > tb + .06) for o in [mi] + list(mi.children_recursive)]; s = .06 * k * math.sin(t * 70); look(cam, mixv((-2.2, -2.3, -1.25), (-1.75, -1.95, -1.35), ease(u)), (-.62 + s, 0, -1.36 + s), 30, 0, 4 * s * 10)
        else:
            lab('SCHIFF', (0, 1.5, -1.0), 68.5, .0, -.16, 'v'); lab('UHR', lambda t: tuple(mi.location + Vector((-.17, 0, 0))), 67.5, -.05, .15, 'v', 68.35)
            def etat(t, u):
                eau(t); bl(t); x = lerp(-3.9, -.95, ease(u) * .5 + u * .5); zc = -1.5; mi.location = (x, 0, zc); oriente(a, (x - .72, 0, zc - .03), (1, 0, .05), (0, 0, -1)); battement(a, t, 40, 1.7); bpy.context.view_layer.update(); inv = a.rig.matrix_world.inverted(); L_ = inv @ (mi.matrix_basis @ Vector((0, 0, .06)))
                for sd, s_ in (('l', 1), ('r', -1)): a.cible('MAIN_' + sd, L_ + Vector((s_ * .175, 0, -.02))); a.cible('COUDE_' + sd, (s_ * 1.1, .3, 1.1)); a.doigts(sd, .55)
                look(cam, (x - lerp(1.2, 1.9, u), -2.75 + .35 * u, -1.0 - .25 * u), (x + lerp(-.45, -.2, u), 0, -1.42), 27)
        fin()
    elif n in (10, 11):     # les aimants, puis l'acier
        cam = atelier_()
        if n == 10:
            ba = bassine(.17, .10); ba.location = (0, 0, Zt); A = [(aimant((0, 0, 0), s=1.35), i * math.pi / 4 + .35, .15 + i * .24) for i in range(8)]; ordre = [0, 3, 6, 1, 4, 7, 2, 5]; lab('MAGNETE', (.15, -.13, Zt + .11), 21.8, .08, .17, 'v')
            def etat(t, u):
                for i, (o, a, _) in enumerate(A): ta = .25 + ordre[i] * .25; q = max(0, 1 - max(0, t - ta + .22) / .22); d = 1 + 1.6 * q * q; r = .180 + .058; o.location = (math.cos(a) * r * d, math.sin(a) * r * d, Zt + .100 + .28 * q * q + .012); o.rotation_euler = (q * 2.4, 0, a + math.pi / 2); o.scale = (1.35,) * 3; [setattr(c, 'hide_render', t < ta - .22) for c in o.children]
                ba.rotation_euler = (0, 0, 0); g = math.radians(-105 + 45 * u); look(cam, (.62 * math.cos(g), .62 * math.sin(g) - .02, 1.38 - .06 * u), (0, 0, .97), 32, 5)
        else:
            pl = box((.30, -.25, 1.42), (.03, 1.0, 1.0), P('toleb', (.10, .11, .12), (.26, .27, .28), 2.2, .38, .75, .12), bev=.006); [ball((.283, -.70 + i * .30, z), .014, P('toleb', (.1, .1, .1)), seg=12) for i in range(4) for z in (.97, 1.87)]; mi = mine(.15); a = Acteur(C, 'clarke', (-.66, -.72, 0), 118); a.bras_bas(); tc = 23.42 - t0; lab('STAHL', (.28, -.45, 1.75), 23.96, -.18, -.10, 'v'); light('AREA', (-.4, -1.7, 1.9), (.2, -.3, 1.4), 24, (1, .95, .85), .7)
            def etat(t, u):
                k = min(1, t / tc); x = lerp(-.02, .284, k ** 3); s = .012 * math.exp(-max(0, t - tc) * 9) * math.sin((t - tc) * 90) if t > tc else 0; pl.location.x = .30 + s; mi.location = (x + s, -.25, 1.42); mi.rotation_euler = (0, math.radians(-90), 0); rec = ease((t - tc - .15) / .4); bpy.context.view_layer.update(); inv = a.rig.matrix_world.inverted(); a.vit(t); a.cligne(t, (.6,)); a.rot('spine_01', x=8); a.rot('head', x=8, y=8)
                for sd, wy in (('l', .19), ('r', -.19)): p = inv @ Vector((x - .07 - .20 * rec, -.25 + wy * (1 + .35 * rec), 1.40)); a.cible('MAIN_' + sd, p); a.cible('COUDE_' + sd, (.8 if sd == 'l' else -.8, .3, .9)); a.doigts(sd, .6 - .4 * rec)
                look(cam, mixv((-.10, -2.35, 1.70), (-.02, -1.95, 1.62), ease(u)), (-.06, -.35, 1.46), 30)
    elif n == 12:   # essai à la piscine
        ouvre(C, 'piscine'); ciel_uni((.8, .9, .95), (.6, .72, .75), (.25, .35, .38), .75, .35); cam = camera(); light('AREA', (-6, 6, 4), (0, 6, 0), 420, (.95, .98, 1), 4); light('AREA', (5, 2, 4), (0, 6, 0), 200, (1, .95, .88), 3); ve = vagues('EAU', 8, 14, 170, 0, (.03, .32, .36), .06, .62); ve[0].location = (0, 7, 0); a = Acteur(C, 'nageur'); b = Acteur(C, 'macrae', (-4.3, 8.6, .25), 38); mi = mine(.15); mi.parent = a.rig; mi.location = (0, .13, 1.12); mi.rotation_euler = (math.radians(-90), 0, 0); [setattr(x, 'parent', a.rig) for x in ()]; tore((0, .0, 1.06), .165, .012, M('leather'), parent=a.rig).scale = (1, .75, 1.6); mt = reveil(); mt.scale = (.55,) * 3; mt.parent = b.rig; b.bras_bas(); lab('MINE', lambda t: tuple(a.rig.matrix_world @ Vector((0, .24, 1.12))), 24.95, .10, -.17, 'v')
        def etat(t, u):
            ve[1](t); y = 7.2 - 1.05 * t - .10 * math.sin(6.283 * .85 * t); oriente(a, (.15, y, -.05 + .035 * math.sin(6.283 * .85 * t)), (0, -1, .10), (0, 0, -1), 1.25); brasse(a, .85 * t + .1, 60); b.vit(t); b.cligne(t, (1.2,)); b.cible('MAIN_r', (-.12, -.34, 1.34)); b.cible('COUDE_r', (-.7, 0, .9)); b.doigts('r', 1.2); b.rot('head', x=14, y=14 - 20 * u); mt.location = (-.10, -.42, 1.42); look(cam, mixv((1.9, 1.6, 1.45), (1.5, 1.5, 1.15), ease(u)), mixv((-1.7, 7.2, .55), (-1.0, 5.6, .42), ease(u)), 27)
    elif n == 14:   # une horloge sous l'eau
        cam, eau, fin = dessous_(13); r = reveil(None, .16); bl = bulles(26, (-1.25, -.75, -.25, .25, -2.2, -.2), (.006, .025), 9); lab('UHR', lambda t: tuple(r.location), 31.44, .16, -.17, 'v'); H_, M_ = N('REVEIL_H'), N('REVEIL_M')
        def etat(t, u): eau(t); bl(t); r.location = (-1.0 + .05 * math.sin(t * 1.6), 0, -.72 - .24 * t); r.rotation_euler = (.16 * math.sin(t * 1.3), .34 * math.sin(t * 1.1 + .5), .30 * math.sin(t * .9)); M_.rotation_euler = (0, t * 3.2, 0); H_.rotation_euler = (0, 1 + t * .27, 0); look(cam, (-1.12, lerp(-1.45, -1.05, ease(u)), r.location.z + .10), (r.location.x, 0, r.location.z + .03), 32, 0)
        fin()
    elif n == 15:   # le bonbon des enfants
        cam = atelier_(); bo = bonbon(.0115, (.02, -.12, Zt + .0115)); jo = caravane(); jo.scale = (.045,) * 3; jo.location = (-.12, -.20, Zt); jo.rotation_euler = (0, 0, 2.7); sa = P('sachet', (.55, .42, .26), (.72, .58, .38), 14, .9, 0, .6); s_ = tour('sac', [(.001, 0), (.045, .0), (.05, .03), (.047, .08), (.055, .105)], sa, 18, None, .001); s_.location = (.155, -.235, Zt + .052); s_.rotation_euler = (math.radians(-82), 0, .75); [bonbon(.0115, (.075 + dx, -.185 + dy, Zt + .0115)) for dx, dy in ((.0, .02), (.03, .0), (.038, .03), (.008, -.015))]; a = Acteur(C, 'clarke', (.05, -1.05, 0), 180); a.bras_bas(); ta = 1.75; lab('ANISBONBON', (.02, -.12, Zt + .02), 34.4, .0, -.18, 'v'); light('AREA', (.3, .45, 1.6), (0, -.2, .95), 9, (1, .92, .78), .5)
        def etat(t, u):
            bo.rotation_euler = (0, 0, 0); a.vit(t); a.cligne(t, (.9, 2.1)); a.rot('spine_01', x=20); a.rot('neck_01', x=10); a.rot('head', x=16); a.cible('MAIN_r', mixv((-.33, -.40, .98), (-.09, -.80, 1.03), ease((t - .9) / 1.3))); a.cible('COUDE_r', (-.9, 0, 1.1)); a.doigts('r', .9); q = ease(u); look(cam, mixv((.42, .42, 1.20), (.13, .15, 1.03), q), mixv((.03, -.16, .96), (.03, -.14, .945), q), 30, 6)
    elif n == 16:   # il fond dans l'eau
        cam = atelier_(); light('AREA', (.35, -.5, 1.35), (0, 0, 1), 7, (.8, .92, 1), .35); v = voile('verre', (.86, .95, .93), .015, .11, .03); e = voile('eauverre', (.35, .72, .82), .045, .07, .03); tour('gob', [(.001, .004), (.036, .004), (.038, .012), (.042, .125)], v, 48, None, .0015).location = (0, 0, Zt); tour('eau', [(.001, .008), (.036, .008), (.0405, .098), (.001, .098)], e, 48).location = (0, 0, Zt); bo = bonbon(.0125); R = m_fumee('sirop', (.55, .03, .02), .8, .8); F_ = []; Bu = bulles(12, (-.018, .018, -.018, .018, Zt + .02, Zt + .097), (.0006, .0016), 3)
        for i in range(26): bpy.ops.mesh.primitive_plane_add(size=2); o = bpy.context.object; o.data.materials.append(R); o.visible_shadow = False; F_.append((o, rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.random()))
        lab('ANIS', lambda t: tuple(bo.location), 36.3, .22, -.10, 'v', 37.4)
        def etat(t, u):
            Bu(t); d = t - .18; z = max(Zt + .022, Zt + .20 - 1.3 * d * d if d < .28 else Zt + .098 - .24 * (d - .28)); k = 1 - .86 * ease((t - .9) / 2.8); bo.location = (.004 * math.sin(t * 3), 0, z if d > 0 else Zt + .20); bo.scale = (k,) * 3; bo.rotation_euler = (t, t * 1.4, 0)
            for o, a, b, c in F_: q = (c + t * .30) % 1; f = ease((t - .7) / .8); o.hide_render = f <= 0; o.location = (a * .020 * q + .004 * math.sin(t * 2 + c * 9), .004 + b * .012 * q, Zt + .022 + .068 * q); r_ = .007 + .013 * q; o.scale = (r_,) * 3; o.color = (1, 1, 1, .55 * f * min(1, q * 6) * (1 - q))
            look(cam, mixv((.09, -.36, Zt + .125), (.03, -.225, Zt + .075), ease(u)), mixv((0, 0, Zt + .075), (0, 0, Zt + .043), ease(u)), 36, 6); [setattr(o, 'rotation_euler', cam.matrix_basis.to_euler()) for o, *_ in F_]
    elif n in (17, 18):     # le mécanisme en coupe
        cam = atelier_(); M_ = Mecanisme(); M_.e.location = (0, -.10, Zt + .062); box((0, -.10, Zt + .016), (.12, .05, .032), M('wood'), bev=.004); light('AREA', (.10, -.55, 1.30), (0, -.1, .98), 5, (.85, .94, 1), .25); light('AREA', (-.35, -.4, 1.15), (0, -.1, .98), 4, (1, .85, .6), .2); O = Vector(M_.e.location)
        if n == 17:
            lab('ZÜNDER', tuple(O + Vector((.050, -.006, .012))), 40.86, .06, -.18, 'r'); lab('BONBON', tuple(O + Vector((.026, -.008, -.008))), 41.76, -.10, .17, 'v')
            def etat(t, u): q = ease((t - .15) / .75); M_.etat(1, 0, 0 if t > 1 else 0); M_.b.location = Vector((.026, -.09 * (1 - q), .10 * (1 - q) ** 1.5)); M_.p.location.x += -.030 * (1 - ease((t - .75) / .2)); k = M_.p.location.x - .005; setcurve(M_.res, [(-.0785 + (k + .0785) * i / 89, math.cos(i * .62) * .0125, math.sin(i * .62) * .0125) for i in range(90)]); look(cam, tuple(O + Vector(mixv((-.10, -.30, .13), (.0, -.225, .075), ease(u)))), tuple(O + Vector((.005, 0, .002))), 33, 7)
        else:
            tt = 47.42 - t0; lab('35 MINUTEN', (0, 0, 0), 99); LAB.clear()
            def etat(t, u): k = max(0, 1 - ((t - .1) / (tt - .1)) ** 1.15) if t > .1 else 1; M_.etat(k if t < tt else 0, 0, .0004 * math.sin(t * 50) * (k < .3)); look(cam, tuple(O + Vector(mixv((.10, -.22, .085), (.045, -.125, .035), ease(u)))), tuple(O + Vector(mixv((.012, 0, .0), (.030, 0, 0), ease(u)))), 33, 7)
    elif n == 19:   # sur la plage, loin derrière lui le navire saute
        s = ouvre(C, 'plage'); sky('jour', (3, 3.5, 3.6)); cam = camera(); g = max((o for o in s.objects if o.type == 'MESH' and o.name != 'MER' and abs(o.dimensions.x - 60) < 4), key=lambda o: len(o.data.polygons)); so = globals()['sol']([g]); a = Acteur(C, 'nageur'); X, Y = -11.0, 1.8; a.place((X, Y, so(X, Y) - .02), 0); na = navire(70); na.location = (-20, -118, 0); na.rotation_euler = (0, 0, math.radians(96)); B = Boum((-22, -111, 0), 48.12 - t0, 50, force=.95); se = P('serviette', (.62, .60, .54), (.78, .76, .70), 60, .95, 0, .6); o = box((X, Y + .15, so(X, Y) + .015), (.8, 1.7, .02), se, bev=.005); disp(o, .05, .3, 4); o = tore((X, Y + .06, so(X, Y) + .66), .13, .045, se); mer = nodes(bpy.data.materials['mer'])[0]['VAGUE'].inputs['Location']; lab('35 MIN', (0, 0, 0), 99); LAB.clear(); lab('DU', lambda t: (X, Y, so(X, Y) + .95), 49.42, .14, -.14, 'v')
        def etat(t, u): mer.default_value = (t * .1, t * .22, t * .15); assis(a); a.vit(t); a.cligne(t, (.8, 2.2)); k = B.etat(t); r = ease((t - .55) / .25) - ease((t - 1.3) / .5); a.rot('head', x=-6 - 6 * r, y=0); q = ease((t - .9) / 1.6); s_ = .05 * k * math.sin(t * 60); z = so(X, Y); cam.data.clip_end = 2000; look(cam, mixv((X + .55, Y + 3.4, z + 1.35), (X + 1.15, Y + 2.3, z + 1.05), q), mixv((X - .6, Y - 12, z + 2.2 + s_), (X - .75, Y - 6.5, z + 1.15), q), 30)
    elif n == 20:   # ils achètent tout
        cam = boutique_(); v = Acteur(C, 'vendeur', (.05, .62, 0), 0); a = Acteur(C, 'clarke', (-.60, -.74, 0), 168); b = Acteur(C, 'macrae', (.62, -.80, 0), 196); Bo = m_bonbon(); [x.bras_bas() for x in (v, a, b)]; Jx = []
        for i in range(8): e = bocal((0, 0, 0), Bo, .078, .22, .78, n=70, rb=.0165, seed=i); Jx.append((e, (-.58 + .235 * (i % 5) + (.12 if i > 4 else 0), -.12 + (.0 if i < 5 else -.17), 1.027), .05 + i * .33))
        lab('ALLE', (-.1, -.1, 1.27), 51.7, -.0, -.17, 'v')
        def etat(t, u):
            for e, p, ta in Jx: q = ease((t - ta) / .38); e.location = (p[0] + .12 * (1 - q), p[1] + .50 * (1 - q), p[2] + .10 * math.sin(math.pi * q)); [setattr(c, 'hide_render', t < ta) for c in e.children_recursive]
            for x, ph in ((v, 0), (a, .3), (b, .6)): x.vit(t, 1, ph); x.cligne(t, (.7 + ph, 2.2 + ph))
            w = .5 + .5 * math.sin(t * 6.283 / .66); v.cible('MAIN_l', mixv((.24, -.36, 1.18), (.26, -.55, 1.20), w)); v.cible('MAIN_r', mixv((-.26, -.55, 1.20), (-.24, -.36, 1.18), w)); [v.cible('COUDE_' + s, (k * .8, .3, 1.0)) for s, k in (('l', 1), ('r', -1))]; v.rot('head', x=12, y=12 * math.sin(t * 2)); a.cible('MAIN_r', (-.18, -.50, 1.14)); a.cible('COUDE_r', (-.8, .2, .9)); a.rot('head', x=10, y=-12); b.cible('MAIN_l', (.16, -.46, 1.15 + .05 * w)); b.cible('COUDE_l', (.8, .2, .9)); b.rot('head', x=12, y=14); look(cam, mixv((-.55, -2.05, 2.02), (.02, -2.25, 1.96), ease(u)), mixv((-.02, -.05, 1.22), (0, 0, 1.24), ease(u)), 26)
    elif n == 21:   # la tête du vendeur
        cam = boutique_(); v = Acteur(C, 'vendeur', (0, .62, 0), 0); v.bras_bas(); light('AREA', (-.7, -.9, 1.9), (0, .6, 1.6), 16, (1, .95, .86), .6); K = P('boite', (.62, .10, .08), (.74, .16, .12), 6, .5, 0, .05); K2 = P('boitef', (.72, .66, .52), (.82, .76, .62), 6, .6, 0, 0); Bx = []
        for i in range(45): lv = i // 9; x = -.30 + .075 * (i % 9) + .01 * (lv % 2); e = empty('BT'); box((0, 0, .0225), (.068, .068, .045), K, bev=.003, parent=e); box((0, -.0345, .0225), (.068, .002, .016), K2, bev=0, parent=e); Bx.append((e, (x, .04 + rnd.uniform(-.008, .008), 1.026 + lv * .046), -.6 + i * .045))
        def etat(t, u):
            for e, p, ta in Bx: q = min(1, max(0, t - ta) / .16); e.location = (p[0], p[1], p[2] + .35 * (1 - q * q)); [setattr(c, 'hide_render', t < ta) for c in e.children]
            q = ease((t - .95) / .35); r = ease((t - 2.2) / .5); v.vit(t); v.visage(**{'eyebrows-left-up': q, 'eyebrows-right-up': q, 'opened-up': .9 * q, 'mouth-open': .55 * q * (1 - .5 * r)}); v.cligne(t, (.5, 1.75, 1.95, 2.9)); v.rot('head', x=20 - 18 * q, y=10 * math.sin(max(0, t - 2.0) * 3) * r, z=6 * r); v.rot('neck_01', x=8 - 10 * q); look(cam, mixv((-.12, -1.10, 1.55), (.0, -.80, 1.60), ease(t / 1.7)), mixv((0, .5, 1.42), (0, .55, 1.55), ease(t / 1.7)), 36, 5)
    elif n in (22, 23, 24):     # Bordeaux
        nuit = n != 24
        if n == 22: reset()
        else: ouvre(C, 'port')
        cam = camera(); sky('nuit' if nuit else 'aube', (-2, 3, 4) if n == 22 else ((-2, -3, 4) if nuit else (-4, -5, 2.6)))
        if n == 22: lune(cam, (.10, 1, .26))
        else: bpy.context.scene.world.node_tree
        ve = vagues('PRES', 60, 60, 240, 0, (.006, .035, .06) if nuit else None, .14); bpy.ops.mesh.primitive_plane_add(size=1500, location=(0, 0, -.14)); mp = sea_mat(); add(bpy.context.object, mp); nuit and setattr(bsdf(mp).inputs['Base Color'], 'default_value', (.006, .035, .06, 1)); cam.data.clip_end = 2000; K = []
        def equipage(p, rz, ph, mines=3):
            k = kayak(nom=f'KAYAK{len(K)}'); k.location = p; k.rotation_euler = (0, 0, math.radians(rz)); L = []
            for j, y in enumerate((-.55, .75)): a = Acteur(C, 'commando'); a.rig.parent = k; a.rig.location = (0, y + .08, -.72); pg = pagaie(); pg.parent = k; L.append((a, pg, ph + j * .15)); jambes(a, ((.10, -.05, .35), (.10, -.05, .35)), (.1, -1.2, .6), 0)
            for i in range(mines): m = mine(.15); m.parent = k; m.location = (0, .10 + .0 * i if i == 0 else (-1.18 if i == 1 else 1.42), .255 if i == 0 else .26); m.scale = (.85,) * 3
            K.append((k, Vector(p), rz, L)); return k
        def rame(t, v=1.55):
            for k, p, rz, L in K:
                d = v * t + .06 * math.sin(6.283 * 1.24 * t); q = p + Matrix.Rotation(math.radians(rz), 3, 'Z') @ Vector((0, -d, 0)); k.location = (q.x, q.y, .02 + .025 * math.sin(t * 2.1 + p.x)); k.rotation_euler = (.02 * math.sin(t * 1.9), .035 * math.sin(6.283 * .62 * t), math.radians(rz))
                for a, pg, ph in L: pagaye(a, pg, t, .62, ph); a.cligne(t, (1.0, 2.4))
        if n == 22:
            equipage((-.6, 8.2, 0), 6, 0, 2); equipage((2.6, 14.5, 0), 4, 1.2, 2); light('AREA', (-3.5, 1, 4), (0, 5, .6), 260, (.60, .78, 1), 3); light('AREA', (4, 12, 3), (0, 6, .5), 300, (.55, .75, 1), 3)
            def etat(t, u): ve[1](t); rame(t); look(cam, mixv((1.5, .4, .95), (1.25, .2, .80), ease(u)), mixv((-.35, 6.5, .72), (-.35, 4.2, .72), ease(u)), 32)
        elif n == 23:
            ve[0].location = (-46, -8, 0); equipage((-37.5, -2.2, 0), 262 + 0, .4, 3); lab('BORDEAUX', lambda t: (K[0][0].location.x - 5, K[0][0].location.y + 3.6, 3.4), 60.28, 0, 0, 'b', 61.1); lab('HAFTMINEN', lambda t: tuple(N('KAYAK0').matrix_world @ Vector((0, .10, .36))), 61.2, .0, -.19, 'v'); light('AREA', (-38, -9, 5), (-42, -2, .4), 420, (.60, .78, 1), 3)
            def etat(t, u): ve[1](t); rame(t, 1.7); k = K[0][0].location; q = ease((t - .9) / 1.3); look(cam, mixv((k.x + 5.2, k.y - 4.2, 1.9), (k.x - .3, k.y - 2.9, 2.35), q), mixv((k.x - 5, k.y + 3.6, 3.0), (k.x + .05, k.y + .15, .45), q), 28)
        else:
            ve[0].location = (-8, -36, 0); B1 = Boum((-24, -.6, 0), 63.18 - t0, 48, force=.9); B2 = Boum((13, -.6, 0), 63.72 - t0, 42, seed=8, force=.9)
            def etat(t, u): ve[1](t); k = max(B1.etat(t), B2.etat(t)); s = .25 * k * math.sin(t * 60); look(cam, mixv((-12, -66, 5.5), (-10, -78, 8.5), ease(u)), (-8 + s, 5, 13 + s), 26)
    elif n == 25:   # à quoi sert le latex
        cam = atelier_(); light('AREA', (.25, -.55, 1.40), (0, -.1, 1), 6, (.8, .92, 1), .3); box((0, -.10, Zt + .012), (.09, .09, .024), M('wood'), bev=.004); cyl((0, -.10, Zt + .024), (0, -.10, Zt + .066), .0145, P('laiton', (.55, .33, .08), (.8, .55, .2), 5, .28, 1, .03), 40); tore((0, -.10, Zt + .066), .0125, .0022, M('brass')); tore((0, -.10, Zt + .030), .0165, .003, M('brass')); zb = Zt + .076; bo = bonbon(.0118, (0, -.10, zb)); g = gaine(.0168, .070); G = [ball((0, 0, 0), .0021, voile('goutte', (.80, .95, 1), .12, .22, .02), None, 14) for i in range(44)]; J = [(rnd.uniform(0, 6.283), rnd.uniform(0, 1), rnd.uniform(.0, 1)) for _ in G]; lab('BONBON', (0, -.10, zb), 66.02, -.20, -.13, 'v'); lab('KONDOM', (0, -.115, Zt + .05), 65.1, .22, .10, 'v')
        def etat(t, u):
            k = lerp(.10, 1, ease((t - .25) / 1.0)); top = Zt + .0935; ap = .09 * (1 - ease(t / .3)); g.scale = (1, 1, k); g.location = (0, -.10, top - .082 * k + ap); w = ease((t - 1.15) / .2)
            for o, (a, p, q) in zip(G, J):
                d = (t - 1.2 - q * .5) % .62 if t > 1.2 + q * .5 else -1; o.hide_render = d < 0
                if d < 0: continue
                z = top + .10 - 2.2 * d * d * 1.6
                if z > top - .002: r_ = .010 * p
                else: r_ = .0188 + .012 * max(0, d - .19) * p; z = max(Zt + .03, top - .16 * (d - .175) * (1 + d))
                o.location = (math.cos(a) * r_, -.10 + math.sin(a) * r_, z); o.scale = (1, 1, 1.35)
            look(cam, mixv((.17, -.36, Zt + .19), (.07, -.285, Zt + .135), ease(u)), (0, -.10, Zt + .055), 35, 6)
    def tout(t, u):
        etat(t, u); [b.face() for b in Boum.tous]
    fondu()
    rendu(tout, i0, i1, t0, OUT, W, H, SPP, LAB, [round((t0 + D * f) * FPS) for f in (float(x) for x in sys.argv[7].split(','))] if AP else None)
