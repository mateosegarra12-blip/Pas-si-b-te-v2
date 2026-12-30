"""Fabrique les personnages riggés : python persos.py <cache> aus|turc|pote"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
import importlib, addon_utils
cache, who = sys.argv[1], sys.argv[2]; reset(); addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
P = 'bl_ext.user_default.mpfb.services.'
HS = importlib.import_module(P + 'humanservice').HumanService; TS = importlib.import_module(P + 'targetservice').TargetService; LS = importlib.import_module(P + 'locationservice').LocationService
U, T = LS.get_user_data(), LS.get_mpfb_data('targets')
C = dict(
  aus=dict(age=.54, race=(1, 0, 0), skin='young_caucasian_male/young_caucasian_male', eye=None, cloth=(.36, .29, .15), brow='eyebrow001', sk=((.56, .39, .27), (.95, .78, .63)), t=(('head/head-square', .7), ('chin/chin-width-incr', .7), ('chin/chin-height-incr', .3))),
  pote=dict(age=.60, race=(.8, 0, .2), skin='young_caucasian_male/young_caucasian_male2', eye=None, cloth=(.33, .28, .16), brow='eyebrow001', sk=((.42, .28, .18), (.80, .60, .46)), t=(('head/head-round', .7), ('nose/nose-hump-incr', .6), ('chin/chin-prominent-incr', .5))),
  turc=dict(age=.66, race=(.72, .1, .18), skin='middleage_caucasian_male/middleage_caucasian_male', eye=None, cloth=(.24, .23, .13), brow='eyebrow001', sk=((.42, .28, .18), (.82, .62, .47)), t=(('head/head-oval', .6), ('nose/nose-hump-incr', .8), ('nose/nose-scale-vert-incr', .3), ('chin/chin-width-incr', .4))))[who]
info = TS.get_default_macro_info_dict(); info.update(gender=1.0, age=C['age'], muscle=.70, weight=.48, height=.6, proportions=.7); info['race'].update(caucasian=C['race'][0], african=C['race'][1], asian=C['race'][2])
h = HS.create_human(macro_detail_dict=info)
def tg(p, w):
    f = os.path.join(T, p + '.target.gz')
    if os.path.exists(f): TS.load_target(h, f, weight=w)
    else: print('MANQUE', p)
E_ = 'expression/units/caucasian/'
for n, w in (('eyebrows-left-down', .45), ('eyebrows-right-down', .45), ('eye-left-slit', .2), ('eye-right-slit', .2)): tg(E_ + n, w)
for n, w in C['t']: tg(n, w)
for n in ('eye-left-closure', 'eye-right-closure', 'mouth-open', 'eyebrows-left-up', 'eyebrows-right-up'): tg(E_ + n, 0.0)
rig = HS.add_builtin_rig(h, 'game_engine'); HS.set_character_skin(f"{U}/skins/{C['skin']}.mhmat", h, skin_type='MAKESKIN')
def asset(p, t): return HS.add_mhclo_asset(os.path.join(U, p), h, asset_type=t, subdiv_levels=1)
eye = asset('eyes/high-poly/high-poly.mhclo', 'Eyes'); asset(f"eyebrows/{C['brow']}/{C['brow']}.mhclo", 'Eyebrows'); asset('eyelashes/eyelashes01/eyelashes01.mhclo', 'Eyelashes')
hair = asset('hair/short03/short03.mhclo', 'Hair'); suit = asset('clothes/male_casualsuit01/male_casualsuit01.mhclo', 'Clothes'); hat = asset('clothes/fedora01/fedora.mhclo', 'Clothes'); shoe = asset('clothes/shoes01/shoes01.mhclo', 'Clothes')
bpy.context.view_layer.update()
def relief(m, couches):
    """Ajoute du relief par-dessus l'existant : couches = [(échelle, étirement, distance en m, distorsion)]."""
    n, l = nodes(m)
    for b in [x for x in n if x.type == 'BSDF_PRINCIPLED']:
        i = b.inputs['Normal']; prev = i.links[0].from_socket if i.links else None; tc = n.new('ShaderNodeTexCoord')
        for ech, et, dist, tord in couches:
            mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = et; l.new(tc.outputs['Object'], mp.inputs[0]); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = ech; nz.inputs['Detail'].default_value = 5; nz.inputs['Distortion'].default_value = tord; l.new(mp.outputs[0], nz.inputs['Vector']); bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 1; bu.inputs['Distance'].default_value = dist; l.new(nz.outputs[0], bu.inputs['Height'])
            if prev: l.new(prev, bu.inputs['Normal'])
            prev = bu.outputs[0]
        l.new(prev, i)
