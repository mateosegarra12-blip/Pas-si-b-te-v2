"""Fabrique une vidéo « Ruse de guerre » sur un PC (Windows, Linux). Lancé par ruse.ps1, bibliothèque standard seulement.
python ruse.py <vidéo> [--voix fichier.mp3] [--langue de] [--carte auto|oui|non] [--essai]"""
import sys, os, subprocess, json, time, argparse, urllib.request, zipfile, tarfile, io, shutil, hashlib, glob, re, ctypes
from concurrent.futures import ThreadPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); PROG = os.path.join(ICI, 'programme'); T = os.environ['RUSE_DIR']; UV = os.environ['RUSE_UV']; WIN = os.name == 'nt'
PY = os.path.join(T, 'py', 'Scripts' if WIN else 'bin', 'python.exe' if WIN else 'python')
ENV = dict(os.environ, PYTHONUTF8='1', PYTHONUNBUFFERED='1', PYTHONDONTWRITEBYTECODE='1', HF_HUB_DISABLE_XET='1', HF_HUB_DISABLE_SYMLINKS_WARNING='1', HF_HOME=os.path.join(T, 'whisper'), BLENDER_USER_RESOURCES=os.path.join(T, 'blender')); ENV.pop('RUSE_GPU', None)
def dit(*a): print(*a, flush=True)
def stop(m): dit('\nARRÊT : ' + m); sys.exit(1)
def lance(cmd, journal, env=None, quoi=''):
    with open(journal, 'w', encoding='utf-8') as f: r = subprocess.run([str(x) for x in cmd], stdout=f, stderr=subprocess.STDOUT, env=env or ENV, cwd=PROG).returncode
    if r:
        fin = open(journal, encoding='utf-8', errors='replace').read()[-1500:]; dit(fin)
        if WIN and 'DLL load failed' in fin: dit("Il manque sûrement un composant Microsoft gratuit : installe https://aka.ms/vs/17/release/vc_redist.x64.exe puis relance.")
        stop(f'{quoi or "une étape"} a échoué. Envoie à Claude le fichier {journal}')
def prend(url, nom):
    f = os.path.join(T, nom)
    if os.path.exists(f): return f
    for k in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'ruse'}), timeout=60) as r, open(f + '.tmp', 'wb') as o: shutil.copyfileobj(r, o, 1 << 20)
            os.replace(f + '.tmp', f); return f
        except Exception as e: err = e; time.sleep(3 * (k + 1))
    stop(f'téléchargement impossible ({url}) : {err}')
def installe():
    ok = os.path.join(T, 'installe-1')
    if os.path.exists(ok): return
    if shutil.disk_usage(T).free < 8e9: stop('il faut au moins 8 Go libres sur le disque.')
    dit('Première fois : installation (quelques Go à télécharger, une seule fois).'); J = os.path.join(T, 'journal-installation.txt')
    dit('  1/4 Blender et les outils Python...')
    if not os.path.exists(PY): lance([UV, 'venv', '--python', '3.13', os.path.join(T, 'py')], J, quoi='Python')
    lance([UV, 'pip', 'install', '--python', PY, 'bpy==5.3.1', 'numpy', 'pillow', 'fonttools', 'brotli', 'faster-whisper', 'imageio-ffmpeg'], J, quoi="l'installation des outils")
    dit('  2/4 Personnages...'); z = prend('https://codeload.github.com/makehumancommunity/mpfb2/zip/refs/heads/master', 'mpfb.zip')
    with zipfile.ZipFile(z) as f: f.extractall(os.path.join(T, 'mpfb'))
    dit('  3/4 Vêtements et visages...'); b = open(prend('http://archive.ubuntu.com/ubuntu/pool/universe/m/makehuman/makehuman-data_1.1.1-1_all.deb', 'mh.deb'), 'rb').read(); p = 8; mh = os.path.join(T, 'mh')
    while p < len(b):      # un .deb est une archive « ar »
        nom = b[p:p + 16].decode().strip().strip('/'); n = int(b[p + 48:p + 58]); d = b[p + 60:p + 60 + n]; p += 60 + n + n % 2
        if nom.startswith('data.tar'):
            with tarfile.open(fileobj=io.BytesIO(d)) as t: t.extractall(mh, [m for m in t.getmembers() if m.isfile() and '/makehuman/data/' in m.name], filter='data')
    lance([PY, os.path.join(ICI, 'ext.py'), os.path.join(T, 'mpfb', 'mpfb2-master', 'src', 'mpfb'), os.path.join(mh, 'usr', 'share', 'makehuman', 'data')], J, quoi="l'installation des personnages")
    dit('  4/4 Police...'); u = json.load(urllib.request.urlopen('https://registry.npmjs.org/@fontsource/russo-one/latest', timeout=60))['dist']['tarball']
    with tarfile.open(prend(u, 'police.tgz')) as t: open(os.path.join(T, 'r.woff2'), 'wb').write(t.extractfile('package/files/russo-one-latin-400-normal.woff2').read())
    lance([PY, '-c', 'import sys;from fontTools.ttLib import TTFont;f=TTFont(sys.argv[1]);f.flavor=None;f.save(sys.argv[2])', os.path.join(T, 'r.woff2'), os.path.join(T, 'r.ttf')], J, quoi='la police')
    open(ok, 'w').close(); dit('  Installation terminée.')
