#!/bin/bash
# Fait la vidéo entière : faire.sh <vidéo> <voix.mp3> [langue] [sortie.mp4]     ex : faire.sh v01_fusil voix.mp3 de
# Le rendu reprend où il s'est arrêté si on relance. Images dans $RUSE_DIR/<vidéo>-<langue>.
set -e; ICI="$(cd "$(dirname "$0")" && pwd)"; T="${RUSE_DIR:-$HOME/.cache/ruse}"; V=$1; MP3="$(realpath "$2")"; L=${3:-de}; J="$T/$V-$L"; OUT="$(realpath -m "${4:-$J/$V-$L.mp4}")"
RUSE_DIR="$T" "$ICI/installe.sh"; mkdir -p "$J/img" "$T/cache"; cd "$ICI"
ffmpeg -v error -y -i "$MP3" -ac 1 -ar 16000 "$J/v16.wav"; ffmpeg -v error -y -i "$MP3" -ac 1 -ar 48000 "$J/voix.wav"
[ -f "$J/mots.json" ] || "$T/v/bin/python" mots.py "$J/v16.wav" "$J/mots.json" "$L"
export T J V
for lot in 1 2; do      # personnages de base, puis ceux qui en dérivent
"$T/bv/bin/python" - "$V" "$T/cache" $lot >"$T/cache/liste.txt" <<'P'
import re, sys, os
s = open(f'videos/{sys.argv[1]}.py').read(); L = lambda n: eval((re.search(rf'^{n} = (.*)$', s, re.M) or [0, '[]'])[1]); d = ['tranchee', 'front', 'plage', 'cote']; p = ['aus', 'turc', 'pote']; D, Q = L('DECORS'), L('PERSOS')
if not D + Q: D, Q = d, p
E = {k: (f, b) for f in ('soldats.py', 'marins.py', 'prisonniers.py', 'gis.py') for k, b in eval(re.search(r'^DERIVE = (\{.*?\})', open(f).read(), re.M)[1]).items()}; lieu = lambda k: next((f for f in ('terrains.py', 'tropiques.py', 'evasion.py', 'leurres.py') if f'\ndef {k}(' in open(f).read()), None); lot = sys.argv[3]
for k in dict.fromkeys(D + [x for q in Q for x in ([E[q][1]] if q in E else []) + [q]]):
    if (k in E) == (lot == '2') and not os.path.exists(f'{sys.argv[2]}/{k}.blend'): print('decors.py' if k in d else 'persos.py' if k in p else lieu(k) or 'lieux.py' if k in D else E[k][0] if k in E else 'famille.py' if f'\n  {k}=dict(' in open('famille.py').read() else 'civils.py', sys.argv[2], k)
P
xargs -r -P3 -L1 "$T/bv/bin/python" <"$T/cache/liste.txt" >>"$T/cache/journal.txt" 2>&1
done
N=$("$T/bv/bin/python" -c "import re;s=open('videos/$V.py').read();print(len(eval(re.search(r'^CUTS = (.*)$',s,re.M)[1]))-1)")
seq "$N" | xargs -P4 -I{} sh -c '"$T/bv/bin/python" "videos/$V.py" "$T/cache" "$J/img" {} 576 1024 6 >"$J/plan{}.txt" 2>&1'
RUSE_CONF="$ICI/videos/$V.json" "$T/v/bin/python" montage.py "$J/img" "$J/mots.json" "$J/voix.wav" "$T/r.ttf" "$OUT"
