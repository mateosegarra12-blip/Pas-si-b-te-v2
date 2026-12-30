#!/bin/bash
# Fabrique le zip pour PC : emballe.sh <sortie.zip> [voix.mp3 nom_video]
set -e; P="$(cd "$(dirname "$0")" && pwd)"; D=$(mktemp -d); R="$D/${NOM:-Akte-3D}"; mkdir -p "$R/programme/videos" "$R/voix"
cp "$P"/{ruse.ps1,LANCER.bat,ruse.py,ext.py,LISEZMOI.txt} "$R/"; cp "$P"/../{base,decors,persos,acteur,scene,montage,mots,objets,lieux,civils,gestes,arbres,terrains,soldats,akte_lieux}.py "$P/../marches.json" "$R/programme/"; cp "$P"/../videos/* "$R/programme/videos/" 2>/dev/null || true; rm -rf "$R/programme/videos/__pycache__"; cp -r "$P/../tex" "$R/programme/"
mkdir -p "$R/style"; cp "$P"/../../../../docs/style-ruse/*.md "$R/style/" 2>/dev/null || true; cp "$P/../marches.py" "$R/programme/"
[ -n "$2" ] && cp "$2" "$R/voix/$3.mp3"; O="$(realpath -m "$1")"; rm -f "$O"; (cd "$D" && zip -qr "$O" "${NOM:-Akte-3D}"); rm -rf "$D"; ls -la "$O"
