"""Armée fantôme, 1944-45 : char, canon et avion gonflables qui se gonflent et se dégonflent, half-track à haut-parleurs, vélo, pompe, tente, canot."""
from iles import *
import numpy as np
from mathutils.bvhtree import BVHTree
_P = P
def P(nom, *a, **k): return bpy.data.materials[nom] if nom in bpy.data.materials else _P(nom, *a, **k)
def e_(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)
OLIVE = ((.060, .072, .030), (.135, .150, .066))
def m_gomme(): return P('gomme', *OLIVE, 2.2, .40, 0, .25)
def m_acier(): return P('acierchar', (.050, .058, .030), (.120, .125, .062), 3, .62, .25, .5)
def m_blanc(): return P('etoile', (.62, .62, .58), (.78, .77, .72), 9, .7, 0, .1)
def m_noirg(): return P('chenille', (.022, .022, .018), (.060, .058, .045), 7, .7, 0, .5)
# ---------------------------------------------------------------- formes gonflées
def piece(bm, pts, x0, x1, mi, puff=.0, n=5, bev=.10, seg=3, rot=None, dep=(0, 0, 0)):
    """Profil fermé [(y, z)] étiré de x0 à x1, arrondi, découpé fin, puis bombé de puff mètres."""
    b = bmesh.new(); A, B = [[b.verts.new((x, y, z)) for y, z in pts] for x in (x0, x1)]; k = len(pts); b.faces.new(A); b.faces.new(B[::-1]); [b.faces.new((A[i], B[i], B[(i + 1) % k], A[(i + 1) % k])) for i in range(k)]
    bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.bevel(b, geom=b.edges, offset=bev, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
    for _ in range(4):      # coupe les longues arêtes : la forme peut se plier
        L = [x for x in b.edges if x.calc_length() > .34]
        if not L: break
        bmesh.ops.subdivide_edges(b, edges=L, cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 4]); _verse(bm, b, mi, puff, rot, dep)
def _verse(bm, b, mi, puff=0., rot=None, dep=(0, 0, 0)):
    """Bombe la pièce, la place et la verse dans bm."""
    V = [v.co for v in b.verts]; lo = [min(p[i] for p in V) for i in range(3)]; hi = [max(p[i] for p in V) for i in range(3)]; c = [(a + q) / 2 for a, q in zip(lo, hi)]; h = [max(1e-4, (q - a) / 2) for a, q in zip(lo, hi)]
    if puff:
        for p in V: u = [(p[i] - c[i]) / h[i] for i in range(3)]; w = [max(0, 1 - x * x) for x in u]; p += Vector((u[0] * w[1] * w[2], u[1] * w[0] * w[2], u[2] * w[0] * w[1])) * puff
    M_ = Matrix.Translation(dep) @ (rot.to_4x4() if rot else Matrix.Identity(4)); m = {v: bm.verts.new(M_ @ v.co) for v in b.verts}
    for f in b.faces: q = bm.faces.new([m[v] for v in f.verts]); q.material_index = mi; q.smooth = True
    b.free()
def rond(bm, a, b, r0, r1, mi, N=20, n=6, puff=0, bouts=True):
    """Tube de a à b, bouts arrondis."""
    a, b = Vector(a), Vector(b); d = b - a; L = d.length; R = d.to_track_quat('Z', 'Y').to_matrix(); q = bmesh.new(); ep = min(.25 * L, max(r0, r1) * .35) if bouts else .004; P_ = [(.02, 0), (.72 * r0, .12 * ep), (.94 * r0, .5 * ep), (r0, ep)] + [(r0 + (r1 - r0) * i / n, ep + (L - 2 * ep) * i / n) for i in range(1, n)] + [(r1, L - ep), (.94 * r1, L - .5 * ep), (.72 * r1, L - .12 * ep), (.02, L)]
    G = [[q.verts.new((r * math.cos(t), r * math.sin(t), z)) for t in [6.2832 * i / N for i in range(N)]] for r, z in P_]
    for s, t in zip(G, G[1:]): [q.faces.new((s[i], s[(i + 1) % N], t[(i + 1) % N], t[i])) for i in range(N)]
    q.faces.new(G[0][::-1]); q.faces.new(G[-1]); _verse(bm, q, mi, puff, R, a)
def etoile(bm, c, r, axe, mi, h=None, cercle=False):
    """Étoile blanche à cinq branches posée en c, tournée vers axe ('x', '-x', '-y', 'z') ; h(u, v) décale la surface courbe."""
    F = {'x': (lambda u, v: Vector((0, u, v))), '-x': (lambda u, v: Vector((0, -u, v))), '-y': (lambda u, v: Vector((u, 0, v))), 'z': (lambda u, v: Vector((u, v, 0)))}[axe]; n = {'x': (1, 0, 0), '-x': (-1, 0, 0), '-y': (0, -1, 0), 'z': (0, 0, 1)}[axe]; c = Vector(c); S = [((r if i % 2 == 0 else r * .40) * math.sin(i * math.pi / 5), (r if i % 2 == 0 else r * .40) * math.cos(i * math.pi / 5)) for i in range(10)]
    T_ = BVHTree.FromBMesh(bm) if len(bm.faces) > 60 else None      # l'étoile épouse la surface
    def W(u, v): q = c + F(u, v); N_ = Vector(n); k = T_.ray_cast(q + N_ * 1.2, -N_)[0] if T_ else None; return bm.verts.new(k + N_ * .012 if k and abs((k - q).dot(N_)) < .55 else q + N_ * (h(u, v) if h else 0))
    o = W(0, 0); M_ = [W(u * .5, v * .5) for u, v in S]; E = [W(u, v) for u, v in S]
    for i in range(10): j = (i + 1) % 10; [setattr(f, 'material_index', mi) or setattr(f, 'smooth', True) for f in (bm.faces.new((o, M_[i], M_[j])), bm.faces.new((M_[i], E[i], E[j], M_[j])))]
    if cercle: A, B = [[W(k * r * math.sin(t), k * r * math.cos(t)) for t in [6.2832 * i / 40 for i in range(40)]] for k in (1.12, 1.24)]; [setattr(bm.faces.new((A[i], B[i], B[(i + 1) % 40], A[(i + 1) % 40])), 'material_index', mi) for i in range(40)]
