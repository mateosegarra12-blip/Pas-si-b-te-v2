"""Fabrique les décors et les range dans <cache>/*.blend. Usage : python decors.py <cache> tranchee|front|plage|cote"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
cache, which = sys.argv[1], sys.argv[2]; os.makedirs(cache, exist_ok=True); reset(); random.seed(4)
def ground(cx, cy, sx, sy, z, n=100, st=.35, sc=.9, m='earth'):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=n, y_subdivisions=int(n * sy / sx) or 2, size=1, location=(cx, cy, z)); o = bpy.context.object; o.scale = (sx, sy, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); add(o, M(m)); disp(o, st, sc, 1); return o
def hill(x, y, h, sx=11, sy=5, z=-1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(x, y, z), segments=64, ring_count=32); o = bpy.context.object; o.scale = (sx, sy, h); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); add(o, M('earth')); disp(o, 1.6, 2.6, 1); return o
def grass(n, x0, x1, y0, y1, z=-.05, h0=.10, h1=.30):
    L = []
    for i in range(n):
        x, y, h = random.uniform(x0, x1), random.uniform(y0, y1), random.uniform(h0, h1); L.append(curve([(x, y, z), (x + random.uniform(-.05, .05), y, z + h * .6), (x + random.uniform(-.15, .15), y, z + h)], .006, M('grass')))
    bake_all(); join(L, 'HERBE')
def wire(y, x0, x1, step=1.25):
    pr = None; x = x0
    while x <= x1:
        yy = y + random.uniform(-.2, .2); cyl((x, yy, -.2), (x + random.uniform(-.1, .1), yy, .75), .035, M('plankv'), 10)
        if pr:
            for zz in (.25, .45, .65): curve([(pr[0], pr[1], zz), ((pr[0] + x) / 2, yy, zz - .08), (x, yy, zz)], .006, M('steel'))
        pr = (x, yy); x += step
def parapet(x0, x1, y=.42, gap=(), lv=3, dy=1):
    x = x0
    while x <= x1:
        bag(x + random.uniform(-.02, .02), y, .02, random.uniform(-.06, .06), lv=lv)
        if all(abs(x - g) > .3 for g in gap): bag(x + .24, y + .05 * dy, .17, random.uniform(-.08, .08), lv=lv)
        if all(abs(x - g) > .85 for g in gap): bag(x, y + .08 * dy, .31, random.uniform(-.1, .1), lv=lv)
        x += .52
if which == 'tranchee':   # y>0 : ennemi ; tranchée le long de x, sol à z=-1.42
    ground(0, 15.6, 34, 30, -.12, 120); w = box((0, .58, -.98), (22, .62, 1.9), M('earth'), bev=0); disp(w, .16, .35, 6)
    fl = ground(0, -.6, 22, 2.4, -1.45, 90, .08, .3)
    for x, y, h in ((-9, 34, 5), (3, 40, 7.5), (13, 32, 4.5), (-20, 38, 6)): hill(x, y, h)
    parapet(-8.3, 8.4, gap=(0, 3.12, -3.12, 6.24, -6.24))
    grass(300, -7, 7, 3, 14); wire(3.4, -6.25, 6.25)
    for i in range(-5, 6): box((i * 1.7, .22, -.65), (.07, .06, 1.6), M('plankv'))      # étais
    for z in (-1.0,): box((0, .24, z), (18, .03, .16), M('plank'))
    f = box((0, -2.05, -.85), (22, .6, 1.9), M('earth'), bev=0); disp(f, .16, .35, 6); f.name = 'FOND'
    g = ground(0, -9.2, 34, 14, .02, 70, .3, .9); g.name = 'FOND2'
    for x in (-9.5, 9.6): e = box((x, -.8, -.75), (.8, 3.2, 2.0), M('earth'), bev=0); disp(e, .2, .4, 5)
elif which == 'front':    # coupe des deux tranchées face à face : australienne y=0, turque y=7
    ground(0, 3.6, 16, 6.2, -.1, 110, .22, .7)
    for y, s in ((-.62, 1), (7.9, -1)): pass
    for y0, y1 in ((-9, -2.0), (9.2, 26)): ground(0, (y0 + y1) / 2, 30, y1 - y0, -.05, 90, .3, .9)
    for y in (.58, 6.62): w = box((0, y, -.98), (16, .62, 1.9), M('earth'), bev=0); disp(w, .14, .35, 5)
    for y in (-2.1, 9.3): w = box((0, y, -1.0), (16, .5, 1.95), M('earth'), bev=0); disp(w, .14, .35, 5)
    for y in (-.8, 8.0): ground(0, y, 16, 2.6, -1.45, 70, .06, .3)
    parapet(-5, 5, .42, lv=2); parapet(-5.2, 5, 6.78, lv=2, dy=-1)
    for y, h, x in ((34, 6, -8), (38, 8, 6), (33, 5, 17)): hill(x, y, h)
    grass(220, -6, 6, 1.4, 6); wire(3.6, -5, 5)
elif which == 'plage':    # mer vers -Y, plage y 0..9, falaises derrière, ponton en x=0
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=160, y_subdivisions=120, size=1, location=(0, 5, 0)); g = bpy.context.object; g.scale = (60, 22, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for v in g.data.vertices: v.co.z = min(.09 * (v.co.y + 6.5), 1.5) - .25
    m = mat('sable', (.30, .22, .13), (.55, .43, .27), 5, .95, 0, .7); add(g, m); disp(g, .14, .6, 0)
    for x, y, h, sx, sy in ((-14, 21, 8, 13, 6), (2, 24, 10, 12, 7), (17, 21, 7.5, 12, 6)): hill(x, y, h, sx, sy)
    bpy.ops.mesh.primitive_plane_add(size=300, location=(0, -140, -.12)); add(bpy.context.object, sea_mat()); bpy.context.object.name = 'MER'
    L = [box((random.uniform(-.03, .03), -10.2 + i * .235, .62), (1.7, .22, .045), M('plank'), (0, 0, random.uniform(-.02, .02)), .008) for i in range(58)]
    for i in range(8):
        for sx in (-.75, .75): cyl((sx, -10 + i * 1.8, -1.2), (sx, -10 + i * 1.8, .62 + (.35 if i % 2 == 0 else 0)), .07, M('plankv'), 12)
    for i in range(9): b = box((random.uniform(-.08, .08), -9.4 + i * 1.45, .652), (1.05, 1.50, .022), M('blanket'), (0, 0, random.uniform(-.06, .06)), .008); disp(b, .035, .25, 5)
    for i, (x, y, r) in enumerate(((-3.4, -3.5, .2), (3.2, -5.4, -.25), (-3.9, -9, .1), (4.4, -10.5, .3))):   # barques
        bm = bmesh.new(); N = 14; sec = []
        for k in range(N + 1):
            t = k / N * 2 - 1; wd = .82 * (1 - abs(t) ** 2.6) + .03; up = .28 * t * t; sec.append([bm.verts.new((sx * wd * f, t * 2.5, z + up)) for sx, f, z in ((-1, 1, .45), (-1, .82, .05), (0, 0, -.12), (1, .82, .05), (1, 1, .45))])
        for a, b_ in zip(sec, sec[1:]):
            for j in range(4): bm.faces.new((a[j], a[j + 1], b_[j + 1], b_[j]))
        me = bpy.data.meshes.new('barque'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(f'BARQUE{i}', me); bpy.context.scene.collection.objects.link(o); add(o, M('boat')); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .05; o.location = (x, y, .05); o.rotation_euler = (0, 0, r)
        for yy in (-1.1, 0, 1.1): box((0, yy, .36), (1.4, .22, .04), M('plank'), parent=o)
    for i in range(14): box((random.uniform(-9, 9), random.uniform(2.5, 7), .75), (random.uniform(.4, .8), .45, .38), M('plank'), (0, 0, random.uniform(0, 3)))
elif which == 'cote':     # vue du ciel : mer, bande de plage, collines
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=260, y_subdivisions=260, size=1); g = bpy.context.object; g.scale = (90, 90, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    from mathutils import noise
    for v in g.data.vertices:
        x, y = v.co.x, v.co.y; d = y - 3 * noise.noise((x * .06, 3, 0)) - 1.2 * noise.noise((x * .2, 9, 0)); r = noise.fractal((x * .09, y * .09, 2), 1, 2, 6)
        v.co.z = -.6 + .11 * max(d + 6, 0) if d < 2 else .28 + 6.2 * (1 - math.exp(-(d - 2) / 9)) * (1 + .75 * r) + .25 * r
    add(g, M('earth')); m = M('earth'); n, l = nodes(m)
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0)); add(bpy.context.object, sea_mat()); bpy.context.object.name = 'MER'
    dg = bpy.context.evaluated_depsgraph_get(); from mathutils.bvhtree import BVHTree; t = BVHTree.FromObject(g, dg)
    ob = ball((0, 0, -50), 1, M('scrub'), seg=10); disp(ob, .5, .6, 1); bpy.ops.object.convert(target='MESH'); me = ob.data
    for i in range(900):
        x, y = random.uniform(-30, 30), random.uniform(3.5, 38); h = t.ray_cast((x, y, 60), (0, 0, -1))[0]
        o = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(o); s = random.uniform(.10, .34); o.location = h; o.scale = (s, s, s * .7); o.rotation_euler = (0, 0, i)
    def line(y0, name):     # tranchée en zigzag, posée sur le relief
        pts = []
        for k in range(61):
            x = -15 + k * .5; y = y0 + (.45 if (k // 2) % 2 else -.1); pts.append(t.ray_cast((x, y, 60), (0, 0, -1))[0] + Vector((0, 0, .02)))
        c = curve(pts, .17, mat('fosse', (.02, .012, .008), (.06, .035, .02), 6, 1, 0, 0), name)
        for p in pts[::1]:
            o = bpy.data.objects.new('s', bpy.data.meshes.get('SAC') or mk()); bpy.context.scene.collection.objects.link(o); o.location = p + Vector((0, .26 if name == 'TA' else -.26, .05)); o.rotation_euler = (0, 0, random.uniform(-.3, .3))
    def mk():
        o = bag(0, 0, -60, lv=1); o.scale = (.62, .62, .62); bpy.ops.object.convert(target='MESH'); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.name = 'SAC'; return o.data
    line(7.2, 'TA'); line(9.6, 'TT')
def plaine(y0, y1, z, nom):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, (y0 + y1) / 2, z)); o = bpy.context.object; o.scale = (500, y1 - y0, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); add(o, M('earth')); o.name = nom
if which == 'tranchee': plaine(-250, -2.4, -.16, 'FOND3'); plaine(2, 250, -.45, 'LOIN')
if which == 'front': plaine(9.6, 250, -.25, 'LOIN'); plaine(-250, -2.4, -.25, 'LOIN2')
bake_all()
if which == 'tranchee':
    for nm, x in (('FUSIL', .02), ('FUSILB', 3.14), ('FUSILC', -3.10), ('FUSILD', 6.26)):
        r = rifle(nm); r.location = (x, 0, .27); gx = x
        box((gx - .03, -.12, .11), (.62, .10, .03), M('plank'))
        for sx in (-.27, .21): box((gx + sx, -.10, -.55), (.05, .05, 1.25), M('plankv'))
        box((gx + .19, -.24, -.055), (.26, .30, .025), M('plank'))
        s = nm[5:]; a = can('HAUT' + s, .085, .20, M('tin'), .85); a.location = (gx + .17, -.30, -.04); b = can('BAS' + s, .085, .18, M('tinr'), .02); b.location = (gx + .17, -.30, -.55)
    bake_all()
bpy.ops.wm.save_as_mainfile(filepath=f'{cache}/{which}.blend', compress=False); print('OK', which, len(bpy.context.scene.objects), sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH'))
