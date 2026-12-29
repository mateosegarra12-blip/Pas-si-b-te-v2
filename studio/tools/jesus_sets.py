"""Décors 3D « maquette » de la série Jesus, rendus une seule fois puis réutilisés.
Usage : python3 -I tools/jesus_sets.py <decor> [--draft]
Sortie : public/jesus/sets/<decor>/{full,base}.jpg + o0..oN.png (morceaux qui s'effondrent / se construisent)
Repères : personnage = 3,5 unités de haut, placé en y=0 ; caméra en y=-8.9."""
import bpy, sys, math, os, random, json
from mathutils import Vector
R = random.Random(7)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'jesus', 'sets')
name = sys.argv[1]; DRAFT = '--draft' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
GROUPS = {}          # morceaux du décor : nom -> objets
cur = [None]
def group(n): cur[0] = n; GROUPS.setdefault(n, [])
def reg(o):
    if cur[0]: GROUPS[cur[0]].append(o)
    return o

# ---------- matières papier / carton ----------
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(((v+.055)/1.055)**2.4 if v > .04 else v/12.92 for v in c)+(1,)
MATS = {}
def mat(col, tex=None, col2=None, scale=1.0, emit=0, bump=.25, metal=0, rough=.85):
    k = (col, tex, col2, scale, emit, bump, metal, rough)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    tc = N.new('ShaderNodeTexCoord'); src = tc.outputs['Object']
    ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.6; ns.inputs['Detail'].default_value = 6
    L.new(src, ns.inputs['Vector'])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
    mix.inputs[0].default_value = .55
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (.55, .5, .48, 1); ramp.color_ramp.elements[1].color = (1.15, 1.12, 1.08, 1)
    ramp.color_ramp.elements[0].position = .3; ramp.color_ramp.elements[1].position = .7
    L.new(ns.outputs[0], ramp.inputs[0]); L.new(ramp.outputs[0], mix.inputs[7])
    height = None
    if tex == 'brick':
        mp = N.new('ShaderNodeMapping'); L.new(src, mp.inputs[0])
        br = N.new('ShaderNodeTexBrick'); L.new(mp.outputs[0], br.inputs['Vector'])
        br.inputs['Color1'].default_value = lin(col); br.inputs['Color2'].default_value = lin(col2 or col)
        br.inputs['Mortar'].default_value = tuple(v*.35 for v in lin(col)[:3])+(1,)
        br.inputs['Scale'].default_value = scale; br.inputs['Mortar Size'].default_value = .022; br.inputs['Mortar Smooth'].default_value = .3
        m['wall'] = 1; m['mp'] = mp.name
        L.new(br.outputs['Color'], mix.inputs[6]); height = br.outputs['Fac']
    else: mix.inputs[6].default_value = lin(col)
    L.new(mix.outputs[2], b.inputs['Base Color'])
    fine = N.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 28; fine.inputs['Detail'].default_value = 3
    L.new(src, fine.inputs['Vector'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .03
    L.new(fine.outputs[0], bp.inputs['Height'])
    last = bp
    if height:
        b2 = N.new('ShaderNodeBump'); b2.invert = True; b2.inputs['Strength'].default_value = .8; b2.inputs['Distance'].default_value = .06
        L.new(height, b2.inputs['Height']); L.new(bp.outputs[0], b2.inputs['Normal']); last = b2
    L.new(last.outputs[0], b.inputs['Normal'])
    if emit:
        b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = emit
    MATS[k] = m; return m
def wallmap(m, axis='xz'):
    "oriente la texture de briques : xz = mur de face, yz = mur latéral, xy = sol"
    mp = m.node_tree.nodes[m['mp']]
    mp.inputs['Rotation'].default_value = {'xz': (math.radians(-90), 0, 0), 'yz': (math.radians(-90), 0, math.radians(-90)), 'xy': (0, 0, 0)}[axis]
    return m
GOLD = lambda: mat('#e8b64a', metal=.35, rough=.4)

# ---------- formes ----------
def bevel(o, w=.05, seg=2):
    if w:
        b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'
    return o
def box(x, y, z, sx, sy, sz, m, bv=.05, rot=(0, 0, 0)):
    "z = base de la boîte"
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z+sz/2), rotation=[math.radians(a) for a in rot]); o = bpy.context.object
    o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m); return reg(bevel(o, min(bv, sx/3, sy/3, sz/3)))
def cyl(x, y, z, r, h, m, r2=None, v=28, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=(x, y, z+h/2), rotation=[math.radians(a) for a in rot])
    o = bpy.context.object; o.data.materials.append(m); 
    if v > 8:
        for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4 or r2 == 0
    return reg(bevel(o, min(.04, r/4)))
def ball(x, y, z, r, m, s=(1, 1, 1), lump=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4 if lump else 3, radius=r, location=(x, y, z)); o = bpy.context.object
    o.scale = s; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    if lump:
        t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = r*.45
        d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = lump; d.texture_coords = 'GLOBAL'
    return reg(o)
def torus(x, y, z, R_, r, m, rot=(90, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R_, minor_radius=r, location=(x, y, z), rotation=[math.radians(a) for a in rot], major_segments=56, minor_segments=10)
    o = bpy.context.object; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return reg(o)
def poly(pts, y, th, m, bv=.03, face='xz', at=0):
    "contour 2D extrudé ; face xz (de face) ou yz (latéral, à x=at)"
    n = len(pts)
    f = (lambda p, d: (p[0], y+d, p[1])) if face == 'xz' else (lambda p, d: (at+d, y+p[0], p[1]))
    v = [f(p, 0) for p in pts]+[f(p, th) for p in pts]
    fc = [list(range(n)), list(range(2*n-1, n-1, -1))]+[[i, n+i, n+(i+1) % n, (i+1) % n] for i in range(n)]
    me = bpy.data.meshes.new('p'); me.from_pydata(v, [], fc); me.update()
    o = bpy.data.objects.new('p', me); sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
    me.materials.append(m); return reg(bevel(o, bv))
def arch(x, z, w, h, k=14, pointed=True):
    "contour de fenêtre/porte en ogive ou plein cintre"
    r = w/2; p = [(x-r, z), (x-r, z+h)]
    if pointed:
        for i in range(1, k): a = math.pi-i/k*math.pi/3; p.append((x+r+w*math.cos(a), z+h+w*math.sin(a)))
        p.append((x, z+h+w*math.sin(math.pi/3)))
        for i in range(k-1, 0, -1): a = i/k*math.pi/3; p.append((x-r+w*math.cos(a), z+h+w*math.sin(a)))
    else:
        for i in range(1, k): a = math.pi-i/k*math.pi; p.append((x+r*math.cos(a), z+h+r*math.sin(a)))
    return p+[(x+r, z+h), (x+r, z)]
def lamp(x, y, h=4.6):
    ir = mat('#2b3140', rough=.5)
    cyl(x, y, 0, .2, .35, ir); cyl(x, y, .3, .075, h, ir); cyl(x, y, h+.25, .16, .12, ir)
    cyl(x, y, h+.35, .2, .62, mat('#ffe2a0', emit=5), r2=.3, v=6); cyl(x, y, h+.95, .4, .34, ir, r2=.03, v=6)
def cloud(x, y, z, s, m):
    for i in range(5): ball(x+(i-2)*s*.75, y+R.uniform(-.2, .2), z+R.uniform(-.05, .12)*s, s*R.uniform(.55, .8), m, (1.5, .5, .42))
def tree(x, y, h, s, cols, m=None):
    cyl(x, y, 0, .2*s, h, mat('#7a4a2c'), r2=.12*s)
    for i in range(6): ball(x+R.uniform(-.75, .75)*s, y+R.uniform(-.4, .4)*s, h+R.uniform(-.2, 1.1)*s, s*R.uniform(.6, .9), mat(R.choice(cols)), lump=.35*s)
def floor(m, size=60): 
    c = cur[0]; cur[0] = None; box(0, 15, -.5, size, size+20, .5, m, 0); cur[0] = c
def bird(x, y):
    w = mat('#fff6e6'); ball(x, y, .2, .17, w, (1.3, .9, 1)); ball(x+.2, y, .4, .1, w); cyl(x+.3, y, .37, .03, .1, mat('#f0963c'), r2=0, rot=(0, 90, 0))
def sun(e, col, rot, ang=6): 
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = lin(col)[:3]; l.angle = math.radians(ang)
    o = bpy.data.objects.new('s', l); o.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(o)
def area(x, y, z, e, col, size, rot):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.color = lin(col)[:3]; l.size = size
    o = bpy.data.objects.new('a', l); o.location = (x, y, z); o.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(o)
def sky(top, bottom, e=1.0):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links
    bg = next(n for n in N if n.type == 'BACKGROUND'); bg.inputs[1].default_value = e
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); rp = N.new('ShaderNodeValToRGB')
    rp.color_ramp.elements[0].color = lin(bottom); rp.color_ramp.elements[1].color = lin(top); rp.color_ramp.elements[0].position = .02; rp.color_ramp.elements[1].position = .5
    L.new(tc.outputs['Generated'], sp.inputs[0]); L.new(sp.outputs[2], rp.inputs[0]); L.new(rp.outputs[0], bg.inputs[0])

# ---------- décors ----------
def park():
    sky('#5fc3c4', '#ffdf9e', .95); sun(4.2, '#ffd08a', (52, 0, -38))
    floor(mat('#8fae4a', bump=.6))
    c = cur[0]; box(0, 10, -.02, 4.4, 40, .06, wallmap(mat('#e2b98a', 'brick', '#cf9a6c', 1.1), 'xy'), .02)
    for s in (-1, 1): box(s*2.3, 10, 0, .22, 40, .14, mat('#c98a5c'))
    group('ciel'); cl = mat('#fff1dc', emit=.35)
    cloud(-5, 26, 13.5, 1.6, cl); cloud(4.6, 27, 16.5, 1.9, cl); cloud(-1.5, 28, 19.5, 1.3, cl)
    group('collines')
    for x, y, r, k in ((-8, 27, 7, '#7fa653'), (7, 29, 8.5, '#94b45a'), (0, 32, 8, '#a9c06b')): ball(x, y, -2.2, r, mat(k), (1.25, .5, .75))
    group('arbres_g'); G = ['#4f8f4c', '#6aa34e', '#8db852', '#3f8262']; tree(-4.3, 9, 2.6, 1.5, G); tree(-6.2, 14, 3.4, 1.7, G); tree(-2.9, 19, 2.6, 1.3, G)
    group('arbres_d'); A = ['#e0913a', '#f0b047', '#d9713a', '#8dae4e']; tree(4.6, 10.5, 3, 1.6, A); tree(6.6, 15, 3.6, 1.8, A); tree(3.1, 20, 2.6, 1.3, G)
    group('niche')      # la niche du chien, au centre
    rd = mat('#d8523f'); wd = mat('#f3d9ac')
    poly([(-1.35, 0), (1.35, 0), (1.35, 1.75), (0, 3.0), (-1.35, 1.75)], 5.2, 2.0, rd, .06)
    poly(arch(0, .05, 1.15, .75, pointed=False), 5.12, .14, mat('#3a2326'), .01); poly(arch(0, 0, 1.4, .85, pointed=False), 5.17, .1, wd, .02)
    for s in (-1, 1): box(s*.86, 6.15, 2.25, 2.35, 2.5, .16, mat('#2f8f8a'), .05, (0, s*42.8, 0))
    box(0, 5.05, 2.02, .95, .1, .34, wd, .03)
    bpy.ops.object.text_add(location=(0, 4.98, 2.1), rotation=(math.radians(90), 0, 0)); t = bpy.context.object; t.data.body = 'BELLO'; t.data.size = .27; t.data.align_x = 'CENTER'; t.data.extrude = .01; t.data.materials.append(mat('#7a3524')); reg(t)
    cyl(2.0, 4.6, 0, .42, .24, mat('#2f8f8a'), r2=.34); cyl(2.0, 4.6, .2, .3, .07, mat('#8a4f2c'))
    group('banc'); w = mat('#b9703e'); ir = mat('#2b3140')
    for i in range(3): box(-3.5, 5.0+i*.24, .85, 2.2, .2, .1, w, .03); box(-3.5, 5.72, 1.15+i*.3, 2.2, .1, .22, w, .03)
    for s in (-1, 1): box(-3.5+s*.9, 5.4, 0, .12, .8, .85, ir); box(-3.5+s*.9, 5.8, .8, .1, .1, 1.2, ir)
    group('lampes'); lamp(-2.75, 8, 4.8); lamp(2.75, 8, 4.8)
    group('cloture')
    for i in range(-14, 15):
        if abs(i) > 4: box(i*.55, 12.5, 0, .3, .1, 1.25, mat('#fff0d6'), .03)
    for s in (-1, 1): box(s*5.2, 12.6, .75, 5.4, .06, .14, mat('#fff0d6'))
    group('fleurs')
    for i in range(46):
        x = R.choice([-1, 1])*R.uniform(2.7, 5.5); y = R.uniform(.5, 7)
        if abs(x+3.5) < 1.4 and 4.4 < y < 6.4: continue
        ball(x, y, R.uniform(.16, .3), R.uniform(.07, .12), mat(R.choice(['#ff8a6b', '#ffd15c', '#fff3df', '#5fc3c4'])))
    bird(-2.4, 2.4); bird(2.8, 3.3)

