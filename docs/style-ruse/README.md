# Style « Ruse de guerre » (3D réaliste, vidéos militaires)

6 vidéos de référence analysées : fausses empreintes, dentier de Tojo, balle-piège au Vietnam, tunnel des commandos portugais, assiettes de Budapest, cartouches bouillies. Transcriptions automatiques dans `transcriptions/` (quelques mots mal entendus).

## Mesures
| Élément | Références |
|---|---|
| Durée | 61 à 69 s |
| Script | 1 250 à 1 580 caractères, 223 à 296 mots, environ 21 caractères/s |
| Phrases | 8 à 12 mots en moyenne |
| Plans | 20 à 46 par vidéo (détection automatique), soit 1,4 à 3,1 s |
| Image | 3D réaliste façon jeu vidéo, lumière du jour, très gros plans d'objets, vues en coupe |
| Sous-titres | un mot à la fois, police carrée grasse (proche de Russo One), blanc à contour noir, mot-clé jaune, vers 70 % de la hauteur |
| Repères | flèches fines et étiquettes (GAUCHE / DROITE, BALLE, ARBRE) |
| Compte | écrit dans le décor (caisse, marmite, mur), jamais collé par-dessus |

## La recette du script
1. **Accroche paradoxale (0-5 s)** : un objet banal fait une chose impossible. Présent, « ce / cette / il / elle ». Pas de bonjour, pas de date.
2. **« Regarde »** : on montre l'objet de près. Souvent une devinette (« à ton avis, laquelle ? »).
3. **Le contexte arrive après**, en une ou deux phrases : guerre, lieu, enjeu.
4. **Chaîne de problèmes** : « Sauf que », « Le problème, c'est que », « Alors », « Mais ». Chaque solution crée le problème suivant.
5. **On met le spectateur dedans** : « tu », « ton pote », « le gars en face ».
6. **Un détail planté** au début, oublié, qui revient à la fin.
7. **Chute sèche** en une phrase courte qui retourne l'histoire ou répond à la devinette. Jamais d'appel à s'abonner.

Langue parlée : « y'a », « il en sait rien », « t'es », mots simples, chiffres concrets. Pas de morale, pas de gore.
Chaque fait est vérifié avant d'écrire. Une légende ou une version contestée n'est jamais présentée comme sûre.

## Notre patte
| Références | Nous |
|---|---|
| Mot-clé et flèches jaunes `#FFC93C` | **vert vision nocturne `#B9F53A`** |
| Kakis et verts | terres chaudes, ciel bleu acier, rouille et laiton |
| Décor plein cadre | l'objet de la ruse toujours éclairé comme une pièce de musée |

Test : `test-style.jpg`, fait avec Blender (Cycles) par `studio/blender/ruse/test_fusil.py`.

## Production
Idée choisie, puis script, puis voix ElevenLabs (MP3), puis montage. L'idée utilisée passe dans « Déjà utilisées » (`idees.md`).

Une seule commande fait tout (installation, mots minutés, décors, images, sous-titres, son) :

    studio/blender/ruse/faire.sh v01_fusil <voix.mp3> de

Pour une nouvelle vidéo, Claude écrit deux fichiers dans `studio/blender/ruse/videos/` :
- `vNN_nom.py` : `CUTS` (début de chaque plan, calé sur les mots de la voix) et la mise en scène de chaque plan ;
- `vNN_nom.json` : mots mal transcrits à corriger, mots en vert, bruitages, compteur, retour rapide.

| Fichier | Rôle |
|---|---|
| `base.py` | matières, objets, ciels, caméra |
| `decors.py` | tranchée, front, plage, côte (réutilisables) |
| `persos.py`, `acteur.py` | soldats animables : marche, visage, mains, foules |
| `scene.py` | coup de feu, fumée, foule, étiquettes, rendu qui reprend où il s'est arrêté |
| `montage.py` | sous-titres, flèches, compteur, son, vidéo finale |

Vitesse mesurée sur 4 coeurs sans carte graphique : environ 4 s par image en 576x1024 (agrandie en 1080x1920), 24 images par seconde.
Avant le rendu complet, toujours regarder deux images de chaque plan (7e argument de `vNN_nom.py`, par exemple `.3,.8`), sous-titres compris : l'objet dont on parle ne doit pas être caché par le mot.

