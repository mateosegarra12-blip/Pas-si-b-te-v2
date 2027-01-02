"""Camp de prisonniers en forêt, 1943 : sol coupé pour voir dessous, cheval de saut, clôture, mirador, baraques, pins, train."""
from iles import *
_P = P
def P(nom, *a, **k): return bpy.data.materials[nom] if nom in bpy.data.materials else _P(nom, *a, **k)
CH = (0., -9.)      # place du cheval ; clôture en y=0 et y=1.6 ; sortie du tunnel en y=SO, lisière après y=18
SO, ZT, XC = 14., -1.75, -1.0      # sortie, axe du tunnel, plan de coupe
def m_sable(): return P('sablecamp', (.40, .31, .18), (.66, .54, .34), 1.6, .97, 0, .5)
def mats():
    """Matières communes du camp."""
    P('filbarb', (.055, .05, .045), (.16, .145, .13), 9, .6, .5, 0); P('poteau', (.085, .065, .045), (.24, .19, .135), 3, .9, 0, .5, (4, 4, .5)); P('contreplaque', (.38, .25, .13), (.62, .45, .26), 2.2, .6, 0, .15, (1, 9, 9)); P('bordbois', (.20, .125, .065), (.36, .24, .135), 4, .7, 0, .3, (9, 1, 1)); P('grisfonce', (.03, .035, .04), (.075, .085, .09), 1.5, .5, .4, .1)
def relief_camp(x, y): d = min(1, max(0, math.hypot(x, y + 9) - 4) / 6); return d * (.10 * noise.noise((x * .16, y * .16, 3)) + .03 * noise.noise((x * .9, y * .9, 1))) + (max(0, y - 20) * .03 * (1 + noise.noise((x * .05, y * .05, 7))) if y > 20 else 0)
def m_solcamp():
    """Sable gris piétiné dans le camp, mousse et aiguilles de pin dans la forêt."""
    m = bpy.data.materials.get('solcamp')
    if m: return m
    m = P('solcamp', (.33, .25, .145), (.60, .47, .28), .5, .97, 0, .5); n, l = nodes(m); b = bsdf(m); s = b.inputs['Base Color'].links[0].from_socket; g = n.new('ShaderNodeNewGeometry'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], sp.inputs[0])
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .35; nz.inputs['Detail'].default_value = 7; l.new(g.outputs['Position'], nz.inputs['Vector']); a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 9; l.new(nz.outputs[0], a.inputs[0]); l.new(sp.outputs['Y'], a.inputs[2]); r = n.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Min'].default_value = 19; r.inputs['From Max'].default_value = 25; l.new(a.outputs[0], r.inputs[0])
    z = n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 2.2; z.inputs['Detail'].default_value = 8; l.new(g.outputs['Position'], z.inputs['Vector']); c = n.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position, e[1].position = .38, .64; e[0].color, e[1].color = (.060, .075, .022, 1), (.20, .145, .070, 1); l.new(z.outputs[0], c.inputs[0]); x = n.new('ShaderNodeMixRGB'); l.new(r.outputs[0], x.inputs[0]); l.new(s, x.inputs[1]); l.new(c.outputs[0], x.inputs[2])
    f = n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = 24; f.inputs['Detail'].default_value = 5; l.new(g.outputs['Position'], f.inputs['Vector']); q = n.new('ShaderNodeMapRange'); q.inputs['From Min'].default_value = .3; q.inputs['From Max'].default_value = .7; q.inputs['To Min'].default_value = .68; q.inputs['To Max'].default_value = 1.25; l.new(f.outputs[0], q.inputs[0]); h = n.new('ShaderNodeHueSaturation'); l.new(q.outputs[0], h.inputs['Value']); l.new(x.outputs[0], h.inputs['Color']); l.new(h.outputs[0], b.inputs['Base Color']); return m
def plaque(x0, x1, nom):
    xs = sorted({x0, x1} | {x for x in [-110 + i * 5 for i in range(45)] + [-12 + i * .6 for i in range(41)] if x0 < x < x1}); ys = [-120 + i * 5 for i in range(20)] + [-20 + i * .6 for i in range(75)] + [25 + i * 4 for i in range(32)]; bm = bmesh.new(); V = [[bm.verts.new((x, y, relief_camp(x, y))) for x in xs] for y in ys]
    for a, b in zip(V, V[1:]):
        for i in range(len(xs) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i])).smooth = True
    return maille(nom, bm, (m_solcamp(),))
