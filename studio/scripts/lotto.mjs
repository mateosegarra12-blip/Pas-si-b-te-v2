// Diktator-LOTTO / Dictateur LOTERIE — une seule commande par vidéo :
//   node scripts/lotto.mjs <nom>            (vidéo complète → out/lotto_<nom>.mp4)
//   node scripts/lotto.mjs <nom> --still=1,6,10   (images de contrôle)
// Le dossier public/lotto/jobs/<nom>/ contient voix.mp3 + story.json (+ fix.json facultatif).
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';

const [name, ...rest] = process.argv.slice(2);
const opts = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const root = path.resolve(import.meta.dirname, '..');
const jobRel = `lotto/jobs/${name}`;
const job = path.join(root, 'public', jobRel);
const story = JSON.parse(fs.readFileSync(path.join(job, 'story.json'), 'utf8'));
const wj = path.join(job, 'words.json');
if (!fs.existsSync(wj) || fs.statSync(wj).mtimeMs < fs.statSync(path.join(job, 'voix.mp3')).mtimeMs || opts.prep) {
  console.log('1/3 transcription + placement de la voix sur le minutage des références…');
  console.log(execFileSync('python3', ['-I', path.join(root, 'tools/lotto_prep.py'), job, story.lang ?? 'de']).toString().trim());
}
const W = JSON.parse(fs.readFileSync(wj, 'utf8'));
story.words = W.words; story.duration = W.duration; story.dir = jobRel; story.storyStart = W.storyStart; story.capStart = W.capStart;
// pas de musique : l'utilisateur ajoute la sienne au montage (seulement voix + bruitages)
story.music = story.music ?? null;

