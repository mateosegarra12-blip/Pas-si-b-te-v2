// Usage : node scripts/render.mjs <storyboard.json> <words.json> <sortie.mp4> [--still=secondes]
// Style « argent » (storyboard avec style: 'argent') : le 2e fichier est captions.json (texte exact recalé, tools/align_script.py)
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {lint} from './lint.mjs';

const [sbPath, wordsPath, out, ...rest] = process.argv.slice(2);
const opts = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
const ARGENT = sb.style === 'argent';
if (ARGENT) sb.captions = JSON.parse(fs.readFileSync(wordsPath, 'utf8'));
else sb.words = JSON.parse(fs.readFileSync(wordsPath, 'utf8'));
if (opts.still === undefined && !ARGENT) {
  const warnings = lint(sb, sb.words);
  console.log(warnings.length ? 'CONTRÔLE RÉALISATION :\n' + warnings.join('\n') : 'CONTRÔLE RÉALISATION : rien à signaler');
}
const browserExecutable = process.env.CHROME_PATH || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';

const root = path.resolve(import.meta.dirname, '..');
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.tsx'), publicDir: path.join(root, 'public')});
const inputProps = {sb};
const composition = await selectComposition({serveUrl, id: ARGENT ? 'Argent' : 'Episode', inputProps, browserExecutable});

if (opts.still !== undefined) {
  const times = String(opts.still).split(',').map(Number);
  for (const s of times) {
    const o = out.replace(/\.png$/, '') + `_${s.toFixed(2)}.png`;
    await renderStill({serveUrl, composition, output: o, frame: Math.round(s * 30), inputProps, browserExecutable, scale: Number(opts.scale ?? 0.5)});
    console.log('image', o);
  }
} else {
  const t0 = Date.now();
  if (!opts['repair-only']) await renderMedia({
    serveUrl, composition, outputLocation: out, codec: 'h264', audioCodec: 'aac', inputProps, browserExecutable,
    crf: 18, pixelFormat: 'yuv420p', concurrency: Number(opts.conc ?? 4),
    chromiumOptions: {gl: opts.gl ?? 'swiftshader'},
    ...(opts.frames ? {frameRange: opts.frames.split('-').map(Number)} : {}),
    onProgress: ({progress}) => { if (Math.round(progress * 100) % 20 === 0) process.stdout.write(`\r${Math.round(progress * 100)}%`); },
  });
  console.log(`\nvidéo ${out} en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  // contrôle qualité : images isolées anormales (bandes, damier, image intermédiaire fausse)
  // réparation automatique : chaque image fautive est recalculée seule puis remise en place
  const qaPy = path.join(root, 'tools/qa_glitch.py');
  // dynamisme réel de l'image (hors sous-titres)
  try {
    const r = JSON.parse(execFileSync('python3', ['-I', path.join(root, 'tools/qa_rhythm.py'), out]).toString());
    console.log(`RYTHME : mouvement ${r.pct_temps_en_mouvement} % du temps, plus longue immobilité ${r.plus_longue_immobilite_s} s, secondes avec changement marqué ${r.secondes_avec_changement_marque_pct} %`);
    if (r.plus_longue_immobilite_s > 1) console.log('ATTENTION : image quasi immobile plus d\'une seconde');
  } catch {}
  for (let pass = 0; pass < 3; pass++) {
    const bad = JSON.parse(execFileSync('python3', ['-I', qaPy, out, '--json']).toString());
    if (!bad.length) { console.log('QA : aucune image suspecte'); break; }
    console.log(`QA : réparation des images ${bad.join(', ')}`);
    const tmp = out.replace(/\.mp4$/, '');
    const ins = [], chain = [];
    for (const [k, n] of bad.entries()) {
      const png = `${tmp}_fix${n}.png`;
      await renderStill({serveUrl, composition, output: png, frame: n, inputProps, browserExecutable, chromiumOptions: {gl: opts.gl ?? 'swiftshader'}});
      ins.push('-i', png);
      chain.push(`[${k === 0 ? '0:v' : 'v' + k}][${k + 1}:v]overlay=enable='eq(n\\,${n})'[v${k + 1}]`);
    }
    const fixed = `${tmp}_fixed.mp4`;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', out, ...ins, '-filter_complex', chain.join(';'), '-map', `[v${bad.length}]`, '-map', '0:a', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'copy', fixed]);
    fs.renameSync(fixed, out);
    for (const n of bad) fs.rmSync(`${tmp}_fix${n}.png`, {force: true});
  }
}
