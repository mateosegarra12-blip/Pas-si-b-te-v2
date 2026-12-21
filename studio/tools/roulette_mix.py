# Mixage : voix accélérée + musique + bruitages, aux niveaux mesurés sur les vidéos de référence.
import sys, json, subprocess, numpy as np
job, voix, sfx, out = sys.argv[1:5]; J = json.load(open(job)); sr = 44100
def load(f, af=None):
    r = subprocess.run(["ffmpeg","-v","error","-i",f,*(["-af",af] if af else []),"-ac","2","-ar",str(sr),"-f","f32le","-"],capture_output=True,check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()
n = int(J["dauer"] * sr); mix = np.zeros((n, 2)); v = load(voix, f"atempo={J['tempo']}")[:n]
v *= 10 ** (-20 / 20) / v[np.abs(v).max(1) > .01].std(); mix[:len(v)] += v
m = load(f"{sfx}/musik.mp3"); m = np.tile(m, (n // len(m) + 1, 1))[:n]; m *= 10 ** (-35 / 20) / m.std()  # réf : −15 dB sous la voix
f = np.ones(n); f[-int(.5*sr):] = np.linspace(1, .2, int(.5*sr)); mix += m * f[:, None]
G = {"tock": 10**(-20/20), "stopp": 10**(-12/20), "swoosh": 10**(-23/20)}; S = {k: load(f"{sfx}/{k}.wav") for k in G}
for k in S: S[k] *= G[k] / np.abs(S[k]).max()
for k, t in J["sfx"]:
    a = int(t * sr); s = S[k][:max(0, n - a)]; mix[a:a+len(s)] += s
mix *= 10 ** (4.5 / 20); mix = np.where(np.abs(mix) > .7, np.sign(mix) * (.7 + .25 * np.tanh((np.abs(mix) - .7) / .25)), mix)
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(sr),"-ac","2","-i","-","-b:a","192k",out],input=mix.astype(np.float32).tobytes(),check=True)
