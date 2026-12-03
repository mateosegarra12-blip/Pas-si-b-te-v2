# Texture « crayon de couleur » (hachures obliques) du style Classe sociale.
# Produit 3 variantes qui alternent (effet dessin vivant).
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H = 1080, 1920
out = sys.argv[1]
ang = np.deg2rad(64)  # traits qui montent de bas-gauche vers haut-droite
dx, dy = np.cos(ang), -np.sin(ang)
for v in range(3):
    rng = np.random.default_rng(7 + v)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for _ in range(26000):
        x, y = rng.uniform(-80, W + 80), rng.uniform(-80, H + 80)
        L = rng.uniform(25, 110)
        light = rng.random() < 0.62
        a = int(rng.uniform(40, 105)) if light else int(rng.uniform(10, 30))
        col = (255, 255, 255, a) if light else (40, 30, 30, a)
        d.line([(x, y), (x + dx * L, y + dy * L)], fill=col, width=int(rng.choice([1, 2, 2, 3])))
    im = im.filter(ImageFilter.GaussianBlur(0.6))
    im.save(f'{out}/tex_{v}.png', optimize=True)
print('ok')
