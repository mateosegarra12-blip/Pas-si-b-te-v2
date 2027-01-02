"""Camp de prisonniers, 1943 : personnages faits à partir des existants : python prisonniers.py <cache> sauteur|taupe|flieger1|flieger2|flieger3|garde|controleur|voyageur|ouvrier"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from objets import *
DERIVE = {'sauteur': 'nageur', 'taupe': 'nageur', 'flieger1': 'clarke', 'flieger2': 'pote', 'flieger3': 'vendeur', 'garde': 'turc', 'controleur': 'vendeur', 'voyageur': 'macrae', 'ouvrier': 'pote'}      # nouveau personnage : personnage de base
if __name__ == '__main__':
    cache, who = sys.argv[1], sys.argv[2]; bpy.ops.wm.open_mainfile(filepath=f'{cache}/{DERIVE[who]}.blend'); O = bpy.data.objects; rig = O['RIG']; corps = O['CORPS']
    dg = bpy.context.evaluated_depsgraph_get(); ev = corps.evaluated_get(dg); L = [ev.matrix_world @ v.co for v in ev.to_mesh().vertices]; top = max(p.z for p in L); Q = [p for p in L if p.z > top - .13]; cx = sum(p.x for p in Q) / len(Q); y0, y1 = min(p.y for p in Q), max(p.y for p in Q); cy = (y0 + y1) / 2; rx, ry = max(abs(p.x - cx) for p in Q), (y1 - y0) / 2
    ote = {'web', 'blanket', 'felt', 'kaba', 'leather', 'tablier'} | ({'monture'} if who != 'voyageur' else set())
    for o in list(O):
        if o.type in ('MESH', 'CURVE') and o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0] in ote or 'fedora' in o.name.lower(): O.remove(o)
    J = lambda b: rig.matrix_world @ rig.data.bones[b].head_local
    def teint(m, c, gain=1.0, uni=0):
        """Teint un tissu : garde les plis de l'image, change la couleur."""
        n, l = m.node_tree.nodes, m.node_tree.links; i = bsdf(m).inputs['Base Color']; s = i.links[0].from_socket; h = n.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = 0; h.inputs['Value'].default_value = gain; l.new(s, h.inputs['Color']); cl = n.new('ShaderNodeMixRGB'); cl.use_clamp = True; cl.inputs[0].default_value = uni; cl.inputs[2].default_value = (.55, .55, .55, 1); l.new(h.outputs[0], cl.inputs[1]); x = n.new('ShaderNodeMixRGB'); x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[2].default_value = (*c, 1); l.new(cl.outputs[0], x.inputs[1]); l.new(x.outputs[0], i)
    suit = next((o for o in O if 'suit' in o.name.lower() and o.type == 'MESH'), None)
    T = {'flieger1': ((.17, .22, .31), 2.6), 'flieger2': ((.15, .20, .29), 3.2), 'flieger3': ((.30, .33, .36), 1.3, 1), 'garde': ((.13, .16, .19), 3.0), 'controleur': ((.05, .07, .15), 1.4, 1), 'voyageur': ((.20, .15, .10), 4.0), 'ouvrier': ((.17, .13, .09), 3.0)}.get(who)
    if T: [teint(m, *T) for m in suit.data.materials]
    def suit_os(o, os_): bake(o); g = o.vertex_groups.new(name=os_); g.add(range(len(o.data.vertices)), 1, 'REPLACE'); q = o.modifiers.new('a', 'ARMATURE'); q.object = rig; o.parent = rig; return o
    def coque(nom, rows, m, ep=.003, N=64):
        """rows = [(facteur, marge, hauteur au-dessus du crâne, abaissement avant)]."""
        bm = bmesh.new(); R = [[bm.verts.new((cx + (rx * k + w) * math.cos(a), cy + (ry * k + w) * math.sin(a), top + z + v * -math.sin(a))) for a in [2 * math.pi * i / N for i in range(N)]] for k, w, z, v in rows]
        for a, b in zip(R, R[1:]):
            for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i])).smooth = True
        me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); o = O.new(nom, me); bpy.context.scene.collection.objects.link(o); add(o, m); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = ep; return suit_os(o, 'head')
    def taille(nom, garde, m, ep=.010):
        """Vêtement moulé sur le corps : garde(p) dit quels points sont couverts. Reprend les poids du corps."""
        o = corps.copy(); o.data = corps.data.copy(); bpy.context.scene.collection.objects.link(o); o.name = nom; K_ = corps.data.shape_keys.key_blocks; PK = [b0.co + sum(((k.data[i].co - b0.co) * k.value for k in K_[1:] if k.value), Vector()) for i, b0 in enumerate(K_[0].data)]; o.shape_key_clear(); [setattr(v, 'co', p) for v, p in zip(o.data.vertices, PK)]
        for q in list(o.modifiers):
            if q.type != 'ARMATURE': o.modifiers.remove(q)
        bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); M_ = o.matrix_world; bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.index >= 13380 or not garde(M_ @ v.co)], context='VERTS'); bm.normal_update()
        for _ in range(3): bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        bm.normal_update(); k = 1 / M_.to_scale().x
        for v, n_ in [(v, v.normal.copy()) for v in bm.verts]: v.co += n_ * ep * k
        bm.to_mesh(o.data); bm.free(); add(o, m); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .004; return o
    def capote(bas, evase, c):
        """Pans du manteau, de la ceinture vers le genou, attachés au bassin et aux cuisses ; puis ceinture."""
        es = suit.evaluated_get(dg); PV = [es.matrix_world @ v.co for v in es.to_mesh().vertices]; z0 = J('pelvis').z + .075; z1 = J('calf_l').z + bas; W = [p for p in PV if abs(p.z - z0) < .03 and abs(p.x) < .24]; x0 = sum(p.x for p in W) / len(W); yc = (min(p.y for p in W) + max(p.y for p in W)) / 2; N = 72; R = []; bm = bmesh.new(); ho = [p for p in PV if J('thigh_l').z - .12 < p.z < z0 and abs(p.x) < .24]; ax, ay = max(abs(p.x - x0) for p in ho) + .016, max(abs(p.y - yc) for p in ho) + .016; wx, wy = max(abs(p.x - x0) for p in W) + .010, max(abs(p.y - yc) for p in W) + .010
        for k in range(17):
            u = k / 16; q = min(1, u / .22); q = q * q * (3 - 2 * q); row = []
            for i in range(N + 1): a = -math.pi / 2 + .015 + (2 * math.pi - .03) * i / N + (.05 * u if i == 0 else -.05 * u if i == N else 0); f = 1 + evase * u + .035 * u * math.sin(a * 9 + 1) + .02 * u * math.sin(a * 17); row.append(bm.verts.new((x0 + (wx + (ax - wx) * q) * f * math.cos(a), yc + (wy + (ay - wy) * q) * f * math.sin(a), z0 + (z1 - z0) * u)))
            R.append(row)
        for a, b in zip(R, R[1:]):
            for i in range(N): bm.faces.new((a[i], b[i], b[i + 1], a[i + 1]))
        me = bpy.data.meshes.new('capote'); bm.to_mesh(me); bm.free(); o = O.new('capote', me); bpy.context.scene.collection.objects.link(o); add(o, P('drap' + who, tuple(x * .55 for x in c), c, 26, .97, 0, .5)); G = {k: o.vertex_groups.new(name=k) for k in ('pelvis', 'thigh_l', 'thigh_r')}
        for v in o.data.vertices: u = max(0, min(1, (z0 - .07 - v.co.z) / (z0 - z1 - .07))) ** .8 * .92; s = max(0, min(1, .5 + (v.co.x - x0) / .22)); G['pelvis'].add([v.index], 1 - u, 'REPLACE'); G['thigh_l'].add([v.index], u * s, 'REPLACE'); G['thigh_r'].add([v.index], u * (1 - s), 'REPLACE')
        q = o.modifiers.new('a', 'ARMATURE'); q.object = rig; o.parent = rig; q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .007
        if who == 'garde': suit_os(tour('ceinturon', [(1, -.024), (1.012, -.022), (1.012, .022), (1, .024)], P('cuirn', (.010, .009, .008), (.028, .025, .022), 9, .35, 0, .1), 64), 'pelvis'); o = O['ceinturon']; [setattr(v, 'co', Vector((x0 + v.co.x * (wx + .006), yc + v.co.y * (wy + .006), z0 + .008 + v.co.z))) for v in o.data.vertices]; suit_os(box((x0, yc - wy - .012, z0 + .008), (.055, .010, .042), P('boucle', (.35, .35, .34), (.5, .5, .48), 9, .35, .9, 0), bev=.004), 'pelvis'); [suit_os(box((x0 + sx * .11, yc - wy * .84 - .022, z0 + .004), (.075, .045, .07), P('cuirn'), (0, 0, sx * .35), .008), 'pelvis') for sx in (-1, 1)]
    P_ = P
    def P(nom, *a, **k): return bpy.data.materials[nom] if nom in bpy.data.materials else P_(nom, *a, **k)
    def chapeau(c, r):      # feutre mou
        m = P('feutre', tuple(x * .6 for x in c), c, 45, .95, 0, .35); coque('calotte', [(1, .012, -.052, -.004), (1, .016, -.020, -.002), (1, .010, .030, 0), (.92, .004, .052, 0), (.60, 0, .050, 0), (.25, 0, .038, 0), (.02, .001, .036, 0)], m); coque('bord', [(1, .010, -.052, -.004), (1, .030, -.056, -.010), (1, .052, -.054, -.018), (1, .060, -.048, -.020)], m, .004); coque('ruban', [(1, .016, -.050, -.004), (1, .019, -.022, -.003)], P('rubanf', (.02, .015, .012), (.05, .04, .03), 30, .6, 0, 0), .002)
    if who in ('sauteur', 'taupe'):
        sale = who == 'taupe'; zt, zs = J('spine_01').z + .02, J('upperarm_l'); hx = abs(zs.x); cou = J('neck_01').z
        g = lambda p: zt - .07 < p.z < zs.z + .07 and abs(p.x) < hx - .012 + max(0, p.z - zs.z) * .2 and not (p.z > cou - .055 + (.0 if p.y > cy else -.06) and abs(p.x) < .078)
        taille('maillotcorps', g, P('coton', (.24, .19, .12) if sale else (.62, .61, .57), (.52, .44, .31) if sale else (.82, .81, .77), 5 if sale else 40, .95, 0, .3), .009); m = bpy.data.materials['laine']; c = ((.10, .075, .045), (.25, .19, .115)) if sale else ((.30, .24, .15), (.46, .38, .25))
        for n in m.node_tree.nodes:
            if n.type == 'VALTORGB': n.color_ramp.elements[0].color, n.color_ramp.elements[1].color = (*c[0], 1), (*c[1], 1)
        if sale:      # terre sur la peau
            for sl in corps.material_slots:
                n, l = nodes(sl.material)
                for b in [x for x in n if x.type == 'BSDF_PRINCIPLED' and x.inputs['Base Color'].links]: i = b.inputs['Base Color']; s = i.links[0].from_socket; tc = n.new('ShaderNodeTexCoord'); q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = 9; q.inputs['Detail'].default_value = 7; l.new(tc.outputs['Object'], q.inputs['Vector']); r = n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .48; r.inputs['From Max'].default_value = .68; r.inputs['To Max'].default_value = .62; l.new(q.outputs[0], r.inputs[0]); x = n.new('ShaderNodeMixRGB'); l.new(r.outputs[0], x.inputs[0]); l.new(s, x.inputs[1]); x.inputs[2].default_value = (.24, .16, .08, 1); l.new(x.outputs[0], i)
    elif who == 'flieger2':      # bonnet de laine
        coque('bonnet', [(1, .008, -.070, -.012), (1, .013, -.060, -.012), (1, .013, -.034, -.012), (1, .010, -.030, -.012), (.98, .010, -.006, -.010), (.80, .010, .016, -.006), (.5, .008, .027, 0), (.02, .001, .031, 0)], P('tricot', (.012, .018, .035), (.045, .06, .10), 90, 1, 0, 1, (3, 3, .5)), .005)
    elif who == 'garde':
        capote(.10, .15, (.105, .13, .155)); m = P('casque43', (.055, .065, .068), (.11, .125, .13), 9, .55, .3, .12); coque('bombe', [(math.cos(t) if t else 1, .024 * math.cos(t) + .001, -.045 + .083 * math.sin(t), 0) for t in [i / 12 * math.pi / 2 for i in range(13)]], m, .004)
        N = 64; bm = bmesh.new(); R = []      # bord : visière devant, couvre-nuque derrière et sur les oreilles
        for k in range(5):
            u = k / 4; row = []
            for i in range(N): a = 2 * math.pi * i / N; s = math.sin(a); av = max(0, -s) ** 3; ba = .030 + .050 * (1 - av) ** 2 * (1 - .0 * av); ou = .022 + .020 * max(0, s) + .026 * av; row.append(bm.verts.new((cx + (rx + .024 + ou * u) * math.cos(a), cy + (ry + .024 + ou * u) * s, top - .045 - ba * u ** .8)))
            R.append(row)
        for a, b in zip(R, R[1:]): [setattr(bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i])), 'smooth', True) for i in range(N)]
        me = bpy.data.meshes.new('bordc'); bm.to_mesh(me); bm.free(); o = O.new('bordc', me); bpy.context.scene.collection.objects.link(o); add(o, m); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .004; suit_os(o, 'head')
        suit_os(curve([(cx - rx - .010, cy - .02, top - .07), (cx - rx * .93, cy - ry * .45, top - .15), (cx - .03, cy - ry * .72, top - .232), (cx + .03, cy - ry * .72, top - .232), (cx + rx * .93, cy - ry * .45, top - .15), (cx + rx + .010, cy - .02, top - .07)], .0035, P('cuirn'), 'jugulaire'), 'head')
        for o in O:
            if 'shoes' in o.name.lower() and o.type == 'MESH': teint(o.data.materials[0], (.02, .018, .016), 2)
    elif who == 'controleur':
        b = P('drapbleu', (.018, .026, .06), (.04, .055, .115), 40, .8, 0, .2); coque('bande', [(1, .010, -.060, 0), (1, .013, -.040, .004), (1, .013, -.018, .008)], P('bandr', (.25, .02, .015), (.35, .035, .025), 40, .8, 0, .1), .004); coque('coiffe', [(1, .013, -.018, .008), (1, .038, .014, .014), (1, .040, .020, .015), (1, .030, .027, .014), (.55, .010, .032, .012), (.02, .001, .033, .012)], b); N = 24; bm = bmesh.new(); R = []
        for k in range(5): u = k / 4; R.append([bm.verts.new((cx + (rx + .012 + .012 * u) * math.cos(a), cy + (ry + .012 + .050 * u * math.sin(-a) ** .8) * math.sin(a), top - .058 - .030 * u * u * math.sin(-a) - .006 * u)) for a in [math.pi * (1.06 + .88 * i / N) for i in range(N + 1)]])
        for a, c_ in zip(R, R[1:]): [bm.faces.new((a[i], a[i + 1], c_[i + 1], c_[i])) for i in range(N)]
        me = bpy.data.meshes.new('visiere'); bm.to_mesh(me); bm.free(); o = O.new('visiere', me); bpy.context.scene.collection.objects.link(o); add(o, P('vernis', (.004, .004, .005), (.008, .008, .009), 9, .12, 0, 0)); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .003; suit_os(o, 'head')
    elif who == 'voyageur': capote(.16, .12, (.085, .062, .042)); chapeau((.16, .115, .075), 1)
    elif who == 'ouvrier':      # casquette plate
        m = P('tweed', (.07, .055, .04), (.19, .15, .11), 70, 1, 0, .6); coque('casq', [(1, .010, -.056, -.006), (1, .018, -.030, -.006), (1, .030, -.006, -.010), (1, .020, .014, -.016), (.55, .010, .022, -.014), (.02, .001, .022, -.012)], m); N = 20; bm = bmesh.new(); R = []
        for k in range(4): u = k / 3; R.append([bm.verts.new((cx + (rx + .010 + .008 * u) * math.cos(a), cy + (ry + .010 + .045 * u * math.sin(-a) ** .8) * math.sin(a), top - .050 - .016 * u * math.sin(-a))) for a in [math.pi * (1.08 + .84 * i / N) for i in range(N + 1)]])
        for a, c_ in zip(R, R[1:]): [bm.faces.new((a[i], a[i + 1], c_[i + 1], c_[i])) for i in range(N)]
        me = bpy.data.meshes.new('vis'); bm.to_mesh(me); bm.free(); o = O.new('vis', me); bpy.context.scene.collection.objects.link(o); add(o, m); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .005; suit_os(o, 'head')
    bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{who}.blend', compress=False); print('OK', who, round(top, 3), round(rx, 3), round(ry, 3))
