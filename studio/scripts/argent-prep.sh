#!/usr/bin/env bash
# Prépare une vidéo du style « Argent & aides » en une commande (aucun dossier à créer à la main).
# Usage : bash scripts/argent-prep.sh <nom> <voix.mp3> <script.txt>
# Produit : jobs/<nom>/words.json (temps Whisper) et jobs/<nom>/captions.json (texte exact recalé),
#           public/jobs/<nom>/voix.mp3. Il reste à écrire jobs/<nom>/make_storyboard.py puis :
#           node scripts/render.mjs jobs/<nom>/argent.storyboard.json jobs/<nom>/captions.json out/<nom>.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
NAME="$1"; MP3="$2"; TXT="$3"
mkdir -p "jobs/$NAME" "public/jobs/$NAME" out
cp "$MP3" "public/jobs/$NAME/voix.mp3"
python3 - "$TXT" "jobs/$NAME/script.txt" <<'PY'
import sys
t = open(sys.argv[1], encoding='utf8').read()
nb = ' '
for a, c in [(' : ', nb + ': '), (' ?', nb + '?'), (' !', nb + '!'), (' €', nb + '€')]: t = t.replace(a, c)
import re
t = re.sub(r'(\d) (\d{3})', lambda m: m.group(1) + nb + m.group(2), t)
open(sys.argv[2], 'w', encoding='utf8').write(t)
PY
[ -d node_modules ] || npm install --silent
python3 -I tools/transcribe.py "public/jobs/$NAME/voix.mp3" "jobs/$NAME/words.json" fr "$(head -c 400 "jobs/$NAME/script.txt")"
python3 -I tools/align_script.py "jobs/$NAME/words.json" "jobs/$NAME/script.txt" "jobs/$NAME/captions.json"
echo "OK : jobs/$NAME prêt (durée voix : $(ffprobe -v error -show_entries format=duration -of csv=p=0 "public/jobs/$NAME/voix.mp3") s)"