const norm = (s) => s.toLowerCase().replace(/[^a-zäöüßéèàùç0-9]/g, '');
function findWord(phrase, after = 0) {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = 0; i < story.words.length; i++) {
    if (story.words[i].s < after - 0.05) continue;
    if (toks.every((t, k) => story.words[i + k] && norm(story.words[i + k].w).startsWith(t))) return story.words[i].s;
  }
  throw new Error(`Ancre introuvable dans la voix : « ${phrase} » (après ${after.toFixed(1)} s)`);
}
// plans : chaque plan commence sur son mot d'ancrage, finit au plan suivant (coupe franche, pas de fondu)
const storyStart = story.storyStart ?? 12.0;
let prev = storyStart - 0.1;
for (const sh of story.shots) { sh.s = Math.max(prev, findWord(sh.at, prev) - 0.06); prev = sh.s + 0.3; }
story.shots[0].s = storyStart - 0.05;
story.shots.forEach((sh, i) => { sh.e = i + 1 < story.shots.length ? story.shots[i + 1].s : story.duration + 1; });
// sous-titres : hauteur choisie automatiquement pour ne jamais cacher un visage (refs : ~1360 px)
const CAP_TRY = [1360, 1470, 1250, 1580, 1150, 1690];
for (const sh of story.shots) {
  if (sh.capYLock) continue;
  const heads = (sh.actors ?? []).map((a) => { const sc = (a.s ?? 1) * 360; return [a.y - sc * 1.05, a.y - sc * 0.3]; });
  const free = (y) => heads.every(([top, bot]) => y + 20 < top || y - 75 > bot);
  sh.capY = CAP_TRY.find(free) ?? 1360;
}
// bruitages automatiques
const sfx = [
  {f: 'lotto/sfx/roulette.mp3', t: 0, v: 0.6}, {f: 'lotto/sfx/buzzer.mp3', t: 6.05, v: 0.55},
  // la roulette ralentit (3,8 → 5 s) : tics de plus en plus espacés, pas de trou de son
  ...[4.25, 4.5, 4.8, 5.15].map((t) => ({f: 'lotto/sfx/tick_1.wav', t, v: 0.6})),
  {f: 'lotto/sfx/tick_1.wav', t: 7.95, v: 0.6}, {f: 'lotto/sfx/tick_1.wav', t: 8.3, v: 0.6}, {f: 'lotto/sfx/cell.mp3', t: 8.75, v: 0.7},
  {f: 'lotto/sfx/stamp.mp3', t: 8.95, v: 0.8}, {f: 'lotto/sfx/reveal.mp3', t: 9.1, v: 0.75},
];
const at = (sh, a) => (a === undefined ? sh.s : typeof a === 'number' ? sh.s + a : findWord(a, sh.s - 0.1));
for (const sh of story.shots) {
  sfx.push({f: 'lotto/sfx/whoosh_1.wav', t: sh.s, v: 0.18});
  for (const st of sh.stamps ?? []) sfx.push({f: 'lotto/sfx/stamp.mp3', t: at(sh, st.at), v: 0.7});
  if (sh.cal) sfx.push({f: 'lotto/sfx/pop_1.wav', t: at(sh, sh.calAt), v: 0.45});
  if (sh.counter) sfx.push({f: 'lotto/sfx/tick_1.wav', t: at(sh, sh.counter.at), v: 0.5});
  for (const b of sh.bubbles ?? []) sfx.push({f: 'lotto/sfx/pop_1.wav', t: at(sh, b.at), v: 0.45});
}
// MIXAGE : chaque bruitage est réglé d'après son niveau PERÇU (tools/sfx_level.py) comparé à celui de la voix.
// Pendant que la voix parle : bruitage 10 dB sous la voix (on entend tout, la voix reste devant).
// Dans les silences (roulette, révélation) : 4 dB sous la voix. Poids par son dans WEIGHT.
const levelsFile = path.join(root, 'public/lotto/sfx/levels.json');
const levels = fs.existsSync(levelsFile) ? JSON.parse(fs.readFileSync(levelsFile, 'utf8')) : {};
const measure = (rel) => {
  const abs = path.join(root, 'public', rel);
  const key = `${rel}:${Math.round(fs.statSync(abs).mtimeMs)}`;
  if (levels[key] === undefined) levels[key] = Number(execFileSync('python3', ['-I', path.join(root, 'tools/sfx_level.py'), abs]).toString().trim());
  return levels[key];
};
const voiceLvl = measure(`${jobRel}/voice.wav`);
const speaking = (t) => story.words.some((w) => w.e >= t - 0.1 && w.s <= t + 0.5);
const WEIGHT = {'lotto/sfx/whoosh_1.wav': 0.7, 'lotto/sfx/roulette.mp3': 1.8}; // roulette bien audible dès la 1re image
for (const x of sfx) {
  const target = voiceLvl - (speaking(x.t) ? 10 : 4);
  x.v = +Math.min(1, Math.pow(10, (target - measure(x.f)) / 20) * (WEIGHT[x.f] ?? 1)).toFixed(3);
}
fs.writeFileSync(levelsFile, JSON.stringify(levels, null, 1));
story.sfx = sfx;
fs.writeFileSync(path.join(job, 'resolved.json'), JSON.stringify(story.shots.map((s) => ({at: s.at, s: +s.s.toFixed(2), e: +s.e.toFixed(2), set: s.set})), null, 1));

const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
console.log('2/3 préparation du rendu…');
const serveUrl = await bundle({entryPoint: path.join(root, 'src/lotto/index.tsx'), publicDir: path.join(root, 'public')});
const inputProps = {story};
const composition = await selectComposition({serveUrl, id: 'Lotto', inputProps, browserExecutable});
if (opts.still) {
  for (const s of String(opts.still).split(',').map(Number)) {
    const o = path.join(root, 'out', `lotto_${name}_${s.toFixed(1)}.png`);
    await renderStill({serveUrl, composition, output: o, frame: Math.round(s * 30), inputProps, browserExecutable, scale: Number(opts.scale ?? 0.5)});
    console.log('image', o);
  }
} else {
  const t0 = Date.now();
  const out = path.join(root, 'out', `lotto_${name}.mp4`);
  console.log('3/3 rendu vidéo…');
  await renderMedia({serveUrl, composition, outputLocation: out, codec: 'h264', audioCodec: 'aac', inputProps, browserExecutable,
    crf: 19, pixelFormat: 'yuv420p', concurrency: Number(opts.conc ?? 8),
    onProgress: ({progress}) => process.stdout.write(`\r${Math.round(progress * 100)} %   `)});
  // volume final normalisé (-14 LUFS, standard TikTok)
  const tmp = out.replace('.mp4', '_n.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', out, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', tmp]);
  fs.renameSync(tmp, out);
  console.log(`\nvidéo prête : ${out} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
