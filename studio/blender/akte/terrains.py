"""Décors 1914-1918 : python terrains.py <cache> champ|hangar. sol_champ(x, y) donne la hauteur du terrain."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arbres import *
from lieux import fenetre, lampe, outil
FR, AL, AR = 0., 28., (0., 14.)      # bord avant de la tranchée française, de l'allemande ; pied de l'arbre
_r = random.Random(21); CR = []
while len(CR) < 34:
    x, y, r = _r.uniform(-19, 19), _r.uniform(2.4, 25.4), _r.uniform(.7, 1.9)
    if math.hypot(x, y - 14) > r + 2.6 and all(math.hypot(x - a, y - b) > (r + c) * .72 for a, b, c in CR): CR.append((x, y, r))
_l = lambda u: max(0, min(1, u)) ** 2 * (3 - 2 * max(0, min(1, u)))
def sol_champ(x, y, tr=True):
    d = min(abs(y + .7), abs(y - 28.7)); k = _l((d - 1.0) / 1.6); z = k * (.30 * noise.fractal((x * .22, y * .22, 1), 1, 2, 4) + .05 * noise.noise((x * 2.1, y * 2.1, 5))); q = _l(1.6 - math.hypot(x, y - 14) / 1.6); z *= 1 - q
    for a, b, r in CR:
        h = math.hypot(x - a, y - b) / r
        if h < 1.7: z += -r * .36 * (1 - _l(h / 1.0)) + r * .11 * math.exp(-((h - 1.12) / .22) ** 2)
    if tr:
        for y0 in (-.70, 28.70): w = abs(y - y0 - .10 * noise.noise((x * .5, y0, 0))); z = z + (-1.62 - z) * (1 - _l((w - .66) / .13))
    return z
def fige_tout():
    """Fige tous les objets d'un coup (bien plus rapide que bake_all quand il y en a des centaines)."""
    sc = bpy.context.scene; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); F = [(o, bpy.data.meshes.new_from_object(o.evaluated_get(dg))) for o in sc.objects if o.type in ('MESH', 'CURVE') and (o.modifiers or o.type == 'CURVE')]
    for o, me in F: q = bpy.data.objects.new(o.name, me); sc.collection.objects.link(q); q.matrix_world = o.matrix_world.copy(); p, n = o.parent, o.name; bpy.data.objects.remove(o); q.name = n; p and (setattr(q, 'parent', p), setattr(q, 'matrix_parent_inverse', p.matrix_world.inverted()))
def m_boue():
    if 'boue' in bpy.data.materials: return bpy.data.materials['boue']
    m = P('boue', (.030, .019, .011), (.150, .098, .056), 1.1, .9, 0, .8); n, l = nodes(m); b = bsdf(m); c = b.inputs['Base Color'].links[0].from_socket; h = b.inputs['Normal'].links[0].from_socket; tc = n.new('ShaderNodeTexCoord'); z = n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 9; z.inputs['Detail'].default_value = 7; z.inputs['Roughness'].default_value = .72; l.new(tc.outputs['Object'], z.inputs['Vector'])      # mottes et cailloux
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .36, .66; e[0].color, e[1].color = (.42, .40, .38, 1), (1.35, 1.30, 1.22, 1); l.new(z.outputs[0], r.inputs[0]); x = n.new('ShaderNodeMixRGB'); x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; l.new(c, x.inputs[1]); l.new(r.outputs[0], x.inputs[2]); l.new(x.outputs[0], b.inputs['Base Color'])
    u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .9; u.inputs['Distance'].default_value = .055; l.new(z.outputs[0], u.inputs['Height']); l.new(h, u.inputs['Normal']); l.new(u.outputs[0], b.inputs['Normal']); return m
def sacs(y, x0, x1, dy, rnd, lots, creneaux=()):
    x = x0
    while x < x1:
        for k, (dz, ddy) in enumerate(((.07, 0), (.22, .05), (.36, .09))):
            if k and any(abs(x - c) < .38 for c in creneaux): continue
            o = bpy.data.objects.new('sac', rnd.choice(lots)); bpy.context.scene.collection.objects.link(o); xx = x + (.26 if k == 1 else 0); o.location = (xx + rnd.uniform(-.03, .03), y + ddy * dy + rnd.uniform(-.02, .02), dz + sol_champ(xx, y, False)); o.rotation_euler = (rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), rnd.uniform(-.09, .09) + (math.pi if rnd.random() < .5 else 0))
        x += .53
