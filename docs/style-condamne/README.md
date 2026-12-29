# Style « CONDAMNÉ » — supplices de l'Histoire racontés en « tu »

Références : 6 vidéos FR du compte de référence (peine forte et dure/Salem 1692,
masque de fer/1669, la « veille »/Naples 1601, île du Diable/1896,
ordalie du fer rouge/an 1100, galériens/Marseille 1690).
Transcriptions mot à mot (Whisper, `studio/tools/transcribe.py`) : `references/*.txt` et `references/*.words.json`.

## 0. Nouvel angle (21/12) : « Qu'est-ce que ça fait… ? »
- **Ce qui marche le mieux (retour du 22/12)** : la vidéo 03 « empêché de dormir ». Privilégier les tortures psychologiques ou d'épuisement qui se racontent **heure par heure** (compteur HEURE / JOUR), dans un lieu unique, avec ce que ton cerveau perçoit (hallucinations, temps qui se brouille).
- La chaîne n'est plus « une leçon d'histoire » : chaque vidéo raconte **le déroulé dans ton corps et ta tête**, étape par étape (heure 24, heure 48…, coup 1, coup 2…).
- **Hook choc** obligatoire (« Qu'est-ce que ça fait de… ? » + l'image la plus forte), puis on déroule. Le choc est dans le hook ; la suite est tendue mais jamais gore.
- On part d'une **torture ou d'une situation réelle** (lieu, année en 1 phrase), mais 70 % du texte = ce que tu ressens, physiquement et mentalement. Le contexte historique tient en 2–3 phrases.
- Fin : un retournement réel en 1–2 phrases.

## 1. Analyse du style de référence (mesurée)

| Élément | Ce qu'on voit / entend dans les 6 vidéos |
|---|---|
| Format | 9:16, 62–74 s, 30 i/s |
| Rythme | 24 à 36 coupes par vidéo → **un plan toutes les 1,9–2,7 s** (détection automatique des changements de plan) |
| Son d'ouverture | **0–1,6 s : cri / impact très fort** (pic à −1,2 dB) avant la première phrase |
| Voix | narrateur grave, phrases courtes au présent, toujours « tu » ; **984–1 152 caractères**, **15,3–16,4 caractères/s** |
| Palette | quasi noir, ciels de coucher de soleil rouge-orange, briques, bougies, lune |
| Perso principal | corps en **radiographie** (squelette visible) entouré d'un **néon rouge** ; les autres persos sont plats, sans néon |
| Sous-titres | en haut, 1 à 3 mots, majuscules grasses condensées, blanc + **mot-clé rouge** |
| Compteurs | gros chiffres au centre, blanc + chiffre rouge : JOUR 1 → 2, 60 KG → 100 KG, PAS 2 → 5, 12 H → 36 H, 1 000 °C, 12 M |
| Signes graphiques | ondes rouges en arc = douleur/cri ; flèches rouges = pression ; bulles de pensée ; carte de France |

### Structure du script (identique dans les 6)

| Temps | Bloc | Exemple réel (transcription) |
|---|---|---|
| 0–1,6 s | Cri / impact, image du supplice déjà en cours | — |
| 1,6–4 s | **Hook = le supplice en une phrase + sa cause absurde** (chez nous : en question, « Qu'est-ce que ça fait de / d'avoir… ? ») | « Écrasé sous des pierres parce que tu te tais. » / « Enchaîné à une rame pour un sac de sel. » / « Porter un fer rouge pour prouver ton innocence. » |
| 4–6 s | **Lieu, année** | « Salem, Amérique, 1692. » |
| 6–20 s | **Qui tu es + pourquoi tu es là** | « Tu as 80 ans, tu es fermier. Des jeunes filles crient que tu es un sorcier. » |
| 20–55 s | **Le supplice étape par étape**, avec un compteur | « Une deuxième pierre. Une troisième. La planche s'enfonce. » / « 12 heures… 24 heures… 36 heures. » |
| 55–70 s | **Chute ironique**, souvent coupée net (fin ouverte → commentaires + revisionnage) | « Juste assez pour deux mots. Tu les dis en regardant le juge : plus de poids. » / « Il regarde ta main. Puis il regarde le seigneur. » |

