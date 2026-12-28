# Recale le texte exact du script sur les temps entendus. Usage : align_script.py entendu.json script.txt words.json
import json, re, sys, difflib
h = json.load(open(sys.argv[1])); s = re.sub(r"\s+(?=[?!:;»])|(?<=«)\s+", "\u2060", open(sys.argv[2], encoding="utf8").read()).split(); s = [w.replace("\u2060", "\u00a0") for w in s]  # « mot ? » reste un seul mot, espace gardé à l'écran
n = lambda w: re.sub(r"\W", "", w.lower())
T = [None] * len(s)
for tag, a0, a1, b0, b1 in difflib.SequenceMatcher(None, [n(x["w"]) for x in h], [n(x) for x in s], autojunk=False).get_opcodes():
    if tag == "equal":
        for k in range(a1 - a0): T[b0 + k] = (h[a0 + k]["s"], h[a0 + k]["e"])
    elif b1 > b0:  # mots mal entendus : répartis selon leur longueur dans l'intervalle
        t0 = h[a0]["s"] if a1 > a0 else (h[a0 - 1]["e"] if a0 else 0.0); t1 = h[a1 - 1]["e"] if a1 > a0 else (h[a0]["s"] if a0 < len(h) else t0 + .3 * (b1 - b0))
        L = [len(x) + 1 for x in s[b0:b1]]; t = t0
        for k, l in enumerate(L): d = max(.05, (t1 - t0) * l / sum(L)); T[b0 + k] = (t, t + d); t += d
ok = sum(n(x["w"]) in {n(y) for y in s} for x in h) / max(1, len(h))
if ok < .7: sys.exit(f"ERREUR : le script ne correspond pas à la voix ({ok:.0%} de mots communs)")
json.dump([{"w": w, "s": round(a, 3), "e": round(b, 3)} for w, (a, b) in zip(s, T)], open(sys.argv[3], "w"), ensure_ascii=False)
