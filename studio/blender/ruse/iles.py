"""Mer tropicale : végétation, îles, dragueur de mines de 56 m et son camouflage, avion de chasse, péniche, ancre, sillage."""
from objets import *
from acteur import bake_children
from mathutils import noise, Quaternion, Euler
from mathutils.bvhtree import BVHTree
def m_feuille(nom, a, b):
    """Feuillage : teinte différente pour chaque plante et chaque feuille."""
    m = bpy.data.materials.get(nom)
    if m: return m
    m = P(nom, a, b, 1.3, .55, 0, 0); n, l = nodes(m); s = bsdf(m); c = s.inputs['Base Color'].links[0].from_socket; oi = n.new('ShaderNodeObjectInfo'); h = n.new('ShaderNodeHueSaturation'); r = n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = .62; r.inputs['To Max'].default_value = 1.45; l.new(oi.outputs['Random'], r.inputs[0]); l.new(r.outputs[0], h.inputs['Value']); q = n.new('ShaderNodeMapRange'); q.inputs['To Min'].default_value = .475; q.inputs['To Max'].default_value = .515; l.new(oi.outputs['Random'], q.inputs[0]); l.new(q.outputs[0], h.inputs['Hue']); l.new(c, h.inputs['Color']); l.new(h.outputs[0], s.inputs['Base Color']); return m
VERTF, VERTP = lambda: m_feuille('feuille', (.050, .130, .018), (.215, .400, .050)), lambda: m_feuille('palme', (.080, .160, .020), (.31, .46, .07))
def feuille(bm, p, d, L, w, tombe=.3, n=3, mi=0):
    """Une feuille pliée au milieu, de p vers d, longueur L."""
    d = Vector(d).normalized(); u = d.cross(Vector((0, 0, 1))); u = u.normalized() if u.length > .05 else Vector((1, 0, 0)); R = []
    for k in range(n + 1): t = k / n; c = Vector(p) + d * L * t + Vector((0, 0, -tombe * L * t * t)); f = w * math.sin(math.pi * (.12 + .88 * t) ** .8) if k < n else 0; up = Vector((0, 0, f * .35)); R.append([bm.verts.new(c - u * f + up), bm.verts.new(c), bm.verts.new(c + u * f + up)])
    for a, b in zip(R, R[1:]):
        for j in (0, 1): q = bm.faces.new((a[j], a[j + 1], b[j + 1], b[j])); q.material_index = mi; q.smooth = True
def maille(nom, bm, mats): me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); [me.materials.append(m) for m in mats]; o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o); return o
def tige(bm, pts, r0, r1, mi, N=7):
    R = []
    for k, p in enumerate(pts): r = r0 + (r1 - r0) * k / (len(pts) - 1); R.append([bm.verts.new(Vector(p) + Vector((r * math.cos(a), r * math.sin(a), 0))) for a in [2 * math.pi * i / N for i in range(N)]])
    for a, b in zip(R, R[1:]):
        for i in range(N): q = bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i])); q.material_index = mi; q.smooth = True
def plantes():
    """Modèles : PALMIER (6 m), FEUILLU (5 m), BUISSON (rayon 1 m), BRANCHE (1,6 m)."""
    T_ = P('tronc', (.10, .075, .05), (.26, .20, .14), 9, .9, 0, .5, (1, 1, 5)); r = random.Random(5); L = []
    bm = bmesh.new(); tr = [(.9 * (k / 9) ** 2, 0, 5.4 * k / 9) for k in range(10)]; tige(bm, tr, .17, .09, 1, 9); top = Vector(tr[-1])
    for i in range(15):
        a = i * 2.399; el = .75 - 1.05 * i / 15; d = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el))); Lf = r.uniform(2.0, 2.5); pr = None
        for k in range(1, 18): t = k / 17; p = top + d * Lf * t + Vector((0, 0, -1.15 * t ** 2.1)); u = d.cross(Vector((0, 0, 1))).normalized(); [feuille(bm, p, u * s + d * .75 + Vector((0, 0, -.25)), .78 * math.sin(math.pi * (.14 + .80 * t)) + .08, .042, .35, 2, 0) for s in (-1, 1)]
    for i in range(5): a = i * 1.3; bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.13, matrix=Matrix.Translation(top + Vector((.16 * math.cos(a), .16 * math.sin(a), -.16)))); 
    L.append(maille('PALMIER', bm, (VERTP(), T_)))
    def touffe(bm, c, R_, n, lf, w, bas=-.2, mi=0):
        for i in range(n): z = r.uniform(bas, 1); a = r.uniform(0, 6.283); s = math.sqrt(max(0, 1 - z * z)); d = Vector((s * math.cos(a), s * math.sin(a), z)); feuille(bm, Vector(c) + d * R_ * r.uniform(.62, .95), d + Vector((r.uniform(-.7, .7), r.uniform(-.7, .7), r.uniform(-.35, .5))), lf * r.uniform(.7, 1.25), w, .35, 2, mi)
    def coeur(bm, c, R_): n0 = len(bm.faces); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=R_ * .62, matrix=Matrix.Translation(c)); bm.faces.ensure_lookup_table(); [(setattr(bm.faces[i], 'material_index', 2), setattr(bm.faces[i], 'smooth', True)) for i in range(n0, len(bm.faces))]
    O_ = P('feuilleombre', (.008, .020, .004), (.022, .044, .008), 5, .9, 0, 0)
    bm = bmesh.new(); tige(bm, [(0, 0, 0), (.1, 0, 1.2), (.05, .05, 3)], .16, .10, 1)
    for c, R_ in (((0, 0, 3.7), 1.25), ((.95, .2, 3.0), .95), ((-.8, .5, 3.1), 1.0), ((.1, -.95, 2.95), .95), ((-.3, .2, 4.4), .8)): coeur(bm, c, R_); touffe(bm, c, R_, 210, .46, .085)
    L.append(maille('FEUILLU', bm, (VERTF(), T_, O_)))
    bm = bmesh.new()
    for c, R_ in (((0, 0, .35), .85), ((.5, .3, .25), .55), ((-.45, .25, .3), .6), ((.05, -.5, .2), .55)): coeur(bm, c, R_ * .9); touffe(bm, c, R_, 105, .40, .075, -.1)
    L.append(maille('BUISSON', bm, (VERTF(), T_, O_)))
    bm = bmesh.new(); tige(bm, [(0, 0, 0), (.03, 0, .5), (.0, .04, 1.0), (.05, 0, 1.5)], .022, .007, 1, 6)
    for i in range(64): t = .22 + .78 * i / 64; a = i * 2.399; feuille(bm, (.02, .02, 1.5 * t), (math.cos(a), math.sin(a), .75), .30 * (1.2 - .5 * t), .060, .5, 3, 0)
    L.append(maille('BRANCHE', bm, (VERTF(), T_))); return L
