"""Montage final : images + étiquettes + sous-titres + son.
python montage.py <images> <mots.json> <voix.wav> <police.ttf> <sortie.mp4> [n° d'images d'aperçu, séparés par des virgules]
RUSE_MORCEAU=a-b : seulement les images a à b-1, sans son (fait pendant que la suite se calcule) ; RUSE_COLLE=liste.txt : colle ces morceaux et ajoute le son.
Les réglages propres à la vidéo sont dans videos/<nom>.json (corrections de mots, mots en vert, bruitages, rembobinage, compteur)."""
import sys, os, json, glob, math, difflib, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
try: import cv2; cv2.setNumThreads(1)
except ImportError: cv2 = None      # sans opencv : même image, en plus lent
IMG, MOTS, VOIX, TTF, OUT = sys.argv[1:6]; AP = [int(x) for x in sys.argv[6].split(',')] if len(sys.argv) > 6 else None
C = json.load(open(os.environ['RUSE_CONF']))
W, H, FPS = 1080, 1920, 24
VERT, ROUGE, BLANC = (185, 245, 58), (255, 84, 60), (255, 255, 255)
v = wave.open(VOIX); SR = v.getframerate(); voix = np.frombuffer(v.readframes(v.getnframes()), np.int16).astype(np.float32) / 32768
DUR = len(voix) / SR + C.get('queue', .1); N = round(DUR * FPS)
police = {}
def F(s): return police.setdefault(s, ImageFont.truetype(TTF, s))
# ---------------------------------------------------------------- sous-titres
def au_script(R):
    """Le texte vient du script écrit (videos/<nom>.txt), la voix ne donne que les temps : aucune faute d'écoute à l'écran."""
    f = os.environ['RUSE_CONF'][:-5] + '.txt'
    if not os.path.exists(f): return R
    T = []
    for m in open(f, encoding='utf-8').read().replace('’', "'").split():
        if T and not any(c.isalnum() for c in m): T[-1] += m
        else: T.append(m)
    cle = lambda m: ''.join(c for c in m.lower() if c.isalnum()); q = difflib.SequenceMatcher(None, [cle(r[0]) for r in R], [cle(m) for m in T], False)
    if q.ratio() < .6: print('script trop différent de la voix : sous-titres pris dans la voix'); return R
    L = []
    for op, i, j, k, l in q.get_opcodes():
        if op == 'equal': L += [[m, r[1], r[2]] for m, r in zip(T[k:l], R[i:j])]; continue
        if k == l: continue      # mot entendu en trop
        if i == j:      # mot écrit mais pas entendu : il partage le temps du mot d'avant
            if not L: L += [[m, 0, R[0][1]] for m in T[k:l]]; continue
            p = L.pop(); M, a, b = [p[0]] + T[k:l], p[1], p[2]
        else: M, a, b = T[k:l], R[i][1], R[j - 1][2]
        n = sum(len(m) + 1 for m in M); x = a
        for m in M: y = x + (b - a) * (len(m) + 1) / n; L.append([m, x, y]); x = y
    return L
def mots():
    L = [list(w) for w in json.load(open(MOTS))]; R = []
    for w, a, b in L:
        w = w.strip()      # apostrophe, trait d'union et ponctuation isolés : collés au mot d'avant
        if w in C['colle'] or (R and w[0] in "'’-?!:"): R[-1][0] += w; R[-1][2] = b; continue
        R.append([w, a, b])
    for i, (w, a, b) in enumerate(R):
        for x, y, avant in C['corrige']:
            if w == x and (not avant or R[i - 1][0] == avant): R[i][0] = y
    R = au_script(R)
    for i in range(len(R)): R[i][2] = min(R[i][2] + .45, R[i + 1][1]) if i + 1 < len(R) else DUR
    return R
