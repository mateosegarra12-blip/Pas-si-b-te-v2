# AKTE 3D

Version 3D de la série AKTE. Elle tourne sur le moteur rapide de « Ruse de guerre » (Blender, EEVEE sur la carte graphique du PC).

## Fichiers

- `akte_lieux.py` : les décors de la série, fabriqués une fois puis gardés en cache :
  - `a_rathaus` : mairie en brique la nuit ;
  - `a_wald` : clairière, tente, feu, tombe ;
  - `a_bureau` : commissariat, tableau en liège, carte d'Allemagne, ordinateur ;
  - `a_route` : route de campagne et panneau ;
  - `a_heim` : foyer pour jeunes.
- `civils.py` : les personnages `ray`, `vater` et `flic`, plus ceux de Ruse de guerre.
- `tex/` : images utilisées dans les décors (carte, photo, écrans). `tex/ecrans.py` refait les écrans.
- `videos/aNN_nom.py` et `.json` : une vidéo. Le plan 1 est le tirage au sort, au format `aNN_nom_intro.mp4`.
- `montage.py` : style AKTE quand le json contient `"style": "akte"` :
  - mots-clés et étiquettes en rouge ;
  - `tampons` : `[texte, début, fin, hauteur]` ;
  - `compteur` : une liste, avec `de` comme valeur de départ ;
  - `intro` : `{fichier, t1}`.

## Nouvelle vidéo

1. Intro sans sous-titres, faite avec le moteur 2D :
   ```
   node scripts/akte.mjs <nom> <voix.mp3> jobs/akte/<nom>/script.txt --intro3d=blender/akte/videos/aNN_<nom>_intro.mp4 --until=<fin du tirage en s>
   ```
2. Plans (`CUTS`) calés sur les mots de `jobs/akte/<nom>/words.json`, environ 2,5 à 3 s chacun.
3. Pour vérifier ici, deux images par plan :
   ```
   bv/bin/python videos/aNN.py <cache> <dossier> <plan> 288 512 8 .35,.85
   ```
4. Zip pour le PC : `NOM=Akte-3D bash pc/emballe.sh Akte3D-PC.zip <voix.mp3> aNN_<nom>`.
