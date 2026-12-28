// Pépin & Plouf — une seule commande :  node scripts/duo.mjs <nom> [--langues fr,en,de] [--apercu] [--image 3.2]
import { build } from 'esbuild'; import { createRequire } from 'module'; import { spawn, spawnSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
let chromium; try { ({ chromium } = await import('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const RAC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), A = process.argv.slice(2), nom = A[0];
const opt = (n, d) => { const i = A.indexOf('--'+n); return i < 0 ? d : (A[i+1] && !A[i+1].startsWith('--') ? A[i+1] : true); };
const job = path.join(RAC, 'jobs/duo', nom || ''); if (!nom || !fs.existsSync(job+'/histoire.js')) { console.error('Histoire introuvable : jobs/duo/'+nom+'/histoire.js'); process.exit(1); }
const FPS = 30, tmp = path.join(RAC, 'out/duo', nom); fs.mkdirSync(tmp, { recursive: true });
const t0 = Date.now(), js = tmp+'/page.js', log = m => console.log(`[${((Date.now()-t0)/1000).toFixed(0)}s] ${m}`);
await build({ entryPoints: [RAC+'/src/duo/moteur.js'], bundle: true, format: 'iife', outfile: js, alias: { histoire: job+'/histoire.js' }, nodePaths: [RAC+'/node_modules'], logLevel: 'error' });
const ouvre = async ech => { const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] }); const p = await b.newPage(); p.on('pageerror', e => { console.error('ERREUR', e.message); process.exit(1); }); await p.setContent('<body></body>'); await p.addScriptTag({ path: js }); const d = await p.evaluate(e => init(e), ech); return { b, p, d }; };
const img = (p, t, q) => p.evaluate(([t, q]) => rendu(t, q), [t, q]).then(s => Buffer.from(s.slice(23), 'base64'));
const ff = a => { const r = spawnSync('ffmpeg', ['-y','-v','error',...a], { stdio: 'inherit' }); if (r.status) process.exit(1); };

if (opt('image')) { // quelques images de contrôle, côte à côte
  const ts = String(opt('image')).split(',').map(Number), { b, p } = await ouvre(.5); let i = 0;
  for (const t of ts) fs.writeFileSync(`${tmp}/img-${i++}.jpg`, await img(p, t, .9)); await b.close();
  const cols = Math.min(6, i); ff(['-i', `${tmp}/img-%d.jpg`, '-frames:v','1','-vf', `scale=360:-1,tile=${cols}x${Math.ceil(i/cols)}`, `${tmp}/controle.jpg`]); log('contrôle : '+tmp+'/controle.jpg'); process.exit(0);
}
const apercu = !!opt('apercu'), ech = apercu ? .5 : 1, N = +opt('proc', 4);
const un = await ouvre(ech), infos = await un.p.evaluate(() => infos()), total = Math.round(un.d*FPS);
if (!opt('son')) {
  const lots = Array.from({ length: N }, (_, i) => [Math.round(total*i/N), Math.round(total*(i+1)/N)]); let fait = 0;
  await Promise.all(lots.map(async ([a, z], n) => {
    const { b, p } = n ? await ouvre(ech) : un; const f = spawn('ffmpeg', ['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','13','-pix_fmt','yuv420p','-threads','1',`${tmp}/lot-${n}.mp4`], { stdio: ['pipe','inherit','inherit'] });
    for (let i = a; i < z; i++) { if (!f.stdin.write(await img(p, i/FPS, .94))) await new Promise(r => f.stdin.once('drain', r)); if (++fait % 90 === 0) log(`${fait}/${total} images`); }
    f.stdin.end(); await new Promise(r => f.on('close', r)); if (n) await b.close();
  }));
  fs.writeFileSync(tmp+'/lots.txt', lots.map((_, i) => `file 'lot-${i}.mp4'`).join('\n')); ff(['-f','concat','-safe','0','-i',tmp+'/lots.txt','-c','copy',tmp+'/brut.mp4']);
}
// ---- son : musique + bruitages placés par l'histoire ----
// voix de Pépin et Plouf jouées plus graves : ton pince-sans-rire
const GRAVE = { hum: .7, ooh: .72, oh: .7, rire: .72, panique: .78, chirp: .72 };
const SFX = RAC+'/public/duo/sfx/', ent = [], fil = []; let d = 0, n = 0;
for (const pl of infos.plans) { for (const [t, s, v=1, r=1] of pl.son) { const f = ['.mp3','.wav'].map(e => SFX+s+e).find(fs.existsSync); if (!f) { console.error('Bruitage manquant : '+s); process.exit(1); } ent.push('-i', f); fil.push(`[${n}]aresample=44100,asetrate=${Math.round(44100*r*(GRAVE[s] ?? 1))},aresample=44100,aformat=channel_layouts=stereo,volume=${v},adelay=${Math.round((d+t)*1000)}:all=1[s${n}]`); n++; } d += pl.duree; }
ent.push('-stream_loop','-1','-i', SFX+'musique'+(fs.existsSync(SFX+'musique.mp3') ? '.mp3' : '.wav'));
fil.push(`[${n}]aresample=44100,aformat=channel_layouts=stereo,volume=${infos.musique?.volume ?? .3}[mu]`, Array.from({ length: n }, (_, i) => `[s${i}]`).join('')+`amix=inputs=${n}:normalize=0:duration=longest,asplit[fx][cle]`, `[mu][cle]sidechaincompress=threshold=.08:ratio=4:attack=8:release=180[m2]`, `[m2][fx]amix=inputs=2:normalize=0:duration=first,atrim=0:${d},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=44100[out]`);
ff([...ent,'-filter_complex',fil.join(';'),'-map','[out]','-t',d,'-c:a','pcm_s16le',tmp+'/son.wav']); log('son mixé');
// ---- titres (une vidéo par langue, sans recalculer les images) ----
const police = fs.readFileSync(RAC+'/node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff2').toString('base64');
const encodes = [], ffa = a => new Promise((ok, ko) => spawn('ffmpeg', ['-y','-v','error',...a], { stdio: 'inherit' }).on('close', c => c ? ko(Error('ffmpeg '+c)) : ok()));
const tp = await un.b.newPage({ viewport: { width: 1080, height: 300 } });
for (const lg of String(opt('langues','fr,en,de')).split(',')) {
  const mots = infos.titres[lg]; if (!mots) continue; const args = ['-i',tmp+'/brut.mp4','-i',tmp+'/son.wav'], actifs = [...new Set(infos.plans.map(p => p.actif))]; let v = `[0]scale=1080:1920[v0]`, c = 0;
  for (const a of actifs) {
    await tp.setContent(`<style>@font-face{font-family:B;src:url(data:font/woff2;base64,${police});font-weight:800}body{margin:0;width:1080px;height:300px;display:flex;align-items:center;justify-content:center;gap:34px;font:800 54px B;color:#fff;-webkit-text-stroke:13px #000;paint-order:stroke fill;white-space:nowrap;background:transparent}b{font-weight:800;color:#ffd23f;font-size:62px}</style><div id=z style="display:flex;align-items:center;gap:46px;word-spacing:0">${mots.map((m, i) => i === a ? `<b>${m}</b>` : `<span>${m}</span>`).join('')}</div>`);
    await tp.evaluate(async () => { await document.fonts.load('800 64px B'); await document.fonts.ready; const w = z.scrollWidth; if (w > 980) z.style.zoom = 980/w; });
    const f = `${tmp}/titre-${lg}-${a}.png`; await tp.screenshot({ path: f, omitBackground: true }); args.push('-i', f);
    let q = 0; const quand = infos.plans.map(p => { const r = p.actif === a ? `between(t,${q.toFixed(3)},${(q+p.duree-.001).toFixed(3)})` : ''; q += p.duree; return r; }).filter(Boolean).join('+');
    v += `;[v${c}][${c+2}]overlay=0:95:enable='${quand}'[v${c+1}]`; c++;
  }
  const out = `${job}/video-${lg}.mp4`; encodes.push(ffa([...args,'-filter_complex',v,'-map',`[v${c}]`,'-map','1','-c:v','libx264','-preset','fast','-crf',apercu?'24':'18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',out]).then(() => log('terminé : '+out)));
}
await Promise.all(encodes); await un.b.close();
