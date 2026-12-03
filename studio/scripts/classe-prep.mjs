// Prépare un épisode « Classe sociale » en UNE commande (aucun dossier à créer à la main) :
//   node scripts/classe-prep.mjs <nom_job> <voix.mp3> <texte.txt ou "texte entre guillemets"> <langue fr|de>
// → crée jobs/<nom_job>/ (texte.txt, words.json avec les temps exacts de chaque mot, job.json),
//   copie la voix dans public/classe/<nom_job>.mp3 et affiche le début de chaque phrase (n° de mot + temps).
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const [job, voice, textArg, lang = 'fr'] = process.argv.slice(2);
if (!job || !voice || !textArg) { console.error('usage : node scripts/classe-prep.mjs <nom_job> <voix.mp3> <texte> <fr|de>'); process.exit(1); }
const root = path.resolve(import.meta.dirname, '..');
const dir = path.join(root, 'jobs', job);
fs.mkdirSync(dir, {recursive: true});
const text = fs.existsSync(textArg) ? fs.readFileSync(textArg, 'utf8') : textArg;
fs.writeFileSync(path.join(dir, 'texte.txt'), text.trim() + '\n');
const audio = `classe/${job}.mp3`;
fs.copyFileSync(voice, path.join(root, 'public', audio));
const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice]).toString().trim();
const wj = path.join(dir, 'whisper.json');
// amorce courte et générique (donner tout le texte fait sauter des phrases à la reconnaissance vocale)
const PROMPT = {fr: 'Dans quelle classe sociale es-tu ? La pyramide sociale, niveau 1.', de: 'Zu welcher sozialen Klasse gehörst du? Die soziale Pyramide, Stufe 1.'};
execFileSync('python3', ['-I', path.join(root, 'tools/transcribe.py'), voice, wj, lang, PROMPT[lang] ?? ''], {stdio: 'inherit'});
execFileSync('python3', ['-I', path.join(root, 'tools/classe_words.py'), wj, path.join(dir, 'texte.txt'), path.join(dir, 'words.json'), lang], {stdio: 'inherit'});
fs.writeFileSync(path.join(dir, 'job.json'), JSON.stringify({lang, audio, duration: +dur.toFixed(2)}, null, 1));
const words = JSON.parse(fs.readFileSync(path.join(dir, 'words.json'), 'utf8'));
console.log(`\n${job} (${lang}) : ${dur.toFixed(2)} s, ${words.length} mots`);
console.log(words.map((w, i) => `${i}:${w.w}@${w.s.toFixed(2)}`).join(' '));
