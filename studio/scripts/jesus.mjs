// Une seule commande par épisode : node scripts/jesus.mjs <nom> [--still=0.3,1.6] [--nur-voix]
// jobs/jesus/<nom>/ : script.txt + story.json + voix.mp3 (ou voix_m.mp3 + voix_j.mp3)
import {bundle} from '@remotion/bundler'; import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
const [name, ...rest] = process.argv.slice(2), o = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const root = path.resolve(import.meta.dirname, '..'), job = path.join(root, 'jobs/jesus', name), pub = path.join(root, 'public/jesus/jobs', name), t0 = Date.now();
fs.mkdirSync(pub, {recursive: true}); fs.mkdirSync(path.join(root, 'out'), {recursive: true});
const py = (...a) => execFileSync('python3', ['-I', ...a], {stdio: ['ignore', 'inherit', 'inherit'], env: {...process.env, HF_HUB_DISABLE_XET: '1'}});
const story = JSON.parse(fs.readFileSync(path.join(job, 'story.json'), 'utf8')), T = path.join(pub, 'timing.json');
const src = fs.readdirSync(job).filter((f) => /\.(mp3|txt)$/.test(f)).map((f) => fs.statSync(path.join(job, f)).mtimeMs);
if (!fs.existsSync(T) || Math.max(...src) > fs.statSync(T).mtimeMs) py(path.join(root, 'tools/jesus_prep.py'), job, pub);
const pieces = {};
for (const s of story.sets) { const p = path.join(root, 'public/jesus/sets', s, 'pieces.json'); if (!fs.existsSync(p)) py(path.join(root, 'tools/jesus_sets.py'), s); pieces[s] = JSON.parse(fs.readFileSync(p, 'utf8')); }
story.datum ??= new Date().toLocaleDateString('de-DE', {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Berlin'});
const timing = JSON.parse(fs.readFileSync(T, 'utf8')), inputProps = {ep: {name, ...timing, story, pieces}};
const exe = process.env.CHROME_PATH || fs.globSync('/opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell')[0];
const serveUrl = await bundle({entryPoint: path.join(root, 'src/jesus/index.tsx'), publicDir: path.join(root, 'public')});
const base = {serveUrl, inputProps, browserExecutable: exe, chromiumOptions: {gl: 'swiftshader'}};
const composition = await selectComposition({...base, id: 'Jesus'});
if (o.still) await Promise.all([0, 1, 2, 3].map(async (k) => { const L = o.still.split(',').map(Number); for (let i = k; i < L.length; i += 4) await renderStill({...base, composition, frame: Math.round(L[i] * 30), scale: Number(o.scale ?? .4), output: path.join(root, 'out', `${name}_${String(i).padStart(2, '0')}.png`)}); }));
else {
  const out = path.join(root, 'out', `jesus_${name}.mp4`), raw = out.replace('.mp4', '_brut.mp4');
  await renderMedia({...base, composition, codec: 'h264', audioCodec: 'aac', outputLocation: raw, crf: 18, imageFormat: 'jpeg', jpegQuality: 92, concurrency: 4, pixelFormat: 'yuv420p'});
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]); fs.rmSync(raw);
  console.log('vidéo', out);
}
console.log(`terminé en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
