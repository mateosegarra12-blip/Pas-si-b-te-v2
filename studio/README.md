# Studio PAS SI BÊTE (moteur Remotion)

1. Transcription mot à mot : `python3 -I tools/transcribe.py voix.mp3 words.json fr "<sujet>"`
2. Storyboard JSON (format : `src/engine/types.ts`, exemple : `jobs/pieuvre/demo.storyboard.json`)
3. Rendu : `node scripts/render.mjs <storyboard.json> <words.json> out/video.mp4`
   (images de contrôle : ajouter `--still=0,2.5,7.9`)

Champs V2.1 du storyboard : `keys`, `moves`, `orbit`, `attach`, `fx`, `layer`, `camera.keys/punches`, `transition` (voir docs/02).

Arborescence : `src/brand.ts` (charte), `src/actors` (personnages articulés),
`src/kit` (icônes, visages), `src/scenes` (décors), `src/engine` (montage, caméra,
transitions, titres, sous-titres, registre des éléments).

## Style « Dossier rouge » (16:9, bichromie rouge/noir, vraies photos)

Une seule commande : `node scripts/dossier.mjs <nom>` → `out/<nom>.mp4`
Dans `jobs/<nom>/` : `voix.mp3`, `plan.json`, `images/` (photos), et en option `musique.mp3`.
- La voix est transcrite toute seule (`words.json`).
- Chaque plan et chaque mot de `plan.json` sont ancrés sur un mot de la voix (`"at": "sur la route"`).
- Si `musique.mp3` est là : coupes calées sur les temps forts (jamais après la voix), impulsion de caméra
  sur chaque temps, musique sous la voix (`musicVolume`, `musicStart` pour commencer plus loin dans le morceau).
- Photos libres : Wikimedia Commons, téléchargées par nom de fichier (l'API de recherche limite le débit).
Mises en page : `left`, `right`, `full`, `split`, `none`, `grid` ; effets : `glitch`, `count`, `strikeAt`,
`boxAt`, `revealAt` (silhouette → visage), `clip` (coupure de presse).
