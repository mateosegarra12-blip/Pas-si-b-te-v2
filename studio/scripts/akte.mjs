// Montage style AKTE en une commande.
// node scripts/akte.mjs <nom> <voix.mp3> <script.txt> [--story=story.json] [--still=0,3.5,10] [--out=fichier.mp4]
// 1. copie la voix, 2. transcription + calage sur le texte exact, 3. rendu + contrôles.
// Le storyboard (jobs/akte/<nom>/story.json) liste les plans : {"at": "phrase de la voix", "scene": "...", ...}
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const [name, voice, script, ...rest] = process.argv.slice(2);
const opts = Object.fromEntries(rest.map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const root = path.resolve(import.meta.dirname, '..');
// pays : 'de' (Allemagne, par défaut) ou 'uk' (Angleterre, via scripts/case.mjs)
const country = opts.country ?? 'de';
const series = country === 'uk' ? 'case' : 'akte';
const job = path.join(root, 'jobs', series, name);
const pub = path.join(root, 'public/jobs', series, name);
fs.mkdirSync(job, {recursive: true}); fs.mkdirSync(pub, {recursive: true});
if (voice && path.resolve(voice) !== path.join(job, 'voix.mp3')) fs.copyFileSync(voice, path.join(job, 'voix.mp3'));
if (script && path.resolve(script) !== path.join(job, 'script.txt')) fs.copyFileSync(script, path.join(job, 'script.txt'));
fs.copyFileSync(path.join(job, 'voix.mp3'), path.join(pub, 'voix.mp3'));
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(job, 'voix.mp3')]).toString());

// transcription (une seule fois par voix)
// une transcription par voix (empreinte du fichier) : une nouvelle voix est toujours retranscrite
const hash = (await import('node:crypto')).createHash('md5').update(fs.readFileSync(path.join(job, 'voix.mp3'))).digest('hex').slice(0, 10);
const wh = opts.approx ? '/nonexistent' : path.join(job, `whisper_${hash}.json`);
if (!opts.approx && !fs.existsSync(wh)) {
  try {
    const txt = fs.readFileSync(path.join(job, 'script.txt'), 'utf8').slice(0, 220);
    execFileSync('python3', ['-I', path.join(root, 'tools/transcribe.py'), path.join(job, 'voix.mp3'), wh, opts.lang ?? (country === 'uk' ? 'en' : 'de'), txt], {stdio: 'inherit'});
  } catch { console.log('ATTENTION : transcription impossible, calage approximatif'); }
}
execFileSync('python3', ['-I', path.join(root, 'tools/akte_align.py'), wh, path.join(job, 'script.txt'), path.join(job, 'words.json'), String(dur)], {stdio: 'inherit'});

const storyPath = opts.story ?? path.join(job, 'story.json');
if (!fs.existsSync(storyPath)) { console.log(`Storyboard manquant : ${storyPath}`); process.exit(1); }
const story = JSON.parse(fs.readFileSync(storyPath, 'utf8'));
// vraies photos : tout fichier de jobs/<série>/<nom>/img/ est copié et utilisable par son nom ("img": "photo1.jpg")
const imgDir = path.join(job, 'img');
if (fs.existsSync(imgDir)) { fs.mkdirSync(path.join(pub, 'img'), {recursive: true}); for (const f of fs.readdirSync(imgDir)) fs.copyFileSync(path.join(imgDir, f), path.join(pub, 'img', f)); }
story.imgBase = `jobs/${series}/${name}/img/`;
// visage automatique : une photo img/portrait.(jpg|png|webp) remplace toutes les silhouettes des Polaroids (moments où l'on dit le nom)
const portrait = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).find((f) => /^portrait\.(jpe?g|png|webp)$/i.test(f)) : undefined;
if (portrait) for (const sh of story.shots) for (const it of (sh.scene === 'photos' ? sh.items ?? [] : [])) if (!it.img && ['sil', 'woman'].includes(it.kind)) it.img = portrait;
if (portrait) console.log(`visage réel : ${portrait} placé dans les Polaroids`);
// début de vidéo différent à chaque vidéo (TikTok pénalise les débuts identiques) : toujours la roulette sur la carte, animée autrement ;
// chaque nouvelle vidéo prend la variante suivante ; une vidéo déjà montée garde la sienne ; "intro" dans story.json force un choix
{
  const INTROS = ['roulette', 'scan', 'pins', 'loupe', 'whip'];
  const f = path.join(root, 'jobs', series, '_intros.json');
  const used = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {order: [], by: {}};
  if (opts.intro) story.intro = opts.intro;
  if (!story.intro) story.intro = used.by[name];
  if (!story.intro) {
    const last = used.order.length ? used.by[used.order[used.order.length - 1]] : 'roulette';
    story.intro = INTROS[(INTROS.indexOf(last) + 1) % INTROS.length];
  }
  if (!opts.still && used.by[name] !== story.intro) { used.by[name] = story.intro; used.order = [...used.order.filter((x) => x !== name), name]; fs.writeFileSync(f, JSON.stringify(used, null, 1)); }
  console.log(`début de vidéo : ${story.intro}`);
}
{
  // texte de la miniature : la dernière vraie question du script (hors « Und du? / And you? »)
  const sent = fs.readFileSync(path.join(job, 'script.txt'), 'utf8').replace(/\n/g, ' ').split(/(?<=[.!?])\s+/).map((l) => l.trim());
  const q = sent.reverse().find((l) => /\?$/.test(l) && !/^(und du|and you)\b/i.test(l) && l.split(' ').length >= 3);
  if (q) story.thumbText = q;
}
story.name = name; story.country = country; story.audio = `jobs/${series}/${name}/voix.mp3`; story.voiceDur = dur;
story.words = JSON.parse(fs.readFileSync(path.join(job, 'words.json'), 'utf8'));

