import {spring, interpolate, Easing} from 'remotion';
import {FPS} from '../brand';
import type {T, Word, Action} from './types';

export const toSec = (t: T | undefined, words: Word[], fallback = 0): number => {
  if (t === undefined) return fallback;
  if (typeof t === 'number') return t;
  const w = words[Math.min(t.w, words.length - 1)];
  return (w ? w.s : 0) + (t.d ?? 0);
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = Easing.bezier(0.33, 0, 0.2, 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Pop élastique : 0 -> 1 avec dépassement
export const pop = (frame: number, startF: number, stiffness = 210, damping = 11) =>
  frame < startF ? 0 : spring({frame: frame - startF, fps: FPS, config: {stiffness, damping, mass: 0.55}});

// Calcul des transformations dues aux actions (rebond, battement, secousse...)
export type Xf = {dx: number; dy: number; sx: number; sy: number; rot: number};
export const applyActions = (actions: Action[] | undefined, words: Word[], frame: number): Xf => {
  const x: Xf = {dx: 0, dy: 0, sx: 1, sy: 1, rot: 0};
  if (!actions) return x;
  for (const a of actions) {
    const f0 = Math.round(toSec(a.at, words) * FPS);
    const f = frame - f0;
    if (f < 0) continue;
    switch (a.type) {
      case 'bounce': {
        // anticipation (écrasement) -> saut étiré -> atterrissage
        const h = a.height ?? 70;
        if (f < 24) {
          const sq = interpolate(f, [0, 4, 10, 18, 21, 24], [1, 0.84, 1.1, 1.0, 0.92, 1], {extrapolateRight: 'clamp'});
          x.sy *= sq;
          x.sx *= 2 - sq;
          x.dy -= f > 4 && f < 19 ? Math.sin(((f - 4) / 15) * Math.PI) * h : 0;
        }
        break;
      }
      case 'pulse': {
        const n = a.count ?? 1;
        const per = a.period ?? 10;
        if (f < n * per) {
          const p = (f % per) / per;
          const s = 1 + Math.sin(p * Math.PI) * (a.amount ?? 0.22);
          x.sx *= s;
          x.sy *= s;
        }
        break;
      }
      case 'beat': {
        // battement continu (cœur), qui peut s'arrêter (until)
        if (a.until !== undefined && frame >= Math.round(toSec(a.until, words) * FPS)) break;
        const per = a.period ?? 16;
        const p = (f % per) / per;
        const s = 1 + (p < 0.18 ? Math.sin((p / 0.18) * Math.PI) * 0.16 : p < 0.36 ? Math.sin(((p - 0.18) / 0.18) * Math.PI) * 0.08 : 0);
        x.sx *= s;
        x.sy *= s;
        break;
      }
      case 'shake': {
        const d = a.dur ?? 12;
        if (f < d) x.rot += Math.sin(f * 1.9) * (a.amount ?? 8) * (1 - f / d);
        break;
      }
      case 'take': {
        // réaction de surprise cartoon : écrasement, étirement + saut, retombée
        if (f < 22) {
          const sq = interpolate(f, [0, 3, 8, 14, 18, 22], [1, 0.78, 1.2, 0.94, 1.03, 1], {extrapolateRight: 'clamp'});
          x.sy *= sq;
          x.sx *= 2 - sq;
          x.dy -= f > 3 && f < 16 ? Math.sin(((f - 3) / 13) * Math.PI) * (a.height ?? 80) : 0;
          x.rot += f > 3 && f < 18 ? Math.sin(f * 2.2) * 4 : 0;
        }
        break;
      }
      case 'flinch': {
        if (f < 14) {
          x.dx -= Math.sin((f / 14) * Math.PI) * (a.amount ?? 30);
          x.rot -= Math.sin((f / 14) * Math.PI) * 6;
        }
        break;
      }
      case 'tipover': {
        // bascule (chute, évanouissement) : pivote depuis les pieds et reste au sol
        const d = a.dur ?? 10;
        const k = Math.min(1, f / d);
        const e = k < 1 ? 1 - Math.pow(1 - k, 3) : 1;
        const bounce = f > d && f < d + 8 ? Math.sin(((f - d) / 8) * Math.PI) * 4 : 0;
        x.rot += (a.deg ?? 85) * e - Math.sign(a.deg ?? 85) * bounce;
        break;
      }
      case 'stretch': {
        if (f < 12) {
          const k = Math.sin((f / 12) * Math.PI) * (1 - f / 12);
          x.sx *= 1 + 0.35 * k;
          x.sy *= 1 - 0.25 * k;
        }
        break;
      }
      case 'stumble': {
        if (f < 18) {
          x.rot += Math.sin((f / 18) * Math.PI) * (a.deg ?? 22);
          x.dx += Math.sin((f / 18) * Math.PI) * (a.amount ?? 30);
        }
        break;
      }
      case 'nod': {
        if (f < 16) x.rot += Math.sin((f / 16) * Math.PI * 2) * 5;
        break;
      }
      case 'jump': {
        const d = a.dur ?? 14;
        if (f < d) x.dy -= Math.sin((f / d) * Math.PI) * (a.height ?? 40);
        break;
      }
      case 'move': {
        const d = (a.dur ?? 0.6) * FPS;
        const p = ease(clamp01(f / d));
        x.dx += (a.dx ?? 0) * p;
        x.dy += (a.dy ?? 0) * p;
        break;
      }
      case 'tilt': {
        const d = (a.dur ?? 0.4) * FPS;
        x.rot += (a.deg ?? 10) * ease(clamp01(f / d));
        break;
      }
    }
  }
  return x;
};

// renvoie l'état (pose/expression) actif à un instant : dernière action "set" passée
export const activeState = (actions: Action[] | undefined, words: Word[], frame: number, key: string, initial: any) => {
  let v = initial;
  let best = -1;
  for (const a of actions ?? []) {
    if (a.type !== 'set' || a[key] === undefined) continue;
    const f0 = Math.round(toSec(a.at, words) * FPS);
    if (f0 <= frame && f0 >= best) {
      best = f0;
      v = a[key];
    }
  }
  return v;
};