def pins():
    """Modèles : PIN (13 m), PINB (10 m), jeune SAPIN (4 m), FOUGERE."""
    T_ = P('troncpin', (.085, .045, .025), (.30, .165, .085), 5, .95, 0, .9, (1, 1, .35)); V = m_feuille('aiguille', (.022, .060, .018), (.085, .155, .040)); O_ = P('ombrepin', (.006, .014, .005), (.016, .030, .009), 5, .95, 0, 0); r = random.Random(3); L = []
    def bouquet(bm, c, R_, n, lf=.5):
        k = len(bm.faces); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1, matrix=Matrix.Translation(c) @ Matrix.Diagonal((R_ * .66, R_ * .66, R_ * .34, 1))); bm.faces.ensure_lookup_table(); [setattr(bm.faces[i], 'material_index', 2) for i in range(k, len(bm.faces))]
        for i in range(n): z = r.uniform(-.5, 1); a = r.uniform(0, 6.283); s = math.sqrt(max(0, 1 - z * z)); d = Vector((s * math.cos(a), s * math.sin(a), z)); feuille(bm, Vector(c) + Vector((d.x * R_ * .7, d.y * R_ * .7, d.z * R_ * .36)), d + Vector((r.uniform(-.5, .5), r.uniform(-.5, .5), r.uniform(0, .6))), lf * r.uniform(.7, 1.2), .060, .15, 2, 0)
    for nom, H, n in (('PIN', 13, 11), ('PINB', 10, 8)):
        bm = bmesh.new(); pt = [(.25 * math.sin(k * .5), .2 * math.cos(k * .4) - .2, H * k / 8) for k in range(9)]; tige(bm, pt, .20, .05, 1, 9)
        for i in range(n): z = H * (.50 + .50 * i / (n - 1)); a = i * 2.4; q = (1 - i / n) * 1.9 + .1; c = Vector((q * math.cos(a), q * math.sin(a), z + .2)); tige(bm, [(.2 * math.sin(z / H * 4), 0, z - .5), ((c.x) * .5, c.y * .5, z - .15), c], .05, .02, 1, 5); bouquet(bm, c, r.uniform(1.05, 1.5), 130)
        L.append(maille(nom, bm, (V, T_, O_)))
    bm = bmesh.new(); tige(bm, [(0, 0, 0), (0, 0, 4)], .07, .015, 1, 6)
    for k in range(9): z = .35 + k * .42; R_ = 1.25 * (1 - k / 9.5); [feuille(bm, (.1 * math.cos(a), .1 * math.sin(a), z), (math.cos(a), math.sin(a), -.12), R_ * r.uniform(.85, 1.1), .16 * (1 - k / 14), .1, 3, 0) for a in [6.283 * i / 15 + k for i in range(15)]]
    L.append(maille('SAPIN', bm, (V, T_))); bm = bmesh.new()
    for i in range(13): a = i * 2.4; feuille(bm, (0, 0, 0), (math.cos(a), math.sin(a), 1.1), .7 * r.uniform(.7, 1.1), .075, .55, 5, 0)
    L.append(maille('FOUGERE', bm, (m_feuille('fougere', (.06, .11, .02), (.20, .25, .06)),))); return L
def cloture(x0, x1, y, nom='CLOTURE', h=2.7, axe='x', pas=3.0, trou=None):
    """Clôture de barbelés : poteaux penchés au sommet, fils et piquants, un seul objet."""
    fe = P('filbarb', (.055, .05, .045), (.16, .145, .13), 9, .6, .5, 0); bo = P('poteau', (.085, .065, .045), (.24, .19, .135), 3, .9, 0, .5, (4, 4, .5)); bm = bmesh.new(); r = random.Random(int(y * 7 + x0)); W = (lambda a, b, z: Vector((a, y + b, z))) if axe == 'x' else (lambda a, b, z: Vector((y + b, a, z)))
    def barre(p, q, e, mi, n=4):
        d = (q - p).normalized(); u = d.orthogonal().normalized(); v = d.cross(u); A, B = [[bm.verts.new(c + (u * math.cos(t) + v * math.sin(t)) * e) for t in [6.283 * i / n for i in range(n)]] for c in (p, q)]
        for i in range(n): bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i])).material_index = mi
        bm.faces.new(B).material_index = mi
    n = round((x1 - x0) / pas); X = [x0 + (x1 - x0) * i / n for i in range(n + 1)]; ok = lambda a: not trou or not trou[0] < a < trou[1]
    for a in X: ok(a) and barre(W(a, 0, -.3), W(a, 0, h), .065, 1, 8)
    for a, b in zip(X, X[1:]):
        if not ok((a + b) / 2): continue
        for k in range(12):
            z = .18 + (h - .25) * k / 11; f = r.uniform(.01, .04); m = W((a + b) / 2, 0, z - f); barre(W(a, -.07, z), m, .0085, 0, 3); barre(m, W(b, -.07, z), .0085, 0, 3)
            for j in range(5): c = W(a + (b - a) * (j + .5) / 5, -.05, z - f * .8); barre(c + Vector((-.035, 0, -.05)), c + Vector((.035, 0, .05)), .006, 0, 3)
    return maille(nom, bm, (fe, bo))