def char(nom='SHERMAN', vrai=False):
    """Char Sherman, 5,8 m, avant vers -y, posé sur z=0. Gonflable (bombé, toile caoutchoutée) ou vrai (acier)."""
    bm = bmesh.new(); g = 0 if vrai else 1; pf = .085 * g; bv = .05 + .07 * g
    for s in (-1, 1):
        x0, x1 = sorted((s * .86, s * 1.30)); piece(bm, [(-2.35, .02), (1.95, .02), (2.62, .42), (2.72, .72), (2.45, .96), (-2.55, .96), (-2.86, .74), (-2.72, .38)], x0, x1, 1, pf * .7, bev=.10 if g else .06)      # chenille
        for i in range(6): y = -1.95 + i * .74; rond(bm, (s * 1.24, y, .33), (s * (1.345 + .04 * g), y, .33), .27, .25 - .03 * g, 0, 22, 1); rond(bm, (s * 1.30, y, .33), (s * (1.375 + .05 * g), y, .33), .09, .07, 1, 12, 1)
        for y, r in ((-2.48, .27), (2.38, .25)): rond(bm, (s * 1.24, y, .62), (s * (1.345 + .03 * g), y, .62), r, r * .9, 0, 20, 1)
        for i in range(3): piece(bm, [(-1.75 + i * 1.48, .42), (-1.40 + i * 1.48, .42), (-1.48 + i * 1.48, .74), (-1.67 + i * 1.48, .74)], *sorted((s * 1.28, s * (1.36 + .03 * g))), 0, 0, bev=.02, seg=2)
        if vrai: [piece(bm, [(-2.3 + i * .16, .97), (-2.21 + i * .16, .97), (-2.21 + i * .16, 1.0), (-2.3 + i * .16, 1.0)], x0, x1, 1, 0, bev=.006, seg=1) for i in range(29)]
    piece(bm, [(-2.45, .45), (2.45, .45), (2.60, .98), (-2.72, .98)], -.88, .88, 0, pf * .5, bev=bv)
    piece(bm, [(-2.80, .99), (-2.66, 1.22), (-1.72, 1.80), (1.60, 1.80), (2.62, 1.62), (2.72, 1.00)], -1.31, 1.31, 0, pf, bev=bv + .02)      # caisse
    rond(bm, (-.55, -2.05, 1.58), (-.55, -2.48, 1.50), .17, .15, 0, 16, 1); rond(bm, (-.55, -2.4, 1.50), (-.55, -2.78, 1.47), .035 + .02 * g, .03 + .02 * g, 1, 10, 2)
    N = 30; q = bmesh.new(); H = [(.02, 1.74), (.98, 1.74), (1.03 + .03 * g, 1.90), (1.02 + .04 * g, 2.10), (.95 + .02 * g, 2.34), (.80, 2.46 + .03 * g), (.45, 2.52 + .05 * g), (.02, 2.53 + .06 * g)]; G = [[q.verts.new((r * .93 * math.cos(t), .10 + r * 1.12 * math.sin(t) + (.16 * max(0, math.sin(t)) ** 2 * (r > .5)), z)) for t in [6.2832 * i / N for i in range(N)]] for r, z in H]
    for a, b in zip(G, G[1:]): [q.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i])) for i in range(N)]
    _verse(bm, q, 0)      # tourelle
    piece(bm, [(-1.28, 1.88), (-.85, 1.84), (-.85, 2.40), (-1.24, 2.34)], -.46, .46, 0, pf * .6, bev=bv); rond(bm, (0, -1.18, 2.10), (0, -3.35, 2.12), .115 + .035 * g, .085 + .035 * g, 0, 18, 12); rond(bm, (0, -3.25, 2.12), (0, -3.52, 2.12), .12 + .035 * g, .12 + .035 * g, 1 if vrai else 0, 18, 1)
    rond(bm, (.38, .25, 2.46), (.38, .25, 2.66), .31, .28, 0, 22, 1); rond(bm, (-.40, .05, 2.46), (-.40, .05, 2.60), .26, .24, 0, 22, 1); rond(bm, (-.40, .45, 2.58), (-.40, -.55, 2.82), .045 + .02 * g, .03 + .02 * g, 1, 10, 4); piece(bm, [(2.60, 1.05), (2.98, 1.05), (2.98, 1.52), (2.60, 1.52)], -.95, .95, 0, pf * .5, bev=bv * .8)      # mitrailleuse, coffre arrière
    tu = lambda s: (lambda u, v: .93 * 1.07 * math.sqrt(max(.05, 1 - ((u * s) / 1.20) ** 2)) - .93 * 1.07 - max(0, v) * .16)
    for s, ax in ((1, 'x'), (-1, '-x')): etoile(bm, (s * (1.325 + .09 * g), .2, 1.40), .27, ax, 2); etoile(bm, (s * (1.025 + .05 * g), .12, 2.12), .24, ax, 2, tu(s))
    etoile(bm, (.42, -2.335 - .09 * g, 1.50 + .05 * g), .25, '-y', 2, lambda u, v: -v * 1.55)
    o = maille(nom, bm, ((m_acier() if vrai else m_gomme()), m_noirg(), m_blanc())); return o
def canon(nom='CANONG'):
    """Canon de campagne gonflable, 6 m, tube vers -y."""
    bm = bmesh.new(); p = .05
    for s in (-1, 1): rond(bm, (s * .72, 0, .58), (s * 1.02, 0, .58), .58, .56, 1, 30, 1, .03); rond(bm, (s * 1.0, 0, .58), (s * 1.10, 0, .58), .30, .26, 0, 20, 1); piece(bm, [(.2, .42), (3.5, .05), (3.6, .30), (.3, .78)], *sorted((s * .18, s * .44)), 0, p, bev=.07, rot=Matrix.Rotation(s * -.16, 3, 'Z'))
    piece(bm, [(-.25, .5), (.5, .5), (.5, .95), (-.25, .95)], -.75, .75, 0, p, bev=.1); [piece(bm, [(-.42, .55), (-.30, .55), (-.16, 1.72), (-.28, 1.72)], *sorted((s * .17, s * .98)), 0, p * .6, bev=.05) for s in (-1, 1)]; rond(bm, (0, .9, 1.16), (0, -3.2, 1.72), .20, .13, 0, 20, 12); rond(bm, (0, -3.05, 1.70), (0, -3.5, 1.76), .18, .18, 0, 20, 1); rond(bm, (0, .6, 1.42), (0, -1.4, 1.68), .10, .10, 0, 14, 6); return maille(nom, bm, (m_gomme(), m_noirg(), m_blanc()))
