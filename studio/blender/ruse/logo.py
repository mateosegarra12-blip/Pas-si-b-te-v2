"""Logo de la série : tête de général qui fait un clin d'oeil, fond transparent. python logo.py <cache> <sortie.png> [taille] [échantillons]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from objets import *
cache, out = sys.argv[1:3]; T = int(sys.argv[3]) if len(sys.argv) > 3 else 512; SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 24
bpy.ops.wm.open_mainfile(filepath=f'{cache}/vendeur.blend'); O = bpy.data.objects; corps, rig = O['CORPS'], O['RIG']; rnd = random.Random(4)
for o in list(O):
    if o.name in ('tablier', 'moustache') or 'shoes' in o.name: O.remove(o)
for sd, s in (('l', 1), ('r', -1)): rig.pose.bones['upperarm_' + sd].rotation_mode = 'XYZ'
def visage(**k):
    for b in corps.data.shape_keys.key_blocks:
        for n, v in k.items():
            if n.replace('_', '-') in b.name: b.value = v
visage(eye_left_closure=0, eye_right_closure=1.0, eyebrows_left_up=1.0, eyebrows_right_down=.9, mouth_corner_puller=.75, eye_left_opened_up=.25)
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
def pts(o): e = o.evaluated_get(dg); return [e.matrix_world @ v.co for v in e.to_mesh().vertices]
L = pts(corps); top = max(p.z for p in L); Q = [p for p in L if top - .13 < p.z < top - .05]; cx = sum(p.x for p in Q) / len(Q); y0, y1 = min(p.y for p in Q), max(p.y for p in Q); cy = (y0 + y1) / 2; ry = (y1 - y0) / 2; rx = max(abs(p.x - cx) for p in Q)
Y = pts(O['Human.high-poly']); EZ = (min(p.z for p in Y) + max(p.z for p in Y)) / 2; nez = min((p for p in L if abs(p.x - cx) < .02 and EZ - .07 < p.z < EZ), key=lambda p: p.y)
print('MESURES', top, EZ, nez, rx, ry, cx, cy)
NAVY = P('drapgen', (.010, .016, .040), (.024, .036, .085), 60, .92, 0, .35); OR = P('orgen', (.62, .36, .06), (1.0, .70, .22), 40, .30, 1, .25); ROUGE = P('rougegen', (.30, .012, .010), (.52, .030, .022), 60, .85, 0, .3); VERNIS = P('vernis', (.006, .006, .007), (.014, .014, .016), 8, .16, 0, .02); POIL = P('poilgen', (.50, .48, .45), (.92, .90, .86), 200, .75, 0, .5, (1, 1, 5))
suit = next(o for o in O if 'suit' in o.name); add(suit, NAVY)
for m in corps.data.materials:      # teint plus chaud, plus buriné
    if m.name.endswith('body'):
        n, l = nodes(m); b = bsdf(m).inputs['Base Color']; x = n.new('ShaderNodeMixRGB'); x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[2].default_value = (.84, .56, .40, 1)
        if b.links: l.new(b.links[0].from_socket, x.inputs[1]); l.new(x.outputs[0], b)
# ---- képi
def coque(nom, rows, m, N=96, av=0):
    """rows = (facteur du crâne, marge, hauteur) ; av = penche vers l'avant."""
    bm = bmesh.new(); R = [[bm.verts.new((cx + (rx * k + w) * math.cos(a), cy + (ry * k + w) * math.sin(a), z + av * math.sin(a))) for a in [2 * math.pi * i / N for i in range(N)]] for k, w, z in rows]
    for a, b in zip(R, R[1:]):
        for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i]))
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); o = O.new(nom, me); bpy.context.scene.collection.objects.link(o); add(o, m); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .003; return o
ZB = EZ + .070; ZM = ZB + .040; ZT = ZB + .088; AV = .010
coque('bandeau', [(1, .010, ZB), (1, .012, ZM)], NAVY, av=AV); coque('turban', [(1, .012, ZM), (1, .009, (ZM + ZT) / 2), (.97, .006, ZT)], ROUGE, av=AV * 1.0); coque('dessus', [(.97, .006, ZT), (.90, .004, ZT + .002), (.80, 0, ZT - .008), (.02, 0, ZT - .010)], ROUGE, av=AV)
for z, r in ((ZB + .001, .0022), (ZM, .0030), (ZT, .0026)):
    k = .97 if z == ZT else 1; w = .006 if z == ZT else .012; curve([(cx + (rx * k + w) * math.cos(a), cy + (ry * k + w) * math.sin(a), z + AV * math.sin(a)) for a in [i * 2 * math.pi / 48 for i in range(49)]], r, OR)