def copie(nom, p, s=1, rz=0, inc=(0, 0), parent=None): o = bpy.data.objects.new('v', bpy.data.objects[nom].data); bpy.context.scene.collection.objects.link(o); o.location = p; o.scale = (s, s, s) if not hasattr(s, '__len__') else s; o.rotation_euler = (inc[0], inc[1], rz); o.parent = parent; return o
# ---------------------------------------------------------------- îles
def m_ile():
    m = bpy.data.materials.get('ile')
    if m: return m
    m = P('ile', (.030, .060, .012), (.085, .150, .032), .8, .95, 0, .6); n, l = nodes(m); b = bsdf(m); s = b.inputs['Base Color'].links[0].from_socket; g = n.new('ShaderNodeNewGeometry'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], sp.inputs[0]); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .5; ad = n.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .9; l.new(nz.outputs[0], ad.inputs[0]); l.new(sp.outputs['Z'], ad.inputs[2]); r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .36, .44; e[0].color, e[1].color = (0, 0, 0, 1), (1, 1, 1, 1); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Max'].default_value = 4; l.new(ad.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], r.inputs[0]); x = n.new('ShaderNodeMixRGB'); x.inputs[1].default_value = (.58, .46, .29, 1); l.new(r.outputs[0], x.inputs[0]); l.new(s, x.inputs[2]); l.new(x.outputs[0], b.inputs['Base Color']); return m
