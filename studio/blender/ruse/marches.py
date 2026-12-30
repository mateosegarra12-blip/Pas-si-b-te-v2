"""Extrait des cycles de marche de vraies captures de mouvement : python marches.py <dossier des .glb> <marches.json>
Source : CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, financé par NSF EIA-0196217), libre d'usage.
Chaque cycle est mis à l'échelle de la jambe (1 = hanche -> cheville), face à -Y, et refermé pour boucler sans saccade."""
import json, struct, sys, os, glob
import numpy as np
N = 36
CLIPS = dict(normale='35_01', souple='07_01', posee='08_01', lente='07_04', vive='07_12', ferme='39_01', simple='16_15', lourde='17_08', voutee='136_09', furtive='142_22', prudente='105_18')
def lire(fn):
    b = open(fn, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); d = b[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = dict(SCALAR=1, VEC3=3, VEC4=4, MAT4=16)[a['type']]; return np.frombuffer(d, '<f4', a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], k).astype(float)
    an = j['animations'][0]; T = max((acc(s['input'])[:, 0] for s in an['samplers']), key=len); F = len(T); par = {c: i for i, x in enumerate(j['nodes']) for c in x.get('children', [])}
    P = [np.tile(x.get('translation', [0, 0, 0]), (F, 1)).astype(float) for x in j['nodes']]; Q = [np.tile(x.get('rotation', [0, 0, 0, 1]), (F, 1)).astype(float) for x in j['nodes']]
    for c in an['channels']:
        s = an['samplers'][c['sampler']]; t = acc(s['input'])[:, 0]; v = acc(s['output']); p = c['target']['path']; k = c['target']['node']
        if p == 'rotation':
            for i in range(1, len(v)): v[i] *= -1 if (v[i] * v[i - 1]).sum() < 0 else 1
        w = np.stack([np.interp(T, t, v[:, a]) for a in range(v.shape[1])], 1)
        if p == 'rotation': Q[k] = w / np.linalg.norm(w, axis=1, keepdims=True)
        elif p == 'translation': P[k] = w
    R, X = {}, {}; C = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)      # Y vers le haut, face +Z  ->  Z vers le haut, face -Y
    def go(i):
        r = q2m(Q[i])
        if i in par: a = par[i]; R[i] = R[a] @ r; X[i] = X[a] + np.einsum('fij,fj->fi', R[a], P[i])
        else: R[i], X[i] = r, P[i]
        for c in j['nodes'][i].get('children', []): go(c)
    go(0); nm = {x['name']: i for i, x in enumerate(j['nodes'])}
    return T, {n: X[i] @ C.T for n, i in nm.items()}, {n: C @ R[i] @ C.T for n, i in nm.items()}
def q2m(q):
    x, y, z, w = q.T; return np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1).reshape(-1, 3, 3)
def m2rv(M):
    """Matrices -> vecteurs de rotation (axe x angle)."""
    a = np.arccos(np.clip((np.trace(M, axis1=1, axis2=2) - 1) / 2, -1, 1)); v = np.stack([M[:, 2, 1] - M[:, 1, 2], M[:, 0, 2] - M[:, 2, 0], M[:, 1, 0] - M[:, 0, 1]], 1); s = 2 * np.sin(a); return v * np.where(s > 1e-6, a / np.maximum(s, 1e-6), .5)[:, None]
