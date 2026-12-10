# Studio PAS SI BÊTE (moteur Remotion)

1. Transcription mot à mot : `python3 -I tools/transcribe.py voix.mp3 words.json fr "<sujet>"`
2. Storyboard JSON (format : `src/engine/types.ts`, exemple : `jobs/pieuvre/demo.storyboard.json`)
3. Rendu : `node scripts/render.mjs <storyboard.json> <words.json> out/video.mp4`
   (images de contrôle : ajouter `--still=0,2.5,7.9`)

Champs V2.1 du storyboard : `keys`, `moves`, `orbit`, `attach`, `fx`, `layer`, `camera.keys/punches`, `transition` (voir docs/02).

Arborescence : `src/brand.ts` (charte), `src/actors` (personnages articulés),
`src/kit` (icônes, visages), `src/scenes` (décors), `src/engine` (montage, caméra,
transitions, titres, sous-titres, registre des éléments).

## Style jaune (argent & démarches, perso Max)

Une seule commande, de la voix à la vidéo :

```
node scripts/jaune.mjs <nom> <voix.mp3> <script.txt> "mots,en,rouge" [--lang=fr] [--still=1,5,9]
```

- transcription mot à mot (modèle « medium », il faut l'environnement cloud « Pas-si-b-te-v2 » pour le télécharger), puis calage du **texte exact** du script sur la voix ;
- le montage de chaque vidéo est écrit dans `src/jaune/videos/<nom>.tsx` (décors, objets, apparitions au mot près) et déclaré dans `src/jaune/videos/index.ts` ;
- le moteur `src/jaune/Jaune.tsx` gère les transitions en défilement latéral (Max marche), les sous-titres, la voix et les bruitages ; `Kit.tsx` = décors et objets ; `Max.tsx` = le personnage (poses : point, loupe, shock, idle, think, shrug, phone, cheer).
- sortie : `out/<nom>.mp4`.

Dynamisme (demande du 10/12 : jamais plus de 0,3 s d'image figée) : caméra automatique dans `Jaune.tsx` (nouveau cadrage à chaque sous-titre, glissement permanent, coup de zoom sur les mots en rouge), Max qui avance par pas et se balance, étiquettes qui flottent. `jaune.mjs` mesure la vidéo à la fin et affiche « ATTENTION » si un passage reste figé plus de 0,3 s.
