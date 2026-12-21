// Rend le portrait du perso et les logos (même tête que dans les vidéos) → docs/style-condamne/
//   node scripts/condamne_assets.mjs
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const docs = path.resolve(root, '..', 'docs', 'style-condamne');
const browserExecutable = process.env.CHROME_PATH || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.join(root, 'src/condamne/Root.tsx'), publicDir: path.join(root, 'public')});
for (const [id, out] of [['Perso', 'perso-toi.png'], ['LogoA', 'logo/logo_A.png'], ['LogoB', 'logo/logo_B.png']]) {
  const composition = await selectComposition({serveUrl, id, browserExecutable});
  await renderStill({serveUrl, composition, output: path.join(docs, out), frame: 0, browserExecutable});
  console.log(out);
}