def avion_g(nom='AVIONG'):
    """Petit avion de chasse gonflable, 8 m, nez vers -y."""
    bm = bmesh.new(); N = 24; q = bmesh.new(); H = [(-3.6, .10, 1.52), (-3.5, .44, 1.50), (-3.0, .60, 1.48), (-1.6, .68, 1.50), (-.2, .70, 1.56), (1.4, .54, 1.60), (3.0, .32, 1.64), (4.0, .16, 1.68), (4.15, .03, 1.7)]; G = [[q.verts.new((r * math.cos(t), y, z + r * 1.1 * math.sin(t))) for t in [6.2832 * i / N for i in range(N)]] for y, r, z in H]
    for a, b in zip(G, G[1:]): [q.faces.new((a[i], b[i], b[(i + 1) % N], a[(i + 1) % N])) for i in range(N)]
    q.faces.new(G[0]); q.faces.new(G[-1][::-1]); _verse(bm, q, 0); rond(bm, (0, -3.45, 1.52), (0, -4.0, 1.52), .20, .07, 1, 16, 2)
    def aile(x0, x1, y0, c0, c1, z, ep, dz=.0):
        for s in (-1, 1):
            q = bmesh.new(); S = []
            for i in range(11): t = i / 10; c = (c0 + (c1 - c0) * t) * (1 if t < .85 else math.sqrt(max(.05, 1 - ((t - .85) / .155) ** 2))); S.append([q.verts.new((s * (x0 + (x1 - x0) * t), y0 + c * .5 * math.cos(a), z + dz * t + ep * (1 - .4 * t) * math.sin(a))) for a in [6.2832 * k / 16 for k in range(16)]])
            for a, b in zip(S, S[1:]): [q.faces.new((a[k], a[(k + 1) % 16], b[(k + 1) % 16], b[k])) for k in range(16)]
            q.faces.new(S[-1]); bmesh.ops.recalc_face_normals(q, faces=q.faces); _verse(bm, q, 0)
    aile(.4, 4.7, -.9, 2.1, 1.2, 1.28, .17, .35); aile(.1, 1.7, 3.5, 1.1, .7, 1.72, .10); piece(bm, [(3.1, 1.75), (4.1, 1.75), (4.15, 2.95), (3.65, 2.95)], -.09, .09, 0, .03, bev=.07); q = bmesh.new(); bmesh.ops.create_uvsphere(q, u_segments=18, v_segments=10, radius=1, matrix=Matrix.Translation((0, -.5, 2.15)) @ Matrix.Diagonal((.42, 1.05, .46, 1))); _verse(bm, q, 1)
    for s in (-1, 1): rond(bm, (s * 1.35, -1.15, 1.2), (s * 1.35, -1.25, .35), .11, .09, 0, 12, 3); rond(bm, (s * 1.22, -1.25, .33), (s * 1.48, -1.25, .33), .33, .32, 1, 22, 1); etoile(bm, (s * 3.2, -.9, 1.70), .48, 'z', 2, lambda u, v, s=s: s * u * .08 + .02)
    etoile(bm, (.56, 1.5, 1.68), .34, 'x', 2); etoile(bm, (-.56, 1.5, 1.68), .34, '-x', 2); return maille(nom, bm, (m_gomme(), m_noirg(), m_blanc()))
class Gonfle:
    """Un leurre qui se gonfle : f(k) de 0 (toile à plat) à 1 (plein). Copie d'un modèle."""
    def __init__(s, modele, p=(0, 0, 0), rz=0, graine=1, parent=None):
        o = bpy.data.objects[modele]; s.o = o.copy(); s.o.data = o.data.copy(); bpy.context.scene.collection.objects.link(s.o); s.o.hide_render = False; s.o.parent = parent; s.place(p, rz); me = s.o.data; n = len(me.vertices); a = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', a); s.a = a.reshape(-1, 3); x, y, z = s.a.T; s.H = z.max(); g = graine * 1.7
        pl = np.sin(x * 5.1 + g + 1.3 * np.sin(y * 2.3)) * np.sin(y * 4.3 + 2 * g + np.sin(x * 3.7)); pf = np.sin(x * 11 + y * 7 + g) * np.sin(y * 13 - x * 5); s.pl = pl; s.pf = pf; r = 1.10 + .05 * np.sin(y * 2 + g); s.b = np.stack([x * r + .12 * pl, y * 1.03 + .10 * np.sin(x * 4 + g), .03 + .05 * (z / s.H) + .085 * (pl + 1) * (.35 + z / s.H) + .03 * (pf + 1)], 1); s.k = None
    def place(s, p, rz=0): s.o.location = p; s.o.rotation_euler = (0, 0, math.radians(rz))
    def f(s, k, t=0., mou=0., doigt=None):
        """mou : amplitude du tremblement (m) ; doigt = (point du modèle, profondeur, rayon) : creux sous une main."""
        if (k, mou and t, doigt and tuple(doigt[0]) + (doigt[1],)) == s.k: return
        s.k = (k, mou and t, doigt and tuple(doigt[0]) + (doigt[1],)); x, y, z = s.a.T; u = np.clip((k * 1.75 - .75 * (z / s.H)), 0, 1); u = u * u * (3 - 2 * u); w = u[:, None]; q = s.b * (1 - w) + s.a * w; pli = 4 * u * (1 - u)
        q[:, 2] += pli * (.10 * s.pl + .05 * s.pf) * (z > .05); q[:, 0] += pli * .07 * s.pf; av = np.clip((-y - 1.2) / 2.3, 0, 1) * (z > 1.55); q[:, 2] -= av ** 1.4 * 1.5 * np.clip(1 - k, 0, .5) * 2 * u      # le tube retombe
        if mou: q[:, 2] += mou * (z / s.H) * np.sin(t * 17 + y * 1.7); q[:, 0] += mou * (z / s.H) * np.sin(t * 13 + y * 1.1 + z)
        if doigt: c = np.array(doigt[0]); d = s.a - c; r = np.sqrt((d * d).sum(1)); h = np.exp(-(r / doigt[2]) ** 2)[:, None]; v = np.array(doigt[3]) if len(doigt) > 3 else np.array((0, 0, -1)); q += h * v * doigt[1]
        q[:, 2] = np.maximum(q[:, 2], .012); s.o.data.vertices.foreach_set('co', q.astype(np.float32).ravel()); s.o.data.update()
