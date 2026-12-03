// Rend plusieurs vidéos « Classe sociale » EN MÊME TEMPS (ex. version française + allemande) :
//   node scripts/render-many.mjs jobs/a/spec.json out/a.mp4 jobs/b/spec.json out/b.mp4
// Chaque vidéo sort aussi en version TikTok compressée (< 30 Mo) : <sortie>_tiktok.mp4
import {spawn} from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
const args = process.argv.slice(2);
const pairs = [];
for (let i = 0; i + 1 < args.length; i += 2) pairs.push([args[i], args[i + 1]]);
const conc = Math.max(1, Math.floor(os.cpus().length / pairs.length));
const run = ([spec, out]) => new Promise((res) => {
  const p = spawn('node', [path.join(import.meta.dirname, 'render-classe.mjs'), spec, out, `--conc=${conc}`]);
  let last = '';
  const log = (d) => { for (const l of d.toString().split(/[\r\n]+/)) if (l.trim() && !/Memory|docker|lower amount/.test(l)) { if (!/^\d+%$/.test(l.trim()) || l.trim() !== last) console.log(`[${path.basename(out)}] ${l.trim()}`); last = l.trim(); } };
  p.stdout.on('data', log); p.stderr.on('data', log);
  p.on('close', (code) => res(code));
});
const codes = await Promise.all(pairs.map(run));
process.exit(codes.some((c) => c) ? 1 : 0);
