// Contrôle de réalisation (avant rendu) : rythme, cadrage, lisibilité, conflits.
// Usage : node scripts/lint.mjs <storyboard.json> <words.json>   (appelé aussi par render.mjs)
import fs from 'node:fs';

const W = 1080, H = 1920;
const ACTOR_H = {human3: 820, human: 560, octopus: 660, spider: 300, microbe: 190, mosquito: 320, jellyfish: 420};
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
      if (gap > 3) warn(shot, `passage monotone : aucune action nouvelle pendant ${gap.toFixed(1)} s (à partir de ${sorted[i - 1].toFixed(1)} s) — la caméra automatique comble, mais une action serait meilleure`);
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
  // ---- V2.5 : cohérence spatiale, physique et continuité ----
  const WATER_SETS = new Set(['sea', 'shore', 'underwater', 'micro', 'concept']);
  const AQUATIC = new Set(['jellyfish', 'octopus']);
  const ground = (bg) => {
    switch (bg?.type) {
      case 'room': return bg.floorY ?? 1100;
      case 'beach': return bg.sandY ?? 1180;
      case 'shore': return (bg.shoreY ?? 760) - 40;
      case 'street': return (bg.floorY ?? 1150) - 40;
      case 'slum': return bg.floorY ?? 1180;
      case 'garden': return bg.floorY ?? 1120;
      case 'concept': return 1100;
      default: return null;
    }
  };
  const endPos = (e) => {
    const m = (e.moves ?? []).at(-1);
    return m?.to ? {x: m.to.x ?? e.x, y: m.to.y ?? e.y} : {x: e.x, y: e.y};
  };
  sb.shots.forEach((shot, si) => {
    const bg = shot.bg ?? {};
    const g = ground(bg);
    for (const e of shot.elements) {
      const who = e.id ?? e.type;
      if (AQUATIC.has(e.type) && !WATER_SETS.has(bg.type) && !e.dry && e.layer !== 'screen') warn(shot, `${who} (animal marin) hors de l'eau : utiliser un décor sea/shore/underwater`);
      if (e.type === 'water') warn(shot, `calque d'eau posé sur un décor terrestre : utiliser le décor 'sea' ou 'shore'`);
      if (e.type === 'human' || e.type === 'human3') {
        const swim = e.look?.swim || e.look?.outfit === 'lifeguard';
        const inSea = bg.type === 'sea' && e.y > (bg.surface ?? 1150);
        if (['room', 'street'].includes(bg.type) && swim) warn(shot, `${who} en maillot dans un décor ${bg.type}${bg.style ? ' ' + bg.style : ''}`);
        if ((inSea || bg.type === 'underwater') && !swim) warn(shot, `${who} habillé dans l'eau : tenue de bain attendue`);
        const treads = e.pose?.tread || (e.keys ?? []).some((k) => k.pose?.tread);
        if (inSea && !treads) warn(shot, `${who} dans l'eau sans posture de nage (pose.tread)`);
      }
      // contact avec le sol (personnages debout)
      const flying = (e.moves ?? []).some((m) => ['fly', 'throw', 'fall', 'swim'].includes(m.style)) || e.orbit || e.attach || e.air || Math.abs(e.rot ?? 0) > 30 || (e.pose?.thread ?? 0) > 0;
      if (g !== null && ['human', 'human3', 'spider', 'microbe'].includes(e.type) && !flying && e.layer !== 'screen') {
        if (e.y < g - 15) warn(shot, `${who} flotte au-dessus du sol (y ${e.y} < sol ${g})`);
      }
    }
    // continuité avec le plan précédent (même lieu)
    const prev = sb.shots[si - 1];
    if (prev && prev.bg?.type === bg.type && (prev.bg?.seed ?? 0) === (bg.seed ?? 0) && bg.type !== 'concept' && bg.type !== 'micro') {
      for (const e of shot.elements) {
        if (!e.id) continue;
        const pe = prev.elements.find((x) => x.id === e.id && x.type === e.type);
        if (!pe) continue;
        if (JSON.stringify(pe.look ?? {}) !== JSON.stringify(e.look ?? {})) warn(shot, `${e.id} change de tenue entre deux plans du même lieu`);
        const hadInjury = prev.elements.some((x) => x.attach?.startsWith(e.id + '.') && ['welts', 'flames', 'pain'].includes(x.type));
        const hasInjury = shot.elements.some((x) => x.attach?.startsWith(e.id + '.') && ['welts', 'flames', 'pain'].includes(x.type));
        if (hadInjury && !hasInjury && (shot.start - prev.end) < 0.1 && !e.healed) warn(shot, `${e.id} : la blessure disparaît d'un plan à l'autre`);
        const a = endPos(pe), b = (e.moves ?? []).length && T(e.moves[0].at) <= shot.start + 0.05 ? {x: e.x, y: e.y} : {x: e.x, y: e.y};
        if ((shot.transition ?? 'cut') === 'cut' && Math.hypot(a.x - b.x, a.y - b.y) > 380 && !e.allowJump) warn(shot, `${e.id} se téléporte (${Math.round(a.x)},${Math.round(a.y)} → ${b.x},${b.y})`);
      }
    }
  });
  // transitions répétitives
  for (let i = 3; i < sb.shots.length; i++) {
    const tr = (j) => sb.shots[j].transition ?? 'cut';
    if (tr(i) !== 'cut' && tr(i) === tr(i - 1) && tr(i) === tr(i - 2)) out.push(`[${sb.shots[i].start.toFixed(1)} s] trois transitions « ${tr(i)} » d'affilée`);
  }
  // plans trop longs pour TikTok
  for (const shot of sb.shots) if (shot.end - shot.start > 7 && shot.bg?.type !== 'micro') out.push(`[${shot.start.toFixed(1)}–${shot.end.toFixed(1)} s] plan de ${(shot.end - shot.start).toFixed(1)} s : envisager de le découper`);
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
