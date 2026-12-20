# Temps forts d'une musique (attaques) : python3 -I tools/beats.py musique.mp3 → JSON [secondes...]
import sys, json, subprocess, numpy as np
sr, hop = 22050, 512
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
n = 2048
frames = np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * np.hanning(n)
mag = np.log1p(np.abs(np.fft.rfft(frames, axis=1)) * 10)
flux = np.maximum(0, np.diff(mag, axis=0)).sum(1)
flux = (flux - flux.mean()) / (flux.std() + 1e-9)
win = int(0.3 * sr / hop)
beats = []
for i in range(1, len(flux) - 1):
    lo, hi = max(0, i - win), min(len(flux), i + win)
    if flux[i] == flux[lo:hi].max() and flux[i] > np.median(flux[lo:hi]) + 1.0:
        beats.append(round((i + 1) * hop / sr, 3))
print(json.dumps(beats))
