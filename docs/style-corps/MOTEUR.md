# Moteur de montage « Ton corps ment »

Une commande (dans `studio/`) :

    node scripts/corps.mjs <nom> voix.mp3 script.txt

1. copie la voix et le texte dans `studio/jobs/corps/<nom>/`
2. transcrit la voix (une seule fois par voix) et cale chaque mot du texte exact
3. lit le découpage `studio/jobs/corps/<nom>/story.json` et monte la vidéo → `studio/out/corps_<nom>.mp4`
4. son au standard TikTok (-14 LUFS) + contrôle du rythme (temps en mouvement, plus longue immobilité)

Aperçu rapide d'images fixes : ajouter `--still=0.5,10,20 --scale=0.4`.

## story.json
Chaque plan démarre sur une phrase de la voix (`"at"`), coupe nette, sans fondu :

    {"at": "Le doigt perd", "scene": "shrink", "label": "Le doigt rétrécit",
     "label2": {"text": "La peau : même taille", "at": "même"}}

Scènes disponibles (studio/src/corps/scenes.tsx) : bath_hand (accroche, flèche dès 0,35 s),
control (cerveau aux commandes), sponge (+ croix rouge), card (« EN VRAI… »), xray, vessels, shrink,
pull, nerve_hand, doctor (phase test/board), why, tire, grip, race (tie, cont, stamp), scale,
bath_relax, tires_hand, cta (mascotte au long nez + bulle commentaire).
Scènes « vision » (studio/src/corps/scenes3.tsx) : vision_hook (ta vision + trou noir ; phase lie = le cerveau
rebouche, reprise = barre « en cours »), phone_timer (compte à rebours 30 s), eye_camera (l'œil-caméra + croix),
eye_section (œil en coupe : phase cable / spot avec flèche + « ZÉRO »), vision_hole (le trou efface la tête du pote ;
`stamp` pour un tampon libre), photoshop (le cerveau copie-colle ; phase nonstop = horloge + 24 H/24 + autre œil,
`"eye": false` / `"stampAt": false` pour les cacher), blind_test (test à faire sur l'écran), savant (perruque, 1668),
king (Charles II ; phase intro = pas encore de têtes coupées).
Scènes « oreille / son » (studio/src/corps/scenes4.tsx) : concert_hook (enceintes + flèche sur l'oreille),
ear_loss (oreille triste + barre qui casse), morning, ear_rest (idée reçue + croix), cochlea, cells (phase count /
dance / break : cellules à poils), regrow (humain contre oiseau), brain_volume (phase empty / volume), radio,
lab (souris, 2009), synapse (connexions coupées), hearing_test, db (phase meter / time), crowd, plugs (phase price /
wear), pause. Éléments réutilisables : Speaker, Waves, Ring (sifflement), EarChar, HairCell, Gauge.
Options de plan : `"still": true` = caméra immobile (obligatoire quand le spectateur fait un test sur son écran) ;
`"labels": [{"text": "…", "at": "mot"}, …]` = l'étiquette change plusieurs fois dans le même plan.
Bruitages par plan : `"sfx": [{"at": "mot", "f": "pop_2", "v": 0.3}]`.

Habillage (studio/src/corps/ui.tsx) : sous-titre UN mot à la fois (Lilita One blanc, contour noir),
étiquette blanche en haut, bruitages écrits jaunes, gros chiffres qui claquent.
Personnages (studio/src/corps/chars.tsx) : Sacha, le médecin, le cerveau mascotte, main et doigts à visage.
Pour un nouveau sujet : ajouter les scènes qui manquent dans scenes.tsx, le reste est réutilisé.

## Règles de cohérence (appliquées à toutes les vidéos)
- **Ni cercle rouge, ni carré rouge.** Pour montrer un détail : uniquement la flèche rouge, avec sa pointe posée au bord du détail et dirigée vers lui.
- **Les mains appartiennent toujours à quelqu'un** : la main de « toi » porte la manche verte de Sacha,
  Sacha tient sa main levée avec son bras (`hold`), le médecin tient ses deux mains (`hands`).
  Plus de main qui flotte seule à côté d'un personnage.
- **Gauche / droite vues du personnage** : quand le médecin est face à nous, sa main GAUCHE est à droite de l'écran.
- **Fonds fixes** (theme.ts, BG) : monde réel = rayons jaunes ; dans le corps (et les idées reçues sur le corps) = pêche ;
  science / labo = bleu clair ; « EN VRAI… » = rose ; fin = saumon.
- **Carton « EN VRAI… »** : loupe par défaut ; chrono seulement si la voix parle de temps (`"clock": true`).
- **Une même scène garde le même décor d'un plan à l'autre** (l'articulation, la course aux billes…) pour que l'histoire se suive.
- Le programme prévient si un plan est trop court (< 1,5 s) ou trop long (> 4,8 s).
- **Test à faire sur l'écran** : écran blanc, caméra immobile (`still`), rien ne bouge sur la ligne du test, on ne truque jamais le résultat.
