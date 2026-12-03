# Texture « crayon de couleur » du style Classe sociale (calée sur les 5 vidéos source) :
# hachures obliques courtes (~15-35 px), claires ET foncées, serrées, légèrement irrégulières.
# Ni pluie (longs traits blancs isolés), ni simple bruit. 3 variantes fondues entre elles.
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H = 1080, 1920
out = sys.argv[1]
for v in range(3):
    rng = np.random.default_rng(21 + v)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for _ in range(120000):
        ang = np.deg2rad(68 + rng.normal(0, 4))
        dx, dy = np.cos(ang), -np.sin(ang)
        x, y = rng.uniform(-40, W + 40), rng.uniform(-40, H + 40)
        L = rng.uniform(12, 34)
        light = rng.random() < 0.5
        a = int(rng.uniform(26, 52)) if light else int(rng.uniform(12, 26))
        col = (255, 255, 255, a) if light else (40, 30, 25, a)
        d.line([(x, y), (x + dx * L, y + dy * L)], fill=col, width=2 if rng.random() < 0.35 else 1)
    im = im.filter(ImageFilter.GaussianBlur(0.5))
    im.save(f'{out}/tex_{v}.png', optimize=True)
print('ok')
