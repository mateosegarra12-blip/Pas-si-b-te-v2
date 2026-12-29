"""Prépare la voix d'un épisode : coupe les silences, cale le rythme des références, minute chaque mot.
Usage : python3 -I tools/jesus_prep.py <dossier job> <dossier public>
Entrées : script.txt (lignes « M: », « J: », « V: » = verset lu par M) + voix.mp3, ou voix_m.mp3 + voix_j.mp3
Sorties : public/voix.wav, public/timing.json"""
import sys, os, re, json, subprocess, difflib, unicodedata
import numpy as np
JOB, PUB = sys.argv[1:3]; SR = 44100
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
SPEED = float(os.environ.get('TEMPO', '1.1'))   # débit des références
GAP_LINE, GAP_MAX = .13, .24                      # silence entre répliques / maximum dans une réplique
TEMPO = json.load(open(f'{JOB}/story.json')).get('tempo', {}) if os.path.exists(f'{JOB}/story.json') else {}
LANG = json.load(open(f'{JOB}/story.json')).get('sprache', 'de') if os.path.exists(f'{JOB}/story.json') else 'de'
def load(p, sr=SR, tempo=1.0):
    a = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(sr), '-af', f'atempo={tempo}', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(a, np.float32).copy()
norm = lambda w: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', w.lower().replace('ß', 'ss')).encode('ascii', 'ignore').decode())
_st = json.load(open(f'{JOB}/story.json')) if os.path.exists(f'{JOB}/story.json') else {}
PAUSE = _st.get('pause', {}); BIP = _st.get('bip', -1)
lines = []
for l in open(f'{JOB}/script.txt', encoding='utf8'):
    m = re.match(r'\s*([MJV])\s*:\s*(.+)', l)
    if m: lines.append({'who': m[1], 'text': m[2].strip()})
from faster_whisper import WhisperModel
try: model = WhisperModel('large-v3-turbo', compute_type='int8', cpu_threads=4)
except Exception: model = WhisperModel('small', compute_type='int8', cpu_threads=4)
def align(x16, ls):
    "mots du script -> temps, d'après la reconnaissance ; le texte affiché reste celui du script"
    segs, _ = model.transcribe(x16, language=LANG, word_timestamps=True, beam_size=1, condition_on_previous_text=False)
    H = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
    # la reconnaissance saute parfois un passage entier : on réécoute chaque trou où il y a du son
    B = [0]+[h[2] for h in H]; N_ = [h[1] for h in H]+[len(x16)/16000]; lost = [(b, n) for b, n in zip(B, N_) if n-b > 2]
    for b, n in lost:
        c = x16[int(b*16000):int((n+.3)*16000)]
        if np.sqrt((c**2).mean()) < .01: continue
        sg, _ = model.transcribe(c, language=LANG, word_timestamps=True, beam_size=2, condition_on_previous_text=False)
        H += [(norm(w.word), b+w.start, b+w.end) for q in sg for w in q.words if norm(w.word) and b+w.start < n-.05]
    H.sort(key=lambda h: h[1])
    W = [(i, w) for i, l in enumerate(ls) for w in re.split(r'[ \t]+', re.sub(r'«\s+', '«\u00a0', re.sub(r'\s+([?!:;»])', '\u00a0\\1', l['text']))) if norm(w)]
    T = [None]*len(W); a = [norm(w) for _, w in W]; b = [h[0] for h in H]
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == 'equal' or (op == 'replace' and i2-i1 == j2-j1):
            for k in range(i2-i1): T[i1+k] = [H[j1+k][1], H[j1+k][2]]
        elif op == 'replace':
            s, e = H[j1][1], H[j2-1][2]; n = i2-i1
            for k in range(n): T[i1+k] = [s+(e-s)*k/n, s+(e-s)*(k+1)/n]
    ok = sum(t is not None for t in T)/len(T)
    print(f'alignement voix/script : {ok*100:.0f} %')
    if ok < .8: print('ATTENTION : la voix ne correspond pas bien au script')
    for i, t in enumerate(T):
        if t is None:
            p = T[i-1][1] if i else 0; n = next((T[k][0] for k in range(i+1, len(T)) if T[k]), len(x16)/16000)
            T[i] = [p, max(p+.05, min(n, p+.3))]
    return [(W[i][0], W[i][1], *T[i]) for i in range(len(W))]
