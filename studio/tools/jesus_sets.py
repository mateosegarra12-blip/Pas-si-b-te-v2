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

def fachwerk(side, y, w, h, col):
    "maison à colombages, façade tournée vers la rue (x = side*3.4)"
    x = side*3.4; b = mat('#6e3f2a'); th = 2.4
    box(x+side*th/2, y+w/2, 0, th, w, h, mat(col), .04)
    f = x-side*.03
    poly([(0, h), (w, h), (w/2, h+w*.62)], y, side*.3, mat(col), .02, 'yz', x)
    L = math.hypot(w/2, w*.62); a = math.degrees(math.atan2(w*.62, w/2))
    for s in (-1, 1): box(x+side*1.0, y+w/2+s*w*.26, h+w*.31-.1, th+.7, L+.35, .16, mat(R.choice(['#c9553a', '#b9482f', '#2f8f8a'])), .04, (-s*a, 0, 0))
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
def altstadt():
    sky('#55b9c4', '#ffd38c', 1.0); sun(3.6, '#ffc67a', (48, 0, 28)); 
    m = wallmap(mat('#d9a878', 'brick', '#b98360', 1.5), 'xy'); floor(m)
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

{'park': park, 'altstadt': altstadt, 'kirche': kirche}[name]()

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
shot('full.jpg', 24 if DRAFT else 56)
if not DRAFT:
    base = [o for o in sc.objects if o.type in ('MESH', 'FONT') and o not in allo]
    for o in allo: o.hide_render = True
    sc.render.resolution_percentage = 50
    shot('base.jpg', 24)
    for o in base: o.hide_render = True
    meta = []
    for i, (g, obs) in enumerate(GROUPS.items()):
        for o in obs: o.hide_render = False
        shot(f'o{i}.png', 12, True); meta.append(g)
        for o in obs: o.hide_render = True
    json.dump(meta, open(os.path.join(d, 'pieces.json'), 'w'))
print('ok', name)