SNOW = lambda: mat('#fffaf4', bump=.5)
def fachwerk(side, y, w, h, col):
    "maison à colombages, façade tournée vers la rue (x = side*3.4)"
    x = side*3.4; b = mat('#6e3f2a'); th = 2.4
    box(x+side*th/2, y+w/2, 0, th, w, h, mat(col), .04)
    f = x-side*.03
    poly([(0, h), (w, h), (w/2, h+w*.62)], y, side*.3, mat(col), .02, 'yz', x)
    L = math.hypot(w/2, w*.62); a = math.degrees(math.atan2(w*.62, w/2))
    for s in (-1, 1): box(x+side*1.0, y+w/2+s*w*.26, h+w*.31-.1, th+.7, L+.35, .16, mat(R.choice(['#c9553a', '#b9482f', '#2f8f8a'])), .04, (-s*a, 0, 0)); (WINTER and box(x+side*1.0, y+w/2+s*w*.24, h+w*.31+.07, th+.62, L*.94, .16, SNOW(), .07, (-s*a, 0, 0)))
    fl = int(h//2.3)
    for i in range(fl+1): box(f, y+w/2, min(h-.2, i*2.3+(.0 if i else 0)), .12, w, .2, b, .02)
    for k in range(4): box(f, y+.1+k*(w-.2)/3, 0, .12, .18, h, b, .02)
    for i in range(fl):
        for k in (0, 2): 
            yy = y+.1+(k+.5)*(w-.2)/3; box(f, yy, i*2.3+.2, .1, .15, 2.1, b, .02, ((24 if (i+k//2) % 2 else -24), 0, 0))
        yy = y+w/2; z = i*2.3+.7
        box(f-side*.03, yy, z-.1, .1, w/3-.18, 1.35, mat('#fff3df'), .03); box(f-side*.07, yy, z, .06, w/3-.36, 1.12, mat('#ffd27a', emit=1.6 if R.random() < .7 else .3), .02)
        box(f-side*.12, yy, z+.5, .04, w/3-.3, .06, b, 0); box(f-side*.12, yy, z, .04, .06, 1.1, b, 0)
        if i: 
            box(f-side*.2, yy, z-.32, .3, w/3, .22, mat('#a85a34'))
            for q in range(5): ball(f-side*.22, yy+(q-2)*w/17, z-.05, .12, mat(R.choice(['#ff6f5e', '#ffd15c', '#ff9fb0'])))
    return y+w
WINTER = name == 'altstadt_winter'
def altstadt():
    sky('#5fa9cf' if WINTER else '#55b9c4', '#ffd9a8' if WINTER else '#ffd38c', 1.0); sun(3.6, '#ffc67a', (48, 0, 28)); 
    m = mat('#f3eee6', bump=.7) if WINTER else wallmap(mat('#d9a878', 'brick', '#b98360', 1.5), 'xy'); floor(m)
    if WINTER: box(0, 14, -.02, 3.2, 40, .05, wallmap(mat('#d9b08c', 'brick', '#bd9070', 1.4), 'xy'), .02)
    group('ciel'); cl = mat('#fff1dc', emit=.35); cloud(-3, 40, 18, 1.8, cl); cloud(3.5, 42, 23, 2.2, cl); cloud(0, 44, 29, 1.6, cl)
    C = ['#f7e3b8', '#f0b98d', '#e9d08a', '#8fc4b4', '#f3a98a', '#fbead0']
    for s, n in ((-1, 'g'), (1, 'd')):
        y = 2.0
        for i in range(6):
            group(f'maisons_{n}{i//2}'); w = R.uniform(3.2, 3.9); y = fachwerk(s, y, w, R.choice([4.6, 6.9, 6.9]), C[(i*2+(s > 0)) % 6])+.08
    group('eglise'); st = mat('#f2d9a8'); y = 27
    box(0, y, 0, 3.6, 3, 9, st); 
    cyl(0, y, 9, 2.7, 7, mat('#2f8f8a'), r2=.02, v=4, rot=(0, 0, 45)); box(0, y, 15.7, .14, .14, 1.6, GOLD()); box(0, y-.02, 16.5, .8, .15, .14, GOLD())
    poly(arch(0, 0, 1.6, 2.2), y-1.6, .12, mat('#7a3524')); poly(arch(0, 6.6, .9, 1), y-1.6, .12, mat('#4a2a26')); torus(0, y-1.55, 5.2, .75, .1, GOLD()); cyl(0, y-1.5, 4.5, .7, .1, mat('#fff7e6', emit=.6), rot=(90, 0, 0)).location.z = 5.2
    group('lampes')
    for yy in (4.5, 12): lamp(-2.65, yy, 4.4); lamp(2.65, yy, 4.4)
    group('fanions')
    for yy, z in ((9, 8.4), (16, 9.2)):
        for i in range(13):
            x = -3.3+i*.55; zz = z-1.0*(1-((i-6)/6)**2); poly([(x-.2, zz), (x+.2, zz), (x, zz-.5)], yy, .03, mat(['#d8523f', '#ffd15c', '#2f8f8a'][i % 3]), 0)
    group('devant')
    if WINTER:
        for s in (-1, 1): tanne(s*2.75, 3.4, 2.6, .8)
    else:
     for s in (-1, 1): cyl(s*2.5, 2.4, 0, .42, .6, mat('#b5603a'), r2=.52); [ball(s*2.5+R.uniform(-.3, .3), 2.4+R.uniform(-.2, .2), .85+R.uniform(0, .3), .3, mat('#5e9a50'), lump=.12) for _ in range(5)]; [ball(s*2.5+R.uniform(-.4, .4), 2.1, .9+R.uniform(0, .45), .1, mat('#ff8a6b')) for _ in range(6)]
    bird(-1.6, 3.6); bird(1.9, 5)

def kirche():
    sky('#ffe0a8', '#ffcf8a', .55); area(0, 3, 13, 900, '#ffd79a', 7, (0, 0, 0)); area(-4, -5, 9, 420, '#ffcf96', 4, (55, 0, -35)); area(0, 13, 6, 260, '#7fd6d0', 4, (-80, 0, 0))
    floor(wallmap(mat('#e6bf90', 'brick', '#c99468', .8), 'xy'))
    box(0, 6, -.02, 2.7, 28, .07, mat('#1f7f86'), .02)
    for s in (-1, 1): box(s*1.22, 6, .0, .12, 28, .07, GOLD(), .01)
    group('mur'); W = wallmap(mat('#f2c596', 'brick', '#dba377', .85), 'xz'); box(0, 17.5, 0, 16, .8, 22, W, 0)
    group('rosace'); g = GOLD(); y = 17
    cyl(0, y, 9.3, 2.35, .15, mat('#ffe9b0', emit=1.6), rot=(90, 0, 0)).location.z = 11.3
    for r_, t in ((2.45, .22), (1.55, .09), (.62, .1)): torus(0, y-.15, 11.3, r_, t, g)
    pal = ['#e4573f', '#ffc14d', '#2aa39c', '#3d79c2']
    for i in range(12):
        a = i*math.pi/6; ball(1.98*math.cos(a), y-.12, 11.3+1.98*math.sin(a), .33, mat(pal[i % 4], emit=1.1), (1, .25, 1)); ball(1.08*math.cos(a+.26), y-.12, 11.3+1.08*math.sin(a+.26), .25, mat(pal[(i+1) % 4], emit=1.1), (1, .25, 1))
        box(1.1*math.cos(a), y-.18, 11.3+1.1*math.sin(a)-.9, .06, .08, 1.8, g, 0, (0, 90-math.degrees(a), 0))
    group('vitraux')
    for s in (-1, 1):
        x = s*3.25; poly(arch(x, 4.2, 1.5, 3), y-.05, .2, g, .03); poly(arch(x, 4.35, 1.25, 2.9), y-.12, .1, mat('#ffdf9a', emit=1.3), 0)
        for i in range(5):
            for k in (-1, 1): box(x+k*.3, y-.17, 4.45+i*.68, .5, .06, .58, mat(pal[(i+(k > 0)*2+(s > 0)) % 4], emit=.9), .02)
    group('autel'); st = mat('#fff0d8'); 
    for i in range(3): box(0, 15-i*.0, i*.28, 6.4-i*1.1, 3.4-i*.7, .28, mat('#d9a878'))
    box(0, 15, .84, 3, 1.1, 1.35, st); box(0, 15, 2.15, 3.3, 1.3, .16, g); box(0, 14.42, .9, 1.2, .05, 1.2, mat('#d8523f'), .02)
    box(0, 15.2, 2.3, .26, .22, 3.6, g); box(0, 15.17, 4.7, 1.8, .24, .26, g)
    for s in (-1, 1):
        for k in (1.0, 1.4): cyl(s*k, 14.9, 2.3, .07, .55, st); ball(s*k, 14.9, 2.98, .09, mat('#ffb84d', emit=14), (1, 1, 1.7))
    for s, n in ((-1, 'g'), (1, 'd')):
        for i, yy in enumerate((3.6, 8.2, 12.8)):
            group(f'col_{n}{i}'); x = s*3.35; c = mat('#f6dcb2')
            box(x, yy, 0, 1.25, 1.25, .5, c); cyl(x, yy, .5, .46, 8.4, c, r2=.42); torus(x, yy, .62, .46, .1, g, (0, 0, 0)); cyl(x, yy, 8.7, .45, .7, g, r2=.72); box(x, yy, 9.4, 1.5, 1.5, .3, c)
            for q in range(9):     # nervures de la voûte
                a = q/8*math.pi/2; box(s*3.35*math.cos(a), yy+(q%2)*.04, 9.7+4.6*math.sin(a)-.25, .42+(q%2)*.05, .42+(q%2)*.03, 1.25, c, .05, (0, -s*(a*57.3)*.9, 0))
        group(f'bancs_{n}')
        for yy in (4.6, 6.6, 9.2, 11): 
            x = s*2.55; w = mat('#9a5a34'); box(x, yy, .7, 1.7, .6, .1, w); box(x, yy+.32, .7, 1.7, .1, .95, w); [box(x+k*.75, yy+.1, 0, .12, .6, .75, w) for k in (-1, 1)]
    group('bougies')
    for s in (-1, 1):
        cyl(s*2.35, 2.2, 0, .32, .12, g); cyl(s*2.35, 2.2, .1, .06, 1.7, g); cyl(s*2.35, 2.2, 1.75, .3, .1, g)
        for k in (-.17, 0, .17): cyl(s*2.35+k, 2.2, 1.85, .06, .4+.15*(k == 0), st); ball(s*2.35+k, 2.2, 2.4+.15*(k == 0), .07, mat('#ffb84d', emit=14), (1, 1, 1.8))

def tanne(x, y, h, w, deko=True):
    "sapin de Noël : étages, neige, boules, guirlande lumineuse et étoile"
    cyl(x, y, 0, .28*w, .9, mat('#7a4a2c'))
    n = 5
    for i in range(n):
        z = .7+i*(h-1)/n; r = w*(1-i/n*.78); cyl(x, y, z, r, (h-1)/n*1.75, mat(['#2f7a55', '#378a5c'][i % 2]), r2=r*.12, v=18)
        if deko:
            m = (11 if w > 1 else 7)-i
            for k in range(m):
                a = k/m*2*math.pi+i*.7
                if math.sin(a) > .35: continue
                ball(x+r*.97*math.cos(a), y+r*.97*math.sin(a), z+.06, .15*min(1, w*.8), mat(['#e2473c', '#f6c14a', '#fff3dd', '#2aa39c'][(k+i) % 4], rough=.3)); 
                ball(x+r*.74*math.cos(a+.3), y+r*.74*math.sin(a+.3), z+.5, .075, mat('#ffe08a', emit=9))
    if deko: stern(x, y, h+.62*min(1, w), .55*min(1, w*.8))
def stern(x, y, z, r, e=3.5):
    p = [(x+(r if k % 2 == 0 else r*.45)*math.cos(math.pi/2+k*math.pi/5), z+(r if k % 2 == 0 else r*.45)*math.sin(math.pi/2+k*math.pi/5)) for k in range(10)]; poly(p, y-.08, .16, mat('#ffcf4a', emit=e), .02)
def geschenk(x, y, s, c, b, z=0):
    box(x, y, z, s, s*.9, s*.8, mat(c), .05); box(x, y, z-.0, s*.2, s*.93, s*.83, mat(b), .02); box(x, y, z, s*1.03, s*.2, s*.83, mat(b), .02)
    for k in (-1, 1): torus(x+k*s*.17, y, z+s*.95, s*.17, s*.055, mat(b), (90, 0, k*20))
def kette(x0, x1, y, z, n=15, sag=.9):
    for i in range(n+1):
        t = i/n; ball(x0+(x1-x0)*t, y, z-sag*4*t*(1-t), .1, mat(['#ffdf8a', '#ff8a5e', '#8ff0dc'][i % 3], emit=8))
def bude(side, y, c, n):
    x = side*3.7; w = mat('#a8683a'); d = mat('#7d4727')
    box(x, y, 0, 2.5, 2.6, 1.3, w); box(x, y, 1.3, 2.8, 2.9, .14, d)
    for sx in (-1, 1):
        for sy in (-1, 1): box(x+sx*1.15, y+sy*1.2, 1.3, .16, .16, 2.1, d)
    box(x+side*.9, y, 1.4, .1, 2.5, 2.0, mat('#ffd694', emit=.9))
    for k in range(8):
        cc = mat(c if k % 2 else '#fff3dd'); box(x-side*.1, y-1.4+k*.4+.0, 3.45, 3.3, .4, .13, cc, .02, (0, side*16, 0)); cyl(x-side*1.68, y-1.4+k*.4, 2.78, .2, .1, cc, rot=(0, 90, 0))
    box(x+side*.05, y, 3.62, 3.1, 3.15, .16, SNOW(), .07, (0, side*16, 0))
    for k in range(5):
        yy = y-1.0+k*.5
        if n % 3 == 0: ball(x-side*1.2, yy, 2.45, .24, mat(['#8a4a26', '#c4703a'][k % 2]), (.35, 1, 1.05)); ball(x-side*1.3, yy, 2.45, .07, mat('#fff3dd'))
        elif n % 3 == 1: cyl(x-side*.85, yy, 1.44, .15, .34, mat(['#e2473c', '#2aa39c'][k % 2])); torus(x-side*.85, yy-.18, 1.62, .1, .03, mat('#fff3dd'), (0, 90, 0))
        else: ball(x-side*.85, yy, 1.68, .22, mat(['#e2473c', '#f6c14a', '#2aa39c'][k % 3], rough=.25))
        ball(x-side*1.72, yy, 2.68, .075, mat('#ffe08a', emit=10))
def weihnachtsmarkt():
    sky('#4f9bd0', '#ffd49a', 1.15); sun(3.6, '#ffd6a0', (50, 0, 30)); area(0, 1, 8, 560, '#ffc680', 6, (0, 0, 0))
    floor(SNOW()); box(0, 12, -.02, 3.9, 44, .05, wallmap(mat('#dcb48e', 'brick', '#bf9270', 1.3), 'xy'), .02)
    group('ciel'); cl = mat('#ffeadb', emit=.35); cloud(-4, 34, 17, 1.8, cl); cloud(4.6, 36, 21, 2.1, cl); cloud(-.5, 38, 26, 1.6, cl)
    group('maisons')
    for i, x in enumerate((-8.4, -5, 5, 8.4)):
        h = [7, 6, 6.4, 7.4][i]; box(x, 26, 0, 3.3, 3, h, mat(['#f3b98f', '#f7e3b8', '#9cc9bb', '#f0a98a'][i])); poly([(x-1.8, h), (x+1.8, h), (x, h+2.4)], 24.4, 3.2, mat('#b9482f')); poly([(x-1.4, h+.75), (x+1.4, h+.75), (x, h+2.6)], 24.3, 3.3, SNOW(), .08)
        for a in (-.8, .8):
            for z in (1.6, 3.9): box(x+a, 24.45, z, .75, .1, 1.1, mat('#ffd27a', emit=1.6)); box(x+a, 24.38, z+.5, .8, .06, .07, mat('#6e3f2a'))
    group('sapin'); tanne(0, 12.5, 9.2, 2.55)
    for i, (x, y, s, c, b) in enumerate(((-1.5, 10.2, .8, '#e2473c', '#f6c14a'), (1.5, 10, .95, '#2aa39c', '#fff3dd'), (.65, 9.5, .6, '#f6c14a', '#e2473c'), (-.6, 9.6, .65, '#fff3dd', '#2aa39c'))): geschenk(x, y, s, c, b)
    for s, n in ((-1, 'g'), (1, 'd')):
        for i, y in enumerate((3.4, 7.4, 11.4)): group(f'bude_{n}{i}'); bude(s, y, ['#d8523f', '#2a9a8e', '#e0a030'][(i+(s > 0)) % 3], i+(s > 0))
    group('lichter'); kette(-3.6, 3.6, 3.0, 8.0); kette(-3.8, 3.8, 7.5, 8.8); kette(-3.9, 3.9, 11, 10.8)
    group('lampes'); lamp(-2.2, 9.5, 4.3); lamp(2.2, 9.5, 4.3)
    group('schneemann')
    for z, r in ((.42, .5), (1.1, .37), (1.62, .26)): ball(2.35, 1.9, z, r, SNOW())
    cyl(2.35, 1.6, 1.6, .05, .28, mat('#f08a3c'), r2=0, rot=(90, 0, 0)); [ball(2.35+k*.09, 1.66, 1.7, .035, mat('#22181a')) for k in (-1, 1)]; cyl(2.35, 1.9, 1.83, .3, .05, mat('#22252f')); cyl(2.35, 1.9, 1.85, .19, .32, mat('#22252f')); torus(2.35, 1.9, 1.38, .27, .075, mat('#e2473c'), (0, 0, 0))
def wohnzimmer():
    sky('#ffe3bd', '#ffd9a0', .75); area(0, 0, 10, 520, '#ffdcaa', 7, (0, 0, 0)); area(-1, -5, 7, 260, '#ffd29a', 5, (55, 0, -10))
    floor(wallmap(mat('#c98a56', 'brick', '#b57645', .62), 'xy'))
    group('mur'); box(0, 11, 0, 16, .4, 20, mat('#2f8f8a')); [box(x*.9, 10.78, 2.6, .34, .04, 18, mat('#38a099'), 0) for x in range(-8, 9)]; box(0, 10.7, 0, 16, .2, 2.5, mat('#fff0d8')); box(0, 10.62, 2.5, 16, .32, .16, mat('#fff7e8'))
    for x in range(-6, 7): box(x*1.25, 10.56, .45, .95, .06, 1.65, mat('#fbe5c4'), .03)
    group('cheminee'); br = wallmap(mat('#c9603f', 'brick', '#b04e33', 1.1), 'xz'); w = mat('#fff3df')
    box(-1.35, 9.9, 0, .8, 1.5, 3.2, br); box(1.35, 9.9, 0, .8, 1.5, 3.2, br); box(0, 9.9, 2.5, 3.5, 1.5, .75, br); box(0, 10.4, 0, 2, .4, 2.6, mat('#3a2320')); box(0, 9.8, 3.25, 4.2, 1.8, .24, w); box(0, 10.2, 3.45, 2.7, 1, 12, br)
    for i in range(3): cyl(-.6+i*.35, 9.9, .15+(i % 2)*.16, .13, 1.1, mat('#7a4527'), rot=(0, 90, 0)).location.x = 0
    for i, (x, h) in enumerate(((-.42, .8), (0, 1.25), (.4, .85), (.18, .6))): ball(x, 9.8, .55+h*.35, .27, mat(['#ff8a2e', '#ffb938', '#ff7a28', '#ffe07a'][i], emit=6), (.85, .5, h*1.5))
    for i, c in enumerate(('#e2473c', '#f6c14a', '#2aa39c')): x = -1.25+i*1.25; box(x, 8.86, 2.3, .4, .16, .85, mat(c), .08); box(x+.14, 8.86, 2.1, .62, .17, .36, mat(c), .1); box(x, 8.84, 3.0, .48, .2, .2, w, .06)
    for x in (-1.7, -1.35, 1.35, 1.7): cyl(x, 9.5, 3.49, .09, .5+.15*(abs(x) < 1.5), w); ball(x, 9.5, 4.12+.15*(abs(x) < 1.5), .08, mat('#ffb84d', emit=14), (1, 1, 1.8))
    torus(0, 9.6, 5.6, .85, .2, mat('#2f7a55')); [ball(.85*math.cos(k*.7), 9.42, 5.6+.85*math.sin(k*.7), .12, mat(['#e2473c', '#f6c14a'][k % 2])) for k in range(9)]
    group('fenetre')
    x = -3.6; box(x, 10.7, 3.4, 2.5, .2, 3.8, w); box(x, 10.6, 3.6, 2.1, .1, 3.4, mat('#a9d6ee', emit=.9)); box(x, 10.5, 3.6, .1, .1, 3.4, w); box(x, 10.5, 5.2, 2.1, .1, .1, w); ball(x-.4, 10.55, 3.6, .75, SNOW(), (1.3, .1, .5)); ball(x+.5, 10.55, 3.6, .6, SNOW(), (1.3, .1, .4))
    for s in (-1, 1): [box(x+s*1.3+k*.16, 10.35, 2.9, .17, .2, 4.8, mat('#d8523f'), .07) for k in range(-1, 2)]
    group('sapin'); tanne(3.0, 7.6, 6.6, 1.65)
    group('cadeaux')
    for x, y, s, c, b in ((2.0, 5.6, .85, '#e2473c', '#f6c14a'), (3.1, 5.2, 1.0, '#f6c14a', '#e2473c'), (4.0, 5.6, .8, '#fff3dd', '#2aa39c'), (2.6, 4.7, .55, '#2aa39c', '#fff3dd')): geschenk(x, y, s, c, b)
    group('fauteuil'); a = mat('#e0913a'); box(-3.3, 6.4, .3, 2.0, 1.7, .8, a, .2); box(-3.3, 7.1, .9, 2.0, .5, 1.9, a, .22); [box(-3.3+k*.95, 6.3, .3, .4, 1.7, 1.35, a, .18) for k in (-1, 1)]; box(-3.2, 6.7, 1.1, .85, .3, .8, mat('#fff3dd'), .14, (-12, 0, 8)); [cyl(-3.3+k*.8, 5.8, 0, .09, .32, mat('#6e3f2a')) for k in (-1, 1)]
    group('tapis'); cyl(0, 3.6, 0, 2.9, .05, mat('#d8523f'), v=48); cyl(0, 3.6, .02, 2.55, .05, mat('#fff0d8'), v=48); cyl(0, 3.6, .04, 2.1, .05, mat('#2f8f8a'), v=48)
    group('lichter'); kette(-5, 5, 9.4, 9.6, 17, 1.0)
def stall():
    sky('#33589c', '#ffc487', 1.0); sun(2.2, '#ffd3a0', (50, 0, -25)); area(0, 5, 6.5, 380, '#ffcf80', 3, (0, 0, 0)); area(0, -5, 7, 200, '#ffd8a8', 6, (50, 0, 0))
    floor(mat('#d9b27a', bump=.8)); w = mat('#8f5a34'); d = mat('#6b3f24'); hay = mat('#f0c55e', bump=.9)
    group('collines')
    for x, y, r_, k in ((-9, 30, 7, '#c99a66'), (8, 32, 8, '#b98a5c'), (0, 34, 7, '#d6ab74')): ball(x, y, -2.4, r_, mat(k), (1.3, .5, .7))
    for i, (x, h) in enumerate(((-6.5, 1.5), (-5.2, 2.1), (-4.2, 1.3), (4.4, 1.7), (5.5, 2.3), (6.8, 1.5))): box(x, 24, 1.0, 1.2, 1, h+1.2, mat(['#f3dcb0', '#e8c794'][i % 2])); box(x, 23.45, 1.9, .3, .06, .5, mat('#ffcf6e', emit=2.5)); (i % 2 and ball(x, 24, h+2.2, .6, mat('#e8c794')))
    group('etoile'); stern(0, 20, 9.75, 1.0, 5); poly([(-.22, 9.0), (.22, 9.0), (.04, 6.6), (-.04, 6.6)], 20.1, .06, mat('#ffe9a8', emit=2), 0)
    for i in range(26): ball(R.uniform(-8, 8), 34, R.uniform(13, 27), R.uniform(.05, .13), mat('#fff3c4', emit=9))
    group('fond')
    for i in range(-7, 8): box(i*.62, 10, 0, .58, .16, 5.4-abs(i)*.0, w if i % 2 else mat('#9c6540'), .03)
    group('poteaux')
    for s in (-1, 1): box(s*4.1, 4.4, 0, .5, .5, 6, d); box(s*4.1, 9.7, 0, .45, .45, 6, d); box(s*3.35, 4.4, 4.7, .28, .3, 1.9, d, .05, (0, s*40, 0))
    box(0, 4.4, 5.9, 9.4, .5, .5, d)
    group('toit')
    for s in (-1, 1):
        for k in range(7): box(s*2.7, 3.9+k*.95, 7.55+(k % 2)*.05, 6.6, .98, .2, w if k % 2 else mat('#a56d45'), .04, (0, s*31, 0))
        for k in range(10): ball(s*(.6+k*.5), 3.5, 9.0-k*.3, .34, hay, (1.1, .7, .55), lump=.12)
    group('creche'); z = .75
    for s in (-1, 1): box(s*.75, 6, 0, .14, .14, 1.5, d, .02, (0, s*28, 0)); box(-s*.75, 6.7, 0, .14, .14, 1.5, d, .02, (0, -s*28, 0))
    for s in (-1, 1): box(0, 6.35+s*.42, .8, 2.1, .1, .62, w, .03, (s*-22, 0, 0))
    ball(0, 6.35, 1.3, .8, hay, (1.25, .62, .38), lump=.2); ball(0, 6.1, 1.52, .32, mat('#fff8ec'), (1.7, .8, .75)); ball(-.5, 6.02, 1.68, .24, mat('#f0b98a')); torus(-.5, 6.1, 1.7, .4, .045, mat('#ffd24a', emit=4))
    group('foin')
    for x, y, s in ((-3.1, 6, 1.0), (3.2, 6.4, 1.1), (3.0, 4.9, .7)): box(x, y, 0, 1.5*s, 1.1*s, .9*s, hay, .1); [box(x+k*.4*s, y, 0, .07, 1.13*s, .92*s, d, .01) for k in (-1, 1)]
    for i in range(60): box(R.uniform(-3.6, 3.6), R.uniform(1, 6), .01, .34, .035, .025, hay, 0, (0, 0, R.uniform(0, 180)))
    group('moutons')
    for x, y, s in ((-2.35, 3.6, 1), (2.45, 3.2, .85)):
        ball(x, y, .72*s, .52*s, mat('#fff8ec'), (1.3, .9, 1), lump=.18*s); ball(x-math.copysign(.62, x)*s*1.0, y-.15, .92*s, .25*s, mat('#4a3430'), (1, .9, 1.15)); [ball(x-math.copysign(.62, x)*s+k*.09*s, y-.37*s, 1.0*s, .05*s, mat('#ffffff', emit=.5)) for k in (-1, 1)]; [cyl(x+a*.35*s, y+b*.2, 0, .07*s, .4*s, mat('#4a3430')) for a in (-1, 1) for b in (-1, 1)]
    group('lanternes')
    for s in (-1, 1): cyl(s*2.6, 4.3, 4.6, .03, 1.3, d); cyl(s*2.6, 4.3, 4.0, .22, .55, mat('#ffdf9a', emit=6), v=6); cyl(s*2.6, 4.3, 4.55, .3, .2, mat('#2b3140'), r2=.05, v=6)

def bruecke():
    "vieux pont de pierre qui mène à une porte à deux tours, au-dessus de la rivière"
    sky('#5cb6cf', '#ffd9a0', 1.0); sun(4.0, '#ffd092', (50, 0, -34))
    floor(mat('#3f9fa6', bump=.5, rough=.25)); st = mat('#e0b184', 'brick', '#c8946a', 1.2)
    box(0, 9, -.02, 5.0, 40, .08, wallmap(mat('#e6bd92', 'brick', '#cd9c72', 1.2), 'xy'), .02)
    group('ciel'); cl = mat('#fff1dc', emit=.35); cloud(-4.6, 30, 15.5, 1.7, cl); cloud(4.8, 32, 19, 2.0, cl); cloud(-1, 34, 23, 1.4, cl)
    group('collines')
    for x, y, r, k in ((-9, 32, 8, '#6f9f5a'), (8, 34, 9, '#86ad5c'), (0, 37, 9, '#9dbb6c')): ball(x, y, -1.6, r, mat(k), (1.3, .5, .85))
    group('maisons')
    for i, (x, h) in enumerate(((-8.6, 3.6), (-6.6, 4.4), (-4.9, 3.5), (4.9, 3.8), (6.7, 4.6), (8.7, 3.6))):
        box(x, 25, 0, 1.75, 2, h, mat(['#f7e3b8', '#f3b98f', '#9cc9bb'][i % 3])); poly([(x-1.0, h), (x+1.0, h), (x, h+1.5)], 23.9, 2.2, mat(['#c9553a', '#2f8f8a'][i % 2]))
        for a in (-.4, .4): box(x+a, 23.95, h*.55, .36, .08, .6, mat('#ffd27a', emit=1.4))
    w = mat('#fff0d8'); d = mat('#8a4a34'); g = mat('#e3a94e', metal=.3)
    for sd, nm in ((-1, 'tour_g'), (1, 'tour_d')):
        group(nm); x = sd*2.75; cyl(x, 17, 0, 1.25, 6.6, w, v=40); cyl(x, 17, 6.5, 1.45, .28, d, v=40); cyl(x, 17, 2.2, 1.32, .18, mat('#d9a878'), v=40)
        ball(x, 17, 6.8, 1.36, mat('#3a7f7c'), (1, 1, .95)); cyl(x, 17, 7.9, .5, .7, w, v=24); ball(x, 17, 8.65, .56, mat('#3a7f7c'), (1, 1, 1.0)); cyl(x, 17, 9.1, .06, 1.0, g); ball(x, 17, 10.1, .16, g)
        for z in (3.1, 4.9): box(x, 15.75, z, .4, .14, .8, mat('#6e3f2a'), .03)
    group('porte'); box(0, 17.2, 4.15, 3.4, 1.3, 1.45, w); poly([(-2.0, 5.55), (2.0, 5.55), (1.2, 7.0), (-1.2, 7.0)], 16.4, 1.5, mat('#c9553a')); [box(sd*1.42, 16.5, 0, .34, .5, 3.0, mat('#d9a878'), .05) for sd in (-1, 1)]; [box(1.42*math.cos(k*math.pi/10), 16.5, 3.0+1.42*math.sin(k*math.pi/10)-.22, .3, .5, .46, mat(['#d9a878', '#e8bd8e'][k % 2]), .04, (0, 90-k*18, 0)) for k in range(11)]; box(0, 17.2, 3.0, 3.2, 1.0, .1, w) if False else None; box(0, 16.5, 4.75, 2.6, .1, .08, d); ball(0, 16.45, 5.05, .33, mat('#fff3c4', emit=1.2), (1, .15, 1))
    for sd, nm in ((-1, 'mur_g'), (1, 'mur_d')):
        group(nm)
        for i in range(7): box(sd*2.45, 1.2+i*2.05, 0, .5, 2.02, 1.0, wallmap(mat('#dba878', 'brick', '#c08a60', 1.4), 'yz') if False else mat(['#dcab7c', '#d5a274'][i % 2], bump=.6), .06); box(sd*2.45, 1.2+i*2.05, 1.0, .72, 2.04, .17, mat('#f3d3a6'), .05)
    group('lampes'); [lamp(sd*2.45, y, 4.2) for sd in (-1, 1) for y in (4.6, 11)]
    group('schloesser')
    for i in range(16): sd = R.choice([-1, 1]); y = R.uniform(1.4, 7); c = mat(R.choice(['#e2473c', '#f6c14a', '#2aa39c', '#fff3dd']), metal=.25, rough=.4); z = R.uniform(.4, .75); box(sd*2.16, y, z, .09, .26, .24, c, .04); torus(sd*2.16, y, z+.26, .09, .03, mat('#cfd3d8', metal=.6), (0, 90, 0))
    group('boot'); c = mat('#e2573f'); ball(-4.6, 9, .1, .9, c, (.6, 1.3, .45)); ball(4.8, 12, .1, .9, mat('#f6c14a'), (.6, 1.3, .45)); bird(-1.75, 3.0); bird(1.7, 5.4)
def schlafzimmer():
    "chambre la nuit : lune, lampes chaudes, lit défait, réveil"
    sky('#9dbdf0', '#d6c2ee', .95); area(0, 0, 9, 300, '#c7d4ff', 7, (0, 0, 0)); area(-1, -5, 7, 210, '#ffdcb0', 5, (55, 0, -10)); area(2.6, 6.6, 4.2, 120, '#ffc070', 1.2, (0, 0, 0))
    floor(wallmap(mat('#c08a63', 'brick', '#ab7650', .62), 'xy')); w = mat('#fff3df'); h = mat('#a8683a')
    group('mur'); box(0, 11, 0, 16, .4, 20, mat('#6b8ccb')); [ball(R.uniform(-6, 6), 10.8, R.uniform(4, 16), .09, mat('#ffe9a8', emit=2.5), (1, .3, 1)) for _ in range(46)]; box(0, 10.7, 0, 16, .2, .5, w)
    group('fenetre'); box(0, 10.7, 5.6, 4.3, .24, 5.0, w); box(0, 10.6, 5.85, 3.8, .1, 4.5, mat('#3f63ad', emit=.55)); ball(.75, 10.52, 8.9, .8, mat('#fff2c0', emit=2.6), (1, .12, 1)); [ball(a, 10.52, b, .07, mat('#ffffff', emit=6)) for a, b in ((-1.4, 9.5), (-.6, 8.4), (-1.2, 7.3), (1.3, 7.2), (.2, 7.5), (-.3, 9.7))]
    for x, r in ((-1.1, .75), (.2, .95), (1.2, .65)): ball(x, 10.55, 6.5, r, mat('#6fa0d6', emit=.35), (1, .08, .7))
    box(0, 10.48, 5.85, .13, .1, 4.5, w); box(0, 10.48, 8.0, 3.8, .1, .13, w); box(0, 10.4, 5.45, 4.7, .5, .2, w)
    for s_ in (-1, 1): [box(s_*2.5+k*.24, 10.3, 4.7, .25, .24, 6.4, mat('#e2705a' if k else '#d8604b'), .1) for k in (-1, 0, 1)]
    box(0, 10.3, 11.1, 6.6, .14, .14, h)
    group('bett'); box(0, 9.6, 0, 4.6, .3, 3.3, h, .15); box(0, 7.4, .3, 4.2, 4.2, .6, h); box(0, 7.4, .8, 4.0, 4.1, .55, w, .2); box(.1, 6.5, 1.12, 4.25, 2.6, .45, mat('#2f9d97'), .2, (0, 3, 0)); box(-.5, 5.35, .5, 3.1, .35, .95, mat('#2f9d97'), .16, (0, 0, 4)); box(0, 7.9, 1.4, 4.28, .5, .22, mat('#fff8ec'), .1)
    for x, a in ((-.95, 7), (.95, -10)): box(x, 8.9, 1.35, 1.55, .55, .95, mat('#fff8ec'), .24, (-24, 0, a))
    group('nachttische')
    for x in (-3.3, 3.3):
        box(x, 8.6, 0, 1.25, 1.1, 1.5, h, .07); box(x, 8.02, .85, 1.0, .06, .5, mat('#c98a56'), .03); ball(x, 7.97, 1.1, .07, GOLD())
        cyl(x, 8.7, 1.5, .3, .1, w); cyl(x, 8.7, 1.5, .07, .8, GOLD()); cyl(x, 8.7, 2.15, .62, .8, mat('#ffcf86', emit=2.2), r2=.38)
    group('wecker'); c = mat('#e2473c'); cyl(-2.9, 7.85, 1.92, .33, .2, c, rot=(90, 0, 0)); cyl(-2.9, 7.7, 1.92, .26, .1, mat('#fffaf0', emit=.5), rot=(90, 0, 0)); [ball(-2.9+k*.2, 7.8, 2.25, .13, GOLD()) for k in (-1, 1)]
    group('bilder')
    for x, z, c in ((-4.2, 5.6, '#f6c14a'), (4.2, 5.6, '#e2573f')): box(x, 10.7, z, 1.15, .16, 1.5, w); box(x, 10.6, z+.15, .9, .08, 1.2, mat(c)); [ball(x+k*.18, 10.55, z+.55, .17, mat('#f3b98b'), (1, .25, 1)) for k in (-1, 1)]; [ball(x+k*.18, 10.55, z+.22, .22, mat(['#2f8f8a', '#3d6fa8'][k > 0]), (.9, .2, .9)) for k in (-1, 1)]
    group('tapis'); cyl(0, 3.4, 0, 2.8, .05, mat('#e2705a'), v=48); cyl(0, 3.4, .02, 2.4, .05, mat('#fff0d8'), v=48); cyl(0, 3.4, .04, 1.95, .05, mat('#5a78b8'), v=48)
    group('schuhe'); [ball(x, 4.5, .16, .24, mat('#fff3dd'), (.7, 1.3, .6)) for x in (-2.7, -2.25)]; ball(2.7, 4.2, .4, .42, mat('#f08a3c'))
def bergsee():
    "lac de montagne au lever du soleil, ponton et pierres empilées"
    sky('#63b8dc', '#ffd2a0', 1.05); sun(3.8, '#ffcf98', (56, 0, 32)); area(0, 2, 8, 200, '#ffe2b8', 7, (0, 0, 0))
    floor(mat('#4fb3b8', bump=.35, rough=.2)); ball(0, 0, -1.55, 7.2, mat('#e6c08e', bump=.8), (1.5, .72, .22)); box(0, -8, -.45, 20, 24.2, .47, mat('#e6c08e', bump=.8), .2)
    group('ciel'); cl = mat('#fff1dc', emit=.35); cloud(-4.6, 36, 18, 1.8, cl); cloud(4.8, 38, 22, 2.1, cl); ball(0, 44, 9.5, 2.5, mat('#ffe39a', emit=2.0), (1, .1, 1))
    group('berge'); sn = SNOW()
    for x, y, r, h, c in ((-7.5, 33, 6.5, 12.5, '#7f8fb8'), (7.6, 34, 7, 13.5, '#8a86b4'), (-2.4, 38, 5.6, 8.2, '#a59cc4'), (3.2, 39, 5.2, 7.4, '#b3a5c8')):
        cyl(x, y, 0, r, h, mat(c, bump=.6), r2=0, v=9); cyl(x, y-.12, h*.66, r*.36, h*.345, sn, r2=0, v=9)
    group('wald')
    for i in range(20):
        x = -9.5+i*1.0; 
        if abs(x) < 1.6: continue
        hh = R.uniform(2.0, 3.6); y = R.uniform(22, 24.5); cyl(x, y, 0, .13, .6, mat('#7a4a2c')); [cyl(x, y, .4+k*hh*.27, .85*(1-k*.26), hh*.45, mat(['#2f7a55', '#3f8f62', '#4e9c5e'][(i+k) % 3]), r2=.04, v=12) for k in range(3)]
    for s_ in (-1, 1): ball(s_*9, 24, -1, 5, mat('#8fae5a'), (1.3, .4, .5))
    group('steg'); h = mat('#b9774a'); d = mat('#8a5230')
    for i in range(17): box(0, 4.6+i*.56, .22, 2.3, .5, .12, h if i % 2 else mat('#c98a58'), .03, (0, 0, R.uniform(-1.2, 1.2)))
    for s_ in (-1, 1): [cyl(s_*1.2, y, -.2, .14, 1.15, d) for y in (4.8, 7.6, 10.4, 13.2)]
    group('boot'); c = mat('#e2573f'); ball(3.1, 10.2, .18, 1.1, c, (.62, 1.4, .5)); box(3.1, 10.2, .5, 1.05, 2.1, .1, mat('#fff0d6'), .1); box(3.1, 10.2, .58, 1.1, .25, .08, d)
    group('steine_g'); G = ['#b9b0a8', '#9c948e', '#d3cabf', '#8d9aa0']
    for x, y, k in ((-2.9, 3.0, 1.0), (-3.6, 4.4, .7)):
        z = 0
        for i in range(5): r = k*(.62-i*.1); ball(x+R.uniform(-.05, .05), y, z+r*.48, r, mat(G[i % 4], bump=.5), (1.1, 1, .5)); z += r*.93
    group('steine_d')
    for i in range(34): r = R.uniform(.08, .3); s_ = R.choice([-1, 1]); ball(s_*R.uniform(1.7, 4.6), R.uniform(.6, 4.1), r*.2, r, mat(R.choice(G), bump=.5), (1.2, 1, .6))
    group('schilf')
    for i in range(26): x = R.uniform(2.3, 4.4); y = R.uniform(3.4, 4.6); hh = R.uniform(1.0, 2.0); cyl(x, y, 0, .03, hh, mat('#7fa653'), rot=(0, R.uniform(-7, 7), 0)); (i % 3 == 0 and cyl(x, y, hh*.86, .075, .36, mat('#8a4f2c')))
def huegel():
    "colline au lever du jour : marches, croix devant le soleil, fleurs"
    sky('#6cc0dc', '#ffd092', 1.1); sun(4.2, '#ffd9a0', (50, 0, -20)); area(0, 1, 8, 240, '#ffe6b8', 7, (0, 0, 0))
    floor(mat('#94b850', bump=.6))
    group('ciel'); cl = mat('#fff4e2', emit=.4); cloud(-4.8, 36, 14, 1.8, cl); cloud(4.8, 37, 17.5, 2.0, cl); cloud(-3.6, 38, 23, 1.7, cl); ball(0, 34, 10.4, 3.9, mat('#fff0b0', emit=1.7), (1, .06, 1)); ball(0, 34.4, 10.4, 5.0, mat('#ffe08e', emit=1.1), (1, .05, 1))
    group('collines')
    for x, y, r, k in ((-9, 28, 7.5, '#6f9f5a'), (9, 29, 8, '#7fa85a')): ball(x, y, -2, r, mat(k), (1.25, .5, .8))
    group('berg'); ball(0, 17, -1.6, 6.4, mat('#a6c25a', bump=.6), (1.25, .8, .9))
    group('stufen')
    for i in range(16): t = i/15; box(math.sin(t*3)*.35, 5.4+t*7.0, -.05+t**1.25*3.35, 2.7-t*1.3, .62, .24, mat(['#ecd0a4', '#dfbd8c'][i % 2], bump=.5), .06)
    group('kreuz'); h = mat('#8a4f2c'); box(0, 16.2, 3.6, .55, .5, 6.6, h, .06); box(0, 16.15, 7.7, 3.5, .5, .55, h, .06); poly([(-.95, 7.2), (-.5, 8.45), (.5, 8.45), (.95, 7.2), (.6, 7.45), (0, 7.62), (-.6, 7.45)], 15.72, .1, mat('#fffaf0')); [ball(x, 15.6, 4.15, r, mat('#b9b0a8', bump=.5), (1.1, 1, .7)) for x, r in ((-.6, .42), (.55, .5), (0, .36))]
    group('baeume_g'); G = ['#4f8f4c', '#6aa34e', '#8db852']; tree(-4.4, 9.5, 2.7, 1.5, G); tree(-6.4, 15, 3.4, 1.7, G)
    group('baeume_d'); A = ['#ffb3a0', '#ff9c8a', '#ffd0bd']; tree(4.5, 9.5, 2.7, 1.45, A); tree(6.6, 15, 3.4, 1.7, G)
    group('fleurs')
    for i in range(90):
        x = R.choice([-1, 1])*R.uniform(1.75, 5.2); y = R.uniform(.4, 9); r = R.uniform(.08, .15); cyl(x, y, 0, .02, .26, mat('#5f8f3f')); c = R.choice(['#ff8a6b', '#ffd15c', '#fff6e6', '#5fc3c4', '#e2473c']); ball(x, y, .32, r, mat(c), (1, 1, .7)); ball(x, y-.03, .32+r*.5, r*.45, mat('#ffd15c'))
    bird(-2.2, 2.6); bird(2.4, 3.6)

def schrift(txt, x, y, z, size, m):
    bpy.ops.object.text_add(location=(x, y, z), rotation=(math.radians(90), 0, 0)); t = bpy.context.object; t.data.body = txt; t.data.size = size; t.data.align_x = 'CENTER'; t.data.extrude = .01; t.data.materials.append(m); reg(t)
def wagen(x, y, k=1.0, voll=True):
    "chariot de supermarché"
    g = mat('#c9d2da', metal=.6, rough=.35); r = mat('#e2473c')
    for z in (.75, 1.05, 1.35): [box(x+s_*.55*k, y, z*k, .04, 1.5*k, .05, g, .01) for s_ in (-1, 1)]; [box(x, y+s_*.75*k, z*k, 1.12*k, .04, .05, g, .01) for s_ in (-1, 1)]
    for i in range(6): [box(x-.5*k+i*.2*k, y+s_*.75*k, .72*k, .03, .03, .68*k, g, .005) for s_ in (-1, 1)]
    for i in range(7): [box(x+s_*.55*k, y-.7*k+i*.233*k, .72*k, .03, .03, .68*k, g, .005) for s_ in (-1, 1)]
    box(x, y, .7*k, 1.1*k, 1.5*k, .05, g); cyl(x-.6*k, y-.85*k, 1.5*k, .055*k, 1.2*k, r, rot=(0, 90, 0)).location.x = x
    for a in (-1, 1):
        for b in (-1, 1): box(x+a*.45*k, y+b*.6*k, .16*k, .05, .05, .56*k, g); ball(x+a*.45*k, y+b*.6*k, .11*k, .11*k, mat('#2b3140'), (.5, 1, 1))
    if voll:
        C = ['#e2473c', '#f6c14a', '#2aa39c', '#fff3dd', '#6aa34e', '#f08a3c']
        for i in range(13): box(x+R.uniform(-.36, .36)*k, y+R.uniform(-.5, .5)*k, .8*k, R.uniform(.2, .34)*k, .24*k, R.uniform(.5, .95)*k, mat(C[i % 6]), .04, (0, R.uniform(-9, 9), 0))
        cyl(x+.25*k, y-.4*k, .9*k, .07*k, 1.15*k, mat('#d99a55'), rot=(0, 14, 0)); ball(x-.3*k, y-.45*k, 1.6*k, .17*k, mat('#8db852'))
def supermarkt():
    "allée de supermarché, chariot abandonné au milieu"
    sky('#eaf6f4', '#fff0d2', .9); [area(0, y, 9, 260, '#fff2d8', 5, (0, 0, 0)) for y in (1, 10)]; area(0, -5, 7, 160, '#ffe2b8', 5, (55, 0, 0))
    floor(mat('#f3ead8', rough=.35, bump=.1)); c = cur[0]
    for i in range(-3, 4):
        for j in range(-6, 16): (i+j) % 2 or box(i*1.25, .4+j*1.25, -.03, 1.24, 1.24, .045, mat('#bfe0d8', rough=.35, bump=.1), 0)
    C = ['#e2473c', '#f6c14a', '#2aa39c', '#fff3dd', '#6aa34e', '#f08a3c', '#5a78b8', '#ff9c8a']
    for sd, nm in ((-1, 'g'), (1, 'd')):
        for u in range(4):
            group(f'regal_{nm}{u}'); y = 2.9+u*3.5; x = sd*3.55; box(x+sd*.55, y, 0, .12, 3.4, 5.2, mat('#fff8ec')); box(x, y-1.7, 0, 1.3, .1, 5.2, mat('#2aa39c')); box(x-sd*.05, y, 5.15, 1.5, 3.5, .5, mat(['#e2573f', '#2aa39c'][(u+(sd > 0)) % 2]), .05)
            for lv in range(5):
                z = .12+lv*1.0; box(x, y, z, 1.25, 3.4, .1, mat('#fff8ec'), .02); box(x-sd*.64, y, z-.05, .03, 3.4, .17, mat('#ffd15c'), 0)
                k = R.randint(0, 2); yy = y-1.5
                while yy < y+1.5:
                    w = R.uniform(.24, .42); cc = mat(R.choice(C), rough=.5)
                    if k == 0: box(x-sd*.25, yy+w/2, z+.1, .6, w*.92, R.uniform(.5, .74), cc, .03)
                    elif k == 1: cyl(x-sd*.35, yy+w/2, z+.1, w*.45, R.uniform(.35, .55), cc, v=16)
                    else: cyl(x-sd*.35, yy+w/2, z+.1, w*.4, .42, cc, v=14); cyl(x-sd*.35, yy+w/2, z+.5, w*.16, .22, cc, v=10)
                    yy += w+.03
    group('kuehl'); box(0, 17.6, 0, 7.4, .8, 6.4, mat('#cfe9ee')); box(0, 17.15, .5, 6.6, .06, 4.9, mat('#eafcff', emit=.8))
    for lv in range(4): box(0, 17.0, .6+lv*1.2, 6.6, .3, .08, mat('#ffffff')); [box(-3.1+i*.41, 16.95, .7+lv*1.2, .3, .25, R.uniform(.5, .85), mat(R.choice(C)), .04) for i in range(16)]
    box(0, 17.0, 5.6, 7.4, .5, 1.0, mat('#e2573f')); schrift('FRISCH', 0, 16.7, 5.82, .72, mat('#fff8ec', emit=.4))
    group('lampen'); [box(sx*1.5, y, 9.0, .4, 2.4, .1, mat('#fff6dc', emit=5)) for sx in (-1, 1) for y in (5, 9, 13)]
    group('wagen'); wagen(0, 7.2, 1.25)
    group('obst')
    for sd in (-1, 1):
        x = sd*2.35; box(x, 2.4, 0, .95, 1.2, .8, mat('#b9774a'), .05); [ball(x+R.uniform(-.34, .34), 2.4+R.uniform(-.45, .45), .82+R.uniform(0, .22), .17, mat(['#e2473c', '#f08a3c'][sd > 0], rough=.4)) for _ in range(26)]
def cafe():
    "café : grande porte vitrée, tables, lampes suspendues, comptoir"
    sky('#ffe9c8', '#ffd9a0', .75); area(0, 1, 9.5, 420, '#ffddb0', 7, (0, 0, 0)); area(0, -5, 7, 230, '#ffd8a8', 5, (55, 0, 0))
    floor(wallmap(mat('#c98f62', 'brick', '#b67c50', .7), 'xy')); w = mat('#fff3df'); h = mat('#a0623a'); d = mat('#6b3f24')
    group('wand'); box(0, 11, 0, 18, .4, 20, mat('#e98f6c')); box(0, 10.72, 0, 18, .2, 2.7, mat('#2f8f8a')); [box(x*1.15, 10.58, .4, .95, .08, 1.9, mat('#38a099'), .03) for x in range(-7, 8)]; box(0, 10.6, 2.65, 18, .3, .16, w)
    group('tuer'); box(0, 10.5, 0, 3.4, .35, 7.0, w, .08); box(0, 10.35, 0, 2.8, .2, 6.5, mat('#d8523f'), .05); box(0, 10.22, 1.7, 2.1, .08, 4.3, mat('#bfe6ef', emit=.9)); box(0, 10.15, 1.7, .09, .08, 4.3, w); box(0, 10.15, 3.8, 2.1, .08, .09, w); ball(1.1, 10.1, 3.0, .15, GOLD()); box(0, 10.2, 7.15, 2.3, .3, .85, mat('#1f9a5c', emit=.5), .08); schrift('AUSGANG', 0, 10.0, 7.42, .4, mat('#ffffff', emit=2)); ball(-.5, 10.2, 2.6, .6, mat('#8db852', emit=.2), (1, .1, .8)); ball(.5, 10.2, 2.4, .5, mat('#6aa34e', emit=.2), (1, .1, .8))
    group('fenster')
    for sd in (-1, 1):
        x = sd*3.7; box(x, 10.6, 3.2, 2.7, .3, 4.0, w, .06); box(x, 10.42, 3.4, 2.3, .1, 3.6, mat('#c5e8ee', emit=.9)); [box(x+a, 10.36, 3.4, .6, .06, b, mat(k, emit=.3), 0) for a, b, k in ((-.75, 1.6, '#e8b08a'), (-.1, 2.2, '#9cc9bb'), (.65, 1.4, '#f3cf9a'))]; box(x, 10.3, 3.4, .09, .1, 3.6, w)
        for k in range(8): box(sd*3.7-1.4+k*.4, 9.9, 7.1, .4, 1.5, .1, mat('#fff3df' if k % 2 else '#d8523f'), .02, (28, 0, 0))
    group('tische_g'); 
    def tisch(x, y):
        cyl(x, y, 1.35, .85, .1, h, v=36); cyl(x, y, 0, .08, 1.35, d); cyl(x, y, 0, .45, .07, d); cyl(x+.2, y-.3, 1.45, .17, .2, w, r2=.21); cyl(x+.2, y-.3, 1.62, .18, .02, mat('#6b3f24')); cyl(x-.3, y, 1.45, .1, .3, mat('#5fc3c4')); [ball(x-.3+R.uniform(-.14, .14), y, 1.9+R.uniform(-.06, .12), .1, mat(R.choice(['#ff8a6b', '#ffd15c']))) for _ in range(5)]
        for a in (-1, 1): cyl(x+a*1.15, y+.3, .85, .4, .1, mat('#d8523f'), v=24); [cyl(x+a*1.15+b*.25, y+.3+e*.22, 0, .04, .86, d) for b in (-1, 1) for e in (-1, 1)]; box(x+a*1.5, y+.3, .95, .09, .65, .95, h, .06)
    tisch(-3.3, 4.2); tisch(-3.2, 7.8); group('tische_d'); tisch(3.3, 4.2); tisch(3.2, 7.8)
    group('lampen'); [(cyl(x, y, 6.6, .025, 8, d), cyl(x, y, 6.1, .62, .5, mat('#2f8f8a'), r2=.14), ball(x, y, 6.05, .24, mat('#fff0c0', emit=9))) for x, y in ((-2.7, 6), (2.7, 6))]
    group('pflanzen')
    for sd in (-1, 1): cyl(sd*2.15, 9.4, 0, .34, .7, mat('#f6c14a'), r2=.42); [ball(sd*2.15+R.uniform(-.3, .3), 9.4, 1.1+i*.28, .3, mat(['#4f8f4c', '#6aa34e'][i % 2]), lump=.1) for i in range(6)]
    group('stern_deko'); [ball(x*.8, 10.0, 9.0-.5*math.cos(x*.55), .1, mat('#ffe08a', emit=9)) for x in range(-7, 8)]
def olive(x, y, h, s_):
    t = mat('#8a6a4c', bump=.8); cyl(x, y, 0, .42*s_, h*.6, t, r2=.26*s_, v=10, rot=(0, 7, 0)); [ball(x+a*s_, y, .1, .28*s_, t, (1.4, 1, .5)) for a in (-.4, .4)]
    for a, r in ((-1, -34), (1, 32), (.1, 4)): cyl(x+.08+a*.28*s_, y, h*.52, .2*s_, h*.55, t, r2=.09*s_, v=8, rot=(0, r, 0))
    for i in range(11): ball(x+R.uniform(-1.25, 1.25)*s_, y+R.uniform(-.5, .5)*s_, h+R.uniform(-.1, .95)*s_, s_*R.uniform(.45, .7), mat(R.choice(['#6f9a72', '#86ad7c', '#5b8a72', '#9dbd8c'])), lump=.28*s_)
def oelgarten():
    "Gethsémani : oliviers sous la pleine lune, lanternes, ville au loin"
    sky('#4b74c4', '#f2bfa0', .95); sun(1.9, '#cfdcff', (48, 0, 28)); area(0, 1, 7.5, 380, '#ffd8a0', 6, (0, 0, 0)); area(0, -5, 7, 200, '#ffdcb4', 5, (55, 0, 0))
    floor(mat('#8ba86a', bump=.7)); box(0, 10, -.03, 2.9, 40, .06, mat('#e3c396', bump=.7), .02)
    group('mond'); ball(1.9, 40, 19.5, 2.3, mat('#fff4c8', emit=1.8), (1, .1, 1)); [ball(R.uniform(-10, 10), 41, R.uniform(13, 29), R.uniform(.06, .15), mat('#fff6d8', emit=8)) for _ in range(46)]; cl = mat('#c9d4f2', emit=.25); cloud(-5, 37, 17, 1.6, cl); cloud(5.4, 38, 24, 1.7, cl)
    group('stadt'); ball(0, 33, -2.4, 9, mat('#b98a6a'), (1.7, .5, .75))
    for i, (x, h) in enumerate(((-7.5, 1.6), (-6, 2.3), (-4.4, 1.7), (-2.7, 2.6), (2.7, 2.4), (4.3, 1.8), (6, 2.5), (7.6, 1.6))): z = 4.2-abs(x)*.28; box(x, 29.4, z-1, 1.5, 1, h+1, mat(['#f0cfa0', '#e3b98c'][i % 2])); [box(x+a, 28.85, z+h*.4, .24, .06, .42, mat('#ffcf6e', emit=3)) for a in (-.35, .35)]
    box(0, 29.6, 3.4, 3.0, 1.2, 2.6, mat('#fff0d0')); box(0, 29.6, 5.95, 3.3, 1.4, .22, GOLD()); box(0, 29.7, 6.1, 1.9, 1.0, 1.5, mat('#fff0d0')); box(0, 29.7, 7.55, 2.15, 1.2, .2, GOLD()); box(0, 29.1, 6.15, .6, .1, 1.05, mat('#ffcf6e', emit=2)); [cyl(x*.62, 28.9, 3.4, .13, 2.55, mat('#fff8e6'), v=14) for x in (-2, -1, 1, 2)]
    group('mauer')
    for i in range(-9, 10):
        if abs(i) > 1: [box(i*.92+(lv % 2)*.4, 18.5, lv*.42, .88, .6, .4, mat(R.choice(['#cdb08c', '#bfa07c', '#dcc09c']), bump=.6), .08) for lv in range(4)]
    for sd in (-1, 1): box(sd*1.35, 18.4, 0, .6, .8, 2.7, mat('#e3c79e'), .08); ball(sd*1.35, 18.4, 2.95, .34, mat('#ffe0a0', emit=5))
    for sd, nm in ((-1, 'g'), (1, 'd')): group('oliven_'+nm+'1'); olive(sd*3.5, 6.2, 3.5, 1.35); group('oliven_'+nm+'2'); olive(sd*4.6, 11.5, 3.6, 1.45); group('oliven_'+nm+'3'); olive(sd*3.3, 16, 3.0, 1.1)
    group('felsen')
    for x, y, r in ((-2.5, 3.3, .6), (-3.3, 2.7, .42), (2.7, 3.0, .52), (3.4, 3.7, .7), (1.95, 8.6, .4), (-1.95, 9.4, .42)): ball(x, y, r*.3, r, mat('#c4b2a2', bump=.6), (1.2, 1, .7), lump=.14*r)
    group('laternen')
    for x, y in ((-1.85, 5.2), (1.85, 6.6), (-1.75, 12), (1.75, 13.4)): cyl(x, y, 0, .24, .1, mat('#2b3140'), v=6); cyl(x, y, .1, .19, .48, mat('#ffd98a', emit=7), v=6); cyl(x, y, .58, .27, .2, mat('#2b3140'), r2=.04, v=6); torus(x, y, .86, .11, .025, mat('#2b3140'))
    group('blumen')
    for _ in range(50): x = R.choice([-1, 1])*R.uniform(1.7, 5); y = R.uniform(.4, 9); ball(x, y, .17, R.uniform(.07, .12), mat(R.choice(['#fff6e6', '#ffd15c', '#c9b6f2'])))
def leuchtturm():
    "phare au lever du soleil, mer calme, dunes et ponton de bois"
    sky('#66bbdc', '#ffcf9c', 1.08); sun(4.0, '#ffd39c', (54, 0, 34)); area(0, 1, 8, 230, '#ffe4b8', 7, (0, 0, 0))
    floor(mat('#4bb0ba', bump=.35, rough=.22)); sa = mat('#efd09c', bump=.8); box(0, -6, -.45, 24, 24, .47, sa, .2)
    group('himmel'); cl = mat('#fff3e0', emit=.4); cloud(-5, 38, 14, 1.8, cl); cloud(4.6, 40, 24, 2.0, cl); cloud(-3.8, 40, 21, 1.5, cl); ball(-3.6, 46, 6.6, 3.0, mat('#ffe59c', emit=1.9), (1, .1, 1))
    group('wellen'); [box(R.uniform(-9, 9), y, .02, R.uniform(1.6, 3.4), .1, .04, mat('#e9fbf6'), .02) for y in (9, 11.5, 14, 17, 21, 25, 29) for _ in range(3)]; ball(-6.6, 33, -.3, 3.2, mat('#7fa85a'), (1.5, .6, .45))
    group('felsen'); [ball(x, y, z, r, mat(k, bump=.7), (1.3, 1, .7), lump=.2*r) for x, y, z, r, k in ((1.9, 19, .2, 3.1, '#b09c90'), (4.6, 20, 0, 2.4, '#9c8a84'), (-.4, 18, -.2, 1.5, '#c0aca0'), (6.6, 19, -.2, 1.8, '#b09c90'))]; ball(2.2, 19, 1.3, 2.6, mat('#8fb558', bump=.6), (1.3, 1, .45))
    group('turm'); x, y = 2.1, 19
    for i in range(6): cyl(x, y, 2.0+i*1.55, 1.32-i*.11, 1.56, mat('#fff6e8' if i % 2 else '#dd4a38'), r2=1.21-i*.11, v=40)
    for z in (4.4, 7.5): box(x, y-1.16+z*.04, z, .36, .3, .6, mat('#3a4a6a'), .05)
    box(x, y-1.3, 2.0, .62, .2, 1.15, mat('#2f8f8a'), .06)
    cyl(x, y, 11.3, 1.12, .16, mat('#2b3140'), v=40); [cyl(x+1.04*math.cos(k*math.pi/8), y+1.04*math.sin(k*math.pi/8), 11.4, .03, .5, mat('#2b3140'), v=6) for k in range(16)]; torus(x, y, 11.9, 1.04, .035, mat('#2b3140'), (0, 0, 0))
    cyl(x, y, 11.45, .6, 1.15, mat('#fff0b0', emit=5), v=24); cyl(x, y, 12.6, .82, .75, mat('#dd4a38'), r2=.08, v=32); ball(x, y, 13.4, .13, GOLD())
    group('haus'); box(4.9, 18.6, 1.4, 2.0, 1.6, 1.5, mat('#fff6e8')); poly([(3.7, 2.85), (6.1, 2.85), (4.9, 4.1)], 17.7, 1.9, mat('#dd4a38')); [box(4.9+a, 17.75, 1.9, .4, .08, .55, mat('#ffd27a', emit=1.4)) for a in (-.5, .5)]
    group('steg'); h = mat('#b9774a')
    for i in range(22): box(-.5+i*.045, 5.2+i*.56, .2, 2.0, .5, .12, h if i % 2 else mat('#c98a58'), .03, (0, 0, R.uniform(-1.2, 1.2)))
    for sd in (-1, 1): [cyl(-.5+i*.225+sd*1.05, 5.4+i*2.8, -.2, .11, 1.3, mat('#8a5230')) for i in range(5)]
    group('boot'); c = mat('#2f8f8a'); ball(-4.1, 13.5, .2, 1.2, c, (1.5, .6, .5)); cyl(-4.1, 13.5, .5, .06, 3.3, mat('#8a5230')); poly([(-3.95, 1.2), (-2.6, 1.2), (-3.95, 3.7)], 13.45, .05, mat('#fff6e8')); poly([(-4.25, 1.2), (-5.2, 1.2), (-4.25, 3.2)], 13.45, .05, mat('#ff9c7a'))
    group('duenen')
    for sd in (-1, 1):
        ball(sd*5.2, 4.2, -.4, 2.0, sa, (1.4, 1, .6))
        for i in range(5): box(sd*(2.4+i*.62), 5.0-i*.35, 0, .1, .1, 1.1, mat('#d9a878'), .02, (0, R.uniform(-6, 6), 0))
        box(sd*3.65, 4.3, .75, 2.7, .05, .09, mat('#d9a878'), .01, (0, 0, -sd*29.5))
    for i in range(80): sd = R.choice([-1, 1]); cyl(sd*R.uniform(2.6, 4.9), R.uniform(2.4, 5.2), 0, .025, R.uniform(.5, 1.15), mat(R.choice(['#9dbb5c', '#7fa653', '#c7c06a'])), r2=.004, v=5, rot=(0, R.uniform(-20, 20), 0))
    group('muscheln'); [ball(R.choice([-1, 1])*R.uniform(1.6, 3.6), R.uniform(.5, 3), .06, R.uniform(.08, .16), mat(R.choice(['#ffb3a0', '#fff6e8', '#ffd15c'])), (1.2, 1, .5)) for _ in range(16)]; bird(-1.9, 3.4); bird(2.0, 2.5)

def kueche():
    "cuisine de mamie : meubles menthe, carreaux crème, fenêtre à rideaux vichy, poêle à crêpes, table dressée"
    sky('#ffeccb', '#ffdcab', .8); area(0, 1, 9.5, 430, '#ffe3bb', 7, (0, 0, 0)); area(-1, -5, 7, 240, '#ffdcae', 5, (55, 0, -8))
    floor(wallmap(mat('#e9c79a', 'brick', '#c98f62', .7), 'xy')); w = mat('#fff6e6'); c = mat('#7cc4ae'); cd = mat('#5fae98'); h = mat('#b5743f'); r = mat('#d8523f'); cu = mat('#d98448', metal=.4, rough=.35)
    group('wand'); box(0, 11, 0, 18, .4, 20, mat('#ffe9b8')); [box(x*1.1, 10.79, 0, .1, .03, 20, mat('#ffdf9f'), 0) for x in range(-8, 9)]
    for i in range(-9, 10):
        for k in range(3): box(i*.62, 10.72, 3.05+k*.62, .57, .12, .57, mat('#fffaf0' if (i+k) % 2 else '#bfe3d6'), .04)
    group('fenetre'); box(0, 10.6, 4.95, 3.5, .3, 3.9, w, .06); box(0, 10.42, 5.15, 3.1, .1, 3.5, mat('#bfe6f2', emit=.95)); ball(.9, 10.36, 7.7, .42, mat('#ffe27a', emit=2.5), (1, .1, 1)); [ball(x, 10.36, 5.45, s, mat(k, emit=.25), (1.2, .1, .8)) for x, s, k in ((-.9, .5, '#8dbb62'), (.1, .42, '#6fa552'), (.9, .48, '#8dbb62'))]
    box(0, 10.28, 5.15, .1, .1, 3.5, w); box(0, 10.28, 6.9, 3.1, .1, .1, w); box(0, 10.2, 4.8, 3.9, .7, .16, w); cyl(0, 10.0, 8.85, .05, 4.6, h, rot=(0, 90, 0)).location = (0, 10.0, 8.95)
    for sd in (-1, 1): [box(sd*(1.35+k*.24), 10.05, 5.2+k*.12, .25, .18, 3.6-k*.12, r if k % 2 else w, .07) for k in range(4)]
    for k in range(17): box(-2.1+k*.262, 9.95, 8.15, .25, .16, .75, r if k % 2 else w, .06)
    for x, k in ((-.9, '#e2473c'), (0, '#ffb938'), (.9, '#e87fa0')): cyl(x, 10.0, 4.96, .19, .34, mat('#c9653f'), r2=.25); [ball(x+R.uniform(-.2, .2), 9.95, 5.45+R.uniform(0, .28), .14, mat(k if q % 2 else '#5f9d4c')) for q in range(7)]
    group('meubles_g'); box(-3.5, 9.8, 0, 3.6, 1.7, 2.6, c, .06); [(box(-4.6+k*1.15, 8.92, .3, 1.0, .08, 2.0, cd, .05), ball(-4.25+k*1.15, 8.84, 1.4, .09, GOLD())) for k in range(3)]; box(-3.5, 9.75, 2.6, 3.8, 1.9, .2, h, .05)
    for k, (x, k_) in enumerate(((-4.6, 1.0), (-3.95, .8), (-3.4, .62))): cyl(x, 9.5, 2.8, .27*k_, .72*k_, w, v=24); cyl(x, 9.5, 2.8+.72*k_, .29*k_, .1, r, v=24); ball(x, 9.5, 2.95+.72*k_, .07, r)
    group('cuisiniere'); box(2.6, 9.7, 0, 2.0, 1.8, 2.75, w, .1); box(2.6, 8.76, .5, 1.5, .08, 1.25, mat('#3b2f33'), .08); box(2.6, 8.7, .62, 1.2, .06, .9, mat('#ffb45a', emit=1.2), .06); box(2.6, 8.62, 1.9, 1.5, .1, .1, GOLD()); [cyl(2.0+k*.4, 8.75, 2.3, .11, .1, r, rot=(90, 0, 0)) for k in range(4)]
    cyl(2.6, 9.2, 2.8, .82, .14, mat('#2b2d38', rough=.4), r2=.9, v=40); cyl(2.6, 9.2, 2.92, .72, .05, mat('#f3bd62'), v=40); [ball(2.6+R.uniform(-.45, .45), 9.2+R.uniform(-.4, .4), 2.97, .1, mat('#c9803a'), (1.3, 1, .2)) for _ in range(9)]; box(3.95, 8.8, 2.86, 1.1, .16, .1, h, .04, (0, 0, -20))
    group('etagere')
    for sd in (-1, 1): box(sd*3.75, 10.2, 6.1, 2.5, .8, .14, h, .04); box(sd*3.75, 10.2, 8.0, 2.5, .8, .14, h, .04)
    [cyl(-4.6+k*.8, 10.1, 6.62, .37, .08, mat(['#fff6e6', '#8fd0dc', '#f3a58e'][k]), rot=(80, 0, 0), v=30) for k in range(3)]; [(cyl(-4.6+k*.62, 10.0, 8.14, .2, .5, mat(['#e2473c', '#f6c14a', '#7a4a8a', '#e87f3a'][k]), v=20), cyl(-4.6+k*.62, 10.0, 8.64, .22, .12, w, v=20)) for k in range(4)]
    [cyl(2.95+k*.6, 10.0, 6.24, .19, .34, mat(['#8fd0dc', '#e2705a', '#fff6e6'][k]), r2=.22, v=20) for k in range(3)]; ball(3.3, 10.0, 8.5, .36, mat('#f2ead8')); cyl(4.1, 10, 8.14, .26, .55, cu)
    group('pendule'); cyl(0, 10.6, 10.2, .78, .2, h, rot=(90, 0, 0), v=40); cyl(0, 10.45, 10.2, .65, .2, w, rot=(90, 0, 0), v=40); box(0, 10.3, 10.2, .07, .05, .46, mat('#2b2d38')); box(.14, 10.3, 10.15, .34, .05, .07, mat('#2b2d38'))
    group('casseroles'); [(cyl(x, 9.7, z+.42, .02, .5, h), cyl(x, 9.6, z, q, .16, cu, rot=(80, 0, 0), v=32), box(x, 9.62, z+q*.9, .09, .07, .6, h)) for x, z, q in ((-4.4, 4.95, .36), (-3.5, 5.0, .3), (3.4, 5.0, .3), (4.3, 4.95, .36))]
    group('table'); cyl(-3.5, 4.3, 1.5, 1.35, .1, w, v=44); [box(-3.5+1.36*math.cos(a*math.pi/12), 4.3+1.36*math.sin(a*math.pi/12), .92, .37, .06, .64, r if a % 2 else w, .02, (0, 0, a*15+90)) for a in range(24)]; cyl(-3.5, 4.3, 0, .16, 1.5, h)
    cyl(-3.3, 3.8, 1.6, .56, .06, mat('#8fd0dc'), r2=.66, v=36); [cyl(-3.3+a, 3.8, 1.67+k*.08, .5, .08, mat('#f0b95c'), v=30) for k, a in enumerate((-.03, .05))]; cyl(-4.2, 4.3, 1.6, .17, .3, mat('#e2705a'), r2=.2)
    group('chaise'); s_ = mat('#5fae98'); box(3.5, 4.4, 1.05, 1.3, 1.2, .14, s_, .06); [box(3.5+a*.55, 4.4+b*.5, 0, .13, .13, 1.1, s_) for a in (-1, 1) for b in (-1, 1)]; [box(3.5+a*.42, 4.95, 1.1, .13, .12, 1.7, s_) for a in (-1.3, -.45, .45, 1.3)]; box(3.5, 4.95, 2.7, 1.35, .16, .32, s_, .08); box(3.5, 4.35, 1.18, 1.1, 1.0, .16, r, .08)
    box(3.5, 4.75, 1.35, .95, .1, 1.25, mat('#fff0d4'), .05, (8, 0, 0)); [box(3.5+a*.22, 4.66, 1.45+k*.24, .09, .04, .09, r, 0) for a in (-1.5, -.5, .5, 1.5) for k in range(4) if (k+int(a+1.5)) % 2]
    group('tapis'); cyl(0, 3.4, 0, 2.7, .05, cd, v=48); cyl(0, 3.4, .02, 2.35, .05, w, v=48); cyl(0, 3.4, .04, 1.9, .05, r, v=48)

def terrasse():
    "toit-terrasse à Paris, soir du Nouvel An : ciel rose, tour Eiffel, immeubles, feux d'artifice, guirlandes"
    sky('#8d86dc', '#ffc49a', 1.05); sun(2.4, '#ffd0a8', (50, 0, 24)); area(0, 0, 8.5, 330, '#ffdcae', 6, (0, 0, 0)); area(0, -5, 7, 210, '#ffd8b4', 5, (55, 0, 0))
    floor(wallmap(mat('#d29a66', 'brick', '#bd8452', .55), 'xy')); w = mat('#fff3df'); ir = mat('#c98a4a', metal=.3, rough=.5)
    group('nuages'); cl = mat('#ffd9d2', emit=.35); cloud(-5.5, 46, 15, 1.8, cl); cloud(6, 47, 19, 1.9, cl); cloud(-3, 48, 27, 1.7, cl)
    group('tour'); y = 34
    for sx in (-1, 1):
        for sy in (-1, 1):
            for (r0, z0), (r1, z1) in zip(((2.9, 0), (1.75, 4.2), (.95, 8.2), (.42, 13)), ((1.75, 4.2), (.95, 8.2), (.42, 13), (.12, 17.5))):
                a = Vector((sx*r0, y+sy*r0, z0)); b = Vector((sx*r1, y+sy*r1, z1)); m_ = (a+b)/2; d = b-a
                bpy.ops.mesh.primitive_cylinder_add(radius=.2-.007*z0, depth=d.length*1.02, location=m_, vertices=8); o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.data.materials.append(ir); reg(o)
    for z, r_ in ((4.2, 2.15), (8.2, 1.25), (13, .62)): box(0, y, z, r_*2, r_*2, .42, ir, .05)
    for z0, z1, r0, r1 in ((.3, 4.2, 2.85, 1.75), (4.6, 8.2, 1.7, .95), (8.6, 13, .92, .42)):
        n = 3
        for k in range(n):
            za = z0+(z1-z0)*k/n; zb = z0+(z1-z0)*(k+1)/n; ra = r0+(r1-r0)*k/n; rb = r0+(r1-r0)*(k+1)/n
            if z0 < 1 and k < 2: continue
            for s in (-1, 1): L_ = math.hypot(ra+rb, zb-za); box(0, y-(ra+rb)/2, (za+zb)/2-.05, L_, .08, .1, ir, 0, (0, s*math.degrees(math.atan2(zb-za, ra+rb)), 0))
    torus(0, y-2.4, 1.5, 1.7, .14, ir); cyl(0, y, 17.4, .06, 2.2, ir); ball(0, y, 19.7, .2, mat('#fff0b0', emit=12))
    for i in range(46): z = R.uniform(.5, 16.5); r_ = 2.8*(1-z/17.5)**1.5+.1; ball(R.choice([-1, 1])*r_, y-r_-.15, z, .075, mat('#ffe9a0', emit=14))
    group('feux')
    for x, z, r_, c in ((-6.2, 15.5, 2.5, '#ffd24a'), (6.4, 13.2, 2.2, '#ff7d9a'), (5.0, 20.5, 2.0, '#7ff0dc'), (-4.6, 21.8, 1.8, '#ff9a5a')):
        for k in range(16):
            a = k*math.pi/8
            for q in range(1, 6): ball(x+r_*q/5*math.cos(a), 40, z+r_*q/5*math.sin(a)-.02*q*q, .05+.024*q, mat(c if q < 5 else '#fff6d8', emit=1.1))
    for sd, n in ((-1, 'g'), (1, 'd')):
        group('immeubles_'+n)
        for i, (x, yy, w_, h_) in enumerate(((3.4, 15, 3.0, 5.2), (5.9, 19, 3.6, 7.0), (5.6, 27, 4.2, 6.2), (9.2, 30, 4.4, 9))):
            x *= sd; c = ['#f4dcb4', '#eccaa0', '#f7e6c8', '#e8c09a'][(i+(sd > 0)) % 4]; box(x, yy, -3, w_, 2.4, h_+3, mat(c), .05); box(x, yy, h_, w_+.25, 2.6, .18, w, .04)
            poly([(x-w_/2, h_+.15), (x+w_/2, h_+.15), (x+w_/2-.45, h_+1.45), (x-w_/2+.45, h_+1.45)], yy-1.1, 2.2, mat('#6f8fb0')); [box(x+a, yy-.4, h_+1.3, .34, .5, .75, mat('#c9653f')) for a in (-w_*.28, w_*.2)]
            nx = int(w_//.95)
            for k in range(nx):
                xx = x+(k-(nx-1)/2)*.95; box(xx, yy-1.16, h_+.4, .46, .3, .7, mat('#ffd98a', emit=1.6), .04)
                for f in range(int(h_//1.5)): z = h_-1.35-f*1.5; box(xx, yy-1.22, z, .5, .08, .95, mat('#ffd98a' if R.random() < .7 else '#7fa6c4', emit=1.5), .02); box(xx, yy-1.3, z-.06, .66, .14, .1, mat('#4a4f63'), 0)
    group('balustrade'); g_ = mat('#2f8f8a')
    box(0, 7.6, 0, 13, .4, .5, w, .05); box(0, 7.6, 1.95, 13, .22, .16, g_, .05); [box(x*.42, 7.6, .5, .08, .08, 1.5, g_, .01) for x in range(-14, 15)]; [torus(x*1.68, 7.56, 1.25, .3, .045, g_) for x in range(-3, 4)]
    group('pots')
    for sd in (-1, 1): box(sd*3.7, 6.7, 0, 1.8, .8, .75, mat('#c9653f'), .06); [ball(sd*3.7+R.uniform(-.75, .75), 6.7+R.uniform(-.2, .2), .95+R.uniform(0, .55), .3, mat(R.choice(['#5e9a50', '#7db05c'])), lump=.1) for _ in range(9)]; [ball(sd*3.7+R.uniform(-.8, .8), 6.35, 1.0+R.uniform(0, .6), .11, mat(R.choice(['#ff8a6b', '#ffd15c', '#fff3df']))) for _ in range(9)]
    group('table'); cyl(-3.3, 3.9, 1.45, .95, .1, w, v=40); cyl(-3.3, 3.9, 0, .1, 1.45, g_); cyl(-3.3, 3.9, 0, .5, .08, g_); cyl(-3.3, 4.0, 1.55, .24, .5, mat('#b9c4cc', metal=.7, rough=.3), r2=.32); cyl(-3.25, 4.0, 1.75, .12, .5, mat('#2f7a4a'), rot=(0, 14, 0)); cyl(-3.12, 4.0, 2.2, .06, .3, GOLD(), rot=(0, 14, 0))
    for x in (-3.8, -2.8): cyl(x, 3.5, 1.55, .13, .03, w); cyl(x, 3.5, 1.57, .02, .3, w); cyl(x, 3.5, 1.86, .07, .34, mat('#ffd98a', emit=.5), r2=.11)
    group('ballons'); [(ball(3.4+a, 4.4+b, z, .42, mat(c, rough=.35), (1, 1, 1.18)), cyl(3.4+a*.5, 4.4+b, z-1.9, .012, 1.5, w)) for a, b, z, c in ((-.45, 0, 2.6, '#ffd15c'), (.4, .2, 3.1, '#d8523f'), (0, .4, 3.7, '#2aa39c'))]
    group('guirlande'); kette(-5.2, 5.2, 7.2, 8.4, 19, 1.1); [R.choice([ball])(R.uniform(-3.6, 3.6), R.uniform(1, 5.5), .03, .07, mat(R.choice(['#ffd15c', '#d8523f', '#2aa39c', '#fff3df'])), (1.4, 1, .3)) for _ in range(60)]
def petanque():
    "place de village du Sud : platanes, maisons à volets, terrasse de café, fontaine, terrain de boules"
    sky('#4fb2d6', '#ffe6b4', 1.05); sun(3.8, '#ffdfa0', (46, 0, 30)); w = mat('#fff3df'); st = mat('#d9a86e')
    floor(mat('#ecc88c', bump=.7))
    group('ciel'); cl = mat('#fff8ea', emit=.35); cloud(-4, 42, 18, 1.8, cl); cloud(5, 43, 23, 2.0, cl); ball(4.4, 46, 17.5, 1.9, mat('#ffe88a', emit=2.2), (1, .1, 1))
    group('eglise'); box(.6, 32, 0, 3.0, 3, 9, mat('#f6deb0')); poly([(-1.1, 9), (2.3, 9), (.6, 11.6)], 30.4, 3, mat('#c9653f')); poly(arch(.6, 6.2, 1.1, .8, pointed=False), 30.3, .12, mat('#8a5a3c')); ball(.6, 30.3, 6.9, .34, GOLD()); box(.6, 31, 11.5, .13, .13, 1.2, GOLD()); box(.6, 31, 12.1, .65, .13, .13, GOLD())
    for sd, n in ((-1, 'g'), (1, 'd')):
        group('maisons_'+n)
        for i, (x, y, w_, h_, c, v) in enumerate(((3.7, 15, 3.6, 5.6, '#f3b98a', '#4f93b8'), (5.6, 21, 4.0, 7.0, '#f8dc9a', '#5fa07c'), (4.2, 27, 3.6, 5.8, '#eea58e', '#7f86c4'))):
            x *= sd; c, v = (c, v) if sd < 0 else (('#f8dc9a', '#d0694a') if i == 0 else ('#f0b0a0', '#4f93b8') if i == 1 else ('#fbe8c0', '#5fa07c')); box(x, y, 0, w_, 2.6, h_, mat(c)); poly([(x-w_/2-.2, h_), (x+w_/2+.2, h_), (x+w_/2-.3, h_+1.0), (x-w_/2+.3, h_+1.0)], y-1.5, 3, mat('#cf6b43', bump=.8))
            for k in (-1, 1):
                for f in range(1, int(h_//2)): z = f*2+.35; xx = x+k*w_*.24; box(xx, y-1.34, z, .62, .1, 1.1, mat('#8ec6d8', emit=.5), .02); [box(xx+q*.5, y-1.4, z-.04, .36, .09, 1.18, mat(v), .02) for q in (-1, 1)]
            poly(arch(x, 0, 1.0, 1.4, pointed=False), y-1.42, .12, mat(v))
    group('cafe')
    for k in range(9): box(-5.3+k*.4, 12.6, 2.75, .4, 1.9, .1, mat('#fff3df' if k % 2 else '#d8523f'), .02, (24, 0, 0))
    for x in (-4.6, -2.9): cyl(x, 11.4, 0, .06, 1.2, mat('#4a4f63')); cyl(x, 11.4, 1.2, .55, .08, mat('#d8523f'), v=30); cyl(x+.1, 11.3, 1.28, .09, .35, mat('#ffe08a'))
    for sd, n in ((-1, 'g'), (1, 'd')):
        group('platane_'+n)
        for y, h, s in ((5.4, 4.6, 1.15), (10.5, 5.2, 1.2)):
            x = sd*(4.0 if y < 8 else 4.4); cyl(x, y, 0, .36*s, h+.6, mat('#d8c3a0', bump=.9), r2=.24*s, v=12); [ball(x+R.uniform(-.3, .3), y-.34, R.uniform(.5, h-.4), .14, mat('#a89468'), (1, .3, 1.6)) for _ in range(6)]
            [ball(x+R.uniform(-1.35, 1.35)*s, y+R.uniform(-.6, .6), h+R.uniform(.2, 2.3)*s, s*R.uniform(.65, .95), mat(R.choice(['#7fb04c', '#94c05a', '#6a9e46'])), lump=.35*s) for _ in range(11)]
    group('fontaine'); cyl(.4, 17, 0, 1.9, .75, st, v=32); cyl(.4, 17, .55, 1.65, .24, mat('#7fd0e0', rough=.2), v=32); cyl(.4, 17, .5, .26, 2.0, st); cyl(.4, 17, 2.4, .35, .22, st, r2=.85, v=28); ball(.4, 17, 3.0, .3, st); [ball(.4+a*.8, 16.6, 1.2+k*.28, .1, mat('#dff6fa', emit=.5)) for a in (-1, 1) for k in range(5)]
    group('terrain'); wd = mat('#a8693c'); box(0, 8.4, 0, 6.2, .22, .3, wd); [box(sd*3.1, 4.6, 0, .22, 7.8, .3, wd) for sd in (-1, 1)]
    group('boules'); ac = mat('#aeb9c4', metal=.75, rough=.3)
    for x, y, r_ in ((-1.0, 4.9, .3), (.15, 5.7, .3), (.75, 4.4, .3), (-2.35, 2.4, .36), (2.3, 2.7, .36), (-1.75, 1.7, .36)): ball(x, y, r_, r_, ac); torus(x, y, r_, r_*.99, .014, mat('#5a6470'), (90, 0, 0)); torus(x, y, r_, r_*.99, .014, mat('#5a6470'), (0, 0, 0))
    ball(.1, 4.8, .15, .15, mat('#ff8a2e'))
    group('banc'); b_ = mat('#4f9d6a'); [box(3.35, 7.1+k*.02, 1.0+k*.32, 2.0, .1, .22, b_, .04) for k in (0, 1, 2)]; [box(3.35, 6.3+k*.26, .78, 2.0, .2, .1, b_, .04) for k in range(3)]; [box(3.35+a*.85, 6.6, 0, .1, .7, .8, mat('#4a4f63')) for a in (-1, 1)]
    group('fanions')
    for i in range(15): x = -3.5+i*.5; z = 7.7-1.0*(1-((i-7)/7)**2); poly([(x-.19, z), (x+.19, z), (x, z-.5)], 10.4, .03, mat(['#d8523f', '#ffd15c', '#2f8f8a', '#fff3df'][i % 4]), 0)
    bird(-1.5, 6.6); bird(1.7, 7.2)

{'terrasse': terrasse, 'petanque': petanque, 'kueche': kueche, 'supermarkt': supermarkt, 'cafe': cafe, 'oelgarten': oelgarten, 'leuchtturm': leuchtturm, 'bruecke': bruecke, 'schlafzimmer': schlafzimmer, 'bergsee': bergsee, 'huegel': huegel, 'weihnachtsmarkt': weihnachtsmarkt, 'altstadt_winter': altstadt, 'wohnzimmer': wohnzimmer, 'stall': stall, 'park': park, 'altstadt': altstadt, 'kirche': kirche}[name]()

# ---------- caméra et rendu ----------
OVER = 1.1
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (0, -8.9, 1.5); co.rotation_euler = (math.radians(90), 0, 0)
cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 24; cam.lens = 12/(math.tan(math.radians(25))*OVER); cam.shift_y = .1/OVER
q = .4 if DRAFT else 1
sc.render.resolution_x = int(1080*OVER*q); sc.render.resolution_y = int(1920*OVER*q)
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
cy.max_bounces = 5; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .06; cy.caustics_reflective = cy.caustics_refractive = False
sc.render.use_persistent_data = True
sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('SET_THREADS', '4'))
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
allo = [o for g in GROUPS.values() for o in g]
def shot(fn, spp, png=False):
    cy.samples = spp; sc.render.film_transparent = png
    sc.render.image_settings.file_format = 'PNG' if png else 'JPEG'; sc.render.image_settings.color_mode = 'RGBA' if png else 'RGB'; sc.render.image_settings.quality = 93
    sc.render.filepath = os.path.join(d, fn); bpy.ops.render.render(write_still=True)
shot('full.jpg', 24 if DRAFT else 38)
if not DRAFT:
    base = [o for o in sc.objects if o.type in ('MESH', 'FONT') and o not in allo]
    for o in allo: o.hide_render = True
    sc.render.resolution_percentage = 45
    shot('base.jpg', 24)
    for o in base: o.hide_render = True
    meta = []
    for i, (g, obs) in enumerate(GROUPS.items()):
        for o in obs: o.hide_render = False
        shot(f'o{i}.png', 8, True); meta.append(g)
        for o in obs: o.hide_render = True
    json.dump(meta, open(os.path.join(d, 'pieces.json'), 'w'))
print('ok', name)
