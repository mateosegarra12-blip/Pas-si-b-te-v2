# PAS SI BÊTE — Studio d'animation 2D automatisé

## Phase 1 — Analyse des 6 vidéos de référence

Corpus : 6 vidéos de ~66 s, 576×1024, 30 i/s (moustiques/sang sucré, ours/miel,
zèbre/rayures, méduse/pipi, lumière/moustiques, chat/7 ans).
Méthode : planches 1 image/s des 6 vidéos, séquences à 10 et 30 i/s autour des
transitions et du hook, détection automatique des changements de plan.

### 1. Structure narrative (identique dans les 6 vidéos)

| Temps | Bloc | Exemple |
|---|---|---|
| 0–2 s | **Question-mythe** en titre + scène lumineuse déjà en mouvement | « L'ours adore le miel ? » |
| 2–4 s | **« FAUX ! »** : fond rouge, sujet seul en gros plan, choqué, étoiles / « ?! » / « ! » | même plan dans les 6 vidéos |
| 4–50 s | **Explication** en 10–18 plans, 1 idée = 1 plan, chaque plan a son titre | « Seule la femelle pique » |
| ~45 s | **Rebondissement** (« Et le pire ? », « D'où vient ce mythe ? ») | |
| 55–62 s | **Résumé-verdict** : le mythe barré d'une croix | « Pas le sang sucré » |
| 62–66 s | **Chute humoristique** qui interpelle le spectateur (« Et toi, en pyjama… ») | |

### 2. Rythme
- Un « titre » (= une idée) reste 3 à 6 s à l'écran ; 12 à 21 idées par vidéo.
- **Mais il se passe quelque chose ~toutes les secondes à l'intérieur du plan** :
  une étiquette apparaît, une croix tombe, des insectes arrivent, un chiffre grossit.
  C'est LE secret de la rétention : plans longs et lisibles, jamais statiques.
- Chaque apparition est calée sur le mot prononcé (« acides gras » → l'étiquette
  ACIDES GRAS pop à cet instant précis).

### 3. Direction artistique
- **Dessin** : vectoriel plat « cartoon mignon », contour sombre épais et régulier
  (marron/noir), aplats + une seule ombre douce, petits reflets blancs.
- **Personnages** : grosse tête (≈ 40 % du corps), yeux ronds noirs avec reflet blanc,
  joues roses, petits membres. Humains « chibi » simples. Animaux arrondis et
  anthropomorphisés juste ce qu'il faut (sourcils, bouche, accessoires : lunettes,
  nœud, casquette, couronne).
- **Expressions** très lisibles : peur (yeux exorbités + dents serrées), rire
  (yeux plissés + larme), colère (sourcils), étonnement (bouche ronde).
- **Décors** : 2 familles.
  1. *Décors situés* : prairie avec clôture, savane, plage, salon (fenêtre + cadre + canapé + tapis),
     cuisine, rue avec passage piéton. Toujours sur 3 couches (fond / sol / premier plan flou).
  2. *Fonds « concept »* : dégradé coloré + rayons de soleil + horizon doux. Sert aux
     idées abstraites. La couleur change à chaque idée → le spectateur « sent » le
     changement de sujet.
- **Palette** : saturée et chaude ; rouge = faux/danger, violet foncé = révélation/nuit,
  turquoise = science, orange = énergie, bleu = calme. Pas de noir pur.
- **Profondeur** : bokeh (ronds flous) et herbes floues au premier plan, vignettage léger.

### 4. Typographie
- Titre en haut (~25 % de la hauteur), 2 lignes max, police très grasse arrondie,
  blanc + contour sombre + ombre portée, **1 à 2 mots-clés colorés** (jaune ou rouge).
- Étiquettes « pilule » (fond couleur, texte blanc, contour) collées aux objets :
  « TON GAZ », « ANTI-MOUCHES », « CHAUD ».
- Sous-titre : un seul mot à la fois, centré à ~70 % de la hauteur, blanc contour noir.

### 5. Langage visuel (le « vocabulaire » réutilisé partout)
- Croix rouge (faux) / coche verte (vrai) qui tombent avec rebond.
- « ? », « ! », « ?! », étoiles, éclairs, gouttes de sueur, « Zzz ».
- Comparaison A/B côte à côte (bras A vs bras B, chaussettes, couleurs de t-shirt).
- Icônes dans des cercles blancs, alignées puis barrées une à une (« aucune preuve »).
- Gros chiffres qui grossissent (« 100× », « 24 + 4 + 4 », « 168 ANS »), calendrier, compteur.
- Loupe / zoom en médaillon, flèche de transformation (bébé → ado).
- Métaphores drôles et concrètes : « comme des chips », « buffet à volonté »,
  « un kebab au bout de la rue », « un ado qui claque les portes ».
