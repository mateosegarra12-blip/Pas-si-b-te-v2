"""Armée fantôme : soldats américains de 1944, officier, cyclistes français, faits à partir des existants : python gis.py <cache> gi1|gi2|gi3|gi4|gi5|officier|cycliste1|cycliste2"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from objets import *
DERIVE = {'gi1': 'heros', 'gi2': 'pote', 'gi3': 'commando', 'gi4': 'clarke', 'gi5': 'aus', 'officier': 'macrae', 'cycliste1': 'clarke', 'cycliste2': 'vendeur'}      # nouveau personnage : personnage de base
if __name__ == '__main__':
    cache, who = sys.argv[1], sys.argv[2]; bpy.ops.wm.open_mainfile(filepath=f'{cache}/{DERIVE[who]}.blend'); O = bpy.data.objects; rig = O['RIG']; corps = O['CORPS']; gi = who.startswith('gi')
    dg = bpy.context.evaluated_depsgraph_get(); ev = corps.evaluated_get(dg); L = [ev.matrix_world @ v.co for v in ev.to_mesh().vertices]; top = max(p.z for p in L); Q = [p for p in L if p.z > top - .13]; cx = sum(p.x for p in Q) / len(Q); y0, y1 = min(p.y for p in Q), max(p.y for p in Q); cy = (y0 + y1) / 2; rx, ry = max(abs(p.x - cx) for p in Q), (y1 - y0) / 2
    ote = {'web', 'blanket', 'felt', 'kaba', 'leather', 'tablier', 'tricot'} | ({'monture'} if who != 'officier' else set()) | ({'moustache'} if who == 'gi4' else set())
    for o in list(O):
        if o.type in ('MESH', 'CURVE') and o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0] in ote or 'fedora' in o.name.lower(): O.remove(o)
    J = lambda b: rig.matrix_world @ rig.data.bones[b].head_local
    def teint(m, c, gain=1.0, uni=0):
        """Teint un tissu : garde les plis de l'image, change la couleur."""
        n, l = m.node_tree.nodes, m.node_tree.links; i = bsdf(m).inputs['Base Color']; s = i.links[0].from_socket; h = n.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = 0; h.inputs['Value'].default_value = gain; l.new(s, h.inputs['Color']); cl = n.new('ShaderNodeMixRGB'); cl.use_clamp = True; cl.inputs[0].default_value = uni; cl.inputs[2].default_value = (.55, .55, .55, 1); l.new(h.outputs[0], cl.inputs[1]); x = n.new('ShaderNodeMixRGB'); x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[2].default_value = (*c, 1); l.new(cl.outputs[0], x.inputs[1]); l.new(x.outputs[0], i)
    suit = next((o for o in O if 'suit' in o.name.lower() and o.type == 'MESH'), None)
    T = {'gi2': ((.25, .25, .13), 2.6), 'gi3': ((.27, .26, .15), 2.2, .55), 'gi4': ((.16, .18, .10), 2.4), 'gi5': ((.29, .27, .155), 2.6), 'officier': ((.24, .22, .13), 4.5, .35), 'cycliste1': ((.10, .16, .30), 2.4)}.get(who)
    if T: [teint(m, *T) for m in suit.data.materials if m]
    def suit_os(o, os_): bake(o); g = o.vertex_groups.new(name=os_); g.add(range(len(o.data.vertices)), 1, 'REPLACE'); q = o.modifiers.new('a', 'ARMATURE'); q.object = rig; o.parent = rig; return o
    def coque(nom, rows, m, ep=.003, N=64):
        """rows = [(facteur, marge, hauteur au-dessus du crâne, abaissement avant)]."""
        bm = bmesh.new(); R = [[bm.verts.new((cx + (rx * k + w) * math.cos(a), cy + (ry * k + w) * math.sin(a), top + z + v * -math.sin(a))) for a in [2 * math.pi * i / N for i in range(N)]] for k, w, z, v in rows]
        for a, b in zip(R, R[1:]):
            for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i])).smooth = True
        me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); o = O.new(nom, me); bpy.context.scene.collection.objects.link(o); add(o, m); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = ep; return suit_os(o, 'head')
    if gi:      # casque M1, jugulaire, ceinture de toile et sacoches
        m = P('casqueM1', (.060, .068, .030), (.120, .128, .062), 30, .75, .1, .25); pr = [(1, .034, -.088, .004), (1, .027, -.080, .006), (1, .025, -.060, .006)] + [(math.cos(t), .025 * math.cos(t) + .001, -.058 + .100 * math.sin(t), .004) for t in [i / 12 * math.pi / 2 for i in range(1, 13)]]; coque('casqueM1', pr, m, .004)
        sa = P('sangleM1', (.13, .12, .06), (.25, .23, .13), 60, .9, 0, .3); [suit_os(curve([(cx + s * (rx + .024), cy + .01, top - .085), (cx + s * (rx + .004), cy - ry * .25, top - .150), (cx + s * rx * .55, cy - ry * .62, top - .215), (cx, cy - ry * .70, top - .236)], .0038, sa, 'jug'), 'head') for s in (-1, 1)]
        es = suit.evaluated_get(dg); PV = [es.matrix_world @ v.co for v in es.to_mesh().vertices]; z0 = J('pelvis').z + (.055 if who != 'gi1' and who != 'gi3' else .045); W = [p for p in PV if abs(p.z - z0) < .03 and abs(p.x) < .24]; x0 = sum(p.x for p in W) / len(W); yc = (min(p.y for p in W) + max(p.y for p in W)) / 2; wx, wy = max(abs(p.x - x0) for p in W) + .008, max(abs(p.y - yc) for p in W) + .008
        N = 64; bm = bmesh.new(); R = [[bm.verts.new((x0 + (wx + w) * math.cos(a), yc + (wy + w) * math.sin(a), z0 + h)) for a in [6.2832 * i / N for i in range(N)]] for h, w in ((-.026, 0), (-.024, .006), (.024, .006), (.026, 0))]
        for a, b in zip(R, R[1:]): [bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i])) for i in range(N)]
        me = bpy.data.meshes.new('ceint'); bm.to_mesh(me); bm.free(); o = O.new('ceint', me); bpy.context.scene.collection.objects.link(o); suit_os(add(o, sa), 'pelvis')
        for a in (-60, -38, 38, 60) if who not in ('gi4',) else (35,): t = math.radians(a - 90); suit_os(box((x0 + (wx + .018) * math.cos(t), yc + (wy + .018) * math.sin(t), z0 - .006), (.062, .036, .082), sa, (0, 0, t + math.pi / 2), .009), 'pelvis')
        suit_os(box((x0, yc - wy - .010, z0), (.05, .008, .040), P('bouclelaiton', (.40, .28, .09), (.6, .44, .16), 9, .35, .9, 0), bev=.003), 'pelvis')
        if who in ('gi1', 'gi3', 'gi4'):      # guêtres de toile
            for sd in 'lr': c = J('foot_' + sd); k = J('calf_' + sd); S_ = [p for p in PV if p.z < k.z - .12 and (p.x > 0) == (sd == 'l')]; r_ = lambda z: max([math.hypot(p.x - (c.x + (k.x - c.x) * (z - c.z) / (k.z - c.z)), p.y - (c.y + (k.y - c.y) * (z - c.z) / (k.z - c.z))) for p in S_ if abs(p.z - z) < .03] or [.07]); z1 = c.z + .19; g = tour('guetre', [(.062, -.045), (.064, 0), (.064, .09), (.071, .15), (.068, .19)], P('guetres', (.24, .21, .12), (.40, .36, .22), 50, .95, 0, .3), 32); g.location = (c.x, c.y + .006, c.z); suit_os(g, 'calf_' + sd)
    elif who == 'officier':      # calot d'officier, galons
        m = P('calot', (.075, .070, .035), (.15, .14, .075), 50, .9, 0, .3); coque('calot', [(1, .006, -.058, 0), (1, .012, -.050, 0), (1, .013, -.005, .004), (.90, .010, .028, .006), (.42, .010, .046, .006), (.03, .004, .046, .006)], m); [suit_os(box((s * .135, J('upperarm_l').y - .02, J('upperarm_l').z + .062), (.012, .038, .006), P('argent', (.6, .6, .6), (.8, .8, .8), 9, .25, .95, 0), (0, s * .25, 0), .002), 'spine_03') for s in (-1, 1)]
    else:      # béret
        c = (.016, .018, .030) if who == 'cycliste1' else (.022, .016, .012); m = P('beret' + who, c, tuple(x * 2.4 for x in c), 60, 1, 0, .6); coque('beret', [(1, .006, -.060, -.008), (1, .010, -.044, -.008), (1, .034, -.022, -.010), (1, .044, -.004, -.006), (1, .030, .014, .002), (.62, .010, .026, .006), (.25, .004, .028, .006), (.02, .001, .029, .006)], m); suit_os(cyl((cx, cy, top + .022), (cx + .004, cy, top + .046), .003, m, 8), 'head')
    bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{who}.blend', compress=False); print('OK', who, round(top, 3), round(rx, 3), round(ry, 3))
