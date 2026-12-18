# Recale les mots du SCRIPT (orthographe exacte) sur les temps de la transcription Whisper.
# Usage : python3 -I tools/akte_align.py whisper.json script.txt words.json [durée_voix]
# Sans whisper.json valide : répartition proportionnelle (repli approximatif).
import json, re, sys, unicodedata, difflib, os
wj, st, out = sys.argv[1:4]
dur = float(sys.argv[4]) if len(sys.argv) > 4 else None
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', '', s.replace('ß', 'ss'))
toks = [t for t in re.split(r'\s+', open(st).read().strip()) if t and t not in ('–', '-', '—')]
wh = json.load(open(wj)) if os.path.exists(wj) else []
res = [None] * len(toks)
if wh:
    A = [norm(t) for t in toks]; B = [norm(w['w']) for w in wh]
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): res[a + k] = (wh[b + k]['s'], wh[b + k]['e'])
    # blocs différents (ex. « 1993 » vs « neunzehnhundert… ») : répartition dans l'intervalle
    for tag, a1, a2, b1, b2 in sm.get_opcodes():
        if tag in ('replace', 'delete') and a2 > a1:
            s0 = wh[b1]['s'] if b1 < len(wh) and b2 > b1 else (res[a1 - 1][1] if a1 else 0)
            e0 = wh[b2 - 1]['e'] if b2 > b1 else (wh[b1]['s'] if b1 < len(wh) else s0 + 0.3 * (a2 - a1))
            L = sum(len(toks[k]) for k in range(a1, a2)); c = s0
            for k in range(a1, a2):
                d = (e0 - s0) * len(toks[k]) / max(L, 1); res[k] = (c, c + d); c += d
else:
    total = dur or len(''.join(toks)) * 0.055
    wts = [len(t) + (4 if re.search(r'[.!?]$', t) else 2 if re.search(r'[,:;…]$', t) else 0) for t in toks]
    S = sum(wts); c = 0
    for k, t in enumerate(toks):
        d = total * wts[k] / S; res[k] = (c, c + d * 0.85); c += d
    print('ATTENTION : calage approximatif (pas de transcription)')
words = [{'w': t, 's': round(r[0], 3), 'e': round(r[1], 3)} for t, r in zip(toks, res)]
json.dump(words, open(out, 'w'), ensure_ascii=False, indent=0)
print(len(words), 'mots calés')
