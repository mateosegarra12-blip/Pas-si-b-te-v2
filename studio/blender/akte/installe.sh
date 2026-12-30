#!/bin/bash
# Installe tout le nécessaire (une fois par machine). Rien de ce qui est téléchargé ne va dans le dépôt.
set -e
T="${RUSE_DIR:-$HOME/.cache/ruse}"; mkdir -p "$T"; cd "$T"; [ -f pret ] && exit 0
(python3 -m venv bv && bv/bin/pip -q install bpy numpy) & a=$!
(python3 -m venv v && v/bin/pip -q install numpy pillow fonttools brotli faster-whisper) & b=$!
(curl -sSfL -o mpfb.zip https://codeload.github.com/makehumancommunity/mpfb2/zip/refs/heads/master && unzip -q -o mpfb.zip) & c=$!
(curl -sSf -o mh.deb http://archive.ubuntu.com/ubuntu/pool/universe/m/makehuman/makehuman-data_1.1.1-1_all.deb && mkdir -p mh && dpkg-deb -x mh.deb mh) & d=$!
(mkdir -p police && cd police && npm pack --silent @fontsource/russo-one >/dev/null && tar xzf ./*.tgz) & e=$!
for p in $a $b $c $d $e; do wait $p; done
v/bin/python -c "
from fontTools.ttLib import TTFont
f=TTFont('police/package/files/russo-one-latin-400-normal.woff2'); f.flavor=None; f.save('r.ttf')"
cat > ext.py <<'P'
import bpy, sys, os, shutil, glob, addon_utils
import numpy as np
r = bpy.utils.user_resource('EXTENSIONS', path='user_default', create=True); d = os.path.join(r, 'mpfb')
if not os.path.exists(d): shutil.copytree(sys.argv[1], d)
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True); u = os.path.join(bpy.utils.extension_path_user('bl_ext.user_default.mpfb', create=True), 'data')
for k in ('clothes', 'skins', 'hair', 'eyes', 'eyebrows', 'eyelashes', 'teeth'): shutil.copytree(f'{sys.argv[2]}/{k}', f'{u}/{k}', dirs_exist_ok=True)
for p in glob.glob(u + '/*/*/*.npz'):
    z = np.load(p, allow_pickle=True)
    with open(p[:-4] + '.obj', 'w') as f:
        for c in z['coord']: f.write('v %f %f %f\n' % tuple(c))
        for c in z['texco']: f.write('vt %f %f\n' % tuple(c))
        for v, t in zip(z['fvert'], z['fuvs']):
            q = list(zip(v, t)); q = q[:3] if q[3][0] == q[0][0] else q; f.write('f ' + ' '.join('%d/%d' % (a + 1, b + 1) for a, b in q) + '\n')
P
bv/bin/python ext.py "$T/mpfb2-master/src/mpfb" "$T/mh/usr/share/makehuman/data"
touch pret; echo "Installation terminée : $T"
