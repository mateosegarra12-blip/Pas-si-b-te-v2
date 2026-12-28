# Sous-titres CONDAMNÉ : le texte du script (orthographe juste) calé sur les temps de la voix (words.json).
# usage : python3 -I condamne_caps.py script.txt words.json caps.json
import sys, json, re, unicodedata, difflib

script, wordsf, out = sys.argv[1:4]
SMALL = {"de", "la", "le", "les", "un", "une", "tu", "on", "te", "et", "a", "à", "des", "du", "ta", "ton", "tes", "sa", "sa", "ses", "au", "aux", "dans", "pour", "qui", "que", "ne", "en", "sur", "mais", "puis", "l'", "d'", "qu'", "t'", "s'", "n'"}

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)

text = open(script, encoding="utf-8").read().replace("’", "'")
text = re.sub(r"«\s+", "«", text); text = re.sub(r"\s+»", "»", text)  # guillemets collés au mot (jamais seuls dans un sous-titre)
text = re.sub(r"(\b[A-ZÉ][a-zé]+), (\d{3,4})\.", r"\1 · \2.", text)  # « Florence, 1513. » → « Florence · 1513. »
sw = [w for w in text.split() if w != "·"]
sw_disp = []
for w in text.split():
    if w == "·" and sw_disp:
        sw_disp[-1] = sw_disp[-1] + " ·"
    else:
        sw_disp.append(w)
words = json.load(open(wordsf))
wt = []
for w in words:  # whisper colle parfois « t'enferme » en « t » + « 'enferme »
    n = norm(w["w"])
    if n:
        wt.append((n, w["s"], w["e"]))
a = [norm(w) for w in sw_disp]
b = [x[0] for x in wt]
times = [None] * len(a)
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        times[blk.a + k] = (wt[blk.b + k][1], wt[blk.b + k][2])
# mots non trouvés : début approché (préfixe commun ou interpolation)
for i, w in enumerate(a):
    if times[i] is None:
        prev = next((times[j] for j in range(i - 1, -1, -1) if times[j]), (0, 0))
        nxt = next((times[j] for j in range(i + 1, len(a)) if times[j]), (prev[1] + 0.4, prev[1] + 0.6))
        times[i] = (prev[1], max(prev[1] + 0.05, nxt[0]))

# découpage : 1 à 3 mots, coupure après la ponctuation, pas de petit mot en fin de bloc
# phrases (jusqu'à la ponctuation) découpées en blocs équilibrés de 3 mots max
phrases, cur = [], []
for i, w in enumerate(sw_disp):
    cur.append(i)
    if re.search(r"[.,:;!?…]$", w):
        phrases.append(cur)
        cur = []
if cur:
    phrases.append(cur)
chunks = []
for ph in phrases:
    n = len(ph)
    k = -(-n // 3)
    base, extra = divmod(n, k)
    pos = 0
    for j in range(k):
        size = base + (1 if j < extra else 0)
        chunks.append(ph[pos:pos + size])
        pos += size
for _ in range(3):
    for ci in range(len(chunks) - 1):
        c, n = chunks[ci], chunks[ci + 1]
        last = norm(sw_disp[c[-1]])
        if len(c) > 1 and (last in {norm(x) for x in SMALL}) and not re.search(r"[.,:;!?…]$", sw_disp[c[-1]]) and len(n) < 3:
            n.insert(0, c.pop())
chunks = [c for c in chunks if c]

caps = []
for ci, c in enumerate(chunks):
    disp = [sw_disp[i].upper() for i in c]
    red = [k for k, i in enumerate(c) if re.search(r"\d", sw_disp[i]) or len(norm(sw_disp[i])) >= 4 and norm(sw_disp[i]) not in {"mais", "dans", "pour", "puis", "avec", "plus", "elle", "tout", "chaque"}]
    red = red[-1:]
    t0 = times[c[0]][0]
    caps.append({"t": round(max(0, t0 - 0.04), 3), "words": disp, "red": red, "wt": [round(times[i][0], 3) for i in c], "last": times[c[-1]][1]})
for i, c in enumerate(caps):
    nxt = caps[i + 1]["t"] if i + 1 < len(caps) else c["last"] + 0.8
    c["end"] = round(min(nxt, c["last"] + 0.7) if nxt - c["last"] > 0.7 else nxt, 3)
    del c["last"]
json.dump(caps, open(out, "w"), ensure_ascii=False, indent=0)
print(f"{len(caps)} sous-titres")
