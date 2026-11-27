// Contrôle de réalisation (avant rendu) : rythme, cadrage, lisibilité, conflits.
// Usage : node scripts/lint.mjs <storyboard.json> <words.json>   (appelé aussi par render.mjs)
import fs from 'node:fs';

const W = 1080, H = 1920;
const ACTOR_H = {human: 560, octopus: 660, spider: 300, microbe: 190, mosquito: 320, jellyfish: 420};
const ACTORS = new Set(Object.keys(ACTOR_H));

export const lint = (sb, words) => {
  const T = (t, d = 0) => (t === undefined ? d : typeof t === 'number' ? t : (words[Math.min(t.w, words.length - 1)]?.s ?? 0) + (t.d ?? 0));
  const out = [];
  const warn = (shot, msg) => out.push(`[${shot.start.toFixed(1)}–${shot.end.toFixed(1)} s] ${msg}`);
  let concept = 0;
  sb.shots.forEach((shot, si) => {
    if (shot.bg?.type === 'concept') concept++;
    // 1. rythme : événements visuels
    const ev = [shot.start];
    for (const e of shot.elements) {
      if (e.enter !== undefined) ev.push(T(e.enter));
      for (const k of e.keys ?? []) ev.push(T(k.at));
      for (const m of e.moves ?? []) { ev.push(T(m.at)); ev.push(T(m.at) + (m.dur ?? 0.8)); }
      for (const f of e.fx ?? []) if (f.type !== 'beat') ev.push(T(f.at));
      if (e.orbit) ev.push(T(e.orbit.from ?? shot.start));
    }
    for (const k of shot.camera?.keys ?? []) ev.push(T(k.at));
    for (const p of [...(shot.camera?.punches ?? []), ...(shot.camera?.shakes ?? [])]) ev.push(T(p));
    for (const t of shot.titles ?? []) ev.push(T(t.at));
    ev.push(shot.end);
    const sorted = ev.filter((v) => v >= shot.start - 0.01 && v <= shot.end + 0.01).sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i++) {
      const gap = sorted[i] - sorted[i - 1];
      if (gap > 4) warn(shot, `rien ne change pendant ${gap.toFixed(1)} s (à partir de ${sorted[i - 1].toFixed(1)} s)`);
    }
    // 2-5. cadrage au début du plan (caméra de départ)
    const cam = {x: 540, y: 960, zoom: 1, ...(shot.camera?.start ?? {})};
    const toScreen = (x, y) => ({x: (x - cam.x) * cam.zoom + W / 2, y: (y - cam.y) * cam.zoom + H / 2});
    for (const e of shot.elements) {
      if (!ACTORS.has(e.type) || e.attach) continue;
      if (e.enter !== undefined && T(e.enter) > shot.start + 0.3) continue;
      if ((e.moves ?? []).length && T(e.moves[0].at) <= shot.start + 0.05) continue;
      const h = ACTOR_H[e.type] * (e.scale ?? 1) * cam.zoom;
      const rotated = Math.abs(e.rot ?? 0) > 45;
      const p = toScreen(e.x, e.y);
      const top = rotated ? p.y - h * 0.3 : p.y - h, bottom = p.y;
      const half = rotated ? h * 0.55 : h * 0.4;
      if (h < H * 0.13 && !e.small) warn(shot, `${e.id ?? e.type} trop petit à l'écran (${Math.round((h / H) * 100)} % de la hauteur)`);
      const vis = p.x + half > 0 && p.x - half < W && bottom > 0 && top < H;
      if (vis && !e.allowClip && (p.x - half < -20 || p.x + half > W + 20)) warn(shot, `${e.id ?? e.type} coupé sur le côté`);
      const title = (shot.titles?.length || shot.title) && !rotated;
      if (title && vis && top < 540 && top > 200 && p.x > 120 && p.x < 960) warn(shot, `${e.id ?? e.type} touche la zone du titre`);
      const faceY = rotated ? p.y : p.y - h * 0.72;
      if (vis && faceY > 1280 && faceY < 1400 && !e.allowClip) warn(shot, `visage de ${e.id ?? e.type} sous les sous-titres`);
    }
  });
  if (concept / sb.shots.length > 0.4) out.push(`trop de fonds abstraits (${concept}/${sb.shots.length} plans) : préférer des décors réels`);
  for (let i = 1; i < sb.shots.length; i++) {
    const a = sb.shots[i - 1], b = sb.shots[i];
    if (a.bg?.type === 'concept' && b.bg?.type === 'concept' && a.bg.mood === b.bg.mood) out.push(`[${b.start.toFixed(1)} s] deux fonds abstraits identiques à la suite`);
  }
  return out;
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const sb = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const words = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  const r = lint(sb, words);
  console.log(r.length ? r.join('\n') : 'Réalisation : aucun problème détecté');
}
