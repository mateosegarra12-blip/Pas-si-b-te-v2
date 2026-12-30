"""Personnages civils et spéciaux, mêmes commandes que les soldats : python civils.py <cache> clarke|macrae|vendeur|nageur|commando"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
import importlib, addon_utils
from mathutils.bvhtree import BVHTree
cache, who = sys.argv[1], sys.argv[2]; reset(); addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
P = 'bl_ext.user_default.mpfb.services.'
HS = importlib.import_module(P + 'humanservice').HumanService; TS = importlib.import_module(P + 'targetservice').TargetService; LS = importlib.import_module(P + 'locationservice').LocationService
U, T = LS.get_user_data(), LS.get_mpfb_data('targets')
# teinte : (ombre, lumière) appliquée à la photo du vêtement passée en gris ; None = couleurs d'origine
C = dict(
  ray=dict(age=.30, muscle=.40, weight=.40, skin='young_caucasian_male', suit='male_casualsuit04', shoe='shoes02', hair='short03', haircol=(.10, .07, .045), teinte=None, t=(('head/head-oval', .5), ('chin/chin-height-decr', .3))),
  vater=dict(age=.62, muscle=.55, weight=.55, skin='middleage_caucasian_male', suit='male_casualsuit02', shoe='shoes03', hair='short02', haircol=(.06, .045, .03), teinte=((.03, .035, .025), (.26, .27, .2)), t=(('head/head-square', .5), ('chin/chin-width-incr', .4))),
  flic=dict(age=.55, muscle=.6, weight=.5, skin='middleage_caucasian_male', suit='male_worksuit01', shoe='shoes03', hair='short01', haircol=(.05, .04, .03), teinte=((.008, .012, .03), (.11, .14, .24)), t=(('head/head-square', .4),)),
  clarke=dict(age=.62, muscle=.75, weight=.66, skin='middleage_caucasian_male', suit='male_worksuit01', shoe='shoes01', hair='short02', haircol=(.09, .045, .02), teinte=((.035, .022, .012), (.46, .31, .17)), t=(('head/head-square', .6), ('chin/chin-width-incr', .6), ('nose/nose-scale-horiz-incr', .4))),
  macrae=dict(age=.56, muscle=.5, weight=.42, skin='young_caucasian_male', suit='male_elegantsuit01', shoe='shoes03', hair='short04', haircol=(.022, .014, .01), teinte=None, t=(('head/head-oval', .8), ('nose/nose-hump-incr', .5), ('chin/chin-height-incr', .4))),
  vendeur=dict(age=.80, muscle=.45, weight=.72, skin='old_caucasian_male', suit='male_casualsuit03', shoe='shoes03', hair='short01', haircol=(.42, .40, .37), teinte=((.10, .10, .11), (.80, .78, .72)), t=(('head/head-round', .9), ('nose/nose-scale-horiz-incr', .7), ('chin/chin-height-decr', .4))),
  nageur=dict(age=.53, muscle=.80, weight=.45, skin='young_caucasian_male', suit=None, shoe=None, hair='short04', haircol=(.035, .02, .012), teinte=None, t=(('head/head-square', .5), ('chin/chin-width-incr', .4))),
  commando=dict(age=.55, muscle=.75, weight=.5, skin='young_caucasian_male', suit='male_casualsuit05', shoe='shoes03', hair='short01', haircol=(.03, .02, .012), teinte=((.012, .014, .008), (.17, .165, .095)), t=(('head/head-square', .6), ('chin/chin-prominent-incr', .5))))[who]
info = TS.get_default_macro_info_dict(); info.update(gender=1.0, age=C['age'], muscle=C['muscle'], weight=C['weight'], height=.58, proportions=.7); info['race'].update(caucasian=1, african=0, asian=0)
h = HS.create_human(macro_detail_dict=info)
def tg(p, w):
    f = os.path.join(T, p + '.target.gz')
    if os.path.exists(f): TS.load_target(h, f, weight=w)
    else: print('MANQUE', p)
E_ = 'expression/units/caucasian/'
for n, w in C['t']: tg(n, w)
for n in ('eye-left-closure', 'eye-right-closure', 'mouth-open', 'eyebrows-left-up', 'eyebrows-right-up', 'eyebrows-left-down', 'eyebrows-right-down', 'mouth-corner-puller', 'eye-left-opened-up', 'eye-right-opened-up'): tg(E_ + n, 0.0)
rig = HS.add_builtin_rig(h, 'game_engine'); HS.set_character_skin(f"{U}/skins/{C['skin']}/{C['skin']}.mhmat", h, skin_type='MAKESKIN')
def asset(p, t): return HS.add_mhclo_asset(os.path.join(U, p), h, asset_type=t, subdiv_levels=1)
eye = asset('eyes/high-poly/high-poly.mhclo', 'Eyes'); asset('eyebrows/eyebrow001/eyebrow001.mhclo', 'Eyebrows'); asset('eyelashes/eyelashes01/eyelashes01.mhclo', 'Eyelashes')
hair = asset(f"hair/{C['hair']}/{C['hair']}.mhclo", 'Hair')
suit = asset(f"clothes/{C['suit']}/{C['suit']}.mhclo", 'Clothes') if C['suit'] else None
shoe = asset(f"clothes/{C['shoe']}/{C['shoe']}.mhclo", 'Clothes') if C['shoe'] else None
bpy.context.view_layer.update()
def relief(m, couches):
    n, l = nodes(m)
    for b in [x for x in n if x.type == 'BSDF_PRINCIPLED']:
        i = b.inputs['Normal']; prev = i.links[0].from_socket if i.links else None; tc = n.new('ShaderNodeTexCoord')
        for ech, et, dist, tord in couches:
            mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = et; l.new(tc.outputs['Object'], mp.inputs[0]); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = ech; nz.inputs['Detail'].default_value = 5; nz.inputs['Distortion'].default_value = tord; l.new(mp.outputs[0], nz.inputs['Vector']); bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 1; bu.inputs['Distance'].default_value = dist; l.new(nz.outputs[0], bu.inputs['Height'])
            if prev: l.new(prev, bu.inputs['Normal'])
            prev = bu.outputs[0]
        l.new(prev, i)
def teinte(m, a, b_, blanc=.45):
    n, l = nodes(m); b = bsdf(m); i = b.inputs['Base Color']; s = i.links[0].from_socket; bw = n.new('ShaderNodeRGBToBW'); r = n.new('ShaderNodeValToRGB'); l.new(s, bw.inputs[0]); l.new(bw.outputs[0], r.inputs[0]); e = r.color_ramp.elements; e[0].color = (*a, 1); e[1].color = (*b_, 1); e[1].position = blanc; l.new(r.outputs[0], i); return r
if suit:
    m = suit.material_slots[0].material; b = bsdf(m); b.inputs['Roughness'].default_value = .9; b.inputs['Specular IOR Level'].default_value = .2; b.inputs['Metallic'].default_value = 0
    if C['teinte']: teinte(m, *C['teinte'], dict(clarke=.42, vendeur=.16, commando=.18, vater=.3, flic=.25).get(who, .3))
    if who == 'commando':      # taches de camouflage
        n, l = nodes(m); i = b.inputs['Base Color']; s = i.links[0].from_socket; tc = n.new('ShaderNodeTexCoord'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 7; nz.inputs['Detail'].default_value = 1; l.new(tc.outputs['Object'], nz.inputs['Vector']); r = n.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements; e[0].color = (.55, .62, .42, 1); e[1].position = .5; e[1].color = (1.25, 1.05, .75, 1); q = e.new(.6); q.color = (.30, .28, .22, 1); l.new(nz.outputs[0], r.inputs[0]); mx = n.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; l.new(s, mx.inputs[1]); l.new(r.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], i)
    if who == 'macrae': n, l = nodes(m); i = b.inputs['Base Color']; s = i.links[0].from_socket; mx = n.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[2].default_value = (1.5, 1.7, 2.3, 1); l.new(s, mx.inputs[1]); l.new(mx.outputs[0], i)
    relief(m, [(4.5, (1, 1, 1.7), .010, 1.1), (420, (1, 1, 1), .0004, 0)])
if hair:
    for sl in hair.material_slots: teinte(sl.material, tuple(x * .25 for x in C['haircol']), tuple(x * 1.6 for x in C['haircol']), .5); bsdf(sl.material).inputs['Roughness'].default_value = .55
J = lambda b: rig.matrix_world @ rig.data.bones[b].head_local
ew = [eye.matrix_world @ v.co for v in eye.data.vertices]; EZ = sum(p.z for p in ew) / len(ew); EY = min(p.y for p in ew); lisse = lambda u: max(0, min(1, u)) ** 2 * (3 - 2 * max(0, min(1, u)))
kb = h.data.shape_keys; pos = [h.matrix_world @ (b0.co + sum(((k.data[i_].co - b0.co) * k.value for k in kb.key_blocks[1:] if k.value), Vector())) for i_, b0 in enumerate(kb.key_blocks[0].data)]
at = h.data.attributes.new('barbe', 'FLOAT', 'POINT')
for i_, p in enumerate(pos):
    dz, dy, x = EZ - p.z, p.y - EY, abs(p.x); haut = .052 + .35 * max(0, .03 - x) - .30 * max(0, x - .045); levre = (1 - lisse((x - .020) / .008)) * (1 - lisse((abs(dz - .072) - .007) / .004)); at.data[i_].value = lisse((dz - haut) / .012) * (1 - lisse((dz - .135) / .02)) * (1 - lisse((dy - .095) / .025)) * (1 - levre)
for sl in h.material_slots:      # peau : grain, barbe rasée, visage noirci du commando
    n, l = nodes(sl.material)
    for b in [x for x in n if x.type == 'BSDF_PRINCIPLED']:
        i = b.inputs['Base Color']
        if not i.links: continue
        b.inputs['Roughness'].default_value = .5; tc = n.new('ShaderNodeTexCoord'); s = i.links[0].from_socket
        def couche(src, coul, f, ech, p0, p1, att=None):
            q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = ech; q.inputs['Detail'].default_value = 5; l.new(tc.outputs['Object'], q.inputs['Vector']); g = n.new('ShaderNodeMapRange'); g.inputs['From Min'].default_value = p0; g.inputs['From Max'].default_value = p1; g.inputs['To Max'].default_value = f; l.new(q.outputs[0], g.inputs[0]); k = g.outputs[0]
            if att: a_ = n.new('ShaderNodeAttribute'); a_.attribute_name = att; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(k, mu.inputs[0]); l.new(a_.outputs['Fac'], mu.inputs[1]); k = mu.outputs[0]
            m_ = n.new('ShaderNodeMixRGB'); l.new(k, m_.inputs[0]); l.new(src, m_.inputs[1]); m_.inputs[2].default_value = (*coul, 1); return m_.outputs[0]
        s = couche(s, (.055, .038, .03), .40, 330, .30, .58, 'barbe')
        if who == 'commando': s = couche(s, (.018, .016, .012), .85, 16, .44, .56)
        l.new(s, i)
    relief(sl.material, [(260, (1, 1, 1), .0007, 0)])
def poids(o, src, rigide=None):      # copie les poids des sommets voisins de src
    from mathutils.kdtree import KDTree
    kd = KDTree(len(src.data.vertices)); PV = pos if src is h else [src.matrix_world @ v.co for v in src.data.vertices]
    for i, p in enumerate(PV[:len(src.data.vertices)]): kd.insert(p, i)
    kd.balance(); gs = {}
    for v in o.data.vertices:
        _, i, _ = kd.find(rigide or (o.matrix_world @ v.co))
        for g in src.data.vertices[i].groups:
            nm = src.vertex_groups[g.group].name
            if nm in rig.data.bones: gs[nm] = gs.get(nm) or o.vertex_groups.new(name=nm); gs[nm].add([v.index], g.weight, 'REPLACE')
    a = o.modifiers.new('a', 'ARMATURE'); a.object = rig; o.parent = rig
def follow(o, bone='head'): g = o.vertex_groups.new(name=bone); g.add(range(len(o.data.vertices)), 1, 'REPLACE'); a = o.modifiers.new('a', 'ARMATURE'); a.object = rig; o.parent = rig
def fige(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH'); return bpy.context.object
top = max(p.z for p in pos[:13380]); tete = [p for p in pos[:13380] if p.z > EZ + .02]; cx = sum(p.x for p in tete) / len(tete); cy = (min(p.y for p in tete) + max(p.y for p in tete)) / 2
if who == 'nageur':      # caleçon de bain en laine, taillé dans le corps
    zh, zb = J('pelvis').z + .075, J('thigh_l').z - .13; bm = bmesh.new(); V = {}; me = bpy.data.meshes.new('maillot')
    for f in h.data.polygons:
        if max(f.vertices) < 13380 and all(zb < pos[i].z < zh and abs(pos[i].x) < .30 for i in f.vertices):
            for i in f.vertices:
                if i not in V: V[i] = bm.verts.new(pos[i])
            try: bm.faces.new([V[i] for i in f.vertices])
            except ValueError: pass
    bm.normal_update(); no = {v: v.normal.copy() for v in bm.verts}
    for v in bm.verts:
        v.co += no[v] * .009
        if v.is_boundary: v.co.z = zh if v.co.z > (zh + zb) / 2 else zb
    for k in range(5): bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    for v in bm.verts: v.co += no[v] * .004
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('maillot', me); bpy.context.scene.collection.objects.link(o); add(o, mat('laine', (.012, .02, .06), (.03, .05, .13), 40, .9, 0, .5)); poids(o, h)
    q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 1; q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .004
if who == 'macrae':      # lunettes rondes
    G = mat('monture', (.02, .012, .006), (.05, .03, .015), 9, .3, 0, 0)
    for sx in (-1, 1):
        xs = [p.x for p in ew if p.x * sx > 0]; ex = (min(xs) + max(xs)) / 2; bpy.ops.mesh.primitive_torus_add(location=(ex, EY - .012, EZ - .002), rotation=(math.radians(88), 0, 0), major_radius=.022, minor_radius=.0017, major_segments=40, minor_segments=8); follow(add(bpy.context.object, G)); follow(fige(curve([(ex + sx * .022, EY - .012, EZ), (ex + sx * .031, EY + .01, EZ), (ex + sx * .036, EY + .085, EZ - .002)], .0014, G)))
    follow(fige(curve([(-.010, EY - .013, EZ), (0, EY - .017, EZ + .004), (.010, EY - .013, EZ)], .0014, G)))
if who in ('clarke', 'vendeur'):      # moustache, posée sur la lèvre
    bv = BVHTree.FromPolygons(pos[:13380], [tuple(f.vertices) for f in h.data.polygons if max(f.vertices) < 13380]); Mo = mat('moustache', tuple(x * .5 for x in C['haircol']), tuple(x * 1.5 for x in C['haircol']), 160, .8, 0, .8, (1, 1, 6)); rnd = random.Random(3); L = []; zm = EZ - (.058 if who == 'clarke' else .060)
    for k in range(420):
        x = rnd.uniform(-1, 1); xx = x * (.031 if who == 'clarke' else .024); z = zm - .006 * abs(x) ** 1.5 + rnd.uniform(-.004, .005) * (1 - .5 * abs(x)); q = bv.ray_cast(Vector((xx, EY - .2, z)), Vector((0, 1, 0)))[0]
        if q: L.append(curve([q + Vector((0, .001, 0)), q + Vector((x * .003, -.004, -.003)), q + Vector((x * .008, -.0045, -.009 - .003 * abs(x)))], .0006, Mo))
    for o in L: o.data.bevel_resolution = 0; o.data.resolution_u = 3
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.convert(target='MESH'); o = join(L, 'moustache'); follow(o)
if who == 'vendeur':      # tablier droit, attaché à la taille
    PV = [suit.matrix_world @ v.co for v in suit.data.vertices]; bm = bmesh.new(); z0, z1, zt = J('calf_l').z + .06, J('spine_01').z + .02, J('spine_03').z + .10; R = []; av = lambda z: min([p.y for p in PV if abs(p.z - z) < .03 and abs(p.x) < .14] or [0]); ym = min(av(z1 - .02 * k) for k in range(8)); gr = {}
    for k in range(25):
        z = z0 + (zt - z0) * k / 24; w = .20 if z < z1 else .20 - .08 * lisse((z - z1) / .05); y0 = ym if z < z1 else av(z); row = []
        for j in range(15): u = j / 14 * 2 - 1; v = bm.verts.new((u * w, y0 - .012 + .10 * (u * w / .2) ** 2 + .010 * math.sin(u * 9 + 2) * max(0, (z1 - z) / .5), z)); row.append(v)
        R.append(row)
    for a, b_ in zip(R, R[1:]):
        for j in range(14): bm.faces.new((a[j], a[j + 1], b_[j + 1], b_[j]))
    me = bpy.data.meshes.new('tablier'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('tablier', me); bpy.context.scene.collection.objects.link(o); add(o, mat('tablier', (.07, .13, .085), (.12, .21, .14), 60, .95, 0, .25)); ga, gb = o.vertex_groups.new(name='pelvis'), o.vertex_groups.new(name='spine_02')
    for v in o.data.vertices: q = lisse((v.co.z - z1 + .05) / .25); ga.add([v.index], 1 - q, 'REPLACE'); gb.add([v.index], q, 'REPLACE')
    q = o.modifiers.new('a', 'ARMATURE'); q.object = rig; o.parent = rig; q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .004
if who == 'commando':      # bonnet de laine
    bm = bmesh.new(); rows = []; N_ = 48; rx = max(abs(p.x - cx) for p in tete); ry = max(abs(p.y - cy) for p in tete); zb = EZ + .035
    for k, (u, s_) in enumerate(((0, 1.09), (.10, 1.12), (.20, 1.11), (.24, 1.07), (.45, 1.05), (.65, .95), (.82, .75), (.94, .45), (1, .03))):
        rows.append([bm.verts.new((cx + rx * s_ * math.cos(a), cy + ry * s_ * math.sin(a), zb + u * (top + .022 - zb) + .012 * math.sin(a) * (1 - u))) for a in [2 * math.pi * i / N_ for i in range(N_)]])
    for a, b_ in zip(rows, rows[1:]):
        for i in range(N_): bm.faces.new((a[i], a[(i + 1) % N_], b_[(i + 1) % N_], b_[i]))
    me = bpy.data.meshes.new('bonnet'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('bonnet', me); bpy.context.scene.collection.objects.link(o); add(o, mat('tricot', (.012, .014, .012), (.05, .055, .045), 90, 1, 0, 1, (3, 3, .5))); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .006; follow(o); q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 1
    bm = bmesh.new(); bm.from_mesh(hair.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if (hair.matrix_world @ v.co).z > zb + .01], context='VERTS'); bm.to_mesh(hair.data); bm.free()
# membres pilotés par cibles (mêmes noms que persos.py)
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
bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{who}.blend'); print('OK', who, 'taille', round(top, 2), 'yeux', round(EZ, 3))
