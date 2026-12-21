# Moteur Diktator-LOTTO — une commande par vidéo

1. Mettre la voix ElevenLabs (blancs coupés + accélérée, c'est OK) dans `studio/public/lotto/jobs/<nom>/voix.mp3`
   avec `script.txt` (le texte), `story.json` (les plans) et éventuellement `prompt.txt` (noms propres) / `fix.json` (mots mal entendus).
2. `cd studio && node scripts/lotto.mjs <nom>` → `studio/out/lotto_<nom>.mp4`

## Minutage de la roulette (mesuré sur les 5 refs « Dictateur Roulette »)
| Temps | Image | Voix |
|---|---|---|
| 0–4,3 s | machine de loto qui tourne vite, flèche dorée dès 0,35 s | phrase d'accroche (« Unter wem wirst du geboren? ») posée à 0,25 s |
| 5,0 s | 1re boule sort | — |
| 5,7–7,5 s | boule ouverte = mauvais dictateur, croix rouge + buzzer, « NEIN, WARTE… NICHT DER! » | (refs : « Non attends, pas lui ! ») |
| 7,5–8,6 s | boule éjectée, la machine relance | — |
| 8,6–9,1 s | 2e boule dorée + tampon « GEZOGEN! » | — |
| 9,15 s | révélation glitch, yeux spirale | nom posé à 9,4 s, puis « Falsche Zahl. » |
| 12,0 s | 1er plan de l'histoire | début de l'histoire |

Le script `tools/lotto_prep.py` coupe la voix aux bons endroits et la replace sur ce minutage
automatiquement (même si les blancs ont été coupés et la voix accélérée).

## story.json (un plan = une phrase, ~2,5–3,5 s, coupe franche)
- `at` : premiers mots de la phrase où le plan commence (ancrage sur la voix)
- `set` : workshop, tribune, street, construction, border, press, night, map, facade, youthroom, office, wall, memorial, newspaper, stage
- `actors` : personnages du CAST (`src/lotto/Char.tsx`) avec x, y (pieds), s, pose, mood, anim (bob/walk/shake/jumpy/none), enter, to, arc, at
- `props` : tank, trabant, wire (draw), suitcase, radio, guitar, megaphone, presstable, net, globe, frame, chair, bricks, camera, wallseg
- `cal` [mois, grand chiffre], `stamps`, `bubbles` (strikeAt), `arrows`, `counter`, `flash`, `cam`, `date`, `place`, `capY`
- Mots-clés en or : liste `keywords`.

Bruitages automatiques (roulette, buzzer, tampon, révélation, whoosh à chaque coupe) + musique `public/lotto/sfx/music.mp3`, son final −14 LUFS.

## Style par défaut : ROULETTE casino (demande utilisateur)
- `story.json` → `hook.style: "roulette"` (défaut). `"lotto"` = ancienne machine à boules.
- Hook : couloir de cellules de prison qui défilent (0–4,3 s), zoom, X rouge sur le faux (6 s, `hook.fake`), « NEIN, WARTE… NICHT DER! », cible + tampon AUSGEBROCHEN (8,7–9 s), révélation rouge avec cône, drapeau, yeux hypnotiques (9,15 s).
- Palette casino : rouge `#E3262E`, bordeaux `#5A0C14`, noir. Mot-clé des sous-titres en rouge.

## Format de script = vidéos de référence (depuis ulbricht2)
`script.txt` : ligne 1 accroche (« Heute Nacht ist ein Diktator… »), ligne 2 faux choix (doit contenir « lieber » ou « plutôt »),
ligne 3 « Nom, aus Land. Du bist komplett geliefert. », puis l'histoire. `lotto_prep.py` le détecte seul et place :
accroche 0,15 s · faux choix 5,8 s · nom 9,4 s · histoire 12,6 s (jamais de chevauchement si la voix est plus lente).
Les sous-titres commencent sur le nom, les plans à l'histoire. Recette complète : `scripts-references-de.md`.

## Corrections (vidéo Ulbricht v2) — appliquées à toutes les futures vidéos
- Roulette : vrai flou de mouvement horizontal (plus de cellules en double), départ déjà lancé dès la 1re image, freinage continu.
- Sous-titres : commencent à « Du bist komplett geliefert » (le nom est déjà écrit en gros, comme les refs).
- Sous-titres : hauteur choisie automatiquement pour ne jamais cacher un visage (1360 px par défaut, comme les refs). `capYLock: true` pour forcer une hauteur.
- Voix : chaque mot est rangé dans le segment de SA ligne du script ; `fix.json` accepte les corrections sur 2 mots (« Bürger steigt » → « Bürgersteig »).

## Musique
Aucune musique dans le rendu (demande de l'utilisateur) : voix + bruitages seulement. Il ajoute sa musique lui-même.

## Mixage automatique (depuis Honecker)
- Niveau perçu de chaque son mesuré par `tools/sfx_level.py` (cache `public/lotto/sfx/levels.json`).
- Bruitage pendant que la voix parle : 10 dB sous la voix. Dans les silences du hook : 4 dB sous la voix.
- Tics de ralentissement de la roulette (4,25 → 5,15 s) pour ne jamais avoir de trou de son.
- roulette.mp3 (+14 dB) et cell.mp3 (+9,5 dB) remontés une fois pour toutes (ils étaient trop faibles).
- Pas de musique (l'utilisateur ajoute la sienne).

## Sous-titres karaoké + roulette dès la 1re image
- Le mot en rouge est celui que la voix prononce à cet instant (il avance mot par mot).
- roulette.mp3 : début silencieux coupé (0,17 s) et poids ×1,8 dans le mixage → on l'entend dès la première image.