def plis(m): relief(m, [(4.5, (1, 1, 1.7), .013, 1.1), (15, (1, 1, 1.4), .0022, .6), (420, (1, 1, 1), .0005, 0)])
# uniforme : teinte kaki + poussière, bandes molletières sous le genou
m = suit.material_slots[0].material; n, l = nodes(m); b = bsdf(m); s = b.inputs['Base Color'].links[0].from_socket; c = C['cloth']
bw = n.new('ShaderNodeRGBToBW'); l.new(s, bw.inputs[0]); r = n.new('ShaderNodeValToRGB'); l.new(bw.outputs[0], r.inputs[0]); r.color_ramp.elements[0].color = (c[0] * .22, c[1] * .22, c[2] * .22, 1); r.color_ramp.elements[1].color = (*c, 1); r.color_ramp.elements[1].position = .13
nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .7; tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'], nz.inputs['Vector'])
rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .46; rp.color_ramp.elements[1].position = .70; rp.color_ramp.elements[0].color = (0, 0, 0, 1); rp.color_ramp.elements[1].color = (.75, .75, .75, 1); l.new(nz.outputs[0], rp.inputs[0])
mx = n.new('ShaderNodeMixRGB'); mx.inputs[2].default_value = (.40, .27, .15, 1); l.new(rp.outputs[0], mx.inputs[0]); l.new(r.outputs[0], mx.inputs[1]); l.new(mx.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .95; b.inputs['Specular IOR Level'].default_value = .15; plis(m)
put = mat('molletiere' + who, tuple(x * .55 for x in c), tuple(x * 1.05 for x in c), 1.5, 1, 0, .1); n, l = nodes(put); wv = n.new('ShaderNodeTexWave'); wv.bands_direction = 'Z'; wv.inputs['Scale'].default_value = 5; wv.inputs['Distortion'].default_value = .6; tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'], wv.inputs['Vector'])
bu = next(x for x in n if x.type == 'BUMP'); bu.inputs['Strength'].default_value = .45; bu.inputs['Distance'].default_value = .008; l.new(wv.outputs[0], bu.inputs['Height']); suit.data.materials.append(put)
sw = suit.matrix_world; pk = 0
knee = (rig.matrix_world @ rig.data.bones['calf_l'].head_local).z; zlo = min((sw @ v.co).z for v in suit.data.vertices)
ax = {}
for sd in 'lr': bn = rig.data.bones['calf_' + sd]; ax[sd] = (rig.matrix_world @ bn.head_local, rig.matrix_world @ bn.tail_local)
for v in suit.data.vertices:
    p = sw @ v.co
    if p.z < knee - .03:
        a, b_ = ax['l' if p.x > 0 else 'r']; t = max(0, min(1, (a.z - p.z) / (a.z - b_.z))); q = a.lerp(b_, t); d = Vector((p.x - q.x, p.y - q.y - .012, 0)); R = .058 * (1 - .32 * t) + .012; k = min(1, (knee - .03 - p.z) / .05)
        if d.length > R: v.co = sw.inverted() @ (p - d.normalized() * (d.length - R) * k)
for pol in suit.data.polygons:
    if (sw @ pol.center).z < knee - .055: pol.material_index = len(suit.data.materials) - 1
_n, _l = nodes(shoe.material_slots[0].material); _b = bsdf(shoe.material_slots[0].material); _s = _b.inputs['Base Color'].links[0].from_socket; _m = _n.new('ShaderNodeMixRGB'); _m.blend_type = 'MULTIPLY'; _m.inputs[0].default_value = 1; _m.inputs[2].default_value = (.30, .25, .24, 1); _l.new(_s, _m.inputs[1]); _l.new(_m.outputs[0], _b.inputs['Base Color']); _b.inputs['Roughness'].default_value = .6
def skin(mat_, noise=14):
    n, l = nodes(mat_)
    for b in [x for x in n if x.type == 'BSDF_PRINCIPLED']:
        b.inputs['Roughness'].default_value = .52; b.inputs['Subsurface Weight'].default_value = .1; b.inputs['Subsurface Scale'].default_value = .008; i = b.inputs['Base Color']
        s0 = i.links[0].from_socket; mx = n.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = noise; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .7; tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'], nz.inputs['Vector'])
        rp = n.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = .36; e[1].position = .6; e[0].color = (*C['sk'][0], 1); e[1].color = (*C['sk'][1], 1); l.new(nz.outputs[0], rp.inputs[0]); l.new(s0, mx.inputs[1]); l.new(rp.outputs[0], mx.inputs[2]); der = mx.outputs[0]
        def couche(src, coul, f, ech, p0, p1, att=None):   # tache de couleur dosée par un bruit (et par une zone peinte)
            q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = ech; q.inputs['Detail'].default_value = 6; q.inputs['Roughness'].default_value = .75; l.new(tc.outputs['Object'], q.inputs['Vector']); g = n.new('ShaderNodeMapRange'); g.inputs['From Min'].default_value = p0; g.inputs['From Max'].default_value = p1; g.inputs['To Max'].default_value = f; l.new(q.outputs[0], g.inputs[0]); k = g.outputs[0]
            if att: at = n.new('ShaderNodeAttribute'); at.attribute_name = att; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(k, mu.inputs[0]); l.new(at.outputs['Fac'], mu.inputs[1]); k = mu.outputs[0]
            m_ = n.new('ShaderNodeMixRGB'); l.new(k, m_.inputs[0]); l.new(src, m_.inputs[1]); m_.inputs[2].default_value = (*coul, 1); return m_.outputs[0]
        der = couche(der, (.30, .085, .05), .42, 60, .40, .62, 'rouge'); der = couche(der, (.060, .040, .030), dict(aus=.42, pote=.62, turc=.72)[who], 330, .30, .58, 'barbe'); der = couche(der, (.17, .105, .06), .60, 11, .50, .70); l.new(der, i)
        ro = n.new('ShaderNodeMapRange'); ro.inputs['To Min'].default_value = .36; ro.inputs['To Max'].default_value = .72; l.new(nz.outputs[0], ro.inputs[0]); l.new(ro.outputs[0], b.inputs['Roughness'])
    relief(mat_, [(38, (1, 1, 1), .0035, .5), (260, (1, 1, 1), .0011, 0)])
# zones du visage : barbe de trois jours, pommettes et nez rougis par le soleil
ew = [eye.matrix_world @ v.co for v in eye.data.vertices]; EZ = sum(p.z for p in ew) / len(ew); EY = min(p.y for p in ew); lisse = lambda u: max(0, min(1, u)) ** 2 * (3 - 2 * max(0, min(1, u)))
kb = h.data.shape_keys; pos = [h.matrix_world @ (b0.co + sum(((k.data[i_].co - b0.co) * k.value for k in kb.key_blocks[1:] if k.value), Vector())) for i_, b0 in enumerate(kb.key_blocks[0].data)]
ab, ar = (h.data.attributes.new(k, 'FLOAT', 'POINT') for k in ('barbe', 'rouge')); memes = len(pos) == len(h.data.vertices); print('ZONES', memes, round(EZ, 3), round(EY, 3))
if memes:
    for i_, p in enumerate(pos):
        dz, dy, x = EZ - p.z, p.y - EY, abs(p.x); haut = .052 + .35 * max(0, .03 - x) - .30 * max(0, x - .045); levre = (1 - lisse((x - .020) / .008)) * (1 - lisse((abs(dz - .072) - .007) / .004)); ab.data[i_].value = lisse((dz - haut) / .012) * (1 - lisse((dz - .135) / .02)) * (1 - lisse((dy - .095) / .025)) * (1 - levre)
        ar.data[i_].value = lisse(1 - abs(dz - .030) / .028) * (1 - lisse((dy - .06) / .03))
for sl in h.material_slots: skin(sl.material)
# coiffe
wm = [hat.matrix_world @ v.co for v in hat.data.vertices]; zmin, zmax = min(p.z for p in wm), max(p.z for p in wm); cx0 = sum(p.x for p in wm) / len(wm); cy0 = sum(p.y for p in wm) / len(wm)
def follow(o, bone='head'):
    g = o.vertex_groups.new(name=bone); g.add(range(len(o.data.vertices)), 1, 'REPLACE'); a = o.modifiers.new('a', 'ARMATURE'); a.object = rig; o.parent = rig
def lathe(name, rows, m, N=72):
    rb = bmesh.new(); R = [[rb.verts.new(f(2 * math.pi * i / N)) for i in range(N)] for f in rows]
    for a, b in zip(R, R[1:]):
        for i in range(N): rb.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i]))
    me = bpy.data.meshes.new(name); rb.to_mesh(me); rb.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); add(o, m); return o
