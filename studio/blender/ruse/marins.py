"""Équipage hollandais et pilote, 1942, faits à partir des personnages existants : python marins.py <cache> capitaine|matelot|matelot2|matelot3|matelot4|pilote"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from objets import *
DERIVE = {'capitaine': 'macrae', 'matelot': 'vendeur', 'matelot2': 'pote', 'matelot3': 'clarke', 'matelot4': 'nageur', 'pilote': 'turc'}      # nouveau personnage : personnage de base
if __name__ == '__main__':
    cache, who = sys.argv[1], sys.argv[2]; bpy.ops.wm.open_mainfile(filepath=f'{cache}/{DERIVE[who]}.blend'); O = bpy.data.objects; rig = O['RIG']; corps = O['CORPS']
    dg = bpy.context.evaluated_depsgraph_get(); ev = corps.evaluated_get(dg); L = [ev.matrix_world @ v.co for v in ev.to_mesh().vertices]; top = max(p.z for p in L); Q = [p for p in L if p.z > top - .13]; cx = sum(p.x for p in Q) / len(Q); y0, y1 = min(p.y for p in Q), max(p.y for p in Q); cy = (y0 + y1) / 2; rx, ry = max(abs(p.x - cx) for p in Q), (y1 - y0) / 2
    ote = {'web', 'blanket', 'felt', 'kaba', 'leather', 'tablier', 'monture'}
    for o in list(O):
        if o.type in ('MESH', 'CURVE') and o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0] in ote or 'fedora' in o.name.lower(): O.remove(o)
    def teint(m, c, force=1.0, gain=1.0):
        """Teint un tissu : garde les plis de l'image, change la couleur."""
        n, l = m.node_tree.nodes, m.node_tree.links; b = bsdf(m); i = b.inputs['Base Color']; s = i.links[0].from_socket; h = n.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = 1 - force; h.inputs['Value'].default_value = gain; l.new(s, h.inputs['Color']); x = n.new('ShaderNodeMixRGB'); x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[2].default_value = (*c, 1); cl = n.new('ShaderNodeMixRGB'); cl.use_clamp = True; cl.inputs[0].default_value = 0; l.new(h.outputs[0], cl.inputs[1]); l.new(cl.outputs[0], x.inputs[1]); l.new(x.outputs[0], i)
    suit = next((o for o in O if 'suit' in o.name.lower() and o.type == 'MESH'), None); T = {'capitaine': ((.80, .78, .73), 1, 14), 'matelot2': ((.10, .16, .30), 1, 3.2), 'matelot3': ((.09, .14, .25), .9, 2.4), 'pilote': ((.34, .22, .11), 1, 2.2)}.get(who)
    if T: [teint(m, *T) for m in suit.data.materials]
    if who == 'matelot4': [setattr(n.color_ramp.elements[i], 'color', (*c, 1)) for n in bpy.data.materials['laine'].node_tree.nodes if n.type == 'VALTORGB' for i, c in enumerate(((.42, .40, .34), (.72, .69, .60)))]
    def suit_os(o, os_): bake(o); g = o.vertex_groups.new(name=os_); g.add(range(len(o.data.vertices)), 1, 'REPLACE'); q = o.modifiers.new('a', 'ARMATURE'); q.object = rig; o.parent = rig; return o
    def coque(nom, rows, m, ep=.003, N=64):
        """rows = [(facteur, marge, hauteur au-dessus du crâne, abaissement avant)]."""
        bm = bmesh.new(); R = [[bm.verts.new((cx + (rx * k + w) * math.cos(a), cy + (ry * k + w) * math.sin(a), top + z + v * -math.sin(a))) for a in [2 * math.pi * i / N for i in range(N)]] for k, w, z, v in rows]
        for a, b in zip(R, R[1:]):
            for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i])).smooth = True
        me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); o = O.new(nom, me); bpy.context.scene.collection.objects.link(o); add(o, m); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = ep; return suit_os(o, 'head')
    bl, nv = P('toileblanche', (.66, .65, .60), (.84, .82, .77), 40, .9, 0, .3), P('rubanmarine', (.008, .012, .03), (.02, .028, .06), 40, .8, 0, .2)
    if who == 'capitaine':      # casquette blanche, visière noire, insigne doré
        coque('bande', [(1, .010, -.060, 0), (1, .013, -.040, .004), (1, .013, -.018, .008)], nv, .004); coque('coiffe', [(1, .013, -.018, .008), (1, .038, .014, .014), (1, .040, .020, .015), (1, .030, .027, .014), (.55, .010, .032, .012), (.02, .001, .033, .012)], bl); N = 24; bm = bmesh.new(); R = []
        for k in range(5): u = k / 4; R.append([bm.verts.new((cx + (rx + .012 + .012 * u) * math.cos(a), cy + (ry + .012 + .050 * u * math.sin(-a) ** .8) * math.sin(a), top - .058 - .030 * u * u * math.sin(-a) - .006 * u)) for a in [math.pi * (1.06 + .88 * i / N) for i in range(N + 1)]])
        for a, b in zip(R, R[1:]): [bm.faces.new((a[i], a[i + 1], b[i + 1], b[i])) for i in range(N)]
        me = bpy.data.meshes.new('visiere'); bm.to_mesh(me); bm.free(); o = O.new('visiere', me); bpy.context.scene.collection.objects.link(o); add(o, P('vernis', (.004, .004, .005), (.008, .008, .009), 9, .12, 0, 0)); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .003; suit_os(o, 'head'); suit_os(ball((cx, cy - ry - .020, top - .022), .016, M('brass'), None, 18, (1, .35, 1.15)), 'head')
        suit_os(curve([(cx + (rx + .017) * math.cos(a), cy + (ry + .018) * math.sin(a), top - .052 - .003 * math.sin(a)) for a in [math.pi * (1.05 + .9 * i / 12) for i in range(13)]], .0032, M('brass'), 'jugulaire'), 'head')
        for sd, k in (('l', 1), ('r', -1)):      # pattes d'épaule
            a, b = (rig.matrix_world @ rig.data.bones[f'upperarm_{sd}'].head_local), (rig.matrix_world @ rig.data.bones['neck_01'].head_local); p = a.lerp(Vector((b.x, a.y, b.z + .02)), .30) + Vector((0, 0, .050)); o = box(p, (.10, .042, .008), nv, (0, k * .28, 0), .003); suit_os(o, 'clavicle_' + sd); [suit_os(box(p + Vector((k * (.012 * i - .02), 0, .005 - k * k * (.012 * i - .02) * .28)), (.006, .043, .004), M('brass'), (0, k * .28, 0), 0), 'clavicle_' + sd) for i in range(3)]
    elif who in ('matelot', 'matelot2', 'matelot4'):      # bonnet rond de marin
        c = bl if who != 'matelot2' else nv; coque('bande', [(1, .007, -.062, -.006), (1, .010, -.045, -.006), (1, .010, -.022, -.006)], nv, .004); coque('bonnet', [(1, .010, -.022, -.006), (1, .030, .004, -.006), (1, .031, .010, -.006), (1, .020, .018, -.006), (.5, .010, .021, -.006), (.02, .001, .022, -.006)], c)
        for k in (-1, 1): suit_os(curve([(cx + k * .012, cy + ry + .012, top - .035), (cx + k * .020, cy + ry + .020, top - .09), (cx + k * .030, cy + ry + .016, top - .15)], .004, nv, 'rubans'), 'head')
    elif who == 'pilote':      # serre-tête de cuir, lunettes relevées
        cu = P('cuirvol', (.055, .028, .014), (.14, .075, .038), 14, .6, 0, .3); coque('serretete', [(math.cos(t) if t else 1, .012 * math.cos(t) + .001, -.100 + .112 * math.sin(t), -.022 * math.cos(t)) for t in [i / 12 * math.pi / 2 for i in range(13)]], cu, .004); suit_os(curve([(cx + (rx + .013) * math.cos(a), cy + (ry + .013) * math.sin(a), top - .038) for a in [2 * math.pi * i / 20 for i in range(21)]], .0035, nv, 'sangle'), 'head'); [suit_os(ball((cx + k * .032, cy - ry - .020, top - .038), .027, P('verrev', (.02, .03, .04), (.05, .07, .08), 3, .05, .3, 0), None, 20, (1, .45, .8)), 'head') for k in (-1, 1)]; [suit_os(ball((cx + k * (rx + .012), cy + .01, top - .115), .032, cu, None, 20, (.5, 1, 1.15)), 'head') for k in (-1, 1)]
        k = rig.matrix_world @ rig.data.bones['neck_01'].head_local; suit_os(curve([(k.x + .078 * math.cos(t), k.y - .004 + .080 * math.sin(t), k.z + .020 + .014 * math.sin(t)) for t in [i * 2 * math.pi / 14 for i in range(15)]], .022, P('fourrure', (.16, .10, .05), (.36, .25, .14), 90, 1, 0, 1), 'col'), 'neck_01')
    bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{who}.blend', compress=False); print('OK', who, round(top, 3), round(rx, 3), round(ry, 3))