for d in (-90, 0, 180, 90):      # galons montants
    for e in (-3.2, 0, 3.2):
        a = math.radians(d + e); curve([(cx + (rx * k + w + .002) * math.cos(a), cy + (ry * k + w + .002) * math.sin(a), z + AV * math.sin(a)) for k, w, z in ((1, .012, ZM), (1, .009, (ZM + ZT) / 2), (.97, .006, ZT))], .0017, OR)
n = 30
for i in range(n):      # feuilles de chêne brodées
    for j, dz in ((0, .012), (1, .028)):
        a = math.radians(-90 + (i + .5 * j - n / 2) * 6.4); p = Vector((cx + (rx + .0135) * math.cos(a), cy + (ry + .0135) * math.sin(a), ZB + dz + AV * math.sin(a)))
        o = ball((0, 0, 0), 1, OR, None, 16, (.0088, .0022, .0044)); o.location = p; o.rotation_euler = (0, math.radians(28 if j else -28), a + math.pi / 2)
        if j == 0: ball(p + Vector((0, 0, .008)), .0022, OR, None, 10)
bm = bmesh.new(); R = []      # visière
for k in range(9):
    u = k / 8; row = []
    for i in range(41): a = math.radians(-160 + 140 * i / 40); f = max(0, math.sin(math.pi * i / 40)) ** .6; row.append(bm.verts.new((cx + (rx + .012 + .012 * u * f) * math.cos(a), cy + (ry + .012 + .058 * u * f) * math.sin(a), ZB + .002 + AV * math.sin(a) - (.027 * u ** 1.3) * f)))
    R.append(row)
for a, b in zip(R, R[1:]):
    for i in range(40): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
