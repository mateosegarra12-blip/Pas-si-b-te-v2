# Analyse du dynamisme d'une vidéo : quantité de mouvement image par image (hors bande des sous-titres)
# Rapport : % du temps avec mouvement visible, plus longue période quasi-immobile, rythme des changements.
import sys, subprocess, json, numpy as np
f = sys.argv[1]; t0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0; dur = float(sys.argv[3]) if len(sys.argv) > 3 else 9999
w, h = 90, 160
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-t", str(dur), "-i", f, "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
mask = np.ones((h, w), bool); mask[int(h * 0.64):int(h * 0.75), :] = False  # bande des sous-titres ignorée
d = np.array([np.abs(a[i] - a[i - 1])[mask].mean() for i in range(1, len(a))])
fps = 30
moving = d > 0.35          # mouvement perceptible
big = d > 4.0              # changement marqué (coupe, entrée, geste ample)
# plus longue période quasi immobile
best = cur = 0
for m in moving:
    cur = 0 if m else cur + 1; best = max(best, cur)
# fenêtres de 1 s sans changement marqué
win = [big[i:i + fps].any() for i in range(0, len(big), fps)]
rep = {
  "duree_s": round(len(a) / fps, 1),
  "pct_temps_en_mouvement": round(100 * moving.mean(), 1),
  "mouvement_moyen": round(float(d.mean()), 2),
  "plus_longue_immobilite_s": round(best / fps, 2),
  "secondes_avec_changement_marque_pct": round(100 * np.mean(win), 1),
}
print(json.dumps(rep, ensure_ascii=False))
