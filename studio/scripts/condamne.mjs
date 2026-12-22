// Style « CONDAMNÉ » — UNE commande pour toute la vidéo :
//   node scripts/condamne.mjs <nom>                 (rendu complet → out/<nom>.mp4)
//   node scripts/condamne.mjs <nom> --still=0,3.5   (images de contrôle → out/<nom>_still_<t>.png)
// Le dossier jobs/<nom>/ contient : voix.mp3 (ou voix*.mp3), script.txt, plan.json. words.json et caps.json sont créés tout seuls.
// plan.json : chaque plan, repère, compteur et son est ancré sur un mot de la voix ("at": "florence") → timing exact automatique.
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const [name, ...rest] = process.argv.slice(2);
const opts = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const root = path.resolve(import.meta.dirname, '..');
const job = path.join(root, 'jobs', name);
const pub = path.join(root, 'public', 'condamne', name);
fs.mkdirSync(pub, {recursive: true});
fs.mkdirSync(path.join(root, 'out'), {recursive: true});

// 1. voix → mots horodatés → sous-titres (une seule fois)
const voice = fs.readdirSync(job).find((f) => /^voix.*\.(mp3|wav|m4a)$/i.test(f));
const wordsPath = path.join(job, 'words.json');
if (!fs.existsSync(wordsPath)) execFileSync('python3', ['-I', path.join(root, 'tools/transcribe.py'), path.join(job, voice), wordsPath, 'fr', ''], {stdio: 'inherit'});
const capsPath = path.join(job, 'caps.json');
execFileSync('python3', ['-I', path.join(root, 'tools/condamne_caps.py'), path.join(job, 'script.txt'), wordsPath, capsPath], {stdio: 'inherit'});
const plan = JSON.parse(fs.readFileSync(path.join(job, 'plan.json'), 'utf8'));
// CRI D'OUVERTURE (comme les refs) : 1,75 s de cri avant la voix, avec le nom du supplice à l'écran.
// La voix et tout le montage sont décalés d'autant. Depuis le 21/12 : PAS de cri par défaut, la vidéo démarre
// directement sur « Qu'est-ce que ça fait… ? » (avec un impact). "cri": 1..6 le remet si on le veut.
const criN = typeof plan.cri === 'number' ? plan.cri : 0;
const lead = criN ? 1.75 : 0;
const words = JSON.parse(fs.readFileSync(wordsPath, 'utf8')).map((w) => ({...w, s: w.s + lead, e: w.e + lead}));
const caps = JSON.parse(fs.readFileSync(capsPath, 'utf8')).map((c) => ({...c, t: c.t + lead, end: c.end + lead, wt: (c.wt ?? []).map((x) => x + lead)}));
// titre affiché pendant le cri : désactivé par défaut (le cri seul + l'image font le hook) ; "showTitle": true pour le remettre
if (lead && plan.title && plan.showTitle) {
  const tw = plan.title.toUpperCase().split(/\s+/);
  caps.unshift({t: 0, end: lead, words: tw, red: tw.length === 1 ? [0] : tw.map((_, i) => i).slice(Math.max(1, tw.length - (plan.titleRed ?? Math.ceil(tw.length / 2))))});
}
// FIN EN BOUCLE (automatique) : si la vidéo fait moins de "minDur" s (61 par défaut), on recolle la question du hook
// à la fin (« Qu'est-ce que ça fait… ? ») sur l'image du hook : la vidéo dure ≥ 61 s et boucle sur son début.
const minDur = plan.minDur ?? 61;
const lastEnd = words[words.length - 1].e;
const qi = words.findIndex((w) => w.w.includes('?'));
const hookEnd = qi >= 0 ? words[qi].e - lead + 0.12 : null;
const loop = plan.loop !== false && hookEnd && lastEnd + (plan.tail ?? 0.7) < minDur ? {at: +(lastEnd - lead + 0.45).toFixed(3), len: +hookEnd.toFixed(3)} : null;
// voix mise au niveau des refs (fort et régulier)
const voiceFilter = 'acompressor=threshold=-24dB:ratio=3:attack=5:release=120,loudnorm=I=-12:TP=-1:LRA=7';
if (loop) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(job, voice), '-filter_complex',
    `[0:a]asplit[a][b];[b]atrim=0:${loop.len},asetpts=PTS-STARTPTS[h];[a]apad,atrim=0:${loop.at},asetpts=PTS-STARTPTS[m];[m][h]concat=n=2:v=0:a=1,${voiceFilter}`,
    '-ar', '44100', path.join(pub, 'voix.mp3')]);
} else {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(job, voice), '-af', voiceFilter, '-ar', '44100', path.join(pub, 'voix.mp3')]);
}

