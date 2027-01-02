"""Formes simples sans attendre : chaque « primitive » de Blender recalcule tout le décor (50 ms). Ici elle est créée dans une scène vide puis déplacée dans la vraie."""
import bpy, atexit
from mathutils import Matrix
_vrai = {}
class _Mesh:
    def __init__(s, m): s.m = m
    def __getattr__(s, n):
        f = getattr(s.m, n)
        if not n.startswith('primitive_'): return f
        def g(*a, **k):
            sc = bpy.context.scene; vl = bpy.context.view_layer; v = bpy.data.scenes.get('atelier_vide') or bpy.data.scenes.new('atelier_vide')
            with bpy.context.temp_override(scene=v, view_layer=v.view_layers[0]): r = f(*a, **k); o = bpy.context.view_layer.objects.active
            v.collection.objects.unlink(o)
            for x in bpy.context.selected_objects: x.select_set(False)
            sc.collection.objects.link(o); vl.objects.active = o; o.select_set(True); return r
        return g
class _Objet:
    def __init__(s, m): s.m = m
    def __getattr__(s, n):
        f = getattr(s.m, n)
        if n != 'transform_apply': return f
        def g(*a, location=True, rotation=True, scale=True, **k):
            L = bpy.context.selected_objects; o = bpy.context.object
            if a or k or location or rotation or not scale or len(L) != 1 or L[0] != o or o.type != 'MESH' or o.parent or o.data.users > 1 or o.children: return f(*a, location=location, rotation=rotation, scale=scale, **k)
            z = o.scale.copy(); o.data.transform(Matrix.Diagonal((*z, 1))); z.x * z.y * z.z < 0 and o.data.flip_normals(); o.scale = (1, 1, 1); return {'FINISHED'}
        return g
def active():
    if _vrai: return
    _vrai['mesh'], _vrai['object'] = bpy.ops.mesh, bpy.ops.object; bpy.ops.mesh, bpy.ops.object = _Mesh(bpy.ops.mesh), _Objet(bpy.ops.object)