MT = mots(); VERTS = set(C['verts'])
def net(w): return w.strip('.,?!').upper()
def texte(d, xy, t, f, coul, ep, anchor='mm'): d.text(xy, t, font=f, fill=coul, stroke_width=ep, stroke_fill=(0, 0, 0), anchor=anchor)
def soustitre(im, t):
    for w, a, b in MT:
        if a - .02 <= t < b:
            s = net(w); f = F(104)
            while f.getlength(s) > 930: f = F(f.size - 4)
            k = min(1, (t - a + .05) / .10); z = round(f.size * (1.16 - .16 * k)); texte(ImageDraw.Draw(im), (W / 2, H * .70), s, F(z), VERT if s in VERTS else BLANC, 9); return
# ---------------------------------------------------------------- étiquettes
LAB = {}
for j in glob.glob(IMG + '/lab_*.json'):
    o = json.load(open(j))
    for i, p in o['pos'].items(): LAB[int(i)] = (int(os.path.basename(j)[4:9]), o['labels'], p)
def fleche(d, a, b, coul, ep=7, tete=30):
    an = math.atan2(b[1] - a[1], b[0] - a[0])
    for c, e in (((0, 0, 0), ep + 7), (coul, ep)):
        d.line((a, b), fill=c, width=e)
        for s in (-.5, .5): d.line((b, (b[0] - tete * math.cos(an + s), b[1] - tete * math.sin(an + s))), fill=c, width=e)
        for q in (a, b): d.ellipse((q[0] - e / 2, q[1] - e / 2, q[0] + e / 2, q[1] + e / 2), fill=c)