def modele(nom, p=(0, 0, 0), rz=0, s=1, parent=None): o = copie(nom, p, s, math.radians(rz), (0, 0), parent); o.hide_render = False; return o
# ---------------------------------------------------------------- half-track et haut-parleurs
def halftrack(nom='HALFTRACK'):
    """Half-track M3, 6 m, avant vers -y, plateau libre à z=1.15 (y .2 à 2.9). Un seul objet."""
    e = empty(nom); a = m_acier(); n_ = m_noirg(); bm = bmesh.new()
    piece(bm, [(-2.95, .85), (-1.35, .85), (-1.35, 1.72), (-2.85, 1.55)], -.62, .62, 0, 0, bev=.05); piece(bm, [(-1.35, .70), (.15, .70), (.15, 1.75), (-1.35, 1.75)], -1.0, 1.0, 0, 0, bev=.04); [piece(bm, [(-2.95, 1.0), (-1.5, .78), (-1.5, .84), (-2.85, 1.10)], *sorted((s * .62, s * 1.05)), 0, 0, bev=.02) for s in (-1, 1)]; piece(bm, [(-1.36, 1.75), (-1.28, 1.75), (-1.12, 2.25), (-1.20, 2.25)], -.95, .95, 0, 0, bev=.02); [piece(bm, [(-1.33, 1.84), (-1.27, 1.84), (-1.16, 2.16), (-1.22, 2.16)], *sorted((s * .08, s * .82)), 3, 0, bev=.01) for s in (-1, 1)]
    piece(bm, [(.15, 1.0), (3.0, 1.0), (3.0, 1.15), (.15, 1.15)], -1.05, 1.05, 0, 0, bev=.02); [piece(bm, [(.15, 1.1), (3.0, 1.1), (3.0, 1.62), (.15, 1.62)], *sorted((s * 1.02, s * 1.08)), 0, 0, bev=.015) for s in (-1, 1)]; piece(bm, [(2.95, 1.1), (3.02, 1.1), (3.02, 1.62), (2.95, 1.62)], -1.05, 1.05, 0, 0, bev=.015)
    for s in (-1, 1):
        rond(bm, (s * .72, -2.25, .46), (s * 1.02, -2.25, .46), .46, .45, 1, 30, 1); rond(bm, (s * 1.0, -2.25, .46), (s * 1.06, -2.25, .46), .24, .2, 0, 18, 1); piece(bm, [(.35, .05), (2.25, .05), (2.75, .45), (2.6, .75), (.15, .75), (-.1, .45)], *sorted((s * .68, s * 1.03)), 1, 0, bev=.08); [rond(bm, (s * 1.0, y, .28), (s * 1.07, y, .28), .19, .17, 0, 16, 1) for y in (.55, .98, 1.42, 1.86, 2.26)]; rond(bm, (s * .40, -2.93, 1.12), (s * .40, -3.05, 1.12), .11, .12, 0, 16, 1); rond(bm, (s * .40, -3.045, 1.12), (s * .40, -3.06, 1.12), .10, .10, 4, 16, 1); etoile(bm, (s * 1.095, 1.5, 1.36), .20, 'x' if s > 0 else '-x', 2)
    piece(bm, [(-3.15, .62), (-2.98, .62), (-2.98, .86), (-3.15, .86)], -.95, .95, 0, 0, bev=.03); etoile(bm, (0, -2.1, 1.70), .28, 'z', 2, lambda u, v: -.0 + v * .11); [piece(bm, [(-2.97, .92 + i * .09), (-2.93, .92 + i * .09), (-2.92, .97 + i * .09), (-2.96, .97 + i * .09)], -.45, .45, 1, 0, bev=.005, seg=1) for i in range(6)]
    o = maille(nom + '_M', bm, (a, n_, m_blanc(), P('vitre', (.01, .02, .03), (.03, .05, .06), 3, .12, .2, 0), lum('phare44', (1, .90, .68), 2))); o.parent = e; return bake(e)
def pavillon(nom='PAVILLON', R=.72, L=1.25):
    """Haut-parleur géant en forme de pavillon, ouverture vers -y, axe en z=0."""
    e = empty(nom); g = P('hautparl', (.10, .105, .075), (.20, .205, .15), 3, .5, .4, .1); n_ = P('fondhp', (.006, .006, .006), (.015, .015, .015), 5, .9, 0, 0); pr = [(.10, 0), (.12, .15), (.17, .40), (.27, .68), (.44, .95), (R * .92, L * .96), (R, L)]; tour('pav', pr, g, 48, e, .018).rotation_euler = (math.radians(90), 0, 0); tour('tronc', [(.001, -.42), (.20, -.42), (.24, -.36), (.24, -.05), (.12, .02)], n_, 32, e).rotation_euler = (math.radians(90), 0, 0); tore((0, -L, 0), R, .035, g, (math.pi / 2, 0, 0), e, 56); cyl((0, -.30, 0), (0, -.32, 0), .15, n_, 24, None, e); [cyl((-R * .98 * math.sin(a), -L * .97, -R * .98 * math.cos(a)), (R * .98 * math.sin(a), -L * .97, R * .98 * math.cos(a)), .012, g, 8, None, e) for a in (0, math.pi / 2)]; return bake(e)
