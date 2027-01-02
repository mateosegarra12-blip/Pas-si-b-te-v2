"""Gestes de la vidéo 05 : sauter par-dessus un cheval, creuser à plat ventre, ramper, s'accroupir dans une caisse, courir."""
from gestes import *
def neutre(a):
    """Remet le corps droit avant une pose faite à la main."""
    for b in a.pb:
        if b.name[:5] in ('pelvi', 'spine', 'neck_', 'head', 'clavi', 'thigh', 'calf_', 'ball_') or b.name[:4] in ('hand', 'thum'): b.rotation_mode = 'XYZ'; b.rotation_euler = (0, 0, 0)
    a.root(0); [(setattr(a.n['PIED_' + s], 'rotation_mode', 'XYZ'), setattr(a.n['PIED_' + s], 'rotation_euler', (0, 0, 0))) for s in 'lr']
def _e(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)
def _cl(K, x):
    """Courbe douce passant par les points K = [(x, valeur ou triplet)]."""
    if x <= K[0][0]: return Vector(K[0][1])
    for (x0, a), (x1, b) in zip(K, K[1:]):
        if x <= x1: return Vector(a).lerp(Vector(b), _e((x - x0) / (x1 - x0)))
    return Vector(K[-1][1])
def penche(a, bassin, phi, rz):
    """Corps penché de phi degrés vers l'avant, bassin au point donné du monde. Renvoie f(p) : monde vers repère du personnage."""
    R = Matrix.Rotation(math.radians(rz), 3, 'Z') @ Matrix.Rotation(math.radians(phi), 3, 'X'); a.rig.rotation_mode = 'XYZ'; a.rig.rotation_euler = R.to_euler('XYZ'); a.rig.location = Vector(bassin) - R @ Vector((0, 0, .98)); I = R.inverted(); return lambda p: I @ (Vector(p) - a.rig.location)
def saute(a, t, tc, p=(0, -9, 0), rz=180, h=1.36, cadence=1.35, loin=9, sortie=None, genre='vive'):
    """Saut groupé par-dessus un cheval posé en p. tc = instant où les mains touchent ; rz = direction de course (180 : vers +y).
    Court, s'élève, pose les mains, passe les genoux entre les bras, atterrit, repart. sortie = angle de la marche après le saut."""
    x = t - tc; c = Vector(p); M_ = Matrix.Rotation(math.radians(rz), 3, 'Z'); W = lambda u, v, z: c + M_ @ Vector((v, -u, 0)) + Vector((0, 0, z))      # u : avance, v : côté gauche
    A, B = -.34, .52      # appel, réception
    if x < A:      # course d'élan
        k = x - A; a.rig.rotation_mode = 'XYZ'; neutre(a); d = a.va(k, genre, cadence, .1, pench=7, bras=1.3); a.place(W(-1.25 + d, 0, 0), rz); return d
    if x < B + .36:
        u = -1.25 + (x - A) * 2.85 if x < B else 1.20 + .12 * _e((x - B) / .3); z = _cl([(A, (.90, 0, 0)), (-.12, (1.30, 0, 0)), (.10, (1.86, 0, 0)), (.26, (1.78, 0, 0)), (B, (.98, 0, 0)), (B + .13, (.66, 0, 0)), (B + .36, (.96, 0, 0))], x).x; phi = _cl([(A, (10, 0, 0)), (0, (44, 0, 0)), (.14, (38, 0, 0)), (.32, (4, 0, 0)), (B, (4, 0, 0)), (B + .13, (20, 0, 0)), (B + .36, (2, 0, 0))], x).x
        neutre(a); L = penche(a, W(u, 0, z), phi, rz); g = _e((x - A) / .10)
        for sd, k in (('l', 1), ('r', -1)):
            # pieds : poussent au sol, se groupent sous le bassin, se tendent devant, touchent le sol
            if x < -.20: f = W(-1.25 + .1 * k, k * .09, .09 + max(0, x - A - .05) * 1.2)
            elif x < .36: f = W(*_cl([(-.20, (-1.15, 0, .30)), (-.04, (u - .42, 0, 1.18)), (.12, (u + .10, 0, 1.44)), (.24, (u + .38, 0, 1.36)), (.36, (u + .34, 0, .80))], x)); f += M_ @ Vector((k * .085, 0, 0))
            elif x < B: f = W(*_cl([(.36, (u + .34, 0, .80)), (B, (1.34, 0, .09))], x)); f += M_ @ Vector((k * .11, 0, 0))
            else: f = W(1.34, k * .11, .09)
            a.cible('PIED_' + sd, L(f)); a.n['PIED_' + sd].rotation_euler = (math.radians(_cl([(A, (0, 0, 0)), (-.15, (45, 0, 0)), (.1, (20, 0, 0)), (.3, (-15, 0, 0)), (B, (0, 0, 0))], x).x - phi), 0, 0); a.cible('GENOU_' + sd, (k * .16, -1.5, .95))
            # mains : vers le dessus du cheval, appui, puis bras devant pour l'équilibre
            m = W(*_cl([(A, (-1.0, .30, 1.05)), (-.02, (-.02, .24, h + .02)), (.15, (-.02, .24, h + .02)), (.34, (u + .18, .42, 1.55)), (B + .1, (u + .42, .34, 1.02)), (B + .36, (u + .05, .27, .88))], x)); m += M_ @ Vector(((k - 1) * abs((M_.inverted() @ (m - c)).x), 0, 0)); a.cible('MAIN_' + sd, L(m)); a.cible('COUDE_' + sd, (k * .9, .6, 1.2)); a.doigts(sd, .2 if -.1 < x < .2 else .7)
        a.rot('neck_01', x=-phi * .35); a.rot('head', x=-phi * .35); a.visage(closure=0); return 0
    k = x - B - .36; neutre(a); rs = rz if sortie is None else rz + sortie * _e(k / .5); q = Matrix.Rotation(math.radians(rs), 3, 'Z'); d = a.va(k, 'normale', 1.15, .0); dd = max(0, d); a.place(W(1.32, 0, 0) + q @ Vector((0, -dd, 0)), rs); return d
