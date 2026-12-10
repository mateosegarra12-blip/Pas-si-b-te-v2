# Style jaune : cale le texte EXACT du script sur les temps mot à mot de la voix.
# Usage : python3 -I tools/jaune_prep.py words.json script.txt captions.json "mot1,mot2" (mots à mettre en rouge en plus des chiffres)
import sys, json, re, difflib, unicodedata

words_path, script_path, out_path = sys.argv[1:4]
sep = sys.argv[5] if len(sys.argv) > 5 else ' '
hot_extra = [h.strip().lower() for h in (sys.argv[4] if len(sys.argv) > 4 else '').split(',') if h.strip()]

def norm(t):
    t = unicodedata.normalize('NFKD', t.lower())
    t = ''.join(c for c in t if not unicodedata.combining(c))
    t = t.replace('%', '')
    return re.sub(r'[^a-z0-9]', '', t)

words = json.load(open(words_path))
text = open(script_path, encoding='utf-8').read().strip()
# « 1 240 » / « 2 156 » = un seul mot
text = re.sub(r'(\d) (\d{3})', '\\1\u00a0\\2', text)
lines = [l.strip() for l in text.split('\n') if l.strip()]
toks = []  # {w, line, end_punct}
for li, l in enumerate(lines):
    for w in l.split(' '):
        if w:
            toks.append({'w': w, 'line': li})

A = [norm(t['w']) for t in toks]
B = [norm(w['w']) for w in words]
sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        t = toks[blk.a + k]; w = words[blk.b + k]
        t['s'], t['e'] = w['s'], w['e']
# morceaux non reconnus : répartis entre les voisins
n = len(toks)
i = 0
while i < n:
    if 's' in toks[i]:
        i += 1; continue
    j = i
    while j < n and 's' not in toks[j]:
        j += 1
    t0 = toks[i - 1]['e'] if i > 0 else 0.0
    t1 = toks[j]['s'] if j < n else (words[-1]['e'] if words else t0 + 1)
    step = (t1 - t0) / (j - i)
    for k in range(i, j):
        toks[k]['s'] = round(t0 + step * (k - i), 3)
        toks[k]['e'] = round(t0 + step * (k - i + 1), 3)
    i = j

def is_hot(w):
    return bool(re.search(r'\d', w)) or norm(w) in [norm(h) for h in hot_extra]

# groupes de 1 à 3 mots, coupés à la ponctuation (comme les références)
caps = []
cur = []
for k, t in enumerate(toks):
    cur.append(t)
    end_p = re.search(r'[.,:;?!»]$', t['w']) is not None
    last_of_line = k + 1 >= n or toks[k + 1]['line'] != t['line']
    if end_p or last_of_line or len(cur) >= 3:
        caps.append(cur); cur = []
if cur:
    caps.append(cur)

out = {
    'tokens': [{'w': t['w'], 's': t['s'], 'e': t['e']} for t in toks],
    'captions': [{
        'words': [{'w': re.sub(r'[.,:;!«»]', '', t['w']).replace('\u00a0', sep).upper(), 'hot': is_hot(t['w'])} for t in c],
        's': c[0]['s'], 'e': c[-1]['e'],
    } for c in caps],
}
# chaque sous-titre reste jusqu'au suivant (pas de trou)
for a, b in zip(out['captions'], out['captions'][1:]):
    a['e'] = b['s']
json.dump(out, open(out_path, 'w'), ensure_ascii=False, indent=1)
print(len(toks), 'mots,', len(out['captions']), 'sous-titres, fin', toks[-1]['e'])