if who != 'turc':
    hat.data.materials.clear(); hat.data.materials.append(M('felt'))
    for v, p in zip(hat.data.vertices, wm): v.co = hat.matrix_world.inverted() @ Vector((cx0 + (p.x - cx0) * 1.05, cy0 + (p.y - cy0) * 1.05, p.z + .012))
    def ring(q):
        def f(a):
            ax_, ay = .088 + .082 * q, .108 + .078 * q; sd = max(0, math.cos(a)); return (cx0 + ax_ * math.cos(a) * (1 - .38 * q * sd ** 3), cy0 + ay * math.sin(a), zmin + .030 - .012 * q - .012 * q * q * abs(math.sin(a)) + .095 * (q ** 1.3) * sd ** 3)
        return f
    bo = lathe('bord', [ring(j / 6) for j in range(7)], M('felt')); q = bo.modifiers.new('s', 'SOLIDIFY'); q.thickness = .005; follow(bo)
    def rb_(z, k): return lambda a: (cx0 + (.0895 + k) * math.cos(a), cy0 + (.1095 + k) * math.sin(a), zmin + z)
    ba = lathe('ruban', [rb_(.034, .002), rb_(.034, .006), rb_(.058, .001), rb_(.058, -.004)], M('web')); follow(ba)
else:
    bpy.data.objects.remove(hat); rows = []
    prof = [(-.030, .098, .120), (0, .104, .126), (.012, .106, .128), (.030, .107, .130), (.050, .104, .126), (.072, .097, .118), (.092, .083, .102), (.107, .060, .075), (.114, .030, .037), (.116, .002, .002)]
    for z, a_, b_ in prof: rows.append(lambda a, z=z, a_=a_, b_=b_: (cx0 + a_ * math.cos(a) * (1 + .012 * math.sin(9 * a + z * 90)), cy0 + b_ * math.sin(a) * (1 + .012 * math.sin(7 * a + z * 60)), zmin + .022 + z * 1.05 + .008 * math.sin(2 * a + 1) * (1 - z / .12)))
    ka = lathe('kabalak', rows, M('kaba')); q = ka.modifiers.new('s', 'SOLIDIFY'); q.thickness = .006; follow(ka)
    for k in range(5):   # plis d'étoffe
        pts = [(cx0 + (.107 - .006 * k) * math.cos(a) * 1.01, cy0 + (.130 - .007 * k) * math.sin(a) * 1.01, zmin + .030 + .017 * k + .010 * math.sin(a * 2 + k)) for a in [2 * math.pi * i / 24 for i in range(25)]]; cu = curve(pts, .006, M('kaba')); bpy.ops.object.select_all(action='DESELECT'); cu.select_set(True); bpy.context.view_layer.objects.active = cu; bpy.ops.object.convert(target='MESH'); follow(bpy.context.object)
