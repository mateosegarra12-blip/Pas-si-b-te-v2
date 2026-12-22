// Usage : node scripts/profil.mjs → out/profil_1.png, _2, _3
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition} from '@remotion/renderer'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), pub = fs.mkdtempSync('/tmp/profil-');
const browserExecutable = process.env.CHROME_PATH || ['/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', '/opt/pw-browsers/chromium'].find((x) => fs.existsSync(x));
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.tsx'), publicDir: pub});
await Promise.all([1, 2, 3].map(async (v) => { const inputProps = {v}, composition = await selectComposition({serveUrl, id: 'Profil', inputProps, browserExecutable}); await renderStill({serveUrl, composition, inputProps, browserExecutable, output: path.join(root, `out/profil_${v}.png`)}); }));
fs.rmSync(pub, {recursive: true, force: true});
