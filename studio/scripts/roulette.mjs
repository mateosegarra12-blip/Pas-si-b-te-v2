// Usage : node scripts/roulette.mjs <nom> [--still=1,5,20]
// Langue : allemand, ou français si le dossier finit par « -fr » (ou "lang": "fr" dans story.json).
// jobs/roulette/<nom>/ : voix.mp3, story.json (mise en scène), script.txt ; words.json est créé tout seul s'il manque.
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
import {SPRACHEN, lang} from '../src/roulette/sprachen.mjs';
const root = path.resolve(import.meta.dirname, '..'), [name, ...rest] = process.argv.slice(2), opt = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const dir = path.join(root, 'jobs/roulette', name), F = (f) => path.join(dir, f), pub = path.join(root, 'public/roulette');
const J = JSON.parse(fs.readFileSync(F('story.json'), 'utf8')), sp = J.tempo ?? 1.1; J.lang = lang(J, name); J.stil = Number(opt.stil ?? J.stil ?? 3); // 3 = style actuel (bande d'origine, petites touches), 2 = grande roue « Rouli », 1 = tout premier look
 const L = SPRACHEN[J.lang]; if (!L) throw new Error(`Langue inconnue : ${J.lang}`);
if (J.art) J.frage ??= L.fragen[J.art]; // art : koerper, phobie, ohne (rien = maladie)
for (const k of ['stop', 'ende', 'endTag', 'endTagAb', 'endFrage', 'frage']) J[k] ??= L[k];
J.rad = J.rad.map((r) => { const x = typeof r === 'string' ? [r, L.rad[r]] : r; if (!x[1]) throw new Error(`Nom manquant (${J.lang}) pour ${x[0]} dans sprachen.mjs`); return x; }); if (L.rad[J.treffer]) J.treffer = L.rad[J.treffer];
if (!fs.existsSync(F('words.json'))) { // minutage automatique de la voix, puis texte exact du script
  const py = (f, ...a) => execFileSync('python3', ['-I', path.join(root, 'tools', f), ...a], {stdio: 'inherit'}), txt = fs.existsSync(F('script.txt')), raw = F(txt ? 'entendu.json' : 'words.json');
  py('transcribe.py', F('voix.mp3'), raw, J.lang, L.prompt); if (txt) { py('align_script.py', raw, F('script.txt'), F('words.json')); fs.rmSync(raw); }
}
const W = JSON.parse(fs.readFileSync(F('words.json'), 'utf8')).map((w) => ({w: w.w, s: w.s / sp, e: w.e / sp}));
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}. ]/gu, '').replace(/\.(?!\.\.)/g, (m, i, a) => (a.includes('...') ? m : ''));
const plain = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const find = (a, from = 0, to = 1e9) => { // début du (des) mot(s) dans la fenêtre ; « ... » dans l'ancre = exige les points de suspension
  if (typeof a === 'number') return a; const q = a.split(' ');
  for (let i = 0; i < W.length; i++) if (W[i].s >= from - .02 && W[i].s < to && q.every((x, k) => W[i + k] && plain(W[i + k].w) === plain(x) && (!x.includes('...') || W[i + k].w.includes('...')))) return W[i].s;
  throw new Error(`Ancre introuvable dans la voix : « ${a} » (entre ${from.toFixed(1)} et ${to.toFixed(1)} s)`);
};
J.tStop = find(J.stop) ; J.tStart = find(J.start) - .08; J.tEnde = find(J.ende) - .08; J.t24 = W.find((w) => L.t24.includes(plain(w.w)))?.s ?? find(L.t24[0]);
let cur = 0; for (const s of J.szenen) { s.t0 = find(s.ab, cur) - .08; cur = s.t0 + .5; }
J.szenen.forEach((s, i) => { const b = s.t1 = J.szenen[i + 1]?.t0 ?? J.tEnde, a = s.t0; const g = (x) => find(x, a, b);
  if (s.raus) s.raus = g(s.raus);
  for (const d of s.dinge) { if (d.ab) d.ab = g(d.ab); for (const k of ['q', 'grow', 'riss', 'knubbel', 'sabber', 'schaum', 'herz', 'zitter']) if (Array.isArray(d[k])) { const x = g(d[k][0]); d[k] = [x, d[k][1].startsWith('+') ? x + Number(d[k][1]) : Math.max(x + .1, g(d[k][1]))]; } for (const k of ['mood', 'pose', 'kipp']) if (Array.isArray(d[k])) d[k] = d[k].map(([v, x]) => x ? [v, g(x)] : [v]); }
  for (const t of s.tags) t.ab = g(t.ab); });