bm = bmesh.new(); bm.from_mesh(hair.data); lim = zmin + (zmax - zmin) * .20; hm = hair.matrix_world
bmesh.ops.delete(bm, geom=[v for v in bm.verts if (hm @ v.co).z > lim or (hm @ v.co).y < cy0 - .035], context='VERTS'); bm.to_mesh(hair.data); bm.free()
# équipement en toile, posé sur la chemise par lancer de rayons
from mathutils.bvhtree import BVHTree; from mathutils.kdtree import KDTree
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); bv = BVHTree.FromObject(suit, dg); kd = KDTree(len(suit.data.vertices))
for i, v in enumerate(suit.data.vertices): kd.insert(sw @ v.co, i)
kd.balance(); inv = sw.inverted()
def ray(o, d): a = inv @ Vector(o); hit = bv.ray_cast(a, (inv.to_3x3() @ Vector(d)).normalized()); return (sw @ hit[0]) if hit[0] else None
def gear(o, rigid=None):
    gs = {}
    def grp(name): gs[name] = gs.get(name) or o.vertex_groups.new(name=name); return gs[name]
    for v in o.data.vertices:
        p = rigid or (o.matrix_world @ v.co); _, i, _ = kd.find(p)
        for g in suit.data.vertices[i].groups:
            nm = suit.vertex_groups[g.group].name
            if nm in rig.data.bones: grp(nm).add([v.index], g.weight, 'REPLACE')
    a = o.modifiers.new('a', 'ARMATURE'); a.object = rig; o.parent = rig
