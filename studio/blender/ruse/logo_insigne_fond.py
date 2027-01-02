"""Pose l'insigne sur un fond camouflage : python logo_insigne_fond.py <insigne.png> <sortie.png>"""
import sys
import numpy as np
from PIL import Image, ImageFilter
N = 1080; g = np.random.default_rng(7)
def tache(k, seuil):
    a = Image.fromarray((g.random((k, k)) * 255).astype('uint8')).resize((N * 2, N * 2), Image.BICUBIC).filter(ImageFilter.GaussianBlur(14)); a = np.asarray(a).astype(float); return a > np.quantile(a, seuil)
F = np.zeros((N * 2, N * 2, 3)); F[:] = (84, 96, 48)
for k, s, c in ((11, .58, (52, 64, 32)), (12, .70, (122, 112, 70)), (13, .80, (24, 28, 18))): F[tache(k, s)] = c
im = Image.fromarray(F.astype('uint8')).resize((N, N), Image.LANCZOS); y, x = np.mgrid[0:N, 0:N] / N - .5; v = 1.08 - .75 * np.hypot(x, y)[..., None]
im = Image.fromarray(np.clip(np.asarray(im) * v + g.normal(0, 3, (N, N, 1)), 0, 255).astype('uint8')).convert('RGBA'); p = Image.open(sys.argv[1]).convert('RGBA').resize((N, N), Image.LANCZOS)
o = Image.new('RGBA', (N, N), (0, 0, 0, 0)); o.paste((0, 0, 0, 190), (0, 12), p.split()[3]); im.alpha_composite(o.filter(ImageFilter.GaussianBlur(16))); im.alpha_composite(p); im.convert('RGB').save(sys.argv[2])
