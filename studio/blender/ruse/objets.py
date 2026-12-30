"""Objets et effets réutilisables : bonbon, mine ventouse, mécanisme, bocaux, réveil, navire, kayak, caravane, eau, explosion."""
from base import *
def lisse(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)
def P(nom, c1, c2=None, ech=8, rug=.6, met=0, relief=.2, et=(1, 1, 1)): return mat(nom, c1, c2 or c1, ech, rug, met, relief, et)
def lum(nom, c, f):
    m = bpy.data.materials.get(nom)
    if not m: m = bpy.data.materials.new(nom); m.use_nodes = True; b = bsdf(m); b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = f
    return m
def voile(nom, c, alpha=.18, brille=.25, rug=.05):
    """Matière transparente simple (verre, latex) : même rendu dans les deux moteurs."""
    m = bpy.data.materials.get(nom)
    if m: return m
    m = bpy.data.materials.new(nom); m.use_nodes = True; n, l = nodes(m); b = bsdf(m); out = next(x for x in n if x.type == 'OUTPUT_MATERIAL'); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rug; tr = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader'); lw = n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; mr = n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = alpha; mr.inputs['To Max'].default_value = min(1, alpha + brille * 2.4); l.new(lw.outputs['Facing'], mr.inputs[0]); l.new(mr.outputs[0], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(b.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0]); return m
def tour(nom, prof, m, N=64, parent=None, ep=0, smooth=True):
    """Objet tourné : prof = [(rayon, z)]."""
    bm = bmesh.new(); R = [[bm.verts.new((r * math.cos(2 * math.pi * i / N), r * math.sin(2 * math.pi * i / N), z)) for i in range(N)] for r, z in prof]
    for a, b in zip(R, R[1:]):
        for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i]))
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o); add(o, m, smooth); o.parent = parent
    if ep: q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = ep
    return o
def tore(p, R, r, m, rot=(0, 0, 0), parent=None, N=48): bpy.ops.mesh.primitive_torus_add(location=p, major_radius=R, minor_radius=r, rotation=rot, major_segments=N, minor_segments=10); o = add(bpy.context.object, m); o.parent = parent; return o
def prisme(nom, pts, y0, y1, m, parent=None, bev=0):
    """Profil (x,z) étiré le long de y."""
    bm = bmesh.new(); A = [bm.verts.new((x, y0, z)) for x, z in pts]; B = [bm.verts.new((x, y1, z)) for x, z in pts]; bm.faces.new(A[::-1]); bm.faces.new(B); n = len(pts)
    for i in range(n): bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o); add(o, m, False, bev); o.parent = parent; return o
def bake(e):
    """Fige l'objet et tous ses enfants."""
    for o in [e] + list(e.children_recursive):
        if o.type in ('MESH', 'CURVE') and (o.modifiers or o.type == 'CURVE'): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH')
    return e
