"""Outils de mise en scène communs à toutes les vidéos : feu, fumée, foules, étiquettes, boucle de rendu."""
from acteur import *
from bpy_extras.object_utils import world_to_camera_view as w2c
import formes
import json, sys; formes.active()
def ease(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)
def lerp(a, b, u): return a + (b - a) * u
def mixv(a, b, u): return tuple(lerp(x, y, u) for x, y in zip(a, b))
def ouvre(cache, decor):
    """Ouvre un décor. La première fois, en garde une copie où les objets bien trop détaillés sont allégés."""
    f = f'{cache}/{decor}.blend'; g = f'{cache}/{decor}-leger1.blend'
    if os.path.exists(g) and os.path.getmtime(g) >= os.path.getmtime(f): bpy.ops.wm.open_mainfile(filepath=g); return bpy.context.scene
    bpy.ops.wm.open_mainfile(filepath=f); L = [o for o in bpy.context.scene.objects if o.type == 'MESH' and len(o.data.polygons) > 90000]
    for o in L: q = o.modifiers.new('leger', 'DECIMATE'); q.ratio = .06; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH')
    if L:
        t = f'{cache}/{decor}-{os.getpid()}.blend'; bpy.ops.wm.save_as_mainfile(filepath=t, compress=False)
        try: os.replace(t, g)
        except OSError: pass      # un autre calcul vient de la faire
    return bpy.context.scene
class Verrou:
    """Un seul calcul à la fois sur la carte ; le plan suivant se prépare pendant ce temps (RUSE_VERROU = fichier)."""
    def __enter__(s):
        p = os.environ.get('RUSE_VERROU'); s.f = open(p, 'a+') if p else None
        while s.f:
            try:
                if os.name == 'nt': import msvcrt; s.f.seek(0); msvcrt.locking(s.f.fileno(), msvcrt.LK_NBLCK, 1)
                else: import fcntl; fcntl.flock(s.f, fcntl.LOCK_EX | fcntl.LOCK_NB)
                return
            except OSError: time.sleep(.1)
    def __exit__(s, *a): s.f and s.f.close()