# ---------------------------------------------------------------- vélo
class Velo:
    """Vélo de campagne, avant vers -y. f(d) : roues et pédales pour d mètres ; monte(a, d) pose un cycliste dessus."""
    def __init__(s, coul=(.03, .05, .035)):
        s.e = e = empty('VELO'); m = P('cadrevelo%d' % int(coul[0] * 999), coul, tuple(c * 1.8 for c in coul), 4, .35, .3, 0); st = P('chromevelo', (.35, .35, .36), (.6, .6, .6), 7, .25, .9, 0); n_ = P('pneuvelo', (.012, .012, .012), (.04, .04, .04), 20, .9, 0, 0); c = lambda a, b, r=.014, q=m: cyl(a, b, r, q, 10, None, e); BB, SE, TE = (0, .06, .29), (0, .24, .84), (0, -.36, .84); c(BB, SE); c(BB, (0, -.40, .70)); c((0, .22, .78), TE); c(TE, (0, -.41, .66), .018); [c((k * .05, .54, .34), (k * .012, .07, .29), .009) for k in (-1, 1)]; [c((k * .05, .54, .34), (k * .012, .23, .78), .008) for k in (-1, 1)]; [c((k * .05, -.56, .34), (k * .025, -.42, .66), .010) for k in (-1, 1)]; c(SE, (0, .26, .93), .011, st); box((0, .27, .95), (.15, .26, .05), M('leather'), bev=.022, parent=e); c(TE, (0, -.35, 1.00), .012, st); curve([(-.27, -.16, .99), (-.24, -.30, 1.03), (-.10, -.37, 1.01), (.10, -.37, 1.01), (.24, -.30, 1.03), (.27, -.16, .99)], .011, st, 'guidon', e); [c((k * .27, -.17, .99), (k * .285, -.05, .97), .016, n_) for k in (-1, 1)]; box((0, .56, .72), (.14, .36, .012), st, bev=.004, parent=e); [tore((0, y, .34), .375, .010, m, (0, math.pi / 2, 0), e, 40) for y in ()]; ball((0, -.45, .86), .05, st, e, 14); bake(e); s.r = []
        for y in (-.56, .54): h = empty('roue', (0, y, .34), e); tore((0, 0, 0), .325, .018, n_, (0, math.pi / 2, 0), h, 44); tore((0, 0, 0), .305, .009, st, (0, math.pi / 2, 0), h, 44); cyl((-.05, 0, 0), (.05, 0, 0), .018, st, 10, None, h); [cyl((0, 0, 0), (0, .30 * math.cos(a), .30 * math.sin(a)), .0022, st, 4, None, h) for a in [6.2832 * i / 18 for i in range(18)]]; s.r.append(bake(h))
        s.p = h = empty('pedalier', (0, .06, .29), e); tore((.03, 0, 0), .085, .006, st, (0, math.pi / 2, 0), h, 28); [cyl((k * .05, 0, 0), (k * .06, 0, -k * .17), .010, st, 8, None, h) for k in (-1, 1)]; s.p = bake(h); s.pd = [box((0, 0, 0), (.09, .08, .022), n_, bev=.004, parent=e) for _ in (0, 1)]
    def place(s, p, rz): s.e.location = p; s.e.rotation_euler = (0, 0, math.radians(rz))
    def f(s, d, a=None):
        [setattr(r.rotation_euler, 'x', d / .34) for r in s.r]; w = d / .34 / 2.4; s.p.rotation_euler.x = w; P_ = []
        for k, q in ((-1, s.pd[0]), (1, s.pd[1])): y, z = .17 * k * math.sin(w), -.17 * k * math.cos(w); q.location = (k * .11, .06 + y, .29 + z); P_.append(q.location.copy())
        return P_
    def monte(s, a, d, regard=0, dos=16):
        """Cycliste assis : bassin sur la selle, mains au guidon, pieds sur les pédales."""
        P_ = s.f(d); a.rig.parent = s.e; a.rig.location = (0, .30, 0); a.rig.rotation_euler = (0, 0, 0); a.root(.055); a.rot('spine_01', x=dos); a.rot('spine_02', x=dos * .4); a.rot('head', x=-dos * .8, y=regard)
        for sd, k, q in (('r', -1, P_[0]), ('l', 1, P_[1])): a.cible('MAIN_' + sd, (k * .285, -.42, 1.03)); a.cible('COUDE_' + sd, (k * .75, .1, .9)); a.doigts(sd, 1.3); a.cible('PIED_' + sd, (k * .11, q.y - .30 + .09, q.z + .115)); a.cible('GENOU_' + sd, (k * .14, -1.3, .9))
# ---------------------------------------------------------------- petit matériel
class Pompe:
    """Pompe à pied géante : f(u) enfonce la poignée (u 0 haut .. 1 bas) ; renvoie les deux prises de main (repère de la pompe)."""
    def __init__(s, p=(0, 0, 0), rz=0):
        s.e = e = empty('POMPE', p); e.rotation_euler.z = math.radians(rz); r = P('pomperouge', (.30, .025, .015), (.46, .05, .03), 5, .35, .2, .05); st = P('chromevelo', (.35, .35, .36), (.6, .6, .6), 7, .25, .9, 0); cyl((0, 0, .03), (0, 0, .62), .075, r, 28, None, e); box((0, 0, .02), (.42, .18, .035), m_noirg(), bev=.01, parent=e); cyl((0, 0, .60), (0, 0, .65), .085, st, 28, None, e); tore((0, 0, .08), .078, .008, st, parent=e); bake(e); s.h = h = empty('tige', (0, 0, 0), e); cyl((0, 0, .1), (0, 0, .62), .013, st, 10, None, h); cyl((-.20, 0, .63), (.20, 0, .63), .022, M('wood'), 14, None, h); bake(h)
    def f(s, u): s.h.location.z = .46 * (1 - u); return [Vector((k * .14, 0, .63 + .46 * (1 - u))) for k in (1, -1)]
def tuyau(pts, parent=None): return curve(pts, .022, m_noirg(), 'TUYAU', parent)
def tente(p, rz=0, nom='TENTE'):
    """Tente pyramide de l'armée, 4,8 m de côté."""
    e = empty(nom, p); e.rotation_euler.z = math.radians(rz); t = P('toiletente', (.085, .090, .045), (.175, .175, .095), 2.5, .95, 0, .5); bm = bmesh.new(); R = [[bm.verts.new((x * a, y * a, z)) for x, y in ((-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0))] for a, z in ((2.45, 0), (2.4, 1.5), (1.35, 2.25), (.25, 3.3), (.02, 3.42))]
    for a, b in zip(R, R[1:]): [bm.faces.new((a[i], a[(i + 1) % 8], b[(i + 1) % 8], b[i])) for i in range(8)]
    o = maille('tente', bm, (t,)); o.parent = e; disp(o, .10, .8, 3); box((0, -2.42, .8), (.9, .05, 1.6), P('noirtente', (.01, .01, .008), (.03, .03, .02), 5, 1, 0, 0), bev=0, parent=e); [cyl((x, y, 1.5), (x * 1.5, y * 1.5, 0), .012, M('rope'), 6, None, e) for x in (-2.4, 2.4) for y in (-2.4, 2.4)]; return bake(e)
