// Logo de la série : node scripts/jesus_logo.mjs → out/logo_jesus_*.png (1080×1080)
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition} from '@remotion/renderer'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), exe = process.env.CHROME_PATH || fs.globSync('/opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell')[0];
const serveUrl = await bundle({entryPoint: path.join(root, 'src/jesus/index.tsx'), publicDir: path.join(root, 'public')});
await Promise.all(['tuerkis', 'koralle', 'keiner'].map(async (fond) => { const b = {serveUrl, inputProps: {fond}, browserExecutable: exe, chromiumOptions: {gl: 'swiftshader'}}; await renderStill({...b, composition: await selectComposition({...b, id: 'Logo'}), imageFormat: 'png', output: path.join(root, 'out', `logo_jesus_${fond === 'keiner' ? 'transparent' : fond}.png`)}); }));
