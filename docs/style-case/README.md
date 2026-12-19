# Style « THE CASE » — version anglaise (Royaume-Uni)

Même style de montage que la version allemande (`docs/style-akte/`), adapté au Royaume-Uni.

Compte TikTok anglais : **4:38 AM** (nom affiché « 4:38 AM 🔦 », identifiant @4.38am). Logo : `logo/logo_438_A.png` et `logo_438_B.png`.

## Ce qui change par rapport à l'Allemagne
| | Allemagne (Akte) | Royaume-Uni (The Case) |
|---|---|---|
| Phrase de série (dite pendant le tirage) | « Der Fall, der deinen Landkreis nicht loslässt. » | « The case that still haunts your county. » |
| Carte du tirage | 400 Landkreise | 73 comtés (Angleterre, Écosse, pays de Galles, Irlande du Nord) |
| Plaque | plaque blanche « D » + Kennzeichen (HDH) | plaque jaune « UK » + nom court du comté (LONDON, YORKS…) |
| Fin | « Schreib dein Kennzeichen in die Kommentare. Folg mir – wenn du dich traust. » | « Drop your county in the comments. Follow me – if you dare. » |
| Textes fixes | GESUCHT, BELOHNUNG, AKTE OFFEN… | WANTED, REWARD, CASE OPEN… |
| Argent | 300.000 € | £300,000 |

## Commande
```
node scripts/case.mjs <nom> <voix.mp3> <script.txt>
```
Storyboard : `studio/jobs/case/<nom>/story.json` (mêmes scènes que la version allemande, voir `docs/style-akte/MOTEUR.md`).
Vidéo : `studio/out/case_<nom>.mp4`. Dans `kreis` : `name` = nom exact du comté (ex. « Greater London », « North Yorkshire »), `plate` = nom court affiché sur la plaque.

## Règles (identiques)
- Affaires de 1970 ou plus récentes, **mystérieuses, non résolues ou bizarres**.
- Pas de vraies photos de victimes (silhouettes), ne jamais présenter comme coupable une personne acquittée ou jamais inculpée, pas d'abus sexuels sur enfants.
- Vérifier les faits en ligne avant chaque script ; pas de citation inventée.
- Une date ou un mot isolé ne fait pas un plan à lui seul (voir MOTEUR.md).

## Idées
| # | Comté | Affaire | Accroche |
|---|---|---|---|
| 2 | Greater London | **Suzy Lamplugh**, 1986 | Agente immobilière partie faire visiter une maison à un certain « Mr Kipper ». Jamais retrouvée. *(ne nommer aucun suspect)* |
| 3 | North Yorkshire | **Claudia Lawrence**, 2009 | Une cheffe de cuisine de York ne vient pas travailler un matin. Disparue. |
| 4 | Suffolk | **Rendlesham Forest**, 1980 | Des militaires américains voient des lumières dans la forêt et trouvent des traces au sol. *(bizarre)* |
| 5 | South Yorkshire | **Andrew Gosden**, 2007 | Un ado de 14 ans prend un aller simple pour Londres avec ses économies… et disparaît. |
| 6 | Greater London | **Jill Dando**, 1999 | Une présentatrice star de la BBC abattue devant chez elle. Toujours pas de coupable. *(un homme acquitté : ne pas le nommer)* |
| 7 | Greater London | **Lord Lucan**, 1974 | Une nounou tuée, un lord disparu pour toujours. Sa voiture retrouvée près de la mer. |
| 8 | Suffolk | **Corrie McKeague**, 2016 | Un jeune militaire sort de boîte, entre dans une zone de poubelles… et disparaît. |
| 9 | Dyfed (Pembrokeshire) | **Le triangle de Broad Haven**, 1977 | Des écoliers dessinent tous le même ovni. *(bizarre)* |
| 10 | West Yorkshire | **Lindsay Rimer**, 1994 | Une fillette sort acheter des corn flakes ; retrouvée des mois plus tard dans un canal. Non résolu. |
| 11 | Somerset (Bath) | **Melanie Hall**, 1996 | Disparue après une soirée en boîte ; ses restes retrouvés 13 ans plus tard au bord d'une autoroute. |
| 12 | Greater London | **Daniel Morgan**, 1987 | Un détective privé tué à la hache sur un parking ; 30 ans d'enquêtes et de soupçons de corruption. |
| 13 | Buckinghamshire | **Shani Warren**, 1987 | Retrouvée dans un lac, pieds et poings liés. Non résolu. |

### Déjà utilisées
| # | Comté | Affaire | Script |
|---|---|---|---|
| 1 | Greater London | **Gareth Williams, « the spy in the bag »**, 2010 | `scripts/01-spy-in-the-bag.txt` (2026-12-19) |
