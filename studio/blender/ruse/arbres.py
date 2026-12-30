"""Objets 1914-1918 réutilisables : arbre mort (vrai, ou faux en acier qui s'ouvre), canon de 75, carnet de croquis, périscope, scie."""
from objets import *
from mathutils import noise
ZF = 3.30      # hauteur de la fente d'observation
def m_ecorce(): return P('ecorce', (.035, .026, .019), (.23, .175, .125), 5, .95, 0, 1.0, (3.2, 3.2, .55))
def m_blinde(): return P('blinde', (.10, .115, .125), (.30, .33, .35), 6, .42, .75, .10)
def m_coeur(): return P('coeurbois', (.38, .24, .11), (.66, .47, .26), 9, .8, 0, .5, (6, 6, 1))
def rayon(a, z, seed=1):
    """Rayon du tronc à l'angle a et à la hauteur z."""
    c, s, k = math.cos(a), math.sin(a), seed * 7.3; r = .425 - .012 * z + .24 * math.exp(-z / .22) * (1 + .5 * math.sin(3 * a + seed)); r += .045 * noise.noise((c * 1.3 + k, s * 1.3, z * .55)); q = abs(noise.noise((c * 5 + k, s * 5, z * .8))); r += .050 * (.35 - q); return max(.372, r + .012 * noise.noise((c * 17, s * 17 + k, z * 3)))