- Le sujet revient dans la scène finale avec le spectateur (« toi ») : boucle narrative.

### 6. Animation et caméra
- **Personnages** : respiration/rebond doux en continu, clignements, bouche qui
  bouge, sursaut avec « squash & stretch » sur les moments forts, petits sauts.
- **Entrées d'objets** : « pop » élastique (de 0 à 110 % puis 100 %) en ~0,25 s.
- **Caméra** : chaque plan démarre légèrement serré puis recule lentement (ou l'inverse),
  léger pano latéral ; jamais d'image figée.
- **Transitions** : JAMAIS de fondu. Coupe « fouettée » de 2–4 images : l'ancien
  plan glisse/zoome avec flou de mouvement, le nouveau arrive déjà en place.
- Les 2 premières secondes : scène lumineuse, sujet en action (abeilles qui sortent,
  pipi qui coule) — jamais d'image sombre ni statique au début.

### 7. Synchronisation voix / image
- Le titre résume la phrase en cours (pas le texte lu mot à mot).
- Chaque nom concret prononcé est montré au moment où il est dit.
- Les blagues ont leur image dédiée (exagération visuelle + réaction du personnage).

---

## Phase 2 — Notre direction artistique : PAS SI BÊTE

On garde les **principes** (lisibilité, rythme, vocabulaire visuel), on crée **notre**
univers. Propositions (à valider sur une planche de style avant tout développement lourd) :

- **Couleur signature** : le rose #FF4FA3 (déjà celui des sous-titres) devient la
  couleur de marque : mots-clés des titres en rose + jaune (les références : jaune + rouge).
- **Contour** : bleu nuit (#1E1B3A) au lieu de marron → rendu plus « frais ».
- **Personnages** : corps en forme de haricot, yeux ovales avec double reflet,
  nez discret ; famille d'humains à variantes (peau, coiffure, vêtements) ;
  animaux construits avec le même « kit anatomique » → tout le monde appartient au même monde.
- **Typo** : police ronde ultra-grasse libre de droits (ex. « Baloo 2 ExtraBold »
  ou « Fredoka Bold ») + contour + ombre.
- **Fonds concept** : dégradé + motif signature discret (petits points/« confettis »
  roses) au lieu des rayons de soleil.
- **Pas de mascotte imposée** ; le sujet reste la star.
- Notre propre bloc d'ouverture équivalent au « FAUX ! » (ex. tampon « PAS SI SIMPLE ! »
  ou « RATÉ ! ») et notre propre type de chute — à choisir ensemble.

## Phase 3 — Technologies et architecture

### Moteur de rendu : Remotion (React + vectoriel)
- Rendu vectoriel net en 1080×1920, 30 i/s, export MP4 H.264/AAC.
- Animations à ressort (squash, pop élastique) natives, image par image, 100 % reproductible.
- Tourne sans écran (Chromium déjà installé ici) → automatisable.
- Écarté : After Effects (pas automatisable), Blender (trop lourd pour du 2D plat),
  Python/Cairo (trop bas niveau), Lottie/Rive (demande des animations faites à la main).

### Pipeline (modules indépendants)
```
sujet + script + MP3
  1. Alignement   : horodatage de chaque mot (FR / DE)
  2. Réalisateur  : IA → découpe en idées, storyboard JSON (quoi montrer, quand, comment)
  3. Directeur artistique : choix décor / palette / gabarit de plan
  4. Accessoiriste: cherche les éléments dans la bibliothèque ; sinon les dessine (SVG au style imposé)
  5. Animateur    : apparitions calées sur les mots, réactions, caméra
  6. Monteur      : transitions fouettées, titres, sous-titres (couche fixe)
  7. Contrôle qualité : vérifs automatiques + relecture visuelle par IA
  8. Export MP4
```
- **Storyboard = fichier JSON** : tout le visuel est décrit par des données, donc
  améliorer un gabarit améliore toutes les futures vidéos d'un coup.
- **Bibliothèque qui grandit** : chaque nouvel objet/animal dessiné et validé est
  rangé et réutilisé ensuite (de plus en plus rapide, de plus en plus cohérent).
- **Personnages « articulés »** : yeux, bouche, sourcils, bras séparés → ils peuvent
  vraiment s'animer (contrairement à une image générée).
- **Contrôle qualité** : éléments coupés/chevauchements (boîtes englobantes), titres
  trop longs, plans sans mouvement, décalage voix/image > 0,2 s, puis images-clés
  envoyées à l'IA qui juge la cohérence avec la phrase dite.

### Dépendances à décider
- Clé API Claude (cerveau réalisateur + dessin des nouveaux éléments + contrôle visuel).
- Alignement mot à mot : ElevenLabs Scribe (API) ou Whisper local (nécessite d'autoriser
  le téléchargement du modèle depuis huggingface.co dans l'environnement).
