#!/bin/bash
# Fabrique le zip pour PC : emballe.sh <sortie.zip> [voix.mp3 nom_video]
set -e; P="$(cd "$(dirname "$0")" && pwd)"; D=$(mktemp -d); R="$D/Ruse-PC"; mkdir -p "$R/programme/videos" "$R/voix"
cp "$P"/{ruse.ps1,LANCER.bat,ruse.py,ext.py,LISEZMOI.txt} "$R/"; cp "$P"/../{base,decors,persos,acteur,scene,montage,mots,objets,lieux,civils,gestes,arbres,terrains,soldats,iles,tropiques,marins,camp,evasion,sauts,prisonniers,fantome,leurres,famille,gis,niveaux,formes}.py "$P/../marches.json" "$R/programme/"; cp "$P"/../videos/* "$R/programme/videos/" 2>/dev/null || true; rm -rf "$R/programme/videos/__pycache__"
mkdir -p "$R/style"; cp "$P"/../../../../docs/style-ruse/*.md "$R/style/"; cp "$P/../marches.py" "$R/programme/"
[ -n "$2" ] && cp "$2" "$R/voix/$3.mp3"; O="$(realpath -m "$1")"; rm -f "$O"; (cd "$D" && zip -qr "$O" Ruse-PC); rm -rf "$D"; ls -la "$O"