def barbeles(y, x0, x1, rnd):
    f = P('ronce', (.06, .035, .02), (.20, .12, .07), 9, .7, .6, 0); R = []; pr = None; x = x0
    while x < x1:
        yy = y + rnd.uniform(-.7, .7); z = sol_champ(x, yy); cyl((x, yy, z - .2), (x + rnd.uniform(-.1, .1), yy, z + rnd.uniform(.7, .95)), .035, M('plankv'), 8); p = (x, yy, z)
        if pr:
            for a in (.25, .5, .75): R.append(curve([(pr[0], pr[1], pr[2] + a), ((pr[0] + x) / 2, (pr[1] + yy) / 2 + rnd.uniform(-.2, .2), (pr[2] + z) / 2 + a - .12), (x, yy, z + a)], .005, f))
            n = 9; R.append(curve([(pr[0] + (x - pr[0]) * i / n / 3, pr[1] + (yy - pr[1]) * i / n / 3 + .24 * math.cos(i * 2.1), pr[2] + (z - pr[2]) * i / n / 3 + .42 + .24 * math.sin(i * 2.1)) for i in range(3 * n + 1)], .005, f))
        pr = p; x += rnd.uniform(1.1, 1.7)
    for o in R: o.data.bevel_resolution = 0; o.data.resolution_u = 5