def ventre(a, p, t, f=1.1, creuse=True, avance=0., bol=None, sol=None, fouille=.50):
    """À plat ventre dans un tunnel, tête vers +y. p = poitrine. creuse : gratte devant lui avec son bol ; sinon rampe (avance en m donne le rythme)."""
    neutre(a); oriente(a, p, (0, 1, 0), (0, 0, -1)); w = 6.283 * f * t; bas = .17      # bas : hauteur de la poitrine au-dessus du sol du tunnel
    a.rot('spine_01', x=-7); a.rot('spine_03', x=-6)
    if creuse:
        s = .5 + .5 * math.sin(w); c = .5 + .5 * math.cos(w); md = Vector((-.10 - .05 * c, .10 * c - .02, 1.52 + fouille * .55 * s)); mg = Vector((.20, -.14, 1.58)); a.cible('MAIN_r', md); a.cible('MAIN_l', mg); a.cible('COUDE_r', (-.7, -.5, 1.0)); a.cible('COUDE_l', (.65, -.6, 1.2)); a.doigts('r', 1.2); a.doigts('l', .3); a.rot('spine_02', z=5 * math.sin(w)); jambes(a, ((.10, -.03, .12), (.10, -.03, .17)), (.18, -1.2, .45), 62); a.rot('neck_01', x=-22); a.rot('head', x=-26, z=4 * math.sin(w * .5))
        if bol: bol.parent = a.rig; bol.location = md + Vector((.0, -.02, .09)); bol.rotation_euler = (math.radians(-70 + 50 * c), 0, 0)
    else:
        w = avance / .62 * 6.283
        for sd, k in (('l', 1), ('r', -1)): s = math.sin(w * k if 0 else w + (0 if k > 0 else math.pi)); v = max(0, math.cos(w + (0 if k > 0 else math.pi))); a.cible('MAIN_' + sd, (k * .19, -.14 + .07 * v, 1.60 + .16 * s)); a.cible('COUDE_' + sd, (k * .75, -.5, 1.15)); a.doigts(sd, .4); a.cible('PIED_' + sd, (k * (.12 + .03 * v), -.02, .22 - .14 * s)); a.n['PIED_' + sd].rotation_euler = (math.radians(60), 0, 0); a.cible('GENOU_' + sd, (k * .7, -.9, .5))
        a.rot('spine_02', z=6 * math.sin(w)); a.rot('neck_01', x=-24); a.rot('head', x=-26)
def accroupi(a, dos=26, mains=None, tete=-14):
    """Recroquevillé dans la caisse, genoux contre la poitrine. mains = ((x,y,z) gauche, droite)."""
    neutre(a); a.root(-.78); a.rot('spine_01', x=dos * .5); a.rot('spine_02', x=dos * .5); a.rot('head', x=tete)
    for sd, k in (('l', 1), ('r', -1)): a.cible('PIED_' + sd, (k * .13, -.36, .09)); a.cible('GENOU_' + sd, (k * .32, -1.2, 1.1)); p = mains[0 if k > 0 else 1] if mains else (k * .17, -.44, .48); a.cible('MAIN_' + sd, p); a.cible('COUDE_' + sd, (k * .8, .05, .35)); a.doigts(sd, .8)
def court(a, t, p, rz, cadence=1.7, ph=0., genre='vive', pench=12):
    """Course penchée ; renvoie la distance."""
    neutre(a); d = a.va(t, genre, cadence, ph, pench=pench, bras=1.5); q = Matrix.Rotation(math.radians(rz), 3, 'Z') @ Vector((0, -d, 0)); a.place(Vector(p) + q, rz); return d