def rouleau(x0, x1, y, R=.42, nom='ROULEAU'):
    """Barbelés en boudin entre les deux clôtures."""
    n = int((x1 - x0) * 30); r = random.Random(2); o = curve([(x0 + (x1 - x0) * i / n, y + R * math.cos(i * .47) * (1 + .1 * math.sin(i * .11)), R + .02 + R * math.sin(i * .47)) for i in range(n + 1)], .008, P('filbarb'), nom); o.data.bevel_resolution = 0; o.data.resolution_u = 2
    for q in o.data.splines[0].bezier_points: q.handle_left_type = q.handle_right_type = 'AUTO'
    return bake(o)
def mirador(p, rz=0, nom='MIRADOR', h=5.2):
    """Tour de garde en bois ; plancher à z=h, avant vers -y. Le projecteur : enfant PROJ."""
    e = empty(nom, p); e.rotation_euler.z = rz; w = P('boismir', (.10, .075, .05), (.27, .205, .14), 3, .9, 0, .5, (1, 1, 6)); k = dict(parent=e); g = P('poteau')
    for sx in (-1, 1):
        for sy in (-1, 1): cyl((sx * 1.5, sy * 1.5, -.2), (sx * 1.1, sy * 1.1, h), .11, w, 8, .10, e); cyl((sx * 1.1, sy * 1.1, h), (sx * 1.1, sy * 1.1, h + 2.5), .06, w, 8, None, e)
    for z0, z1 in ((.3, 2.6), (2.6, 5.0)):
        for s in (-1, 1): q = lambda z: 1.5 - .4 * z / h; [cyl((a * q(z0), s * q(z0), z0), (-a * q(z1), s * q(z1), z1), .045, w, 6, None, e) for a in (-1, 1)]; [cyl((s * q(z0), a * q(z0), z0), (s * q(z1), -a * q(z1), z1), .045, w, 6, None, e) for a in (-1, 1)]
    box((0, 0, h), (2.9, 2.9, .12), w, bev=.01, **k)
    for s in (-1, 1):
        for i in range(12): box((-1.32 + i * .24, s * 1.38, h + .5), (.225, .04, .95), w, bev=.004, **k); box((s * 1.38, -1.32 + i * .24, h + .5), (.04, .225, .95), w, bev=.004, **k)
        box((0, s * 1.38, h + 1.0), (2.9, .12, .06), w, bev=.005, **k); box((s * 1.38, 0, h + 1.0), (.12, 2.9, .06), w, bev=.005, **k)
    to = P('cartonbit', (.022, .022, .024), (.06, .06, .062), 4, .9, 0, .3); [box((0, s * .85, h + 2.75), (3.6, 2.0, .07), to, (s * -.42, 0, 0), .01, e) for s in (-1, 1)]; prisme('pig', [(-1.5, 0), (1.5, 0), (0, .68)], -1.25, 1.25, w, e).location = (0, 0, h + 2.42); bpy.data.objects[e.children[-1].name].rotation_euler.z = math.pi / 2
    for i in range(14): cyl((1.75, 1.2, .2 + i * .36), (1.25 + .5, 1.65, .2 + i * .36), .022, w, 6, None, e)
    [cyl((1.75, y, -.1), (1.75, y, h + 1), .04, w, 6, None, e) for y in (1.2, 1.65)]; bake_children(e); M_ = [o for o in e.children_recursive if o.type == 'MESH']; join(M_, nom + '_M'); pr = empty(nom + '_PROJ', (0, -1.55, h + 1.28), e); gf = P('grisfonce', (.03, .035, .04), (.075, .085, .09), 1.5, .5, .4, .1); cyl((0, .18, 0), (0, -.20, 0), .22, gf, 28, .27, pr); cyl((0, -.19, 0), (0, -.205, 0), .25, lum('projl', (1, .95, .8), 4), 28, None, pr); cyl((0, 0, -.45), (0, 0, -.2), .04, gf, 10, None, pr); return e
