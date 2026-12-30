"""Voix -> mots minutés. python mots.py voix16k.wav mots.json langue"""
import sys, json, wave, os
import numpy as np
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
from faster_whisper import WhisperModel
w = wave.open(sys.argv[1]); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
s, _ = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4).transcribe(a, language=sys.argv[3], word_timestamps=True)
L = [[x.word.strip(), round(x.start, 2), round(x.end, 2)] for q in s for x in q.words]; json.dump(L, open(sys.argv[2], 'w'), ensure_ascii=False); print(' '.join(f'{x[0]}@{x[1]}' for x in L))
