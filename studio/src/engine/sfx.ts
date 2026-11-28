// ===================================================================
// V2.9 — Sound design automatique
// Chaque événement visible déclenche un bruitage adapté (variantes tournantes, volumes bas) :
//  transition whip / push / zoomthrough -> whoosh ; coupe -> rien (ou tic discret sur 1 coupe / 3)
//  tampon VRAI/FAUX -> impact fort ; sursaut / saut -> rebond ; chute / bascule -> coup sourd
//  punch / secousse -> impact léger ; apparition d'un objet -> pop ; mot-clé « impact » -> scintillement
// Garde-fous : 1 bruitage max par 0,18 s, densité limitée, la narration reste prioritaire.
// Le storyboard peut couper (sfx: false) ou ajouter des sons (sfx: [{at, name, vol}]).
// ===================================================================
import {toSec} from './anim';
import type {Storyboard} from './types';

export type SfxEvent = {t: number; name: string; vol: number};

const VARIANTS: Record<string, string[]> = {
  whoosh: ['whoosh_1', 'whoosh_2', 'whoosh_3'],
  impact: ['impact_1', 'impact_2'],
  pop: ['pop_1', 'pop_2', 'pop_3'],
  boing: ['boing_1'],
  sparkle: ['sparkle_1'],
  thud: ['thud_1'],
  tick: ['tick_1'],
};
export const SFX_LEN: Record<string, number> = {whoosh_1: 0.38, whoosh_2: 0.3, whoosh_3: 0.48, impact_1: 0.4, impact_2: 0.35, pop_1: 0.14, pop_2: 0.12, pop_3: 0.16, boing_1: 0.55, sparkle_1: 0.45, thud_1: 0.35, tick_1: 0.05};

// priorité en cas de conflit (le plus fort l'emporte)
const PRIO: Record<string, number> = {impact: 5, thud: 4, boing: 4, whoosh: 3, sparkle: 2, pop: 1, tick: 0};

export const planSfx = (sb: Storyboard): SfxEvent[] => {
  if ((sb as any).sfx === false) return [];
  const w = sb.words;
  const raw: {t: number; kind: string; vol: number}[] = [];
  sb.shots.forEach((shot: any, i) => {
    const tr = shot.transition ?? 'cut';
    if (i > 0) {
      if (tr === 'whip' || tr === 'whipL' || tr === 'whipUp') raw.push({t: shot.start - 0.12, kind: 'whoosh', vol: 0.32});
      else if (tr === 'push' || tr === 'punch' || tr === 'reveal') raw.push({t: shot.start - 0.05, kind: 'whoosh', vol: 0.22});
      else if (tr === 'zoomthrough') raw.push({t: shot.start - 0.4, kind: 'whoosh', vol: 0.3});
      else if (i % 3 === 0) raw.push({t: shot.start, kind: 'tick', vol: 0.18});
    }
    const cam = shot.camera ?? {};
    for (const p of cam.punches ?? []) raw.push({t: toSec(p, w), kind: 'impact', vol: 0.2});
    for (const p of cam.shakes ?? []) raw.push({t: toSec(p, w), kind: 'impact', vol: 0.24});
    for (const tt of shot.titles ?? (shot.title ? [shot.title] : [])) if (tt.impact) raw.push({t: toSec(tt.at ?? shot.start, w) + 0.35, kind: 'sparkle', vol: 0.16});
    for (const e of shot.elements) {
      if (e.type === 'stamp') raw.push({t: toSec(e.enter, w) + 0.06, kind: 'impact', vol: 0.42});
      else if (e.enter !== undefined && (e.enterFx ?? 'pop') === 'pop' && !['split', 'flow', 'label'].includes(e.type) && toSec(e.enter, w) > shot.start + 0.15)
        raw.push({t: toSec(e.enter, w), kind: 'pop', vol: 0.14});
      else if (e.enterFx === 'drop') raw.push({t: toSec(e.enter, w) + 0.25, kind: 'thud', vol: 0.22});
      for (const f of e.fx ?? []) {
        if (f.type === 'take' || f.type === 'jump') raw.push({t: toSec(f.at, w), kind: 'boing', vol: 0.2});
        if (f.type === 'stumble' || f.type === 'tipover') raw.push({t: toSec(f.at, w) + 0.25, kind: 'thud', vol: 0.3});
      }
      for (const m of e.moves ?? []) {
        if (m.style === 'fall' || m.style === 'throw') {
          raw.push({t: toSec(m.at, w), kind: 'whoosh', vol: 0.16});
          raw.push({t: toSec(m.at, w) + (m.dur ?? 0.8) * 0.75, kind: 'thud', vol: 0.3});
        }
        if (m.style === 'dash') raw.push({t: toSec(m.at, w), kind: 'whoosh', vol: 0.14});
      }
    }
  });
  for (const x of (sb as any).sfxExtra ?? []) raw.push({t: toSec(x.at, w), kind: x.name, vol: x.vol ?? 0.25});
  raw.sort((a, b) => a.t - b.t || PRIO[b.kind] - PRIO[a.kind]);
  // garde-fous : espacement minimal et densité limitée (max 3 sons par seconde glissante)
  const kept: {t: number; kind: string; vol: number}[] = [];
  for (const r of raw) {
    if (r.t < 0 || r.t > sb.duration) continue;
    const last = kept[kept.length - 1];
    if (last && r.t - last.t < 0.18) {
      if (PRIO[r.kind] > PRIO[last.kind]) kept[kept.length - 1] = r;
      continue;
    }
    if (kept.filter((k) => r.t - k.t < 1).length >= 3 && PRIO[r.kind] < 3) continue;
    kept.push(r);
  }
  const used: Record<string, number> = {};
  return kept.map((r) => {
    const v = VARIANTS[r.kind] ?? [r.kind];
    const n = (used[r.kind] = (used[r.kind] ?? -1) + 1);
    // volume maître : les bruitages restent nettement sous la voix (≈ -8 dB au plus fort)
    return {t: r.t, name: v[n % v.length], vol: +(r.vol * 0.4).toFixed(3)};
  });
};
