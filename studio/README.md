# Studio PAS SI BÊTE (moteur Remotion)

1. Transcription mot à mot : `python3 -I tools/transcribe.py voix.mp3 words.json fr "<sujet>"`
2. Storyboard JSON (format : `src/engine/types.ts`, exemple : `jobs/pieuvre/demo.storyboard.json`)
3. Rendu : `node scripts/render.mjs <storyboard.json> <words.json> out/video.mp4`
   (images de contrôle : ajouter `--still=0,2.5,7.9`)

Champs V2.1 du storyboard : `keys`, `moves`, `orbit`, `attach`, `fx`, `layer`, `camera.keys/punches`, `transition` (voir docs/02).

Arborescence : `src/brand.ts` (charte), `src/actors` (personnages articulés),
`src/kit` (icônes, visages), `src/scenes` (décors), `src/engine` (montage, caméra,
transitions, titres, sous-titres, registre des éléments).

# Style « DANS QUELLE CLASSE SOCIALE ES-TU ? » (moteur séparé : src/classe)
1. Mettre la voix dans `public/classe/<nom>_voice.mp3` et le texte dans `jobs/<job>/texte.txt` (une phrase par ligne)
2. Calage EXACT des mots (reconnaissance vocale + texte exact) :
   `python3 -I tools/transcribe.py public/classe/<nom>_voice.mp3 /tmp/w.json fr "<sujet>"`
   puis `python3 -I tools/classe_words.py /tmp/w.json jobs/<job>/texte.txt jobs/<job>/words.json`
   (secours sans reconnaissance vocale, approximatif : tools/classe_align.py)
3. Fiche de montage : `python3 -I jobs/<job>/make_spec.py` (modèle : jobs/classe_n1/make_spec.py — tous les temps sont pris sur les mots, jamais en secondes fixes)
   Règles : 1er plan = pyramide (zoom, titre jaune) ; aucune période > 1,2 s sans nouveauté (contrôlé au rendu) ; pas d'image sombre au début
4. Rendu : `node scripts/render-classe.mjs jobs/<job>/spec.json out/<job>.mp4` (images de contrôle : `--still=0.5,10 --scale=0.25`)

- Sous-titres visibles dès le premier mot, y compris pendant le hook (le lint refuse les mots masqués).
- Le personnage principal de l'épisode apparaît dans le hook, devant la pyramide (acteur `screen: true`).
- Texture crayon calée sur les vidéos source : hachures obliques courtes, claires et foncées (tools/classe_texture.py).
- Sous-titres dans la zone sûre TikTok (y = 1360, jamais plus bas que 1380) : fixé dans theme.ts pour toutes les vidéos ; le lint refuse un texte, bandeau, flèche ou cadre posé sur cette ligne.

### Plusieurs langues / plusieurs vidéos en même temps
1. `node scripts/classe-prep.mjs <job> <voix.mp3> <texte> <fr|de>` pour chaque voix (crée le dossier, cale chaque mot sur la voix, couleurs jaune/blanc selon la langue).
2. Écrire `jobs/<job>/make_spec.py` (titres dans la langue de la voix, mise en scène différente pour chaque version).
3. `node scripts/render-many.mjs jobs/a/spec.json out/a.mp4 jobs/b/spec.json out/b.mp4` : rendu simultané + version TikTok compressée `_tiktok.mp4`.
- Sous-titres : un mot long (allemand…) rétrécit tout seul pour tenir dans l'écran.
- Décor supermarché : `setProps=dict(label='SUPERMARKT')` pour changer l'enseigne selon la langue.
- Fiches : `tools/classe_spec.py` (classe Job) lit words.json + job.json créés par classe-prep, plus besoin de recopier la durée ni le nom de la voix.
- Fluidité (automatique, toutes les vidéos) : poussée lente continue sur chaque plan, la caméra glisse vers le dernier objet apparu, petit coup de zoom à chaque nouvel élément, objets qui « respirent » légèrement, la caméra continue de pousser après un mouvement prévu.
- Sous-titres à y = 1540 : sous le visage des personnages, au-dessus de la description TikTok. Le lint signale un visage sur la ligne des sous-titres.
