# Moteur de montage AKTE

Une vidéo = 3 fichiers dans `studio/jobs/akte/<nom>/` : `voix.mp3`, `script.txt`, `story.json`.
Commande unique (depuis `studio/`) :

    node scripts/akte.mjs <nom> <voix.mp3> <script.txt>           # vidéo complète → out/akte_<nom>.mp4
    node scripts/akte.mjs <nom> ... --still=0.8,3,10                # images de contrôle

Ce que fait la commande : copie la voix, transcription mot à mot (une seule fois ; nécessite
l'environnement cloud « Pas-si-b-te-v2 » pour télécharger le modèle), calage des mots du script exact
sur la voix, vérification des ancrages du storyboard, rendu, mesure du rythme.

## Structure automatique
- 0–3,4 s : **tirage au sort** des Landkreise (flash rouges qui ralentissent → cercle blanc + flèche rouge sur le bon), titre « DER FALL, DER DEINEN / LANDKREIS NICHT LOSLÄSST ». La voix démarre après.
- Sous-titres 1–3 mots, mot prononcé en rouge. Titre gris + 2e ligne rouge en haut.
- Fond noir chaud + halos rouges qui dérivent + grain + vignette ; caméra : zoom lent, dérive, léger tremblé, « punch » sur chaque tampon.
- Bruitages automatiques (tic du tirage, whoosh des papiers, impact des tampons, coup sourd des dates) + nappe grave.

## story.json
    {"kreis": {"name": "Heilbronn", "type": "Kreis", "plate": "HN", "label": "HN · HEILBRONN", "city": "Heilbronn"},
     "shots": [{"scene": "lottery"}, {"at": "25. April", "scene": "mapzoom", "title": "HN · HEILBRONN"}, ...]}

Champs communs : `at` (phrase de la voix qui déclenche le plan), `title`, `sub`, `subAt`,
`stamp` {text, at, color red|green|white, x, y, rot, size}, `arrow` {x, y, dir, at}, `box` {x, y, w, h, at},
`zoom`, `zoomFrom`, `pan`, `sfx` [{at, f, v}].

| scène | paramètres |
|---|---|
| lottery | (automatique) |
| mapzoom | zoom sur le Landkreis + plaque |
| map | `pins` (n points aléatoires), `places` [{lon, lat, label}], `route` true, `edges` [{text, x, y, at}], `showKreis` |
| date | `month`, `year`, `day` |
| number | `from`, `to`, `count`, `prefix`, `suffix`, `color` |
| word | `text`, `color`, `size` |
| people | `figures` [{kind man/woman/child/cop/hood/old, label, at, x}], `lamp`, `quote`, `quoteAt` |
| place | `set` house/farm/flats/fair/factory/road/forest, `windows`, `police`, `fire`, `figures` (+ `walk`), `prop` |
| cctv | comme place + `date`, `time`, `where` |
| doc | `head`, `text` (frappé, `hl` surlignés), `rows` [[gauche, droite, "red"]], `lines` |
| files | `items` [{head, lines, at}] |
| news | `paper`, `date`, `headline`, `kicker` |
| photos | `items` [{kind sil/phantom/woman/q/blank, caption, at}], `string` |
| wanted | `head`, `kind`, `who`, `amount` |
| dna | `query`, `year`, `result`, `resultAt` |
| evidence | `prop` (swab, gun, phone, letter, key, money, car, police, camper, dna, bike, cassette, radio), `tag` |
| theo | `action` open/light, `prop` |
| tally | `n` |
| split | `left`, `right`, `rightAt` |
| outro | carte + plaques + Theo éteint sa lampe, tampon AKTE OFFEN à `offAt` |

Règle : un plan toutes les ~1,5–3,5 s (la commande signale tout plan de plus de 4,2 s).
