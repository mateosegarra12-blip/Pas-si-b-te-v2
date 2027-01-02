"""Insigne de la série : cavalier d'échecs casqué, sabres croisés, métal doré. python logo_insigne.py <police.ttf> <sortie.png> <texte 0|1> [taille] [échantillons]"""
import bpy, bmesh, math, sys, os, numpy as np
from mathutils import Vector
police, out = sys.argv[1:3]; TXT = int(sys.argv[3]); T = int(sys.argv[4]) if len(sys.argv) > 4 else 400; SPP = int(sys.argv[5]) if len(sys.argv) > 5 else 24
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; C = sc.collection.objects
def mat(nom, c, metal=0, r=.4, grain=0, vernis=0, c2=None, ech=8):
    m = bpy.data.materials.new(nom); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = r; b.inputs['Coat Weight'].default_value = vernis
    co = n.new('ShaderNodeTexCoord')
    if c2:      # usure : taches plus sombres
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = ech; t.inputs['Detail'].default_value = 8; l.new(co.outputs['Object'], t.inputs['Vector']); k = n.new('ShaderNodeValToRGB'); k.color_ramp.elements[0].position = .38; k.color_ramp.elements[1].position = .62; k.color_ramp.elements[0].color = (*c2, 1); k.color_ramp.elements[1].color = (*c, 1); l.new(t.outputs[0], k.inputs[0]); l.new(k.outputs[0], b.inputs['Base Color'])
    if grain:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 60; t.inputs['Detail'].default_value = 5; l.new(co.outputs['Object'], t.inputs['Vector']); u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = grain; u.inputs['Distance'].default_value = .01; l.new(t.outputs[0], u.inputs['Height']); l.new(u.outputs[0], b.inputs['Normal'])
    return m
OR = mat('or', (1.0, .60, .15), 1, .25, .12, c2=(.86, .47, .10), ech=3); ACIER = mat('acier', (.80, .83, .86), 1, .24, .06); KAKI = mat('kaki', (.050, .066, .020), 0, .5, .35, .25, (.034, .046, .014)); NOIR = mat('noir', (.006, .007, .005), 0, .7, .15, 0)
VERT = mat('vert', (.36, .86, .012), 0, .5); q = VERT.node_tree.nodes; q = next(x for x in q if x.type == 'BSDF_PRINCIPLED'); q.inputs['Emission Color'].default_value = (.36, .90, .01, 1); q.inputs['Emission Strength'].default_value = .55; KAKI2 = mat('kaki2', (.105, .135, .036), 0, .5, .35, .25, (.080, .104, .028)); CASQ = mat('casque', (.125, .150, .050), .15, .5, .55, .2, (.085, .105, .034)); CUIR = mat('cuir', (.10, .040, .014), 0, .5, .3); SOMBRE = mat('sombre', (.02, .012, .004), 0, .6)
def pose(o, m): C.link(o); o.data.materials.append(m); return o
def lisse(P, n=8):      # courbe passant par les points ; un point (x, y, 1) reste un angle vif
    R = []; N = len(P); V = [Vector(p[:2]) for p in P]; vif = [len(p) > 2 for p in P]
    for i in range(N):
        a, b, c, d = V[i - 1], V[i], V[(i + 1) % N], V[(i + 2) % N]; t0 = (c - a) * .5 if not vif[i] else (c - b); t1 = (d - b) * .5 if not vif[(i + 1) % N] else (c - b)
        for j in range(n): u = j / n; R.append(b * (2 * u**3 - 3 * u**2 + 1) + t0 * (u**3 - 2 * u**2 + u) + c * (-2 * u**3 + 3 * u**2) + t1 * (u**3 - u**2))
    return R