def N(n): return bpy.data.objects[n]
class Tir:
    """Coup de feu : éclair, lumière, fumée, recul. Le bout du canon est à (0,1.05,.03) du fusil."""
    def __init__(s, f, times, force=1.0, fumee=True):
        s.f, s.times, s.force = f, times, force; s.y0 = f.location.copy(); s.r0 = f.rotation_euler.copy(); m = bpy.data.materials.get('eclair')
        if not m:
            m = bpy.data.materials.new('eclair'); m.use_nodes = True; b = bsdf(m); b.inputs['Base Color'].default_value = (1, .6, .2, 1); b.inputs['Emission Color'].default_value = (1, .55, .16, 1); b.inputs['Emission Strength'].default_value = 14
        s.e = empty('ECL', (0, 1.06, .03), f); rnd = random.Random(2)
        cyl((0, 0, 0), (0, .30, 0), .045, m, 10, 0.001, s.e)
        for i in range(7): a = i / 7 * 6.283; cyl((0, .01, 0), (math.cos(a) * rnd.uniform(.08, .15), rnd.uniform(.06, .16), math.sin(a) * rnd.uniform(.08, .15)), .018, m, 6, .001, s.e)
        s.l = light('POINT', (0, 0, 0), (0, 1, 0), 0, (1, .62, .3), .06); s.l.parent = s.e; s.l.location = (0, .15, .1); s.p = []
        if fumee:
            fm = bpy.data.materials.new('fumee'); fm.use_nodes = True; fm.surface_render_method = 'BLENDED'; n, l = nodes(fm); n.clear(); out = n.new('ShaderNodeOutputMaterial'); mx = n.new('ShaderNodeMixShader'); tr = n.new('ShaderNodeBsdfTransparent'); em = n.new('ShaderNodeEmission'); em.name = 'EM'
            tc = n.new('ShaderNodeTexCoord'); gr = n.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'; mp = n.new('ShaderNodeMapping'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 5; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; m2 = n.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; oi = n.new('ShaderNodeObjectInfo')
            l.new(tc.outputs['Object'], gr.inputs[0]); l.new(tc.outputs['Object'], nz.inputs['Vector']); l.new(gr.outputs[1], mu.inputs[0]); l.new(nz.outputs[0], mu.inputs[1]); l.new(mu.outputs[0], m2.inputs[0]); l.new(oi.outputs['Alpha'], m2.inputs[1]); l.new(m2.outputs[0], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(em.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
            nuit = bpy.context.scene.view_settings.exposure > .9; em.inputs[0].default_value = (.30, .36, .45, 1) if nuit else (.80, .74, .66, 1)
            for i in range(6): bpy.ops.mesh.primitive_plane_add(size=2); o = bpy.context.object; o.data.materials.append(fm); o.visible_shadow = False; s.p.append((o, rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(.6, 1.2)))
    def etat(s, t):
        past = [t - a for a in s.times if t >= a - 1e-6]; d = min(past) if past else 9; on = d < .085
        s.e.scale = (1, 1, 1) if on else (.0001,) * 3; s.e.rotation_euler = (0, d * 40, 0); s.l.data.energy = 90 * s.force if on else 0
        k = math.exp(-d * 9) * (1 if d < 2 else 0); s.f.location = s.y0 - s.f.rotation_euler.to_matrix() @ Vector((0, .075 * k, -.02 * k)); s.f.rotation_euler = (s.r0.x + math.radians(5) * k, s.r0.y, s.r0.z)
        cam = bpy.context.scene.camera; muz = s.f.matrix_world @ Vector((0, 1.15, .04))
        for o, a, b, c in s.p:
            if d > 2: o.hide_render = True; continue
            o.hide_render = False; g = 1 - math.exp(-d * 3.2); r = (.05 + .42 * g) * c; dr = (s.f.matrix_world.to_3x3() @ Vector((a * .22, .55 + .25 * b, .18 + .3 * d))) * g; o.location = muz + dr; o.scale = (r, r, r); o.rotation_euler = cam.rotation_euler; o.color = (1, 1, 1, max(0, .78 * (1 - d / 1.7)))
        return k
def fond(v):
    for k in ('FOND', 'FOND2', 'FOND3'): N(k).hide_render = not v
def lune(cam, t=(.3, 1, .28)):
    m = bpy.data.materials.new('lune'); m.use_nodes = True; b = bsdf(m); b.inputs['Emission Color'].default_value = (.85, .92, 1, 1); b.inputs['Emission Strength'].default_value = 2.2; d = Vector(t).normalized(); o = ball(d * 150, 5, m); o.visible_shadow = False; return o
class Foule:
    """Foule qui marche : poses figées tirées des vraies captures. genres : plusieurs démarches mélangées."""
    def __init__(s, cache, who='aus', nph=24, sacs=False, genres=('normale',), arme=0, **kw):
        a = Acteur(cache, who); s.leger(a); sacs and a.sacs(); s.g = {}; s.o = []; s.nph = nph
        if arme: f = rifle('FUSILF'); bake_children(f); f.parent = a.rig; f.scale = (.92,) * 3; a.o += [f] + list(f.children_recursive)
        for g in genres:
            L = []
            for i in range(nph):
                cyc = a.marche(i / nph, g, porte='bretelle' if arme else None, **kw)
                if arme: a.epaule(f)
                L.append(a.fige(f'{who}{g}{i}'))
            s.g[g] = (L, cyc, cyc / MARCHES[g]['duree'])
        for o in a.o: bpy.data.objects.remove(o)
    def leger(s, a):      # vus de loin et en nombre : pas de lissage supplémentaire
        for o in a.o:
            for q in o.modifiers:
                if q.type == 'SUBSURF': q.levels = q.render_levels = 0
    def ajoute(s, p, rz, cadence=1.0, ph=0, sc=1.0, genre=None):
        """cadence 1 = vitesse réelle de la démarche."""
        g = genre or list(s.g)[len(s.o) % len(s.g)]; L, cyc, v = s.g[g]; o = bpy.data.objects.new('H', L[0]); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (0, 0, math.radians(rz)); o.scale = (sc,) * 3; s.o.append((o, Vector(p), rz, v * cadence * sc, ph, sc, g)); return o
    def etat(s, t, sol=None):
        for o, p, rz, v, ph, sc, g in s.o:
            L, cyc, _ = s.g[g]; d = v * t; q = p + Matrix.Rotation(math.radians(rz), 3, 'Z') @ Vector((0, -d, 0))
            if sol: q.z = sol(q.x, q.y)
            o.location = q; o.data = L[int(((d / sc / cyc + ph) % 1) * s.nph) % s.nph]
def sol(objs):
    """Hauteur du sol sous un point."""
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); T = [BVHTree.FromObject(o, dg) for o in objs]
    def f(x, y):
        z = [h[0].z for h in (t.ray_cast(Vector((x, y, 40)), Vector((0, 0, -1))) for t in T) if h[0]]; return max(z) if z else 0
    return f
def epaule_cam(cam, t, amp=.0028):
    """Caméra tenue à l'épaule : petit flottement lent, jamais une secousse."""
    e = cam.rotation_euler; w = lambda a, b, c: math.sin(t * a + c) * .6 + math.sin(t * b + c * 2.3) * .4; cam.rotation_euler = (e[0] + amp * w(1.9, 4.3, 0), e[1] + amp * .8 * w(1.3, 3.1, 2), e[2] + amp * w(1.6, 3.7, 4))
def eevee(W, H, spp=int(os.environ.get('RUSE_SPP', 0))):
    """Moteur temps réel (RUSE_GPU=EEVEE) : beaucoup plus rapide que Cycles sur une carte graphique, rendu très proche."""
    s = bpy.context.scene; r = s.render; r.engine = 'BLENDER_EEVEE'; r.resolution_x = W; r.resolution_y = H; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; r.use_motion_blur = False
    e = s.eevee; e.taa_render_samples = spp or (6 if sum(o.type == 'LIGHT' and o.data.type == 'AREA' and not o.hide_render for o in s.objects) > 1 else 4);      # une pièce a des ombres douces : deux passes de plus
    e.use_shadows = True; e.use_raytracing = True; e.ray_tracing_options.resolution_scale = '4'; bpy.context.preferences.system.gl_texture_limit = 'CLAMP_2048'
    for l in bpy.data.lights:      # ombres douces plus nettes : moins de grain
        if l.type == 'AREA' and not l.get('reduite'): l['reduite'] = 1; l.size *= .45
        elif l.type == 'SUN': l.angle = min(l.angle, .015)
def allege():
    """Une seule copie de chaque image de peau ou de tissu, même si plusieurs personnages l'utilisent : moins de mémoire sur la carte graphique."""
    vu = {}
    for i in list(bpy.data.images):
        k = (i.name.rsplit('.', 1)[0] if i.name[-4:-3] == '.' and i.name[-3:].isdigit() else i.name, tuple(i.size), i.filepath, i.colorspace_settings.name)
        if not i.size[0]: continue
        if k in vu: i.user_remap(vu[k]); bpy.data.images.remove(i)
        else: vu[k] = i
def vite():
    """Blender tient deux copies de la scène, celle de l'écran et celle du rendu : ici l'écran ne sert qu'aux squelettes, on n'y déforme plus les corps."""
    for o in bpy.data.objects:
        if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers):
            for m in o.modifiers: m.show_viewport = False
