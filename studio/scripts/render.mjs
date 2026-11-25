// Usage : node scripts/render.mjs <storyboard.json> <words.json> <sortie.mp4> [--still=secondes]
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const [sbPath, wordsPath, out, ...rest] = process.argv.slice(2);
const opts = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
sb.words = JSON.parse(fs.readFileSync(wordsPath, 'utf8'));
const browserExecutable = process.env.CHROME_PATH || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';

const root = path.resolve(import.meta.dirname, '..');
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.tsx'), publicDir: path.join(root, 'public')});
const inputProps = {sb};
const composition = await selectComposition({serveUrl, id: 'Episode', inputProps, browserExecutable});

if (opts.still !== undefined) {
  const times = String(opts.still).split(',').map(Number);
  for (const s of times) {
    const o = out.replace(/\.png$/, '') + `_${s.toFixed(2)}.png`;
    await renderStill({serveUrl, composition, output: o, frame: Math.round(s * 30), inputProps, browserExecutable, scale: Number(opts.scale ?? 0.5)});
    console.log('image', o);
  }
} else {
  const t0 = Date.now();
  await renderMedia({
    serveUrl, composition, outputLocation: out, codec: 'h264', audioCodec: 'aac', inputProps, browserExecutable,
    crf: 18, pixelFormat: 'yuv420p', concurrency: Number(opts.conc ?? 4),
    chromiumOptions: {gl: opts.gl ?? 'swiftshader'},
    ...(opts.frames ? {frameRange: opts.frames.split('-').map(Number)} : {}),
    onProgress: ({progress}) => { if (Math.round(progress * 100) % 20 === 0) process.stdout.write(`\r${Math.round(progress * 100)}%`); },
  });
  console.log(`\nvidéo ${out} en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  // contrôle qualité : images isolées anormales (bandes, damier, image intermédiaire fausse)
  const qa = execFileSync('python3', ['-I', path.join(root, 'tools/qa_glitch.py'), out]).toString().trim();
  console.log('QA ' + qa);
  if (!qa.endsWith('[]')) console.log('ATTENTION : images suspectes, relancer avec --conc=1');
}
