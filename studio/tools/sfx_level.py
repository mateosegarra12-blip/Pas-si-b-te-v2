"""Niveau « perçu » d'un son : 90e centile du RMS par fenêtres de 50 ms (parties non silencieuses), en dBFS.
Usage : python3 -I tools/sfx_level.py fichier.mp3  → imprime un nombre."""
import sys, subprocess, numpy as np
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
n = 800
w = a[: len(a) // n * n].reshape(-1, n) if len(a) >= n else a.reshape(1, -1)
db = 20 * np.log10(np.sqrt((w ** 2).mean(axis=1)) + 1e-9)
db = db[db > -60]
print(round(float(np.percentile(db, 90)) if len(db) else -60.0, 1))