def canot(nom='CANOT'):
    """Canot d'assaut à fond plat, 5 m, avant vers -y, flottaison z=0."""
    bm = bmesh.new(); m = P('canotm', (.075, .080, .045), (.16, .165, .095), 3, .7, 0, .3); q = bmesh.new(); R = []
    for i in range(15): t = i / 14; y = -2.5 + 5 * t; w = .82 * min(1, .55 + 1.6 * t); z = -.18 + .42 * max(0, .28 - t) ** 1.3 * 3; R.append([q.verts.new(v) for v in ((-w, y, .48), (-w * .92, y, z), (w * .92, y, z), (w, y, .48))])
    for a, b in zip(R, R[1:]): [q.faces.new((a[j], a[j + 1], b[j + 1], b[j])) for j in range(3)]
    q.faces.new(R[0][::-1]); q.faces.new(R[-1]); bmesh.ops.solidify(q, geom=q.faces, thickness=.05); _verse(bm, q, 0); [piece(bm, [(y, .18), (y + .22, .18), (y + .22, .23), (y, .23)], -.78, .78, 0, 0, bev=.01, seg=1) for y in (-1.3, 0, 1.3)]; return maille(nom, bm, (m,))
def ondes(p, axe=(0, -1, 0), n=4, coul=(.45, 1, .08), r=.016, rmax=7., vit=5.):
    """Anneaux de bruit qui sortent d'un haut-parleur. Renvoie f(t, on)."""
    m = lum('ondefant', coul, 2.0); ax = Vector(axe).normalized(); q = ax.to_track_quat('Z', 'Y').to_euler(); R = [tore(p, 1, r, m, q, None, 56) for _ in range(n)]; [setattr(o, 'visible_shadow', False) for o in R]; p = Vector(p)
    def f(t, on=True):
        for i, o in enumerate(R): d = (t * vit + i * rmax / n) % rmax; o.hide_render = not on or d < .25; k = .45 + .34 * d; o.scale = (k, k, 1.0); o.location = p + ax * d
    return f
def tient_bord(a, G, D, doigt=1.3, coude=.5):
    """Mains sur deux points du monde (gauche, droite)."""
    I = (Matrix.Translation(a.rig.location) @ Matrix.Rotation(a.rig.rotation_euler.z, 4, 'Z')).inverted()
    for sd, k, p in (('l', 1, G), ('r', -1, D)):
        if p is not None: a.cible('MAIN_' + sd, I @ Vector(p)); a.cible('COUDE_' + sd, (k * .75, coude, .75)); a.doigts(sd, doigt)
def chut(a, k=1., sd='r'):
    """Index devant la bouche."""
    s = -1 if sd == 'r' else 1; h = a.pb['head']; b = h.bone.matrix_local; bpy.context.view_layer.update(); q = h.matrix @ b.inverted(); z = b.translation.z; p = q @ Vector((s * .050, -.165, z - .205)); r = a.n['MAIN_' + sd].location.copy(); a.cible('MAIN_' + sd, r.lerp(p, e_(k))); a.cible('COUDE_' + sd, (s * .30, -.40, .20)); a.doigts(sd, 1.6 * k); a.rot('hand_' + sd, x=-25 * k, y=45 * s * k); [a.rot(f'index_0{i}_{sd}', x=-4) for i in (1, 2, 3)]
def jumelles(a):
    """Jumelles tenues devant les yeux. f(k) : 0 baissées sur la poitrine .. 1 aux yeux."""
    e = empty('JUMELLES', parent=a.rig); n_ = P('pneuvelo', (.012, .012, .012), (.04, .04, .04), 20, .9, 0, 0); [cyl((s * .034, .03, 0), (s * .038, -.10, 0), .020, n_, 18, .027, e) for s in (-1, 1)]; box((0, -.02, 0), (.05, .05, .018), n_, bev=.004, parent=e); e = bake(e); e.parent = a.rig; b = a.pb['head'].bone.matrix_local
    def f(k=1.):
        bpy.context.view_layer.update(); q = a.pb['head'].matrix @ b.inverted(); R = q.to_3x3(); p = Vector((0, -.40, 1.28)).lerp(q @ Vector((0, -.165, 1.700)), e_(k)); e.location = p; e.rotation_euler = R.to_euler()
        for sd, s in (('l', 1), ('r', -1)): a.cible('MAIN_' + sd, p + R @ Vector((s * .085, .03, -.045))); a.cible('COUDE_' + sd, (s * .62, -.30, .95)); a.doigts(sd, 1.1)
    return f
def storch(nom='STORCH'):
    """Petit avion d'observation allemand à aile haute, 10 m, nez vers -y. Renvoie (e, f) ; f(t) tourne l'hélice."""
    e = empty(nom); g = P('grisstorch', (.20, .23, .17), (.33, .36, .27), 1.2, .55, .05, .05); n_ = m_noirg(); bl = m_blanc(); vi = P('verriere', (.02, .04, .05), (.05, .08, .09), 3, .08, .3, 0); tour('fus', [(.05, 5.6), (.20, 4.4), (.42, 2.0), (.55, .4), (.56, -1.2), (.46, -2.3), (.20, -2.7)], g, 22, e).rotation_euler = (math.radians(-90), 0, 0); box((0, -.55, 1.02), (12.5, 1.9, .16), g, bev=.06, parent=e); box((0, -.5, .62), (.95, 1.9, .75), vi, bev=.1, parent=e); box((0, 5.0, .25), (3.6, 1.0, .08), g, bev=.03, parent=e); box((0, 5.1, .95), (.08, 1.1, 1.5), g, bev=.03, parent=e)
    for s in (-1, 1):
        cyl((s * .5, -.6, -.3), (s * 3.2, -.6, .96), .05, g, 8, None, e); cyl((s * .4, -.8, -.3), (s * 1.3, -1.0, -1.6), .05, g, 8, None, e); cyl((s * 1.22, -1.0, -1.7), (s * 1.40, -1.0, -1.7), .30, n_, 20, None, e)
        for z, d in ((1.108, 0), (.932, 0)): box((s * 4.4, -.55, z), (1.3, .44, .012), bl, bev=0, parent=e); box((s * 4.4, -.55, z), (.44, 1.3, .012), bl, bev=0, parent=e); box((s * 4.4, -.55, z + (.008 if z > 1 else -.008)), (1.3, .24, .012), n_, bev=0, parent=e); box((s * 4.4, -.55, z + (.008 if z > 1 else -.008)), (.24, 1.3, .012), n_, bev=0, parent=e)
    bake(e); h = empty('HELICEST', (0, -2.85, 0), e); cyl((0, -.01, 0), (0, .01, 0), 1.25, voile('disquehelice', (.25, .27, .28), .22, .1, .3), 36, None, h); box((0, 0, 0), (2.4, .03, .14), n_, bev=.01, parent=h)
    def f(t): h.rotation_euler = (0, t * 43, 0)
    return e, f