def plaque(P, z, h, m, biseau=.02, f=lambda p: p):
    c = bpy.data.curves.new('p', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = h / 2; c.bevel_depth = biseau; c.bevel_resolution = 4; c.offset = -biseau; s = c.splines.new('POLY'); s.points.add(len(P) - 1); s.use_cyclic_u = True
    for q, p in zip(s.points, P): x, y = f(p); q.co = (x, y, 0, 1)
    o = pose(bpy.data.objects.new('p', c), m); o.location.z = z; return o
def fil(P, r, m, boucle=False):
    c = bpy.data.curves.new('f', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(P) - 1); s.use_cyclic_u = boucle
    for q, p in zip(s.points, P): q.co = (*p, 1)
    return pose(bpy.data.objects.new('f', c), m)
def cercle(r, n=160): return [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]
def etoile(x, y, r, z, m, a0=90, h=.03): return plaque([(x + (r if i % 2 == 0 else r * .42) * math.cos(math.radians(a0 + 36 * i)), y + (r if i % 2 == 0 else r * .42) * math.sin(math.radians(a0 + 36 * i))) for i in range(10)], z, h, m, .008)
def larg(c, ft, t):      # largeur d'une lettre, par différence
    def m(x): q = bpy.data.curves.new('m', 'FONT'); q.body = x; q.font = ft; q.size = t; o = bpy.data.objects.new('m', q); C.link(o); bpy.context.view_layer.update(); w = o.dimensions.x; bpy.data.objects.remove(o); return w
    return m('I' + c + 'I') - m('II') + .016
# ---- médaillon
RI = .99 if TXT else 1.20
plaque(cercle(1.34), -.10, .10, OR, .035); plaque(cercle(1.285), -.01, .05, NOIR if TXT else KAKI, .01); K = .84 if TXT else 1.0
if TXT: plaque(cercle(RI), .02, .05, KAKI, .01)
fil([(x, y, .05) for x, y in cercle(1.30, 200)], .035, OR, True)
for k in range(2):      # cordon torsadé autour du fond
    n = 900; w = 46; fil([((RI + .020 * math.cos(w * a + k * math.pi)) * math.cos(a), (RI + .020 * math.cos(w * a + k * math.pi)) * math.sin(a), .07 + .020 * math.sin(w * a + k * math.pi)) for a in [2 * math.pi * i / n for i in range(n)]], .021, OR, True)
for i in range(24):      # rayons estampés
    a = math.radians(15 * i); b = math.radians(15 * i + 7.5); r = RI - .05; plaque([(.2 * math.cos(a), .2 * math.sin(a)), (r * math.cos(a), r * math.sin(a)), (r * math.cos(b), r * math.sin(b)), (.2 * math.cos(b), .2 * math.sin(b))], .062, .012, KAKI2, .004)
# ---- sabres croisés
for s in (1, -1):
    d = Vector((s * .80, .62)).normalized(); t = Vector((-d.y, d.x)) * s; f = lambda p, d=d, t=t: tuple((d * p[0] + t * (p[1] - .10 * (1 - (p[0] / 1.0) ** 2) + .05)) * K)
    lame = [(-.60 + 1.72 * i / 24, .060) for i in range(22)] + [(1.16, -.04)] + [(-.60 + 1.72 * i / 24, -.060) for i in range(23, -1, -1)]; z = .11 if s > 0 else .155
    plaque(lame, z, .03, ACIER, .018, f); G = [(-1.02, .05), (-1.02, -.05), (-.62, -.045), (-.62, .045)]; plaque(G, z + .01, .06, CUIR, .02, f)
    for i in range(6): x = -.97 + .06 * i; fil([(*f((x, -.055)), z + .068), (*f((x, 0)), z + .078), (*f((x, .055)), z + .068)], .009, OR)
    plaque([(-.64, -.16), (-.58, -.16), (-.58, .13), (-.64, .13)], z + .02, .06, OR, .02, f); q = f((-1.05, 0)); bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=.062 * K, location=(*q, z + .02)); bpy.context.object.data.materials.append(OR); bpy.ops.object.shade_smooth()
    fil([(*f((-1.03 + .42 * i / 16, -.15 * math.sin(math.pi * (.18 + .55 * i / 16)) - .01)), z + .05) for i in range(17)], .022 * K, OR)
# ---- cavalier
DX, DY = .07, -.05; g = lambda p: ((p[0] * .98 + DX) * K, (p[1] * .98 + DY) * K)
TETE = [(-.44, -.80, 1), (-.40, -.66), (-.24, -.46), (-.10, -.30), (-.06, -.16), (-.16, -.13), (-.32, -.17), (-.50, -.30), (-.64, -.385), (-.76, -.36), (-.80, -.27), (-.755, -.235, 1), (-.86, -.20), (-.90, -.09), (-.85, .03), (-.70, .18), (-.57, .36), (-.44, .58), (-.20, .72), (.10, .66), (.34, .48), (.48, .20), (.53, -.15), (.50, -.50), (.52, -.80, 1)]
plaque(lisse(TETE), .25, .08, OR, .03, g)
E = np.array([tuple(v) for v in lisse(TETE, 12)]); E2 = np.roll(E, -1, 0); PAS = .008; X = np.arange(-.95, .60, PAS); Y = np.arange(-.84, .80, PAS); GX, GY = np.meshgrid(X, Y)
D = np.full(GX.shape, 9.0); DED = np.zeros(GX.shape, bool)
for (ax, ay), (bx, by) in zip(E, E2):      # distance au contour, dedans ou dehors
    dx, dy = bx - ax, by - ay; t = np.clip(((GX - ax) * dx + (GY - ay) * dy) / max(dx * dx + dy * dy, 1e-12), 0, 1); D = np.minimum(D, np.hypot(GX - ax - t * dx, GY - ay - t * dy)); DED ^= ((ay > GY) != (by > GY)) & (GX < ax + dx * (GY - ay) / (dy if dy else 1e-12))
