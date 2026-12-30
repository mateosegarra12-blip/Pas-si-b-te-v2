"""Outils communs du style « Ruse de guerre » : matières, formes, objets, lumière, rendu."""
import bpy, bmesh, math, random, os, time, warnings
from mathutils import Vector, Matrix
warnings.filterwarnings('ignore')
S = None
def reset():
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; return S
def nodes(m): return m.node_tree.nodes, m.node_tree.links
def bsdf(m): return next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
def mat(name, c1, c2, scale=6, rough=.8, metal=0, bump=.4, stretch=(1, 1, 1), coord='Object'):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = nodes(m); b = bsdf(m)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch
    t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 8; t.inputs['Roughness'].default_value = .65
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .35; e[1].position = .68; e[0].color = (*c1, 1); e[1].color = (*c2, 1)
    l.new(tc.outputs[coord], mp.inputs[0]); l.new(mp.outputs[0], t.inputs['Vector']); l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    if bump:
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .02
        l.new(t.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal'])
    return m
def M(k):
    d = dict(
        earth=((.13, .07, .035), (.42, .26, .14), 3, .95, 0, .9), sack=((.30, .22, .12), (.55, .43, .26), 30, .95, 0, .5),
        wood=((.10, .035, .012), (.34, .14, .05), 4, .42, 0, .15, (9, 1, 9)), plank=((.13, .08, .045), (.38, .26, .15), 4, .8, 0, .5, (1, 8, 8)),
        plankv=((.13, .08, .045), (.38, .26, .15), 4, .8, 0, .5, (8, 8, 1)), steel=((.03, .03, .035), (.10, .10, .11), 12, .32, .9, .05),
        brass=((.55, .33, .08), (.8, .55, .2), 5, .25, 1, .03), tin=((.30, .30, .29), (.62, .61, .57), 7, .33, .95, .08),
        tinr=((.30, .12, .045), (.60, .50, .38), 5, .45, .7, .15), rope=((.45, .33, .17), (.75, .60, .38), 60, .95, 0, .6),
        grass=((.10, .11, .03), (.35, .31, .10), 2, .9, 0, 0), blanket=((.10, .085, .07), (.23, .19, .155), 14, 1, 0, .9),
        leather=((.09, .04, .018), (.24, .12, .055), 9, .5, 0, .2), web=((.22, .17, .09), (.42, .34, .2), 50, .95, 0, .4),
        felt=((.16, .125, .065), (.30, .24, .13), 45, .95, 0, .35), kaba=((.17, .15, .09), (.36, .31, .19), 25, .95, 0, .4),
        scrub=((.05, .06, .02), (.20, .19, .07), 3, .95, 0, .8), boat=((.05, .055, .06), (.16, .17, .18), 5, .7, 0, .2))
    return mat(k, *d[k])
def water_mat():
    if 'eau' in bpy.data.materials: return bpy.data.materials['eau']
    m = bpy.data.materials.new('eau'); m.use_nodes = True; b = bsdf(m)
    b.inputs['Base Color'].default_value = (.40, .72, .90, 1); b.inputs['Roughness'].default_value = .03; b.inputs['Transmission Weight'].default_value = .6; b.inputs['IOR'].default_value = 1.33; return m
def sea_mat():
    m = bpy.data.materials.new('mer'); m.use_nodes = True; n, l = nodes(m); b = bsdf(m)
    b.inputs['Base Color'].default_value = (.012, .09, .13, 1); b.inputs['Roughness'].default_value = .12
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.name = 'VAGUE'; t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.4; t.inputs['Detail'].default_value = 6
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .6; bu.inputs['Distance'].default_value = .25
    l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs['Vector']); l.new(t.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal']); return m
def add(o, m, smooth=True, bev=0):
    o.data.materials.clear(); o.data.materials.append(m)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o
def empty(name, p=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(o); o.location = p; o.parent = parent; return o
def box(p, s, m, rot=(0, 0, 0), bev=.01, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); add(o, m, False, bev); o.parent = parent; return o
def cyl(a, b, r, m, v=32, r2=None, parent=None):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=d.length, location=(a + b) / 2, rotation=d.to_track_quat('Z', 'Y').to_euler()); o = bpy.context.object
    for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
    o.data.materials.append(m); o.parent = parent; return o
def ball(p, r, m, parent=None, seg=24, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=seg, ring_count=seg // 2); o = bpy.context.object; o.scale = scale; add(o, m); o.parent = parent; return o
def curve(pts, r, m, name='c', parent=None):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 2; s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); o.parent = parent; setcurve(o, pts); return o
def setcurve(o, pts):
    for q, p in zip(o.data.splines[0].bezier_points, pts): q.co = p; q.handle_left_type = q.handle_right_type = 'AUTO'
def disp(o, st, sc, lv, rond=False):
    q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = lv; q.subdivision_type = 'CATMULL_CLARK' if rond else 'SIMPLE'
    t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = sc; t.noise_depth = 4; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = st; d.texture_coords = 'GLOBAL'
def bag(x, y, z, rz=0, s=1, lv=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=(random.uniform(-.06, .06), random.uniform(-.05, .05), rz)); o = bpy.context.object; o.scale = (.56 * s, .30 * s, .17 * s)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); add(o, M('sack')); q = o.modifiers.new('b', 'BEVEL'); q.width = .05; q.segments = 2; disp(o, .05, .13, lv, True); return o
def rifle(name='FUSIL', parent=None):
    """Fusil : canon vers +Y, origine au boîtier. Renvoie le parent ; la détente s'appelle <name>_DET."""
    e = empty(name, parent=parent); w, st, br = M('wood'), M('steel'), M('brass'); k = dict(parent=e)
    box((0, -.42, -.055), (.045, .36, .115), w, (math.radians(8), 0, 0), .02, **k); box((0, -.18, -.02), (.038, .18, .055), w, (math.radians(14), 0, 0), .018, **k)
    box((0, .32, -.005), (.05, .95, .058), w, bev=.02, **k)
    cyl((0, .1, .032), (0, 1.02, .032), .013, st, **k)
    for a, b, r in ((.80, .83, .021), (.45, .48, .036)): cyl((0, a, .026), (0, b, .026), r, br, **k)
    box((0, -.02, .03), (.042, .26, .04), st, bev=.012, **k); box((0, .02, -.065), (.032, .11, .075), st, bev=.006, **k)
    cyl((.02, -.09, .035), (.075, -.10, .012), .007, st, **k); ball((.08, -.10, .008), .016, st, **k)
    box((0, .13, .062), (.018, .03, .035), st, bev=.004, **k); box((0, .98, .055), (.008, .02, .03), st, bev=.002, **k)
    curve([(0, -.02, -.05), (0, -.05, -.10), (0, -.12, -.10), (0, -.15, -.045)], .005, st, parent=e)
    t = empty(name + '_DET', (0, -.075, -.04), e); curve([(0, 0, 0), (0, -.016, -.02), (0, -.008, -.046)], .0055, st, parent=t)
    return e