class Arbre:
    """Tronc brisé, pied en p. faux : écorce sur tube d'acier, fente tournée vers -y ; ouvre(degrés) fait pivoter l'écorce de devant, zo = zone qui s'ouvre."""
    def __init__(s, p=(0, 0, 0), rz=0, faux=False, seed=1, H=4.5, zo=None, demi=72, scie=False):
        s.e = empty('ARBRE', p); s.e.rotation_euler = (0, 0, math.radians(rz)); s.faux, s.H = faux, H; E = m_ecorce(); N_ = 144; dz = .035; Z = [0]
        while Z[-1] < H + .5: Z.append(Z[-1] + dz)
        if faux: Z = sorted([z for z in Z if abs(z - ZF) > .045] + [ZF - .026, ZF + .026, ZF - .042, ZF + .042])
        haut = lambda a: H + .30 * noise.noise((math.cos(a) * 1.6 + seed, math.sin(a) * 1.6, 3)) + .20 * abs(noise.noise((math.cos(a) * 5, math.sin(a) * 5 + seed, 8))); D = math.radians(demi); av = lambda a: (a + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi      # 0 = devant (-y)
        def coque(R, ep, m, quoi, parent, dec=Vector((0, 0, 0)), fente=.115, marge=0, zmax=None):
            bm = bmesh.new(); V = {}
            def v(i, j):
                a = 2 * math.pi * (i % N_) / N_; z = min(Z[j], haut(a) if zmax is None else zmax); k = (i % N_, j)
                if k not in V: r = R(a, z); V[k] = bm.verts.new((r * math.cos(a) - dec.x, r * math.sin(a) - dec.y, z))
                return V[k]
            for j in range(len(Z) - 1):
                for i in range(N_):
                    a = 2 * math.pi * (i + .5) / N_; z = (Z[j] + Z[j + 1]) / 2; f = av(a); top = min(haut(2 * math.pi * i / N_), haut(2 * math.pi * (i + 1) / N_)) if zmax is None else zmax
                    if Z[j] >= top: continue
                    if faux and abs(z - ZF) < .026 and abs(f) * .41 < fente: continue
                    porte = zo and abs(f) < D - marge and zo[0] + marge * .4 < z < zo[1] - marge * .4
                    if (quoi == 'porte') != bool(porte): continue
                    try: bm.faces.new((v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)))
                    except ValueError: pass
            me = bpy.data.meshes.new('tronc'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('tronc', me); bpy.context.scene.collection.objects.link(o); add(o, m); o.parent = parent; q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = ep; q.offset = -1; bake(o); return o
        Re = lambda a, z: rayon(a, z, seed); s.ec = coque(Re, .045, E, 'corps', s.e)
        if zo: a = D - math.pi / 2; h = Vector((math.cos(a) * .40, math.sin(a) * .40, 0)); s.g = empty('GOND', h, s.e); s.porte = coque(Re, .045, E, 'porte', s.g, h)
        if faux:
            A = m_blinde() if zo else P('blindenoir', (.004, .004, .005), (.010, .010, .011), 6, 1, 0, 0); A.name == 'blindenoir' and setattr(bsdf(A).inputs['Specular IOR Level'], 'default_value', 0)      # fermé : noir dedans, sinon le ciel s'y reflète
            s.tube = coque(lambda a, z: .322, .014, A, 'corps', s.e, marge=-.16 if zo else 0, zmax=H - .25)
            s.palier = tour('palier', [(.001, 0), (.315, 0), (.315, -.02), (.001, -.02)], A, 40, s.e); s.palier.location = (0, 0, ZF - 1.70)
            for k in range(1, int((H - .5) / .30)):      # échelons, au fond du tube
                z = k * .30; cyl((-.13, .27, z), (.13, .27, z), .011, P('fer14', (.05, .05, .055), (.16, .15, .15), 9, .4, .85, .1), 10, None, s.e)
            if zo:
                for z in (zo[0] + .1, zo[1] - .1):
                    for sx in (-1, 1): ball((sx * .318 * math.cos(math.radians(8)), -.02, z), .013, A, s.e, 10)
        else:
            for f, z, k in ((.05, ZF + .05, .10), (-.35, 2.75, .07), (.5, 1.9, .06)): a = f - math.pi / 2; r = rayon(a, z, seed) * .985; o = ball((r * math.cos(a), r * math.sin(a), z), 1, P('creux', (.004, .003, .002)), s.e, 20, (k, .03, .016)); o.rotation_euler = (0, .35 * (1 if f > 0 else -1), a + math.pi / 2)      # fissures : fausses pistes
            tour('coeur', [(.38, H - .10), (.25, H - .02), (.12, H + .06), (.001, H - .03)], m_coeur(), 40, s.e)
        rnd = random.Random(seed * 11)
        for i in range(12):      # éclats au sommet
            a = rnd.uniform(0, 6.283); r = rnd.uniform(.30, .37); z = haut(a) - .25; cyl((r * math.cos(a), r * math.sin(a), z), (r * 1.05 * math.cos(a), r * 1.05 * math.sin(a), z + rnd.uniform(.3, .62)), .045, E if i % 3 else m_coeur(), 6, .002, s.e)
        for z, a, L, R_ in ((2.35, .35, .75, .085), (3.75, 2.75, 1.05, .10), (4.05, .15, 1.25, .095), (2.95, 2.95, .45, .07), (4.15, 1.6, .7, .07)):      # branches cassées
            d = Vector((math.cos(a), math.sin(a), .55)); b = d * .30 + Vector((0, 0, z)); pts = [b, b + d * L * .4 + Vector((0, 0, .05)), b + d * L * .75 + Vector((rnd.uniform(-.08, .08), rnd.uniform(-.08, .08), .16)), b + d * L + Vector((0, 0, .30))]; o = curve(pts, R_, E, 'branche', s.e)
            for q, k in zip(o.data.splines[0].bezier_points, (1.25, .8, .6, .28)): q.radius = k
            if L > .7: o2 = curve([pts[1], pts[1] + Vector((-d.y * .25 + d.x * .1, d.x * .25, .22)), pts[1] + Vector((-d.y * .36, d.x * .36, .48))], R_ * .45, E, 'rameau', s.e); o2.data.splines[0].bezier_points[2].radius = .3
        for f, z, r in ((-.55, 1.55, .055), (.62, 2.55, .045), (.1, .95, .04)):      # noeuds creux
            a = f - math.pi / 2
            if not zo: ball((rayon(a, z, seed) * math.cos(a) * .975, rayon(a, z, seed) * math.sin(a) * .975, z), r, P('creux', (.004, .003, .002)), s.e, 16, (.8, .45, 1.35))
        for c in s.e.children: c.type == 'CURVE' and bake(c)
    def ouvre(s, deg): s.g.rotation_euler = (0, 0, math.radians(deg))
def yeux(a):
    """Hauteur des yeux d'un personnage, au repos."""
    o = next(o for o in a.o if 'high' in o.name.lower() or 'eyes' in o.name.lower()); return sum((o.matrix_basis @ v.co).z for v in o.data.vertices) / len(o.data.vertices)
def guette(a, arbre, parler=0):
    """Place le guetteur dans l'arbre blindé, les yeux devant la fente."""
    a.rig.parent = arbre.e; a.rig.rotation_euler = (0, 0, 0); a.rig.location = (0, .035, ZF - yeux(a) + .020)
    for sd, k in (('l', 1), ('r', -1)): a.cible('MAIN_' + sd, (k * .13, -.17, 1.12)); a.cible('COUDE_' + sd, (k * .35, .5, .9)); a.doigts(sd, 1.1); a.cible('PIED_' + sd, (k * .08, .0, a.rest['PIED_' + sd].z))
def canon75(p=(0, 0, 0), rz=0):
    """Canon de 75, bouche vers +y. Renvoie (parent, tube qui recule)."""
    e = empty('CANON', p); e.rotation_euler = (0, 0, math.radians(rz)); g, st, w = P('gris75', (.13, .17, .20), (.27, .33, .37), 6, .5, .4, .12), M('steel'), M('wood'); t = empty('TUBE75', (0, 0, 1.02), e); t.rotation_euler = (math.radians(13), 0, 0); T = dict(parent=t)
    cyl((0, -.55, .03), (0, 1.75, .03), .075, g, 32, .055, **T); cyl((0, 1.70, .03), (0, 1.80, .03), .068, g, **T); cyl((0, -.72, .03), (0, -.45, .03), .10, st, **T); box((0, -.60, .03), (.24, .22, .22), st, bev=.02, **T); cyl((0, 1.795, .03), (0, 1.803, .03), .040, P('ame', (.002, .002, .002)), **T)
    box((0, .30, .98), (.17, 1.45, .11), g, (math.radians(13), 0, 0), .02, e); box((0, -1.05, .52), (.16, 2.1, .13), g, (math.radians(22), 0, 0), .02, e); box((0, -2.05, .12), (.42, .06, .30), g, bev=.01, parent=e); cyl((-.78, .15, .67), (.78, .15, .67), .05, st, parent=e)
    for sx in (-1, 1):
        box((sx * .42, .34, 1.02), (.60, .012, .80), g, (math.radians(-8), 0, 0), .004, e); R = (0, math.radians(90), 0); tore((sx * .76, .15, .67), .62, .036, w, R, e); tore((sx * .76, .15, .67), .655, .016, st, R, e); cyl((sx * .68, .15, .67), (sx * .84, .15, .67), .085, st, parent=e)
        for i in range(12): a = i * math.pi / 6; cyl((sx * .76, .15 + .07 * math.cos(a), .67 + .07 * math.sin(a)), (sx * .76, .15 + .60 * math.cos(a), .67 + .60 * math.sin(a)), .019, w, 8, None, e)
    bake(e); return e, t
class Carnet:
    """Carnet de croquis : l'arbre s'y dessine trait par trait. Plan xy, face vers +z, L x H = .28 x .40."""
    def __init__(s, parent=None):
        s.e = empty('CARNET', parent=parent); box((0, 0, -.006), (.30, .42, .010), M('leather'), bev=.004, parent=s.e); box((0, 0, .0015), (.275, .395, .005), P('papier14', (.62, .55, .41), (.76, .70, .55), 5, .95, 0, 0), bev=.001, parent=s.e); m = P('mine_crayon', (.018, .016, .015), None, 5, .9, 0, 0); T = []; r = random.Random(4); w = lambda z: .036 - .010 * z + .03 * math.exp(-z * 14)
        L = lambda sx: [(sx * w(k / 11) + r.uniform(-.0025, .0025), -.155 + .24 * k / 11) for k in range(12)]; T.append((L(-1), .0011)); T.append(([(-.027, .085), (-.020, .118), (-.012, .092), (-.004, .128), (.006, .098), (.014, .115), (.026, .085)], .0011)); T.append((L(1)[::-1], .0011))
        for x, y, dx, dy in ((-.028, .045, -.075, .055), (.028, .062, .085, .062), (.030, -.015, .055, .045), (-.030, -.005, -.035, .03)): T.append(([(x, y), (x + dx * .5, y + dy * .3), (x + dx, y + dy), (x + dx * .9, y + dy * .75), (x + dx * .45, y + dy * .05), (x, y - .016)], .0010))
        for x, y, q in ((-.008, -.055, .010), (.012, .012, .008)):
            for k in (1, .55): T.append(([(x + q * k * math.cos(a), y + 1.5 * q * k * math.sin(a)) for a in [i * .7 for i in range(11)]], .0010))
        for i in range(16): y = -.145 + i * .0145; x = r.uniform(.004, .014); T.append(([(x, y), (x + .012, y + .010), (.028, y + .016)], .0006))
        T.append(([(-.12, -.160), (-.05, -.154), (.03, -.162), (.12, -.156)], .0009)); s.T = []
        for pts, ep in T: o = curve([(x, y, .0046) for x, y in pts], ep, m, 'FILtrait', s.e); o.data.bevel_resolution = 0; s.T.append((o, pts, sum(math.dist(a, b) for a, b in zip(pts, pts[1:])) ** .7))
        s.tot = sum(x[2] for x in s.T); s.c = empty('CRAYON', parent=s.e); cyl((0, 0, 0), (0, 0, .016), .0004, P('mine_crayon', (0, 0, 0)), 12, .003, s.c); cyl((0, 0, .014), (0, 0, .022), .0028, m_coeur(), 12, .0042, s.c); cyl((0, 0, .022), (0, 0, .15), .0042, P('crayonbleu', (.02, .07, .20), (.03, .10, .28), 5, .4, 0, 0), 12, None, s.c); s.c.rotation_euler = (math.radians(36), math.radians(30), 0)
    def etat(s, u):
        """u de 0 (page blanche) à 1 (dessin fini) ; renvoie la position de la pointe dans le carnet."""
        x = u * s.tot; tip = None
        for o, pts, L in s.T:
            f = max(0, min(1, x / L)); x -= L; o.data.bevel_factor_end = f; o.hide_render = f <= 0
            if f > 0: k = f * (len(pts) - 1); i = min(int(k), len(pts) - 2); a, b = pts[i], pts[i + 1]; g = k - i; tip = (a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g)
        tip = tip or (0, 0); s.c.location = (tip[0], tip[1], .0055); return Vector((tip[0], tip[1], .0055))
def scie_longue(L=1.5):
    """Scie de bûcheron à deux poignées, lame le long de x."""
    e = empty('SCIE'); n = 60; prisme('lame', [(-L / 2 + L * i / n, -.075 - .03 * math.sin(math.pi * i / n) - (.018 if i % 2 else 0)) for i in range(n + 1)] + [(L / 2, .03), (-L / 2, .03)], -.0012, .0012, P('lame14', (.30, .30, .31), (.62, .62, .62), 9, .28, .95, .05), e)
    for sx in (-1, 1): cyl((sx * L / 2, 0, -.05), (sx * L / 2, 0, .24), .018, M('wood'), 16, None, e)
    return bake(e)