def baraque(p, rz=0, L=24, nom='BARAQUE', allume=0):
    """Longue baraque en bois sur plots, façade longue vers -y et +y ; plancher à .75 m du sol."""
    e = empty(nom, p); e.rotation_euler.z = rz; w = P('boisbar', (.085, .070, .052), (.21, .175, .13), 2.5, .9, 0, .5, (1, 1, 5)); k = dict(parent=e); bl = P('cadrefen', (.34, .31, .25), (.50, .46, .38), 5, .7, 0, .1); vi = lum('fenallume', (1, .70, .34), 2.6) if allume else P('vitre', (.01, .02, .03), (.03, .05, .06), 3, .12, .2, 0); to = P('cartonbit', (.022, .022, .024), (.06, .06, .062), 4, .9, 0, .3); D = 7.6; n = int(L / .4)
    box((0, 0, 2.0), (L - .1, D - .1, 2.5), w, bev=0, **k); [box((-L / 2 + .2 + i * .4, s * D / 2, 2.0), (.385, .05, 2.6), w, bev=.006, **k) for i in range(n) for s in (-1, 1)]; [box((s * L / 2, -D / 2 + .2 + i * .4, 2.0), (.05, .385, 2.6), w, bev=.006, **k) for i in range(int(D / .4)) for s in (-1, 1)]
    for x in [-L / 2 + .5 + i * (L - 1) / 8 for i in range(9)]: [box((x, y, .35), (.35, .35, .8), P('plot', (.22, .20, .18), (.38, .35, .31), 5, .9, 0, .3), bev=.01, **k) for y in (-3.5, 0, 3.5)]
    for s in (-1, 1):
        for i in range(int(L / 3.4)): x = -L / 2 + 2 + i * 3.4; box((x, s * (D / 2 + .03), 2.1), (1.25, .06, 1.15), bl, bev=.01, **k); [box((x + sx * .29, s * (D / 2 + .065), 2.1 + sz * .27), (.50, .02, .46), vi, bev=0, **k) for sx in (-1, 1) for sz in (-1, 1)]; [box((x + sx * .95, s * (D / 2 + .05), 2.1), (.55, .05, 1.2), P('volet', (.05, .075, .05), (.10, .135, .09), 4, .7, 0, .2), bev=.008, **k) for sx in (-1, 1)]
        box((0, s * (D / 4 + .15), 4.15), (L + .8, D / 2 + .75, .09), to, (s * -.38, 0, 0), .01, e); prisme('pign', [(-D / 2, 0), (D / 2, 0), (0, 1.55)], -.05, .05, w, e).location = (s * (L / 2 - .02), 0, 3.28); e.children[-1].rotation_euler.z = math.pi / 2; box((s * (L / 2 + .04), 0, 1.85), (.06, 1.1, 2.0), P('portebar', (.06, .045, .03), (.15, .11, .075), 4, .7, 0, .3), bev=.01, **k); [box((s * (L / 2 + .35 + .3 * j), 0, .62 - .2 * j), (.32, 1.4, .08), w, bev=.005, **k) for j in range(3)]
    for x in (-L * .25, L * .25): box((x, .9, 5.1), (.5, .5, 1.3), P('plot'), bev=.01, **k)
    bake_children(e); M_ = [o for o in e.children if o.type == 'MESH']; join(M_, nom + '_M'); return e
# ---------------------------------------------------------------- cheval de saut
class Cheval:
    """Cheval de saut en contreplaqué, creux, long de 1,5 m (axe x), haut de 1,35 m. ouvert=True : côté -x enlevé. Les panneaux : .pan."""
    def __init__(s, p=(0, -9, 0), rz=0, ouvert=False, barres=True, nom='CHEVAL'):
        s.e = empty(nom, p); s.e.rotation_euler.z = math.radians(rz); cp = P('contreplaque', (.38, .25, .13), (.62, .45, .26), 2.2, .6, 0, .15, (1, 9, 9)); cb = P('bordbois', (.20, .125, .065), (.36, .24, .135), 4, .7, 0, .3, (9, 1, 1)); s.pan = []; z = lambda u: .03 + 1.17 * u; lx = lambda u: .76 - .10 * u; ly = lambda u: .46 - .26 * u
        def pan(nom_, pts, m=cp, ep=.014):
            bm = bmesh.new(); bm.faces.new([bm.verts.new(q) for q in pts]); o = maille(nom_, bm, (m,)); o.parent = s.e; q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = ep; bake(o); s.pan.append(o); return o
        for k in range(4):
            a, b = k / 4 + .006, (k + 1) / 4 - .006
            for sy in (-1, 1): pan('cote', [(-lx(a), sy * ly(a), z(a)), (lx(a), sy * ly(a), z(a)), (lx(b), sy * ly(b), z(b)), (-lx(b), sy * ly(b), z(b))])
            for sx in (-1, 1):
                if not (ouvert and sx < 0): pan('bout', [(sx * lx(a), -ly(a), z(a)), (sx * lx(a), ly(a), z(a)), (sx * lx(b), ly(b), z(b)), (sx * lx(b), -ly(b), z(b))])
        for sx in (-1, 1):
            for sy in (-1, 1): s.pan.append(cyl((sx * .76, sy * .46, 0), (sx * .66, sy * .20, 1.20), .026, cb, 8, None, s.e))
        o = box((0, 0, 1.27), (1.46, .46, .17), P('toilecheval', (.34, .28, .18), (.52, .44, .30), 40, .9, 0, .3), bev=.07, parent=s.e); bake(o); s.pan.append(o); s.ba = []
        if barres: s.ba = [cyl((-1.55, sy * .33, .62), (1.55, sy * .33, .62), .028, cb, 12, None, s.e) for sy in (-1, 1)]
    def place(s, p, rz=0): s.e.location = p; s.e.rotation_euler.z = math.radians(rz)
