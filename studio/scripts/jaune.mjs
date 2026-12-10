// Style jaune — tout en une commande :
//   node scripts/jaune.mjs <nom> <voix.mp3> <script.txt> "mots,en,rouge" [--still=1,5,9]
// (1) transcription mot à mot, (2) calage du texte exact, (3) rendu de la vidéo dans out/<nom>.mp4
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const [name, voice, script, hot = '', ...rest] = process.argv.slice(2);
const opts = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const root = path.resolve(import.meta.dirname, '..');
const job = path.join(root, 'jobs', name);
fs.mkdirSync(job, {recursive: true});
fs.mkdirSync(path.join(root, 'public/jobs', name), {recursive: true});
if (voice && path.resolve(voice) !== path.join(job, 'voix.mp3')) fs.copyFileSync(voice, path.join(job, 'voix.mp3'));
if (script && path.resolve(script) !== path.join(job, 'script.txt')) fs.copyFileSync(script, path.join(job, 'script.txt'));
fs.copyFileSync(path.join(job, 'voix.mp3'), path.join(root, 'public/jobs', name, 'voix.mp3'));
const lang = opts.lang ?? 'de';
if (!fs.existsSync(path.join(job, 'words.json')) || opts.retranscribe)
  execFileSync('python3', ['-I', path.join(root, 'tools/transcribe.py'), path.join(job, 'voix.mp3'), path.join(job, 'words.json'), lang, '', 'medium'], {stdio: 'inherit'});
execFileSync('python3', ['-I', path.join(root, 'tools/jaune_prep.py'), path.join(job, 'words.json'), path.join(job, 'script.txt'), path.join(job, 'captions.json'), hot, lang === 'de' ? '.' : ' '], {stdio: 'inherit'});
const cap = JSON.parse(fs.readFileSync(path.join(job, 'captions.json'), 'utf8'));
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(job, 'voix.mp3')]).toString()) + 0.6;
const inputProps = {job: name, captions: cap.captions, tokens: cap.tokens, duration: dur};
const browserExecutable = process.env.CHROME_PATH || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.tsx'), publicDir: path.join(root, 'public')});
const composition = await selectComposition({serveUrl, id: 'Jaune', inputProps, browserExecutable});
fs.mkdirSync(path.join(root, 'out'), {recursive: true});
if (opts.still) {
  for (const s of opts.still.split(',').map(Number)) {
    const o = path.join(root, 'out', `${name}_${s.toFixed(2)}.png`);
    await renderStill({serveUrl, composition, output: o, frame: Math.round(s * 30), inputProps, browserExecutable, scale: Number(opts.scale ?? 0.5)});
    console.log('image', o);
  }
} else {
  const out = path.join(root, 'out', `${name}.mp4`);
  const t0 = Date.now();
  await renderMedia({serveUrl, composition, outputLocation: out, codec: 'h264', audioCodec: 'aac', inputProps, browserExecutable, crf: 18, pixelFormat: 'yuv420p', concurrency: Number(opts.conc ?? 4),
    onProgress: ({progress}) => process.stdout.write(`\r${Math.round(progress * 100)}%   `)});
  console.log(`\nvidéo ${out} en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  // son au niveau TikTok
  const tmp = out.replace(/\.mp4$/, '_n.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', out, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', tmp]);
  fs.renameSync(tmp, out);
  // contrôle du dynamisme : aucune image figée plus de 0,3 s
  const r = JSON.parse(execFileSync('python3', ['-I', path.join(root, 'tools/qa_rhythm.py'), out]).toString());
  console.log(`RYTHME : en mouvement ${r.pct_temps_en_mouvement} % du temps, plus longue immobilité ${r.plus_longue_immobilite_s} s`);
  if (r.plus_longue_immobilite_s > 0.3) console.log('ATTENTION : un passage reste figé plus de 0,3 s, à corriger');
}
