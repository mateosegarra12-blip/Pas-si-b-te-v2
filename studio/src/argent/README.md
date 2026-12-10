# Style « Argent & aides »

Série TikTok d'astuces argent / aides (dessin plat papier découpé, fond beige, bandeaux,
gros chiffres entourés, sous-titres mot à mot sur une bande papier en bas).

1. `bash scripts/argent-prep.sh <nom> voix.mp3 script.txt` (voix copiée, transcription, texte recalé)
2. Écrire `jobs/<nom>/make_storyboard.py` (modèle : `jobs/etudiant/make_storyboard.py`)
3. `node scripts/render.mjs jobs/<nom>/argent.storyboard.json jobs/<nom>/captions.json out/<nom>.mp4`

Éléments disponibles (`kit.tsx`, `person.tsx`) : label, pastille, bill, coin, envelope (mystère + retournement),
check, cross, stamp, bignum (compteur + cercle feutre), arrow, rect, calendar (pages qui tournent), month,
monitor (URL tapée, clic, coche), phone, doc (signature, tampon), building, studio, crous, tray, wallet,
hourglass, france (trajet), share, sign, panel, text, person (sami, nino, jo, ines, pote1, pote2).

Règles de réalisation : image claire et animée dès la 1re image, flèche ou cadre rouge avant 2 s,
coupes franches (pas de fondu), un nouvel élément toutes les ~0,5-1 s, ce que dit la voix est à l'écran
au même moment, rien sous la bande des sous-titres (y > 1440).