def can(name, r, h, m, level, parent=None):
    """Boîte de conserve ouverte, origine au centre du fond. L'eau s'appelle <name>_EAU (échelle z = niveau)."""
    e = empty(name, parent=parent); o = cyl((0, 0, 0), (0, 0, h), r, m, 48, parent=e)
    bm = bmesh.new(); bm.from_mesh(o.data); top = max((f for f in bm.faces if len(f.verts) > 4), key=lambda f: (o.matrix_world @ f.calc_center_median()).z); bmesh.ops.delete(bm, geom=[top], context='FACES_ONLY'); bm.to_mesh(o.data); bm.free()
    q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .004
    for k in (0, .33, .66, 1):
        bpy.ops.mesh.primitive_torus_add(location=(0, 0, h * k), major_radius=r, minor_radius=.0045, major_segments=48); t = add(bpy.context.object, m); t.parent = e
    w = empty(name + '_EAU', (0, 0, .004), e); c = cyl((0, 0, 0), (0, 0, h), r - .004, water_mat(), 48, parent=w); w.scale = (1, 1, max(level, .001)); return e
def light(t, p, to, en, c, sz, name='l'):
    d = bpy.data.lights.new(name, t); d.energy = en; d.color = c
    if t == 'SUN': d.angle = sz
    elif t == 'POINT': d.shadow_soft_size = sz
    else: d.size = sz
    o = bpy.data.objects.new(name, d); bpy.context.scene.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(to) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