def lisse(u): u = max(0, min(1, u)); return 1 - (1 - u) ** 3
def etiquettes(im, i, t):
    if i not in LAB: return
    i0, L, P = LAB[i]; d = ImageDraw.Draw(im); tl = (i - i0) / FPS; A = [None, None]
    for l, (x, y, z) in zip(L, P):
        if not (l['on'] <= tl < l['off']) or z < 0: continue
        if l['txt'] == '15 METER': continue
        if l['txt'][0] != '@' and not (.02 < x < .98 and .02 < y < .98): continue      # la cible est sortie de l'image : pas de flèche dans le vide
        u = lisse((tl - l['on']) / .22); x *= W; y *= H
        if l['txt'] in ('@A', '@B'): A['@A@B'.index(l['txt']) // 2] = (x, y); continue
        c = dict(v=VERT, r=ROUGE, b=BLANC)[l['coul']]; f = F(66 if len(l['txt']) > 2 else 104)
        w = f.getlength(l['txt']) / 2; tx = min(max(x + l['dx'] * W, w + 40), W - w - 40); ty = min(max(y + l['dy'] * H, 230), H * (.64 if l['dy'] else .84))
        if l['dx'] or l['dy']:
            h = f.size * .55; dx, dy = x - tx, y - ty; k = min((w + 16) / max(1, abs(dx)), (h + 12) / max(1, abs(dy)), .8); a = (tx + dx * k, ty + dy * k); fleche(d, a, (a[0] + (x - a[0]) * u * .97, a[1] + (y - a[1]) * u * .97), c)
        texte(d, (tx, ty), l['txt'], F(max(8, round(f.size * (.7 + .3 * u)))), c, 7)
    if all(A):
        u = lisse((tl - next(l['on'] for l in L if l['txt'] == '@A')) / .3); a, b = A; m = ((a[0] + b[0]) / 2 + 0, (a[1] + b[1]) / 2)
        for q in (a, b): fleche(d, m, (m[0] + (q[0] - m[0]) * u, m[1] + (q[1] - m[1]) * u), VERT)
        for l, (x, y, z) in zip(L, P):
            if l['txt'] == '15 METER' and tl >= l['on']: texte(d, (x * W - 40 - F(66).getlength('15 METER') / 2, y * H), l['txt'], F(66), VERT, 7)
def compteur(im, t):
    c = C.get('compteur')
    if c and c['t0'] <= t < c['t2']:
        n = round(c['n'] * lisse((t - c['t0']) / (c['t1'] - c['t0']))); d = ImageDraw.Draw(im); texte(d, (W / 2, H * .19), f'{n:,}'.replace(',', ' ' if C.get('langue') == 'fr' else '.'), F(170), VERT, 11); texte(d, (W / 2, H * .19 + 125), c['txt'], F(66), BLANC, 7)
# ---------------------------------------------------------------- image
yy, xx = np.mgrid[0:H, 0:W]; VIG = (1 - .26 * np.clip((((xx / W - .5) * 1.25) ** 2 + ((yy / H - .5) * 1.1) ** 2) * 1.9 - .25, 0, 1))[..., None].astype(np.float32)
grain = [np.random.default_rng(s).normal(0, 3.0, (H // 2, W // 2, 1)).astype(np.float32).repeat(2, 0).repeat(2, 1) for s in range(4)]
def lire(i): return Image.open(f'{IMG}/{i:05d}.jpg').resize((W, H), Image.LANCZOS)
if cv2:
    X = np.arange(256) / 255; COURBE = np.clip((X + .16 * (X - .5) * (1 - np.abs(2 * X - 1))) * 255 + .5, 0, 255).astype(np.uint8); SAT = np.eye(3, dtype=np.float32) * 1.10 - .10 / 3
    VIG8 = np.round(VIG * 255).astype(np.uint8).repeat(3, 2); GRAIN = [np.round(g).astype(np.int16).repeat(3, 2) for g in grain]
def etalonne(a, i):
    """Netteté, halo des lumières, contraste, couleurs, bords sombres et grain."""
    a = cv2.addWeighted(a, 1.6, cv2.GaussianBlur(a, (11, 11), 2.2), -.6, 0); p = cv2.resize(a, (W // 6, H // 6), interpolation=cv2.INTER_AREA).astype(np.float32); m = np.clip((p.min(2, keepdims=True) - 236) / 19, 0, 1)
    if m.sum() > 6: b = p * m; b = sum(cv2.GaussianBlur(b, (0, 0), s) * f for s, f in ((3, .55), (11, .9), (26, .9))) * np.array((1, .82, .55), np.float32); a = cv2.add(a, cv2.resize(np.clip(b, 0, 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_LINEAR))
    return cv2.add(cv2.multiply(cv2.transform(cv2.LUT(a, COURBE), SAT), VIG8, scale=1 / 255), GRAIN[i % 4], dtype=cv2.CV_8U)
def image(i):
    t = i / FPS; r = C.get('rembobine'); rem = r and round(r['t0'] * FPS) <= i < round(r['t1'] * FPS)
    if rem:      # retour rapide sur les plans déjà vus
        u = min(1, max(0, (t - r['t0']) / (r['t1'] - r['t0']))); k = int(r['de'] + (r['a'] - r['de']) * u); im = lire(k); a = np.asarray(im).copy(); g = np.random.default_rng(i)
        for _ in range(7): y = int(g.integers(0, H - 130)); h = int(g.integers(12, 120)); a[y:y + h] = np.roll(a[y:y + h], int(g.integers(-90, 90)), 1)
        a[:, :, 0] = np.roll(a[:, :, 0], 9, 1); a[:, :, 2] = np.roll(a[:, :, 2], -9, 1); im = Image.fromarray(a)
    else: im = lire(i)
    if cv2: a = etalonne(np.asarray(im), i)
    else:
        im = im.filter(ImageFilter.UnsharpMask(2.2, 60, 2)); p = im.resize((W // 6, H // 6)); a = np.asarray(p).astype(np.float32); m = np.clip((a.min(2, keepdims=True) - 236) / 19, 0, 1)
        if m.sum() > 6: b = Image.fromarray((a * m).astype(np.uint8)); b = sum(np.asarray(b.filter(ImageFilter.GaussianBlur(s)).resize((W, H), Image.BILINEAR)).astype(np.float32) * f for s, f in ((3, .55), (11, .9), (26, .9))) * np.array((1, .82, .55), np.float32)
        else: b = 0
        a = np.asarray(im).astype(np.float32) + b; x = a / 255; x = np.clip(x + .16 * (x - .5) * (1 - np.abs(2 * x - 1)), 0, 1); l = x.mean(2, keepdims=True); x = l + (x - l) * 1.10; a = x * 255 * VIG + grain[i % 4]
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    if rem:
        for q in range(2):
            x0 = W / 2 - 150 + q * 150
            for e, c in ((12, (0, 0, 0)), (0, VERT)): d.polygon([(x0 - e * 1.6, H * .36), (x0 + 130 + e, H * .36 - 95 - e * 1.4), (x0 + 130 + e, H * .36 + 95 + e * 1.4)], fill=c)
    else: etiquettes(im, i, t)
    compteur(im, t); soustitre(im, t); return im
# ---------------------------------------------------------------- son
def son():
    n = int(DUR * SR); R = np.random.default_rng(1); out = np.zeros((n, 2), np.float32)
    def bruit(k, bas=None, haut=None):
        f = np.fft.rfft(R.normal(0, 1, k)); q = np.fft.rfftfreq(k, 1 / SR); g = np.ones_like(q)
        if bas: g *= 1 / (1 + (q / bas) ** 4)
        if haut: g *= 1 - 1 / (1 + (q / haut) ** 4)
        x = np.fft.irfft(f * g, k); return (x / (np.abs(x).max() + 1e-9)).astype(np.float32)
    def pose(x, t, g=1., pan=0.):
        i = int(t * SR); j = max(0, -i); x = x[j:]; i = max(0, i); x = x[:max(0, n - i)]; out[i:i + len(x), 0] += x * g * (1 - max(0, pan)); out[i:i + len(x), 1] += x * g * (1 + min(0, pan))
    def tps(s): return np.arange(int(s * SR)) / SR
    def tir():
        t = tps(1.6); a = bruit(len(t), 7000) * np.exp(-t * 34); b = bruit(len(t), 900) * np.exp(-t * 7) * .55; c = np.sin(2 * np.pi * (52 * t + 60 * (1 - np.exp(-t * 26)) / 26)) * np.exp(-t * 11) * .9; e = bruit(len(t), 1500, 200) * np.exp(-np.abs(t - .28) * 8) * .12; return np.tanh((a * 1.2 + b + c + e) * 1.7) * .8
    def tirloin(): t = tps(1.4); return bruit(len(t), 700) * np.exp(-t * 6) + bruit(len(t), 420) * np.exp(-np.abs(t - .3) * 5) * .4
    def goutte(): t = tps(.16); f = 780 + 900 * t / .16 + R.uniform(-90, 90); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * np.minimum(1, t * 900)
    def clic(): t = tps(.09); return (np.sin(2 * np.pi * 2350 * t) * .5 + np.sin(2 * np.pi * 3710 * t) * .35 + bruit(len(t), None, 2500) * .5) * np.exp(-t * 70)
    def metal(): t = tps(.45); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) * a for f, k, a in ((1180, 12, .5), (2630, 18, .35), (4170, 26, .25))) + bruit(len(t), None, 1500) * np.exp(-t * 90) * .7
    def pas(): t = tps(.22); return bruit(len(t), 480) * np.exp(-t * 26) + bruit(len(t), 4200, 1200) * np.exp(-np.abs(t - .05) * 45) * .22
    def pop(): t = tps(.10); return np.sin(2 * np.pi * (420 * t + 2600 * t * t)) * np.exp(-t * 36)
    def souffle(s=.4): t = tps(s); u = t / s; return bruit(len(t), 5200, 350) * np.sin(np.pi * u) ** 2 * (.4 + .6 * u)
    def retour(s): t = tps(s); return (np.sin(2 * np.pi * np.cumsum(500 + 1700 * t / s + 260 * np.sin(2 * np.pi * 21 * t)) / SR) * .32 + bruit(len(t), 6000, 900) * .5 * (.6 + .4 * np.sin(2 * np.pi * 27 * t))) * np.minimum(1, np.minimum(t, s - t) * 25)
    def corde(): t = tps(.5); return bruit(len(t), 1900, 500) * (np.sin(2 * np.pi * 34 * t) > .2) * np.sin(np.pi * t / .5) * .8
    def boum(): t = tps(3.2); return np.tanh((bruit(len(t), 5000) * np.exp(-t * 22) * .9 + bruit(len(t), 260) * np.exp(-t * 2.2) * 1.1 + bruit(len(t), 1400, 120) * np.exp(-np.abs(t - .35) * 3) * .28 + np.sin(2 * np.pi * (34 * t + 70 * (1 - np.exp(-t * 14)) / 14)) * np.exp(-t * 3.4) * 1.2) * 1.8) * .85 * np.minimum(1, (3.2 - t) * 4)
    def boumeau(): t = tps(2.6); return np.tanh((bruit(len(t), 170) * np.exp(-t * 2.4) * 1.5 + np.sin(2 * np.pi * (30 * t + 60 * (1 - np.exp(-t * 12)) / 12)) * np.exp(-t * 3) * 1.3) * 1.9) * .85 * np.minimum(1, (2.6 - t) * 4)
    def plouf(): t = tps(.7); return bruit(len(t), 2600, 250) * np.exp(-t * 9) * np.minimum(1, t * 120) + np.sin(2 * np.pi * (240 * t - 90 * t * t)) * np.exp(-t * 16) * .5
    def bulle(): t = tps(.12); f = R.uniform(260, 620) * (1 + 3.5 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / .12) ** 2
    def tic(): t = tps(.05); return (np.sin(2 * np.pi * 3100 * t) * .5 + bruit(len(t), 6000, 1800) * .6) * np.exp(-t * 130)
    def bonbon(): t = tps(.06); return (np.sin(2 * np.pi * R.uniform(2300, 3300) * t) * .6 + bruit(len(t), 7000, 1500) * .3) * np.exp(-t * 95)
    def boite(): t = tps(.12); return bruit(len(t), 900, 90) * np.exp(-t * 45)
    def scie(): t = tps(.30); return bruit(len(t), 5200, 700) * (.35 + .65 * (np.sin(2 * np.pi * 62 * t) > 0)) * np.sin(np.pi * t / .30) ** .7 * .8
    def siffle(): t = tps(.75); f = 2100 - 1500 * (t / .75) ** 1.6; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .45 + bruit(len(t), 3000, 600) * .25) * (t / .75) ** 1.4 * np.minimum(1, (.75 - t) * 60)
    def ricochet(): t = tps(.6); f = 3300 * np.exp(-t * 1.9); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * .5 + bruit(len(t), 3800, 300) * np.exp(-t * 38)
    def crayon(): t = tps(.20); return bruit(len(t), 6500, 1800) * np.sin(np.pi * t / .20) * (.6 + .4 * np.sin(2 * np.pi * 45 * t))
    def grince(): t = tps(.65); f = 210 + 90 * np.sin(np.pi * t / .65) + 14 * np.sin(2 * np.pi * 27 * t); return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .22 + bruit(len(t), 1500, 300) * .3) * np.sin(np.pi * t / .65)
    def chute(): t = tps(1.3); return bruit(len(t), 330) * np.exp(-t * 5) * 1.1 + bruit(len(t), 2600, 300) * np.exp(-t * 9) * .5
    S = dict(scie=scie, siffle=siffle, ricochet=ricochet, crayon=crayon, grince=grince, chute=chute, boum=boum, boumeau=boumeau, plouf=plouf, bulle=bulle, tic=tic, bonbon=bonbon, boite=boite, tir=tir, tirloin=tirloin, goutte=goutte, clic=clic, metal=metal, pas=pas, pop=pop, souffle=souffle, corde=corde)
    for nom, t, g in C['sons']: pose(S[nom](), t, g, float(R.uniform(-.25, .25)) if nom in ('goutte', 'pas', 'tirloin', 'bulle', 'bonbon', 'boite') else 0)
    for nom, a, b, dt, g in C['suites']:
        t = a
        while t < b: pose(S[nom](), t, g * R.uniform(.75, 1.1), float(R.uniform(-.3, .3))); t += dt * R.uniform(.94, 1.06)
    r = C.get('rembobine'); r and pose(retour(r['t1'] - r['t0']), r['t0'], .30)
    for i0, L, _ in {json.dumps(x[1]) + str(x[0]): x for x in LAB.values()}.values():
        for l in L:
            if l['off'] > l['on'] and l['txt'][0] != '@': pose(pop(), i0 / FPS + l['on'], .16)
    T = np.arange(n) / SR
    for nom, a, b, g in C['ambiances']:
        i, j = int(a * SR), min(n, int(b * SR)); k = j - i; t = np.arange(k) / SR; bord = np.minimum(1, np.minimum(t, (k - 1) / SR - t) * 12)
        for c in (0, 1): x = bruit(k, 230, 40) * (.8 + .2 * np.sin(t * 1.3 + c)) if nom == 'eau' else bruit(k, 420, 60) * (.55 + .45 * np.sin(2 * np.pi * 23 * t + c)) if nom == 'avions' else bruit(k, 520, 60) * (.75 + .25 * np.sin(t * .9 + c)) if nom == 'vent' else bruit(k, 1500, 120) * (.35 + .65 * np.sin(np.pi * t / 3.4 + c * .3) ** 2); out[i:j, c] += x * bord * g
    # nappe de tension grave, qui bat comme un coeur
    for f, g in ((55, .5), (82.4, .3), (110.3, .16), (164.8, .07)):
        for c in (0, 1): out[:, c] += np.sin(2 * np.pi * (f * (1 + .0009 * (c * 2 - 1))) * T + c) * g * .055 * (1 + .25 * np.sin(T * .7 + f))
    bt = 60 / 92; t = 0
    while t < DUR - .3:
        for q, g in ((0, 1), (.19, .6)): u = tps(.3); pose(np.sin(2 * np.pi * (46 * u + 40 * (1 - np.exp(-u * 30)) / 30)) * np.exp(-u * 15), t + q, .13 * g)
        t += bt * 2
    e = np.convolve(np.abs(voix), np.ones(2400) / 2400, 'same'); duck = 1 - .42 * np.clip(e / .05, 0, 1); duck = np.pad(duck, (0, max(0, n - len(duck))), constant_values=1)[:n]; vv = np.pad(voix, (0, max(0, n - len(voix))))[:n] / np.abs(voix).max() * .80
    out = out * duck[:, None] + vv[:, None]; out = np.tanh(out * 1.05) * .93; f = OUT + '.wav'
    with wave.open(f, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
    return f
def octets(i): return image(i).tobytes()
if __name__ == '__main__':
    if AP:
        for i in AP: image(i).save(f'{OUT}_{i:05d}.jpg', quality=90)
        sys.exit()
    ff = os.environ.get('FFMPEG', 'ffmpeg'); brut = ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-']; x264 = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-maxrate', '9M', '-bufsize', '9M', '-pix_fmt', 'yuv420p']; audio = ['-af', 'loudnorm=I=-14:TP=-1.2:LRA=9', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT]
    def fini(p):
        if p.wait(): sys.exit('ffmpeg a échoué')
    if os.environ.get('RUSE_MORCEAU'):
        a, b = map(int, os.environ['RUSE_MORCEAU'].split('-')); p = subprocess.Popen([ff, '-y', '-v', 'error', *brut, *x264, '-threads', '2', '-video_track_timescale', '12288', OUT], stdin=subprocess.PIPE)
        for i in range(a, min(b, N)): p.stdin.write(octets(i))
        p.stdin.close(); fini(p); print('OK', OUT); sys.exit()
    wav = son()
    if os.environ.get('RUSE_COLLE'): fini(subprocess.Popen([ff, '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', os.environ['RUSE_COLLE'], '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', *audio]))
    else:
        from multiprocessing import Pool
        p = subprocess.Popen([ff, '-y', '-v', 'error', *brut, '-i', wav, *x264, *audio], stdin=subprocess.PIPE)
        with Pool(max(2, min(8, os.cpu_count() or 4))) as q:
            for b in q.imap(octets, range(N), chunksize=4): p.stdin.write(b)
        p.stdin.close(); fini(p)
    os.remove(wav); print('OK', OUT, N, 'images', round(DUR, 2), 's')
