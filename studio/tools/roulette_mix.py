# Mixage : la voix toujours devant ; musique et bruitages en fond, qui s'effacent quand la voix parle.
import sys, json, subprocess, numpy as np
job, voix, sfx, out = sys.argv[1:5]; J = json.load(open(job)); sr = 44100; dB = lambda x: 10 ** (x / 20)
def ff(args, data=None): return subprocess.run(["ffmpeg", "-hide_banner", "-v", "error", *args], input=data, capture_output=True, check=True).stdout
RAW = ["-f", "f32le", "-ar", str(sr), "-ac", "2"]
def load(f, af=None): return np.frombuffer(ff(["-i", f, *(["-af", af] if af else []), *RAW, "-"]), np.float32).reshape(-1, 2).astype(float)
def fit(x): y = np.zeros((n, 2)); y[:min(n, len(x))] = x[:n]; return y
n = int(J["dauer"] * sr)
# Voix : grave inutile coupé, un peu plus de présence, volume régulier
v = fit(load(voix, f"atempo={J['tempo']},highpass=f=75,equalizer=f=3200:t=q:w=1:g=2,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=1"))
spr = np.abs(v).max(1) > .01; v *= dB(-20) / v[spr].std()
# Musique : creusée dans la zone où la voix se comprend
m = load(f"{sfx}/musik.mp3", "equalizer=f=2200:t=o:w=2:g=-5"); m = np.tile(m, (n // len(m) + 1, 1))[:n]; m *= dB(-37) / m.std()
fade = np.ones(n); fade[-int(.5 * sr):] = np.linspace(1, .2, int(.5 * sr)); m = m * fade[:, None]
# Bruitages : crêtes sous celles de la voix
G = {"tock": -25, "stopp": -17, "swoosh": -29}; S = {k: load(f"{sfx}/{k}.wav") for k in G}; e = np.zeros((n, 2))
for k in S: S[k] *= dB(G[k]) / np.abs(S[k]).max()
for k, t in J["sfx"]:
    a = int(t * sr); s = S[k][:max(0, n - a)]; e[a:a + len(s)] += s
# Le fond baisse sous la voix (réaction 30 ms, remontée douce 350 ms)
h = 441; env = np.sqrt(np.add.reduceat((v ** 2).mean(1), np.arange(0, n, h)) / h); ziel = np.clip((20 * np.log10(env + 1e-9) + 42) / 14, 0, 1); d = np.zeros(len(ziel)); c = 0.
for i, z in enumerate(ziel): c += (z - c) * (.3 if z > c else .028); d[i] = c
d = np.interp(np.arange(n), np.arange(len(d)) * h, d)[:, None]
bett = m * dB(-5 * d) + e * dB(-3 * d); mix = v + bett
# Volume final TikTok : −14 LUFS, limiteur sans saturation
import re
r = subprocess.run(["ffmpeg", "-hide_banner", *RAW, "-i", "-", "-af", "ebur128", "-f", "null", "-"], input=mix.astype(np.float32).tobytes(), capture_output=True).stderr.decode()
g = -14 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
ff(["-y", *RAW, "-i", "-", "-af", f"volume={g:.2f}dB,aresample=176400,alimiter=limit=0.8:attack=3:release=60:level=false,aresample={sr}", "-b:a", "256k", out], mix.astype(np.float32).tobytes())
# Contrôle : écart voix / fond pendant que la voix parle
b = int(.4 * sr); q = [(20 * np.log10(v[i:i + b].std() / (bett[i:i + b].std() + 1e-9))) for i in range(0, n - b, b) if v[i:i + b].std() > dB(-26)]
print(f"mixage : voix au-dessus du fond de {np.median(q):.0f} dB (médiane), {min(q):.0f} dB au plus serré")
