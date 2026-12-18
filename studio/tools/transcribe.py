import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel
audio, out, lang, prompt = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
m = WhisperModel("small", device="cpu", compute_type="int8")
pcm = subprocess.run(["ffmpeg","-v","error","-i",audio,"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
samples = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
# pas de texte d'amorce ni d'enchaînement entre segments : sinon whisper peut « inventer » un début
segs, _ = m.transcribe(samples, language=lang, word_timestamps=True, condition_on_previous_text=False, vad_filter=True)
words = []
for s in segs:
    dense = len(s.text) / max(s.end - s.start, 0.1)
    if dense > 45:  # trop de texte pour la durée : segment halluciné, ignoré
        print(f"[ignoré {s.start:6.2f}-{s.end:6.2f}] segment incohérent", flush=True)
        continue
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}", flush=True)
    for w in s.words:
        words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
json.dump(words, open(out, "w"), ensure_ascii=False)
