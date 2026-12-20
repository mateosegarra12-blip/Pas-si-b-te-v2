"""Prépare la voix d'un épisode Diktator-LOTTO / Dictateur LOTERIE.

Usage : python3 -I tools/lotto_prep.py <dossier_job> <langue de|fr>
Entrée : <job>/voix.mp3 (voix ElevenLabs, blancs coupés, accélérée : OK)
Sortie : <job>/voice.wav  (voix replacée sur le minutage EXACT des références)
         <job>/words.json (mots avec temps finaux)

Minutage mesuré sur les 5 vidéos de référence (Dictateur Roulette) :
  0,0-4,3 s  roulette qui tourne (phrase d'accroche)
  5,7-8,4 s  fausse sélection (boule barrée)
  9,4 s      nom du dictateur
  ~12 s      début de l'histoire
La 1re phrase (jusqu'au « ? ») est posée à 0,25 s, le nom + phrase de révélation
(jusqu'à « Zahl » / « numéro ») à 9,4 s, et l'histoire à 12,0 s.
"""
import sys, json, wave, subprocess, re
import numpy as np

job, lang = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'de')
SR = 16000
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{job}/voix.mp3', '-ac', '1', '-ar', str(SR), f'{job}/_v16.wav'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{job}/voix.mp3', '-ac', '2', '-ar', '48000', f'{job}/_v48.wav'], check=True)
w = wave.open(f'{job}/_v16.wav'); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768

from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
# prompt.txt facultatif : noms propres seulement (un prompt long fait sauter le début de la transcription)
prompt = open(f'{job}/prompt.txt').read().strip() if __import__('os').path.exists(f'{job}/prompt.txt') else None
segs, _ = m.transcribe(a, language=lang, word_timestamps=True, initial_prompt=prompt)
words = [{'s': x.start, 'e': x.end, 'w': x.word.strip()} for s in segs for x in s.words]

# corrections connues (fichier optionnel fix.json : {"mauvais": "bon"})
try:
    fix = json.load(open(f'{job}/fix.json'))
    for x in words:
        k = x['w'].strip('.,!?')
        if k in fix: x['w'] = x['w'].replace(k, fix[k])
except FileNotFoundError:
    pass

def rms(t): i = int(t * SR); return float(np.sqrt(np.mean(a[i:i + 160] ** 2))) if i + 160 < len(a) else 0.0
def cut_near(t): return float(min(np.arange(max(0, t - 0.15), t + 0.15, 0.01), key=rms))

import os
if os.path.exists(f'{job}/script.txt'):
    first = open(f'{job}/script.txt').read().split('?')[0]
    iq = len(first.split()) - 1
else:
    iq = next(i for i, x in enumerate(words) if x['w'].endswith('?'))
iz = next(i for i, x in enumerate(words) if re.search(r'(zahl|numéro)', x['w'].lower()) and i > iq)
cA = cut_near(words[iq + 1]['s'])
cB = cut_near(words[iz + 1]['s'])
total = len(a) / SR
POS_A, POS_B, POS_C = 0.25, 9.40, 12.0
segs_out = [(0.0, cA, POS_A), (cA, cB, POS_B), (cB, total, POS_C)]
out_words = []
for x in words:
    for s0, s1, p in segs_out:
        if s0 - 0.02 <= x['s'] < s1:
            out_words.append({'s': round(x['s'] - s0 + p, 3), 'e': round(min(x['e'], s1) - s0 + p, 3), 'w': x['w']}); break
dur = total - cB + POS_C
# montage audio 48 kHz
w48 = wave.open(f'{job}/_v48.wav'); b = np.frombuffer(w48.readframes(w48.getnframes()), np.int16).reshape(-1, 2)
outlen = int((dur + 1.5) * 48000)
o = np.zeros((outlen, 2), np.int16)
for s0, s1, p in segs_out:
    seg = b[int(s0 * 48000):int(s1 * 48000)]
    st = int(p * 48000); o[st:st + len(seg)] = seg[:max(0, outlen - st)]
wo = wave.open(f'{job}/voice.wav', 'wb'); wo.setnchannels(2); wo.setsampwidth(2); wo.setframerate(48000); wo.writeframes(o.tobytes()); wo.close()
json.dump({'words': out_words, 'duration': round(dur + 1.3, 2), 'cuts': [cA, cB]}, open(f'{job}/words.json', 'w'), ensure_ascii=False, indent=0)
print(f'voix replacée : accroche {cA:.2f}s, nom {cB - cA:.2f}s, histoire à {POS_C}s, durée vidéo {dur + 1.3:.1f}s, {len(out_words)} mots')