def champ():      # tranchée française y -1.4..0, allemande y 28..29.4, fond z=-1.62 ; l'arbre (posé par la scène) en (0, 14)
    rnd = random.Random(8); B = m_boue(); xs = [-60, -50, -42, -35, -30, -26] + [-23 + i * .5 for i in range(20)] + [-13 + i * .17 for i in range(153)] + [13.2 + i * .5 for i in range(20)] + [26, 30, 35, 42, 50, 60]; ys = [-40, -30, -22, -16] + [-12 + i * .4 for i in range(24)] + [-2.4 + i * .065 for i in range(52)] + [1.0 + i * .17 for i in range(154)] + [27.2 + i * .065 for i in range(48)] + [30.4 + i * .5 for i in range(20)] + [42, 48, 58, 72, 90]
    ys = sorted(ys); bm = bmesh.new(); V = [[bm.verts.new((x, y, sol_champ(x, y) if abs(x) < 24 and -13 < y < 41 else sol_champ(x, y, True) + (0 if y < 41 else 3.2 * _l((y - 41) / 40) * (1 + noise.noise((x * .05, y * .05, 2)))))) for x in xs] for y in ys]
    for a, b in zip(V, V[1:]):
        for i in range(len(xs) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    me = bpy.data.meshes.new('SOL'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('SOL', me); bpy.context.scene.collection.objects.link(o); add(o, B)
    lots = []
    for i in range(7): o = bag(0, 0, 0, 0, 1, 2); bake(o); lots.append(o.data); bpy.data.objects.remove(o)
    for y, k in ((-.015, 1), (-1.40, -1), (28.01, -1), (29.41, 1)):      # planches des parois
        x = -14
        while x < 14:
            box((x, y, -.75), (.08, .08, 1.75), M('plankv'), bev=.006); x += 1.75
            for z in (-1.35, -1.12, -.42, -.18): box((x - .87, y + .035 * k, z), (1.76, .025, .19), M('plank'), (0, rnd.uniform(-.012, .012), 0), .004)
    for y in (-.70, 28.70):      # caillebotis
        for i in range(110): box((-13.75 + i * .25, y, -1.585), (.17, .80, .025), M('plank'), (0, 0, rnd.uniform(-.04, .04)), .004)
    barbeles(4.4, -14, 14, rnd); barbeles(23.6, -14, 14, rnd); eau = P('flaque', (.030, .034, .034), (.055, .056, .050), 1, .05, 0, 0)
    for i, (a, b, r) in enumerate(CR):
        if i % 2 == 0 and r > .9: tour('flaque', [(.001, 0), (r * .52, 0)], eau, 32).location = (a, b, -r * .24)
    for i in range(16):      # souches, piquets, planches brisées
        x, y = rnd.uniform(-20, 20), rnd.uniform(3, 25)
        if abs(x) < 3.2 and 6 < y < 22: continue
        z = sol_champ(x, y); cyl((x, y, z - .1), (x + rnd.uniform(-.15, .15), y, z + rnd.uniform(.25, .8)), .15, m_ecorce(), 10, .11) if i % 2 else box((x, y, z + .08), (rnd.uniform(.6, 1.6), .14, .04), M('plank'), (rnd.uniform(-.2, .2), rnd.uniform(-.3, .3), rnd.uniform(0, 3)), .004)
    mo = []
    for i in range(5): o = ball((0, 0, 0), 1, m_boue(), seg=14); disp(o, .9, .7, 1); bake(o); mo.append(o.data); bpy.data.objects.remove(o)
    for i in range(520):
        x, y = rnd.uniform(-13, 13), rnd.uniform(.9, 27.2); k = rnd.uniform(.03, .11) * (1.6 if i % 9 == 0 else 1); o = bpy.data.objects.new('motte', rnd.choice(mo)); bpy.context.scene.collection.objects.link(o); o.location = (x, y, sol_champ(x, y) + k * .1); o.scale = (k * 1.3, k, k * .7); o.rotation_euler = (0, 0, i)
    H = []
    for i in range(420): x, y = rnd.uniform(-12, 12), rnd.uniform(1.2, 26.8); z = sol_champ(x, y) - .03; h = rnd.uniform(.08, .26); H.append(curve([(x, y, z), (x + rnd.uniform(-.04, .04), y, z + h * .6), (x + rnd.uniform(-.14, .14), y, z + h)], .0028, P('herbe14', (.07, .06, .025), (.20, .17, .08), 3, .95, 0, 0)))
    for o in H: o.data.bevel_resolution = 0; o.data.resolution_u = 3
    fige_tout(); join([o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name not in ('SOL',) and not o.name.startswith('motte')], 'DETAILS')
    sacs(.32, -15, 15, 1, rnd, lots, (0, 2.4, -2.4, -5, 5)); sacs(27.68, -15, 15, -1, rnd, lots, (.6, 3, -2, -5, 5.4)); sacs(-1.75, -15, 15, -1, rnd, lots, (0,)); sacs(29.75, -15, 15, 1, rnd, lots, (0,))
def hangar():      # atelier de camouflage : sol z=0, mur du fond y=3.2, l'arbre (posé par la scène) en (0, 0)
    rnd = random.Random(3); pl, pv = M('plank'), M('plankv')
    for i in range(34): box((-5 + i * .30, 0, -.02), (.29, 9, .04), M('plankv') if 0 else P('sol_bois', (.10, .065, .035), (.27, .185, .11), 3, .75, 0, .3, (6, .6, 1)), bev=.004)
    for i in range(34): box((-5 + i * .30, 3.25, 2.9), (.29, .05, 5.8), P('mur_bois', (.12, .085, .055), (.31, .23, .15), 3, .85, 0, .4, (6, 6, .6)), bev=.005)
    for sx in (-1, 1):
        for i in range(26): box((sx * 4.6, -3 + i * .30, 2.9), (.05, .29, 5.8), P('mur_bois', (0, 0, 0)), bev=.005)
        for y in (-1.5, 1.6): box((sx * 4.45, y, 2.9), (.2, .2, 5.8), pl)
    for z in (3.0, 5.3): box((0, 3.12, z), (9.4, .16, .18), pl)
    for x in (-2.7, 2.7): fenetre((x, 3.19, 2.35), 1.5, 1.7, 'y', (4, 4), (1, .90, .74), 3.2)
    for x in (-2.0, 2.0): lampe((x, .6, 4.4), 1.4)
    for x, y, rz in ((-2.9, 1.9, 0), (2.9, 1.7, .1)):      # établis
        box((x, y, .88), (1.9, .75, .06), pl, (0, 0, rz)); [box((x + a, y + b, .43), (.08, .08, .86), pl) for a in (-.8, .8) for b in (-.28, .28)]
        for i, c in enumerate(((.26, .19, .10), (.12, .15, .07), (.35, .33, .28), (.10, .07, .05))): q = rnd.uniform(-.7, .7); yy = y + rnd.uniform(-.2, .2); cyl((x + q, yy, .91), (x + q, yy, 1.07), .065, M('tin'), 24); cyl((x + q, yy, 1.068), (x + q, yy, 1.074), .060, P(f'peinture{i}', c, None, 4, .25, 0, 0), 24)
        for i in range(3): q = rnd.uniform(-.6, .6); cyl((x + q, y - .2, .925), (x + q + .22, y - .12, .935), .008, M('wood'), 8)
    for x, z, r in ((-1.15, 2.7, .03), (-.45, 2.35, -.04), (.45, 2.75, .05), (1.2, 2.4, -.03)):      # croquis au mur
        box((x, 3.205, z), (.46, .006, .62), P('papier14', (.62, .55, .41), (.76, .70, .55), 5, .95, 0, 0), (0, r, 0), .001); k = P('mine_crayon', (.018, .016, .015), None, 5, .9, 0, 0); curve([(x - .05, 3.198, z - .25), (x - .035, 3.198, z), (x - .04, 3.198, z + .16), (x + .01, 3.198, z + .22), (x + .04, 3.198, z + .14), (x + .04, 3.198, z), (x + .06, 3.198, z - .25)], .004, k); curve([(x + .04, 3.198, z + .05), (x + .15, 3.198, z + .16)], .004, k); curve([(x - .04, 3.198, z + .02), (x - .14, 3.198, z + .12)], .004, k)
    for i in range(4): outil(('scie', 'marteau', 'cle', 'pince')[i], (-4.0 + i * .28, 3.19, 1.7))
    for i in range(9): x = rnd.choice((-1, 1)) * rnd.uniform(1.5, 3.8); y = rnd.uniform(-1.6, .6); box((x, y, .03), (rnd.uniform(.3, .8), rnd.uniform(.12, .25), .035), m_ecorce(), (0, 0, rnd.uniform(0, 3)), .008)
    for i in range(3): cyl((3.6 + i * .12, 2.8, 0), (3.75 + i * .12, 3.1, 3.0), .07, m_blinde(), 20)
if __name__ == '__main__':
    cache, which = sys.argv[1], sys.argv[2]; os.makedirs(cache, exist_ok=True); reset(); random.seed(4); globals()[which](); fige_tout(); bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{which}.blend', compress=False); print('OK', which, len(bpy.context.scene.objects), sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH'))
