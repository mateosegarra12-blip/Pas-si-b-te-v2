# Texture « crayon de couleur » du style Classe sociale : grain fin et court, pas de longues rayures.
# 3 variantes qu'on fond entre elles (la matière vit sans clignoter).
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H = 1080, 1920
out = sys.argv[1]
ang = np.deg2rad(62)
dx, dy = np.cos(ang), -np.sin(ang)
for v in range(3):
    rng = np.random.default_rng(21 + v)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for _ in range(140000):
        x, y = rng.uniform(-20, W + 20), rng.uniform(-20, H + 20)
        L = rng.uniform(5, 16)
        light = rng.random() < 0.6
        a = int(rng.uniform(22, 55)) if light else int(rng.uniform(8, 20))
        col = (255, 255, 255, a) if light else (30, 25, 25, a)
        d.line([(x, y), (x + dx * L, y + dy * L)], fill=col, width=1)
    im = im.filter(ImageFilter.GaussianBlur(0.35))
    im.save(f'{out}/tex_{v}.png', optimize=True)
print('ok')