J = lambda b: rig.matrix_world @ rig.data.bones[b].head_local
sh, pe = J('upperarm_l'), J('pelvis'); zb = pe.z + .06; yc = J('spine_02').y
def strip(lines, w, name, mt='web'):   # lines : [(origine, direction, côté)]
    V = []
    for o, d, side in lines:
        o, d, side = Vector(o), Vector(d), Vector(side).normalized(); a, b = ray(o - side * w / 2, d), ray(o + side * w / 2, d)
        if a and b: dn = d.normalized() * -.007; V.append((a + dn, b + dn))
    bm = bmesh.new(); R = [(bm.verts.new(a), bm.verts.new(b)) for a, b in V]
    for x, y in zip(R, R[1:]): bm.faces.new((x[0], x[1], y[1], y[0]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); add(o, M(mt)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .006; gear(o); return o
strip([((math.cos(a) * .6, yc + math.sin(a) * .6, zb), (-math.cos(a), -math.sin(a), 0), (0, 0, 1)) for a in [2 * math.pi * i / 40 for i in range(41)]], .055, 'ceinture', 'leather' if who == 'turc' else 'web')
for sx in (1, -1):
    L = []
    for k in range(27):
        a = math.radians(-35 + k * 250 / 26); L.append(((sx * (.095 - .02 * math.sin(a)), yc - math.cos(a) * .6, sh.z - .22 + math.sin(a) * .6), (0, math.cos(a), -math.sin(a)), (1, 0, 0)))
    strip(L, .042, 'bretelle')
def pouch(x, z, s, y0=-.6, dy=1, mt='web'):
    p = ray((x, yc + y0, z), (0, dy, 0))
    if not p: return
    o = box((x, p.y - dy * s[1] * .42, z), s, M(mt), (0, 0, x * 1.6 * dy), .008); f = box((x, p.y - dy * s[1] * .47, z + s[2] * .33), (s[0] * 1.06, s[1] * 1.05, s[2] * .4), M(mt), (0, 0, x * 1.6 * dy), .006); gear(o, p); gear(f, p)
for x in ((-.13, -.065, .065, .13) if who != 'turc' else (-.10, .10)): pouch(x, zb + .005, (.055 if who != 'turc' else .10, .035, .085), mt='web' if who != 'turc' else 'leather')
p = ray((0, yc + .6, sh.z - .20), (0, -1, 0)); o = box((0, p.y + .075, sh.z - .20), (.31, .15, .33), M('web'), bev=.035); gear(o, p); o = box((0, p.y + .09, sh.z - .01), (.40, .13, .11), M('blanket'), bev=.05); gear(o, p)   # sac + couverture
# membres pilotés par cibles
bpy.context.view_layer.update(); pb = rig.pose.bones
for sd, s_ in (('l', 1), ('r', -1)):
    e = empty('MAIN_' + sd, J('hand_' + sd)); q = empty('COUDE_' + sd, J('lowerarm_' + sd) + Vector((s_ * .15, .5, -.3))); k = pb['lowerarm_' + sd].constraints.new('IK'); k.target = e; k.pole_target = q; k.chain_count = 2; k.pole_angle = math.radians(-90)
    f = empty('PIED_' + sd, J('foot_' + sd)); g = empty('GENOU_' + sd, J('calf_' + sd) + Vector((s_ * .03, -.8, 0))); k = pb['calf_' + sd].constraints.new('IK'); k.target = f; k.pole_target = g; k.chain_count = 2; k.pole_angle = math.radians(-90)
    fr = empty('ROT_' + sd); fr.parent = f; bpy.context.view_layer.update(); fr.matrix_world = Matrix.Translation(J('foot_' + sd)) @ (rig.matrix_world @ rig.data.bones['foot_' + sd].matrix_local).to_3x3().to_4x4(); k = pb['foot_' + sd].constraints.new('COPY_ROTATION'); k.target = fr
    for x in (e, q, f, g): x.parent = rig
rig.name = 'RIG'; h.name = 'CORPS'
for o in bpy.context.scene.objects:
    for q in o.modifiers:
        if q.type == 'SUBSURF': q.levels = q.render_levels = 1
bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{who}.blend'); print('OK', who, 'main', tuple(round(x, 2) for x in J('hand_l')), 'pied', tuple(round(x, 2) for x in J('foot_l')), 'taille', round(J('head').z, 2))
