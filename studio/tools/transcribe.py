import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel
audio, out, lang, prompt = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
m = WhisperModel("small", device="cpu", compute_type="int8")
pcm = subprocess.run(["ffmpeg","-v","error","-i",audio,"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
samples = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
# le texte du script sert seulement d'indice pour les mots rares (hotwords) : en « initial_prompt »,
# Whisper le recopiait parfois au lieu d'écouter la voix
try:
    segs, _ = m.transcribe(samples, language=lang, word_timestamps=True, condition_on_previous_text=False, hotwords=prompt[:200])
except TypeError:
    segs, _ = m.transcribe(samples, language=lang, word_timestamps=True, condition_on_previous_text=False)
words = []
for s in segs:
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}", flush=True)
    for w in s.words:
        words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
# Comblement des trous : Whisper saute parfois un passage (début ou phrase entière).
# Tout silence de transcription > 1,2 s alors que la voix parle est retranscrit à part puis réinséré.
dur = len(samples) / 16000
# mots « écrasés » (durée quasi nulle, en série) = texte inventé : on les retire, le trou sera retranscrit
bad = set()
for i in range(len(words)):
    run = [j for j in range(i, min(i + 3, len(words))) if words[j]["e"] - words[j]["s"] < 0.03]
    if len(run) == 3: bad.update(run)
if bad:
    print(f"{len(bad)} mots douteux retirés", flush=True)
    words = [w for k, w in enumerate(words) if k not in bad]
def gaps(ws):
    g, prev = [], 0.0
    for w in ws:
        if w["s"] - prev > 1.2: g.append((prev, w["s"]))
        prev = max(prev, w["e"])
    if dur - prev > 1.2: g.append((prev, dur))
    return g
for (a, b) in gaps(words):
    seg = samples[int(max(0, a - 0.1) * 16000):int(min(dur, b + 0.1) * 16000)]
    if np.sqrt(np.mean(seg ** 2)) < 0.01: continue  # vrai silence
    sub, _ = m.transcribe(seg, language=lang, word_timestamps=True, condition_on_previous_text=False)
    add = []
    for s2 in sub:
        for w in s2.words:
            st, en = round(w.start + max(0, a - 0.1), 3), round(w.end + max(0, a - 0.1), 3)
            if st >= a - 0.05 and st < b: add.append({"w": w.word.strip(), "s": st, "e": en})
    print(f"trou {a:.2f}-{b:.2f} s : {len(add)} mots récupérés", flush=True)
    words = sorted(words + add, key=lambda x: x["s"])
# Mots « étirés » (> 1 s) : Whisper a collé ou décalé un passage autour. On retranscrit une fenêtre
# qui commence 5 mots avant et finit juste après, puis on remplace les mots de cette fenêtre.
done = set()
def window_fix(ws):
    for i, w in enumerate(ws[:-1]):
        # un nombre dit en toutes lettres (« trois mille neuf cent… ») est long normalement
        if w["e"] - w["s"] > 1.0 and not any(c.isdigit() for c in w["w"]) and (w["s"], w["w"]) not in done:
            done.add((w["s"], w["w"]))
            a = ws[max(0, i - 5)]["s"]; b = min(dur, w["e"] + 0.4)
            seg = samples[int(a * 16000):int(b * 16000)]
            sub, _ = m.transcribe(seg, language=lang, word_timestamps=True, condition_on_previous_text=False)
            add = [{"w": x.word.strip(), "s": round(x.start + a, 3), "e": round(x.end + a, 3)} for s2 in sub for x in s2.words]
            add = [x for x in add if x["s"] < w["e"]]
            if not add: continue
            print(f"mot étiré « {w['w']} » {w['s']:.2f}-{w['e']:.2f} s : fenêtre {a:.2f}-{b:.2f} retranscrite", flush=True)
            keep = [x for x in ws if x["s"] < a - 0.01 or x["s"] >= w["e"]]
            return sorted(keep + add, key=lambda x: x["s"]), True
    return ws, False
for _ in range(6):
    words, changed = window_fix(words)
    if not changed: break
json.dump(words, open(out, "w"), ensure_ascii=False)