// 2. ancrage du plan sur la voix
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
const toks = [];
words.forEach((w) => norm(w.w).forEach((t) => toks.push({t, s: w.s, e: w.e})));
const find = (at, from) => {
  const q = norm(String(at));
  for (let i = from; i < toks.length; i++) if (q.every((x, k) => toks[i + k] && toks[i + k].t.startsWith(x))) return i;
  throw new Error(`Ancre introuvable dans la voix : « ${at} » (après ${toks[from]?.s ?? '?'} s)`);
};
let dur = +(words[words.length - 1].e + (plan.tail ?? 0.7)).toFixed(2);
let cursor = 0;
const shots = plan.shots.map((s, n) => {
  let t = 0;
  if (n > 0) { cursor = find(s.at, cursor); t = Math.max(0, toks[cursor].s - 0.06); }
  const start = cursor;
  const m = {};
  for (const [k, at] of Object.entries(s.marks ?? {})) m[k] = toks[find(at, start)].s - t;
  return {scene: s.scene, t: +t.toFixed(3), m};
});
shots.forEach((s, i) => { s.end = i + 1 < shots.length ? shots[i + 1].t : dur; });
// contrôle : plans trop courts
shots.forEach((s) => { if (s.end - s.t < 1.2) console.log(`ATTENTION plan court : ${s.scene} ${(s.end - s.t).toFixed(2)} s`); });

let c2 = 0;
const counters = (plan.counters ?? []).map((c) => {
  c2 = find(c.at, c2);
  return {t: toks[c2].s - 0.03, pre: c.pre ?? '', num: c.num ?? '', post: c.post ?? '', y: c.y, size: c.size, until: c.until};
});
counters.forEach((c, i) => {
  const nextShot = shots.find((s) => s.t > c.t + 0.05);
  const next = counters[i + 1];
  let end = Math.min(nextShot ? nextShot.t : dur, next ? next.t : dur);
  if (c.until) end = Math.min(end, toks[find(c.until, 0)].s);
  c.end = end;
  delete c.until;
});

if (loop) {
  const L = loop.at + lead; // début de la boucle dans la vidéo
  for (const c of caps) c.end = Math.min(c.end, L);
  for (const c of caps.filter((c) => c.t < loop.len + lead)) caps.push({...c, t: c.t + loop.at, end: Math.min(c.end, loop.len + lead) + loop.at, wt: (c.wt ?? []).map((x) => x + loop.at)});
  caps.sort((a, b) => a.t - b.t);
  shots.push({scene: plan.loopScene ?? plan.shots[0].scene, t: +L.toFixed(3), m: {}, hook: true});
  dur = +Math.max(minDur + 0.05, L + loop.len + 0.5).toFixed(2);
  shots.forEach((s, i) => { s.end = i + 1 < shots.length ? shots[i + 1].t : dur; });
  counters.forEach((c) => { c.end = Math.min(c.end, L); });
  console.log(`Fin en boucle : question du hook recollée à ${L.toFixed(2)} s → ${dur} s`);
}

// 3. sons : impact au début, whoosh sur les coupes marquées, impacts sur les repères demandés
fs.mkdirSync(path.join(root, 'public', 'sfx'), {recursive: true});
const sfx = criN ? [{t: 0, file: `sfx/cris/cri_${criN}.wav`, vol: 1}] : [{t: 0, file: 'sfx/impact_1.wav', vol: 0.7}];
if (loop) sfx.push({t: loop.at + lead, file: 'sfx/impact_1.wav', vol: 0.7});
let c3 = 0;
for (const s of plan.sfx ?? []) { c3 = find(s.at, c3); sfx.push({t: Math.max(0, toks[c3].s - (s.pre ?? 0.05)), file: `sfx/${s.file}`, vol: s.vol ?? 0.45}); }
for (const c of counters) sfx.push({t: c.t, file: 'sfx/thud_1.wav', vol: 0.35});

const sb = {audio: `condamne/${name}/voix.mp3`, voiceAt: lead, duration: dur, shots, caps, counters, sfx};
fs.writeFileSync(path.join(job, 'storyboard.json'), JSON.stringify(sb, null, 1));
console.log(`${shots.length} plans, ${caps.length} sous-titres, ${counters.length} compteurs, durée ${dur} s`);

// 4. rendu
const serveUrl = await bundle({entryPoint: path.join(root, 'src/condamne/Root.tsx'), publicDir: path.join(root, 'public')});
const browserExecutable = process.env.CHROME_PATH || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const comp = await selectComposition({serveUrl, id: 'Condamne', inputProps: {sb}, browserExecutable});
if (opts.still) {
  for (const s of opts.still.split(',')) {
    const output = path.join(root, 'out', `${name}_still_${s}.png`);
    await renderStill({composition: comp, serveUrl, output, frame: Math.round(+s * 30), inputProps: {sb}, browserExecutable, scale: Number(opts.scale ?? 0.5)});
    console.log(output);
  }
} else {
  const output = path.join(root, 'out', opts.until ? `${name}_debut.mp4` : `${name}.mp4`);
  await renderMedia({composition: comp, serveUrl, codec: 'h264', outputLocation: output, inputProps: {sb}, browserExecutable, crf: 18, frameRange: opts.until ? [0, Math.round(+opts.until * 30) - 1] : null, concurrency: opts.conc ? +opts.conc : null,
    onProgress: ({progress}) => { const p = Math.round(progress * 100); if (p % 10 === 0 && p !== globalThis.__p) { globalThis.__p = p; console.log(`${p} %`); } }});
  console.log(output);
}
