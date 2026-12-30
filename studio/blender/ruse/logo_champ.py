"""Fond du logo : champ de bataille au couchant. python logo_champ.py <cache> <sortie.jpg> [taille] [échantillons]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scene import *
from arbres import *
C, out = sys.argv[1:3]; T = int(sys.argv[3]) if len(sys.argv) > 3 else 512; SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 12
ouvre(C, 'champ'); sky('aube', (-5, -4, 2.6)); P('gouttelette', (.05, .035, .02), (.13, .09, .055), 4, .9, 0, 0); cam = camera()
Arbre((-4.0, 14, 0), 180, False)
B = [Boum(p, 0, h, eau=(.20, .145, .095), feu=f, seed=s, force=1.0) for p, h, f, s in (((4.6, 15.5, 0), 7, 1.0, 6), ((-6.8, 24, 0), 8, 1.0, 3))]
look(cam, (0, 3.2, 1.25), (0, 14, 1.75), 26)
for b, t in zip(B, (.70, .62)): b.etat(t); b.face()
setup(T, T, SPP); s = bpy.context.scene; s.cycles.transparent_max_bounces = 96; s.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True); print('OK')