bosse = lambda x, y, r, h: h * np.exp(-(((GX - x) ** 2 + (GY - y) ** 2) / r ** 2)); D = np.where(DED, D, 0)
Z = .19 * np.sqrt(np.clip(1 - (1 - np.clip(D / .27, 0, 1)) ** 2, 0, 1)); m = np.clip(D / .06, 0, 1)      # dôme, puis muscles
Z += m * (bosse(-.20, .06, .17, .075) + bosse(-.80, -.12, .09, .05) - bosse(-.50, .10, .085, .05) + bosse(-.60, .17, .07, .03) - bosse(-.02, -.06, .08, .05) - bosse(-.60, -.06, .10, .025))
for x0, y0, x1, y1 in ((.02, .10, .10, -.62), (.16, .12, .26, -.62)):      # plis de l'encolure
    t = np.clip((GY - y0) / (y1 - y0), 0, 1); Z -= m * .030 * np.exp(-((GX - (x0 + (x1 - x0) * t + .05 * np.sin(t * 3.1))) / .030) ** 2) * np.sin(np.pi * t)
for _ in range(10): Z = np.where(DED, (Z + np.roll(Z, 1, 0) + np.roll(Z, -1, 0) + np.roll(Z, 1, 1) + np.roll(Z, -1, 1)) / 5, 0)
zs = lambda p: .305 + float(Z[min(len(Y) - 1, max(0, round((p[1] + .84) / PAS))), min(len(X) - 1, max(0, round((p[0] + .95) / PAS)))])
bm = bmesh.new(); ids = {(a, b): bm.verts.new((*g((X[b], Y[a])), .305 + Z[a, b])) for a, b in zip(*np.nonzero(DED & (D > .012)))}
for a, b in ids:
    q = [(a, b), (a, b + 1), (a + 1, b + 1), (a + 1, b)]
    if all(k in ids for k in q): bm.faces.new([ids[k] for k in q])
me = bpy.data.meshes.new('tete'); bm.to_mesh(me); bm.free(); pose(bpy.data.objects.new('tete', me), OR)
for p in me.polygons: p.use_smooth = True
for i in range(7):      # crinière
    u = i / 6; x = .22 + .33 * math.sin(u * 1.9); y = .50 - 1.12 * u; a = math.radians(38 - 62 * u); d = Vector((math.cos(a), math.sin(a))); t = Vector((-d.y, d.x)); c = Vector((x, y))
    plaque(lisse([tuple(c - d * .16 + t * .10), (*(c + d * .17 - t * .10), 1), tuple(c - d * .10 - t * .10), tuple(c - d * .22)], 6), .46 + .004 * i, .07, OR, .034, g)
oe = zs((-.50, .09)) + .02
plaque(lisse([(-.635, .035, 1), (-.52, .135), (-.37, .165, 1), (-.46, .055)], 8), oe, .012, SOMBRE, .004, g); plaque(lisse([(-.575, .065), (-.52, .115), (-.44, .12), (-.48, .065)], 8), oe + .014, .010, VERT, .004, g); bpy.ops.mesh.primitive_uv_sphere_add(radius=.019 * K, location=(*g((-.51, .09)), oe + .025)); bpy.context.object.data.materials.append(SOMBRE)      # oeil malin
fil([(*g(p), oe + .03) for p in lisse([(-.69, .055, 1), (-.56, .15), (-.40, .20), (-.30, .20, 1)], 8)[:24]], .030 * K, OR)
plaque(lisse([(-.835, -.06), (-.785, -.015), (-.745, -.065), (-.80, -.115)], 6), zs((-.79, -.06)) + .004, .012, SOMBRE, .004, g)
fil([(*g(p), zs(p) + .002) for p in lisse([(-.775, -.235, 1), (-.68, -.235), (-.58, -.18), (-.525, -.07, 1)], 8)[:24]], .015 * K, SOMBRE)
for x0, x1, y, h, m in ((-.52, .60, -.84, .10, OR), (-.60, .68, -.97, .13, OR)): plaque([(x0, y - h / 2), (x1, y - h / 2), (x1, y + h / 2), (x0, y + h / 2)], .28, .14, m, .035, g)
for dx, z, m in ((0, .34, OR), (-.20, .22, OR)):      # oreilles au-dessus du casque
    plaque(lisse([(-.02 + dx, .80, 1), (-.01 + dx, 1.00), (.10 + dx, 1.19, 1), (.17 + dx, 1.00), (.18 + dx, .80, 1)], 8), z, .06, m, .035, g); plaque(lisse([(.045 + dx, .84, 1), (.045 + dx, .99), (.095 + dx, 1.09, 1), (.125 + dx, .99), (.125 + dx, .84, 1)], 8), z + .07, .01, CUIR, .004, g)