me = bpy.data.meshes.new('visiere'); bm.to_mesh(me); bm.free(); o = O.new('visiere', me); bpy.context.scene.collection.objects.link(o); add(o, VERNIS); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .004; curve([tuple(v) for v in [(cx + (rx + .024) * math.cos(a) * 1, cy + (ry + .012 + .058 * f) * math.sin(a), ZB + .002 + AV * math.sin(a) - .027 * f) for a, f in [(math.radians(-160 + 140 * i / 24), max(0, math.sin(math.pi * i / 24)) ** .6) for i in range(25)]]], .0022, OR)
# ---- moustache en guidon et sourcils blancs
from mathutils.bvhtree import BVHTree
bv = BVHTree.FromObject(corps, dg); iv = corps.matrix_world.inverted()
def face(x, z): h = bv.ray_cast(iv @ Vector((x, -1, z)), iv.to_3x3() @ Vector((0, 1, 0)))[0]; return corps.matrix_world @ h if h else Vector((x, cy - ry, z))
ZM_ = nez.z - .021; cu = bpy.data.curves.new('poils', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 1; cu.materials.append(POIL)
def brin(P_, r):
    s = cu.splines.new('BEZIER'); s.bezier_points.add(len(P_) - 1); m = len(P_) - 1
    for i, (q, p) in enumerate(zip(s.bezier_points, P_)): q.co = p; q.radius = r * (1 - .85 * (i / m) ** 2); q.handle_left_type = q.handle_right_type = 'AUTO'
for sx in (-1, 1):
    for i in range(230):
        v = rnd.uniform(-1, 1); e = rnd.random() ** .5; w = v * .0125; d = e * math.sqrt(1 - v * v) * .015 + .001; q = []
        for x, dz, k, dd in ((-.003, .003, .8, 0), (.018, -.001, 1.0, .002), (.036, -.008, .85, .003), (.054, -.006, .5, .004), (.067, .006, .28, .006), (.072, .021, .14, .008), (.064, .030, .05, .008)):
            b = face(cx + sx * min(x, .050), ZM_ + max(dz, -.01)); q.append((cx + sx * x + rnd.uniform(-.0006, .0006), min(b.y, nez.y + .034) - d * (k + .15) - dd + (.010 if x > .05 else 0), ZM_ + dz + w * k + rnd.uniform(-.0006, .0006)))
        brin(q, rnd.uniform(.0008, .0014))
o = O.new('poils', cu); bpy.context.scene.collection.objects.link(o)
b = O['Human.eyebrow001']; add(b, POIL) if False else None
for sx in (-1, 1):      # sourcils : un levé, un froncé (celui de l'oeil fermé)
    haut = sx > 0
    for i in range(210):
        u = rnd.random(); x = .014 + .040 * u; z = EZ + (.0205 + .009 * math.sin(math.pi * min(1, u * .8 + .1)) if haut else .011 + .008 * u) + rnd.uniform(-.0045, .0045) * (1 - .5 * u); p = face(cx + sx * x, z); q = face(cx + sx * (x + .011), z + (.002 if u < .5 else -.003)); brin([p + Vector((0, .001, 0)), (p + q) / 2 + Vector((0, -.0055, .001)), q + Vector((0, -.003, 0))], rnd.uniform(.0008, .0013))
# ---- col, épaulettes, boutons
nk = rig.matrix_world @ rig.data.bones['neck_01'].head_local; PC = [p for p in L if abs(p.z - nk.z - .045) < .015 and abs(p.x - cx) < .10]; ax = max(abs(p.x - cx) for p in PC); ya, yb = min(p.y for p in PC), max(p.y for p in PC); yc = (ya + yb) / 2; ay = (yb - ya) / 2
def anneau(z, m): return [(cx + (ax + m) * math.cos(a), yc + (ay + m) * math.sin(a), z + .018 * math.sin(a)) for a in [i * 2 * math.pi / 64 for i in range(65)]]
bm = bmesh.new(); R = [[bm.verts.new(p) for p in anneau(nk.z + dz, m)[:-1]] for dz, m in ((-.070, .050), (-.040, .024), (-.010, .014), (.022, .012))]
for a, b in zip(R, R[1:]):
    for i in range(64): bm.faces.new((a[i], a[(i + 1) % 64], b[(i + 1) % 64], b[i]))
me = bpy.data.meshes.new('col'); bm.to_mesh(me); bm.free(); o = O.new('col', me); bpy.context.scene.collection.objects.link(o); add(o, NAVY); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .004; curve(anneau(nk.z + .022, .013), .0026, OR)
for sx in (-1, 1):
    for k in range(5): a = math.radians(-90 + sx * (16 + 9 * k)); o = ball((0, 0, 0), 1, OR, None, 14, (.0085, .0025, .0045)); o.location = (cx + (ax + .017) * math.cos(a), yc + (ay + .017) * math.sin(a), nk.z + .000 + .018 * math.sin(a)); o.rotation_euler = (0, math.radians(30 * (-1) ** k), a + math.pi / 2)
bs = BVHTree.FromObject(suit, dg); js = suit.matrix_world.inverted()
def drap(o_, d): h = bs.ray_cast(js @ Vector(o_), js.to_3x3() @ Vector(d))[0]; return suit.matrix_world @ h if h else None
for sx in (-1, 1):
    S_ = [drap((cx + sx * x, yc + .005, top + 1), (0, 0, -1)) for x in (.085, .115, .145, .172)]; S_ = [p for p in S_ if p]
    if len(S_) > 1:
        for dy in (-.026, -.013, 0, .013, .026): curve([p + Vector((0, dy, .008)) for p in S_], .0075, OR)
        p = S_[-1]
        for i in range(34): a = math.radians(-100 + 200 * i / 33); r = Vector((sx * math.cos(a) * .024, math.sin(a) * .046, 0)); curve([p + r * .7 + Vector((0, 0, .010)), p + r * 1.15 + Vector((0, 0, .002)), p + r * 1.25 + Vector((0, 0, -.045))], .0034, OR)
for i in range(5):
    p = drap((cx, -1, nk.z - .082 - i * .05), (0, 1, 0))
    if p: ball(p, .0105, OR, None, 16, (1, .6, 1))
# ---- cadre et lumière
for o in O:
    if o.type == 'LIGHT': O.remove(o)
wd = bpy.data.worlds.new('w'); bpy.context.scene.world = wd; wd.use_nodes = True; bg = next(x for x in wd.node_tree.nodes if x.type == 'BACKGROUND'); bg.inputs[0].default_value = (.75, .82, .95, 1); bg.inputs[1].default_value = .45
C_ = Vector((cx, cy - .05, EZ - .012)); light('AREA', C_ + Vector((-.9, -1.3, .75)), C_, 24, (1, .86, .70), .6); light('AREA', C_ + Vector((1.1, -.9, .1)), C_, 7, (.75, .88, 1), .9)
for sx in (-1, 1): light('AREA', C_ + Vector((sx * .9, 1.0, .55)), C_, 42, (1, .97, .85), .5)
cam = camera(); look(cam, C_ + Vector((-.30, -1.75, -.09)), C_ + Vector((.004, 0, .017)), 158, 0, -5); setup(T, T, SPP); s = bpy.context.scene; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'AgX'
try: s.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
s.view_settings.exposure = .55; s.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True); print('OK')
