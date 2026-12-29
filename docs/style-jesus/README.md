# Style « Jesus » (allemand) — fiche de référence

Relevé sur 7 vidéos (34 à 38 s) : piercing, vote, tatouage, athée, kebab, pire péché, maquillage.

## Structure exacte du script des références (9 répliques, 480 à 600 caractères)
| # | Qui | Rôle | Temps relevé |
|---|---|---|---|
| 1 | M | « Jesus, … ? » : la question directe | 0 – 2,8 s |
| 2 | J | contre-question : « Fragst du das, weil … ? » | – 4,8 s |
| 3 | M | « Ja… » + détail personnel + ce que les gens disent | – 9,4 s |
| 4 | J | « Die Antwort auf deine Frage steht in der Bibel. Kennst du sie? » | – 12,4 s |
| 5 | M | « Nein… Die Bibel, ich hab nie wirklich Zeit, sie zu lesen. » | – 15,5 s |
| 6 | J | « Dann zeige ich sie dir. Hier, lies. » | – 18 s |
| 7 | V | le verset, lu par M sur le téléphone | – 29 s |
| 8 | M | « Ah… also … ? » : il reformule | – 33 s |
| 9 | J | punchline courte, qui retourne la question | – 36 s |

Les répliques 4, 5 et 6 ne changent jamais : c'est la signature de la série.

## Jamais d'appli ni de marque
Les références citaient une appli (« Verso ») : c'était une pub déguisée. Ne jamais la reprendre, ni dans la voix ni à l'écran.
Le téléphone reste, avec seulement le verset (`stelle`, `wichtig` ; `trennung` pour couper un mot trop long). Les caractères libérés vont à l'histoire.

## Longueur : 1400 caractères au total (les deux voix réunies, ± 50), environ 1 min
Même trame que les références, allongée à deux endroits :
- avant « Die Antwort… » : une question de plus de Jésus et une confidence plus personnelle de Jonas ;
- après le verset : un vrai échange (objection, comparaison de la vie courante, conseil concret), puis la punchline.
Modèle : `studio/jobs/jesus/weihnachten/script.txt` (17 répliques). `node scripts/jesus_texte.mjs <nom>` affiche le total.
Champs de `story.json` pour ce format : `wechsel` (répliques où le décor change, une de moins que `sets`), `schnee` (décors où il neige),
`muetze` (bonnet), `tempo` (`{"m":1,"j":1.05}` ; mettre 1 si l'utilisateur a déjà accéléré son MP3), `extras` avec `x`, `y`, `s`,
et `bleibt: true` pour qu'un objet reste pendant la réplique suivante. Objets prêts : tchat, daumen, profil, paar, stories, cles, porte, bloquer, hamac, mamie, crepes, assiette, appel, vocal, stuhl, grab, traene, bruch, himmel, frau, puls, flucht, koffer, haus, schild, tuer, suche, maske, akku, gebet, freunde, last, arzt, bubble, geld, luege, essen, zimmer, stille, wach, schlaeft, zaehler, striche, beutel, stein, sorry, leer, kalender, kollege, baum, geschenk, gans, torte, anruf, herz (`src/jesus/Items.tsx`).
Décors prêts : terrasse (Paris, Nouvel An), petanque (place de village), kueche (cuisine de mamie), supermarkt, cafe, oelgarten, leuchtturm, bruecke, schlafzimmer, bergsee, huegel, park, altstadt, altstadt_winter, kirche, weihnachtsmarkt, wohnzimmer, stall. Musique : `sfx/musik_lang.mp3`, la même, bouclée sur 2 min.

## Image
- Personnages papier découpé (bord crème, trait brun, bras détachés, gros yeux ronds) dans un décor 3D doré.
- 3 décors par vidéo : le 1er illustre le sujet, le décor s'effondre et se reconstruit aux répliques 4 et 6.
- Titre 3D en deux lignes (0,75 s puis 1,35 s), sous-titres de 2-3 mots, mot en cours coloré.
- Bible qui flotte + réveil (réplique 5), téléphone tenu à deux mains, verset surligné mot à mot.
- Musique : la même nappe dans 5 vidéos sur 7 (les vidéos piercing et athée n'en ont pas).

## Notre patte
Jonas (houppette cuivrée, taches de rousseur, sweat à capuche, petit poisson brodé), Jésus avec écharpe turquoise et
grande auréole pleine qui tourne, duo turquoise + corail au lieu du jaune + rouge, ciel turquoise, lieux allemands,
et un élément qui illustre le sujet (ici le chien Bello).

## Produire un épisode
1. `jobs/jesus/<nom>/script.txt` (lignes `M:`, `J:`, `V:`) et `story.json` (titre, décors, verset, mots rouges, objets).
2. **Toujours deux voix séparées** : `node scripts/jesus_texte.mjs <nom>` donne le texte de Jonas (questions + verset) et celui de Jésus ;
   l'utilisateur envoie les 2 MP3, rangés en `voix_m.mp3` (Jonas) et `voix_j.mp3` (Jésus), identifiés en les écoutant.
3. `node scripts/jesus.mjs <nom>` → `out/jesus_<nom>.mp4`. Silences, minutage, plans, gestes et bouches sont automatiques.

Décors : `tools/jesus_sets.py` (`park`, `altstadt`, `kirche`) ; un nouveau décor n'est calculé qu'une fois.
Versets : Schlachter 1951, à vérifier mot à mot avant chaque script (« daß » → « dass »).

## Logo
`node scripts/jesus_logo.mjs` (3 versions dans `logo/`, dessin : `studio/src/jesus/Logo.tsx`).

## Version française
`"sprache": "fr"` dans `story.json` (voix, guillemets et téléphone en français). Répliques fixes : « La réponse à ta question est écrite dans la Bible. Tu la connais ? » / « Non... La Bible, j'ai jamais vraiment le temps de la lire. » / « Alors je te la montre. Tiens, lis. » Français parlé, sans « ne ». Premier épisode : `pardon`, adapté de `vergeben`.

`story.json` accepte aussi `"pause": {"15": 0.7}` (silence en plus avant la réplique n) et `"bip": 15` (bip de messagerie juste avant).
