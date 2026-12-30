"""Charge un personnage et le fait jouer (poses, marche, regard)."""
from base import *
import json
MARCHES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "marches.json")))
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
    def main_repos(s, sd, a=.95):
        """Main détendue le long du corps : paume vers la cuisse, doigts repliés."""
        s.rot('hand_' + sd, y=22 if sd == 'l' else -22); s.doigts(sd, a); s.rot('thumb_02_' + sd, x=14); s.rot('thumb_03_' + sd, x=18)
    def visage(s, **k):
        for b in s.corps.data.shape_keys.key_blocks:
            for n, v in k.items():
                if n in b.name: b.value = v
    def sacs(s):
        """Toile de sac nouée autour des bottes."""
        s.toile = 1; m = mat('jute', (.16, .11, .055), (.42, .31, .18), 70, 1, 0, .9)
        for sd in 'lr':
            pr = s.n['PIED_' + sd]
            for (c, sc) in (((0, -.080, -.030), (.076, .150, .058)), ((0, .012, -.01), (.064, .086, .085)), ((0, .012, .090), (.064, .066, .070))):
                o = ball(c, 1, m, pr, 32); o.scale = sc; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); disp(o, .040, .038, 1, True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH'); s.o.append(o)
            for p, rr, r, rot in (((0, .012, .075), .066, .0055, (.1, .06, 0)), ((0, .012, .088), .067, .005, (-.08, .1, 0)), ((0, -.06, -.028), .075, .005, (1.35, 0, .2)), ((0, -.075, -.028), .075, .005, (1.75, 0, -.25))):
                bpy.ops.mesh.primitive_torus_add(location=p, major_radius=rr, minor_radius=r, rotation=rot, major_segments=32, minor_segments=8); o = add(bpy.context.object, M('rope')); o.parent = pr; s.o.append(o)
    def cligne(s, t, tt=(1.1, 2.6)): s.visage(closure=max([0] + [max(0, 1 - abs(t - a) / .09) for a in tt]))
    def bras_bas(s, sw=0, ecart=.0):
        for sd, k in (('l', 1), ('r', -1)):
            r = s.rest['PIED_' + sd]; h = s.rest['MAIN_' + sd]; s.cible('MAIN_' + sd, (k * (.27 + ecart), -.06 - k * sw, .86 + abs(sw) * .10)); s.cible('COUDE_' + sd, (k * .55, .7, 1.0)); s.main_repos(sd)
    def marche(s, ph, genre='normale', pench=0, bras=1.0, porte=None, ampl=1.0):
        """Pose de marche tirée d'une vraie capture (marches.json). ph en cycles ; renvoie la distance parcourue par cycle (m).
        pench : buste penché en plus (degrés) ; bras : ampleur du balancement ; porte : 'bretelle' = main droite sur la sangle du fusil."""
        m = MARCHES[genre]; n = len(m['bassin']); x = (ph % 1) * n; i, f = int(x) % n, x - int(x); g = lambda v: Vector(v[i]).lerp(Vector(v[(i + 1) % n]), f); D = s.rig.data.bones; J = lambda b: D[b].head_local
        if not hasattr(s, 'jambe'): s.jambe = (J('thigh_l') - J('calf_l')).length + (J('calf_l') - J('foot_l')).length; s.brasl = (J('upperarm_l') - J('lowerarm_l')).length + (J('lowerarm_l') - J('hand_l')).length
        L = s.jambe; R = lambda v: Matrix.Rotation(v.length, 3, v.normalized()) if v.length > 1e-6 else Matrix.Identity(3)
        px, py, pz = g(m['bassin']); talon = J('foot_l').z; hz = talon + pz * L * .992; B = R(g(m['rb'])); pn = math.radians(pench)
        T = Matrix.Rotation(pn, 3, 'X') @ R(g(m['rt'])); lw = B.lerp(T, .45); mid = B.lerp(T, .75); tete = Matrix.Rotation(pn * .35, 3, 'X') @ R(g(m['rh'])); cou = T.lerp(tete, .55)
        def tourne(b, W, par, dep=None):
            q = s.pb[b]; r = D[b].matrix_local.to_3x3(); q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = (r.inverted() @ par.inverted() @ W @ r).to_quaternion()
            if dep is not None: q.location = r.inverted() @ dep
        I = Matrix.Identity(3); hip = Vector((0, J('thigh_l').y, J('thigh_l').z)); piv = J('pelvis'); dep = Vector((px * L, py * L + hip.y, hz)) - (piv + B @ (hip - piv)); tourne('pelvis', B, I, dep); tourne('spine_01', lw, B); tourne('spine_02', mid, lw); tourne('spine_03', T, mid); tourne('neck_01', cou, T); tourne('head', tete, cou)
        ch = {}; bpy.context.view_layer.update()
        for sd, k in (('l', 1), ('r', -1)):
            c = m[sd]; p = g(c['pied']); r = R(g(c['rp'])); pt = Vector((p.x * L + k * .022, p.y * L + hip.y, talon + p.z * L)); pit = r.to_euler().x
            av = J('ball_' + sd) - J('foot_' + sd); av = Vector((0, -av.length * 1.0, -talon + .012)); bout = pt.z + (r @ av).z; pt.z += max(0, .010 - bout)        # la pointe ne rentre pas dans le sol
            e = s.n['PIED_' + sd]; e.location = pt; e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = r.to_quaternion()
            hj = s.pb['thigh_' + sd].head; mi = (hj + pt) / 2; s.cible('GENOU_' + sd, mi + g(c['genou']).normalized() * 1.2 + Vector((k * .02, 0, 0)))
            leve = (.35 if getattr(s, 'toile', 0) else 1) * max(0, min(.6, pit)) * max(0, 1 - max(0, bout - .03) / .06); q = s.pb['ball_' + sd]; rb = D['ball_' + sd].matrix_local.to_3x3(); q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = (rb.inverted() @ Matrix.Rotation(-leve, 3, 'X') @ rb).to_quaternion()
            sh = s.pb['upperarm_' + sd].head; moy = [sum(v[a] for v in c['main']) / n for a in range(3)]; h = g(c['main']); h = Vector([moy[a] + (h[a] - moy[a]) * bras for a in range(3)]); el = g(c['coude'])
            if porte == 'bretelle' and sd == 'r': h = Vector((.10, -.46, -.28)) + .10 * (h - Vector(moy)); el = Vector((-.12, -.10, -.48))
            h.x += k * .10; h = h * (min(1, .985 / h.length)); mh = sh + h * s.brasl; s.cible('MAIN_' + sd, mh); mi = (sh + mh) / 2; d = sh + el * s.brasl + Vector((k * .04, .02, 0)) - mi; s.cible('COUDE_' + sd, mi + d.normalized() * .8); s.doigts(sd, 1.5) if porte and sd == 'r' else s.main_repos(sd, .92 + .10 * math.sin(6.283 * (ph + (.5 if sd == 'r' else 0))))
        return m['pas'] * L
    def va(s, t, genre='normale', cadence=1.0, ph0=0., **k):
        """Marche au rythme réel de la capture ; renvoie la distance parcourue depuis t=0 (à appliquer telle quelle, sinon les pieds glissent)."""
        ph = t * cadence / MARCHES[genre]['duree']; return s.marche(ph + ph0, genre, **k) * ph
    def vit(s, t, amp=1.0, ph=0.):
        """Respiration et petit transfert de poids, par-dessus une pose immobile."""
        a = 2 * math.pi * (t / 3.7 + ph); s.rot('spine_02', x=.9 * amp * math.sin(a), z=.5 * amp * math.sin(a * .41 + 1)); s.rot('spine_03', x=1.1 * amp * math.sin(a - .5)); s.rot('clavicle_l', x=0, z=-1.2 * amp * math.sin(a - .4)); s.rot('clavicle_r', x=0, z=1.2 * amp * math.sin(a - .4))
    def root(s, dz):
        b = s.pb['pelvis']; m = b.bone.matrix_local.to_3x3().inverted(); b.location = m @ Vector((0, 0, dz))
    def epaule(s, f):
        """Fusil porté à la bretelle, derrière l'épaule droite ; f doit être enfant de s.rig. Suit le buste."""
        bpy.context.view_layer.update(); b = s.pb['spine_03']; D = b.matrix.to_3x3() @ b.bone.matrix_local.to_3x3().inverted(); sh = s.pb['upperarm_r'].head; f.rotation_mode = 'QUATERNION'; f.rotation_quaternion = (D @ Matrix.Rotation(math.radians(82), 3, 'X') @ Matrix.Rotation(math.radians(90), 3, 'Y')).to_quaternion(); f.location = sh + D @ Vector((-.045, .135, -.20))
        if not getattr(s, 'sangle', None): s.sangle = curve([(0, 0, 0)] * 4, .009, M('leather'), 'SANGLE', s.rig); s.o.append(s.sangle)
        R = f.rotation_quaternion.to_matrix(); setcurve(s.sangle, [f.location + R @ Vector((0, .42, 0)), sh + D @ Vector((.02, .02, .055)), sh + D @ Vector((.02, -.105, -.10)), f.location + R @ Vector((0, -.38, -.03))])
    def fusil(s, mode='epaule'):
        s.f = rifle('FUSILP'); bake_children(s.f); return s.f
    def fige(s, name='pose'):
        """Maillage figé de la pose en cours (pour les foules)."""
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new(); mats = []
        inv = s.rig.matrix_world.inverted()
        for o in s.o:
            if o.type not in ('MESH', 'CURVE') or o.hide_render: continue
            ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev); me.transform(inv @ o.matrix_world); base = len(mats); mats += list(me.materials); n0 = len(bm.faces); bm.from_mesh(me); bm.faces.ensure_lookup_table()
            for i in range(n0, len(bm.faces)): bm.faces[i].material_index += base
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        for m in mats: me.materials.append(m)
        return me
def bake_children(e):
    for o in list(e.children_recursive):
        if o.type in ('MESH', 'CURVE'): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH')
