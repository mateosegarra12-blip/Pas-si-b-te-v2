# Studio PAS SI BÊTE (moteur Remotion)

1. Transcription mot à mot : `python3 -I tools/transcribe.py voix.mp3 words.json fr "<sujet>"`
2. Storyboard JSON (format : `src/engine/types.ts`, exemple : `jobs/pieuvre/demo.storyboard.json`)
3. Rendu : `node scripts/render.mjs <storyboard.json> <words.json> out/video.mp4`
   (images de contrôle : ajouter `--still=0,2.5,7.9`)

Arborescence : `src/brand.ts` (charte), `src/actors` (personnages articulés),
`src/kit` (icônes, visages), `src/scenes` (décors), `src/engine` (montage, caméra,
transitions, titres, sous-titres, registre des éléments).