def porteurs(C, Acteur, qui, ch):
    """Hommes qui portent le cheval par les barres ; f(t, d, p, rz) : d = hauteur de levée ; renvoie (liste, f)."""
    R = []
    for w, x, y in qui: R.append((Acteur(C, w, (0, 0, 0), 0), x, y))
    def f(t, p, rz, leve=.32, marche=True, genre='lourde'):
        """p, rz : place du cheval, avance vers sa direction +x local si marche."""
        ch.place((p[0], p[1], p[2] + leve), rz); a_ = math.radians(rz); M_ = Matrix.Rotation(a_, 3, 'Z')
        for i, (a, x, y) in enumerate(R):
            q = Vector(p) + M_ @ Vector((x, y, 0)); a.place(q, rz + 90)
            if marche: a.va(t, genre, 1.15, (i * .27) % 1)
            else: a.bras_bas(); a.vit(t, 1, i * .3)
            k = 1 if y < 0 else -1; sd = 'r' if y > 0 else 'l'      # barre du côté du cheval
            hz = .62 + leve; b_ = Vector((-(abs(y) - .33) if sd == 'r' else (abs(y) - .33), -.02, hz + .03)); a.cible('MAIN_' + sd, b_); a.cible('COUDE_' + sd, (b_.x * 1.0 + (-.35 if sd == 'r' else .35), .6, 1.05)); a.doigts(sd, 1.5)
    return [a for a, *_ in R], f
