# Timings exacts (reconnaissance vocale) appliqués au texte exact de l'utilisateur.
# Usage : python3 -I tools/classe_words.py whisper.json texte.txt words.json [langue fr|de]
import sys, re, json, difflib
wj, txt, out = sys.argv[1:4]
lang = sys.argv[4] if len(sys.argv) > 4 else 'fr'
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from classe_lang import keyword
asr = json.load(open(wj))
norm = lambda w: re.sub(r"[^a-z0-9àâäéèêëîïôöùûüçß]", "", w.lower().replace("’", "'"))
toks = [re.sub(r"[,.:;?!]+$", "", p) for line in open(txt, encoding='utf8') for p in re.findall(r"[^\s,.:;?!]+[,.:;?!]*", line)]
toks = [t for t in toks if t]
A = [norm(w['w']) for w in asr]; B = [norm(t) for t in toks]
res = [None] * len(toks)
for tag, a0, a1, b0, b1 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
    if tag == 'equal' or (tag == 'replace' and a1 - a0 == b1 - b0):
        for k in range(b1 - b0): res[b0 + k] = (asr[a0 + k]['s'], asr[a0 + k]['e'])
    elif tag == 'replace' and a1 > a0:  # découpage différent : on répartit la plage
        s, e = asr[a0]['s'], asr[a1 - 1]['e']
        for k in range(b1 - b0): res[b0 + k] = (s + (e - s) * k / (b1 - b0), s + (e - s) * (k + 1) / (b1 - b0))
miss = [i for i, r in enumerate(res) if r is None]
for i in miss:  # mots absents de la transcription : entre les voisins
    p = next((res[j][1] for j in range(i - 1, -1, -1) if res[j]), 0.0)
    n = next((res[j][0] for j in range(i + 1, len(res)) if res[j]), p + 0.3)
    res[i] = (p, max(p + 0.05, n))
words = [{'w': t, 's': round(r[0], 3), 'e': round(r[1], 3), 'k': keyword(t, lang)} for t, r in zip(toks, res)]
json.dump(words, open(out, 'w'), ensure_ascii=False)
print(f"{len(words)} mots ; {len(toks) - len(miss)} calés sur la voix, {len(miss)} interpolés")
