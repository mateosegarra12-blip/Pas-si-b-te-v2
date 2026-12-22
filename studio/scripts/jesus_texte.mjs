// Sépare le script en deux textes à coller dans ElevenLabs : node scripts/jesus_texte.mjs <nom>
import fs from 'node:fs'; import path from 'node:path';
const d = path.resolve(import.meta.dirname, '../jobs/jesus', process.argv[2]);
const L = fs.readFileSync(path.join(d, 'script.txt'), 'utf8').split('\n').map((l) => l.match(/^\s*([MJV])\s*:\s*(.+)/)).filter(Boolean);
for (const [n, w] of [['jonas', 'MV'], ['jesus', 'J']]) { const t = L.filter((m) => w.includes(m[1])).map((m) => m[2].trim()).join('\n\n'); fs.writeFileSync(path.join(d, `stimme_${n}.txt`), t + '\n'); console.log(`--- ${n} (${t.length} caractères)\n${t}\n`); }
