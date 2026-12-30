"""Décors de la série AKTE (true crime allemand) : python akte_lieux.py <cache> a_rathaus|a_wald|a_bureau|a_route|a_heim
Chaque décor est construit une fois puis gardé dans le cache (.blend). Repères donnés en tête de chaque fonction."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lieux import *
ICI = os.path.dirname(os.path.abspath(__file__))

# ---------------------------------------------------------------- matières
def m_pave(): return m_brique('pave', (.055, .055, .06), (.13, .125, .125), (.03, .03, .03), 1.0, .22, .14, .012, .55, 'XY', .6)
def m_rouge(): return m_brique('brique_rouge', (.26, .055, .035), (.42, .11, .065), (.30, .27, .24), 1.0, .24, .075, .009, .85, 'XZ', .35)
def m_crepi(c=(.42, .40, .36)): return P('crepi', tuple(x * .7 for x in c), c, 14, .9, 0, .35)
def m_image(nom, fichier, rug=.7, lumi=0):
    """Matière avec une image (dans tex/), emballée dans le .blend."""
    m = bpy.data.materials.get(nom)
    if m: return m
    m = bpy.data.materials.new(nom); m.use_nodes = True; n, l = nodes(m); b = bsdf(m); t = n.new('ShaderNodeTexImage'); im = bpy.data.images.load(os.path.join(ICI, 'tex', fichier)); im.pack(); t.image = im
    l.new(t.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rug
    if lumi: l.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = lumi
    return m
def plan_img(nom, fichier, p, w, h, rot=(math.radians(90), 0, 0), parent=None, rug=.7):
    bpy.ops.mesh.primitive_plane_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = (w, h, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.name = nom; add(o, m_image(nom, fichier, rug), False); o.parent = parent; return o
def lampadaire(p, h=4.2, coul=(1, .62, .28), f=420, nom='LAMPADAIRE'):
    x, y, z = p; st = P('fonte', (.02, .022, .024), (.06, .065, .07), 8, .45, .7, .1); cyl((x, y, z), (x, y, z + h), .06, st, 12); cyl((x, y, z + h), (x, y + .5, z + h + .1), .035, st, 8)
    tour('tete', [(.02, .25), (.20, .05), (.22, 0)], st, 24).location = (x, y + .55, z + h - .05); ball((x, y + .55, z + h - .08), .09, lum('sodium', coul, 22), seg=12)
    l = light('POINT', (x, y + .55, z + h - .35), (x, y + .55, 0), f, coul, .25, nom); return l
def sapin(seed, h=14):
    """Épicéa : tronc + étages de cônes, déformés. Renvoie un objet unique (maillage réutilisable)."""
    rnd = random.Random(seed); L = [cyl((0, 0, 0), (0, 0, h * .9), h * .018, P('ecorce_s', (.03, .022, .016), (.11, .08, .06), 6, .95, 0, .8, (3, 3, .4)), 8, h * .008)]
    ai = P('aiguilles', (.006, .018, .008), (.025, .05, .022), 9, .95, 0, .9); n = 7
    for i in range(n):
        u = i / n; r = h * .19 * (1 - u) ** .9 + .25; z0 = h * (.18 + .76 * u); bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=r, radius2=0, depth=h * .26, location=(rnd.uniform(-.1, .1), rnd.uniform(-.1, .1), z0 + h * .1)); o = bpy.context.object; add(o, ai, True); disp(o, r * .25, r * .6, 1); L.append(o)
    bake_all(); o = join(L, f'SAPIN{seed}'); return o
def caillou(p, r, seed=0, m=None, sc=(1, 1, .6)):
    o = ball(p, r, m or P('roche', (.10, .10, .095), (.30, .29, .27), 5, .9, 0, .8), seg=14, scale=sc); disp(o, r * .35, r * 1.5, 1, True); return o

# ---------------------------------------------------------------- décors
def a_rathaus():      # place pavée z=0 ; façade de l'hôtel de ville en y=12 (x -20..20), porte en (0,12), tour au centre ; nuit
    sol(-60, 60, -40, 60, 0, m_pave(), .2); br = m_rouge(); dk = P('vitre_n', (.006, .008, .012), (.02, .025, .03), 4, .15, .3, 0); co = P('corniche', (.22, .18, .14), (.38, .32, .26), 8, .8, 0, .3)
    box((0, 22, 7.5), (40, 20, 15), br, bev=0); box((0, 11.9, 15.2), (40.6, .5, .5), co); box((0, 11.9, 5.0), (40.4, .35, .3), co); box((0, 11.9, .35), (40.4, .4, .7), co)
    rnd = random.Random(3)
    for r, z in ((0, 7.6), (1, 11.4)):
        for i in range(12):
            x = -18.3 + i * 3.33
            if abs(x) < 3.2 and r == 0: continue
            on = rnd.random() < .45; fenetre((x, 11.82, z), 1.3, 2.4, 'y', (2, 3), (1, .78, .5), 2.2) if on else box((x, 11.85, z), (1.3, .1, 2.4), dk, bev=0)
            box((x, 11.8, z + 1.45), (1.6, .3, .25), co); box((x, 11.8, z - 1.32), (1.6, .35, .18), co)
    for i in range(10):      # arcades du rez-de-chaussée
        x = -18 + i * 4
        if abs(x) < 3: continue
        box((x, 11.9, 2.0), (2.4, .5, 3.4), P('arcade', (.01, .01, .01), (.03, .025, .02), 4, .9, 0, 0), bev=0); box((x, 11.6, 3.85), (2.8, .3, .3), co)
    box((0, 11.6, 2.4), (5.6, .9, 4.8), co); box((0, 11.2, 2.15), (3.2, .4, 4.3), P('porte_ch', (.05, .02, .01), (.14, .07, .035), 5, .5, 0, .2), bev=.02); box((0, 11.0, 2.15), (.04, .1, 4.1), P('noir', (.01,) * 3, (.02,) * 3, 4, .8, 0, 0)); box((0, 11.05, 4.6), (2.8, .1, .5), lum('imposte', (1, .74, .42), 3))
    for k in range(4): box((0, 10.6 - k * .45, (4 - k) * .15 - .075), (8 + k * 1.2, .45, .15), P('pierre_m', (.22, .21, .2), (.36, .35, .33), 6, .85, 0, .3), bev=.01)
    box((0, 18, 22), (7, 7, 30), br, bev=0); box((0, 14.45, 31), (7.6, .4, .5), co); box((0, 14.45, 36.4), (7.6, .4, .5), co)
    cyl((0, 14.4, 33.6), (0, 14.3, 33.6), 2.2, lum('cadran', (1, .93, .78), 3.5), 48); cyl((0, 14.45, 33.6), (0, 14.35, 33.6), 2.4, co, 48)
    box((0, 14.22, 34.4), (.18, .05, 1.6), P('noir', (.01,) * 3, (.02,) * 3, 4, .8, 0, 0), bev=0); o = box((.6, 14.22, 33.4), (.14, .05, 1.3), P('noir', (.01,) * 3, (.02,) * 3, 4, .8, 0, 0), bev=0); o.rotation_euler = (0, math.radians(-62), 0)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=5.4, radius2=.2, depth=7, location=(0, 18, 40.5), rotation=(0, 0, math.radians(45))); add(bpy.context.object, P('cuivre', (.05, .14, .11), (.16, .30, .24), 6, .55, .3, .2), False)
    for i in range(3):
        for z in (19, 25.5): fenetre((-2 + i * 2, 14.45, z), .9, 2.6, 'y', (1, 3), (1, .78, .5), 1.4 if (i + int(z)) % 2 else .2)
    for sx in (-1, 1):      # immeubles voisins sombres
        box((sx * 34, 20, 9), (24, 26, 18), m_crepi((.18, .17, .16)), bev=0)
        for i in range(6):
            for z in (4, 8, 12, 16):
                if rnd.random() < .25: fenetre((sx * 34 - 8 + i * 3.2, 6.9, z), 1.1, 1.6, 'y', (2, 2), (1, .8, .55), 1.6)
    for x in (-9, 9, -22, 22): lampadaire((x, 6, 0))
    for x in (-14, 14): arbre((x, 3, 0), 7, x)

def a_wald():      # forêt d'épicéas ; clairière centrée (0,10) : tente (0,10), feu éteint (2.3,8.2), tombe de pierres (-3.6,13)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=120, y_subdivisions=120, size=1); g = bpy.context.object; g.scale = (140, 140, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    add(g, P('mousse', (.018, .022, .010), (.075, .07, .035), 3, .95, 0, .9)); disp(g, .35, 3.0, 0); g.name = 'SOL'
    T = [sapin(s, h) for s, h in ((1, 15), (2, 18), (3, 12))]; rnd = random.Random(7); n = 0
    while n < 260:
        x, y = rnd.uniform(-60, 60), rnd.uniform(-20, 70)
        if math.hypot(x, y - 10) < 6.5 or (abs(x) < 7 and y < 7): continue
        o = bpy.data.objects.new('S', T[n % 3].data); bpy.context.scene.collection.objects.link(o); o.location = (x, y, -.1); o.rotation_euler = (rnd.uniform(-.03, .03), rnd.uniform(-.03, .03), rnd.uniform(0, 6.3)); s = rnd.uniform(.8, 1.25); o.scale = (s, s, s * rnd.uniform(.9, 1.15)); n += 1
    for t in T: t.location = (rnd.uniform(-40, 40), rnd.uniform(30, 60), -.1)
    for i in range(40): caillou((rnd.uniform(-20, 20), rnd.uniform(0, 30), 0), rnd.uniform(.15, .6), i)
    for i in range(14):      # branches mortes au sol
        x, y, a = rnd.uniform(-12, 12), rnd.uniform(2, 24), rnd.uniform(0, 6.3); L = rnd.uniform(1, 3); cyl((x, y, .05), (x + L * math.cos(a), y + L * math.sin(a), .08), rnd.uniform(.03, .08), P('bois_mort', (.05, .04, .03), (.16, .13, .1), 6, .95, 0, .6), 8)
    tissu = P('toile', (.05, .065, .035), (.14, .17, .09), 22, .95, 0, .4)
    prisme('TENTE', [(-1.15, 0), (1.15, 0), (0, 1.35)], 9.0, 11.3, tissu, bev=.01); prisme('ENTREE', [(-.55, 0), (.55, 0), (0, 1.05)], 8.98, 8.99, P('noir', (.01,) * 3, (.02,) * 3, 4, .8, 0, 0))
    cyl((0, 8.8, 0), (0, 8.9, 1.55), .02, M('wood'), 6); cyl((0, 11.5, 0), (0, 11.4, 1.55), .02, M('wood'), 6); curve([(0, 8.9, 1.5), (0, 7.6, 0)], .004, M('rope')); curve([(0, 11.4, 1.5), (0, 12.7, 0)], .004, M('rope'))
    for i in range(9): a = i / 9 * 6.283; caillou((2.3 + .45 * math.cos(a), 8.2 + .45 * math.sin(a), .05), .12, 50 + i)
    cyl((2.3, 8.2, 0), (2.3, 8.2, .03), .38, P('cendre', (.04, .04, .04), (.14, .135, .13), 12, .95, 0, .5), 20)
    for a in (.3, 1.4, 2.6): cyl((2.3 - .3 * math.cos(a), 8.2 - .3 * math.sin(a), .06), (2.3 + .3 * math.cos(a), 8.2 + .3 * math.sin(a), .12), .045, P('charbon', (.005,) * 3, (.03, .025, .02), 9, .9, 0, .6), 8)
    o = ball((-3.6, 13, -.05), 1.0, P('terre_f', (.05, .035, .022), (.16, .11, .07), 6, .95, 0, .9), seg=20, scale=(1.0, 1.7, .32)); disp(o, .08, .4, 1, True); o.name = 'TOMBE'
    for i in range(16): caillou((-3.6 + rnd.uniform(-.7, .7), 13 + rnd.uniform(-1.3, 1.3), .2), rnd.uniform(.12, .22), 80 + i, P('pierre_t', (.16, .155, .15), (.42, .40, .37), 5, .9, 0, .7))

def a_bureau():      # bureau de police la nuit : table plateau z=.76 centré (0,.35) ; mur du fond y=1.6 avec tableau en liège (carte à gauche, photo à droite)
    sol(-4, 4, -4, 4, 0, P('lino', (.05, .055, .055), (.11, .115, .11), 5, .55, 0, .1), .05); mu = m_crepi((.30, .31, .30))
    box((0, 1.65, 1.5), (8, .1, 3), mu, bev=0); box((-2.6, 0, 1.5), (.1, 8, 3), mu, bev=0); box((0, 0, 3.0), (8, 8, .1), mu, bev=0)
    box((2.6, -.3, 1.5), (.1, 8, 3), mu, bev=0); box((2.54, -.3, 1.65), (.04, 1.8, 1.3), lum('nuit_fen', (.05, .09, .2), .9), bev=0)
    for i in range(14): box((2.5, -.3, 1.05 + i * .09), (.02, 1.8, .045), P('store', (.30, .29, .27), (.45, .44, .41), 6, .7, 0, .1), (0, math.radians(18), 0), 0)
    bo = M('wood'); box((0, .35, .74), (1.9, .95, .05), P('bureau', (.12, .08, .05), (.25, .17, .1), 4, .5, 0, .1), bev=.01)
    for x in (-.88, .88):
        for y in (-.07, .77): box((x, y, .36), (.05, .05, .72), M('steel'), bev=.005)
    box((0, 1.58, 1.62), (2.4, .04, 1.25), P('liege', (.26, .16, .08), (.45, .30, .16), 40, .95, 0, .6), bev=.01); box((0, 1.61, 1.62), (2.48, .03, 1.33), bo, bev=.01)
    plan_img('KARTE', 'karte_de.jpg', (-.55, 1.555, 1.62), .82, 1.09, rug=.8)
    plan_img('PHOTO', 'ray_sil.jpg', (.62, 1.551, 1.78), .36, .36); box((.62, 1.556, 1.74), (.42, .004, .5), P('polaroid', (.85, .84, .8), (.92, .91, .88), 4, .6, 0, 0), bev=0)
    for i, (x, z, w, h) in enumerate(((.25, 1.25, .3, .4), (.95, 1.3, .28, .36), (.95, 1.95, .25, .3))): box((x, 1.557, z), (w, .004, h), P('papier', (.70, .68, .62), (.85, .83, .77), 30, .8, 0, .05), (0, math.radians(3 - i * 3), 0), 0)
    for x, z in ((.62, 2.06), (.25, 1.46), (.95, 1.49), (.95, 2.11)): ball((x, 1.545, z), .012, P('punaise', (.45, .03, .02), (.7, .06, .04), 4, .3, 0, 0), seg=10)
    curve([(.62, 1.545, 2.06), (.3, 1.54, 1.9), (-.3, 1.54, 1.75)], .002, P('fil_r', (.4, .02, .02), (.6, .04, .03), 4, .6, 0, 0))
    box((-.55, .55, 1.0), (.45, .38, .42), P('crt', (.18, .17, .15), (.30, .29, .26), 5, .5, 0, .1), bev=.03); box((-.55, .35, 1.02), (.36, .02, .28), lum('ecran', (.12, .5, .35), 1.6), bev=0).name = 'ECRAN'
    lampe((.7, .25, .78), .25); box((.3, .1, .80), (.32, .42, .08), P('dossiers', (.45, .38, .25), (.62, .53, .36), 5, .8, 0, .1), (0, 0, .1), .005); box((.28, .12, .86), (.32, .42, .05), P('dossiers2', (.15, .25, .4), (.25, .36, .52), 5, .8, 0, .1), (0, 0, -.08), .005)
    box((-.1, .05, .79), (.2, .16, .05), P('tel', (.05, .045, .04), (.1, .09, .08), 4, .4, 0, 0), bev=.02); cyl((-.18, .05, .83), (-.02, .05, .83), .025, P('tel', (.05, .045, .04)), 10)
    box((0, -.45, .48), (.5, .5, .06), P('chaise', (.04, .04, .045), (.09, .09, .1), 4, .5, 0, .1), bev=.02); box((0, -.68, .8), (.5, .06, .6), P('chaise', (.04, .04, .045)), bev=.02)
    light('AREA', (0, -1.2, 2.9), (0, .8, .8), 60, (.85, .92, 1), 1.2, 'PLAFOND')

def a_route():      # route de campagne à l'aube le long de y (x -3..3), champs, rangées d'arbres, panneau BERLIN en (4,30)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=80, y_subdivisions=80, size=1); g = bpy.context.object; g.scale = (400, 400, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); add(g, P('champ', (.09, .08, .035), (.24, .21, .10), 1.5, .95, 0, .5)); disp(g, .4, 6, 0); g.location.z = -.08
    box((0, 100, -.02), (6, 300, .1), P('asphalte', (.03, .03, .032), (.08, .08, .085), 30, .85, 0, .3), bev=0); bl = P('marquage', (.6, .6, .58), (.75, .75, .72), 9, .7, 0, .1)
    for i in range(70): box((0, -40 + i * 5, .035), (.12, 2.2, .01), bl, bev=0)
    for sx in (-1, 1): box((sx * 3.1, 100, .035), (.12, 300, .01), bl, bev=0)
    for i in range(36):
        for sx in (-1, 1): arbre((sx * rnd_(i, sx) , -10 + i * 7, 0), 7 + (i * 7 % 5), i * 3 + sx)
    st = P('alu', (.3, .3, .3), (.55, .55, .55), 6, .4, .8, .05); cyl((4.2, 30, 0), (4.2, 30, 2.4), .04, st, 8); box((4.2, 30, 2.6), (1.6, .05, .5), P('vert_p', (.0, .18, .08), (.0, .28, .12), 4, .5, 0, 0), bev=.01)
    pancarte('BERLIN 112', (4.2, 29.96, 2.6), .26, lum('blanc_p', (.95, .95, .95), .8), (math.radians(90), 0, math.radians(180)))
def rnd_(i, sx): return 6.5 + (i * 37 % 5) * .3

def a_heim():      # foyer pour jeunes au crépuscule : façade y=8 (x -10..10), 3 étages, porte (0,8)
    sol(-60, 60, -20, 60, 0, P('trottoir', (.12, .12, .12), (.22, .22, .21), 8, .9, 0, .3), .2); m = m_crepi((.46, .43, .38))
    box((0, 14, 5.4), (20, 12, 10.8), m, bev=0); box((0, 7.9, 10.9), (20.4, .4, .3), P('corniche', (.22, .18, .14), (.38, .32, .26), 8, .8, 0, .3)); rnd = random.Random(9)
    for e in range(3):
        for i in range(7):
            x = -8.4 + i * 2.8
            if e == 0 and abs(x) < 1.5: continue
            on = rnd.random() < .55; fenetre((x, 7.92, 1.9 + e * 3.3), 1.3, 1.5, 'y', (2, 2), (1, .80, .55), 2.0) if on else box((x, 7.95, 1.9 + e * 3.3), (1.3, .1, 1.5), P('vitre_n', (.006, .008, .012), (.02, .025, .03), 4, .15, .3, 0), bev=0)
    box((0, 7.85, 1.15), (1.4, .2, 2.3), P('porte_v', (.05, .08, .1), (.1, .14, .17), 4, .4, 0, .1), bev=.02); box((0, 7.6, 2.5), (2.2, 1.0, .12), P('auvent', (.2, .2, .2), (.3, .3, .3), 4, .6, 0, .1), bev=.02)
    light('POINT', (0, 7.3, 2.3), (0, 7, 0), 60, (1, .8, .55), .2, 'ENTREE_L')
    for x in (-6, 6):
        for k in range(3): o = ball((x + k * .9 - .9, 7.2, .45), .55, P('haie', (.02, .04, .015), (.07, .12, .04), 9, .9, 0, .9), seg=16); disp(o, .15, .3, 1)
    lampadaire((-11, 4, 0), 4.2, (1, .62, .28), 300); box((-30, 14, 7), (18, 12, 14), m_crepi((.2, .19, .18)), bev=0); box((30, 14, 6), (18, 12, 12), m_crepi((.22, .2, .18)), bev=0)

if __name__ == '__main__':
    cache, which = sys.argv[1], sys.argv[2]; os.makedirs(cache, exist_ok=True); reset(); random.seed(4); globals()[which](); bake_all()
    bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{which}.blend', compress=False); print('OK', which, len(bpy.context.scene.objects))
