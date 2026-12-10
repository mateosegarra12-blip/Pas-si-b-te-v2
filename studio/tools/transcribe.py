import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel
audio, out, lang, prompt = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
m = WhisperModel("small", device="cpu", compute_type="int8")
pcm = subprocess.run(["ffmpeg","-v","error","-i",audio,"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
samples = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
segs, _ = m.transcribe(samples, language=lang, word_timestamps=True, initial_prompt=prompt)
words = []
for s in segs:
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}", flush=True)
    for w in s.words:
        words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
# Comblement des trous : Whisper saute parfois un passage (début ou phrase entière).
# Tout silence de transcription > 1,2 s alors que la voix parle est retranscrit à part puis réinséré.
dur = len(samples) / 16000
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
json.dump(words, open(out, "w"), ensure_ascii=False)
