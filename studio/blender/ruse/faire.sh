#!/bin/bash
# Fait la vidéo entière : faire.sh <vidéo> <voix.mp3> [langue] [sortie.mp4]     ex : faire.sh v01_fusil voix.mp3 de
# Le rendu reprend où il s'est arrêté si on relance. Images dans $RUSE_DIR/<vidéo>-<langue>.
set -e; ICI="$(cd "$(dirname "$0")" && pwd)"; T="${RUSE_DIR:-$HOME/.cache/ruse}"; V=$1; MP3="$(realpath "$2")"; L=${3:-de}; J="$T/$V-$L"; OUT="$(realpath -m "${4:-$J/$V-$L.mp4}")"
RUSE_DIR="$T" "$ICI/installe.sh"; mkdir -p "$J/img" "$T/cache"; cd "$ICI"
ffmpeg -v error -y -i "$MP3" -ac 1 -ar 16000 "$J/v16.wav"; ffmpeg -v error -y -i "$MP3" -ac 1 -ar 48000 "$J/voix.wav"
[ -f "$J/mots.json" ] || "$T/v/bin/python" mots.py "$J/v16.wav" "$J/mots.json" "$L"
export T J V
[ -f "$T/cache/pret" ] || { printf '%s\n' "decors.py $T/cache tranchee" "decors.py $T/cache front" "decors.py $T/cache plage" "decors.py $T/cache cote" "persos.py $T/cache aus" "persos.py $T/cache turc" "persos.py $T/cache pote" | xargs -P3 -L1 "$T/bv/bin/python" >"$T/cache/journal.txt" 2>&1; touch "$T/cache/pret"; }
N=$("$T/bv/bin/python" -c "import re;s=open('videos/$V.py').read();print(len(eval(re.search(r'^CUTS = (.*)$',s,re.M)[1]))-1)")
seq "$N" | xargs -P4 -I{} sh -c '"$T/bv/bin/python" "videos/$V.py" "$T/cache" "$J/img" {} 576 1024 6 >"$J/plan{}.txt" 2>&1'
RUSE_CONF="$ICI/videos/$V.json" "$T/v/bin/python" montage.py "$J/img" "$J/mots.json" "$J/voix.wav" "$T/r.ttf" "$OUT"
