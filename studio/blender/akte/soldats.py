"""Soldats de 1915 et peintre camoufleur, faits à partir des personnages existants : python soldats.py <cache> poilu|poilu2|allemand|peintre"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from objets import *
DERIVE = {'poilu': 'pote', 'poilu2': 'aus', 'allemand': 'turc', 'peintre': 'clarke'}      # nouveau personnage : personnage de base
if __name__ == '__main__':
    cache, who = sys.argv[1], sys.argv[2]; bpy.ops.wm.open_mainfile(filepath=f'{cache}/{DERIVE[who]}.blend'); O = bpy.data.objects; rig = O['RIG']; corps = O['CORPS']; fr = who != 'allemand'; BLEU = (.115, .165, .235); GRIS = (.120, .132, .098); T = (.40, .34, .24) if who == 'peintre' else BLEU if fr else GRIS
    dg = bpy.context.evaluated_depsgraph_get(); ev = corps.evaluated_get(dg); L = [ev.matrix_world @ v.co for v in ev.to_mesh().vertices]; top = max(p.z for p in L); Q = [p for p in L if p.z > top - .13]; cx = sum(p.x for p in Q) / len(Q); y0, y1 = min(p.y for p in Q), max(p.y for p in Q); cy = (y0 + y1) / 2; rx, ry = max(abs(p.x - cx) for p in Q), (y1 - y0) / 2
    for o in list(O):
        if o.name.split('.')[0] in ('bord', 'ruban', 'kabalak') or 'fedora' in o.name.lower() or (who == 'allemand' and o.type in ('MESH', 'CURVE') and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('kaba')): O.remove(o)
    def ramp(m, a, b):
        for n in m.node_tree.nodes:
            if n.type == 'VALTORGB': e = n.color_ramp.elements; e[0].color = (*a, 1); e[1].color = (*b, 1); return
    suit = next(o for o in O if 'suit' in o.name.lower() and o.type == 'MESH')
    for m in suit.data.materials:      # drap de laine teint
        if m.name.startswith('molletiere'): ramp(m, tuple(x * .55 for x in T), tuple(x * 1.05 for x in T)); continue
        n = m.node_tree.nodes; s = bsdf(m).inputs['Base Color'].links[0].from_node
        while s.type == 'MIX_RGB': s.inputs[2].default_value = (.20, .15, .10, 1); s = s.inputs[1].links[0].from_node
        e = s.color_ramp.elements; e[0].color = (*(x * .20 for x in T), 1); e[1].color = (*T, 1)
    for nom, a, b in (('web', (.05, .028, .014), (.17, .095, .045)), ('blanket', tuple(x * .45 for x in T), tuple(x * .85 for x in T))):
        if nom in bpy.data.materials: ramp(bpy.data.materials[nom], a, b)
    def capote(bas, evase):
        """Pans de la capote, de la ceinture vers le genou, attachés au bassin et aux cuisses."""
        J = lambda b: rig.matrix_world @ rig.data.bones[b].head_local; es = suit.evaluated_get(dg); PV = [es.matrix_world @ v.co for v in es.to_mesh().vertices]; z0 = J('pelvis').z + .075; z1 = J('calf_l').z + bas; W = [p for p in PV if abs(p.z - z0) < .03 and abs(p.x) < .24]; x0 = sum(p.x for p in W) / len(W); y0_ = (min(p.y for p in W) + max(p.y for p in W)) / 2; N = 72; R = []; bm = bmesh.new(); ho = [p for p in PV if J('thigh_l').z - .12 < p.z < z0 and abs(p.x) < .24]
        ax, ay = max(abs(p.x - x0) for p in ho) + .016, max(abs(p.y - y0_) for p in ho) + .016; wx, wy = max(abs(p.x - x0) for p in W) + .010, max(abs(p.y - y0_) for p in W) + .010
        for k in range(17):
            u = k / 16; q = min(1, u / .22); q = q * q * (3 - 2 * q); row = []
            for i in range(N + 1): a = -math.pi / 2 + .015 + (2 * math.pi - .03) * i / N + (.05 * u if i == 0 else -.05 * u if i == N else 0); f = 1 + evase * u + .035 * u * math.sin(a * 9 + 1) + .02 * u * math.sin(a * 17); row.append(bm.verts.new((x0 + (wx + (ax - wx) * q) * f * math.cos(a), y0_ + (wy + (ay - wy) * q) * f * math.sin(a), z0 + (z1 - z0) * u)))
            R.append(row)
        for a, b in zip(R, R[1:]):
            for i in range(N): bm.faces.new((a[i], b[i], b[i + 1], a[i + 1]))
        me = bpy.data.meshes.new('capote'); bm.to_mesh(me); bm.free(); o = O.new('capote', me); bpy.context.scene.collection.objects.link(o); add(o, P('drap' + who, tuple(x * .55 for x in T), tuple(x * 1.0 for x in T), 26, .97, 0, .5)); G = {k: o.vertex_groups.new(name=k) for k in ('pelvis', 'thigh_l', 'thigh_r')}
        for v in o.data.vertices: u = max(0, min(1, (z0 - .07 - v.co.z) / (z0 - z1 - .07))) ** .8 * .92; s = max(0, min(1, .5 + (v.co.x - x0) / .22)); G['pelvis'].add([v.index], 1 - u, 'REPLACE'); G['thigh_l'].add([v.index], u * s, 'REPLACE'); G['thigh_r'].add([v.index], u * (1 - s), 'REPLACE')
        q = o.modifiers.new('a', 'ARMATURE'); q.object = rig; o.parent = rig; q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .007
        from mathutils.bvhtree import BVHTree; bv = BVHTree.FromObject(suit, dg); iv = suit.matrix_world.inverted(); C_ = J('spine_03').z      # boutons et col
        for i in range(5):
            for sx in ((-.052, .052) if fr else (0,)):
                p = bv.ray_cast(iv @ Vector((x0 + sx, -1, z0 + .07 + i * (C_ + .02 - z0 - .07) / 4)), (iv.to_3x3() @ Vector((0, 1, 0))).normalized())[0]
                if p: b = ball(suit.matrix_world @ p, .0085, M('brass'), None, 12, (1, .5, 1)); g = b.vertex_groups.new(name='spine_01' if i < 2 else 'spine_02' if i < 4 else 'spine_03'); g.add(range(len(b.data.vertices)), 1, 'REPLACE'); q = b.modifiers.new('a', 'ARMATURE'); q.object = rig; b.parent = rig
    def echarpe():      # cache-nez roulé autour du cou
        k = rig.matrix_world @ rig.data.bones['neck_01'].head_local; PC = [p for p in L if abs(p.z - k.z - .045) < .02 and abs(p.x) < .10]; a, b = max(abs(p.x - cx) for p in PC), (max(p.y for p in PC) - min(p.y for p in PC)) / 2; y = (max(p.y for p in PC) + min(p.y for p in PC)) / 2; m = P('laine14', tuple(x * .30 for x in T), tuple(x * .75 for x in T), 70, 1, 0, .8)
        for dz, r, e in ((-.022, .026, .010), (.010, .022, .004)): o = curve([(cx + (a + e + .006) * math.cos(t), y + (b + e + .010) * math.sin(t) - .010, k.z + dz + .018 * math.sin(t)) for t in [i * 2 * math.pi / 14 for i in range(15)]], r, m); bake(o); g = o.vertex_groups.new(name='neck_01'); g.add(range(len(o.data.vertices)), 1, 'REPLACE'); q = o.modifiers.new('a', 'ARMATURE'); q.object = rig; o.parent = rig
    def suit_tete(o):
        bake(o); g = o.vertex_groups.new(name='head'); g.add(range(len(o.data.vertices)), 1, 'REPLACE'); q = o.modifiers.new('a', 'ARMATURE'); q.object = rig; o.parent = rig; return o
    def coque(nom, rows, m, ep=.003, N=64):
        """rows = [(facteur, marge, hauteur au-dessus du crâne, abaissement avant/arrière)]."""
        bm = bmesh.new(); R = [[bm.verts.new((cx + (rx * k + w) * math.cos(a), cy + (ry * k + w + v * abs(math.sin(a)) ** 1.5 * .6) * math.sin(a), top + z - v * abs(math.sin(a)) ** 3 * .45)) for a in [2 * math.pi * i / N for i in range(N)]] for k, w, z, v in rows]
        for a, b in zip(R, R[1:]):
            for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i]))
        me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); o = O.new(nom, me); bpy.context.scene.collection.objects.link(o); add(o, m); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = ep; return suit_tete(o)
    dome = lambda h, w, bas: [(math.cos(t), w * math.cos(t) + .001, bas + (h - bas) * math.sin(t), 0) for t in [i / 12 * math.pi / 2 for i in range(13)]]
    if who != 'peintre': capote(.05 if fr else .22, .16); echarpe()
    for o in O:      # cuir sombre
        if 'shoes' in o.name.lower() and o.type == 'MESH' and who != 'peintre':
            for x in o.data.materials[0].node_tree.nodes:
                if x.type == 'MIX_RGB' and x.blend_type == 'MULTIPLY': x.inputs[2].default_value = (.10, .075, .06, 1)
    if who == 'peintre':
        m = P('beret', (.012, .016, .035), (.03, .038, .075), 60, .95, 0, .5); o = ball((cx + .018, cy + .012, top - .018), 1, m, None, 40, (rx + .030, ry + .022, .040)); o.rotation_euler = (math.radians(-10), math.radians(9), 0); bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); disp(o, .018, .08, 1); suit_tete(o); coque('bandeau', [(1, .008, -.062, 0), (1, .012, -.045, 0), (1, .012, -.028, 0)], m, .004); suit_tete(cyl((cx + .018, cy + .012, top + .018), (cx + .022, cy + .012, top + .040), .003, m, 8))
    elif fr:      # casque Adrian
        m = P('adrian', (.13, .185, .245), (.235, .305, .385), 7, .48, .35, .08); coque('casque', dome(.040, .020, -.055), m); coque('visiere', [(1, .019, -.054, 0), (1, .026, -.058, .010), (1, .040, -.064, .030), (1, .050, -.069, .044)], m); N_ = 22
        A = [(cy + (ry + .012) * math.cos(t), top - .055 + .108 * math.sin(t)) for t in [math.radians(28 + 124 * i / N_) for i in range(N_ + 1)]]; B = [(y, z - .022) for y, z in A]; bm = bmesh.new(); V = [[bm.verts.new((cx + sx * w, y, z)) for (y, z), w in ((a, .010), (b, .015)) for sx in (-1, 1)] for a, b in zip(A, B)]
        for u, v in zip(V, V[1:]): bm.faces.new((u[0], u[1], v[1], v[0])); bm.faces.new((u[1], u[3], v[3], v[1])); bm.faces.new((u[0], v[0], v[2], u[2]))
        me = bpy.data.meshes.new('cimier'); bm.to_mesh(me); bm.free(); o = O.new('cimier', me); bpy.context.scene.collection.objects.link(o); suit_tete(add(o, m)); suit_tete(ball((cx, cy - ry - .012, top - .020), .017, m, None, 16, (1, .35, 1.2)))
        L_ = M('leather'); suit_tete(curve([(cx - rx - .012, cy - .02, top - .062), (cx - rx * .93, cy - ry * .45, top - .15), (cx - .03, cy - ry * .72, top - .232), (cx + .03, cy - ry * .72, top - .232), (cx + rx * .93, cy - ry * .45, top - .15), (cx + rx + .012, cy - .02, top - .062)], .0035, L_, 'jugulaire'))
    else:      # casque à pointe sous sa housse de toile
        m = P('housse', (.16, .165, .115), (.31, .31, .225), 45, .9, 0, .35); coque('casque', dome(.046, .020, -.050), m); coque('visiere', [(1, .019, -.049, 0), (1, .030, -.056, .018), (1, .044, -.066, .046)], m); suit_tete(cyl((cx, cy, top + .042), (cx, cy, top + .056), .026, m, 24, .018)); suit_tete(cyl((cx, cy, top + .054), (cx, cy, top + .118), .014, m, 20, .004)); suit_tete(ball((cx, cy - ry - .014, top - .008), .015, P('rougehousse', (.22, .03, .02)), None, 12, (1, .25, 1)))
    bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{who}.blend', compress=False); print('OK', who, round(top, 3), round(rx, 3), round(ry, 3))