# ---------------------------------------------------------------- coupe du sol
def coupe(y0=-12.5, y1=17., zb=-5.2, puits=(-9.45, -8.55), fin=SO, pas=.075, boise=True, bouche=False):
    """Tranche de terre en x=XC, avec le puits et le tunnel creusés dedans ; tout ce qui est devant est caché.
    Renvoie (objet, f) ; f(fin, trou) allonge le tunnel jusqu'à y=fin ; trou 0..1 : remontée vers la surface au bout."""
    mats()
    for o in list(bpy.context.scene.objects):
        if not o.parent and o.type in ('MESH', 'EMPTY', 'CURVE') and (o.name in ('SOLA', 'HERBEA', 'ROULEAUA', 'CLOTURE1A', 'CLOTURE2A') or (o.location.x < XC - .05 and o.location.z > -50)): [setattr(q, 'hide_render', True) for q in [o] + list(o.children_recursive)]
    hx = lambda y: ZT + .05 * math.sin(y * 1.3) + .03 * math.sin(y * 3.1); ra = lambda y: .44 + .03 * math.sin(y * 2.3) + .02 * math.sin(y * 5.3); haut = .75 if bouche else 9
    def creux(y, z, fin, trou=0):      # 0 pleine terre .. 1 vide
        r = ra(y); h = hx(y); d = -1
        if puits[0] < y < fin: d = min(r - abs(z - h), (fin - y + .05) * .8)
        if puits[0] < y < puits[1] and z > h and z < -0.0 - (0 if haut > 1 else .28): d = max(d, .2)
        if trou and abs(y - fin + .42) < .40 and h < z < h + r + (-h) * trou: d = max(d, .2)
        return max(0, min(1, d / .06 + .5))
    Y = [y0 + (y1 - y0) * i / int((y1 - y0) / pas) for i in range(int((y1 - y0) / pas) + 1)]; Z = [0, -.03] + [-.03 - 2.6 * i / int(2.6 / pas) for i in range(1, int(2.6 / pas) + 1)]; Z += [Z[-1] + (zb - Z[-1]) * i / 14 for i in range(1, 15)]; bm = bmesh.new(); G = []; I = []
    for z in Z:
        row = []
        for y in Y: n_ = (.07 * noise.noise((y * 1.3, z * 1.3, 1)) + .03 * noise.noise((y * 5, z * 5, 3))) if z < -.02 else 0; pr = 1.45 + .10 * noise.noise((y * 1.6, z * 1.6, 9)) - .5 * max(0, abs(z - hx(y)) / .42) ** 2 * (z < hx(y) + .42); pr -= .35 * (puits[0] < y < puits[1] and z > hx(y) + .42); I.append((y, z, n_, pr)); row.append(bm.verts.new((XC + n_, y, z + (relief_camp(XC, y) if z > -.5 else 0))))
        G.append(row)
    for a, b in zip(G, G[1:]):
        for i in range(len(Y) - 1): bm.faces.new((a[i], b[i], b[i + 1], a[i + 1])).smooth = True
    m = bpy.data.materials.get('terrecoupe')
    if not m:      # couche grise, puis sable jaune
        m = P('terrecoupe', (.46, .33, .15), (.74, .57, .31), 1.5, .95, 0, .9); n, l = nodes(m); b = bsdf(m); s = b.inputs['Base Color'].links[0].from_socket; g = n.new('ShaderNodeNewGeometry'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], sp.inputs[0]); z_ = n.new('ShaderNodeTexNoise'); z_.inputs['Scale'].default_value = 1.1; z_.inputs['Detail'].default_value = 5; l.new(g.outputs['Position'], z_.inputs['Vector']); a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .38; l.new(z_.outputs[0], a.inputs[0]); l.new(sp.outputs['Z'], a.inputs[2]); r = n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = -6; r.inputs['From Max'].default_value = .2; l.new(a.outputs[0], r.inputs[0]); c = n.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position = 0; e[0].color = (.62, .55, .45, 1); e[1].position = 1; e[1].color = (.20, .19, .20, 1)
        for p_, k_ in ((.55, (.92, .86, .74)), (.74, (1, 1, 1)), (.905, (1, .95, .85)), (.925, (.34, .31, .30))): q = e.new(p_); q.color = (*k_, 1)
        l.new(r.outputs[0], c.inputs[0]); x = n.new('ShaderNodeMixRGB'); x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; l.new(s, x.inputs[1]); l.new(c.outputs[0], x.inputs[2]); l.new(x.outputs[0], b.inputs['Base Color'])
    o = maille('COUPE', bm, (m,)); VX = o.data.vertices; etat_ = {}
    def f(fin=fin, trou=0):
        for i, (y, z, n_, pr) in enumerate(I):
            c = creux(y, z, fin, trou) if z < .01 else 0
            if etat_.get(i, -1) != c: etat_[i] = c; VX[i].co.x = XC + n_ * (1 - c) + c * pr
        o.data.update()
    f(fin); r = random.Random(4); ro = P('galet', (.16, .14, .12), (.40, .36, .31), 4, .8, 0, .3)
    for i in range(int((y1 - y0) * 9)):
        y, z = r.uniform(y0, y1), r.uniform(-4.5, -.3)
        if abs(z - hx(y)) > .6 and not (puits[0] - .15 < y < puits[1] + .15) and not (abs(y - SO + .42) < .6): ball((XC + .02, y, z), r.uniform(.03, .10), ro, None, 10, (.6, 1.2, .8))
    for i in range(int((y1 - y0) * 1.6)):
        y = r.uniform(y0, y1); d = r.uniform(.3, .9)
        if not (puits[0] - .3 < y < puits[1] + .3) and not (abs(y - SO + .42) < .7): curve([(XC - .02, y, -.02), (XC - .04, y + r.uniform(-.1, .1), -d * .5), (XC - .02, y + r.uniform(-.25, .25), -d)], r.uniform(.006, .014), P('racine', (.06, .04, .025), (.16, .11, .07), 9, .9, 0, .3))
    if boise:      # cadres de bois dans le puits
        w = P('bordbois')
        for y in puits: box((-.35, y, -.62), (1.15, .035, 1.15), P('contreplaque'), bev=.004)
    return o, f