def ajoute():
    """Outil ajouté après la première installation : montage rapide. S'il manque, le montage marche quand même, en plus lent."""
    ok = os.path.join(T, 'installe-opencv')
    if os.path.exists(ok): return
    dit('Ajout de l\'outil de montage rapide (une seule fois)...')
    with open(os.path.join(T, 'journal-opencv.txt'), 'w', encoding='utf-8') as f: q = subprocess.run([UV, 'pip', 'install', '--python', PY, 'opencv-python-headless'], stdout=f, stderr=subprocess.STDOUT, env=ENV).returncode
    if q == 0 and subprocess.run([PY, '-c', 'import cv2'], env=ENV, capture_output=True).returncode == 0: open(ok, 'w').close()
    else: dit('  pas réussi, je continue sans (montage plus lent).')
BASE = [('decors.py', k) for k in ('tranchee', 'front', 'plage', 'cote')] + [('persos.py', k) for k in ('aus', 'turc', 'pote')]
def signe(*noms): return hashlib.sha1(b''.join(open(os.path.join(PROG, f), 'rb').read() for f in noms)).hexdigest()[:12]
LIEUX, TENUES = ('terrains.py', 'tropiques.py', 'evasion.py', 'leurres.py'), ('soldats.py', 'marins.py', 'prisonniers.py', 'gis.py')      # fichiers ajoutés au fil des vidéos : décors, personnages faits à partir d'un autre
def lis(f): return open(os.path.join(PROG, f), encoding='utf-8').read()
def besoins(src):
    """Décors et personnages que la vidéo demande (lignes DECORS et PERSOS du script)."""
    s = open(src, encoding='utf-8').read(); L = lambda n: eval((re.search(rf'^{n} = (.*)$', s, re.M) or [0, '[]'])[1]); vieux = {k: p for p, k in BASE}
    E = derive(); lieu = lambda k: vieux.get(k) or next((f for f in LIEUX if f'\ndef {k}(' in lis(f)), 'lieux.py'); qui = lambda k: vieux.get(k) or (E[k][0] if k in E else 'famille.py' if f'\n  {k}=dict(' in lis('famille.py') else 'civils.py')
    P = [k for p in L('PERSOS') for k in ([E[p][1]] if p in E else []) + [p]]; return list(dict.fromkeys([(lieu(k), k) for k in L('DECORS')] + [(qui(k), k) for k in P])) or BASE
def derive():
    """Personnages fabriqués à partir d'un autre : {nouveau: (fichier, base)}."""
    return {k: (f, b) for f in TENUES for k, b in eval(re.search(r'^DERIVE = (\{.*?\})', lis(f), re.M)[1]).items()}
