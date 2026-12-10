# Recale le texte EXACT du script sur les temps de la transcription (words.json).
# Usage : python3 -I tools/align_script.py words.json script.txt sortie.json
# Les mots du script gardent leur orthographe ; les temps viennent de Whisper.
import sys, json, re, difflib, unicodedata
words = json.load(open(sys.argv[1]))
text = open(sys.argv[2], encoding='utf8').read()
def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = re.sub(r"[^a-z0-9]", '', s)
    return NUM.get(s, s)
NUM = {'un': '1', 'une': '1', 'deux': '2', 'trois': '3', 'quatre': '4', 'cinq': '5', 'six': '6', 'sept': '7', 'huit': '8', 'neuf': '9', 'dix': '10'}
toks = [t for t in re.split(r'[ \n\t]+', text) if t]  # l'espace insécable garde « 6 000 € » ensemble
# découpe Whisper en "mots" comparables : on recolle les morceaux (t + 'es)
W = [norm(w['w']) for w in words]
S = [norm(t) for t in toks]
# alignement sur les chaînes de caractères pour être robuste aux découpages différents
wc, wmap = '', []
for i, w in enumerate(W):
    for ch in w: wc += ch; wmap.append(i)
sc, smap = '', []
for i, s in enumerate(S):
    for ch in s: sc += ch; smap.append(i)
sm = difflib.SequenceMatcher(None, sc, wc, autojunk=False)
cmap = {}
for a, b, n in sm.get_matching_blocks():
    for k in range(n): cmap[a + k] = b + k
out = []
for i, t in enumerate(toks):
    idx = [cmap[k] for k, si in enumerate(smap) if si == i and k in cmap]
    if idx:
        w0, w1 = words[wmap[idx[0]]], words[wmap[idx[-1]]]
        out.append({'w': t, 's': w0['s'], 'e': w1['e']})
    else:
        out.append({'w': t, 's': None, 'e': None})
# interpolation des mots sans correspondance
for i, o in enumerate(out):
    if o['s'] is None:
        prev = next((out[j]['e'] for j in range(i - 1, -1, -1) if out[j]['e'] is not None), 0)
        nxt = next((out[j]['s'] for j in range(i + 1, len(out)) if out[j]['s'] is not None), prev + 0.3)
        o['s'] = round(prev, 3); o['e'] = round(max(prev, nxt), 3)
# monotonie
for i in range(1, len(out)):
    if out[i]['s'] < out[i - 1]['s']: out[i]['s'] = out[i - 1]['s']
json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False)
for i, o in enumerate(out): print(f"{i}:{o['w']}@{o['s']}", end='  ')
print()
