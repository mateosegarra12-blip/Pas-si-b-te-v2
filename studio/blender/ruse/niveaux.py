"""Niveaux de détail, comme dans un jeu : ce qui est petit à l'écran pendant tout le plan est simplifié avant le calcul (moteur rapide seulement)."""
import bpy, bmesh, math
import numpy as np
from mathutils import Vector
def _lis(me):
    """Sommets, sommet de chaque coin, premier coin et nombre de coins de chaque face."""
    V = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', V); L = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', L); a, n = (np.empty(len(me.polygons), np.int32) for _ in 'ab'); me.polygons.foreach_get('loop_start', a); me.polygons.foreach_get('loop_total', n); return V.reshape(-1, 3), L, a, n
def _ilots(nv, L, a, n):
    """Numéro du morceau de chaque sommet."""
    s = np.repeat(L[a], n); c = np.arange(nv)
    while True:      # le plus petit numéro se propage le long des faces
        d = c.copy(); m = np.minimum(d[L], d[s]); np.minimum.at(d, L, m); np.minimum.at(d, s, m); d = d[d]
        if (d == c).all(): return c
        c = d
def feuillage(me, garde, nom):
    """Chaque feuille (petit morceau isolé) devient une seule facette ; on en garde une part, agrandie d'autant. None si ce n'est pas un feuillage."""
    V, L, a, n = _lis(me); I = _ilots(len(V), L, a, n); F = I[L[a]]; u, inv, k = np.unique(F, return_inverse=True, return_counts=True); mat = np.zeros(len(a), np.int32); me.polygons.foreach_get('material_index', mat)
    f = k == 4
    if f.sum() < 150 or k[f].sum() < .6 * len(a): return None
    R = np.random.default_rng(5); sv = {}; ordre = np.argsort(I, kind='stable'); bornes = np.searchsorted(I[ordre], u); fin = np.searchsorted(I[ordre], u, 'right'); P, Q, M = [], [], []; nv = 0; z = garde ** -.5 * 1.06; premier = {x: i for i, x in reversed(list(enumerate(F)))}
    for j, x in enumerate(u):
        v = V[ordre[bornes[j]:fin[j]]]
        if f[j]:
            if R.random() > garde: continue
            c = v.mean(0); w = v - c; d = ((w[:, None] - w[None]) ** 2).sum(2); p, q = np.unravel_index(d.argmax(), d.shape); e = w[q] - w[p]; e = e / (np.linalg.norm(e) + 1e-9); t = w - w[p] - ((w - w[p]) @ e)[:, None] * e; g = np.linalg.norm(t, axis=1).argmax(); h = (t @ t[g]).argmin()
            P.append(c + w[[p, g, q, h]] * z); Q.append([nv, nv + 1, nv + 2, nv + 3]); M.append(mat[premier[x]]); nv += 4
    garder = np.flatnonzero(~f[inv]); reste = {}      # troncs et branches : inchangés
    for i in garder:
        q = []
        for s in L[a[i]:a[i] + n[i]]:
            if s not in reste: reste[s] = nv; P.append(V[s][None]); nv += 1
            q.append(reste[s])
        Q.append(q); M.append(mat[i])
    r = bpy.data.meshes.new(nom); r.from_pydata(np.concatenate(P).tolist(), [], Q); [r.materials.append(m) for m in me.materials]; r.polygons.foreach_set('material_index', np.array(M, np.int32)); r.update(); return r
def reduit(o, garde, nom):
    """Même forme avec moins de facettes."""
    q = bpy.data.objects.new('reduit', o.data); bpy.context.scene.collection.objects.link(q); m = q.modifiers.new('d', 'DECIMATE'); m.ratio = garde; bpy.context.view_layer.update(); r = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); r.name = nom; bpy.data.objects.remove(q); return r
def _forme(me): V = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', V); return hash(V.tobytes())
def simplifie(poses, W, H):
    """poses : fonctions qui placent la scène à plusieurs instants du plan."""
    sc = bpy.context.scene; O = [o for o in bpy.data.objects if o.type == 'MESH' and o.users_scene]; G = {}
    for o in O:
        if not o.modifiers and not o.data.shape_keys: G.setdefault(o.data, []).append(o)
    G = {m: L for m, L in G.items() if len(m.polygons) > 250 and len(m.polygons) * len(L) > 8000 and max(L[0].dimensions) < 20}; forme = {m: _forme(m) for m in G}
    corps = [(o, next(q.object for q in o.modifiers if q.type == 'ARMATURE')) for o in O if any(q.type == 'SUBSURF' and q.render_levels for q in o.modifiers) and any(q.type == 'ARMATURE' and q.object for q in o.modifiers)]; taille = {}; rigs = {}; bouge = set()
    for p in poses:
        p(); cam = sc.camera; M = cam.matrix_world.inverted(); K = max(W, H) / 2 / math.tan(cam.data.angle / 2)      # pixels pour 1 m à 1 m
        def px(c, r): c = M @ c; z = -c.z; d = max(.3, z - r); vu = z > -r and abs(c.x) < (z + r) * W / 2 / K * 1.25 + r and abs(c.y) < (z + r) * H / 2 / K * 1.25 + r; return 2 * r * K / d if vu else min(120, .4 * 2 * r * K / d)      # hors de l'image : seule son ombre compte
        for m, L in G.items():
            if _forme(m) != forme[m]: bouge.add(m)
            b = [Vector(x) for x in L[0].bound_box]; c = sum(b, Vector()) / 8; r = max((x - c).length for x in b) * .8
            for o in L: taille[o] = max(taille.get(o, 0), px(o.matrix_world @ c, r * max(map(abs, o.matrix_world.to_scale()))))
        for g in {g for _, g in corps}: q = g.pose.bones.get('pelvis') or g.pose.bones[0]; rigs[g] = max(rigs.get(g, 0), px(g.matrix_world @ q.head, .9 * max(g.matrix_world.to_scale())))
    avant = apres = 0; C = {}
    for m, L in G.items():
        n = len(m.polygons)
        for o in L:
            avant += n; t = taille[o]; apres += n
            if m in bouge or o.data != m: continue
            pal = 3 if t < 60 else 2 if t < 130 else 1 if t < 260 else 0
            if not pal: continue
            if (m, 0) not in C: C[m, 0] = feuillage(m, 1, m.name + '_f1') or 0
            if (m, pal) not in C: C[m, pal] = (C[m, 0] if pal == 1 else feuillage(m, {2: .7, 3: .4}[pal], f'{m.name}_f{pal}')) if C[m, 0] else reduit(o, {1: .5, 2: .25, 3: .10}[pal], f'{m.name}_r{pal}')
            o.data = C[m, pal]; apres += len(o.data.polygons) - n
    loin = 0
    for o, g in corps:
        if rigs[g] < 330:
            for q in o.modifiers:
                if q.type == 'SUBSURF': q.levels = q.render_levels = 0
            loin += 1
    print(f'DETAIL {avant} -> {apres} facettes, {loin} habits de loin', flush=True)