// contrôle : chaque phrase d'ancrage doit exister dans la voix, dans l'ordre
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '');
const ws = story.words.map((w) => norm(w.w));
let cur = 0, prevT = -1, bad = 0;
for (const s of story.shots) {
  if (!s.at) continue;
  const toks = s.at.split(/\s+/).map(norm).filter(Boolean);
  let f = -1;
  for (let i = cur; i < ws.length && f < 0; i++) if (toks.every((t, k) => ws[i + k] === t || (k === toks.length - 1 && ws[i + k]?.startsWith(t)))) f = i;
  if (f < 0) { console.log(`ERREUR ancrage introuvable : « ${s.at} »`); bad++; continue; }
  const t = story.words[f].s;
  if (prevT >= 0 && t - prevT > 4.2) console.log(`ATTENTION plan long (${(t - prevT).toFixed(1)} s) avant « ${s.at} »`);
  prevT = t; cur = f + 1;
}
if (bad) process.exit(1);

// plan trop court (< 0,6 s, la voix va plus vite que prévu) : fusionné avec le plan suivant,
// qui démarre alors à sa place — jamais d'image « flash » illisible
{
  const at = [];
  let c = 0;
  for (const s of story.shots) {
    if (!s.at) { at.push(null); continue; }
    const toks = s.at.split(/\s+/).map(norm).filter(Boolean);
    let f = -1;
    for (let i = c; i < ws.length && f < 0; i++) if (toks.every((t, k) => ws[i + k] === t || (k === toks.length - 1 && ws[i + k]?.startsWith(t)))) f = i;
    at.push(story.words[f].s); c = f + 1;
  }
  for (let i = story.shots.length - 2; i >= 0; i--) {
    if (at[i] == null || at[i + 1] == null || story.shots[i + 1].scene === 'outro') continue;
    if (at[i + 1] - at[i] < 0.6) {
      console.log(`plan trop court (${(at[i + 1] - at[i]).toFixed(1)} s) « ${story.shots[i].at} » : fusionné avec le suivant`);
      story.shots[i + 1].at = story.shots[i].at;
      story.shots.splice(i, 1); at.splice(i, 1);
    }
  }
}

const browserExecutable = process.env.CHROME_PATH || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.tsx'), publicDir: path.join(root, 'public')});
// --intro3d=<sortie.mp4> --until=<s> : seulement le début (tirage au sort), sans sous-titres ni son, pour la version 3D
if (opts.intro3d) story.noCaptions = true;
const inputProps = {story};
const composition = await selectComposition({serveUrl, id: 'Akte', inputProps, browserExecutable});
const out = opts.out ?? path.join(root, 'out', `${series}_${name}.mp4`);
fs.mkdirSync(path.dirname(out), {recursive: true});
if (opts.intro3d) {
  const n = Math.round(Number(opts.until ?? 4) * 30);
  await renderMedia({serveUrl, composition, outputLocation: opts.intro3d, codec: 'h264', muted: true, inputProps, browserExecutable, crf: 16, pixelFormat: 'yuv420p', frameRange: [0, n - 1], concurrency: Number(opts.conc ?? 4)});
  console.log('intro 3D', opts.intro3d, n, 'images'); process.exit(0);
}
if (opts.still) {
  for (const s of opts.still.split(',').map(Number)) {
    const o = out.replace(/\.mp4$/, `_${s.toFixed(2)}.png`);
    await renderStill({serveUrl, composition, output: o, frame: Math.min(composition.durationInFrames - 1, Math.round(s * 30)), inputProps, browserExecutable, scale: Number(opts.scale ?? 0.5)});
    console.log('image', o);
  }
} else {
  const t0 = Date.now();
  await renderMedia({serveUrl, composition, outputLocation: out, codec: 'h264', audioCodec: 'aac', inputProps, browserExecutable, crf: 18, pixelFormat: 'yuv420p', concurrency: Number(opts.conc ?? 4),
    onProgress: ({progress}) => { const p = Math.round(progress * 100); if (p % 10 === 0) process.stdout.write(`\r${p}%`); }});
  // volume final au standard TikTok (-14 LUFS), sans toucher à l'image
  const tmp = out.replace(/\.mp4$/, '_tmp.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', out, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', tmp]);
  fs.renameSync(tmp, out);
  console.log(`\nvidéo ${out} en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  try {
    const r = JSON.parse(execFileSync('python3', ['-I', path.join(root, 'tools/qa_rhythm.py'), out]).toString());
    console.log(`RYTHME : mouvement ${r.pct_temps_en_mouvement} % du temps, plus longue immobilité ${r.plus_longue_immobilite_s} s`);
  } catch {}
}
// miniature automatique à mettre en couverture sur le compte
if (!opts.still || opts.thumb) {
  const tc = await selectComposition({serveUrl, id: 'AkteThumb', inputProps, browserExecutable});
  const tout = (opts.out ?? path.join(root, 'out', `${series}_${name}.mp4`)).replace(/\.mp4$/, '_miniature.png');
  await renderStill({serveUrl, composition: tc, output: tout, frame: 0, inputProps, browserExecutable, scale: 1});
  console.log('miniature', tout);
}