def rendu(etat, i0, i1, t0, dossier, W, H, spp, labels=(), only=None, fps=24, bounces=4):
    """Calcule les images i0..i1-1 ; etat(t, u) place tout ; reprend là où ça s'est arrêté."""
    allege(); rapide = os.environ.get('RUSE_GPU') == 'EEVEE'; (vite(), eevee(W, H)) if rapide else setup(W, H, spp, bounces); sc = bpy.context.scene; sc.cycles.transparent_max_bounces = 96; os.makedirs(dossier, exist_ok=True); J = {}; T = time.time(); k = 0; faire = []
    def pose(i): t = i / fps; etat(t - t0, (i - i0) / max(1, i1 - i0 - 1)); epaule_cam(sc.camera, t); bpy.context.view_layer.update()
    def reperes(i):
        if labels: J[i] = [[c.x, 1 - c.y, c.z] for c in (w2c(sc, sc.camera, Vector(l['p'](i / fps - t0) if callable(l['p']) else l['p'])) for l in labels)]
    nom = lambda i: f'{dossier}/{i:05d}.jpg'
    if rapide and os.environ.get('RUSE_NIVEAUX') != '0':
        import niveaux; niveaux.simplifie([lambda i=i: pose(i) for i in sorted({i0 + round((i1 - i0 - 1) * k / 7) for k in range(8)})], W, H)
    for i in (only if only is not None else range(i0, i1)):
        faite = os.path.exists(nom(i)) and only is None
        if not faite: faire.append(i)
        if faite and not labels: continue
        if faite or not rapide: pose(i); reperes(i)
        if faite or rapide: continue
        tmp = nom(i)[:-4] + '_tmp.jpg'; sc.render.filepath = tmp; bpy.ops.render.render(write_still=True); os.replace(tmp, nom(i)); k += 1
    if rapide and faire:      # tout le plan en un seul rendu : le décor reste sur la carte entre deux images
        import traceback; pre = f'{dossier}/_plan{i0:05d}_'; fini = []
        def garde(f):
            def g(*a):
                try: f()
                except BaseException: traceback.print_exc(); sys.stdout.flush(); os._exit(1)      # sinon Blender avale l'erreur et continue avec une image fausse
            return g
        def avant(): i = faire[sc.frame_current - 1]; pose(i); reperes(i)
        def ecrite(): n = sc.frame_current; os.replace(f'{pre}{n:04d}.jpg', nom(faire[n - 1])); fini.append(n)
        h = bpy.app.handlers; a, b = garde(avant), garde(ecrite); h.frame_change_pre.append(a); h.render_write.append(b); sc.frame_start, sc.frame_end = 1, len(faire); sc.render.filepath = pre; sc.render.use_file_extension = True; sc.render.use_overwrite = True; sc.render.use_placeholder = False
        with Verrou(): T = time.time(); bpy.ops.render.render(animation=True)
        h.frame_change_pre.remove(a); h.render_write.remove(b); k = len(fini)
        if k < len(faire): raise SystemExit(f'{k} images sur {len(faire)}')
    if labels: json.dump(dict(labels=[{a: b for a, b in l.items() if a != 'p'} for l in labels], pos=J), open(f'{dossier}/lab_{i0:05d}.json', 'w'))
    if only is None: open(f'{dossier}/fin_{i0:05d}', 'w').close()
    print('RENDU', i0, i1, k, 'images', round((time.time() - T) / max(1, k), 2), 's/image', flush=True)