## Personnages
Test : `test-soldat.jpg` (`studio/blender/ruse/test_soldat.py`, à lancer dans l'environnement `bpy`).
- Corps et squelette : extension MPFB (dépôt `makehumancommunity/mpfb2`), installée dans Blender.
- Peaux, yeux, cheveux, vêtements : paquet Ubuntu `makehuman-data` 1.1.1, copié dans les données utilisateur de MPFB. Les maillages sont en `.npz` : les convertir en `.obj`. Fichiers sous licence AGPL : ne pas les mettre dans ce dépôt.
- Uniforme : chemise teintée en kaki, chapeau de brousse construit en 3D, mains placées par IK.

## Langues
Scripts en français et en allemand (`-de`). En allemand, écrire les nombres en toutes lettres pour la voix.

## Mouvements des personnages

- Rendu : sur carte graphique le programme PC essaie EEVEE (`RUSE_GPU=EEVEE`, `eevee()` dans `scene.py`) puis garde Cycles en secours.
- La marche vient de vraies captures de mouvement (`marches.json`, extrait par `marches.py`), jamais d'une formule. Démarches : normale, souple, posee, lente, vive, ferme, simple, lourde, voutee, furtive, prudente.
- `d = acteur.va(t, 'lente')` place la pose et renvoie la distance parcourue : avancer le personnage de `d`, rien d'autre, sinon les pieds glissent.
- `Foule(..., genres=(...))` mélange plusieurs démarches ; `arme=1` met le fusil à la bretelle.
- Un personnage immobile respire : appeler `acteur.vit(t)`.
- Données de mouvement : CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu (créée avec le financement NSF EIA-0196217), libre d'usage.

- Nuit : toujours ajouter une lumière douce bleutée côté caméra sur les visages (vidéo 01, plans 14 et 20 : trop sombres ; modèle à suivre : vidéo 02, plans 22 et 23).
- Fumée, verre, eau claire : matière en mode BLENDED, sinon grain sur le moteur rapide.
- Étiquettes : la cible doit être à l'écran quand on la nomme, et l'étiquette au-dessus de 60 % de la hauteur pour ne pas toucher le sous-titre.
- Intérieur fermé (tube, caisse) : matière noire mate, sinon le moteur rapide y reflète le ciel.

## Ajouts de la vidéo 03 (réutilisables)
- `arbres.py` : arbre mort vrai ou blindé qui s'ouvre, canon de 75, carnet qui se dessine, scie. `terrains.py` : champ de bataille 1914-1918, atelier. `soldats.py` : soldats français et allemand de 1915, peintre (faits à partir de personnages existants, table `DERIVE`).
- `iles.py` : végétation, îles, dragueur de mines et son camouflage qui pousse, chasseur, péniche, ancre, sillage, ciel et soleil qui tourne. `tropiques.py` : lagon, Java, musée, navire. `marins.py` : équipage hollandais, pilote. Nouveaux fichiers de ce genre : les ajouter à `LIEUX` ou `TENUES` dans `pc/ruse.py`, à `pc/emballe.sh` et à `faire.sh`.
- `camp.py` : camp de prisonniers (baraques, miradors, barbelés, pins, portail), cheval de saut creux, coupe du sol avec puits et tunnel qui s'allonge, locomotive et wagons. `evasion.py` : camp, chambrée, compartiment, port suédois. `prisonniers.py` : prisonniers, gardes, contrôleur, voyageur. `sauts.py` : sauter, creuser à plat ventre, ramper, s'accroupir, courir. Dans un grand décor, chaque `bpy.ops` coûte 0,1 s : copier les objets au lieu de les recréer.
- `fantome.py` : char, canon et avion gonflables (`Gonfle` : f(k) de 0 à plat à 1 plein, creux sous la main), quatre porteurs (`Equipe`), half-track à haut-parleurs, ondes de bruit, vélo et cycliste, pompe, filet de camouflage, avion d'observation, canot, jumelles, geste « chut », foule allégée (`rang`). `leurres.py` : pré normand, grange-atelier, Rhin, archives, salon des années 50. `famille.py` : visages de base (soldat vedette à trois âges, épouse, enfants). `gis.py` : soldats américains de 1944, officier, cyclistes français.
- Vitesse (moteur EEVEE) : `formes.py` crée les formes simples dans une scène vide (préparation d'un plan : 13 s -> 0,3 s, scène identique) ; `niveaux.py` simplifie ce qui reste petit à l'écran pendant tout le plan (feuilles à une facette, foules, habits de loin) ; 4 passes dehors, 6 dans une pièce ; `montage.py` monte chaque plan dès qu'il est calculé (`RUSE_MORCEAU`, `RUSE_COLLE`). Le lanceur écrit `vitesse.txt` : le regarder avant toute nouvelle accélération. Un objet répété au moins quelques dizaines de fois est simplifié tout seul : partager son maillage entre les copies. Ne pas toucher `base.py` pour la vitesse, tous les décors seraient refaits chez l'utilisateur.
- Langue de la vidéo : clé `langue` du fichier `.json`. En français, les apostrophes sont recollées automatiquement dans les sous-titres.
- Sous-titres : le script écrit est copié dans `videos/<nom>.txt` ; le montage en reprend le texte exact, la voix ne donne que les temps (la transcription change d'un PC à l'autre).
