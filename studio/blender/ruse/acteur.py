"""Charge un personnage et le fait jouer (poses, marche, regard)."""
from base import *
class Acteur:
    def __init__(s, cache, who, p=(0, 0, 0), rz=0):
        with bpy.data.libraries.load(f'{cache}/{who}.blend') as (a, b): b.objects = a.objects
        s.o = [o for o in b.objects if o]; s.n = {}
        for o in s.o: bpy.context.scene.collection.objects.link(o); s.n[o.name.split('.')[0]] = o
        s.rig = next(o for o in s.o if o.type == 'ARMATURE'); s.pb = s.rig.pose.bones; s.rig.location = p; s.rig.rotation_euler = (0, 0, math.radians(rz)); bpy.context.view_layer.update()
        s.rest = {k: s.n[k].location.copy() for k in s.n if k.split('_')[0] in ('MAIN', 'COUDE', 'PIED', 'GENOU')}; s.corps = s.n['CORPS']
    def place(s, p, rz): s.rig.location = p; s.rig.rotation_euler = (0, 0, math.radians(rz))
    def rot(s, b, x=0, y=0, z=0): q = s.pb[b]; q.rotation_mode = 'XYZ'; q.rotation_euler = tuple(math.radians(a) for a in (x, y, z))
    def cible(s, k, p): s.n[k].location = p
    def doigts(s, sd, a=1.0):
        for f in ('index', 'middle', 'ring', 'pinky'):
            for k, v in ((1, 28), (2, 38), (3, 25)): s.rot(f'{f}_0{k}_{sd}', x=v * a)
    def visage(s, **k):
        for b in s.corps.data.shape_keys.key_blocks:
            for n, v in k.items():
                if n in b.name: b.value = v
    def sacs(s):
        """Toile de sac nouée autour des bottes."""
        m = mat('jute', (.16, .11, .055), (.42, .31, .18), 70, 1, 0, .9)
        for sd in 'lr':
            pr = s.n['PIED_' + sd]
            for (c, sc) in (((0, -.085, -.028), (.064, .128, .056)), ((0, .012, .0), (.058, .070, .082)), ((0, .012, .085), (.060, .062, .055))):
                o = ball(c, 1, m, pr, 32); o.scale = sc; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); disp(o, .040, .038, 1, True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH'); s.o.append(o)
            for p, rr, r, rot in (((0, .012, .075), .066, .0055, (.1, .06, 0)), ((0, .012, .088), .067, .005, (-.08, .1, 0)), ((0, -.06, -.028), .066, .005, (1.35, 0, .2)), ((0, -.075, -.028), .066, .005, (1.75, 0, -.25))):
                bpy.ops.mesh.primitive_torus_add(location=p, major_radius=rr, minor_radius=r, rotation=rot, major_segments=32, minor_segments=8); o = add(bpy.context.object, M('rope')); o.parent = pr; s.o.append(o)
    def cligne(s, t, tt=(1.1, 2.6)): s.visage(closure=max([0] + [max(0, 1 - abs(t - a) / .09) for a in tt]))
    def bras_bas(s, sw=0, ecart=.0):
        for sd, k in (('l', 1), ('r', -1)):
            r = s.rest['PIED_' + sd]; h = s.rest['MAIN_' + sd]; s.cible('MAIN_' + sd, (k * (.27 + ecart), -.06 - k * sw, .86 + abs(sw) * .10)); s.cible('COUDE_' + sd, (k * .55, .7, 1.0)); s.doigts(sd, .55)
    def marche(s, ph, pas=.36, bras=.20, pench=4):
        """ph en cycles ; renvoie la distance parcourue par cycle."""
        for sd, k, o in (('l', 1, 0), ('r', -1, .5)):
            u = (ph + o) % 1; r = s.rest['PIED_' + sd]
            if u < .6: a = u / .6; y = -pas + 2 * pas * a; z = 0; pit = -14 * max(0, 1 - a * 5) + 26 * max(0, (a - .72) / .28)
            else: a = (u - .6) / .4; e = a * a * (3 - 2 * a); y = pas - 2 * pas * e; z = .13 * math.sin(math.pi * a); pit = 26 * (1 - a) - 14 * a
            f = s.n['PIED_' + sd]; f.location = (r.x * .75, r.y + y, r.z + z + max(0, pit) * .0016); f.rotation_euler = (math.radians(pit), 0, 0); s.cible('GENOU_' + sd, (r.x + k * .02, r.y - 1.2, .55))
        c = math.cos(2 * math.pi * ph); s.pb['pelvis'].location = (0, 0, 0); s.root(-.035 + .018 * math.cos(4 * math.pi * ph)); s.bras_bas(bras * c); s.rot('spine_01', x=pench); s.rot('spine_03', x=pench * .4, y=4 * c); return 2 * pas / .6
    def root(s, dz):
        b = s.pb['pelvis']; m = b.bone.matrix_local.to_3x3().inverted(); b.location = m @ Vector((0, 0, dz))
    def fusil(s, mode='epaule'):
        s.f = rifle('FUSILP'); bake_children(s.f); return s.f
    def fige(s, name='pose'):
        """Maillage figé de la pose en cours (pour les foules)."""
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new(); mats = []
        inv = s.rig.matrix_world.inverted()
        for o in s.o:
            if o.type != 'MESH' or o.hide_render: continue
            ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev); me.transform(inv @ o.matrix_world); base = len(mats); mats += list(me.materials); n0 = len(bm.faces); bm.from_mesh(me); bm.faces.ensure_lookup_table()
            for i in range(n0, len(bm.faces)): bm.faces[i].material_index += base
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        for m in mats: me.materials.append(m)
        return me
def bake_children(e):
    for o in list(e.children_recursive):
        if o.type in ('MESH', 'CURVE'): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH')
