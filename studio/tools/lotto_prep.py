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
    # corrections sur 2 mots (« Bürger steigt » → « Bürgersteig ») : fusion ou remplacement
    for k, v in fix.items():
        if ' ' not in k: continue
        a1, a2 = k.split(' ', 1)
        i = 0
        while i < len(words) - 1:
            if words[i]['w'].strip('.,!?') == a1 and words[i + 1]['w'].strip('.,!?') == a2:
                tail = words[i + 1]['w'][len(words[i + 1]['w'].rstrip('.,!?')):]
                v1 = v.split(' ')
                if len(v1) == 1:
                    words[i]['w'] = v + tail; words[i]['e'] = words[i + 1]['e']; del words[i + 1]
                else:
                    words[i]['w'] = v1[0]; words[i + 1]['w'] = v1[1] + tail
            i += 1
except FileNotFoundError:
    pass

# ALIGNEMENT SUR LE SCRIPT : les sous-titres reprennent l'orthographe exacte de script.txt
# (Whisper se trompe sur les noms, les nombres « 800 .000 », oublie parfois un mot) ; seuls les temps viennent de Whisper.
import difflib, os as _os
if _os.path.exists(f'{job}/script.txt'):
    def _n(x): return re.sub(r'[^a-zäöüßéèàùçâêîôûœ0-9]', '', x.lower())
    sw = open(f'{job}/script.txt').read().split()
    sm = difflib.SequenceMatcher(None, [_n(x['w']) for x in words], [_n(x) for x in sw], autojunk=False)
    al = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1): al.append({'s': words[i1 + k]['s'], 'e': words[i1 + k]['e'], 'w': sw[j1 + k]})
        elif op in ('replace', 'insert'):
            t0 = words[i1]['s'] if op == 'replace' else (al[-1]['e'] if al else 0.0)
            t1 = words[i2 - 1]['e'] if op == 'replace' else (words[i1]['s'] if i1 < len(words) else t0 + 0.3 * (j2 - j1))
            n = j2 - j1; d = max(t1 - t0, 0.12 * n) / n
            for k in range(n): al.append({'s': t0 + k * d, 'e': t0 + (k + 1) * d, 'w': sw[j1 + k]})
    print(f'alignement script : {sum(1 for o in sm.get_opcodes() if o[0] != "equal")} corrections')
    words = al

def rms(t): i = int(t * SR); return float(np.sqrt(np.mean(a[i:i + 160] ** 2))) if i + 160 < len(a) else 0.0
def cut_near(t): return float(min(np.arange(max(0, t - 0.15), t + 0.15, 0.01), key=rms))

import os
def nrm(x): return re.sub(r'[^a-zäöüßéèàùçâêîôûœ0-9]', '', x.lower())
lines = [l.strip() for l in open(f'{job}/script.txt').read().splitlines() if l.strip()] if os.path.exists(f'{job}/script.txt') else []
total = len(a) / SR
if len(lines) >= 4 and re.search(r'(lieber|plutôt|plutot)', lines[1].lower()):
    # NOUVEAU FORMAT (= vidéos de référence) : ligne 1 accroche, ligne 2 « Nein, warte… Wir nehmen lieber… »,
    # ligne 3 « Nom, aus Land. Du bist komplett geliefert. », puis l'histoire.
    def find_line(k, approx):
        first = nrm(lines[k].split()[0])
        cand = [i for i, x in enumerate(words) if nrm(x['w']).startswith(first[:5]) and i >= approx - 3]
        return cand[0]
    n = [len(l.split()) for l in lines]
    iB = find_line(1, n[0]); iC = find_line(2, iB + n[1]); iS = find_line(3, iC + n[2])
    cB, cC, cS = cut_near(words[iB]['s']), cut_near(words[iC]['s']), cut_near(words[iS]['s'])
    # minutage mesuré sur les références : accroche 0 s, « non pas lui » 5,8 s, nom 9,4 s, histoire 12,6 s
    pA = 0.15
    pB = max(5.8, pA + cB + 0.3)
    pC = max(9.4, pB + (cC - cB) + 0.2)
    pS = max(12.6, pC + (cS - cC) + 0.15)
    segs_out = [(0.0, cB, pA), (cB, cC, pB), (cC, cS, pC), (cS, total, pS)]
    # 1er mot de la 2e phrase de la ligne 3 (« Du bist… ») : les refs n'écrivent pas le nom en sous-titre
    n_name = len(re.split(r'(?<=[.!?])\s+', lines[2])[0].split())
    iD = min(iC + n_name, iS - 1)
    cut_list, cap_start, story_start = [cB, cC, cS], pC + max(0.0, words[iD]['s'] - cC), pS
    bounds = [iB, iC, iS]  # chaque mot va dans le segment de SA ligne du script (les temps Whisper des nombres sont imprécis)
else:
    # ancien format : « question ? Nom. Falsche Zahl. » puis histoire
    if lines:
        iq = len(' '.join(lines).split('?')[0].split()) - 1
    else:
        iq = next(i for i, x in enumerate(words) if x['w'].endswith('?'))
    iz = next(i for i, x in enumerate(words) if re.search(r'(zahl|numéro)', x['w'].lower()) and i > iq)
    cA = cut_near(words[iq + 1]['s'])
    cB = cut_near(words[iz + 1]['s'])
    segs_out = [(0.0, cA, 0.25), (cA, cB, 9.40), (cB, total, 12.0)]
    cut_list, cap_start, story_start = [cA, cB], 9.40, 12.0
    bounds = None
out_words = []
for k, x in enumerate(words):
    if bounds:
        g = sum(k >= b for b in bounds); s0, s1, p = segs_out[g]
        ws = min(max(x['s'], s0), s1 - 0.05); we = min(max(x['e'], ws + 0.08), s1)
        out_words.append({'s': round(ws - s0 + p, 3), 'e': round(we - s0 + p, 3), 'w': x['w']}); continue
    for s0, s1, p in segs_out:
        # un mot appartient au segment qui contient son milieu (Whisper démarre parfois le mot avant la coupe)
        if s0 - 0.02 <= (x['s'] + x['e']) / 2 < s1:
            out_words.append({'s': round(max(x['s'], s0) - s0 + p, 3), 'e': round(min(x['e'], s1) - s0 + p, 3), 'w': x['w']}); break
s_last, _, p_last = segs_out[-1][0], 0, segs_out[-1][2]
dur = total - s_last + p_last
# montage audio 48 kHz
w48 = wave.open(f'{job}/_v48.wav'); b = np.frombuffer(w48.readframes(w48.getnframes()), np.int16).reshape(-1, 2)
outlen = int((dur + 1.5) * 48000)
o = np.zeros((outlen, 2), np.int16)
for s0, s1, p in segs_out:
    seg = b[int(s0 * 48000):int(s1 * 48000)]
    st = int(p * 48000); o[st:st + len(seg)] = seg[:max(0, outlen - st)]
wo = wave.open(f'{job}/voice.wav', 'wb'); wo.setnchannels(2); wo.setsampwidth(2); wo.setframerate(48000); wo.writeframes(o.tobytes()); wo.close()
json.dump({'words': out_words, 'duration': round(dur + 1.3, 2), 'cuts': cut_list, 'capStart': round(cap_start, 2), 'storyStart': round(story_start, 2)}, open(f'{job}/words.json', 'w'), ensure_ascii=False, indent=0)
print(f'voix replacée : coupes {[round(c,2) for c in cut_list]}, nom à {cap_start:.2f}s, histoire à {story_start:.2f}s, durée vidéo {dur + 1.3:.1f}s, {len(out_words)} mots')