SKY = dict(  # horizon, milieu, zénith, force, soleil (couleur, énergie, direction), exposition
    jour=((1, .62, .33), (.62, .68, .66), (.12, .32, .50), .85, (1, .80, .56), 4.2, (-4, -3, 4.2), .45),
    nuit=((.10, .22, .38), (.030, .075, .17), (.006, .016, .05), .75, (.42, .63, 1), 1.55, (-3, -2.2, 4), 1.05),
    aube=((1, .50, .26), (.74, .55, .52), (.20, .30, .46), .8, (1, .62, .38), 3.4, (-5, 3.5, 2.2), .55))
def sky(kind, sun_dir=None):
    h, mi, z, f, sc, se, sd, ex = SKY[kind]; sc_ = bpy.context.scene
    wd = bpy.data.worlds.new('w'); sc_.world = wd; wd.use_nodes = True; n = wd.node_tree.nodes; l = wd.node_tree.links
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'], sp.inputs[0]); l.new(sp.outputs['Z'], r.inputs[0])
    e = r.color_ramp.elements; e[0].position = 0; e[0].color = (*h, 1); e[1].position = .55; e[1].color = (*z, 1); q = e.new(.16); q.color = (*mi, 1)
    bg = next(x for x in n if x.type == 'BACKGROUND')
    if kind == 'nuit':
        v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 95; l.new(tc.outputs['Generated'], v.inputs['Vector']); st = n.new('ShaderNodeValToRGB'); st.color_ramp.elements[0].position = .035; st.color_ramp.elements[0].color = (1, 1, 1, 1); st.color_ramp.elements[1].position = .075; st.color_ramp.elements[1].color = (0, 0, 0, 1); l.new(v.outputs['Distance'], st.inputs[0])
        ad = n.new('ShaderNodeMixRGB'); ad.blend_type = 'ADD'; ad.inputs[0].default_value = .9; l.new(r.outputs[0], ad.inputs[1]); l.new(st.outputs[0], ad.inputs[2]); l.new(ad.outputs[0], bg.inputs[0])
    else: l.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = f
    sc_.view_settings.view_transform = 'AgX'
    try: sc_.view_settings.look = 'AgX - Medium High Contrast'
    except Exception: pass
    sc_.view_settings.exposure = ex; return light('SUN', sun_dir or sd, (0, 0, 0), se, sc, .03, 'SOLEIL')
def camera():
    c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; return o
def look(cam, p, t, lens=35, f=0, roll=0):
    p, t = Vector(p), Vector(t); cam.location = p; q = (t - p).to_track_quat('-Z', 'Y'); cam.rotation_euler = (q.to_matrix() @ Matrix.Rotation(math.radians(roll), 3, 'Z')).to_euler(); cam.data.lens = lens
    cam.data.dof.use_dof = f > 0
    if f: cam.data.dof.aperture_fstop = f; cam.data.dof.focus_distance = (t - p).length
def setup(W, H, spp, bounces=4):
    import addon_utils; addon_utils.enable('cycles'); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.samples = spp; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_quality = 'FAST' if spp < 9 else 'BALANCED'
    if os.environ.get('RUSE_GPU'): carte(s)
    c.max_bounces = bounces; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 3; c.transparent_max_bounces = 18; c.caustics_reflective = c.caustics_refractive = False; c.seed = 3
    c.sample_clamp_indirect = 3; s.render.use_persistent_data = True; s.render.resolution_x = W; s.render.resolution_y = H; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 95
def carte(s):
    """Calcule sur la carte graphique si RUSE_GPU vaut OPTIX, CUDA, HIP ou ONEAPI."""
    k = os.environ['RUSE_GPU']; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = k; p.refresh_devices(); ok = 0
    for d in p.devices: d.use = d.type == k; ok += d.use
    if not ok: raise SystemExit('PAS DE CARTE ' + k)
    s.cycles.device = 'GPU'; s.cycles.denoising_use_gpu = True; print('CARTE', [d.name for d in p.devices if d.use], flush=True)
def bake_all():
    """Fige tous les modificateurs : gros gain de temps à chaque image."""
    for o in list(bpy.context.scene.objects):
        if o.type in ('MESH', 'CURVE') and (o.modifiers or o.type == 'CURVE') and not o.name.startswith('FIL'):
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH')
def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); bpy.context.object.name = name; return bpy.context.object
