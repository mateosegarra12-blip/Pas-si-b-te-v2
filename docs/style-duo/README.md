# Style « Pépin & Plouf » — comédie muette 3D

Inspiré du **genre** des 7 vidéos envoyées (petits sketchs 3D sans voix off). Personnages, décors, histoires, sons et musique sont **originaux**.
Ne jamais reprendre : le personnage jaune de Roblox, le capybara de « capybluh », des personnages de jeux connus, des marques, ou les sons des vidéos de référence.

## Nos personnages
- **Pépin** : avatar en blocs original. Tête cube jaune nue, deux gros yeux ronds de tailles différentes, t-shirt blanc à col noir, pantalon noir, baskets blanches. Bête et sûr de lui, en fait toujours trop.
- **Plouf** : axolotl gris-vert au regard blasé, ne force jamais, gagne toujours à la fin.
- Décor réaliste façon jeu vidéo : murs bruts, bois, gris, vraies textures. Clair, jamais sombre.
- **Ton : adulte et ironique.** Refusé le 28/12/2026 : version ronde pastel, puis version trop enfantine (couleurs vives, joues roses, cœurs, musique au marimba).

## Ce qui fait marcher le genre (mesuré sur les 7 vidéos)
| Élément | Mesure |
|---|---|
| Durée | 16 à 44 s |
| Plans | environ 2 à 3 s, coupes nettes, sans fondu |
| Texte | une seule ligne en haut : A vs B, ou des étapes dont l'active est en couleur |
| Voix off | aucune ; petites voix sans mots (« mmh ? », « ooh ! », rire, déception) |
| Bruitages | environ 2 attaques sonores par seconde, chacune collée à un geste |
| Caméra | avance lente permanente, gros plan pour la réaction |

## Structure d'un script (le « script » est une suite de gestes)
1. **Accroche** : l'action est déjà en cours à la première image.
2. **Réaction** en gros plan : une expression = un son.
3. **On recommence en plus gros** : chaque étape monte d'un cran.
4. **Pépin en fait trop** : regard coquin, puis catastrophe.
5. **Chute** : Plouf en profite, Pépin boude.
6. **Boucle** : le dernier geste rappelle la première image.

## Faire une vidéo
Une histoire = `studio/jobs/duo/<nom>/histoire.js` (plans, gestes, expressions, sons, titres par langue).
```
cd studio && npm install
node scripts/duo.mjs <nom>                  # vidéos finales fr + en + de
node scripts/duo.mjs <nom> --apercu         # aperçu rapide
node scripts/duo.mjs <nom> --image 0.5,3    # images de contrôle
node scripts/duo.mjs <nom> --son            # refait son et titres sans recalculer les images
```
Expressions Pépin : neutre, joie, rire, fixe, surpris, blase, etoiles, coquin, effort, panique, triste.
Expressions Plouf : zen, yeux, cote, content, coeurs.
Bruitages (`studio/public/duo/sfx`) : hum, ooh, oh, rire, panique, effort (Pépin) ; chirp (Plouf) ; goutte, verser, seau, vague, bulles, grandir, boing, tic, pop, couic, ding, glisse, grince ; musique.