# ---- casque
cx, cy = g((-.15, .53)); inc = math.radians(-17 + 34); A = .50 * K; B = .46 * K; bm = bmesh.new(); N = 96; R = []
for j in range(25):
    v = j / 24; e = math.sin(v * math.pi / 2); ray = math.cos(v * math.pi / 2) ** .80 if j < 24 else 0
    R.append([bm.verts.new((A * ray * math.cos(a), B * e, .36 * K * ray * math.sin(a))) for a in [2 * math.pi * i / N for i in range(N)]])
bas = []
for k, (ex, dy) in enumerate(((1.13, -.085), (1.12, -.10), (1.06, -.07))): bas.append([bm.verts.new((A * ex * math.cos(a), dy * K - .05 * K * math.cos(a) ** 2 * (1 if math.cos(a) > 0 else .3), .36 * K * ex * math.sin(a))) for a in [2 * math.pi * i / N for i in range(N)]])
R = bas[::-1] + R
for a, b in zip(R, R[1:]):
    for i in range(N): bm.faces.new((a[i], b[i], b[(i + 1) % N], a[(i + 1) % N]))
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('casque'); bm.to_mesh(me); bm.free(); o = pose(bpy.data.objects.new('casque', me), CASQ); o.location = (cx, cy, .36); o.rotation_euler = (math.radians(12), 0, inc)
for p in me.polygons: p.use_smooth = True
bpy.context.view_layer.update(); M = o.matrix_world
fil([tuple(M @ Vector((A * 1.13 * math.cos(a), -.092 * K - .05 * K * math.cos(a) ** 2 * (1 if math.cos(a) > 0 else .3), .36 * K * 1.13 * math.sin(a)))) for a in [math.pi * i / 60 for i in range(61)]], .018 * K, CASQ)
e = etoile(0, 0, .17 * K, 0, OR, h=.03); e.location = M @ Vector((-.02, .21 * K, .335 * K)); e.rotation_euler = (math.radians(-18), 0, inc)
fil([(*g(p), q) for p, q in ((p, zs(p) + .012) for p in lisse([(-.33, .24, 1), (-.27, .05), (-.17, -.10), (-.10, -.20, 1)], 8)[:24])], .026 * K, CUIR)      # jugulaire
# ---- texte en couronne
if TXT:
    ft = bpy.data.fonts.load(police); mot = 'RUSE DE GUERRE'; H = .205; W = [larg(c, ft, H * 1.42) for c in mot]; rt = 1.063; a = sum(W) / rt / 2 + math.pi / 2
    for c, w in zip(mot, W):
        a -= w / rt / 2
        if c != ' ':
            q = bpy.data.curves.new('t', 'FONT'); q.body = c; q.font = ft; q.size = H * 1.42; q.align_x = 'CENTER'; q.extrude = .022; q.bevel_depth = .005; q.bevel_resolution = 2; t = pose(bpy.data.objects.new('t', q), VERT); t.location = (rt * math.cos(a), rt * math.sin(a), .045); t.rotation_euler.z = a - math.pi / 2
        a -= w / rt / 2
    for d in range(-90 - 44, -90 + 45, 22): etoile(1.145 * math.cos(math.radians(d)), 1.145 * math.sin(math.radians(d)), .085, .045, OR, d + 180)
# ---- lumière, caméra
def aire(p, e, t, c=(1, 1, 1)): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = t; l.color = c; o = bpy.data.objects.new('l', l); C.link(o); o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
aire((-2.6, 3.0, 4.2), 260, 1.6, (1, .95, .86)); aire((3.4, .6, 3.0), 90, 1.8, (.80, .90, 1)); aire((0, -3.4, 3.2), 60, 2.5, (1, .85, .65)); 
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .60, .66, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 2.86; o = bpy.data.objects.new('c', c); C.link(o); o.location = (0, 0, 8); sc.camera = o
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = T; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = .1
sc.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True); print('OK')