# ---------------------------------------------------------------- petits objets
def m_bonbon(): return P('bonbon', (.20, .012, .012), (.50, .045, .03), 9, .22, 0, .12)
def bonbon(r=.011, p=(0, 0, 0), parent=None): o = ball(p, r, m_bonbon(), parent, 40); disp(o, r * .10, r * .9, 1); o.name = 'BONBON'; return bake(o)
def bassine(r=.17, h=.10, parent=None, m=None): e = empty('BASSINE', parent=parent); pr = [(.001, 0), (r * .50, 0), (r * .62, h * .06), (r * .80, h * .38), (r * .92, h * .75), (r * .97, h), (r * 1.06, h * 1.01), (r * 1.07, h * .98)]; o = tour('bol', pr, m or P('email', (.42, .44, .45), (.70, .72, .72), 5, .22, .85, .05), 72, e, .003); return e
def aimant(p=(0, 0, 0), rot=(0, 0, 0), s=1.0, parent=None):
    """Aimant en fer à cheval, rouge, bouts en acier. Ouverture vers +Y, à plat."""
    e = empty('AIMANT', p, parent); e.rotation_euler = rot; e.scale = (s,) * 3; ro, ac = P('rouge', (.42, .012, .01), (.62, .03, .02), 6, .35, 0, .08), P('acier', (.45, .46, .48), (.7, .71, .72), 12, .28, 1, .04)
    def arc(a0, a1, y1, m):
        bm = bmesh.new(); R0, R1, hz = .020, .036, .009; pts = [(math.cos(a), math.sin(a)) for a in [a0 + (a1 - a0) * i / 24 for i in range(25)]]; S_ = [(c * R0, s_ * R0, c * R1, s_ * R1) for c, s_ in pts]; S_ = [(R0, y1, R1, y1)] + S_ + [(-R0, y1, -R1, y1)] if y1 else S_; V = [[bm.verts.new(q) for q in ((a, b, -hz), (c, d, -hz), (c, d, hz), (a, b, hz))] for a, b, c, d in S_]
        for u, v in zip(V, V[1:]):
            for i in range(4): bm.faces.new((u[i], u[(i + 1) % 4], v[(i + 1) % 4], v[i]))
        bm.faces.new(V[0]); bm.faces.new(V[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('fer'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('fer', me); bpy.context.scene.collection.objects.link(o); add(o, m, False, .0015); o.parent = e
    arc(0, -math.pi, .030, ro)
    for sx in (-1, 1): box((sx * .028, .038, 0), (.016, .018, .018), ac, bev=.0015, parent=e)
    return bake(e)
def mine(r=.15, parent=None, aimants=8):
    """Mine ventouse : face aimantée dans le plan z=0 (contre la coque), dôme vers +z."""
    e = empty('MINE', parent=parent); ac = P('minacier', (.10, .115, .10), (.24, .26, .22), 7, .42, .6, .12); tour('dome', [(r * 1.08, .012), (r * 1.08, .03), (r * .98, .034), (r * .95, .06), (r * .82, .105), (r * .55, .135), (r * .2, .146), (.001, .147)], ac, 72, e); tour('fond', [(r * 1.08, .012), (.001, .012)], ac, 48, e)
    for i in range(aimants): a = 2 * math.pi * i / aimants; box((math.cos(a) * r * .95, math.sin(a) * r * .95, .012), (.045, .05, .026), P('acier', (.45, .46, .48), (.7, .71, .72), 12, .28, 1, .04), (0, 0, a), .004, e)
    for i in range(10): a = 2 * math.pi * (i + .5) / 10; ball((math.cos(a) * r * 1.02, math.sin(a) * r * 1.02, .034), .007, ac, e, 12)
    cyl((0, 0, .14), (0, 0, .20), .018, M('brass'), 24, None, e); tore((0, 0, .15), .024, .006, M('brass'), parent=e); curve([(-.05, 0, .13), (-.05, 0, .165), (.05, .0, .165), (.05, 0, .13)], .006, ac, 'anse', e).location = (0, -.07, -.012); return bake(e)
def capote_roulee(p=(0, 0, 0), r=.017, parent=None): e = empty('CAPOTE', p, parent); L = voile('latex', (.86, .74, .52), .42, .22, .25); tore((0, 0, .003), r, .0030, L, parent=e); tour('dome', [(r, .003), (r * .8, .005), (r * .45, .0058), (r * .3, .008), (r * .27, .013), (r * .15, .0165), (.0005, .017)], L, 40, e); return e
def gaine(r=.016, L=.11, parent=None):
    """Latex déroulé sur le détonateur, axe +z."""
    e = empty('GAINE', parent=parent); m = voile('latex2', (.88, .78, .58), .24, .22, .18); pr = [(r * 1.12, 0), (r * 1.0, .004)] + [(r * (1 + .025 * math.sin(k * 1.9)), .004 + (L - .02) * k / 14) for k in range(1, 15)] + [(r * .90, L - .012), (r * .83, L - .004), (r * .66, L + .002), (r * .42, L + .0068), (r * .24, L + .009), (r * .14, L + .0112), (.0004, L + .012)]; tour('g', pr, m, 48, e); tore((0, 0, 0), r * 1.1, .0024, m, parent=e); return e
class Mecanisme:
    """Détonateur vu en coupe, axe x : ressort, percuteur, bonbon, amorce. etat(taille du bonbon 1..0, tir)."""
    def __init__(s, parent=None, r=.011):
        s.e = empty('MECA', parent=parent); s.r = r; br = P('laiton', (.55, .33, .08), (.8, .55, .2), 5, .28, 1, .03); ac = P('acier', (.45, .46, .48), (.7, .71, .72), 12, .28, 1, .04); R, L = .021, .13; bm = bmesh.new(); N = 28; V = []
        for x in (-L * .62, L * .52): V.append([[bm.verts.new((x, math.cos(a) * q, math.sin(a) * q)) for a in [math.radians(-122 + 244 * i / N) for i in range(N + 1)]] for q in (R, R + .0035)])   # demi-tube ouvert vers -Y
        (a, b), (c, d) = V
        for i in range(N):
            for f in ((a[i], a[i + 1], c[i + 1], c[i]), (b[i], d[i], d[i + 1], b[i + 1]), (a[i], b[i], b[i + 1], a[i + 1]), (c[i], c[i + 1], d[i + 1], d[i])): bm.faces.new(f)
        for i in (0, N): bm.faces.new((a[i], c[i], d[i], b[i]) if i else (a[i], b[i], d[i], c[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('tube'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('tube', me); bpy.context.scene.collection.objects.link(o); add(o, br); o.parent = s.e; o.rotation_euler = (math.radians(0), 0, 0)
        cyl((-L * .66, 0, 0), (-L * .60, 0, 0), R + .004, br, 40, None, s.e); s.am = empty('AMORCE', (0, 0, 0), s.e); cyl((L * .30, 0, 0), (L * .52, 0, 0), R * .96, P('rouge', (.42, .012, .01), (.62, .03, .02), 6, .35, 0, .08), 40, None, s.am); cyl((L * .285, 0, 0), (L * .30, 0, 0), R * .55, M('brass'), 32, None, s.am)
        s.p = empty('PERC', parent=s.e); cyl((-.004, 0, 0), (0, 0, 0), R * .86, ac, 40, None, s.p); cyl((-.055, 0, 0), (-.004, 0, 0), .0042, ac, 20, None, s.p); cyl((0, 0, 0), (.007, 0, 0), .0042, ac, 20, None, s.p); s.res = curve([(0, 0, 0)] * 90, .0013, ac, 'FILressort', s.e); s.b = bonbon(r, (0, 0, 0), s.e); s.xb = L * .285 - r * 1.0
    def etat(s, k, tir=0, tremble=0):
        k = max(k, .0); rr = s.r * k; xf = .037; xp = xf - 2 * rr - .007 if k > .02 else xf - .007; s.p.location = (xp + tremble, 0, 0); s.b.scale = (max(k, .001),) * 3; s.b.location = (xf - rr, 0, 0); s.b.hide_render = k < .03
        a, b = -.0785, xp - .005; setcurve(s.res, [(a + (b - a) * i / 89, math.cos(i * .62) * .0125, math.sin(i * .62) * .0125) for i in range(90)])
def bocal(p, m, r=.075, h=.20, plein=.8, parent=None, seed=0, n=0, rb=.013, couv=1):
    """Bocal de bonbons ; n>0 : vrais bonbons en vrac (gros plan), sinon une masse granuleuse."""
    e = empty('BOCAL', p, parent); v = voile('verre', (.86, .95, .93), .015, .11, .03); tour('v', [(r * .9, .002), (r, .01), (r, h * .86), (r * .78, h * .95), (r * .78, h)], v, 40, e)
    if couv: cyl((0, 0, h), (0, 0, h + .02), r * .84, P('couvercle', (.05, .03, .02), (.14, .08, .04), 9, .4, 0, .1), 32, None, e); ball((0, 0, h + .027), .012, M('brass'), e, 14)
    if n:
        rnd = random.Random(seed)
        me = None
        for i in range(n):
            a, q = rnd.uniform(0, 6.283), math.sqrt(rnd.random()) * (r - rb * 1.2); z = rb + (h * plein - rb) * i / n; o = ball((math.cos(a) * q, math.sin(a) * q, z), rb, m, e, 14)
    else: o = cyl((0, 0, .006), (0, 0, h * plein), r * .95, m, 32, None, e)
    return e
def reveil(parent=None, r=.055):
    """Réveil à cloches, cadran vers -Y. Les aiguilles : <nom>_H et _M."""
    e = empty('REVEIL', parent=parent); c = P('reveil', (.02, .16, .15), (.04, .26, .24), 9, .3, .3, .05); br = M('brass'); cyl((0, .02, 0), (0, -.02, 0), r, c, 56, None, e); tore((0, -.02, 0), r, .004, br, (math.radians(90), 0, 0), e); cyl((0, -.0195, 0), (0, -.0205, 0), r * .93, P('cadran', (.86, .83, .72), (.93, .90, .80), 5, .6, 0, 0), 56, None, e); nr = P('noir', (.008, .008, .008), (.02, .02, .02), 9, .5, 0, 0)
    for i in range(12): a = i * math.pi / 6; q = r * .80; o = box((math.sin(a) * q, -.021, math.cos(a) * q), (.0035 if i % 3 else .006, .001, .010), nr, (0, a, 0), 0, e)
    for nm, L, w in (('H', .5, .0045), ('M', .74, .003)): a = empty('REVEIL_' + nm, (0, -.0225 - (.001 if nm == 'M' else 0), 0), e); box((0, 0, r * L / 2 - .004), (w, .001, r * L), nr, bev=0, parent=a)
    for sx in (-1, 1): ball((sx * r * .62, 0, r * 1.05), r * .36, br, e, 24, (1, 1, .75)); cyl((sx * r * .5, 0, -r * .8), (sx * r * .75, 0, -r * 1.18), .005, br, 12, None, e)
    cyl((0, 0, r), (0, 0, r * 1.45), .003, br, 10, None, e); ball((0, 0, r * 1.45), .008, br, e, 14); curve([(-r * .3, 0, r * 1.3), (0, 0, r * 1.95), (r * .3, 0, r * 1.3)], .003, br, 'anse', e); return bake(e)
# ---------------------------------------------------------------- bateaux et véhicules
def coque(L, B, D, T, m, nom='coque', N=40, parent=None):
    """Coque de cargo le long de y (proue vers +y), flottaison à z=0. L longueur, B largeur, D franc-bord, T tirant d'eau."""
    bm = bmesh.new(); R = []; Z = [-T, -T * .92, -T * .6, 0, D * .5, D]
    for k in range(N + 1):
        t = k / N * 2 - 1; pr = max(0, t) ** 5; po = max(0, -t) ** 6; row = []
        for j, z in enumerate(Z):
            f = (z + T) / (D + T); w = B / 2 * (1 - pr * (1.0 - .16 * f)) * (1 - po * (.75 - .45 * f)) * ((.0, .80, 1, 1, 1, 1)[j]); w = max(w, .02 * B * (j > 0)); y = t * L / 2 + (pr * f * L * .035 if t > 0 else -po * f * L * .02); up = (abs(t) ** 3) * D * (.42 if t > 0 else .22) * (z > 0) * z / D; row.append((w, y, z + up))
        R.append([bm.verts.new((-w, y, z)) for w, y, z in row[::-1]] + [bm.verts.new((w, y, z)) for w, y, z in row[1:]])
    for a, b in zip(R, R[1:]):
        for j in range(len(a) - 1): bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
        bm.faces.new((a[0], a[-1], b[-1], b[0]))      # pont
    bm.faces.new(R[0]); bm.faces.new(R[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o); add(o, m, False); o.parent = parent; return o
def m_coque(haut=(.045, .055, .065), bas=(.22, .035, .02), nom='coque_mat'):
    m = bpy.data.materials.get(nom)
    if m: return m
    m = mat(nom, haut, tuple(x * 1.9 for x in haut), .8, .55, .2, .25); n, l = nodes(m); b = bsdf(m); s = b.inputs['Base Color'].links[0].from_socket; tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], sp.inputs[0]); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .25; mr.inputs['From Max'].default_value = .30; l.new(sp.outputs['Z'], mr.inputs[0]); mx = n.new('ShaderNodeMixRGB'); mx.inputs[1].default_value = (*bas, 1); l.new(mr.outputs[0], mx.inputs[0]); l.new(s, mx.inputs[2])
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.1; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .75; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, .25); l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], nz.inputs['Vector']); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .56; r.color_ramp.elements[1].position = .70; r.color_ramp.elements[1].color = (.8, .8, .8, 1); r.color_ramp.elements[0].color = (0, 0, 0, 1); l.new(nz.outputs[0], r.inputs[0]); m2 = n.new('ShaderNodeMixRGB'); m2.inputs[2].default_value = (.20, .075, .03, 1); l.new(r.outputs[0], m2.inputs[0]); l.new(mx.outputs[0], m2.inputs[1]); l.new(m2.outputs[0], b.inputs['Base Color']); return m
def navire(L=70, parent=None, nom='NAVIRE', nuit=False):
    e = empty(nom, parent=parent); B, D, T = L * .15, L * .055, L * .06; coque(L, B, D, T, m_coque(), parent=e); bl = P('superstr', (.50, .47, .40), (.72, .69, .60), 1.2, .7, 0, .15); br = P('navbrun', (.16, .09, .05), (.28, .17, .10), 1.5, .8, 0, .2); g = P('grisnav', (.10, .11, .12), (.2, .21, .22), 2, .6, .3, .1); k = dict(parent=e); w = lum('hublot', (1, .72, .35), 3.5) if nuit else P('vitre', (.01, .02, .03), (.03, .05, .06), 3, .12, .2, 0)
    for z, s, y in ((0, 1, 0), (1, .86, .02), (2, .70, .05)): box((0, L * (-.08 + y * .3), D + L * (.022 + z * .043)), (B * .86 * s, L * .15 * s, L * .042), bl, bev=L * .002, **k); [box((sx * B * .43 * s, L * (-.08 + y * .3) + (i - 3) * L * .019, D + L * (.026 + z * .043)), (L * .001, L * .007, L * .010), w, bev=0, **k) for sx in (-1, 1) for i in range(7)]; [box((i * B * .11 * s, L * (-.08 + y * .3) + sy * L * .0755 * s, D + L * (.026 + z * .043)), (L * .008, L * .001, L * .010), w, bev=0, **k) for sy in (-1, 1) for i in range(-3, 4)]
    cyl((0, -L * .105, D + L * .13), (0, -L * .115, D + L * .235), L * .021, P('cheminee', (.30, .04, .025), (.42, .07, .04), 2, .6, 0, .1), 28, L * .019, e); cyl((0, -L * .1135, D + L * .215), (0, -L * .1155, D + L * .238), L * .0205, g, 28, L * .0195, e)
    for y in (L * .20, -L * .30):
        cyl((0, y, D), (0, y, D + L * .27), L * .0045, br, 12, L * .002, e)
        for sy in (-1, 1): cyl((0, y, D + L * .05), (0, y + sy * L * .10, D + L * .17), L * .0025, br, 8, None, e); curve([(0, y, D + L * .26), (0, y + sy * L * .10, D + L * .17)], L * .0005, g, 'cable', e)
    curve([(0, L * .20, D + L * .27), (0, -L * .05, D + L * .24), (0, -L * .30, D + L * .27)], L * .0005, g, 'antenne', e)
    for y in (.30, .12, -.24, -.38): box((0, L * y, D + L * .012), (B * .5, L * .075, L * .022), br, bev=L * .002, **k)
    for i in range(3): [ball((sx * B * .46, L * (-.02 - i * .045), D + L * .10), L * .012, P('canot', (.6, .58, .5), (.75, .72, .64), 3, .6, 0, 0), e, 16, (.45, 1.25, .5)) for sx in (-1, 1)]
    for i in range(34):      # garde-corps
        for sx in (-1, 1): y = L * (-.42 + i * .0243); cyl((sx * B * .485, y, D), (sx * B * .485, y, D + L * .015), L * .0005, bl, 5, None, e)
    return bake(e)
def kayak(parent=None, nom='KAYAK'):
    """Kayak en toile à deux places, 4,9 m, proue vers -y ; origine à la flottaison."""
    e = empty(nom, parent=parent); m = P('toile_k', (.035, .045, .03), (.085, .10, .065), 5, .75, 0, .3); bm = bmesh.new(); N = 36; R = []; prof = ((-1, .55), (-.92, .15), (-.55, -.45), (0, -.62), (.55, -.45), (.92, .15), (1, .55), (.55, .84), (0, 1.0), (-.55, .84))
    for k in range(N + 1): t = k / N * 2 - 1; w = .37 * (1 - abs(t) ** 2.3) + .012; up = .10 * abs(t) ** 3; R.append([bm.verts.new((x * w, t * 2.45, z * .20 * (.35 + .65 * (1 - abs(t) ** 3)) + up + .03)) for x, z in prof])
    n = len(prof)
    for a, b in zip(R, R[1:]):
        for j in range(n): bm.faces.new((a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]))
    bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('kayak'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('kayak', me); bpy.context.scene.collection.objects.link(o); add(o, m); o.parent = e; q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 1
    for y in (-.55, .75): t = tore((0, y, .235), .27, .022, P('noir', (.008, .008, .008), (.02, .02, .02), 9, .5, 0, 0), parent=e); t.scale = (.9, 1.35, 1); ball((0, y, .222), .25, P('noir', (.008, .008, .008), (.02, .02, .02), 9, .5, 0, 0), e, 24, (.9, 1.35, .06))
    return bake(e)
def pagaie(parent=None): e = empty('PAGAIE', parent=parent); cyl((-1.05, 0, 0), (1.05, 0, 0), .014, M('plank'), 14, None, e); [ball((sx * 1.18, 0, 0), .10, M('plank'), e, 20, (1.9, .14, .85)) for sx in (-1, 1)]; return bake(e)
def caravane(parent=None):
    e = empty('CARAVANE', parent=parent); cr, ve = P('creme', (.62, .54, .38), (.80, .72, .54), 2, .4, 0, .05), P('vertfonce', (.02, .09, .05), (.04, .15, .08), 3, .4, 0, .05); pr = [(-1.75, .55), (1.75, .55), (1.95, 1.0), (1.85, 1.7), (1.5, 2.18), (.9, 2.36), (-.9, 2.36), (-1.5, 2.18), (-1.85, 1.7), (-1.95, 1.0)]; prisme('caisse', pr, -.95, .95, cr, e, .10); prisme('bas', [(-1.80, .53), (1.80, .53), (1.97, 1.02), (-1.97, 1.02)], -.965, .965, ve, e, .06); vi = P('vitre', (.01, .02, .03), (.03, .05, .06), 3, .12, .2, 0)
    for x in (-1.1, 1.1): box((x, -.965, 1.55), (.75, .03, .5), cr, bev=.03, parent=e); box((x, -.98, 1.55), (.66, .02, .42), vi, bev=.02, parent=e); box((x, -.99, 1.55), (.025, .02, .42), cr, bev=0, parent=e)
    box((0, -.97, 1.32), (.66, .03, 1.45), ve, bev=.03, parent=e); box((0, -.985, 1.68), (.42, .02, .4), vi, bev=.02, parent=e); ball((.24, -1.0, 1.25), .025, M('brass'), e, 14)
    for sy in (-1, 1): cyl((0, sy * .80, .34), (0, sy * .98, .34), .34, P('pneu', (.012, .012, .012), (.03, .03, .03), 20, .9, 0, .2), 36, None, e); cyl((0, sy * .975, .34), (0, sy * 1.0, .34), .17, cr, 28, None, e); o = tore((0, sy * .93, .36), .40, .05, ve, (math.radians(90), 0, 0), e)
    cyl((-1.8, 0, .55), (-2.7, 0, .50), .04, M('steel'), 12, None, e); cyl((-2.6, 0, .5), (-2.6, 0, .0), .03, M('steel'), 12, None, e); return bake(e)
def avion(parent=None, nom='AVION'):
    e = empty(nom, parent=parent); m = P('avion', (.045, .055, .05), (.09, .10, .09), 1, .6, .1, 0); cyl((0, -6, 0), (0, 1, 0), .8, m, 20, .75, e); cyl((0, 1, 0), (0, 7.5, .3), .75, m, 20, .2, e); ball((0, -6, 0), .8, m, e, 20, (1, 1.4, 1)); box((0, -2, 0), (22, 3, .28), m, bev=.12, parent=e); box((0, 7, .3), (7, 1.5, .15), m, bev=.06, parent=e); box((0, 7.1, 1.2), (.15, 1.5, 2), m, bev=.06, parent=e)
    for sx in (-3.6, 3.6): cyl((sx, -4.4, 0), (sx, -1, 0), .55, m, 18, .3, e)
    return bake(e)
def pancarte(txt, p, taille, m, rot=(math.radians(90), 0, 0), parent=None, police=None):
    c = bpy.data.curves.new('txt', 'FONT'); c.body = txt; c.size = taille; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = taille * .03; o = bpy.data.objects.new('txt', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); o.location = p; o.rotation_euler = rot; o.parent = parent; return o
# ---------------------------------------------------------------- eau
def brume(coul, dist, sauf=()):
    """Brouillard d'eau : chaque matière se fond dans coul avec la distance. À appeler quand la scène est complète."""
    for m in bpy.data.materials:
        if not m.node_tree or m.name in sauf or m.get('brume'): continue
        n, l = nodes(m); out = next((x for x in n if x.type == 'OUTPUT_MATERIAL'), None)
        if not out or not out.inputs[0].links: continue
        m['brume'] = 1; s = out.inputs[0].links[0].from_socket; cd = n.new('ShaderNodeCameraData'); d = n.new('ShaderNodeMath'); d.operation = 'DIVIDE'; d.inputs[1].default_value = -dist; ex = n.new('ShaderNodeMath'); ex.operation = 'EXPONENT'; u = n.new('ShaderNodeMath'); u.operation = 'SUBTRACT'; u.inputs[0].default_value = 1; em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (*coul, 1); mx = n.new('ShaderNodeMixShader'); l.new(cd.outputs['View Distance'], d.inputs[0]); l.new(d.outputs[0], ex.inputs[0]); l.new(ex.outputs[0], u.inputs[1]); l.new(u.outputs[0], mx.inputs[0]); l.new(s, mx.inputs[1]); l.new(em.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
def ciel_uni(haut, milieu, bas, force=1.0, expo=.45):
    """Fond dégradé simple (sous l'eau, intérieur)."""
    s = bpy.context.scene; wd = bpy.data.worlds.new('w'); s.world = wd; wd.use_nodes = True; n = wd.node_tree.nodes; l = wd.node_tree.links; tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; r = n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'], sp.inputs[0]); l.new(sp.outputs['Z'], mr.inputs[0]); l.new(mr.outputs[0], r.inputs[0]); e = r.color_ramp.elements; e[0].color = (*bas, 1); e[0].position = .30; e[1].color = (*haut, 1); e[1].position = .92; q = e.new(.55); q.color = (*milieu, 1); bg = next(x for x in n if x.type == 'BACKGROUND'); l.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = force; s.view_settings.view_transform = 'AgX'; s.view_settings.exposure = expo
    try: s.view_settings.look = 'AgX - Medium High Contrast'
    except Exception: pass
def bulles(n, zone, r=(.004, .02), seed=1):
    """Bulles qui montent en boucle dans une boîte zone=(x0,x1,y0,y1,z0,z1). Renvoie f(t)."""
    rnd = random.Random(seed); m = voile('bulle', (.75, .95, 1), .10, .36, .05); L = []; x0, x1, y0, y1, z0, z1 = zone
    for i in range(n): o = ball((0, 0, 0), 1, m, None, 14); o.visible_shadow = False; L.append((o, rnd.uniform(x0, x1), rnd.uniform(y0, y1), rnd.random(), rnd.uniform(*r), rnd.uniform(.25, .5)))
    def f(t):
        for o, x, y, ph, q, v in L: z = (ph + v * t / (z1 - z0)) % 1; o.location = (x + .03 * math.sin(t * 4 + ph * 40), y + .02 * math.cos(t * 5 + ph * 30), z0 + (z1 - z0) * z); s = q * (.7 + .5 * z); o.scale = (s, s, s * (.85 + .1 * math.sin(t * 9 + ph * 20)))
    return f
def rayons(p, n=7, h=9, seed=2, force=.10):
    """Rayons de soleil sous l'eau."""
    m = bpy.data.materials.new('rayon'); m.use_nodes = True; nn, l = nodes(m); nn.clear(); out = nn.new('ShaderNodeOutputMaterial'); mx = nn.new('ShaderNodeMixShader'); tr = nn.new('ShaderNodeBsdfTransparent'); em = nn.new('ShaderNodeEmission'); em.inputs[0].default_value = (.55, .95, 1, 1); em.inputs[1].default_value = 1.2; tc = nn.new('ShaderNodeTexCoord'); sp = nn.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['UV'], sp.inputs[0])
    # doux sur les bords (u) et fondu vers le bas (v)
    a = nn.new('ShaderNodeMath'); a.operation = 'PINGPONG'; a.inputs[1].default_value = .5; l.new(sp.outputs['X'], a.inputs[0]); b = nn.new('ShaderNodeMath'); b.operation = 'POWER'; b.inputs[1].default_value = 1.6; l.new(a.outputs[0], b.inputs[0]); c = nn.new('ShaderNodeMath'); c.operation = 'MULTIPLY'; l.new(b.outputs[0], c.inputs[0]); l.new(sp.outputs['Y'], c.inputs[1]); d = nn.new('ShaderNodeMath'); d.operation = 'MULTIPLY'; d.inputs[1].default_value = force * 3; l.new(c.outputs[0], d.inputs[0]); l.new(d.outputs[0], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(em.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0]); rnd = random.Random(seed); L = []
    for i in range(n): bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.data.materials.append(m); o.visible_shadow = False; w = rnd.uniform(.4, 1.3); o.scale = (w, h, 1); o.location = (p[0] + rnd.uniform(-4, 4), p[1] + rnd.uniform(-1.5, 2.5), p[2] - h / 2 + .5); o.rotation_euler = (math.radians(90), math.radians(rnd.uniform(12, 20)), rnd.uniform(-.2, .2)); L.append((o, o.location.x, rnd.random() * 6))
    def f(t):
        for o, x, ph in L: o.location.x = x + .25 * math.sin(t * .7 + ph)
    return f
def vagues(nom='VAGUES', sx=40, sy=40, n=200, z=0, c=None, amp=.10, tr=0):
    """Surface d'eau avec de vraies petites vagues animées. Renvoie (objet, f(t))."""
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=n, y_subdivisions=n, size=1, location=(0, 0, z)); o = bpy.context.object; o.scale = (sx, sy, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.name = nom; m = sea_mat(); add(o, m)
    if c: bsdf(m).inputs['Base Color'].default_value = (*c, 1)
    if tr:
        nn, l = nodes(m); out = next(x for x in nn if x.type == 'OUTPUT_MATERIAL'); mx = nn.new('ShaderNodeMixShader'); t_ = nn.new('ShaderNodeBsdfTransparent'); t_.inputs[0].default_value = (.75, .97, 1, 1); mx.inputs[0].default_value = 1 - tr; l.new(t_.outputs[0], mx.inputs[1]); l.new(bsdf(m).outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
    import numpy as np
    k = len(o.data.vertices); co = np.zeros(k * 3, np.float32); o.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); X, Y = co[:, 0].copy(), co[:, 1].copy(); W = [(a, .9 + .13 * i, i * 1.7) for i, a in enumerate((.3, 1.1, -.5, 2.2, .8, -1.4))]; vg = nodes(m)[0]['VAGUE'].inputs['Location']
    def f(t, dx=0, dy=0):
        z_ = sum(np.sin((X * math.cos(a) + Y * math.sin(a)) * q * (1 + i * .55) + t * (1.4 + .3 * i) + p) / (1 + i * .7) for i, (a, q, p) in enumerate(W)); co[:, 2] = amp * .5 * z_; o.data.vertices.foreach_set('co', co.ravel()); o.data.update(); vg.default_value = (t * .12 + dx, t * .2 + dy, t * .15)
    f(0); return o, f
def m_fumee(nom, coul, force=1.0, dur=1.0, plein=3., trou=0.):
    m = bpy.data.materials.get(nom)
    if m: return m
    m = bpy.data.materials.new(nom); m.use_nodes = True; n, l = nodes(m); n.clear(); out = n.new('ShaderNodeOutputMaterial'); mx = n.new('ShaderNodeMixShader'); tr = n.new('ShaderNodeBsdfTransparent'); em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (*coul, 1); em.inputs[1].default_value = force; tc = n.new('ShaderNodeTexCoord'); gr = n.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'; oi = n.new('ShaderNodeObjectInfo'); ad = n.new('ShaderNodeVectorMath'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.6; nz.inputs['Detail'].default_value = 6; nz.inputs['Roughness'].default_value = .65; sc = n.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs[0].default_value = (31, 17, 9); l.new(oi.outputs['Random'], sc.inputs['Scale']); l.new(tc.outputs['Object'], ad.inputs[0]); l.new(sc.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], nz.inputs['Vector']); l.new(tc.outputs['Object'], gr.inputs[0])
    a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 2.6 * dur + trou * 1.6; a.inputs[2].default_value = -.95 * dur - trou; l.new(nz.outputs[0], a.inputs[0]); b = n.new('ShaderNodeMath'); b.operation = 'ADD'; b.inputs[1].default_value = .30; l.new(a.outputs[0], b.inputs[0]); c = n.new('ShaderNodeMath'); c.operation = 'MULTIPLY'; c.use_clamp = True; l.new(gr.outputs[1], c.inputs[0]); l.new(b.outputs[0], c.inputs[1]); g = n.new('ShaderNodeMath'); g.operation = 'MULTIPLY'; g.inputs[1].default_value = plein; g.use_clamp = True; l.new(c.outputs[0], g.inputs[0]); d = n.new('ShaderNodeMath'); d.operation = 'MULTIPLY'; l.new(g.outputs[0], d.inputs[0]); l.new(oi.outputs['Alpha'], d.inputs[1])
    # ombrage : plus clair vers le haut du panache
    sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], sp.inputs[0]); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; mr.inputs['To Min'].default_value = .45 * force; mr.inputs['To Max'].default_value = 1.15 * force; l.new(sp.outputs['Y'], mr.inputs[0]); l.new(mr.outputs[0], em.inputs[1]); l.new(d.outputs[0], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(em.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0]); return m
def fondu():
    """Moteur rapide : transparence douce, sans grain, pour tout ce qui est verre, fumée, rayon ou eau claire."""
    for m in bpy.data.materials:
        if m.node_tree and any(x.type == 'BSDF_TRANSPARENT' for x in m.node_tree.nodes): m.surface_render_method = 'BLENDED'; m.use_transparency_overlap = True
class Boum:
    """Explosion contre un bateau : éclair, boule de feu, fumée noire, gerbe d'eau, gouttes. h = hauteur de la gerbe (m)."""
    def __init__(s, p, t0, h=30, eau=(.80, .90, .95), feu=1.0, seed=3, force=1.0, sousleau=False):
        Boum.tous.append(s); s.p, s.t0, s.h = Vector(p), t0, h; rnd = random.Random(seed); s.L = []; s.sl = sousleau
        E_, F_, N_ = m_fumee('gerbe', eau, force, 1.6, 1.5, .55), m_fumee('flamme', (1, .30, .02), 2.6 * force, 2.0, 1.6, .7), m_fumee('fumeenoire', (.05, .045, .042), force, 1.3, 2.2, .3)
        def plan(m): bpy.ops.mesh.primitive_plane_add(size=2); o = bpy.context.object; o.data.materials.append(m); o.visible_shadow = False; return o
        for i in range(int(16 * feu)): s.L.append(('feu', plan(F_), rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(.4, 1), rnd.uniform(.7, 1.2)))
        for i in range(int(22 * feu)): s.L.append(('noir', plan(N_), rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(.3, 1), rnd.uniform(.7, 1.3)))
        for i in range(70): s.L.append(('eau', plan(E_), rnd.gauss(0, .42), rnd.uniform(-1, 1), rnd.random() ** .7, rnd.uniform(.7, 1.3)))
        g = P('gouttelette', (.75, .87, .92), (.9, .95, .97), 4, .2, 0, 0)
        for i in range(90): o = ball((0, 0, 0), 1, g, None, 8); o.visible_shadow = False; s.L.append(('goutte', o, rnd.gauss(0, .5), rnd.gauss(0, .5), rnd.random() ** .5, rnd.uniform(.5, 1.4)))
        s.l = light('POINT', (0, 0, 0), (0, 1, 0), 0, (1, .55, .2), h * .06); s.l.location = s.p + Vector((0, 0, h * .12))
    tous = []
    def face(s):
        r = bpy.context.scene.camera.matrix_basis.to_euler()
        for L in s.L:
            if L[0] != 'goutte': L[1].rotation_euler = r
    def etat(s, t):
        d = t - s.t0; cam = bpy.context.scene.camera; s.l.data.energy = 0 if d < 0 else s.h ** 2 * 260 * math.exp(-d * 6)
        for k, o, a, b, c, q in s.L:
            o.hide_render = d < 0
            if d < 0: continue
            h = s.h; g = 1 - math.exp(-d * 3.4)
            if k == 'feu': r = h * .10 * q * (1 - math.exp(-d * 14)); p = Vector((a * h * .10 * g * 2, b * h * .10 * g * 2, h * (.03 + .24 * c * g))) + (Vector((cam.location.x - s.p.x, cam.location.y - s.p.y, 0)).normalized() * h * .13); al = max(0, 1 - d / (.55 + .3 * c)); r *= 1 + d * .5
            elif k == 'noir': r = h * (.07 + .16 * g) * q; p = Vector((a * h * .12 * (g + d * .25), b * h * .12 * (g + d * .2), h * (.08 + (.45 * g + .10 * d) * c))); al = min(1, d * 7) * max(0, (.8 - d / 1.4) if s.sl else (.85 - d / 5))
            elif k == 'eau': v = 7.5 * c; z = max(0, (v * d * math.exp(-d * .55) - 1.5 * d * d) * .30) * h; r = h * (.035 + .085 * g + .025 * d) * q * (1.25 - .5 * c); p = Vector((a * h * .27 * (.25 + g + .3 * d) * (1.25 - .75 * c), 0, min(z, h * 1.05) + r * .3)); dv = cam.location - s.p; dv.z = 0; dv.normalize(); p = Vector((-dv.y * p.x, dv.x * p.x, p.z)) + dv * h * (.10 + .05 * b); al = min(1, d * 16) * max(0, (.55 - d / 1.5) if s.sl else (.95 - d / 3.2))
            else: v = 5.2 * c; z = (v * d - 2.45 * d * d) * .42 * h; r = h * .006 * q; p = Vector((a * h * .5 * d, b * h * .5 * d, z)); al = 1; o.hide_render = z < 0
            if s.sl: p = Vector((p.x * 1.5, p.y * 1.5, (p.z - h * .2) * .8))
            o.location = s.p + p; o.scale = (r, r, r); o.color = (1, 1, 1, al)
            if k != 'goutte': o.hide_render = o.hide_render or al <= .01
        return math.exp(-max(0, d) * 5) if d >= 0 else 0      # secousse pour la caméra
