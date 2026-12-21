import os; os.environ.setdefault("HF_HUB_DISABLE_XET", "1")  # téléchargement direct du modèle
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
json.dump(words, open(out, "w"), ensure_ascii=False)
