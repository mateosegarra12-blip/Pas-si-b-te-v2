// Rendu du style « Classe sociale »
// Usage : node scripts/render-classe.mjs <fiche.json> <sortie.mp4> [--still=0,2.5] [--scale=0.5]
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {lintClasse} from './lint-classe.mjs';

const [specPath, out, ...rest] = process.argv.slice(2);
const opts = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
if (spec.wordsFile) spec.words = JSON.parse(fs.readFileSync(path.resolve(path.dirname(specPath), spec.wordsFile), 'utf8'));
const warn = lintClasse(spec);
console.log(warn.length ? 'CONTRÔLE RÉALISATION :\n' + warn.join('\n') : 'CONTRÔLE RÉALISATION : rien à signaler');
const browserExecutable = process.env.CHROME_PATH || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const root = path.resolve(import.meta.dirname, '..');
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.tsx'), publicDir: path.join(root, 'public')});
const inputProps = {spec};
const composition = await selectComposition({serveUrl, id: 'Classe', inputProps, browserExecutable});
if (opts.still !== undefined) {
  for (const s of String(opts.still).split(',').map(Number)) {
    const o = out.replace(/\.png$/, '') + `_${s.toFixed(2)}.png`;
    await renderStill({serveUrl, composition, output: o, frame: Math.round(s * 30), inputProps, browserExecutable, scale: Number(opts.scale ?? 0.5)});
    console.log('image', o);
  }
} else {
  const t0 = Date.now();
  await renderMedia({
    serveUrl, composition, outputLocation: out, codec: 'h264', audioCodec: 'aac', inputProps, browserExecutable,
    crf: 18, pixelFormat: 'yuv420p', concurrency: Number(opts.conc ?? 4),
    onProgress: ({progress}) => { if (Math.round(progress * 100) % 20 === 0) process.stdout.write(`\r${Math.round(progress * 100)}%`); },
  });
  console.log(`\nvidéo ${out} en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  // version TikTok compressée (< 30 Mo) prête à envoyer
  const tk = out.replace(/\.mp4$/, '') + '_tiktok.mp4';
  for (const crf of [26, 28, 30, 32]) {   // on monte la compression jusqu'à passer sous 29,5 Mo
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', out, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-maxrate', '3M', '-bufsize', '6M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', tk]);
    if (fs.statSync(tk).size < 29.5e6) break;
  }
  console.log(`version TikTok : ${tk} (${(fs.statSync(tk).size / 1e6).toFixed(1)} Mo)`);
  // dynamisme comparé aux vidéos de référence (89-92 % de mouvement, immobilité max ~1 s)
  try {
    const r = JSON.parse(execFileSync('python3', ['-I', path.join(root, 'tools/qa_rhythm.py'), out]).toString());
    console.log(`RYTHME : mouvement ${r.pct_temps_en_mouvement} % (réf. ~90 %), plus longue immobilité ${r.plus_longue_immobilite_s} s, changements marqués ${r.secondes_avec_changement_marque_pct} % des secondes (réf. ~50 %)`);
  } catch {}
}
