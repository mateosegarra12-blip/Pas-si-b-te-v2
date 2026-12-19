// Montage style « THE CASE » (version anglaise / Royaume-Uni) en une commande.
// node scripts/case.mjs <nom> <voix.mp3> <script.txt> [--still=0,3.5,10] [--approx]
// Même moteur que la version allemande (scripts/akte.mjs), avec : carte des comtés du Royaume-Uni,
// textes à l'écran en anglais, plaque jaune UK, voix transcrite en anglais.
// Dossier du storyboard : jobs/case/<nom>/story.json — vidéo : out/case_<nom>.mp4
import {spawnSync} from 'node:child_process';
import path from 'node:path';
const r = spawnSync('node', [path.join(import.meta.dirname, 'akte.mjs'), ...process.argv.slice(2), '--country=uk'], {stdio: 'inherit'});
process.exit(r.status ?? 1);