def env(x): 
    h = int(.01*SR); n = len(x)//h; return np.sqrt((x[:n*h].reshape(n, h)**2).mean(1)+1e-12)
def cut(x, E, a, b, thr):
    "ajuste [a,b] au son réel"
    i, j = int(a*100), min(len(E)-1, int(b*100))
    while i > 0 and E[i-1] > thr and a-i/100 < .12: i -= 1
    while j < len(E)-1 and E[j+1] > thr and j/100-b < .3: j += 1
    return max(0, i/100-.03), j/100+.05
if os.path.exists(f'{JOB}/voix_m.mp3'):
    src = [('voix_m.mp3', [i for i, l in enumerate(lines) if l['who'] in 'MV']), ('voix_j.mp3', [i for i, l in enumerate(lines) if l['who'] == 'J'])]
else: src = [('voix.mp3', list(range(len(lines))))]
seg = {}
for f, ids in src:
    SPEED_F = TEMPO.get(f[5:6], SPEED)
    x = load(f'{JOB}/{f}', tempo=SPEED_F); x /= np.sqrt((x[np.abs(x) > .02]**2).mean())/.16   # même volume pour les deux voix
    A = align(load(f'{JOB}/{f}', 16000, SPEED_F), [lines[i] for i in ids]); E = env(x); thr = np.percentile(E, 90)*.05
    st = [min(a[2] for a in A if a[0] == k) for k in range(len(ids))]
    for k, i in enumerate(ids):
        ws = [a for a in A if a[0] == k]; a, b = cut(x, E, ws[0][2], ws[-1][3], thr)
        if k+1 < len(ids): b = min(b, st[k+1]-.02)
        # réduit les silences internes
        keep = []; s = a; quiet = None
        for q in range(int(a*100), int(b*100)):
            if E[min(q, len(E)-1)] < thr:
                quiet = q if quiet is None else quiet
            else:
                if quiet is not None and (q-quiet)/100 > GAP_MAX: keep.append((s, quiet/100+GAP_MAX/2)); s = q/100-GAP_MAX/2
                quiet = None
        keep.append((s, b)); 
        def tr(t, keep=keep):
            o = 0
            for u, v in keep:
                if t <= v: return o+max(0, t-u)
                o += v-u
            return o
        parts = []
        for u, v in keep:
            p = x[int(u*SR):int(v*SR)].copy(); n = min(200, len(p)//4); p[:n] *= np.linspace(0, 1, n); p[-n:] *= np.linspace(1, 0, n); parts.append(p)
        seg[i] = (np.concatenate(parts), [(w[1], tr(w[2]), tr(w[3])) for w in ws])
out = [np.zeros(int(.05*SR))]; t = .05; res = []
for i, l in enumerate(lines):
    p, ws = seg[i]; res.append({'who': l['who'], 'start': round(t, 3), 'end': round(t+len(p)/SR, 3), 'words': [{'w': w, 's': round(t+a, 3), 'e': round(t+b, 3)} for w, a, b in ws]})
    out.append(p); g = GAP_LINE if i < len(lines)-1 else .55
    g += PAUSE.get(str(i+1), 0); z = np.zeros(int(g*SR))      # story.pause : silence avant la réplique n
    if i+1 == BIP: k = np.arange(int(.32*SR))/SR; b = len(z)-int(.42*SR); z[b:b+len(k)] += .1*np.sin(2*np.pi*880*k)*np.minimum(1, np.minimum(k, .32-k)/.02)   # story.bip : bip de messagerie
    out.append(z); t += len(p)/SR+g
y = np.concatenate(out); y = np.tanh(y*1.05)*.93
import wave
with wave.open(f'{PUB}/voix.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes())
n = int(np.ceil(len(y)/SR*30)); h = SR//30; amp = [float(np.sqrt((y[k*h:(k+1)*h]**2).mean())) if k*h < len(y) else 0 for k in range(n)]; mx = np.percentile(amp, 95)
json.dump({'duration': round(len(y)/SR, 3), 'lines': res, 'amp': [round(min(1, a/mx), 2) for a in amp]}, open(f'{PUB}/timing.json', 'w'), ensure_ascii=False)
print(f"durée {len(y)/SR:.1f} s"); [print(f"{r['start']:6.2f}-{r['end']:6.2f} {r['who']} "+' '.join(w['w'] for w in r['words'])) for r in res]
