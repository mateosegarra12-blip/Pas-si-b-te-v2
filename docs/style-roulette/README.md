# Style « 24h-Roulette » (allemand et français)

Refait à partir de 6 vidéos de référence (cheveux roux, aphte, gastro, gale, hyperhidrose, Verneuil).

## Ce que font les références (mesuré)
- 9:16, 30 i/s, **62,5 s** ; 12 à 24 changements d'image, une scène toutes les 3 à 5 s, coupes franches.
- **Accroche 0 → 6,5 s** : la roulette tourne dès la 1re image (20 à 24 cases), ralentit case par case, flash blanc, cadre rouge, nom en grosse étiquette rouge.
- **La journée** : barre de progression + heure (6 h 40 → 20 h), une couleur de fond par scène.
- Étiquettes penchées de 2-3 mots au moment où la voix dit le mot ; sous-titres de 1 à 3 mots, mot actif en couleur.
- **Fin** : la roulette repart, « tu veux que la roulette tombe sur quoi la prochaine fois ? ».

## Structure exacte du script
1. « Das Roulette wählt eine Krankheit, und du erlebst sie vierundzwanzig Stunden lang. »
2. Trois faux noms : « A, B, C... und es stoppt bei: X. »
3. Un chiffre simple (1 sur 20…), puis la cause en une image.
4. La journée au « du », phrases très courtes : « Sieben Uhr: … », « Neun Uhr: … », école, midi…
5. Un piège ou une idée reçue (« Irrtum. »), puis le médecin et le traitement.
6. Bonne ou mauvaise nouvelle, conseil.
7. « Und, worauf soll das Roulette beim nächsten Mal fallen? »

Longueur : 950 à 1 150 caractères (62 à 67 s à la vitesse ×1,14).

## Son (extrait des références)
| Fichier (`studio/public/roulette/sfx`) | Rôle | Origine |
|---|---|---|
| `musik.mp3` | fond, 15 dB sous la voix, boucle de 40 s | isolée en croisant les 6 vidéos |
| `musik_original_62s.mp3` | version longue (un peu de voix dans les 2 premières secondes) | idem |
| `tock.wav` | chaque case de la roulette, chaque étiquette, chaque coupe | son d'origine, moyenne de 118 occurrences |
| `stopp.wav` | impact grave à l'arrêt | recréé d'après la courbe mesurée (ressemblance 0,999) |
| `swoosh.wav` | souffle de 0,2 s à chaque changement de scène | recréé d'après la mesure (bruit aléatoire dans les réfs) |

Le ralentissement de la roulette reprend les instants relevés image par image, étirés selon la voix.

## Notre patte
Prune `#2A1546` + menthe `#4DF2C2` (au lieu de bleu nuit + jaune), personnage « Flo » (cheveux en nuage violets, sweat mandarine),
soleil qui devient lune après 18 h, objets avec une tête, titres « WELCHE KRANKHEIT HEUTE? » / « WAS KOMMT ALS NÄCHSTES? ».

## Faire une vidéo
`jobs/roulette/<nom>/` contient `voix.mp3` et `story.json` (modèle : `nierenstein`), puis `node scripts/roulette.mjs <nom>`.
Si `words.json` manque, il est créé par Whisper (`tools/transcribe.py`, demande l'accès à huggingface.co).
Contrôle rapide : `--still=1,8,20`.

## Mixage (demande : voix toujours devant)
Voix 19 dB au-dessus du fond en médiane (10 dB au plus serré) ; musique et bruitages baissent quand la voix parle ; volume final −14 LUFS. Ces réglages remplacent les niveaux relevés sur les références. Voix déjà accélérée : `"tempo": 1.0` dans story.json.

## Français / allemand
- Dossier qui finit par `-fr` (ou `"lang": "fr"` dans story.json) = vidéo française ; sinon allemande. Rien d'autre à régler.
- Changent tout seuls : écoute de la voix, titres de début et de fin, noms des cases, heure (« 4 H 01 »), textes dessinés (SAMU, 15, EXAMEN, VACCINS, ON/OFF). Tout est dans `studio/src/roulette/sprachen.mjs`.
- `rad` accepte juste les icônes (`"icon_tetanus"`), le nom vient de la langue ; `treffer` aussi. `trefferText` = nom long affiché en rouge.
- Script français, phrases exactes des références : « La roulette choisit une maladie, et tu vas la vivre pendant vingt-quatre heures. A, B, C... et elle s'arrête sur : X. » (ou « une particularité du corps »), puis « Huit heures : … », « Erreur. », « Bonne nouvelle : … », et « Alors, tu veux que la roulette tombe sur quoi la prochaine fois ? »
- Adapter un épisode allemand : garder les scènes et les dessins, changer les ancres et les étiquettes (modèle : `schlafparalyse` → `paralysie-fr`).

## Description TikTok : ne jamais spoiler
Ni le nom tiré par la roulette, ni la cause, ni la fin : pas dans le texte, pas dans les hashtags, pas dans le commentaire épinglé. On reprend le format (la roulette choisit, 24 h à vivre) avec un seul détail intrigant, puis une question. Hashtags neutres (#roulette #24h #maladie #corpshumain #apprendresurtiktok).

## Style 3 : style par défaut de tous les nouveaux épisodes
Demandé après l'essai de Rouli : revenir à la roulette de base (bande d'icônes sous les lampes) en changeant à peine quelques éléments.
- Identique au style 1 : bande, lampes, barre du soleil, étiquettes, coupes, police, rythme, bruitages.
- Petites touches : cadre jaune arrondi (rouge à l'arrêt), nom de la case centrale en jaune, mot actif des sous-titres dans une case jaune, fond uni à pois avec colline.
- `story.json` : rien à mettre. `"stil": 2` = Rouli, `"stil": 1` = tout premier look.

## Style 2 (« Rouli ») : essai, seulement si demandé
Demandé pour se démarquer d'un concurrent qui reprend l'ancien look, en restant sympathique et facile à comprendre. Code : `studio/src/roulette/Stil2.tsx`.
- **Rouli** : la roulette est une grande roue ronde avec un visage et des baskets. Yeux en spirale quand elle tourne, étoiles quand elle s'arrête. Même rythme et mêmes bruitages qu'avant.
- **Horloge** : petite Rouli en haut, son bord se remplit sur 24 h, elle s'endort la nuit.
- **Autocollants** : bord blanc autour de tous les objets et étiquettes, sol en colline, fond à pois.
- **Sous-titres** : lettres blanches cernées, mot actif dans une case jaune. Police Baloo 2.
- **Coupes** : le plan suivant s'ouvre en rond (0,26 s), sans fondu.
- `story.json` : `"stil": 2` ; `"stil": 1` garde l'ancien look (épisodes déjà montés). Test : `node scripts/roulette.mjs <nom> --stil=2 --bis=20 --als=apercu`.