def haut_fond(x, y, a, b, rz=0, coul=(.10, .52, .50), z=.05, f=.8):
    """Eau claire autour d'une côte, qui se fond dans la mer."""
    m = bpy.data.materials.get('hautfond')
    if not m:
        m = bpy.data.materials.new('hautfond'); m.use_nodes = True; n, l = nodes(m); out = next(q for q in n if q.type == 'OUTPUT_MATERIAL'); d = bsdf(m); d.inputs['Base Color'].default_value = (*coul, 1); d.inputs['Roughness'].default_value = .25; tr = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader'); tc = n.new('ShaderNodeTexCoord'); g = n.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'; l.new(tc.outputs['Object'], g.inputs[0]); q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = 2.2; q.use_clamp = True; l.new(g.outputs[1], q.inputs[0]); k = n.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = f; l.new(q.outputs[0], k.inputs[0]); l.new(k.outputs[0], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(d.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
    bpy.ops.mesh.primitive_circle_add(vertices=64, radius=1, fill_type='NGON', location=(x, y, z)); o = bpy.context.object; o.scale = (a, b, 1); o.rotation_euler.z = rz; o.data.materials.append(m); o.name = 'HAUTFOND'; o.visible_shadow = False; return o
def relief_ile(x, y, a, b, H, seed):
    an = math.atan2(y / b, x / a); r = math.hypot(x / a, y / b) / (1 + .16 * noise.noise((math.cos(an) * 1.6, math.sin(an) * 1.6, seed * 3.1))); z = H * max(0, 1 - r * r) ** .75 * (.8 + .55 * noise.noise((x * .11, y * .11, seed))) if r < 1 else 0; return z + (1.02 - r) * 3.2 if r > .88 else z + .45
def ile(x0, y0, a, b, H, seed=1, rz=0, n=150, palmes=14, nom='ILE', fond_=True):
    """Île : relief, plage, rochers, forêt. a, b demi-axes."""
    r = random.Random(seed); R = Matrix.Rotation(rz, 3, 'Z'); W = lambda x, y, z: Vector((x0, y0, 0)) + R @ Vector((x, y, z)); bm = bmesh.new(); N = 70; G = [[bm.verts.new(W(x, y, max(-2, relief_ile(x, y, a, b, H, seed)))) for x in [a * 1.5 * (2 * i / N - 1) for i in range(N + 1)]] for y in [b * 1.5 * (2 * j / N - 1) for j in range(N + 1)]]
    for j in range(N):
        for i in range(N): bm.faces.new((G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i])).smooth = True
    o = maille(nom, bm, (m_ile(),)); ro = P('rocher', (.05, .045, .04), (.20, .18, .155), 1.2, .9, 0, 1.0); L = []
    for i in range(int(n)):
        for _ in range(40):
            x, y = r.uniform(-a, a), r.uniform(-b, b); q = math.hypot(x / a, y / b)
            if q < .90: break
        z = relief_ile(x, y, a, b, H, seed); s = r.uniform(.75, 1.25) * (.55 + .45 * (1 - q)) * min(1.5, .55 + H / 12); k = 'FEUILLU' if i % 3 and q < .8 else 'BUISSON'; copie(k, W(x, y, z - .3), s * (1.5 if k == 'BUISSON' else 1.05), r.uniform(0, 6.28))
    for i in range(palmes): an = r.uniform(0, 6.283); q = r.uniform(.70, .96); x, y = a * q * math.cos(an), b * q * math.sin(an); copie('PALMIER', W(x, y, relief_ile(x, y, a, b, H, seed) - .1), r.uniform(.8, 1.35), an + rz + r.uniform(-.6, .6), (r.uniform(-.1, .1), r.uniform(-.05, .2)))
    for i in range(16): an = r.uniform(0, 6.283); k = r.uniform(.3, 1.5) * min(1.3, H / 7); q = ball(W(a * r.uniform(.95, 1.10) * math.cos(an), b * r.uniform(.95, 1.10) * math.sin(an), .05), k, ro, None, 14, (1, r.uniform(.7, 1.2), .8)); disp(q, k * .5, k * .6, 1); L.append(q)
    fond_ and haut_fond(x0, y0, a * 1.9, b * 2.1, rz); return o
def mer(coul=(.008, .105, .165), z=0, ech=.35):
    """Grande mer plate ; renvoie f(t) qui fait bouger les vaguelettes."""
    bpy.ops.mesh.primitive_plane_add(size=5000, location=(0, 0, z)); o = bpy.context.object; o.name = 'MERG'; m = sea_mat(); m.name = 'mergrande'; add(o, m); bsdf(m).inputs['Base Color'].default_value = (*coul, 1); n = nodes(m)[0]; v = n['VAGUE']; v.inputs['Scale'].default_value = (ech,) * 3; bu = next(x for x in n if x.type == 'BUMP'); bu.inputs['Strength'].default_value = .75; bu.inputs['Distance'].default_value = .8; bsdf(m).inputs['Roughness'].default_value = .16; l = m.node_tree.links; cd = n.new('ShaderNodeCameraData'); mr = n.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs['From Min'].default_value = 40; mr.inputs['From Max'].default_value = 420; mr.inputs['To Min'].default_value = .75; mr.inputs['To Max'].default_value = .10; l.new(cd.outputs['View Distance'], mr.inputs[0]); l.new(mr.outputs[0], bu.inputs['Strength'])      # vagues adoucies au loin : pas de scintillement
    def f(t): v.inputs['Location'].default_value = (t * .10, t * .17, t * .22)
    return f
# ---------------------------------------------------------------- navire
def pont(y): return 2.55 + 1.9 * max(0, (y - 6) / 22) ** 2.0
def large_(y): t = y / 28; return 3.9 * (1 - max(0, t) ** 3.2 * .97) * (1 - .22 * max(0, -t) ** 5)
def dragueur_():
    """Petit navire de guerre gris, 56 m, proue vers +y, flottaison z=0. Construit en vraie grandeur : on peut marcher sur le pont."""
    e = empty('BATEAU'); gr = P('grismarine', (.115, .135, .15), (.225, .25, .27), .7, .55, .25, .12); gf = P('grisfonce', (.03, .035, .04), (.075, .085, .09), 1.5, .5, .4, .1); rg = P('rougeq', (.16, .025, .015), (.26, .045, .03), .8, .7, 0, .2); pl = P('pontbois', (.17, .115, .065), (.36, .26, .165), 1.1, .8, 0, .45, (9, .5, 1)); la = M('brass'); vi = P('vitre', (.01, .02, .03), (.03, .05, .06), 3, .12, .2, 0); bl = P('blancn', (.55, .54, .50), (.74, .73, .69), 3, .6, 0, .05); k = dict(parent=e)
    N = 60; bm = bmesh.new(); S = []
    for i in range(N + 1):
        y = -28 + 56 * i / N; w, D = large_(y), pont(y); t = y / 28; q = []
        for z, f in ((-2.1, .02), (-1.9, .55), (-1.2, .86), (0, .96), (.25, .965), (D * .6, 1), (D, 1.02)): av = max(0, t) ** 4; q.append((max(.03, w * (f - .30 * av * (1 - (z + 2.1) / (D + 2.1)))), y + av * (z - D) * .28, z + (max(0, -t) ** 6 * 1.5 if z < 0 else 0)))
        S.append([bm.verts.new((-x, a, b)) for x, a, b in q[::-1]] + [bm.verts.new(c) for c in q])
    for a, b in zip(S, S[1:]):
        for j in range(len(a) - 1): f = bm.faces.new((a[j], b[j], b[j + 1], a[j + 1])); f.material_index = 1 if 3 <= j <= 9 and max(v.co.z for v in f.verts) < .26 else 0; f.smooth = True
        bm.faces.new((a[0], a[-1], b[-1], b[0])).material_index = 2
    bm.faces.new(S[0]); bm.faces.new(S[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = maille('coque', bm, (gr, rg, pl)); o.parent = e
    for sx in (-1, 1):      # liston, garde-corps, ancre
        curve([(sx * (large_(y) * 1.02 + .02), y, pont(y) + .02) for y in range(-28, 29, 4)], .06, gr, 'liston', e)
        for h in (.5, 1.0): curve([(sx * large_(y) * .99, y, pont(y) + h) for y in range(-27, 27, 3)], .014, gr, 'rambarde', e)
        for y in range(-27, 27, 2): cyl((sx * large_(y) * .99, y, pont(y)), (sx * large_(y) * .99, y, pont(y) + 1.0), .018, gr, 8, None, e)
    for y, l_, w_, h_ in ((7.0, 9.0, 4.6, 2.3), (-7.5, 11.0, 4.0, 2.1)): box((0, y, pont(y) + h_ / 2 - .05), (w_, l_, h_), gr, bev=.10, **k); [box((sx * (w_ / 2 + .01), y + (i - 1.5) * l_ * .2, pont(y) + h_ * .62), (.05, .38, .38), vi, bev=.15, **k) for sx in (-1, 1) for i in range(4)]; [box((sx * (w_ / 2 + .01), y - l_ * .42, pont(y) + .95), (.07, .75, 1.8), gf, bev=.06, **k) for sx in (-1, 1)]
    z = pont(7) + 2.25; box((0, 7.6, z + 1.1), (4.0, 4.6, 2.2), gr, bev=.12, **k); box((0, 7.6, z + 2.24), (4.5, 5.2, .10), gr, bev=.04, **k)
    for i in range(6): box((-1.55 + i * .62, 9.92, z + 1.45), (.50, .05, .62), vi, bev=.02, **k)
    for sx in (-1, 1): [box((sx * 2.02, 9.2 - i * .85, z + 1.45), (.05, .62, .62), vi, bev=.02, **k) for i in range(4)]; box((sx * 2.8, 8.4, z + .06), (1.6, 2.2, .12), gr, bev=.02, **k); cyl((sx * 3.3, 8.6, z + .1), (sx * 3.3, 8.6, z + 1.2), .07, gf, 12, None, e); ball((sx * 3.3, 8.6, z + 1.35), .28, gf, e, 20, (1, .8, 1))
    for i in range(9): a = math.pi * 2 * i / 9; cyl((1.9 * math.cos(a) * .9, 7.4 + 2.2 * math.sin(a), z + 2.3), (1.9 * math.cos(a) * .9, 7.4 + 2.2 * math.sin(a), z + 3.2), .02, gr, 6, None, e)
    cyl((0, -3.4, pont(0) + 1.9), (0, -3.9, pont(0) + 6.4), .95, gr, 32, .88, e); cyl((0, -3.85, pont(0) + 6.1), (0, -3.92, pont(0) + 6.5), .93, gf, 32, .92, e); tore((0, -3.65, pont(0) + 4.3), .94, .05, gf, parent=e)      # cheminée
    for sx in (-1, 1): [(cyl((sx * 1.5, y, pont(0) + 2), (sx * 1.5, y, pont(0) + 3.1), .16, gr, 16, None, e), ball((sx * 1.5, y + .1, pont(0) + 3.2), .30, gr, e, 18, (1, 1, .9))) for y in (-6.2, -8.6, -10.8)]
    zm = pont(4); cyl((0, 3.6, zm), (0, 3.4, zm + 12.5), .16, gr, 14, .06, e); cyl((-2.2, 3.45, zm + 9), (2.2, 3.45, zm + 9), .05, gr, 8, None, e); cyl((0, 3.5, zm + 7.0), (0, 3.5, zm + 7.9), .55, gr, 20, .6, e); cyl((0, -14.2, 2.5), (0, -14.2, 8.5), .11, gr, 12, .05, e); [curve([(x, 3.45, zm + 9), (x * .4, -5, zm + 6.5), (0, -14.2, 8.3)], .012, gf, 'antenne', e) for x in (-2, 2)]; [curve([(0, 3.45, zm + 11.5), (sx * 3.4, -1.0, 2.6)], .012, gf, 'hauban', e) for sx in (-1, 1)]; curve([(0, 3.4, zm + 11.8), (0, 15, zm + 5), (0, 26.5, pont(26.5) + .6)], .012, gf, 'etai', e)
    def canon(y, h, L_, s=1.0, dos=False):
        d = -1 if dos else 1; cyl((0, y, h), (0, y, h + .55 * s), .75 * s, gf, 28, .55 * s, e); box((0, y - d * .05, h + 1.05 * s), (.5 * s, 1.1 * s, .5 * s), gf, bev=.06, **k); cyl((0, y, h + 1.15 * s), (0, y + d * L_, h + 1.15 * s + L_ * .16), .10 * s, gf, 18, .065 * s, e); cyl((0, y + d * .3, h + 1.0 * s), (0, y + d * L_ * .45, h + 1.0 * s + L_ * .07), .07 * s, gf, 12, None, e)
        for sx in (-1, 1): box((sx * .62 * s, y + d * .55 * s, h + 1.15 * s), (.92 * s, .05, 1.35 * s), gr, (math.radians(-d * 12), 0, sx * d * -.16), .03, e); tore((sx * .42 * s, y - d * .2, h + 1.0 * s), .15 * s, .016, gf, (0, math.radians(90), 0), e, 20)
    canon(17.5, pont(17.5), 3.4, 1.15); canon(-15.8, 2.55, 2.0, .8, True)
    for sx in (-1, 1): cyl((sx * 1.2, -11.6, pont(0) + 2.05), (sx * 1.2, -11.6, pont(0) + 2.9), .12, gf, 12, None, e); [cyl((sx * 1.2, -11.8, pont(0) + 3.0 + d), (sx * 1.2 + sx * .5, -13.1, pont(0) + 3.5 + d), .035, gf, 8, None, e) for d in (0, .14)]
    cyl((-1.1, -21.5, 3.1), (1.1, -21.5, 3.1), .55, gf, 28, None, e); [cyl((sx * 1.1, -21.5, 3.1), (sx * 1.2, -21.5, 3.1), .85, gf, 28, None, e) for sx in (-1, 1)]; [cyl((sx * 2.4, -26, 2.5), (sx * 2.7, -28.3, 5.0), .10, gf, 10, None, e) for sx in (-1, 1)]; [cyl((sx * 2.1, y, 2.5), (sx * 2.1, y, 3.3), .30, gf, 18, None, e) for sx in (-1, 1) for y in (-23.6, -24.4, -25.2)]; [box((x, -18.6, 2.85), (.8, .8, .65), pl, bev=.03, **k) for x in (-1.9, 1.9)]
    for sx in (-1, 1): ball((sx * 2.75, -6.5, pont(0) + 2.2), 1, bl, e, 24, (.72, 2.9, .62)); [cyl((sx * 2.9, y, 2.5), (sx * 3.1, y, 5.6), .07, gr, 10, None, e) for y in (-8.9, -4.1)]; tore((sx * 2.36, 4.0, pont(4) + 1.35), .33, .07, P('bouee', (.55, .09, .03), (.70, .14, .05), 5, .6, 0, 0), (0, math.radians(90), 0), e, 28)
    cyl((0, 23.0, pont(23)), (0, 23.0, pont(23) + .8), .38, gf, 24, .30, e); [cyl((sx * .9, 21, pont(21)), (sx * .9, 21, pont(21) + .45), .16, gf, 14, None, e) for sx in (-1, 1)]; cyl((0, 27.0, pont(27)), (0, 27.0, pont(27) + 2), .04, gr, 8, None, e); cyl((0, -27.6, 2.5), (0, -28.2, 5.9), .05, gr, 8, None, e)
    for sx in (-1, 1): cyl((sx * 1.15, -24.4, -1.2), (sx * 1.15, -19, -1.1), .11, gf, 12, None, e); [box((sx * 1.15 + .42 * math.cos(a), -24.5, -1.2 + .42 * math.sin(a)), (.75, .05, .26), la, (0, -a, 0), .05, e) for a in (.4, 2.49, 4.59)]; cyl((sx * 1.15, -24.7, -1.2), (sx * 1.15, -24.3, -1.2), .15, la, 16, None, e)
    box((0, -25.6, -1.1), (.12, 1.2, 1.9), rg, bev=.05, **k); return e
def drapeau(w=1.9, h=1.25, bandes=((.40, .02, .02), (.75, .73, .69), (.02, .05, .22))):
    """Pavillon à trois bandes horizontales ; renvoie (objet, f(t)). Hampe en x=0, flotte vers -y."""
    bm = bmesh.new(); N = 26; R = [[bm.verts.new((0, -w * i / N, h * (j / 6 - .5))) for i in range(N + 1)] for j in range(7)]
    for j in range(6):
        for i in range(N): f = bm.faces.new((R[j][i], R[j][i + 1], R[j + 1][i + 1], R[j + 1][i])); f.material_index = 2 - j // 2; f.smooth = True
    o = maille('DRAPEAU', bm, [P(f'dr{i}', c, c, 30, .85, 0, .1) for i, c in enumerate(bandes)]); base = [v.co.copy() for v in o.data.vertices]
    def f(t):
        for v, c in zip(o.data.vertices, base): u = -c.y / w; v.co.x = .17 * u ** .8 * math.sin(u * 7 - t * 8); v.co.z = c.z - .10 * u * u + .03 * u * math.sin(t * 5 + u * 4)
        o.data.update()
    return o, f
class Dragueur:
    """Le navire. feuilles(k) fait pousser le camouflage de la proue à la poupe (k 0..1) ; etat(t) le fait tanguer."""
    def __init__(s, cache, p=(0, 0, 0), rz=0, camo=True, dense=1.0, vert=1.0, pav=True):
        with bpy.data.libraries.load(f'{cache}/dragueur.blend') as (a, b): b.objects = [x for x in a.objects if x == 'DRAGUEUR' or x not in bpy.data.objects]
        for o in b.objects: bpy.context.scene.collection.objects.link(o)
        for o in b.objects:
            if o.name in ('PALMIER', 'FEUILLU', 'BUISSON', 'BRANCHE', 'FILET'): o.location = (0, 0, -500); o.hide_render = True
        s.c = next(o for o in b.objects if o.name.startswith('DRAGUEUR')); s.e = empty('NAV'); s.c.parent = s.e; s.p, s.rz = Vector(p), rz; s.F = []; s.f = None; s.place(p, rz)
        if pav: s.dr, s.f = drapeau(); s.dr.parent = s.e; s.dr.location = (0, -28.15, 5.2)
        if camo: s.plante(dense)
    def place(s, p, rz=None): s.p = Vector(p); s.rz = s.rz if rz is None else rz; s.e.location = s.p; s.e.rotation_euler = (0, 0, math.radians(s.rz))
    def etat(s, t, houle=1.0): s.e.location = s.p + Vector((0, 0, .10 * houle * math.sin(t * .9))); s.e.rotation_euler = (math.radians(.5 * houle * math.sin(t * .8 + 1)), math.radians(1.3 * houle * math.sin(t * .65)), math.radians(s.rz)); s.f and s.f(t)
    def plante(s, dense=1.0):
        r = random.Random(8); me = s.c.data; bv = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(f.vertices) for f in me.polygons])
        def haut(x, y): h = bv.ray_cast(Vector((x, y, 9.5)), Vector((0, 0, -1)))[0]; return h.z if h else pont(y)
        def met(nom, p, sc, rz, inc=(0, 0)): o = copie(nom, p, sc, rz, inc, s.e); s.F.append((o, o.scale.copy(), (28 - p[1]) / 56 * .78 + r.uniform(0, .22)))
        y = -27.5
        while y < 27.5:      # de chaque côté : rideau de branches jusqu'à l'eau
            for sx in (-1, 1):
                w = large_(y); D = pont(y)
                for z, sc in ((D + .1, 1.15), (D * .62, 1.05), (D * .22, .95)): met('BUISSON', (sx * (w * .98 - .1), y + r.uniform(-.5, .5), z - .35), (sc * r.uniform(.8, 1.35), sc * r.uniform(1.1, 1.5), sc * r.uniform(.9, 1.45)), r.uniform(0, 6.28) * 0 + r.choice((0, math.pi)), (0, sx * math.radians(38 if z < D else 15)))
            y += 1.75 / dense
        for i in range(int(95 * dense)): y = r.uniform(-27, 25.5); x = r.uniform(-1, 1) * large_(y) * .85; met('BUISSON', (x, y, min(haut(x, y), 7.4) - .35), r.uniform(1.0, 1.5), r.uniform(0, 6.28), (r.uniform(-.2, .2), r.uniform(-.2, .2)))
        for i in range(int(36 * dense)): y = -25 + 49 * i / (36 * dense) + r.uniform(-1, 1); x = r.uniform(-1, 1) * large_(y) * .7; met('FEUILLU', (x, y, min(haut(x, y), 7.2) - 1.1), r.uniform(.75, 1.30), r.uniform(0, 6.28), (r.uniform(-.15, .15), r.uniform(-.15, .15)))
        for i in range(int(13 * dense)): y = r.uniform(-24, 23); x = r.uniform(-1, 1) * large_(y) * .7; met('PALMIER', (x, y, min(haut(x, y), 6.5) - 1.6), r.uniform(.75, 1.05), r.uniform(0, 6.28), (r.uniform(-.2, .2), r.uniform(-.2, .2)))
        for i in range(13): z = 6.0 + i * .78; met('BUISSON', (.25 * math.sin(i * 2), 3.45 + .25 * math.cos(i * 2), z), (1.35 - .062 * i, 1.35 - .062 * i, 1.2), i * 1.7)      # mât
        met('PALMIER', (.3, 3.2, 8.6), 1.25, .7, (.05, .05)); met('PALMIER', (-.5, 4.2, 6.6), 1.1, 3.6, (-.1, 0))
        for z in (1.6, 2.9, 4.2, 5.5): [met('BUISSON', (1.15 * math.cos(a), -3.7 + 1.15 * math.sin(a), pont(0) + z - .4), 1.25, a + z) for a in (0, 1.05, 2.1, 3.15, 4.2, 5.25)]
        met('FEUILLU', (0, -3.9, pont(0) + 4.6), .9, 1)
        for sx in (-1, 1):      # le long des cabines, de la passerelle et des canots
            for y in (11.2, 9.6, 8.0, 6.4, 4.8, 3.2, -2.4, -4.6, -6.2, -7.8, -9.4, -11.2, -12.8): w = large_(y) * .80; met('FEUILLU', (sx * (w + r.uniform(-.25, .15)), y, pont(y) - .9), (r.uniform(.72, .95),) * 2 + (r.uniform(.85, 1.25),), r.uniform(0, 6.28)); met('BUISSON', (sx * w, y + .8, pont(y) + 1.5), 1.25, r.uniform(0, 6.28))
            for y in (10.6, 9.0, 7.4, 5.8): met('BUISSON', (sx * 1.95, y, 6.0), 1.35, y); met('BUISSON', (sx * 1.3, y, 7.1), 1.4, y * 2)
        for y in (9.9, 8.0, 6.0): met('FEUILLU', (r.uniform(-.8, .8), y, 6.0), r.uniform(.75, .95), y)
        for x in (-1.3, 0, 1.3): met('BUISSON', (x, 10.3, 5.4), 1.2, x); met('BUISSON', (x, 10.4, 6.2), 1.2, x + 1)
    def feuilles(s, k, tremble=0):
        for o, sc, d in s.F: q = (k * 1.14 - d) / .14; q = max(0, min(1, q)); q = q * q * (3 - 2 * q); q *= 1 + .22 * math.sin(q * math.pi); o.hide_render = q < .01; o.scale = sc * max(q, .01)
def sillage(parent=None, L=70, w=3.6, ouvre=11, nom='SILLAGE', force=.9, x=0, y=-25):
    """Écume derrière un navire (vers -y)."""
    m = bpy.data.materials.new('ecume'); m.use_nodes = True; n, l = nodes(m); out = next(q for q in n if q.type == 'OUTPUT_MATERIAL'); d = bsdf(m); d.inputs['Base Color'].default_value = (.80, .90, .92, 1); d.inputs['Roughness'].default_value = .7; tr = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader'); tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['UV'], sp.inputs[0]); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.55, .25, 1); l.new(tc.outputs['Object'], mp.inputs[0]); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 7; nz.inputs['Roughness'].default_value = .7; l.new(mp.outputs[0], nz.inputs['Vector'])
    def op(k, a, b=None, v=None, cl=False): q = n.new('ShaderNodeMath'); q.operation = k; q.use_clamp = cl; l.new(a, q.inputs[0]); l.new(b, q.inputs[1]) if b else setattr(q.inputs[1], 'default_value', v); return q.outputs[0]
    nn = op('MULTIPLY', op('SUBTRACT', nz.outputs[0], v=.40), v=5, cl=True); u = op('MULTIPLY', op('PINGPONG', sp.outputs['X'], v=.5), v=4, cl=True); vv = op('POWER', op('SUBTRACT', sp.outputs['Y'], v=0), v=1.3); a = op('MULTIPLY', op('MULTIPLY', op('MULTIPLY', nn, u), vv), v=force, cl=True); l.new(a, mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(d.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UV'); N = 20; R = [[bm.verts.new((x + (w + (ouvre - w) * k / N) * (i / 6 - .5) * 2, y - L * k / N, .09)) for i in range(7)] for k in range(N + 1)]
    for k in range(N):
        for i in range(6):
            f = bm.faces.new((R[k][i], R[k][i + 1], R[k + 1][i + 1], R[k + 1][i]))
            for lo, (a, b) in zip(f.loops, ((i, k), (i + 1, k), (i + 1, k + 1), (i, k + 1))): lo[uv].uv = (a / 6, 1 - b / N)
    o = maille(nom, bm, (m,)); o.parent = parent; o.visible_shadow = False
    def f(t, v=5): mp.inputs['Location'].default_value = (0, v * t * .25, t * .25)
    return o, f
def ancre_(parent=None, s=1.0):
    """Ancre de marine, 2 m de haut, pointe en bas à z=0."""
    e = empty('ANCRE', parent=parent); m = P('ferancre', (.09, .09, .095), (.27, .26, .245), 5, .6, .6, .5); cyl((0, 0, .15), (0, 0, 2.0), .085, m, 16, .07, e); cyl((-.75, 0, 1.75), (.75, 0, 1.75), .055, m, 12, None, e); [ball((sx * .75, 0, 1.75), .10, m, e, 14) for sx in (-1, 1)]; tore((0, 0, 2.13), .16, .035, m, (math.radians(90), 0, 0), e, 28); curve([(-.85, 0, .75), (-.55, 0, .25), (0, 0, .06), (.55, 0, .25), (.85, 0, .75)], .085, m, 'bras', e); [cyl((sx * .78, 0, .55), (sx * .98, 0, 1.0), .20, m, 4, .01, e) for sx in (-1, 1)]; bake(e); e.scale = (s,) * 3; return e
def chaine(pts, r=.05, pas=.19, parent=None):
    """Chaîne posée le long d'une ligne de points : maillons alternés."""
    m = P('ferancre', (.09, .09, .095), (.27, .26, .245), 5, .6, .6, .5); bpy.ops.mesh.primitive_torus_add(major_radius=pas * .62, minor_radius=r * .55, major_segments=14, minor_segments=7); q = bpy.context.object; q.scale = (1.15, .72, 1); bpy.ops.object.transform_apply(scale=True); add(q, m); me = q.data; bpy.data.objects.remove(q); L = []; d = 0; P_ = [Vector(p) for p in pts]; k = 0
    for a, b in zip(P_, P_[1:]):
        n = (b - a).length; u = (b - a).normalized()
        while d < n: o = bpy.data.objects.new('maillon', me); bpy.context.scene.collection.objects.link(o); o.location = a + u * d; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = u.to_track_quat('X', 'Z') @ Quaternion((1, 0, 0), math.pi / 2 * (k % 2)); o.parent = parent; L.append(o); d += pas; k += 1
        d -= n
    return L
def chasseur(nom='CHASSEUR'):
    """Avion de chasse japonais (1942), 9 m, nez vers -y. Renvoie (e, f) ; f(t) fait tourner l'hélice."""
    e = empty(nom); g = P('avgris', (.36, .38, .33), (.52, .54, .47), .9, .5, .1, .03); n_ = P('capot', (.010, .011, .014), (.025, .027, .032), 3, .4, .1, 0); ro = P('disque', (.48, .015, .012), (.58, .025, .02), 20, .6, 0, 0); vi = P('verriere', (.02, .04, .05), (.05, .08, .09), 3, .08, .3, 0)
    tour('fus', [(.03, 4.9), (.16, 4.4), (.34, 3.0), (.52, 1.2), (.60, 0), (.62, -1.5), (.60, -2.2)], g, 28, e).rotation_euler = (math.radians(-90), 0, 0); tour('capot', [(.60, 2.15), (.66, 2.35), (.67, 3.0), (.60, 3.35), (.30, 3.42), (.02, 3.40)], n_, 28, e).rotation_euler = (math.radians(90), 0, 0); cyl((0, -3.35, 0), (0, -3.85, 0), .20, g, 20, .02, e)
    def aile(x0, x1, y, c0, c1, ep, z0=0, dz=0, m=g):
        for sx in (-1, 1):
            bm = bmesh.new(); S = []
            for i in range(9): t = i / 8; c = (c0 + (c1 - c0) * t) * math.sqrt(max(.02, 1 - max(0, (t - .72) / .29) ** 2)); x = sx * (x0 + (x1 - x0) * t); S.append([bm.verts.new((x, y + c * a, z0 + dz * t + ep * c * b)) for a, b in ((-.42, 0), (-.25, .06), (.10, .05), (.58, 0), (.10, -.04), (-.25, -.05))])
            for a, b in zip(S, S[1:]): [bm.faces.new((a[j], a[(j + 1) % 6], b[(j + 1) % 6], b[j])) for j in range(6)]
            bm.faces.new(S[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = maille('aile', bm, (m,)); o.parent = e
    aile(.3, 6.0, -.9, 2.5, 1.3, 1.1, -.28, .55); aile(.1, 2.1, 4.1, 1.25, .75, .8, .15, 0)
    prisme('derive', [(3.5, .2), (4.75, .15), (4.75, 1.45), (4.35, 1.6), (3.9, 1.1)], -.05, .05, g, e).rotation_euler = (0, 0, math.radians(90)); ball((0, -.55, .55), 1, vi, e, 24, (.36, 1.45, .48)); [curve([(.36 * math.cos(a), y, .55 + .48 * math.sin(a)) for a in [math.pi * i / 8 for i in range(9)]], .022, g, 'arceau', e) for y in (-1.1, -.6, -.1, .35)]
    for sx in (-1, 1):
        for z in (.085, -.075): cyl((sx * 4.0, -.85, .09 + z - .005), (sx * 4.0, -.85, .09 + z + .005), .52, ro, 32, None, e)
        cyl((sx * .62, 1.6, .05), (sx * .46, 1.6, .05), .40, ro, 32, None, e)
    bake(e); h = empty('HELICE', (0, -3.7, 0), e); ds = voile('disquehelice', (.25, .27, .28), .22, .1, .3); cyl((0, -.01, 0), (0, .01, 0), 1.45, ds, 40, None, h); [box((0, 0, 0), (2.8, .03, .15), n_, (0, a, 0), .01, h) for a in (0, 1.05, 2.09)]
    def f(t): h.rotation_euler = (0, t * 47, 0)
    return e, f
def peniche(parent=None):
    """Barge de débarquement, 14 m, rampe vers +y. Renvoie (barge, f) ; f(k) baisse la rampe (k 0..1)."""
    e = empty('PENICHE', parent=parent); g = P('grisbarge', (.06, .065, .06), (.15, .155, .14), 1, .7, .2, .2); f = P('fondbarge', (.05, .04, .03), (.12, .10, .08), 2, .9, 0, .3); prisme('q', [(-6.5, -.6), (5.6, -.6), (7.0, .9), (7.0, 1.5), (-7, 1.5), (-7, 0)], -1.7, 1.7, g, e).rotation_euler = (0, 0, math.radians(90)); box((0, .9, 1.53), (2.7, 10.4, .04), f, bev=0, parent=e); [box((sx * 1.6, .3, 1.85), (.14, 13, .9), g, bev=.03, parent=e) for sx in (-1, 1)]; box((0, -5.6, 2.1), (1.7, 1.5, 1.6), g, bev=.06, parent=e); box((0, -4.84, 2.45), (1.2, .03, .35), P('vitre', (.01, .02, .03), (.03, .05, .06), 3, .12, .2, 0), bev=0, parent=e); b = bake(e); r = empty('RAMPE', (0, 7.0, .85), b); box((0, 0, 1.0), (3.1, .12, 2.1), g, bev=.02, parent=r); bake_children(r)
    def f(k): r.rotation_euler = (math.radians(-10 - 92 * k), 0, 0)
    f(0); return b, f
def ciel(haut=(.045, .19, .50), milieu=(.20, .46, .72), bas=(.66, .80, .86), sun=(-4, -3, 5), force=3.4, nuages=.55, expo=.0, chaud=(1, .95, .86), f=.9):
    """Grand ciel bleu des tropiques avec des nuages ronds."""
    s = bpy.context.scene; wd = bpy.data.worlds.new('w'); s.world = wd; wd.use_nodes = True; n = wd.node_tree.nodes; l = wd.node_tree.links; tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'], sp.inputs[0]); l.new(sp.outputs['Z'], r.inputs[0]); e = r.color_ramp.elements; e[0].color = (*bas, 1); e[1].color = (*haut, 1); e[1].position = .62; q = e.new(.17); q.color = (*milieu, 1)
    mp = n.new('ShaderNodeVectorMath'); mp.operation = 'DIVIDE'; z = n.new('ShaderNodeMath'); z.operation = 'MAXIMUM'; z.inputs[1].default_value = .02; l.new(sp.outputs['Z'], z.inputs[0]); z2 = n.new('ShaderNodeMath'); z2.inputs[1].default_value = .14; l.new(z.outputs[0], z2.inputs[0]); co = n.new('ShaderNodeCombineXYZ'); [l.new(z2.outputs[0], co.inputs[i]) for i in range(3)]; l.new(tc.outputs['Generated'], mp.inputs[0]); l.new(co.outputs[0], mp.inputs[1]); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.15; nz.inputs['Detail'].default_value = 8; nz.inputs['Roughness'].default_value = .56; l.new(mp.outputs[0], nz.inputs['Vector'])
    c = n.new('ShaderNodeMapRange'); c.interpolation_type = 'SMOOTHSTEP'; c.inputs['From Min'].default_value = .66 - nuages * .22; c.inputs['From Max'].default_value = .84 - nuages * .22; l.new(nz.outputs[0], c.inputs[0]); h = n.new('ShaderNodeMapRange'); h.inputs['From Min'].default_value = .015; h.inputs['From Max'].default_value = .09; h.clamp = True; l.new(sp.outputs['Z'], h.inputs[0]); k = n.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; l.new(c.outputs[0], k.inputs[0]); l.new(h.outputs[0], k.inputs[1]); x = n.new('ShaderNodeMixRGB'); x.inputs[2].default_value = (.95, .95, .95, 1); l.new(k.outputs[0], x.inputs[0]); l.new(r.outputs[0], x.inputs[1]); bg = next(q for q in n if q.type == 'BACKGROUND'); l.new(x.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = f
    su = light('SUN', sun, (0, 0, 0), force, chaud, math.radians(.6)); s.view_settings.view_transform = 'AgX'; s.view_settings.exposure = expo
    try: s.view_settings.look = 'AgX - Medium High Contrast'
    except Exception: pass
    return su
def heure(su, h, f=.9, force=3.4, mini=.16):
    """Fait tourner le soleil : h en heures (peut dépasser 24). La nuit reste assez claire pour qu'on voie tout."""
    a = (h - 6) / 24 * 2 * math.pi; z = math.sin(a); j = max(0, min(1, (z + .10) / .45)); d = Vector((-math.cos(a) * 1.0, -.62, max(.18, abs(z)))); su.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); su.data.energy = lerp_(.55, force, j); su.data.color = (lerp_(.55, 1, j), lerp_(.72, .95, j) - .18 * max(0, 1 - abs(j - .5) * 2), lerp_(1, .86, j) - .38 * max(0, 1 - abs(j - .5) * 2))
    for n in bpy.context.scene.world.node_tree.nodes:
        if n.type == 'BACKGROUND': n.inputs[1].default_value = lerp_(mini, f, j)
def lerp_(a, b, u): return a + (b - a) * u
def barque(parent=None):
    """Canot de bois, 5 m, avant vers -y, flottaison z=0."""
    e = empty('BARQUE', parent=parent); bm = bmesh.new(); N = 24; R = []
    for k in range(N + 1): t = k / N * 2 - 1; w = .82 * (1 - abs(t) ** 2.6 * (1 if t < 0 else .45)) + .01; R.append([bm.verts.new((x * w, t * 2.5, z + .22 * abs(t) ** 3)) for x, z in ((-1, .45), (-.92, .1), (-.55, -.22), (0, -.30), (.55, -.22), (.92, .1), (1, .45))])
    for a, b in zip(R, R[1:]): [setattr(bm.faces.new((a[j], a[j + 1], b[j + 1], b[j])), 'smooth', True) for j in range(6)]
    bm.faces.new(R[-1]); o = maille('barque', bm, (P('boisbarque', (.50, .47, .40), (.72, .69, .60), 3, .6, 0, .1),)); o.parent = e; q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .05; [box((0, y, .22), (1.45, .30, .05), M('plank'), bev=.01, parent=e) for y in (-1.3, 0, 1.3)]; return bake(e)
def filet(x0, x1, y0, y1, h, n=30):
    """Filet de camouflage tendu sur h(x, y). Renvoie (objet, f) ; f(k) le déroule de y0 vers y1."""
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=n, y_subdivisions=n, size=1); o = bpy.context.object; o.name = 'FILETC'; add(o, P('filetc', (.07, .09, .03), (.20, .22, .09), 6, 1, 0, .4)); q = o.modifiers.new('w', 'WIREFRAME'); q.thickness = .035; B = [(v.co.x + .5, v.co.y + .5) for v in o.data.vertices]
    def f(k, t=0):
        for v, (a, b) in zip(o.data.vertices, B): u = min(b, k); p = max(0, b - k); x = x0 + (x1 - x0) * a; y = y0 + (y1 - y0) * u; v.co = (x + .05 * math.sin(b * 40 + a * 9) * (p > 0), y + .10 * math.sin(b * 55 + a * 6) * (p > 0), h(x, y) + .04 * math.sin(a * 23 + b * 17) + .25 * p * abs(math.sin(b * 31 + a * 5)) + .04 * math.sin(t * 6 + a * 5 + b * 4) * (1 - abs(2 * a - 1)))
        o.data.update()
    return o, f