def decors(liste):
    c = os.path.join(T, 'cache'); os.makedirs(c, exist_ok=True); V = signe('base.py', 'decors.py', 'persos.py'); H = {'decors.py': V, 'persos.py': V, 'lieux.py': signe('base.py', 'objets.py', 'lieux.py'), 'civils.py': signe('base.py', 'persos.py', 'civils.py'), 'terrains.py': signe('base.py', 'objets.py', 'lieux.py', 'arbres.py', 'terrains.py'), 'soldats.py': signe('base.py', 'persos.py', 'civils.py', 'objets.py', 'soldats.py'), 'tropiques.py': signe('base.py', 'objets.py', 'lieux.py', 'arbres.py', 'terrains.py', 'iles.py', 'tropiques.py'), 'marins.py': signe('base.py', 'persos.py', 'civils.py', 'objets.py', 'marins.py'), 'evasion.py': signe('base.py', 'objets.py', 'lieux.py', 'arbres.py', 'terrains.py', 'iles.py', 'camp.py', 'evasion.py'), 'prisonniers.py': signe('base.py', 'persos.py', 'civils.py', 'objets.py', 'prisonniers.py'), 'leurres.py': signe('base.py', 'objets.py', 'lieux.py', 'arbres.py', 'terrains.py', 'iles.py', 'fantome.py', 'leurres.py'), 'famille.py': signe('base.py', 'persos.py', 'civils.py', 'famille.py'), 'gis.py': signe('base.py', 'persos.py', 'civils.py', 'famille.py', 'objets.py', 'gis.py')}
    ok = lambda x: os.path.join(c, f'ok-{x[1]}-{H[x[0]]}'); ancien = os.path.exists(os.path.join(c, 'pret-' + V)); L = [x for x in dict.fromkeys(liste) if not (os.path.exists(ok(x)) or (ancien and x in BASE))]
    if not L: return c
    dit(f'Fabrication de {len(L)} décors et personnages (une seule fois) : ' + ', '.join(k for _, k in L) + '...')
    def un(x):
        lance([PY, x[0], c, x[1]], os.path.join(c, x[1] + '.txt'), quoi=x[1]); g = os.path.join(c, x[1] + '-leger1.blend'); os.path.exists(g) and os.remove(g); open(ok(x), 'w').close()
    for lot in ([x for x in L if x[0] not in TENUES], [x for x in L if x[0] in TENUES]):      # les bases d'abord
        with ThreadPoolExecutor(min(3, memoire())) as q: list(q.map(un, lot))
    return c