def bol(parent=None, r=.10): e = bassine(r, r * .62, parent, P('emailbol', (.50, .50, .46), (.74, .73, .68), 5, .25, .6, .05)); return e
def caisse(txt, p=(0, 0, 0), rz=0, s=(.62, .42, .36), parent=None):
    """Caisse de colis en planches, avec son inscription devant (-y)."""
    e = empty('CAISSE', p, parent); e.rotation_euler.z = rz; m = P('contreplaque', (.38, .25, .13), (.62, .45, .26), 2.2, .6, 0, .15, (1, 9, 9)); b = P('bordbois', (.20, .125, .065), (.36, .24, .135), 4, .7, 0, .3, (9, 1, 1)); x, y, z = s; box((0, 0, z / 2), s, m, bev=.008, parent=e); [box((sx * (x / 2 - .03), sy * (y / 2 + .006), z / 2), (.055, .014, z), b, bev=.003, parent=e) for sx in (-1, 1) for sy in (-1, 1)]; [curve([(sx * x * .18, -y / 2 - .004, z * .99), (sx * x * .18, -y / 2 - .005, 0)], .0045, M('rope'), 'f', e) for sx in ()]
    k = txt.split('|'); enc = P('encrecaisse', (.015, .012, .010), None, 5, .8, 0, 0); [pancarte(q, (0, -y / 2 - .006, z * (.5 + (.17 * (len(k) - 1) - .34 * i) * .9)), min(.105, x * .92 / max(1, len(q)) * 1.42), enc, parent=e) for i, q in enumerate(k)]; bake_children(e); return e
def wagon(L=13., nom='WAGON'):
    """Voiture de voyageurs, axe y, flanc visible des deux côtés ; fenêtres éclairées."""
    e = empty(nom); v = P('vertwagon', (.030, .060, .035), (.060, .105, .065), 1.2, .4, .2, .05); n_ = P('noirwagon', (.010, .010, .011), (.03, .03, .03), 4, .6, .3, .1); k = dict(parent=e); j = lum('fenwagon', (1, .74, .40), 2.0); cr = P('filetw', (.55, .44, .22), None, 5, .5, 0, 0)
    box((0, 0, 2.0), (2.7, L, 1.15), v, bev=.03, **k); box((0, 0, 3.55), (2.7, L, .45), v, bev=.03, **k); prisme('toitw', [(1.4 * math.cos(a), .55 * math.sin(a)) for a in [math.pi * i / 12 for i in range(13)]], -L / 2 - .1, L / 2 + .1, n_, e).location.z = 3.72; n = int(L / 1.5)
    for i in range(n + 1): [box((sx * 1.31, -L / 2 + .12 + i * (L - .24) / n, 2.95), (.08, .34, .85), v, bev=.01, **k) for sx in (-1, 1)]
    box((0, 0, 2.95), (.04, L - .3, .8), P('fondw', (.25, .15, .07), (.40, .26, .13), 3, .6, 0, 0), bev=0, **k); box((0, 0, 3.33), (2.3, L - .4, .02), j, bev=0, **k); [box((sx * 1.36, 0, 2.52), (.02, L, .05), cr, bev=0, **k) for sx in (-1, 1)]; box((0, 0, 1.25), (2.3, L - .6, .35), n_, bev=.02, **k)
    for y in (-L * .34, L * .34): [(cyl((sx * .72, y + d, .48), (sx * .86, y + d, .48), .46, n_, 28, None, e), cyl((sx * .86, y + d, .48), (sx * .90, y + d, .48), .12, M('steel'), 12, None, e)) for sx in (-1, 1) for d in (-.95, .95)]; box((0, y, .75), (1.9, 2.9, .3), n_, bev=.03, **k)
    return bake(e)
