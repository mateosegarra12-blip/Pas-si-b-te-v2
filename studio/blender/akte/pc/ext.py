"""Installe l'extension MPFB et les vêtements MakeHuman pour bpy. python ext.py <mpfb> <data makehuman>"""
import bpy, sys, os, shutil, glob, addon_utils
import numpy as np
r = bpy.utils.user_resource('EXTENSIONS', path='user_default', create=True); d = os.path.join(r, 'mpfb')
if not os.path.exists(d): shutil.copytree(sys.argv[1], d)
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True); u = os.path.join(bpy.utils.extension_path_user('bl_ext.user_default.mpfb', create=True), 'data')
for k in ('clothes', 'skins', 'hair', 'eyes', 'eyebrows', 'eyelashes', 'teeth'): shutil.copytree(os.path.join(sys.argv[2], k), os.path.join(u, k), dirs_exist_ok=True)
for p in glob.glob(os.path.join(u, '*', '*', '*.npz')):
    z = np.load(p, allow_pickle=True)
    with open(p[:-4] + '.obj', 'w') as f:
        for c in z['coord']: f.write('v %f %f %f\n' % tuple(c))
        for c in z['texco']: f.write('vt %f %f\n' % tuple(c))
        for v, t in zip(z['fvert'], z['fuvs']):
            q = list(zip(v, t)); q = q[:3] if q[3][0] == q[0][0] else q; f.write('f ' + ' '.join('%d/%d' % (a + 1, b + 1) for a, b in q) + '\n')
print('EXT OK')