def memoire():
    """Nombre de calculs en même temps que la mémoire permet (environ 3 Go chacun)."""
    try:
        if WIN:
            class M(ctypes.Structure): _fields_ = [('n', ctypes.c_ulong), ('l', ctypes.c_ulong)] + [(k, ctypes.c_ulonglong) for k in 'abcdefg']
            m = M(); m.n = ctypes.sizeof(M); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)); g = m.a / 1e9
        else: g = os.sysconf('SC_PAGE_SIZE') * os.sysconf('SC_PHYS_PAGES') / 1e9
    except Exception: g = 8
    return max(1, min(4, int((g - 3) / 3), (os.cpu_count() or 4) // 2))
def mesure(c, gpu, n=1, delai=900):
    """Secondes par image (n calculs en même temps) sur un plan de la vidéo 01, ou None si ce moteur ne marche pas ici."""
    e = dict(ENV, **({'RUSE_GPU': gpu} if gpu else {})); D = [os.path.join(T, 'essai', str(k)) for k in range(n)]; shutil.rmtree(os.path.join(T, 'essai'), ignore_errors=True); P = []; t = time.time()
    for k, d in enumerate(D):
        os.makedirs(d); f = open(os.path.join(T, f'essai-{gpu or "processeur"}-{n}{k}.txt'), 'w', encoding='utf-8'); P.append((subprocess.Popen([PY, os.path.join('videos', 'v01_fusil.py'), c, d, '9', '576', '1024', '6', '.1,.2,.3,.4,.5,.6,.7,.8' if gpu == 'EEVEE' else '.1,.3,.5,.7'], stdout=f, stderr=subprocess.STDOUT, env=e, cwd=PROG), f))
    try:
        for p, f in P: p.wait(max(1, delai - (time.time() - t)))
    except subprocess.TimeoutExpired: pass
    finally:
        for p, f in P: p.poll() is None and (p.kill(), p.wait()); f.close()
    v = []
    for (p, f), d in zip(P, D):
        F = sorted(glob.glob(os.path.join(d, '[0-9]*.jpg')), key=os.path.getmtime)
        if p.returncode or len(F) < 4: return None
        # une image noire, unie ou rose signale un pilote qui ne suit pas
        q = subprocess.run([PY, '-c', "import sys,numpy as n;from PIL import Image;a=n.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float);m=a.mean((0,1));sys.exit(not(40<a.mean()<220 and a.std()>15 and m[1]>.55*m[0]))", F[2]], env=ENV)
        if q.returncode: return None
        M = [os.path.getmtime(x) for x in F]; v.append((M[-1] - M[0]) / (len(M) - 1))      # la 1re image (préparation) ne compte pas
    return max(v) / n
NOMS = dict(EEVEE='moteur rapide sur la carte graphique', OPTIX='moteur lent sur la carte (OPTIX)', CUDA='moteur lent sur la carte (CUDA)', HIP='moteur lent sur la carte (HIP)', ONEAPI='moteur lent sur la carte (ONEAPI)')
def reglage(c, carte, refaire):
    f = os.path.join(T, 'reglage-4.json')
    if carte == 'non': return None, memoire()
    if os.path.exists(f) and not refaire: r = json.load(open(f)); return r['carte'], r['n']
    dit('Essai de vitesse (une seule fois, la première image peut prendre quelques minutes)...'); best = None
    for g in ('EEVEE', 'OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
        v = mesure(c, g); dit(f'  {NOMS[g]} : ' + (f'{v:.1f} s par image' if v else 'ne marche pas ici'))
        if v and (best is None or v < best[1]): best = (g, v)
        if g == 'EEVEE' and v and v < 6: break
    cpu = None
    if not best or best[1] >= 6: cpu = mesure(c, None); dit('  processeur : ' + (f'{cpu:.1f} s par image' if cpu else 'essai raté'))
    g = best and (carte == 'oui' or not cpu or best[1] < cpu * .9); r = dict(carte=best[0] if g else None, n=1 if g else memoire())
    if r['carte'] == 'EEVEE' and memoire() > 1:
        v = mesure(c, 'EEVEE', 2); dit('  deux calculs à la fois : ' + (f'{v:.1f} s par image' if v else 'ne passe pas'))
        if v and v < best[1] * .85: r['n'] = 2
    json.dump(r, open(f, 'w')); dit('  Choix :', NOMS[best[0]] if g else 'processeur'); return r['carte'], r['n']
def langue_de(v, langue):
    """Langue demandée, sinon celle notée dans le réglage de la vidéo, sinon l'allemand."""
    f = os.path.join(PROG, 'videos', v + '.json'); return langue or (json.load(open(f, encoding='utf-8')).get('langue') if os.path.exists(f) else None) or 'de'
def choisit(langue):
    """Sans nom donné : la vidéo la plus récente qui a sa voix et qui n'est pas encore finie."""
    L = sorted((os.path.basename(x)[:-3] for x in glob.glob(os.path.join(PROG, 'videos', 'v*.py'))), reverse=True); L = [x for x in L if os.path.exists(os.path.join(ICI, 'voix', x + '.mp3'))]
    if not L: stop('aucune voix trouvée dans le dossier voix.')
    for x in L:
        if not os.path.exists(os.path.join(ICI, 'videos_finies', f'{x}-{langue_de(x, langue)}.mp4')): return x
    dit('Toutes les vidéos sont déjà faites, elles sont dans le dossier videos_finies.'); sys.exit(0)
def main():
    a = argparse.ArgumentParser(); a.add_argument('video', nargs='?', default=''); a.add_argument('--voix'); a.add_argument('--langue', default=''); a.add_argument('--carte', default='auto', choices=('auto', 'oui', 'non')); a.add_argument('--essai', action='store_true'); a = a.parse_args(); v = a.video or choisit(a.langue); a.langue = langue_de(v, a.langue); dit('Vidéo :', v, '(' + a.langue + ')')
    src = os.path.join(PROG, 'videos', v + '.py')
    if not os.path.exists(src): stop(f'la vidéo « {v} » n\'existe pas. Disponibles : ' + ', '.join(sorted(os.path.basename(x)[:-3] for x in glob.glob(os.path.join(PROG, 'videos', '*.py')))))
    voix = os.path.abspath(a.voix) if a.voix else os.path.join(ICI, 'voix', v + '.mp3')
    if not os.path.exists(voix): stop(f'je ne trouve pas la voix : {voix}')
    os.makedirs(T, exist_ok=True); t0 = time.time(); installe(); ajoute(); neuf = a.essai or (a.carte != 'non' and not os.path.exists(os.path.join(T, 'reglage-4.json'))); c = decors(besoins(src) + (BASE if neuf else [])); gpu, n = reglage(c, a.carte, a.essai)
    if a.essai: return
    h = hashlib.sha1(open(voix, 'rb').read() + a.langue.encode()).hexdigest()[:8]; J = os.path.join(T, 'videos', f'{v}-{h}'); img = os.path.join(J, 'img-eevee' if gpu == 'EEVEE' else 'img'); img = img if os.path.isdir(img) else img + '-' + hashlib.sha1((signe(os.path.join('videos', v + '.py')) + signe('objets.py', 'gestes.py', *(('arbres.py', 'terrains.py') if 'arbres' in open(src, encoding='utf-8').read() else ()), *(('iles.py',) if 'from iles' in open(src, encoding='utf-8').read() else ()), *(('camp.py', 'sauts.py') if 'from camp' in open(src, encoding='utf-8').read() else ()), *(('fantome.py', 'leurres.py', 'sauts.py') if 'from fantome' in open(src, encoding='utf-8').read() else ()))).encode()).hexdigest()[:6]; os.makedirs(img, exist_ok=True)
    ff = subprocess.run([PY, '-c', 'import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())'], capture_output=True, text=True, env=ENV).stdout.strip(); lance([ff, '-v', 'error', '-y', '-i', voix, '-ac', '1', '-ar', '16000', os.path.join(J, 'v16.wav'), '-ac', '1', '-ar', '48000', os.path.join(J, 'voix.wav')], os.path.join(J, 'son.txt'), quoi='la lecture de la voix')
    mots = os.path.join(J, 'mots.json')
    if not os.path.exists(mots): dit('Lecture de la voix, mot par mot...'); lance([PY, 'mots.py', os.path.join(J, 'v16.wav'), mots + '.tmp', a.langue], os.path.join(J, 'mots.txt'), quoi='la lecture des mots'); os.replace(mots + '.tmp', mots)
    s = open(src, encoding='utf-8').read(); C = eval(re.search(r'^CUTS = (.*)$', s, re.M)[1]); conf = os.path.join(PROG, 'videos', v + '.json'); r = json.load(open(conf, encoding='utf-8')).get('rembobine') or dict(t0=0, t1=0); N = round(C[-1] * 24) - (round(r['t1'] * 24) - round(r['t0'] * 24))
    compte = lambda: sum(len(f) == 9 and f.endswith('.jpg') for f in os.listdir(img)); k0 = compte(); t1 = time.time(); dit(f'Calcul des images : {k0} sur {N} déjà faites, {n} calcul(s) en même temps, ' + (NOMS[gpu] if gpu else 'processeur') + '.'); dit('Tu peux arrêter avec Ctrl+C et relancer plus tard : ça reprend où ça en était.')
    env = dict(ENV, **({'RUSE_GPU': gpu} if gpu else {}))
    if gpu == 'EEVEE' and n == 1 and memoire() > 1: n = 2; env['RUSE_VERROU'] = os.path.join(T, 'verrou')      # un plan se calcule, le suivant se prépare
    B = [round(x * 24) for x in C]; i0 = lambda k: B[k - 1]; saute = [k for k in range(1, len(C)) if r['t1'] and i0(k) >= round(r['t0'] * 24) and B[k] <= round(r['t1'] * 24)]      # le retour rapide reprend des images d'autres plans
    fait = lambda k: os.path.exists(os.path.join(img, f'fin_{i0(k):05d}')); menv = dict(ENV, RUSE_CONF=conf, FFMPEG=ff); txt = conf[:-5] + '.txt'; lire = lambda f: open(f, 'rb').read() if os.path.exists(f) else b''
    M = os.path.join(J, 'morceaux-' + hashlib.sha1(lire(os.path.join(PROG, 'montage.py')) + lire(conf) + lire(txt) + lire(mots) + os.path.basename(img).encode()).hexdigest()[:8]); os.makedirs(M, exist_ok=True); mor = lambda k: os.path.join(M, f'{k:02d}.mp4')
    lent = dict(creationflags=subprocess.BELOW_NORMAL_PRIORITY_CLASS) if WIN else {}; arg = [PY, 'montage.py', img, mots, os.path.join(J, 'voix.wav'), os.path.join(T, 'r.ttf')]; fond, refus = {}, set()
    def monte(k):      # un plan fini est monté tout de suite, pendant que la carte calcule la suite
        f = open(os.path.join(M, f'{k:02d}.log'), 'w', encoding='utf-8'); fond[k] = (subprocess.Popen(arg + [mor(k)[:-4] + '_tmp.mp4'], stdout=f, stderr=subprocess.STDOUT, env=dict(menv, RUSE_MORCEAU=f'{B[k - 1]}-{B[k] if k < len(C) - 1 else 10 ** 6}'), cwd=PROG, **lent), f)
    def suit(nb, tout):
        for k, (p, f) in list(fond.items()):
            if p.poll() is not None:
                f.close(); del fond[k]; t_ = mor(k)[:-4] + '_tmp.mp4'
                if p.returncode == 0 and os.path.exists(t_): os.replace(t_, mor(k))
                else: refus.add(k)
        for k in range(1, len(C)):
            if len(fond) >= nb: break
            if k not in fond and k not in refus and not os.path.exists(mor(k)) and (fait(k) or tout): monte(k)
    plans = sorted((k for k in range(1, len(C)) if k not in saute and not fait(k)), key=lambda k: C[k - 1] - C[k]); cours, rate, repris = {}, [], False
    try:
        while plans or cours:
            while plans and len(cours) < n:
                k = plans.pop(0); f = open(os.path.join(J, f'plan{k:02d}.txt'), 'w', encoding='utf-8'); cours[k] = (subprocess.Popen([PY, os.path.join('videos', v + '.py'), c, img, str(k), '576', '1024', '6'], stdout=f, stderr=subprocess.STDOUT, env=env, cwd=PROG), f)
            time.sleep(.5)
            for k, (p, f) in list(cours.items()):
                if p.poll() is not None:
                    f.close(); del cours[k]
                    if p.returncode: rate.append(k)
            if rate and not plans and not cours and not repris: plans, rate, repris, n = rate, [], True, 1      # un plan raté est refait une fois, seul
            suit(1 if gpu else 0, False)
            q = compte(); d = q - k0; reste = f'reste environ {(N - q) * (time.time() - t1) / d / 60:.0f} min' if d > 8 else 'estimation en cours'; print(f'\r  {q}/{N} images, {reste}          ', end='', flush=True)
        dit(''); tm = time.time()
        if rate or compte() < N: stop(f'plans ratés : {rate}. Relance la même commande ; si ça recommence, envoie à Claude les fichiers planXX.txt du dossier {J}')
        dit('Montage...'); fin = os.path.join(ICI, 'videos_finies'); os.makedirs(fin, exist_ok=True); out = os.path.join(fin, f'{v}-{a.langue}.mp4')
        while True:
            suit(max(2, min(4, (os.cpu_count() or 4) - 1)), True)
            if not fond: break
            time.sleep(.2)
    except KeyboardInterrupt:
        for p, f in [*cours.values(), *fond.values()]: p.terminate()
        dit('\nArrêté. Relance la même commande pour continuer.'); sys.exit(1)
    if refus: lance(arg + [out], os.path.join(J, 'montage.txt'), menv, 'le montage')      # un morceau manque : montage complet, comme avant
    else:
        liste = os.path.join(M, 'liste.txt'); open(liste, 'w', encoding='utf-8').write(''.join(f"file '{k:02d}.mp4'\n" for k in range(1, len(C)))); lance(arg + [out], os.path.join(J, 'montage.txt'), dict(menv, RUSE_COLLE=liste), 'le montage')
    L = [f'images : {(tm - t1) / 60:.1f} min pour {N - k0} images, montage : {time.time() - tm:.0f} s, préparation : {(t1 - t0) / 60:.1f} min, moteur {gpu}, {n} en même temps, mémoire {memoire()}'] + [x.strip() for k in range(1, len(C)) for x in lire(os.path.join(J, f'plan{k:02d}.txt')).decode('utf-8', 'replace').splitlines() if x.startswith('RENDU')]
    open(os.path.join(ICI, 'vitesse.txt'), 'w', encoding='utf-8').write(v + '\n' + '\n'.join(L) + '\n'); dit(L[0])
    dit(f'\nTERMINÉ en {(time.time() - t0) / 60:.0f} min : {out}')
if __name__ == '__main__': main()