### Ce qui peut être amélioré

1. **Premières images sombres** (nuit, fond noir) → on perd des gens dès la 1re seconde.
2. **Message « abonne-toi » plein écran au milieu** (vidéo masque de fer, 34–45 s) → casse le rythme.
3. **Plans trop courts** (1,9 s en moyenne sur l'île du Diable) → pas le temps de comprendre l'image.
4. **Squelette avec crâne + rouge partout** → gore, risque de censure TikTok, peu d'empathie.
5. **Rien ne fait monter la tension entre deux compteurs.**

## 2. Notre version : au plus près des refs

Règle : **on copie la DA des refs**. On ne change que de petits détails pour que ce soit notre série.

### On garde tel quel
- Néon **rouge** autour du perso en radiographie (squelette visible sous une peau translucide).
- Fond **quasi noir en haut** qui s'ouvre sur des décors chauds : briques éclairées aux torches, bougies,
  couchers de soleil rouge-orange, mer, lune.
- Les autres persos **plats, sans radiographie**, avec un léger liseré rouge.
- Sous-titres en haut, 1 à 3 mots, blanc + **mot-clé rouge**, typo condensée grasse (Roboto Condensed Black).
- Compteurs géants blanc + chiffre rouge ; ondes rouges en arc pour la douleur ; flèches rouges.
- Cri d'ouverture, hook « supplice + cause absurde », « Lieu, année. », chute ironique coupée net.

### Petits changements de couleur
| Élément | Référence | CONDAMNÉ |
|---|---|---|
| Rouge (néon, mot-clé, compteur) | rouge pur | **rouge braise** `#FF3B2F`, un peu plus orangé |
| Briques | brun-gris | **brun plus chaud** (`#6B4C3A`), éclairées par des torches orangées |
| Couchers de soleil | rouge-orange | rouge-orange avec un **halo doré** plus marqué près du soleil |

## 3. Notre personnage principal (voir `perso-toi.png`)

- Même principe que les refs : **radiographie**, squelette visible sous une peau sombre translucide, néon rouge braise.
- **Tête (mise à jour du 21/12/2026)** : vraie tête humaine translucide (cheveux courts, oreilles, ligne du nez et des lèvres)
  avec un **crâne réaliste** dedans (orbites, pommettes, mâchoire qui s'ouvre quand il a mal) et des **yeux humains** dans les orbites.
  Expressions : calme, peur, douleur, défi, tristesse (sourcils + ouverture des yeux + mâchoire).
- **Pas de cœur visible** (retiré : aucun intérêt).
- Même perso dans toutes les vidéos ; seuls les vêtements d'époque et l'âge changent.
- Le portrait et les logos sont générés avec la même tête que les vidéos : `node studio/scripts/condamne_assets.mjs`.

## 4. Règles de montage

- **Hook lumineux** : la 1re image est la plus éclairée de l'histoire (feu, torches, coucher de soleil), jamais de noir au début.
- **Pas de cri d'ouverture (depuis le 21/12)** : la vidéo démarre directement sur la voix « Qu'est-ce que ça fait… ? », sans titre, avec un impact sonore à 0 s. Le hook se joue en zooms / dézooms automatiques (dézoom violent 1,6→1 sur 0,45 s, zoom « coup de poing » ×1,32 à 0,9 s, ×1,45 à 1,45 s, dézoom, puis lente avancée jusqu'à la coupe). Le cri des refs reste possible avec `"cri": 1…6` dans plan.json.
- **Dynamisme (toutes les vidéos, automatique)** : petit « punch » de zoom à chaque coupe (sans fondu), mouvements de caméra plus amples, légère caméra à l'épaule (aucune image figée), secousse quand un compteur tombe, sous-titres qui « pop ».
- **Durée minimum 61 s (automatique)** : si la voix est trop courte, le moteur recolle la question du hook (« Qu'est-ce que ça fait… ? ») à la fin, sur l'image du hook, avec ses sous-titres : la vidéo dépasse 61 s et boucle sur son début. `"minDur"` dans plan.json pour changer la durée, `"loop": false` pour désactiver.
- **Hook = le perso en action choc** (règle 24/12), pas seulement des zooms : il se débat, crie, encaisse un coup à chaque impact (bond retenu par les chaînes, recul, mains sur le visage, halo rouge de douleur qui pulse, tremblement). Les zooms viennent en plus. Le visage doit rester visible.
- **Effet photo ancienne (sépia)** : utiliser des calques en mode de fusion (saturation + multiply), jamais un filtre SVG feColorMatrix dans une scène (il casse au rendu complet, l'image devient des bandes grises).
- **Contour noir épais** sur les sous-titres et les compteurs (lisibles même sur un fond blanc).
- **Sous-titres karaoké** : le mot rouge avance mot par mot au rythme exact de la voix (le mot dit grossit un peu) ; sous-titres placés plus bas (haut du texte à 400 px), compteurs juste en dessous (530 px).
- Pas de flèche ni de rectangle rouge dans le hook : le hook se joue en zooms / dézooms (voir plus haut). Les flèches restent possibles plus loin dans la vidéo.
- **Pas de fondu** : coupes franches ; plans de **2,5–3 s minimum**, image qui bouge pendant le plan.
- **Ce que dit la voix est à l'écran à l'instant précis** (alignement au mot avec `words.json`).
- **De l'action dans chaque plan** (bourreau, foule, objets), pas seulement le perso.
- **Pas de carte d'abonnement plein écran** au milieu.
- **Fin coupée sur la chute**, dernière image qui fait écho au hook.

## 5. Script

- **950–1 100 caractères** → 60–70 s de voix (16 caractères/s mesurés).
- Ordre : hook « Qu'est-ce que ça fait de / d'avoir + supplice + cause absurde ? » → « Lieu, année. » → « Tu as X ans, tu es… » → accusation →
  étapes avec compteur → chute ironique coupée net.
- Phrases de 3 à 10 mots, au présent, en « tu ». Un chiffre concret toutes les ~10 s.
- Chaque fait est revérifié en ligne au moment d'écrire le script ; les légendes sont dites comme des légendes.

## 6. Les 20 idées

Hooks (mise à jour du 21/12/2026) : **« Qu'est-ce que ça fait de / d'avoir… » + le supplice + sa cause absurde**, en question.

| # | Lieu · année | Hook | Compteur | Chute |
|---|---|---|---|---|
| 3 | Paris · 1757 | « Qu'est-ce que ça fait d'être tiré par 4 chevaux pour un coup de canif ? » | 1 H → 2 H | Les chevaux n'y arrivent pas : il faut couper tes tendons (Damiens) |
| 4 | Loches · 1469 | « Qu'est-ce que ça fait de vivre 11 ans dans une cage où tu ne peux ni te lever ni t'allonger ? » | ANNÉE 1 → 11 | Tu en sors vivant et tu reviens en France… comme envoyé du pape (cardinal Balue) |
| 5 | Paris · 1676 | « Qu'est-ce que ça fait d'avoir un entonnoir dans la bouche, pendant qu'on verse ? » | PINTE 1 → 16 | La marquise de Brinvilliers avoue tous ses poisons |
| 6 | Rouen · 1431 | « Qu'est-ce que ça fait d'être brûlée à 19 ans pour avoir porté des habits d'homme ? » | 1 AN de procès | 25 ans plus tard, on annule ton procès : Jeanne d'Arc |
| 7 | Paris · 1756 | « Qu'est-ce que ça fait de passer 35 ans en prison pour une fausse bombe ? » | ÉVASION 1 → 3 | Tu t'évades avec une échelle faite de tes chemises : Latude |
| 8 | Loudun · 1634 | « Qu'est-ce que ça fait d'avoir les jambes broyées parce que des nonnes disent que tu es le diable ? » | COIN 1 → 8 | Les « possessions » continuent après ta mort : Urbain Grandier |
| 9 | Paris · 1314 | « Qu'est-ce que ça fait de maudire le roi et le pape depuis ton bûcher ? » | MOIS 1 → 8 | Le pape meurt dans le mois, le roi dans l'année : Jacques de Molay |
| 10 | Orléans · 1905 | « Qu'est-ce que ça fait d'entendre encore ton nom… après que ta tête est tombée ? » | SECONDE 1 → 30 | Un médecin t'appelle : tes yeux s'ouvrent (Henri Languille) |
| 11 | Perse · −401 | « Qu'est-ce que ça fait d'être enfermé entre deux barques pour t'être vanté d'un exploit ? » | JOUR 1 → 17 | Le pire supplice de l'Antiquité (scaphisme) |
| 12 | Angleterre · 1645 | « Qu'est-ce que ça fait d'être jetée dans un étang, où flotter veut dire sorcière ? » | SECONDE 1 → 60 | Si tu coules, tu es innocente… et noyée |
| 13 | Atlantique · 1816 | « Qu'est-ce que ça fait d'être 147 sur un radeau parce que les officiers ont gardé les canots ? » | JOUR 1 → 13 | 15 survivants : le radeau de la Méduse |
| 14 | Provence · 1721 | « Qu'est-ce que ça fait d'être abattu si tu franchis un mur de pierre sèche ? » | 27 KM | La peste passe quand même |
| 15 | Strasbourg · 1518 | « Qu'est-ce que ça fait de danser depuis 3 jours sans pouvoir t'arrêter ? » | JOUR 1 → 30… 400 DANSEURS | Les médecins ordonnent… de danser plus |
| 16 | Valachie · 1462 | « Qu'est-ce que ça fait d'entrer dans une forêt de 20 000 pieux ? » | 20 000 | Le sultan fait demi-tour : Vlad, le vrai Dracula |
| 17 | Carcassonne · 1300 | « Qu'est-ce que ça fait d'être muré à vie dans le noir pour avoir caché des hérétiques ? » | 1 M² | Le « Mur strict » de l'Inquisition |
| 18 | Bologne · 1500 | « Qu'est-ce que ça fait de recevoir une goutte d'eau sur le front… puis 10 000 ? » | GOUTTE 1 → 10 000 | Rien ne te touche, et tu deviens fou |
| 19 | Varennes · 1791 | « Qu'est-ce que ça fait de s'endormir blonde et de se réveiller avec des cheveux blancs ? » | 1 NUIT | Le « syndrome Marie-Antoinette » existe vraiment |
| 20 | Athènes · −399 | « Qu'est-ce que ça fait d'être condamné à boire du poison pour avoir posé des questions ? » | PIEDS → GENOUX → CŒUR | Tu bois toi-même : tu es Socrate |

### Déjà utilisées
*(déplacer ici chaque idée une fois le script écrit)*

| 1 | Florence · 1513 | « Suspendu par les bras pour un nom sur une liste. » | CHUTE 1 → 6 | Tu sors et tu écris *Le Prince* : tu es Machiavel | → script : `scripts/01-machiavel.txt` (2026-12-20)
| 2 | Toulouse · 1762 | « Qu'est-ce que ça fait d'avoir les os brisés sur une roue pour un fils que tu n'as pas tué ? » | COUP 1 → 11 | 3 ans après ta mort, on te déclare innocent : Jean Calas | → script : `scripts/02-calas.txt` (2026-12-21)
| 3 | Moscou · 1937 | « Qu'est-ce que ça fait d'être empêché de dormir jusqu'à ce que ton cerveau lâche ? » | HEURE 24 → JOUR 7 | Celui qui dirigeait ces nuits avoue à son tour : Iejov | → script : `scripts/03-konveyer.txt` (2026-12-21)
| 4 | Paris · 1721 | « Qu'est-ce que ça fait d'avoir les jambes écrasées entre des planches, coin après coin ? » | COIN 1 → 8 | Il ne dit rien sous la torture… puis donne des dizaines de noms quand personne ne vient le sauver : Cartouche | → script : `scripts/04-brodequins.txt` (2026-12-22)
| 5 | Édimbourg · 1684 | « Qu'est-ce que ça fait d'avoir les pouces écrasés dans un étau de fer, tour de vis après tour de vis ? » | TOUR 1 → 5 | Le roi essaie les poucettes et dit qu'il aurait tout avoué : William Carstares | → script : `scripts/05-poucettes.txt` (2026-12-22)
| 6 | Irlande du Nord · 1971 | « Qu'est-ce que ça fait d'être coupé du monde, sans voir, sans dormir, avec un bruit qui ne s'arrête jamais ? » | HEURE 6 → JOUR 7 | La Cour européenne : « inhumain et dégradant »… mais pas de la torture (les 14 « hommes cagoulés ») | → script : `scripts/06-hommes-cagoules.txt` (2026-12-22)
| 7 | Côn Sơn (Vietnam) · 1969 | « Qu'est-ce que ça fait d'être enchaîné au fond d'une cage jusqu'à ce que tes jambes ne te portent plus ? » | JOUR 1 → MOIS 6 | Après le scandale, l'armée américaine finance de nouvelles cellules… encore plus petites (cages à tigres) | → script : `scripts/07-cages-a-tigres.txt` (2026-12-24)
| 8 | Pékin · 1905 | « Qu'est-ce que ça fait d'être découpé morceau par morceau, devant une foule, pendant qu'on te garde en vie ? » | COUPURE 1 → 10 | Photos vendues en cartes postales ; le lingchi est aboli 2 semaines après : tu es l'un des derniers | → script : `scripts/08-mille-coupures.txt` (2026-12-24)
| 9 | Paris · 1757 | « Qu'est-ce que ça fait d'être tiré par quatre chevaux, un à chaque bras, un à chaque jambe ? » | ÉTAPE 1 → 4, puis 1 HEURE | Dernier écartelé de France ; le roi, lui, avait une égratignure d'1 cm | → script : `scripts/09-ecartele.txt` (2026-12-24)
| 10 | Paris · 1676 | « Qu'est-ce que ça fait d'avoir un entonnoir dans la bouche, pendant qu'on verse pichet après pichet ? » | PICHET 1 → 8 | Cendres au vent : « Nous la respirerons » (Sévigné) | → script : `scripts/10-question-eau.txt` (2026-12-28)
| 11 | Londres · 1605 | « Qu'est-ce que ça fait d'être pendu par les poignets jusqu'à ce que tu ne saches plus écrire ton nom ? » | HEURE 1 → JOUR 4 | Signature « Guido » qui tremble ; il saute de l'échafaud et leur échappe ; chaque 5 novembre on brûle sa poupée | → script : `scripts/11-guy-fawkes.txt` (2026-12-29)

## 7. Moteur de montage

Une seule commande fait toute la vidéo :
`node studio/scripts/condamne.mjs <nom>` → `studio/out/<nom>.mp4`

Le dossier `studio/jobs/<nom>/` contient `voix.mp3`, `script.txt` et `plan.json`.
- La transcription mot à mot (`words.json`) et les sous-titres (`caps.json`, texte du script calé sur la voix) se font tout seuls.
- Chaque plan, compteur et son est accroché à un mot de la voix (`"at": "florence"`), donc l'image change pile au bon mot.
- Les scènes (décors, perso, accessoires) sont dans `studio/src/condamne/`.
- Pas de cri d'ouverture par défaut : la vidéo démarre sur la voix avec un impact (`"cri": 1…6` pour remettre un des 6 cris des refs).
- `--until=6` ne rend que les 6 premières secondes (pour vérifier le hook vite).