J.endTagAb = find(J.endTagAb, J.tEnde); J.dauer = W.at(-1).e + .55;
// Rythme de la roulette relevé sur les vidéos de référence (secondes, vidéo « L'aphte », arrêt visuel à 6,8 s)
const REF = [.05, .15, .25, .33, .4, .5, .63, .73, .83, .93, 1.03, 1.13, 1.27, 1.4, 1.57, 1.73, 1.97, 2.2, 2.47, 2.73, 3.07, 3.43, 3.87, 4.37, 4.9, 5.5], k = (J.tStop - .25) / 6.1; // dernier cran juste avant l'arrêt
J.cross = REF.map((x) => +(x * k).toFixed(3)); J.crossEnde = Array.from({length: 40}, (_, i) => J.tEnde + .05 + i * .22).filter((x) => x < J.dauer);
// Sous-titres : 1 à 3 mots, coupés à la ponctuation
J.caps = []; let c = []; const flush = () => { if (c.length) J.caps.push({s: c[0].s, words: c}); c = []; };
W.forEach((w) => { if ([...c, w].map((x) => x.w).join(' ').length > 19) flush(); c.push(w); if (/[.,:;?!…]$/.test(w.w) || c.length === 3) flush(); }); flush();
J.caps.forEach((x, i) => { x.e = Math.min(J.caps[i + 1]?.s ?? J.dauer, x.words.at(-1).e + .5); });
// Bruitages : toc à chaque case, impact à l'arrêt, toc + souffle à chaque coupe, toc à chaque étiquette
const fx = [], add = (n, t) => fx.push([n, +Math.max(0, t).toFixed(3)]); let last = -1;
for (const x of [...J.cross, ...J.crossEnde]) if (x - last > .085) { add('tock', x); last = x; }
add('stopp', J.tStop); add('tock', J.t24); for (const s of J.szenen) { add('tock', s.t0); add('swoosh', s.t0); for (const t of s.tags) if (t.ab - s.t0 > .25) add('tock', t.ab); for (const d of s.dinge) if (d.ab && d.ab - s.t0 > .25 && !s.tags.some((t) => Math.abs(t.ab - d.ab) < .12)) add('tock', d.ab); }
add('tock', J.tEnde); add('swoosh', J.tEnde); add('tock', J.endTagAb); J.sfx = fx;
const gen = path.join(pub, 'jobs'); fs.mkdirSync(gen, {recursive: true}); const jf = path.join(gen, `${name}.json`), mixf = path.join(gen, `${name}.m4a`);
fs.writeFileSync(jf, JSON.stringify(J)); execFileSync('python3', ['-I', path.join(root, 'tools/roulette_mix.py'), jf, F('voix.mp3'), path.join(pub, 'sfx'), mixf], {stdio: 'inherit'});
for (const s of J.szenen) { const d = s.t1 - s.t0; if (d > 6.5) console.log(`ATTENTION scène « ${s.ab} » : ${d.toFixed(1)} s`); }
const tmpPub = fs.mkdtempSync('/tmp/roulette-'); fs.copyFileSync(mixf, path.join(tmpPub, 'mix.m4a')); J.audio = opt.still ? null : 'mix.m4a';
const browserExecutable = process.env.CHROME_PATH || ['/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', '/opt/pw-browsers/chromium'].find((x) => fs.existsSync(x));
const t0 = Date.now(), serveUrl = await bundle({entryPoint: path.join(root, 'src/index.tsx'), publicDir: tmpPub}), inputProps = {job: J};
const composition = await selectComposition({serveUrl, id: 'Roulette', inputProps, browserExecutable});
if (opt.still) await Promise.all(opt.still.split(',').map((s) => renderStill({serveUrl, composition, inputProps, browserExecutable, frame: Math.round(s * 30), scale: .3, output: path.join(opt.out ?? root + '/out', `s_${Number(s).toFixed(2).padStart(6, '0')}.png`)})));
else { const out = path.join(root, 'out', `${opt.als ?? name}.mp4`); await renderMedia({serveUrl, composition, inputProps, browserExecutable, codec: 'h264', audioCodec: 'aac', crf: 19, x264Preset: 'veryfast', pixelFormat: 'yuv420p', imageFormat: 'jpeg', jpegQuality: 92, concurrency: 4, frameRange: opt.bis ? [0, Math.round(opt.bis * 30)] : null, outputLocation: out}); console.log(`vidéo ${out} : ${J.dauer.toFixed(1)} s, faite en ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
console.log('coupes', J.szenen.map((s) => s.t0.toFixed(1)).join(' '), '| arrêt', J.tStop.toFixed(2), '| fin', J.dauer.toFixed(1)); fs.rmSync(tmpPub, {recursive: true, force: true});
