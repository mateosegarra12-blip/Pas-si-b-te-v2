# Moteur de montage AKTE

Une vidéo = 3 fichiers dans `studio/jobs/akte/<nom>/` : `voix.mp3`, `script.txt`, `story.json`.
Commande unique (depuis `studio/`) :

    node scripts/akte.mjs <nom> <voix.mp3> <script.txt>           # vidéo complète → out/akte_<nom>.mp4
    node scripts/akte.mjs <nom> ... --still=0.8,3,10                # images de contrôle

Ce que fait la commande : copie la voix, transcription mot à mot (une seule fois ; nécessite
l'environnement cloud « Pas-si-b-te-v2 » pour télécharger le modèle), calage des mots du script exact
sur la voix, vérification des ancrages du storyboard, rendu, mesure du rythme.

## Règle du script (comme les 5 vidéos de référence)
1. **Chaque script commence par la phrase de série** : `Der Fall, der deinen Landkreis nicht loslässt.`
   (références : « L'affaire qui hante ton département. » dite de 0 à 1,7 s pendant le tirage).
2. Puis le hook : date + lieu, ou « Stell dir vor… » (« Imagine-toi… »).
3. Fin : une question au spectateur + `Schreib's in die Kommentare` + `Folg mir – wenn du dich traust.`
4. Titre du plan de zoom : `<Kennzeichen> · <mois année>` ou `<Kennzeichen> · <ville>` (réf. « 44 · AVRIL 2011 », « 57 · MOSELLE »).

## Structure automatique
- **Tirage au sort** : la voix dit la phrase de série pendant que les Landkreise clignotent (pas de sous-titres, la phrase est écrite en titre). Le tirage s'arrête sur le Landkreis pendant la fin de la phrase (cercle + flèche), puis l'histoire enchaîne **directement, sans silence** (choix du 17/12, la voix n'est jamais coupée). Le moteur détecte la phrase tout seul dans la voix et coupe le son au bon endroit.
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
| place | `set` house/farm/flats/fair/factory/road/forest/town/bank/highway/street/kloster/bathroom/station/hill/cliff (falaise rouge au bord d'une rivière)/lighthouse (phare, faisceau qui tourne)/crevice (rochers en forêt avec une fente)/river (fleuve ; avec `item` une grue sort une voiture de l'eau)/airport (terminal + avion ; avec `item` grillage et champ)/beach (plage la nuit)/avenue (avenue bordée d'arbres au petit matin, gris-bleu, route en perspective ; `beam` = barrière lumineuse rouge en travers, `cable` = câble sous l'asphalte)/dentist (cabinet de dentiste carrelé : fauteuil, lampe, crachoir), `voice` (ondes rouges d'une voix qui sort du crachoir ou du lavabo), `ufo` fall/craft/red/split (lumières qui tombent, objet triangulaire, lumière rouge, éclatement en 5), `marks` (3 traces au sol en triangle), `windows`, `police`, `fire`, `figures` (+ `walk`), `prop` |
| cctv | comme place + `date`, `time`, `where` |
| doc | `head`, `text` (frappé, `hl` surlignés), `rows` [[gauche, droite, "red"]], `lines` |
| files | `items` [{head, lines, at}] |
| news | `paper`, `date`, `headline`, `kicker` |
| photos | `items` [{kind sil/phantom/woman/q/blank, caption, at, `img` vraie photo}], `string` |
| photo | vraie photo en grand : `img` (fichier de `jobs/<série>/<nom>/img/`), `credit`, `full` (plein écran), `pos`, `zoomFrom`/`zoomTo`, `panX`, `color` |
| wanted | `head`, `kind`, `who`, `amount` |
| dna | `query`, `year`, `result`, `resultAt` |
| evidence | `prop` (sms:ligne1|ligne2, suitcase, dog, gavel, blanket, bone, geiger, swab, gun, phone, letter, key, money, car, police, camper, dna, bike, cassette, radio), `tag` |
| theo | `action` open/light, `prop` |
| tally | `n` |
| split | `left`, `right`, `rightAt` |
| outro | carte + plaques + Theo éteint sa lampe, tampon AKTE OFFEN à `offAt` |

Règle : un plan toutes les ~1,5–3,5 s (la commande signale tout plan de plus de 4,2 s).

### Règle storyboard : pas de plans « flash » (ajoutée le 19/12/2026)
La voix ElevenLabs lit souvent plus vite que prévu : une date courte (« 19. Mai. ») ou un mot seul (« Leer. ») dure moins d'1 seconde.
- Une date ou un mot isolé ne fait **pas** un plan à lui seul : on le met dans le titre du plan suivant (ex. « 19. Mai · Aktenzeichen XY »).
- Un mot-choc en fin de phrase devient un tampon (`stamp`) dans le plan en cours.
- Filet de sécurité : le moteur fusionne automatiquement tout plan de moins de 0,6 s avec le suivant.


### Vraies photos (ajouté le 21/12/2026)
- Les photos d'une histoire vont dans `jobs/<série>/<nom>/img/` ; la commande les copie toute seule pour le rendu.
- Dans `story.json` : `{"scene": "photo", "img": "lieu.jpg", "credit": "Foto: …"}` (zoom lent + étalonnage noir/rouge), ou dans un Polaroid : `"items": [{"img": "portrait.jpg", "caption": "…"}]`.
- Toujours indiquer la source (`credit`). Privilégier : photos libres (Wikimedia Commons), documents officiels, photos publiées par la police pour un avis de recherche, photos fournies par l'utilisateur avec leurs droits.
- **Visage automatique** : une photo nommée `portrait.jpg` (ou .png/.webp) dans `img/` remplace d'elle-même toutes les silhouettes des Polaroids (les moments où la voix dit le nom). Rien d'autre à écrire.

## Début de vidéo différent à chaque vidéo (24/12/2026)

TikTok pénalise les vidéos qui commencent toutes pareil. Le tirage au sort reste **toujours sur la carte**, mais il est animé d'une façon différente à chaque nouvelle vidéo, automatiquement (rotation enregistrée dans `jobs/<série>/_intros.json`, une vidéo déjà montée garde la sienne) :

| variante | ce qu'on voit |
|---|---|
| `roulette` | les Landkreise clignotent au hasard puis s'arrêtent (version d'origine) |
| `scan` | un rectangle rouge + viseur saute de Landkreis en Landkreis et se verrouille |
| `pins` | des punaises rouges tombent sur la carte, une seule reste |
| `loupe` | une loupe glisse sur la carte et grossit chaque Landkreis tiré |
| `whip` | la caméra file, zoomée, de région en région, puis recule sur le bon |

Forcer un choix : `"intro": "loupe"` dans story.json, ou `--intro=loupe` dans la commande.

## Sous-titres et miniature (28/12/2026)

- **Sous-titres dès la 1re seconde** : la phrase de série (« Der Fall, der deinen Landkreis nicht loslässt. ») est sous-titrée elle aussi.
- **Contour noir épais** autour de chaque mot des sous-titres : lisible sur n'importe quel fond.
- **Miniature automatique** : chaque montage crée aussi `out/<série>_<nom>_miniature.png` (couverture à choisir sur TikTok). Elle reprend l'image la plus forte de l'histoire (1er plan décor/objet, ou celui marqué `"teaser": true`), éclaircie, avec la plaque + la date, la dernière vraie question du script en très gros (dernier mot en rouge), un rectangle + une flèche rouges et le tampon UNGELÖST.
  Réglages facultatifs dans story.json : `"thumb": {"title": "Wer saß auf diesem Stuhl?", "red": "Stuhl?", "at": "Draußen, gegenüber", "zoom": 1.3, "stamp": "Zweifel"}` (tampon : UNGELÖST par défaut, à changer si quelqu'un a été condamné).
  Refaire seulement la miniature : ajouter `--still=1 --thumb` à la commande.
