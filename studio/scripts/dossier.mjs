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

const plan0 = JSON.parse(fs.readFileSync(path.join(job, 'plan.json'), 'utf8')); // "lang": "en" pour une voix anglaise
// 1. voix → mots horodatés (une seule fois)
const voice = fs.readdirSync(job).find((f) => /^voix.*\.(mp3|wav|m4a)$/i.test(f));
const wordsPath = path.join(job, 'words.json');
if (!fs.existsSync(wordsPath)) execFileSync('python3', ['-I', path.join(root, 'tools/transcribe.py'), path.join(job, voice), wordsPath, plan0.lang ?? 'fr', ''], {stdio: 'inherit'});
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
shots.forEach((s, i) => { s.end = i + 1 < shots.length ? shots[i + 1].t : dur; });

// ── MUSIQUE : grille de temps régulière (tempo + phase estimés sur les attaques) ──
const musicFile = plan.music && fs.existsSync(path.join(job, plan.music)) ? path.join(job, plan.music) : null;
let grid = [];
if (musicFile) {
  const on = JSON.parse(execFileSync('python3', ['-I', path.join(root, 'tools/beats.py'), musicFile]).toString());
  const iv = on.slice(1).map((x, i) => x - on[i]).sort((a, b) => a - b);
  const period = iv[Math.floor(iv.length / 2)];
  const ph = on.map((x) => ((x % period) + period) % period).sort((a, b) => a - b)[Math.floor(on.length / 2)];
  for (let b = ph - (plan.musicStart ?? 0); b < dur + 1; b += period) if (b > 0) grid.push(+b.toFixed(3));
  console.log(`MUSIQUE : tempo ${(60 / period).toFixed(1)} BPM (un temps toutes les ${period.toFixed(3)} s)`);
}
const beatIn = (lo, hi) => grid.filter((b) => b >= lo && b <= hi);
// une coupe sur la voix glisse sur le temps le plus proche, au plus 0,22 s plus tôt et jamais après le mot
const snapVoice = (t) => { const c = beatIn(t - 0.22, t + 0.06); return c.length ? c.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a)) : t; };
const nextBeat = (t) => grid.find((b) => b >= t) ?? t;

// ── DÉCOUPAGE DYNAMIQUE (comme les références) : mot sur la photo → photo seule plein cadre → mot…
// un changement d'image toutes les ~1,25 s (3 temps), jamais plus de ~1,7 s sans coupe
const STEP = grid.length > 2 ? (grid[1] - grid[0]) * 3 : 1.25;
let rnd = 7;
const rand = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
const cuts = [];
const finalText = (w) => (w.count !== undefined ? w.text.replace('#', Math.round(w.count).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ')) : w.text);
shots.forEach((s, si) => {
  const base = {layout: s.layout, img: s.img, img2: s.img2, focus: s.focus, zoom: s.zoom, silhouette: s.silhouette, grid: s.grid};
  let alt = 0;
  s.words.forEach((w, wi) => {
    let a = wi === 0 && si === 0 ? 0 : snapVoice(w.t);
    const b = wi + 1 < s.words.length ? s.words[wi + 1].t : s.end;
    const push = (c) => cuts.push(c);
    push({...base, t: a, words: [{...w, t: a}], flash: wi === 0 && si > 0});
    if (s.clip && s.clip.t >= w.t && s.clip.t < b) { push({...base, t: snapVoice(s.clip.t), words: [], clip: s.clip}); return; }
    const lock = Math.max(a + 0.75, (w.strike ?? 0) + 0.45, (w.box ?? 0) + 0.55, w.count !== undefined ? a + 1.25 : 0);
    let t = nextBeat(lock);
    const reprise = {...w, glitch: false, count: undefined, text: finalText(w)};
    const last = si === shots.length - 1; // la question finale reste à l'écran jusqu'au bout
    while (!last && b - t >= 0.7) {
      const pieceEnd = b - t > STEP * 1.6 ? nextBeat(t + STEP) : b;
      if (s.img && s.layout !== 'grid') {
        // plan de coupe : la photo seule, plein cadre, détail recadré qui bouge
        const im = alt % 2 === 1 && s.img2 ? s.img2 : s.img; alt++;
        push({layout: 'full', img: im, t, words: [], focus: `${Math.round(20 + rand() * 60)}% ${Math.round(10 + rand() * 50)}%`, zoomFrom: 1.35 + rand() * 0.2, zoomTo: 1.6 + rand() * 0.25, pan: (rand() - 0.5) * 220});
      } else {
        // carton texte : saut de cadre (le mot revient plus gros)
        push({...base, t, words: [{...reprise, t, size: Math.round((w.size ?? 220) * 1.18)}], punch: true});
      }
      t = pieceEnd;
      if (b - t >= 0.7 && s.img && s.layout !== 'grid') { push({...base, t, words: [{...reprise, t}]}); t = nextBeat(t + STEP); }
    }
  });
});
cuts.sort((x, y) => x.t - y.t);
for (let i = cuts.length - 1; i > 0; i--) if (cuts[i].t - cuts[i - 1].t < 0.3) cuts.splice(i - 1, 1); // pas de coupe trop courte
cuts.forEach((c, i) => { c.end = i + 1 < cuts.length ? cuts[i + 1].t : dur; });
const beats = grid;
console.log(`MONTAGE : ${shots.length} plans → ${cuts.length} coupes (une toutes les ${(dur / cuts.length).toFixed(2)} s)`);
const music = musicFile ? (fs.copyFileSync(musicFile, path.join(pub, 'musique.mp3')), `dossier/${name}/musique.mp3`) : undefined;
const sb = {audio: `dossier/${name}/voix.mp3`, music, musicVolume: plan.musicVolume, musicStart: plan.musicStart ?? 0, beats, duration: dur, shots: cuts, dir: name};
fs.writeFileSync(path.join(job, 'storyboard.json'), JSON.stringify(sb, null, 1));
// contrôle : plans trop courts / trop longs
cuts.forEach((s, i) => { const d = s.end - s.t; if (d > 1.9) console.log(`RYTHME coupe ${i + 1} (${s.t.toFixed(1)} s) : ${d.toFixed(1)} s sans changement`); });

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
