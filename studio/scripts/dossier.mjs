// Style « Dossier rouge » — UNE commande pour toute la vidéo :
//   node scripts/dossier.mjs <nom>            (rendu complet → out/<nom>.mp4)
//   node scripts/dossier.mjs <nom> --still=0,3.5   (images de contrôle)
// Le dossier jobs/<nom>/ contient : voix.mp3, plan.json, images/ (photos). words.json est créé tout seul.
// plan.json : chaque plan et chaque mot sont ancrés sur un mot de la voix ("at": "sur la route") → timing exact automatique.
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const [name, ...rest] = process.argv.slice(2);
const opts = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const root = path.resolve(import.meta.dirname, '..');
const job = path.join(root, 'jobs', name);
const pub = path.join(root, 'public', 'dossier', name);
fs.mkdirSync(pub, {recursive: true});
fs.mkdirSync(path.join(root, 'out'), {recursive: true});

// 1. voix → mots horodatés (une seule fois)
const voice = fs.readdirSync(job).find((f) => /^voix.*\.(mp3|wav|m4a)$/i.test(f));
const wordsPath = path.join(job, 'words.json');
if (!fs.existsSync(wordsPath)) execFileSync('python3', ['-I', path.join(root, 'tools/transcribe.py'), path.join(job, voice), wordsPath, 'fr', ''], {stdio: 'inherit'});
const words = JSON.parse(fs.readFileSync(wordsPath, 'utf8'));
fs.copyFileSync(path.join(job, voice), path.join(pub, 'voix.mp3'));

// 2. grain (une fois pour tout le style)
const grain = path.join(root, 'public', 'dossier', 'grain.png');
if (!fs.existsSync(grain)) execFileSync('python3', ['-I', '-c', `import numpy as n;from PIL import Image;Image.fromarray((n.random.rand(512,512)*255).astype('uint8')).save('${grain}')`]);

// 3. ancrage des plans sur la voix
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
const toks = [];
words.forEach((w, i) => norm(w.w).forEach((t) => toks.push({t, s: w.s, e: w.e})));
let cursor = 0;
const find = (at, from = cursor) => {
  const q = norm(String(at));
  for (let i = from; i < toks.length; i++) if (q.every((x, k) => toks[i + k] && toks[i + k].t.startsWith(x))) return i;
  throw new Error(`Ancre introuvable dans la voix : « ${at} » (après ${toks[from]?.s ?? '?'} s)`);
};
const plan = JSON.parse(fs.readFileSync(path.join(job, 'plan.json'), 'utf8'));
const dur = words[words.length - 1].e + 0.8;
const tAt = (at) => { const i = find(at); cursor = i; return Math.max(0, toks[i].s - 0.05); };
const shots = plan.shots.map((s) => {
  const t = s.at === 0 ? 0 : tAt(s.at);
  const start = s.at === 0 ? 0 : cursor;
  const tIn = (at) => Math.max(0, toks[find(at, start)].s - 0.05); // ancre interne au plan, sans déplacer le curseur
  const ws = (s.words ?? []).map((w) => ({...w, t: w.at === undefined || w.at === s.at ? t : tAt(w.at), strike: w.strikeAt ? tIn(w.strikeAt) : undefined, box: w.boxAt ? tIn(w.boxAt) : undefined}));
  const sil = s.revealAt ? tIn(s.revealAt) : s.silhouette;
  const clip = s.clip ? {...s.clip, t: tIn(s.clip.at)} : undefined;
  const grid = s.grid ? {...s.grid, t: tIn(s.grid.at)} : undefined;
  const img = (f) => {
    if (!f) return undefined;
    fs.copyFileSync(path.join(job, 'images', f), path.join(pub, f));
    return `dossier/${name}/${f}`;
  };
  return {...s, t, words: ws, silhouette: sil, clip, grid, img: img(s.img), img2: img(s.img2)};
});
// calage musique : chaque coupe glisse sur le temps fort le plus proche (au plus 0,25 s plus tôt, jamais après la voix)
const musicFile = plan.music && fs.existsSync(path.join(job, plan.music)) ? path.join(job, plan.music) : null;
let beats = [];
if (musicFile) {
  beats = JSON.parse(execFileSync('python3', ['-I', path.join(root, 'tools/beats.py'), musicFile]).toString()).map((b) => b - (plan.musicStart ?? 0)).filter((b) => b > 0);
  let snapped = 0;
  shots.forEach((s, i) => {
    if (i === 0) return;
    const b = beats.filter((x) => x <= s.t + 0.06 && x >= s.t - 0.25 && x > shots[i - 1].t + 1).pop();
    if (b !== undefined) { const d = b - s.t; s.t = b; s.words.forEach((w, k) => { if (k === 0) w.t = b; }); snapped++; }
  });
  console.log(`MUSIQUE : ${beats.length} temps forts, ${snapped}/${shots.length - 1} coupes calées sur la musique`);
}
shots.forEach((s, i) => { s.end = i + 1 < shots.length ? shots[i + 1].t : dur; });
const music = musicFile ? (fs.copyFileSync(musicFile, path.join(pub, 'musique.mp3')), `dossier/${name}/musique.mp3`) : undefined;
const sb = {audio: `dossier/${name}/voix.mp3`, music, musicVolume: plan.musicVolume, musicStart: plan.musicStart ?? 0, beats, duration: dur, shots, dir: name};
fs.writeFileSync(path.join(job, 'storyboard.json'), JSON.stringify(sb, null, 1));
// contrôle : plans trop courts / trop longs
shots.forEach((s, i) => { const d = s.end - s.t; if (d < 1.2 || d > 7) console.log(`RYTHME plan ${i + 1} (${s.t.toFixed(1)} s) : ${d.toFixed(1)} s`); });

// 4. rendu
const browserExecutable = process.env.CHROME_PATH || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.join(root, 'src/dossier/Root.tsx'), publicDir: path.join(root, 'public')});
const inputProps = {sb};
const composition = await selectComposition({serveUrl, id: 'Dossier', inputProps, browserExecutable});
if (opts.still !== undefined) {
  for (const s of String(opts.still).split(',').map(Number)) {
    const o = path.join(root, 'out', `${name}_${s.toFixed(2)}.png`);
    await renderStill({serveUrl, composition, output: o, frame: Math.round(s * 30), inputProps, browserExecutable, scale: Number(opts.scale ?? 0.5)});
    console.log('image', o);
  }
} else {
  const t0 = Date.now();
  const out = path.join(root, 'out', `${name}.mp4`);
  await renderMedia({serveUrl, composition, outputLocation: out, codec: 'h264', audioCodec: 'aac', inputProps, browserExecutable, crf: 18, pixelFormat: 'yuv420p', concurrency: Number(opts.conc ?? 4),
    onProgress: ({progress}) => { const p = Math.round(progress * 100); if (p % 10 === 0) process.stdout.write(`\r${p}%`); }});
  console.log(`\nvidéo ${out} en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
