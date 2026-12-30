"""Décors civils et maritimes : python lieux.py <cache> atelier|boutique|piscine|village|port|large|dessous"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from objets import *
def sol(x0, x1, y0, y1, z, m, ep=.1): return box(((x0 + x1) / 2, (y0 + y1) / 2, z - ep / 2), (x1 - x0, y1 - y0, ep), m, bev=0)
def m_brique(nom='brique', a=(.24, .075, .045), b=(.40, .15, .09), j=(.34, .30, .26), ech=1.0, larg=.22, haut=.07, joint=.008, rug=.85, plan='XZ', relief=.35):
    m = bpy.data.materials.get(nom)
    if m: return m
    m = bpy.data.materials.new(nom); m.use_nodes = True; n, l = nodes(m); d = bsdf(m); tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); co = n.new('ShaderNodeCombineXYZ'); g = n.new('ShaderNodeNewGeometry'); l.new(g.outputs['Position'], sp.inputs[0]); q = n.new('ShaderNodeTexBrick')
    if plan == 'XZ': ad = n.new('ShaderNodeMath'); l.new(sp.outputs['X'], ad.inputs[0]); l.new(sp.outputs['Y'], ad.inputs[1]); l.new(ad.outputs[0], co.inputs[0]); l.new(sp.outputs['Z'], co.inputs[1])
    else: l.new(sp.outputs['X'], co.inputs[0]); l.new(sp.outputs['Y'], co.inputs[1])
    l.new(co.outputs[0], q.inputs['Vector']); q.inputs['Color1'].default_value = (*a, 1); q.inputs['Color2'].default_value = (*b, 1); q.inputs['Mortar'].default_value = (*j, 1); q.inputs['Scale'].default_value = ech; q.inputs['Mortar Size'].default_value = joint; q.inputs['Brick Width'].default_value = larg; q.inputs['Row Height'].default_value = haut; q.offset = .5 if nom.startswith('brique') else 0
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3; nz.inputs['Detail'].default_value = 8; mx = n.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .55; l.new(q.outputs['Color'], mx.inputs[1]); l.new(nz.outputs[0], mx.inputs[2]); l.new(g.outputs['Position'], nz.inputs['Vector']); ga = n.new('ShaderNodeMixRGB'); ga.blend_type = 'MULTIPLY'; ga.inputs[0].default_value = 1; ga.inputs[2].default_value = (1.35, 1.35, 1.35, 1); l.new(mx.outputs[0], ga.inputs[1]); l.new(ga.outputs[0], d.inputs['Base Color']); d.inputs['Roughness'].default_value = rug; bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = relief; bu.inputs['Distance'].default_value = .01; bu.invert = True; l.new(q.outputs['Fac'], bu.inputs['Height']); l.new(bu.outputs[0], d.inputs['Normal']); return m
def fenetre(p, w, h, face='y', petits=(3, 3), jour=(1, .90, .74), f=2.6, cadre=None):
    e = empty('FENETRE', p); cad = cadre or P('bois_blanc', (.42, .38, .30), (.6, .55, .45), 6, .6, 0, .1); box((0, 0, 0), (w, .02, h), lum('jourfen', jour, f), bev=0, parent=e)
    for i in range(petits[0] + 1): box((-w / 2 + w * i / petits[0], -.03, 0), (.06 if i in (0, petits[0]) else .03, .05, h + .06), cad, bev=.004, parent=e)
    for i in range(petits[1] + 1): box((0, -.03, -h / 2 + h * i / petits[1]), (w + .06, .05, .06 if i in (0, petits[1]) else .03), cad, bev=.004, parent=e)
    if face == 'x': e.rotation_euler = (0, 0, math.radians(90))
    if face == '-x': e.rotation_euler = (0, 0, math.radians(-90))
    return e
def lampe(p, h=1.0, coul=(.03, .10, .07)): x, y, z = p; tour('abat', [(.03, .12), (.06, .10), (.19, 0)], P('abatjour', coul, tuple(c * 1.6 for c in coul), 4, .35, .1, 0), 40, None, .004).location = p; ball((x, y, z + .02), .045, lum('ampoule', (1, .72, .38), 14), seg=16); cyl((x, y, z + .12), (x, y, z + .12 + h), .006, M('steel'), 8)
def outil(k, p, rz=0):
    """Outil accroché au mur, dans le plan xz."""
    e = empty('OUTIL', p); e.rotation_euler = (0, rz, 0); w, s = M('wood'), P('fer', (.10, .10, .11), (.26, .26, .27), 9, .4, .85, .1)
    if k == 'marteau': cyl((0, 0, -.16), (0, 0, .10), .013, w, 12, None, e); box((0, 0, .12), (.12, .03, .035), s, bev=.006, parent=e)
    elif k == 'scie': prisme('lame', [(-.05, -.25), (.03, -.25), (.06, .15), (-.05, .15)], -.001, .001, s, e); box((0, 0, .22), (.12, .025, .15), w, bev=.03, parent=e)
    elif k == 'cle': cyl((0, 0, -.12), (0, 0, .10), .010, s, 10, None, e); tore((0, 0, .125), .026, .009, s, (math.radians(90), 0, 0), e, 24); tore((0, 0, -.14), .020, .008, s, (math.radians(90), 0, 0), e, 24)
    elif k == 'tourne': cyl((0, 0, -.14), (0, 0, .02), .004, s, 8, None, e); cyl((0, 0, .02), (0, 0, .12), .014, P('manche', (.35, .05, .02), (.5, .09, .04), 9, .3, 0, 0), 14, None, e)
    elif k == 'pince':
        for sx in (-1, 1): curve([(sx * .035, 0, -.15), (sx * .02, 0, -.05), (0, 0, .02), (-sx * .015, 0, .08)], .008, s, 'p', e)
    return e
def arbre(p, h, seed=0):
    rnd = random.Random(seed); x, y, z = p; cyl(p, (x + rnd.uniform(-.1, .1), y, z + h * .45), h * .035, M('wood'), 12, h * .02); f = P('feuillage', (.030, .055, .012), (.10, .16, .035), 9, .9, 0, 1)
    for i in range(6): o = ball((x + rnd.uniform(-.2, .2) * h, y + rnd.uniform(-.2, .2) * h, z + h * rnd.uniform(.5, .85)), h * rnd.uniform(.14, .22), f, seg=20); disp(o, h * .10, h * .05, 1)
def atelier():      # établi le long de y=0 (plateau z=.92), mur du fond y=.62, fenêtre
    sol(-4, 4, -4, 1, 0, P('plancher', (.09, .055, .03), (.24, .15, .085), 3, .75, 0, .4, (.6, 8, 8))); mu = P('planches', (.13, .085, .05), (.30, .20, .12), 3, .85, 0, .35, (9, 1, .7))
    for i in range(34): box((-3.4 + i * .205, .66, 1.5), (.20, .05, 3.0), mu, (0, 0, 0), .008)
    for x in (-3.5, 3.5): box((x, -1.6, 1.5), (.06, 5, 3), mu, bev=0)
    box((0, -4.1, 1.5), (8, .06, 3), mu, bev=0); box((0, -1.7, 3.0), (8, 5, .08), mu, bev=0); fenetre((-1.35, .62, 1.85), 1.15, 1.05, petits=(3, 2)); fenetre((3.44, -1.6, 1.8), 1.3, 1.1, '-x')
    for i in range(5): box((0, -.50 + i * .21 + .10, .895), (3.6, .205, .05), M('plank'), (0, 0, 0), .006)
    for x in (-1.7, 0, 1.7): box((x, -.42, .43), (.09, .09, .86), M('plankv')); box((x, .42, .43), (.09, .09, .86), M('plankv'))
    box((0, 0, .22), (3.4, .8, .03), M('plank')); et = P('fer', (.10, .10, .11), (.26, .26, .27), 9, .4, .85, .1); box((1.25, -.42, 1.0), (.16, .20, .12), et, bev=.015); box((1.25, -.60, 1.0), (.18, .05, .14), et, bev=.01); cyl((1.25, -.75, .99), (1.25, -.60, .99), .012, et); cyl((1.14, -.74, .99), (1.36, -.74, .99), .008, et)
    box((.95, .61, 1.75), (1.9, .02, .95), P('panneau', (.10, .13, .09), (.17, .21, .15), 5, .8, 0, .1), bev=0)
    for i, k in enumerate(('marteau', 'scie', 'cle', 'tourne', 'pince', 'cle', 'marteau', 'tourne')): outil(k, (.18 + .22 * i, .57, 1.80 + .06 * (i % 2)), .05 * (i % 3 - 1))
    box((.95, .50, 2.35), (1.9, .24, .035), M('plank')); rnd = random.Random(4); CC = [P(f'pot{i}', c, tuple(min(1, x * 1.6) for x in c), 6, .45, .2, .1) for i, c in enumerate(((.28, .04, .03), (.05, .13, .18), (.32, .22, .06), (.10, .15, .08), (.3, .3, .28)))]
    for i in range(12): x = .08 + i * .155; h = rnd.uniform(.09, .17); cyl((x, .50, 2.37), (x, .50, 2.37 + h), rnd.uniform(.04, .06), CC[i % 5], 24)
    lampe((-.1, -.35, 2.15), .75); lampe((2.0, -2.0, 2.2), .7)
    for i in range(5): box((-2.6 + .18 * i, .45, .95 + .4 * (i % 2)), (.05, .05, 1.9), M('plankv'), (0, .10 * (i - 2), 0))
    for i in range(3): box((2.5, -.1 - .6 * i, .28), (.6, .5, .5), M('plank'), (0, 0, .1 * i), .01)
def boutique():      # comptoir y=0 (plateau z=1.0), vendeur derrière (y>0), étagères y=1.6
    sol(-4, 4, -4, 2, 0, m_brique('damier', (.62, .58, .48), (.10, .075, .05), (.2, .18, .15), 1, .4, .4, .006, .35, 'XY', .1)); v = P('lambris', (.05, .10, .075), (.09, .17, .13), 2.5, .5, 0, .08); box((0, 1.98, 1.6), (8, .06, 3.2), v, bev=0)
    for x in (-3.4, 3.4): box((x, -1, 1.6), (.06, 6, 3.2), P('platre', (.60, .50, .36), (.72, .62, .46), 1.5, .9, 0, .1), bev=0)
    box((0, -1, 3.2), (8, 6, .06), P('platre', (.60, .50, .36), (.72, .62, .46), 1.5, .9, 0, .1), bev=0); box((0, .02, .49), (4.6, .55, .98), v, bev=.01); box((0, 0, 1.0), (4.8, .72, .05), P('comptoir', (.16, .07, .03), (.34, .16, .07), 3, .22, 0, .06, (1, 9, 9)), bev=.012)
    for i in range(9): box((-2.05 + i * .51, -.27, .5), (.40, .03, .72), P('lambris2', (.07, .14, .10), (.12, .22, .165), 2.5, .45, 0, .05), bev=.012)
    CO = [P(f'sucre{i}', c, tuple(min(1, x * 1.45 + .03) for x in c), 55, .3, 0, 1.0) for i, c in enumerate(((.55, .05, .04), (.72, .45, .06), (.12, .38, .14), (.66, .30, .38), (.60, .55, .45), (.10, .20, .42), (.45, .14, .04)))]; rnd = random.Random(7)
    for k in range(5):
        z = .95 + k * .43; box((0, 1.78, z), (6.4, .34, .035), M('wood'), bev=.004)
        for i in range(25):
            if rnd.random() < .93: bocal((-3.0 + i * .25, 1.76, z + .018), CO[rnd.randrange(7)], .085, .26, rnd.uniform(.55, .85))
    for x in (-3.2, -1.6, 0, 1.6, 3.2): box((x, 1.80, 1.75), (.05, .36, 2.0), M('wood'), bev=.004)
    la = M('brass'); box((-1.35, .05, 1.045), (.30, .22, .04), P('fonte', (.02, .02, .02), (.05, .05, .05), 9, .4, .5, .1), bev=.01); cyl((-1.35, .05, 1.06), (-1.35, .05, 1.26), .012, la); cyl((-1.55, .05, 1.25), (-1.15, .05, 1.25), .007, la)      # balance
    for sx in (-1, 1): tour('plateau', [(.001, 0), (.06, .003), (.085, .015)], la, 32, None, .002).location = (-1.35 + sx * .19, .05, 1.12); [cyl((-1.35 + sx * .19, .05, 1.25), (-1.35 + sx * .19 + .07 * math.cos(a), .05 + .07 * math.sin(a), 1.13), .0015, la, 6) for a in (0, 2.1, 4.2)]
    lampe((-1.0, -.2, 2.35), .8, (.35, .30, .22)); lampe((1.0, -.2, 2.35), .8, (.35, .30, .22)); fenetre((-3.36, -1.6, 1.7), 2.0, 1.5, 'x', (4, 2))
def piscine():      # bassin x -4..4, y 0..14 ; eau z=0 ; fond z=-1.8 ; plage carrelée z=.25
    f = m_brique('carreau', (.50, .72, .72), (.60, .80, .79), (.30, .46, .47), 1, .15, .15, .006, .2, 'XZ', .15); g = m_brique('carreau2', (.46, .68, .70), (.56, .77, .78), (.28, .43, .45), 1, .15, .15, .006, .2, 'XY', .15); b = m_brique('carreau3', (.66, .62, .52), (.76, .72, .62), (.42, .39, .33), 1, .2, .2, .006, .3, 'XY', .12); mur = m_brique('carreau4', (.70, .69, .62), (.80, .79, .72), (.45, .44, .40), 1, .2, .1, .006, .3, 'XZ', .12); fr = P('frise', (.03, .16, .20), (.05, .22, .27), 5, .3, 0, 0)
    sol(-4, 4, 0, 14, -1.8, g)
    for x in (-4.05, 4.05): box((x, 7, -.8), (.1, 14, 2.1), f, bev=0)
    for y in (-.05, 14.05): box((0, y, -.8), (8.2, .1, 2.1), f, bev=0)
    for x in (-5.6, 5.6): box((x, 7, .2), (3.1, 20, .1), b, bev=.02)
    for y in (-1.6, 15.6): box((0, y, .2), (8.2, 3.1, .1), b, bev=.02)
    for x in (-2, 0, 2): box((x, 7, -1.795), (.25, 13, .01), fr, bev=0)
    for x in (-4.02, 4.02): box((x, 7, .12), (.12, 14, .06), fr, bev=0)
    for x in (-7.2, 7.2): box((x, 7, 2.5), (.1, 21, 5), mur, bev=0); box((x * .99, 7, 1.25), (.06, 21, .12), fr, bev=0)
    box((0, 17.2, 2.5), (14.5, .1, 5), mur, bev=0); box((0, 17.12, 1.25), (14.5, .06, .12), fr, bev=0); box((0, -3.2, 2.5), (14.5, .1, 5), mur, bev=0)
    for i in range(6): fenetre((-7.12, .5 + i * 2.7, 3.0), 1.6, 2.2, 'x', (3, 4), (.86, .95, 1), 3.4); fenetre((7.12, .5 + i * 2.7, 3.0), 1.6, 2.2, '-x', (3, 4), (.86, .95, 1), 3.4)
    for i in range(4): fenetre((-4.8 + i * 3.2, 17.12, 3.0), 1.8, 2.4, 'y', (3, 4), (.86, .95, 1), 3.4)
    for x in (-4.0, 4.0):
        for sy in (-.22, .22): curve([(x * .955, 2 + sy, -1.0), (x * .955, 2 + sy, .55), (x * 1.03, 2 + sy, .95), (x * 1.12, 2 + sy, .85), (x * 1.14, 2 + sy, .25)], .02, P('acier', (.45, .46, .48), (.7, .71, .72), 12, .28, 1, .04))
        for z in (-.8, -.45, -.1): box((x * .955, 2, z), (.05, .44, .03), P('acier', (.45, .46, .48), (.7, .71, .72), 12, .28, 1, .04))
def maison(x, y, rz, w=7, p=5, h=2.9, seed=0):
    e = empty('MAISON', (x, y, 0)); br = m_brique(); box((0, 0, h / 2), (w, p, h), br, bev=0, parent=e); to = P('tuiles', (.13, .045, .03), (.26, .10, .06), 9, .85, 0, .9, (1, 1, 5)); prisme('pignon', [(-p / 2, h), (p / 2, h), (0, h + p * .55)], -w / 2, w / 2, br, e).rotation_euler = (0, 0, math.radians(90)); a = math.atan2(p * .55, p / 2); L = math.hypot(p * .55, p / 2) + .45
    for sy in (-1, 1): box((0, sy * (p / 4 + .10), h + p * .275 - .03), (w + .6, L, .12), to, (-sy * a if sy < 0 else -a, 0, 0) if 0 else (a * -sy, 0, 0), .02, e)
    box((w * .3, 0, h + p * .55 + .2), (.6, .6, 1.3), br, bev=0, parent=e); bl = P('bois_blanc', (.42, .38, .30), (.6, .55, .45), 6, .6, 0, .1); vi = P('vitre', (.01, .02, .03), (.03, .05, .06), 3, .12, .2, 0)
    for xx in (-w * .3, w * .3): box((xx, -p / 2 - .02, 1.55), (1.2, .08, 1.1), bl, bev=.02, parent=e); [box((xx + i * .36, -p / 2 - .05, 1.55), (.32, .06, .95), vi, bev=.01, parent=e) for i in (-1, 0, 1)]
    box((0, -p / 2 - .03, 1.05), (1.0, .08, 2.1), P('porte', (.03, .07, .13), (.05, .11, .19), 4, .5, 0, .1), bev=.02, parent=e); e.rotation_euler = (0, 0, rz); return e
def village():      # allée le long de y, atelier-maison au fond, caravane devant
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=90, y_subdivisions=90, size=1); g = bpy.context.object; g.scale = (80, 80, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); add(g, P('pelouse', (.035, .060, .015), (.12, .16, .045), 2.5, .95, 0, .8)); disp(g, .12, 2.0, 0); g.location.z = -.03
    o = box((0, 0, .0), (3.4, 60, .10), P('chemin', (.24, .18, .12), (.42, .33, .23), 3, .95, 0, .7), bev=0); disp(o, .05, .5, 5); maison(-4.0, 13, 0); maison(7.5, 17, math.radians(-14), 8); maison(-14, 22, .3); maison(17, 27, -.2); L = []
    for i, (x, y, h) in enumerate(((-9.5, 14, 6), (3.0, 20, 8), (12, 12, 6.5), (-16, 14, 7), (14, 24, 9), (-6, 27, 9), (20, 18, 8), (-22, 22, 8), (1, 32, 10), (9, 33, 9))): arbre((x, y, 0), h, i)
    for sx in (-1, 1):
        for i in range(9): o = box((sx * 2.6 + sx * .2 * (i > 5), 1.5 + i * 1.05, .5), (.8, 1.2, 1.0), P('feuillage', (.030, .055, .012), (.10, .16, .035), 9, .9, 0, 1), bev=.1); disp(o, .18, .18, 3) if sx < 0 or i > 5 else bpy.data.objects.remove(o)
    rnd = random.Random(5)
    for i in range(420): x = rnd.uniform(-9, 9); y = rnd.uniform(-5, 11); abs(x) > 1.8 and L.append(curve([(x, y, -.02), (x + rnd.uniform(-.05, .05), y, .12), (x + rnd.uniform(-.12, .12), y, rnd.uniform(.16, .30))], .006, M('grass')))
    bake_all(); join(L, 'HERBE')
def port():      # quai y>12 (z=1.6), navires à quai le long du quai, eau z=0
    q = m_brique('pierre', (.12, .115, .105), (.21, .20, .18), (.06, .055, .05), 1, 1.1, .45, .02, .9, 'XZ', .6); box((0, 32, -.5), (260, 40, 4.4), q, bev=.05); g = P('grisnav', (.10, .11, .12), (.2, .21, .22), 2, .6, .3, .1)
    for i in range(9):
        h = 7 + 2 * (i % 3); x = -88 + i * 22; box((x, 34, 1.7 + h / 2), (19, 14, h), m_brique('brique2', (.10, .05, .04), (.17, .09, .06), (.10, .09, .08), 1, .5, .16, .015), bev=0); prisme('toit', [(-10, h + 1.7), (10, h + 1.7), (0, h + 5)], 27, 41, P('ardoise', (.03, .035, .045), (.07, .08, .095), 3, .7, 0, .3)).location.x = x
        for k in range(5): box((x - 7 + k * 3.5, 26.95, 4.5), (1.4, .1, 1.8), lum('hublot', (1, .72, .35), 3.5) if (i * 5 + k * 3) % 7 == 0 else P('vitre', (.01, .02, .03), (.03, .05, .06), 3, .12, .2, 0), bev=0)
    for x in (-52, -16, 20, 56):      # grues
        for sx in (-2, 2):
            for sy in (15, 20): cyl((x + sx, sy, 1.7), (x + sx * .6, 17.5 + (sy - 17.5) * .5, 13), .18, g, 8)
        box((x, 17.5, 14.2), (4, 4, 2.6), g, bev=.1); cyl((x, 16.5, 14.5), (x + 5, 3, 27), .28, g, 8, .12); cyl((x, 17.5, 15.5), (x, 17.5, 20), .15, g, 8); curve([(x, 17.5, 20), (x + 5, 3, 27)], .04, g); curve([(x + 5, 3, 27), (x + 5, 3, 16)], .04, g)
    for x in range(-60, 61, 20): cyl((x, 13.5, 1.7), (x, 13.5, 7), .08, g, 10); ball((x, 13.2, 7), .25, lum('lampadaire', (1, .66, .30), 26), seg=14); light('POINT', (x, 12.6, 6.6), (0, 0, 0), 900, (1, .62, .3), .3)
    for i, x in enumerate((-46, 32)): n = navire(70 if i == 0 else 62, nom=f'NAVIRE{i}', nuit=True); n.location = (x, 5.2, 0); n.rotation_euler = (0, 0, math.radians(90 if i else -90))
def large():      # pleine mer, cargo seul
    n = navire(70); n.location = (0, 0, 0)
def dessous():      # sous l'eau contre la coque : tôle rivetée dans le plan x=0 (côté x<0 = eau), surface z=0
    m = m_coque((.035, .045, .05), (.17, .045, .03), 'tole'); m.name = 'tole'; bm = bmesh.new(); n = 26; R = []
    for k in range(n + 1): t = k / n; z = .8 - 6.2 * t; x = 2.6 * max(0, t - .35) ** 2.1 * 1.9; R.append([bm.verts.new((x, y, z)) for y in (-14, 14)])
    for a, b in zip(R, R[1:]): bm.faces.new((a[0], a[1], b[1], b[0]))
    me = bpy.data.meshes.new('COQUE'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('COQUE', me); bpy.context.scene.collection.objects.link(o); add(o, m); X = lambda z: 2.6 * max(0, (.8 - z) / 6.2 - .35) ** 2.1 * 1.9; L = []
    for i in range(12): y = -11 + i * 2; L.append(curve([(X(z) - .004, y, z) for z in (.7, -1, -2.2, -3.2, -4.2, -5.2)], .012, m))
    for z in (-.35, -1.55, -2.75, -3.95): L.append(curve([(X(z) - .004, -13, z), (X(z) - .004, 0, z), (X(z) - .004, 13, z)], .012, m)); L += [ball((X(z + dz) - .003, -6 + i * .16, z + dz), .017, m, seg=8, scale=(.6, 1, 1)) for i in range(75) for dz in (-.06, .06)]
    al = P('algue', (.02, .06, .02), (.06, .13, .04), 9, .9, 0, .6); rnd = random.Random(2)
    for i in range(150): y = rnd.uniform(-7, 7); z = rnd.uniform(-.5, .12); d = rnd.uniform(.05, .22); L.append(curve([(X(z) - .006, y, z), (-.03, y + .02, z - d * .5), (-.02, y - .01, z - d)], rnd.uniform(.004, .010), al))
    bake_all(); join([x for x in bpy.context.scene.objects if x.type == 'MESH' and x.name != 'COQUE'], 'DETAILS')
if __name__ == '__main__':
    cache, which = sys.argv[1], sys.argv[2]; os.makedirs(cache, exist_ok=True); reset(); random.seed(4); globals()[which](); bake_all(); bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{which}.blend', compress=False); print('OK', which, len(bpy.context.scene.objects), sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH'))
