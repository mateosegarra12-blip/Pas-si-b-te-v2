"""AKTE 3D 01 : der Waldjunge (Berlin 2011). python a01_waldjunge.py <cache> <sortie> <n° plan> [W H spp] [aperçu]
Plan 1 = tirage au sort sur la carte (vidéo a01_waldjunge_intro.mp4, posée au montage)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from scene import *
from gestes import *
from objets import brume, ciel_uni, P, lum, fondu
from akte_lieux import ICI as RACINE
FPS = 24
CUTS = [0, 4.05, 5.85, 7.42, 9.1, 10.85, 12.9, 14.4, 16.4, 18.9, 21.25, 23.7, 26.85, 29.6, 32.1, 34.25, 35.7, 37.8, 40.05, 41.6, 43.6, 46.6, 48.75, 50.2, 52.45, 54.5, 56.35, 57.9, 59.2, 60.55, 62.85, 64.05, 65.95, 67.85, 70.3, 73.3, 74.9, 77.85, 79.2, 82.6]
DECORS = ['a_rathaus', 'a_wald', 'a_bureau', 'a_route', 'a_heim']
PERSOS = ['ray', 'vater', 'flic']
if __name__ == '__main__':
    C, OUT, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); W, H, SPP = (int(x) for x in (sys.argv[4:7] if len(sys.argv) > 6 else (576, 1024, 8))); AP = len(sys.argv) > 7
    if n == 1: print('plan 1 : tirage au sort, fait au montage'); sys.exit()
    t0, t1 = CUTS[n - 1], CUTS[n]; i0, i1 = round(t0 * FPS), round(t1 * FPS); LAB = []; D = t1 - t0
    def lab(txt, p, on, dx=.0, dy=-.10, coul='v', off=99): LAB.append(dict(txt=txt, p=p, on=on - t0, off=off - t0, dx=dx, dy=dy, coul=coul))
    TEX = os.path.join(RACINE, 'tex'); APRES = []      # réglages à faire une fois la scène complète
    # ------------------------------------------------------------------ outils
    def rathaus_(): ouvre(C, 'a_rathaus'); sky('nuit'); return camera()
    def wald_(ciel='aube', b=((.30, .33, .38), 75)):
        ouvre(C, 'a_wald'); sky(ciel, (-5, 3.5, 1.4) if ciel == 'aube' else None); cam = camera(); APRES.append(lambda: brume(*b)); return cam
    def bureau_(): ouvre(C, 'a_bureau'); sky('nuit'); return camera()
    def vide_():      # salle noire, un seul projecteur : l'interrogatoire
        ouvre(C, 'a_bureau')
        for o in bpy.context.scene.objects: o.hide_render = True
        ciel_uni((0, 0, 0), (0, 0, 0), (0, 0, 0), 0, .45); box((0, 0, -.05), (30, 30, .1), P('sol_v', (.018, .018, .02), (.05, .05, .055), 6, .55, 0, .2), bev=0)
        projo((0, -.5, 4.2), (0, 0, 1.0), 2600, 34); l = light('AREA', (1.6, 1.8, 2.2), (0, 0, 1.4), 60, (.55, .7, 1), 1.0, 'CONTRE'); return camera()
    def projo(p, cible, en=900, taille=35, coul=(1, .95, .86)):
        d = bpy.data.lights.new('projo', 'SPOT'); d.energy = en; d.spot_size = math.radians(taille); d.spot_blend = .35; d.color = coul; d.shadow_soft_size = .04
        o = bpy.data.objects.new('projo', d); bpy.context.scene.collection.objects.link(o); vise(o, p, cible); return o
    def vise(o, p, cible): o.location = Vector(p); o.rotation_euler = (Vector(cible) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    def monde(a, p): return tuple(a.rig.matrix_world @ Vector(p))
    def ecran(f, force=2.2):      # texte sur l'écran de l'ordinateur
        m = bpy.data.materials.new('ecr'); m.use_nodes = True; nd, l = nodes(m); b = bsdf(m); tx = nd.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(os.path.join(TEX, f)); b.inputs['Base Color'].default_value = (0, 0, 0, 1); l.new(tx.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = force
        bpy.ops.mesh.primitive_plane_add(size=1, location=(-.55, .336, 1.02), rotation=(math.radians(90), 0, 0)); o = bpy.context.object; o.scale = (.355, .27, 1); o.data.materials.append(m)
        light('AREA', (-.55, .2, 1.02), (-.55, -1, 1.0), 6, (.5, 1, .7), .3, 'LUEUR'); return o
    def carte(lon, lat):      # point de la carte d'Allemagne punaisée au mur (même projection que la roulette)
        K = math.cos(math.radians(51.2)); S = 1000 / ((15.05 - 5.85) * K); x = (lon * K - 5.85 * K) * S; y = (55.1 - lat) * S; u = (x + 60) / 1120; v = (y + 60) / 1481.7
        return (-.55 + (u - .5) * .82, 1.53, 1.62 - (v - .5) * 1.09)
    def punaise(p):
        e = empty('PUNAISE', p); ball((0, 0, 0), .016, P('punaise', (.5, .02, .02), (.8, .05, .04), 4, .3, 0, 0), e, 16); cyl((0, 0, 0), (0, .03, 0), .002, M('steel'), 6, None, e); e.scale = (0, 0, 0); return e
    def pique(e, t, ton): k = max(0, min(1, (t - ton) / .18)); s = 0 if t < ton else 1 + .5 * math.sin(k * math.pi) * (1 - k); e.scale = (s, s, s)
    def telephone(): return [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('tel')]
    def assis_chaise(a):
        a.root(-.43); a.rot('spine_01', x=4)
        for sd, k in (('l', 1), ('r', -1)): a.cible('PIED_' + sd, (k * .16, -.48, .06)); a.cible('GENOU_' + sd, (k * .25, -1.5, .9)); a.cible('MAIN_' + sd, (k * .22, -.40, .80)); a.cible('COUDE_' + sd, (k * .6, .2, .8)); a.doigts(sd, .5)
    def agenou(a, mains=(-.45, .25)):      # à genoux, les mains vers le sol devant
        a.root(-.50); a.rot('spine_01', x=24); a.rot('neck_01', x=12)
        for sd, k in (('l', 1), ('r', -1)): a.cible('PIED_' + sd, (k * .14, .45, .06)); a.cible('GENOU_' + sd, (k * .22, -1.4, .3)); a.cible('MAIN_' + sd, (k * .18, mains[0], mains[1])); a.cible('COUDE_' + sd, (k * .7, .1, .6)); a.doigts(sd, .3)
    def marche(a, t, x, y, rz, genre='lente', cad=1.0):      # avance droit devant (rz = direction du regard) depuis (x, y)
        d = a.va(t, genre, cad); r = math.radians(rz); a.place((x + d * math.sin(r), y - d * math.cos(r), 0), rz); return d
    def cache_camp():      # la tente, le feu et la tombe n'existent pas dans les plans de la police
        for o in bpy.context.scene.objects:
            if o.type not in ('MESH', 'CURVE'): continue
            c = o.matrix_world @ (sum((Vector(b) for b in o.bound_box), Vector()) / 8); q = Vector((c.x, c.y))
            if o.type in ('MESH', 'CURVE') and o.name != 'SOL' and ((q - Vector((0, 10.15))).length < 2.0 or (q - Vector((2.3, 8.2))).length < .8 or (q - Vector((-3.6, 13))).length < 1.7 or o.name.startswith(('TENTE', 'ENTREE', 'TOMBE'))): o.hide_render = True
    def faisceau():      # rayon de lumière visible dans la brume
        m = bpy.data.materials.new('faisceau'); m.use_nodes = True; nd, l = nodes(m); out = next(x for x in nd if x.type == 'OUTPUT_MATERIAL'); em = nd.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, .93, .78, 1); em.inputs[1].default_value = .9
        tr = nd.new('ShaderNodeBsdfTransparent'); mx = nd.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .022; l.new(tr.outputs[0], mx.inputs[1]); l.new(em.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0]); m['brume'] = 1
        bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=.45, radius2=.01, depth=1, location=(0, 0, -.5)); o = bpy.context.object; o.data.transform(Matrix.Translation((0, 0, -.5))); o.location = (0, 0, 0); o.data.materials.append(m); o.visible_shadow = False; return o
    def torche(a, t, cible):      # lampe torche tenue devant soi
        a.cible('MAIN_r', (-.20, -.42, 1.12)); a.cible('COUDE_r', (-.6, .1, .9)); a.doigts('r', 1.2); p = monde(a, (-.20, -.50, 1.12)); vise(a.T, p, cible)
        if not hasattr(a, 'B'): a.B = faisceau()
        vise(a.B, p, cible); L = (Vector(cible) - Vector(p)).length; a.B.scale = (L * .17, L * .17, L)
    # ------------------------------------------------------------------ plans
    if n in (2, 39):      # le Rote Rathaus, la nuit
        cam = rathaus_()
        if n == 2:
            lab('ROTES RATHAUS', (0, 14.4, 33.6), 4.75, 0, .08)
            def etat(t, u): q = ease(u); look(cam, mixv((0, -24, 1.2), (0, -17, 2.6), q), mixv((0, 12, 9), (0, 14, 21), q), 24)
        else:
            a = Acteur(C, 'ray', (0, 10.55, .6), 180); a.bras_bas()
            def etat(t, u): a.vit(t); q = ease(u); look(cam, mixv((0, -9, 1.5), (0, -3.5, 4.5), q), mixv((0, 11, 3), (0, 14.4, 30), q), lerp(26, 34, q))
    elif n in (3, 4, 38):      # le garçon devant la porte
        cam = rathaus_(); a = Acteur(C, 'ray', (0, 10.55, .6), 180); a.bras_bas()
        if n == 3:
            lab('EIN JUNGE', (0, 10.55, 2.35), 6.05, 0, -.08)
            def etat(t, u): a.vit(t); a.rot('head', y=8 * ease((t - .9) / .5)); q = ease(u); look(cam, mixv((1.4, 3.6, 1.5), (.6, 7.4, 1.6), q), (0, 11, 1.55), 32)
        elif n == 4:
            light('AREA', (1.6, 9.2, 2.4), (0, 10.55, 1.4), 40, (1, .8, .6), 1.0, 'PORTE')
            def etat(t, u): a.vit(t); a.rot('head', y=-25 * ease((t - .5) / .6), x=-6); q = ease(u); look(cam, mixv((2.7, 9.1, 1.5), (2.3, 9.5, 1.55), q), (0, 10.55, 1.38), 40)
        else:
            def etat(t, u): a.vit(t); q = ease(u); look(cam, mixv((.4, 7.2, 1.5), (.2, -.5, 1.3), q), (0, 11, 1.9), 30)
    elif n in (5, 7):      # au commissariat : il parle anglais
        cam = bureau_(); f = Acteur(C, 'flic', (0, -.45, 0), 180); assis_chaise(f); a = Acteur(C, 'ray', (1.1, -.15, 0), -90); a.bras_bas()
        light('AREA', (1.6, -1.4, 2.4), (1.1, -.15, 1.4), 30, (1, .85, .7), .8, 'CLE')
        if n == 5:
            lab('ENGLISCH', (1.1, -.15, 1.72), 9.4, 0, -.10)
            def etat(t, u): a.vit(t); f.vit(t, .6); f.rot('neck_01', y=-25); f.rot('head', y=-20); a.cligne(t, (.7,)); q = ease(u); look(cam, mixv((-.5, -1.3, 1.36), (-.38, -1.12, 1.34), q), (1.1, -.15, 1.45), 35)
        else:
            def etat(t, u): a.vit(t); f.vit(t, .6); f.rot('neck_01', y=-28); f.rot('head', y=-22, x=-4); f.cligne(t, (.9,)); q = ease(u); look(cam, mixv((1.85, .1, 1.62), (1.65, -.05, 1.58), q), (0, -.45, 1.18), 38)
    elif n in (6, 23):      # la photo au tableau
        cam = bureau_(); light('AREA', (.9, .6, 2.4), (.62, 1.55, 1.75), 14, (1, .9, .75), .5, 'PHOTO_L')
        if n == 6:
            lab('RAY, 17?', (.62, 1.55, 1.98), 11.55, 0, -.06)
            def etat(t, u): q = ease(u); look(cam, mixv((.62, .55, 1.80), (.62, 1.05, 1.79), q), (.62, 1.55, 1.77), 40)
        else:
            lab('?', (.62, 1.55, 1.80), 48.85, 0, -.14, 'r')
            def etat(t, u): q = ease(u); look(cam, mixv((.2, .9, 1.6), (.48, 1.12, 1.74), q), (.62, 1.55, 1.78), 42, 0, -4 + 4 * q)
    elif n in (8, 18, 29):      # la carte d'Allemagne punaisée au mur
        cam = bureau_(); light('AREA', (-.4, .7, 2.3), (-.55, 1.55, 1.6), 16, (1, .92, .8), .7, 'CARTE_L')
        if n == 8:
            lab('BERLIN', carte(13.4, 52.52), 14.65, 0, -.08); b = punaise(carte(13.4, 52.52))
            def etat(t, u): pique(b, t, .2); q = ease(u); c = mixv(carte(11.5, 53.8), carte(12.4, 51.6), q); look(cam, (c[0], c[1] - .62, c[2]), c, 32)
        elif n == 18:
            P1, P2 = carte(12.6, 50.25), carte(13.0, 47.75); b1, b2 = punaise(P1), punaise(P2); lab('TSCHECHIEN', P1, 38.75, .02, -.07); lab('ÖSTERREICH', P2, 39.45, 0, -.07)
            def etat(t, u): pique(b1, t, 38.75 - t0); pique(b2, t, 39.45 - t0); q = ease(u); c = mixv(carte(12.3, 50.2), carte(12.5, 48.9), q); look(cam, (c[0] + .03, c[1] - .70, c[2]), c, 34)
        else:
            P1 = carte(6.9, 52.25); b1 = punaise(P1); lab('NIEDERLANDE', P1, 59.8, .06, -.07)
            def etat(t, u): pique(b1, t, 59.8 - t0); q = ease(u); c = mixv(carte(9.5, 52.4), carte(7.6, 52.2), q); look(cam, (c[0], c[1] - .62, c[2]), c, 34)
    elif n in (9, 10, 33, 34):      # la clairière : la tente, le feu, la tombe
        cam = wald_(); light('AREA', (5, 4, 4), (0, 9.5, .8), 120, (1, .75, .55), 3, 'FILL')
        if n == 9:
            a = Acteur(C, 'ray', (1.55, 7.35, 0), 140); v = Acteur(C, 'vater', (3.1, 7.55, 0), 215); a.bras_bas(); v.bras_bas(); lab('RAY', (1.55, 7.35, 1.75), 16.55, 0, -.06); lab('VATER', (3.1, 7.55, 1.95), 17.7, 0, -.06)
            def etat(t, u): a.vit(t); v.vit(t, 1, .3); v.rot('head', y=12); q = ease(u); look(cam, mixv((5.8, 1.2, 2.6), (4.5, 3.4, 1.8), q), mixv((1.9, 8.2, 1.2), (2.1, 7.9, 1.05), q), 30)
        elif n == 10:
            T = [('KEIN STROM', 18.95, 19.7), ('KEINE SCHULE', 19.72, 20.42), ('NIEMAND', 20.5, 99)]
            for (tx, on, off), p in zip(T, ((0, 8.95, 1.2), (.4, 9.6, 1.4), (-.3, 10.4, 1.4))): lab(tx, p, on, 0, -.10, 'v', off)
            def etat(t, u): q = ease(u); a_ = math.radians(lerp(-48, -14, q)); look(cam, (4.6 * math.sin(a_), 10.15 - 4.6 * math.cos(a_), 1.25), (0, 10.0, .6), 30)
        elif n == 33:
            for o in bpy.context.scene.objects:
                if o.type == 'MESH' and (o.name.startswith('TOMBE') or (Vector(o.location) - Vector((-3.6, 13, 0))).length < 1.7 and o.name != 'SOL'): o.hide_render = True
            def etat(t, u): q = ease(u); look(cam, mixv((-1.2, 9.8, 1.0), (-2.2, 10.6, 1.4), q), (-3.6, 13.2, .1), 30)
        else:
            te = [o for o in bpy.context.scene.objects if o.name.startswith(('TENTE', 'ENTREE'))]
            for o in te: bpy.context.view_layer.update(); mw = o.matrix_world.copy(); o.data.transform(mw); o.matrix_world = Matrix.Identity(4)      # pivot au sol pour l'écraser
            def etat(t, u):
                k = ease((t - (68.62 - t0)) / .35)
                for o in te: o.scale = (1, 1, max(.02, 1 - k))
                q = ease(u); look(cam, mixv((3.4, 5.4, 1.3), (2.6, 6.2, 1.1), q), (0, 10.1, .55), 30)
    elif n == 11:      # le père est tombé
        cam = wald_(); v = Acteur(C, 'vater'); oriente(v, (-2, 3, .14), (1, .35, 0), (0, 0, 1)); v.bras_bas(); a = Acteur(C, 'ray', (-1.75, 2.15, 0), -20); agenou(a)
        light('AREA', (-4, 0, 4), (-2, 3, 0), 60, (1, .8, .6), 2, 'FILL'); lab('GESTÜRZT', (-2, 3, .35), 22.42, 0, -.08)
        def etat(t, u): a.vit(t, .7); q = ease(u); look(cam, mixv((-2.6, .6, 5.0), (-2.4, 1.2, 3.6), q), (-1.9, 2.8, .1), 30)
    elif n == 12:      # la tombe, puis la forêt vue d'en haut
        cam = wald_(); a = Acteur(C, 'ray', (-2.55, 12.9, 0), -90); agenou(a, (-.5, .22)); lab('GRAB', (-3.6, 13, .35), 24.3, 0, -.06, 'v', 25.9)
        def etat(t, u): a.vit(t, .7); q = ease(u) ** 1.4; look(cam, mixv((-1.0, 10.2, .65), (-1.8, 4.5, 14), q), mixv((-3.4, 13, .3), (-3, 15, 0), q), lerp(28, 22, q))
    elif n == 13:      # deux semaines à pied jusqu'à Berlin
        ouvre(C, 'a_route'); sky('aube', (2, 9, 1.0)); cam = camera(); a = Acteur(C, 'ray'); lab('BERLIN', (4.2, 30, 2.65), 29.0, 0, -.06)
        def etat(t, u): d = marche(a, t, .9, 12, 180, 'normale'); q = ease(u); look(cam, (1.4, 5.5 + d * .85, 1.55), (.9, 32, 1.4), 35)
    elif n in (14, 15, 19, 27, 30):      # l'écran de l'ordinateur
        cam = bureau_(); ecran(dict(zip((14, 15, 19, 27, 30), ('ecran_protokoll.png', 'ecran_vorname.png', 'ecran_treffer.png', 'ecran_gesucht.png', 'ecran_klasse.png')))[n])
        A, B = {14: ((-.25, -.65, 1.28), (-.52, -.08, 1.08)), 15: ((-1.15, -.25, 1.22), (-.92, -.02, 1.1)), 19: ((-.55, -.45, 1.05), (-.55, -.02, 1.03)), 27: ((-.3, -.55, 1.12), (-.5, -.12, 1.05)), 30: ((-.8, -.38, 1.16), (-.6, -.06, 1.05))}[n]
        def etat(t, u): q = ease(u); look(cam, mixv(A, B, q), (-.55, .34, 1.02), 38)
    elif n in (16, 17):      # la police fouille la forêt, la nuit
        cam = wald_('nuit', ((.02, .03, .06), 45)); lune(cam); cache_camp()
        if n == 16:
            f1 = Acteur(C, 'flic'); f2 = Acteur(C, 'flic'); f1.T = projo((0, 0, 0), (0, 0, -1), 700, 30); f2.T = projo((0, 0, 0), (0, 0, -1), 700, 30); lab('POLIZEI', lambda t: monde(f1, (0, 0, 2.0)), 34.5, 0, -.06)
            def etat(t, u):
                marche(f1, t, -1.3, 16, 0, 'prudente', .9); marche(f2, t, 1.4, 17.5, 0, 'prudente', .9); torche(f1, t, (-1.3 + 1.5 * math.sin(t * 1.3), 9, 0)); torche(f2, t, (1.4 - 1.2 * math.sin(t * 1.1), 10, 0))
                q = ease(u); look(cam, mixv((.6, 6.0, 1.4), (.5, 7.0, 1.35), q), (0, 15, 1.2), 30)
        else:
            f1 = Acteur(C, 'flic'); f1.T = projo((0, 0, 0), (0, 0, -1), 900, 26); cib = lambda t: (1.0 + 1.6 * math.sin(t * .9 - .6), 13.2, .05); lab('SPUR?', lambda t: cib(t), 37.0, 0, -.08)
            def etat(t, u): marche(f1, t, 1.0, 9, 180, 'prudente', .7); f1.rot('spine_01', x=14); torche(f1, t, cib(t)); q = ease(u); look(cam, mixv((2.4, 6.4, 1.1), (2.1, 7.4, 1.25), q), (1.0, 13, .5), 30)
    elif n in (20, 28):      # le téléphone : il ne sonne pas... puis il sonne
        cam = bureau_(); tel = telephone(); base = {o: o.location.copy() for o in tel}
        if n == 20:
            lab('NIEMAND', (-.1, .05, .86), 41.72, 0, -.08)
            def etat(t, u): q = ease(u); look(cam, mixv((.28, -.42, 1.08), (.12, -.26, .98), q), (-.1, .05, .8), 40)
        else:
            lab('HINWEIS', (-.1, .05, .86), 58.9, 0, -.08)
            def etat(t, u):
                for o in tel: o.location = base[o] + Vector((.003 * math.sin(t * 160), .002 * math.cos(t * 130), .003 * abs(math.sin(t * 90))))
                q = ease(u); look(cam, mixv((-.35, -.35, 1.05), (-.22, -.2, .97), q), (-.1, .05, .81), 42, 0, 3 * math.sin(t * 2))
    elif n in (21, 22, 31, 32):      # sous le projecteur
        cam = vide_(); a = Acteur(C, 'ray', (0, 0, 0), 0); a.bras_bas()
        if n == 21:
            def etat(t, u): a.vit(t); a.cligne(t, (1.2, 2.5)); q = ease(u); r = math.radians(lerp(-28, 8, q)); look(cam, (3.3 * math.sin(r), -3.3 * math.cos(r), 1.45), (0, 0, 1.15), 40)
        elif n == 22:
            def etat(t, u): a.vit(t); q = ease(u); look(cam, mixv((.45, -1.25, .22), (.3, -1.7, 1.45), q), mixv((0, 0, .08), (0, 0, 1.35), q), 35)
        elif n == 31:
            light('AREA', (-1.6, .8, 1.8), (0, 0, 1.5), 50, (1, .15, .1), .8, 'ROUGE')
            def etat(t, u): a.vit(t); a.cligne(t, (.5,)); q = ease(u); look(cam, mixv((.9, -1.4, 1.5), (.6, -1.05, 1.48), q), (0, 0, 1.42), 45)
        else:
            def etat(t, u): a.vit(t); a.rot('head', y=-8); q = ease(u); look(cam, mixv((-1.9, -.6, 1.45), (-1.6, -.3, 1.48), q), (0, 0, 1.3), 42)
    elif n == 24:      # le foyer pour jeunes
        ouvre(C, 'a_heim'); sky('aube', (-4, -3, 1.2)); cam = camera(); a = Acteur(C, 'ray'); lab('HEIM', (0, 7.9, 2.9), 51.5, 0, -.06)
        def etat(t, u): marche(a, t, -.2, 2.2, 180, 'lente'); q = ease(u); look(cam, mixv((-5.5, -5.5, 1.6), (-2.6, -3.2, 1.8), q), (0, 7.5, 3.0), 26)
    elif n == 25:      # les dossiers : l'argent de l'État
        cam = bureau_()
        def etat(t, u): q = ease(u); look(cam, mixv((.32, .02, 1.8), (.3, .08, 1.45), q), (.3, .11, .8), 35, 0, lerp(-8, 4, q))
    elif n == 26:      # juin 2012 : le tableau de l'enquête
        cam = bureau_()
        def etat(t, u): q = ease(u); look(cam, mixv((0, -1.3, 1.6), (.05, -.75, 1.62), q), (0, 1.6, 1.62), 30)
    elif n == 35:      # la réponse : propre, bien coiffé, des chaussures neuves
        cam = wald_(); cache_camp(); a = Acteur(C, 'ray', (0, 4.2, 0), 0); a.bras_bas(); light('AREA', (1.5, 1.5, 3), (0, 4.2, 1), 80, (1, .85, .7), 1.5, 'CLE')
        lab('SAUBERE SCHUHE', (0, 4.1, .08), 71.4, 0, -.22); lab('FRISUR', (0, 4.2, 1.6), 72.3, 0, -.06)
        def etat(t, u): a.vit(t); a.cligne(t, (1.3,)); q = ease(u); r = math.radians(lerp(25, -10, q)); look(cam, (3.4 * math.sin(r), 4.2 - 3.4 * math.cos(r), lerp(.7, 1.3, q)), (0, 4.2, lerp(.55, .95, q)), 32)
    elif n == 36:      # les enquêteurs doutent
        cam = bureau_(); f = Acteur(C, 'flic', (0, -.45, 0), 180); assis_chaise(f); f.rot('head', x=-12); lab('ZWEIFEL', (.62, 1.55, 1.98), 74.0, 0, -.06, 'r')
        def etat(t, u): f.vit(t, .6); q = ease(u); look(cam, mixv((-.3, -1.8, 1.55), (-.1, -1.3, 1.5), q), (.2, 1.6, 1.6), 30)
    elif n == 37:      # pourquoi ? il repart dans la forêt
        cam = wald_('nuit', ((.03, .04, .07), 30)); lune(cam); cache_camp(); a = Acteur(C, 'ray'); light('AREA', (0, 2, 3), (0, 9, 1), 40, (.5, .6, 1), 3, 'LUNE_L'); lab('?', lambda t: monde(a, (0, 0, 2.0)), 75.6, 0, -.05, 'r', 77.0)
        def etat(t, u): marche(a, t, -.4, 6.5, 172, 'lente', .85); q = ease(u); look(cam, mixv((.4, 2.2, 1.6), (.2, 3.4, 1.5), q), (-.4, 14, 1.2), 30)
    def tout(t, u): etat(t, u)
    for f_ in APRES: f_()
    fondu()
    rendu(tout, i0, i1, t0, OUT, W, H, SPP, LAB, [round((t0 + D * f) * FPS) for f in (float(x) for x in sys.argv[7].split(','))] if AP else None)