class Filet:
    """Filet de camouflage lancé sur un leurre. f(k) : 0 en l'air .. 1 posé. Le filet se pose sur la forme de l'objet o (à l'arrêt)."""
    def __init__(s, o, x0, x1, y0, y1, sol=0., pas=.17, seed=3):
        bpy.context.view_layer.update(); r = random.Random(seed); I = o.matrix_world.inverted(); nx, ny = int((x1 - x0) / pas), int((y1 - y0) / pas); Z = {}
        for i in range(nx + 1):
            for j in range(ny + 1): x, y = x0 + i * pas + r.uniform(-.03, .03), y0 + j * pas + r.uniform(-.03, .03); a, d = I @ Vector((x, y, 9)), I.to_3x3() @ Vector((0, 0, -1)); ok, h, *_ = o.ray_cast(a, d); Z[i, j] = (x, y, ((o.matrix_world @ h).z if ok else sol) + .05)
        H = {k: max([v[2]] + [Z[q][2] - .30 * math.hypot(q[0] - k[0], q[1] - k[1]) for q in ((k[0] + a, k[1] + b) for a in range(-3, 4) for b in range(-3, 4)) if q in Z]) for k, v in Z.items()}; bm = bmesh.new(); V = {k: bm.verts.new((v[0], v[1], H[k])) for k, v in Z.items()}; [bm.faces.new((V[i, j], V[i + 1, j], V[i + 1, j + 1], V[i, j + 1])) for i in range(nx) for j in range(ny)]; m = P('filetcam', (.10, .085, .035), (.25, .21, .10), 20, .95, 0, 0); s.o = maille('FILET', bm, (m,)); q = s.o.modifiers.new('w', 'WIREFRAME'); q.thickness = .018; q.use_even_offset = False
        bm = bmesh.new(); s.K = []
        for i in range(nx):
            for j in range(ny):
                if r.random() < .5: a = r.uniform(0, 6.28); c = Vector(V_ := (Z[i, j][0], Z[i, j][1], H[i, j])); u = Vector((math.cos(a), math.sin(a), 0)) * r.uniform(.10, .2); w = Vector((-u.y, u.x, 0)) * .45; f = bm.faces.new([bm.verts.new(c + d + Vector((0, 0, r.uniform(-.03, .05)))) for d in (-u - w, u - w, u + w, -u + w)]); f.material_index = r.randrange(3)
        s.c = maille('CHIFFONS', bm, (P('chiff1', (.10, .15, .04), (.20, .26, .08), 9, .95, 0, 0), P('chiff2', (.20, .15, .06), (.34, .26, .12), 9, .95, 0, 0), P('chiff3', (.06, .09, .03), (.12, .17, .06), 9, .95, 0, 0))); s.B = []
        for o_ in (s.o, s.c): a = np.empty(len(o_.data.vertices) * 3, np.float32); o_.data.vertices.foreach_get('co', a); s.B.append(a.reshape(-1, 3))
        s.x0, s.x1 = x0, x1
    def f(s, k, t=0.):
        k = e_(k)
        for o_, a in zip((s.o, s.c), s.B): u = (a[:, 0] - s.x0) / (s.x1 - s.x0); q = a.copy(); w = np.clip(k * 1.6 - .6 * u, 0, 1); q[:, 2] = a[:, 2] * w + (1 - w) * (1.3 + 2.3 * np.sin(np.pi * np.clip(k * 1.1, 0, 1)) * (1 - .5 * u) + .18 * np.sin(u * 9 - t * 9)); q[:, 0] = s.x0 + (q[:, 0] - s.x0) * (.25 + .75 * min(1, k * 1.5)); o_.data.vertices.foreach_set('co', q.astype(np.float32).ravel()); o_.data.update()