def loco(nom='LOCO'):
    """Locomotive à vapeur, avant vers +y. Renvoie (e, f) ; f(d) fait tourner les roues pour d mètres."""
    e = empty(nom); n_ = P('noirloco', (.010, .010, .012), (.035, .035, .038), 3, .38, .5, .1); r_ = P('rougeloco', (.26, .020, .012), (.38, .035, .02), 4, .5, .1, .05); la = M('brass'); k = dict(parent=e); cyl((0, -2.2, 2.35), (0, 5.2, 2.35), .82, n_, 40, None, e); cyl((0, 5.2, 2.35), (0, 5.45, 2.35), .84, n_, 40, .70, e); cyl((0, 5.45, 2.35), (0, 5.52, 2.35), .35, P('grisfonce', (.03, .035, .04), (.075, .085, .09), 1.5, .5, .4, .1), 24, None, e); [tore((0, y, 2.35), .83, .02, la, (math.pi / 2, 0, 0), e) for y in (-.5, 1.6, 3.6)]
    cyl((0, 4.3, 3.1), (0, 4.3, 4.15), .24, n_, 24, .33, e); [ball((0, y, 3.15), .36, n_, e, 20, (1, 1.1, .95)) for y in (.6, 2.4)]; box((0, -3.5, 2.75), (2.5, 2.5, 2.2), n_, bev=.05, **k); box((0, -3.5, 3.95), (2.8, 3.0, .12), n_, bev=.05, **k); [box((sx * 1.26, -3.2, 3.1), (.02, 1.0, .8), lum('fenwagon', (1, .74, .40), 2.0), bev=0, **k) for sx in (-1, 1)]; box((0, .9, 1.25), (1.7, 9.2, .35), r_, bev=.03, **k); box((0, 5.75, 1.15), (2.6, .2, .45), r_, bev=.03, **k); [cyl((sx * .8, 5.85, 1.2), (sx * .8, 6.15, 1.2), .2, n_, 20, .24, e) for sx in (-1, 1)]; box((0, -6.6, 2.0), (2.5, 3.2, 1.9), n_, bev=.05, **k); [cyl((sx * .78, 5.75, 1.75), (sx * .78, 5.9, 1.75), .17, lum('phare', (1, .93, .75), 9), 20, None, e) for sx in (-1, 1)]; cyl((0, 5.5, 3.25), (0, 5.62, 3.25), .15, lum('phare', (1, .93, .75), 9), 20, None, e); [box((sx * 1.05, 4.4, 1.05), (.5, 1.3, .6), n_, bev=.1, **k) for sx in (-1, 1)]; bake_children(e); W = []
    for y, r in ((-1.9, .72), (0, .72), (1.9, .72), (4.2, .42), (-5.6, .46), (-7.4, .46)):
        for sx in (-1, 1): h = empty('roue', (sx * .80, y, r), e); cyl((-.07, 0, 0), (.07, 0, 0), r * .30, r_, 16, None, h); tore((0, 0, 0), r * .92, r * .09, n_, (0, math.pi / 2, 0), h, 36); [cyl((0, 0, 0), (0, r * .88 * math.cos(a), r * .88 * math.sin(a)), .03, r_, 6, None, h) for a in [6.283 * i / 10 for i in range(10)]]; bake_children(h); W.append((h, r))
    bi = [box((sx * .98, 0, .72), (.05, 4.1, .12), M('steel'), bev=.01, parent=e) for sx in (-1, 1)]; [bake(b) for b in bi]
    def f(d):
        for h, r in W: h.rotation_euler.x = -d / r
        for b in bi: b.location = (b.location.x, -.35 * math.sin(d / .72), .72 - .35 * math.cos(d / .72) * 1)
    return e, f
def portail(p=(0, -12, 0), l=5.2):
    """Grand portail du camp : deux battants de bois et barbelés, poutre et panneau. Renvoie (e, f) ; f(k) ouvre (k 0..1) vers -y."""
    mats(); e = empty('PORTAIL', p); w = P('poteau'); b = P('bordbois'); fe = P('filbarb'); [cyl((sx * (l / 2 + .15), 0, -.3), (sx * (l / 2 + .15), 0, 4.3), .15, w, 14, None, e) for sx in (-1, 1)]; cyl((-l / 2 - .7, 0, 4.1), (l / 2 + .7, 0, 4.1), .12, w, 14, None, e); box((0, -.16, 4.1), (2.3, .06, .62), P('panneaub', (.50, .47, .40), (.66, .62, .54), 4, .7, 0, .2), bev=.01, parent=e); pancarte('LAGER', (0, -.20, 4.1), .42, P('encrecaisse', (.015, .012, .010), None, 5, .8, 0, 0), parent=e); G = []
    for sx in (-1, 1):
        g = empty('battant', (sx * l / 2, 0, 0), e); L_ = l / 2 - .04; X = -sx * L_ / 2; [box((X, 0, z), (L_, .07, .12), b, bev=.008, parent=g) for z in (.25, 1.5, 2.9)]; [box((x, 0, 1.58), (.12, .08, 2.75), b, bev=.008, parent=g) for x in (-sx * .07, -sx * (L_ - .07), X)]; cyl((-sx * .1, .02, .3), (-sx * (L_ - .1), .02, 2.85), .045, b, 8, None, g); [cyl((-sx * .1, -.045, .3 + .26 * i), (-sx * (L_ - .1), -.045, .3 + .26 * i), .009, fe, 5, None, g) for i in range(11)]; [cyl((-sx * (.2 + .22 * i) - .03, -.05, .27 + .26 * j), (-sx * (.2 + .22 * i) + .03, -.05, .33 + .26 * j), .006, fe, 4, None, g) for i in range(11) for j in range(11)]; bake_children(g); join([o for o in g.children if o.type == 'MESH'], 'battant_M'); G.append((g, sx))
    bake_children(e)
    def f(k):
        for g, sx in G: g.rotation_euler.z = math.radians(100 * k * sx)
    f(0); return e, f