def rz(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def cycle(fn):
    T, X, R = lire(fn); dt = T[1] - T[0]; L = np.mean([np.linalg.norm(X[s + 'femur'] - X[s + 'tibia'], axis=1).mean() + np.linalg.norm(X[s + 'tibia'] - X[s + 'foot'], axis=1).mean() for s in 'lr'])
    hip = (X['lfemur'] + X['rfemur']) / 2; w = max(3, int(.5 / dt)); best = None
    vit = np.gradient(hip, dt, axis=0)[:, :2]; cap = np.arctan2(vit[:, 0], -vit[:, 1])      # cap local
    fw = np.stack([np.sin(cap), -np.cos(cap)], 1); av = ((X['lfoot'] - hip)[:, :2] * fw).sum(1)
    pic = [i for i in range(w // 5, len(T) - w // 5) if av[i] == av[max(0, i - w // 2):i + w // 2 + 1].max() and av[i] > .15 * L]
    for a, b in zip(pic, pic[1:]):
        D = (b - a) * dt; d = hip[b] - hip[a]; d[2] = 0; l = np.linalg.norm(d)
        if not .7 < D < 3.2 or l < .5 * L: continue
        droit = np.abs(((hip[a:b + 1] - hip[a])[:, :2] @ np.array([-d[1], d[0]]) / l)).max() / L
        e = sum(np.linalg.norm((X[k][b] - hip[b]) - (X[k][a] - hip[a])) for k in ('lfoot', 'rfoot', 'lwrist', 'rwrist', 'ltibia', 'rtibia', 'head')) / L + 2.5 * droit
        if best is None or e < best[0]: best = (e, a, b, d, l, D)
    if best is None: raise SystemExit('pas de cycle : ' + fn)
    e, a, b, d, l, D = best; H = rz(-np.arctan2(d[0], -d[1])); g = np.linspace(a, b, N + 1); u = g - a; u = u / u[-1]
    def ech(v): f = np.arange(len(T)); return np.stack([np.interp(g, f, v[:, k]) for k in range(v.shape[1])], 1)
    def ferme(v): return (v - (u[:, None] - .5) * (v[-1] - v[0]))[:-1]       # répartit l'écart début/fin sur tout le cycle
    o = hip[a:b].mean(0); o[2] = 0; ctr = lambda v: (ech(v) - (ech(hip)[0] * [1, 1, 0]) - u[:, None] * d) @ H.T / L
    h = ctr(hip); o = h.mean(0) * [1, 1, 0]; res = dict(duree=round(D, 3), pas=round(l / L, 4), erreur=round(float(e), 3))
    sol_ = min(ech(X[s + 'foot'])[:, 2].min() for s in 'lr') / L
    def rot(n, ref=None): M = H @ R[n] @ H.T; M = M if ref is None else M @ ref.T; g_ = np.clip(np.round(g).astype(int), 0, len(T) - 1); return ferme(m2rv(M[g_]))
    P = lambda v: np.round(v, 4).tolist()
    hz = ferme(h - o); hz[:, 2] -= sol_; res['bassin'] = P(hz)
    for k, n in (('rb', 'root'), ('rt', 'thorax'), ('rn', 'upperneck'), ('rh', 'head'), ('rs', 'lowerback')): v = rot(n); v[:, 1:] -= v[:, 1:].mean(0); res[k] = P(v)      # sans la torsion moyenne : buste droit devant
    for s in 'lr':
        f = ferme(ctr(X[s + 'foot']) - o); f[:, 2] -= sol_; v = np.gradient(np.concatenate([f, f, f]), axis=0)[N:2 * N]; bas = (f[:, 2] < f[:, 2].min() + .035) & (np.abs(v[:, 1] * N / (l / L) - 1) < .35); idx = np.where(bas)[0]
        n_ = max(1, len(idx)); w0 = f[:, 1] - np.arange(N) / N * (l / L)      # position au sol
        k0 = idx[np.argmin(np.abs(f[idx, 1]))] if len(idx) else 0; run = [k0]          # appui : bloc continu autour du milieu
        for sg in (1, -1):
            k = k0
            while bas[(k + sg) % N] and len(run) < N * .7: k += sg; run.append(k)
        run = sorted(run); y = np.array([f[k % N, 1] - k / N * (l / L) for k in run]); x = np.array([f[k % N, 0] for k in run]); glisse = np.ptp(y)
        for m, k in enumerate(run):
            q = min(1, (min(m, len(run) - 1 - m) + 0) / 4); f[k % N, 1] += q * (np.median(y) - y[m]); f[k % N, 0] += q * (np.median(x) - x[m])
        gm = int(np.round(g[run[len(run) // 2] % N])); ref = (H @ R[s + 'foot'] @ H.T)[gm]; yaw = np.arctan2(ref[1, 0], ref[0, 0]); ref = rz(-yaw * .6) @ ref
        kn, an_, hp = ctr(X[s + 'tibia']), ctr(X[s + 'foot']), ctr(X[s + 'femur']); kd = kn - (hp + an_) / 2; kd /= np.linalg.norm(kd, axis=1, keepdims=True)
        A = np.mean([np.linalg.norm(X[s + 'humerus'] - X[s + 'radius'], axis=1).mean() + np.linalg.norm(X[s + 'radius'] - X[s + 'wrist'], axis=1).mean()]) / L; sh, el, wr = ctr(X[s + 'humerus']), ctr(X[s + 'radius']), ctr(X[s + 'wrist'])
        res[s] = dict(pied=P(f), rp=P(rot(s + 'foot', ref)), genou=P(ferme(kd)), main=P(ferme((wr - sh) / A)), coude=P(ferme((el - sh) / A)), appui=[int(run[0] % N), int(run[-1] % N)], glisse=round(float(glisse), 3))
    return res
if __name__ == '__main__':
    o = {}
    for k, c in CLIPS.items():
        try: o[k] = cycle(glob.glob(f'{sys.argv[1]}/{c}*.glb')[0])
        except SystemExit as x: print(x); continue
        r = o[k]; print(f"{k:9} {c:7} durée {r['duree']}  pas {r['pas']}  vitesse {r['pas'] * .935 / r['duree']:.2f} m/s  boucle {r['erreur']}  glisse {r['l']['glisse']} {r['r']['glisse']}  appui {(r['l']['appui'][1]-r['l']['appui'][0]) % N / N:.2f} bassin {np.mean([p[2] for p in r['bassin']]):.3f} pied {max(p[2] for p in r['l']['pied']):.2f}")
    json.dump(o, open(sys.argv[2], 'w'), separators=(',', ':')); print(os.path.getsize(sys.argv[2]) // 1024, 'Ko')