def rang(C, qui, pts, dec=.25, t=.9, arme=False, pose=None):
    """Beaucoup de soldats immobiles, allégés. qui : noms ; pts : (x, y, z, rz). Renvoie les objets."""
    M_ = []
    for k, w in enumerate(qui):
        a = Acteur_(C, w); [[setattr(q, 'levels', 0), setattr(q, 'render_levels', 0)] for o in a.o for q in o.modifiers if q.type == 'SUBSURF']; a.bras_bas(); a.vit(t, 2, k * .2)
        if pose: pose(a, k)
        me = a.fige(w + 'R'); [bpy.data.objects.remove(o) for o in a.o]; o = bpy.data.objects.new('r', me); bpy.context.scene.collection.objects.link(o)
        if dec < 1: q = o.modifiers.new('d', 'DECIMATE'); q.ratio = dec; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(o); M_.append(me)
    R = []
    for i, (x, y, z, rz) in enumerate(pts): o = bpy.data.objects.new('R', M_[(i * 7 + i // 5) % len(M_)]); bpy.context.scene.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler.z = math.radians(rz); R.append(o)
    return R
def Acteur_(*a): import acteur; return acteur.Acteur(*a)
def ens(nom, p=(0, 0, 0), rz=0, s=1, parent=None):
    """Copie d'un objet et de ses enfants (half-track, pavillon...)."""
    def c(o, par): q = o.copy(); bpy.context.scene.collection.objects.link(q); q.hide_render = False; q.parent = par; [c(x, q) for x in o.children]; return q
    e = c(bpy.data.objects[nom], parent); e.location = p; e.rotation_euler = (0, 0, math.radians(rz)); e.scale = (s,) * 3; return e
def camion(p, rz=0):
    """Half-track avec quatre haut-parleurs géants tournés vers l'avant. Renvoie (e, h) ; h(k) lève les haut-parleurs."""
    e = ens('HALFTRACK', p, rz); g = empty('MAT', (0, 1.55, 0), e); st = m_acier(); box((0, .1, 0), (1.9, .10, .10), st, bev=.01, parent=g); [box((s * .1, .1, -.35), (.09, .09, 2.3), st, bev=.01, parent=g) for s in (-1, 1)]; [ens('PAVILLON', (sx * .76, .1, sz * .76), 0, .98, g) for sx in (-1, 1) for sz in (-1, 1)]
    def h(k): g.location.z = 2.05 + 1.55 * e_(k)
    h(1); return e, h
class Equipe:
    """Quatre soldats qui portent un char gonflable, un à chaque coin. o : Gonfle."""
    COINS = ((-1, -1.75), (1, -1.75), (-1, 1.9), (1, 1.9))
    def __init__(s, C, qui, o): s.A = [Acteur_(C, w) for w in qui]; s.g = o; s.b = [(a, a.n['CORPS']) for a in s.A]
    def etat(s, t, p, rz, leve, pas=None, k=1., genre='posee', tourne=(0, 0, 0, 0)):
        """pas=None : sur place, face au char, deux mains ; sinon pas = temps de marche, en avançant, une main. k : mains posées (0 bras baissés)."""
        M_ = Matrix.Translation(p) @ Matrix.Rotation(math.radians(rz), 4, 'Z'); s.g.place((p[0], p[1], p[2] + leve), rz)
        for i, (a, (x, y)) in enumerate(zip(s.A, s.COINS)):
            q = M_ @ Vector((x * (1.86 if pas is None else 1.76), y, 0)); a.root(0); [a.rot(b) for b in ('spine_01', 'spine_02', 'spine_03', 'neck_01', 'head', 'pelvis')]; h = 1.04 + leve
            if pas is None:
                for sd in 'lr': [a.cible(n + '_' + sd, a.rest[n + '_' + sd]) for n in ('PIED', 'GENOU')]; a.n['PIED_' + sd].rotation_euler = (0, 0, 0)
                a.place(q, rz + (-90 if x > 0 else 90) + tourne[i]); a.bras_bas(); r = {d: a.n['MAIN_' + d].location.copy() for d in 'lr'}; a.vit(t, 1, i * .3); kk = e_(k)
                if kk > 0: [a.cible('MAIN_' + d, r[d].lerp(Vector((m * .20, -.43, h)), kk)) or a.cible('COUDE_' + d, (m * .60, .3, .85)) or a.doigts(d, .5) for d, m in (('l', 1), ('r', -1))]; a.rot('spine_01', x=6 * kk * (1 - leve)); a.rot('head', x=-8 * leve)
            else: a.place(q, rz); a.va(pas, genre, 1., .27 * i % 1); d, m = ('r', -1) if x > 0 else ('l', 1); a.cible('MAIN_' + d, (m * .33, -.02, h)); a.cible('COUDE_' + d, (m * .5, .8, .95)); a.doigts(d, .5)
            a.cligne(t, (.5 + .37 * i, 1.9 + .2 * i))
def au_fauteuil(a, p, t, dos=-7, mains=True, rz=0):
    """Assis dans le fauteuil posé en p."""
    a.place(p, rz); a.root(-.40); a.rot('spine_01', x=dos); a.rot('spine_02', x=.8 * math.sin(t * 1.7)); a.rot('head', x=-dos * .6)
    for sd, k in (('l', 1), ('r', -1)):
        a.cible('PIED_' + sd, (k * .15, -.56 - .05 * k, .09)); a.cible('GENOU_' + sd, (k * .20, -1.8, .95))
        if mains: a.cible('MAIN_' + sd, (k * .40, -.30, .74)); a.cible('COUDE_' + sd, (k * .75, .35, .7)); a.doigts(sd, .55)
def enfant(a, t, k=1.0, ph=0.):
    """Enfant debout, bras le long du corps."""
    z = a.pb['upperarm_l'].bone.head_local.z / 1.47
    for sd, s in (('l', 1), ('r', -1)): a.cible('MAIN_' + sd, (s * .25 * z, -.06 * z, .86 * z)); a.cible('COUDE_' + sd, (s * .5 * z, .6 * z, 1.0 * z)); a.main_repos(sd)
    a.vit(t, 1.2, ph); return z
def casque_radio(a):
    """Casque d'écoute, suit la tête."""
    b = a.pb['head'].bone.matrix_local; e = empty('ECOUTE', parent=a.rig); n_ = P('pneuvelo', (.012, .012, .012), (.04, .04, .04), 20, .9, 0, 0); curve([(.138 * math.cos(u), .0, 1.715 + .190 * math.sin(u)) for u in [math.pi * i / 10 for i in range(11)]], .009, n_, 'arc', e); [cyl((s * .100, -.0, 1.695), (s * .142, 0, 1.695), .045, n_, 20, None, e) for s in (-1, 1)]; e = bake(e); e.parent = a.rig
    def f(): bpy.context.view_layer.update(); q = a.pb['head'].matrix @ b.inverted(); e.location = q.translation; e.rotation_euler = q.to_euler()
    return f
def magneto(p):
    """Gros enregistreur de 1944 à deux bobines. Renvoie f(t)."""
    e = empty('MAGNETO', p); g = P('hautparl', (.10, .105, .075), (.20, .205, .15), 3, .5, .4, .1); st = P('chromevelo', (.35, .35, .36), (.6, .6, .6), 7, .25, .9, 0); box((0, 0, .17), (.74, .34, .34), g, bev=.02, parent=e); cyl((0, -.172, .09), (0, -.180, .09), .055, lum('cadran44', (1, .80, .40), 1.8), 24, None, e); [cyl((x, -.17, .08), (x, -.20, .08), .022, m_noirg(), 16, None, e) for x in (-.26, -.16, .16, .26)]; bake(e); R = []
    for x in (-.18, .18): h = empty('BOBINE', (x, -.19, .245), e); cyl((0, 0, 0), (0, .012, 0), .105, st, 36, None, h); cyl((0, -.006, 0), (0, .0, 0), .075, P('fil44', (.18, .09, .03), (.30, .16, .06), 30, .4, .5, 0), 30, None, h); [cyl((.052 * math.cos(u), -.009, .052 * math.sin(u)), (.052 * math.cos(u), 0, .052 * math.sin(u)), .017, m_noirg(), 12, None, h) for u in (0, 2.09, 4.19)]; R.append(bake(h))
    def f(t): [setattr(h.rotation_euler, 'y', -t * 5) for h in R]
    return f
