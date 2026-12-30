"""Gestes et poses réutilisables : nager, s'asseoir, pagayer, tenir, pousser."""
from acteur import *
def oriente(a, p, d, face, z0=1.30):
    """Corps allongé : tête vers d, ventre vers face ; p = position du buste."""
    d = Vector(d).normalized(); f = Vector(face); f = (f - d * f.dot(d)).normalized(); y = -f; x = y.cross(d); R = Matrix((x, y, d)).transposed(); a.rig.rotation_mode = 'QUATERNION'; a.rig.rotation_quaternion = R.to_quaternion(); a.rig.location = Vector(p) - d * z0
def cycle(K, u):
    n = len(K); x = (u % 1) * n; i = int(x) % n; f = x - int(x); f = f * f * (3 - 2 * f); return Vector(K[i]).lerp(Vector(K[(i + 1) % n]), f)
def jambes(a, pieds, genou=(.10, -1.2, .45), pointe=55):
    for sd, k in (('l', 1), ('r', -1)): p = pieds[0 if sd == 'l' else 1]; a.cible('PIED_' + sd, (k * p[0], p[1], p[2])); a.n['PIED_' + sd].rotation_mode = 'XYZ'; a.n['PIED_' + sd].rotation_euler = (math.radians(pointe), 0, 0); a.cible('GENOU_' + sd, (k * genou[0], genou[1], genou[2]))
def brasse(a, u, tete=38):
    """Brasse, u en cycles."""
    M_ = ((.09, -.10, 1.98), (.42, -.12, 1.78), (.42, -.32, 1.45), (.14, -.34, 1.38), (.08, -.16, 1.75)); F_ = ((.09, .06, .10), (.09, .06, .10), (.14, .18, .24), (.30, .34, .42), (.36, .12, .16))
    m, f = cycle(M_, u), cycle(F_, u)
    for sd, k in (('l', 1), ('r', -1)): a.cible('MAIN_' + sd, (k * m.x, m.y, m.z)); a.cible('COUDE_' + sd, (k * 1.2, .5, 1.3)); a.doigts(sd, .15)
    jambes(a, (f, f), (.9, -.9, .5), 60 if f.z < .3 else 20); a.rot('neck_01', x=-tete * .4); a.rot('head', x=-tete * .6)
def battement(a, t, tete=30, f=1.5):
    """Jambes de crawl, bras libres (pour porter quelque chose)."""
    w = math.sin(t * 6.283 * f); jambes(a, ((.09, .06 + .16 * w, .10), (.09, .06 - .16 * w, .10)), (.10, -1.4, .45), 60); a.rot('neck_01', x=-tete * .4); a.rot('head', x=-tete * .6); a.rot('pelvis', z=3 * w); a.rot('spine_01', x=-4)
def tient(a, c, r=.14, axe=(1, 0, 0), ferme=.7):
    """Les deux mains de chaque côté d'un objet de rayon r centré en c (repère du personnage)."""
    c, ax = Vector(c), Vector(axe).normalized()
    for sd, k in (('l', 1), ('r', -1)): p = c + ax * k * (r + .045) + Vector((0, .07, 0)); a.cible('MAIN_' + sd, p); a.cible('COUDE_' + sd, (k * .75, .35, .75)); a.doigts(sd, ferme)
def assis(a, dos=14, mains=True, bas=-.80):
    """Assis par terre, jambes pliées devant, bras sur les genoux."""
    a.root(bas); a.rot('spine_01', x=dos)
    for sd, k in (('l', 1), ('r', -1)): a.cible('PIED_' + sd, (k * .14, -.62 - .06 * k, .09)); a.cible('GENOU_' + sd, (k * .30, -1.0, 1.2)); mains and (a.cible('MAIN_' + sd, (k * .13, -.50, .56)), a.cible('COUDE_' + sd, (k * .8, -.1, .3)), a.doigts(sd, .6))
def pagaye(a, pag, t, f=.62, ph=0.):
    """Assis dans un kayak (a.rig et pag enfants du kayak, face à -y) : coups de pagaie alternés."""
    w = math.sin(6.283 * f * t + ph); v = math.cos(6.283 * f * t + ph); x, y, z = a.rig.location; c = Vector((0, -.42, 1.24)); R = Matrix.Rotation(.24 * v, 3, 'Z') @ Matrix.Rotation(.50 * w, 3, 'Y'); pag.location = Vector((x, y, z)) + c; pag.rotation_euler = R.to_euler()
    for sd, k in (('l', 1), ('r', -1)): a.cible('MAIN_' + sd, c + R @ Vector((k * .30, .05, 0)) + Vector((0, .05, .02))); a.cible('COUDE_' + sd, (k * .9, .3, .9)); a.doigts(sd, 1.5)
    a.rot('spine_01', x=9); a.rot('spine_02', y=9 * v); a.rot('head', x=-6, y=-6 * v)
