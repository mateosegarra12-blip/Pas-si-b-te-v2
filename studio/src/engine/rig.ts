// Système d'animation V2.1 : poses à clés avec anticipation et dépassement,
// déplacements avec allure (marche, saut, vol, nage), mouvements secondaires,
// points d'ancrage pour faire interagir les éléments entre eux.
import {FPS} from '../brand';
import {toSec} from './anim';
import type {Element, Word} from './types';

export type Params = Record<string, any>;

// Courbe « anticipation + dépassement » : recule un peu, part, dépasse, se pose.
const anticip = (t: number, s: number) => t * t * ((s + 1) * t - s);
const overs = (t: number, s: number) => t * t * ((s + 1) * t + s);
export const antOver = (p: number, tension = 1.2) => {
  const s = tension * 1.5;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return p < 0.5 ? 0.5 * anticip(p * 2, s) : 0.5 * (overs(p * 2 - 2, s) + 2);
};
export const easeInOut = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOutBack = (p: number) => {
  const c1 = 1.5, c3 = c1 + 1;
  return p >= 1 ? 1 : 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};

// ---------- Poses ----------
export const poseAt = (el: Element, words: Word[], t: number, defaults: Params, normalize?: (p: Params) => Params): Params => {
  const norm = normalize ?? ((p: Params) => p);
  const base = norm({...defaults, ...(el.pose ?? {})});
  const keys = (el.keys ?? [])
    .map((k: any) => ({at: toSec(k.at, words), dur: k.dur ?? 0.32, pose: norm({...k.pose}), ease: k.ease ?? 'snap'}))
    .sort((a: any, b: any) => a.at - b.at);
  const out: Params = {...base};
  const prev: Params = {...base};
  for (const k of keys) {
    for (const [name, val] of Object.entries(k.pose)) {
      const from = prev[name];
      prev[name] = val;
      if (t < k.at) continue;
      const p = Math.min(1, (t - k.at) / k.dur);
      if (typeof val === 'number' && typeof from === 'number') {
        const e = k.ease === 'smooth' ? easeInOut(p) : antOver(p);
        out[name] = from + (val - from) * e;
      } else {
        out[name] = p > 0.12 ? val : from;
      }
    }
  }
  return out;
};

// ---------- Déplacements ----------
export type Moved = {x: number; y: number; dir: number; moving: number; phase: number; style: string; lift: number; spin: number; landT: number | null};

// Styles : walk, run, hop, crawl, fly, swim, dash, arc, slide,
//          fall (chute avec gravité + rebond à l'impact), throw (lancer en cloche + rebond)
export const positionAt = (el: Element, words: Word[], t: number): Moved => {
  let x = el.x, y = el.y, dir = el.facing ?? 1, moving = 0, phase = 0, style = 'idle', lift = 0, spin = 0;
  let landT: number | null = null;
  for (const m of el.moves ?? []) {
    const t0 = toSec(m.at, words);
    const dur = m.dur ?? 0.8;
    const tx = m.to?.x ?? x, ty = m.to?.y ?? y;
    if (t < t0) break;
    const p = Math.min(1, (t - t0) / dur);
    const st = m.style ?? 'walk';
    if (tx !== x && m.face !== false && st !== 'fall' && st !== 'throw') dir = tx > x ? 1 : -1;
    if (m.face === 'left') dir = -1;
    if (m.face === 'right') dir = 1;
    if (st === 'fall' || st === 'throw') {
      // trajectoire physique : vol jusqu'à 75 % de la durée, puis petit rebond amorti
      const k = Math.min(1, p / 0.75);
      const nx = x + (tx - x) * (st === 'throw' ? k : Math.min(1, k * 1.0));
      const apex = st === 'throw' ? (m.height ?? 260) : 0;
      let ny = y + (ty - y) * (st === 'throw' ? k : k * k) - apex * 4 * k * (1 - k);
      if (p > 0.75) {
        const q = (p - 0.75) / 0.25;
        const bh = Math.min(70, Math.abs(ty - y) * 0.08) * (m.bounce ?? 1);
        ny = ty - Math.sin(q * Math.PI) * bh;
      }
      spin = (m.spin ?? 0) * Math.min(1, k);
      landT = t0 + dur * 0.75;
      if (p < 1) return {x: nx, y: ny, dir, moving: 1, phase: 0, style: st, lift: 0, spin, landT};
      x = tx; y = ty;
      continue;
    }
    const e = st === 'dash' ? easeOutBack(p) : easeInOut(p);
    const nx = x + (tx - x) * e;
    let ny = y + (ty - y) * e;
    if (p < 1) {
      moving = Math.sin(Math.min(1, p * 1.15) * Math.PI) ** 0.5;
      style = st;
      phase = (t - t0) * (st === 'walk' || st === 'crawl' ? 2.4 : st === 'run' ? 3.8 : st === 'fly' ? 1.4 : 1);
      if (st === 'hop') {
        const hops = m.hops ?? Math.max(1, Math.round(dur * 2.2));
        const hp = (p * hops) % 1;
        lift = Math.sin(hp * Math.PI) * (m.height ?? 60);
      } else if (st === 'fly') {
        ny += Math.sin(p * Math.PI * 2 * (m.loops ?? 1)) * (m.wobble ?? 50);
      } else if (st === 'arc') {
        lift = Math.sin(p * Math.PI) * (m.height ?? 160);
      } else if (st === 'run') {
        lift = Math.abs(Math.sin(phase * Math.PI * 2)) * 14;
      }
    }
    x = p >= 1 ? tx : nx;
    y = p >= 1 ? ty : ny;
    if (p < 1) return {x, y, dir, moving, phase, style, lift, spin, landT};
  }
  return {x, y, dir, moving, phase, style, lift, spin, landT};
};

// orbite (insecte autour d'une lampe, électron, planète...)
export const orbitAt = (el: Element, words: Word[], t: number, x: number, y: number) => {
  const o = el.orbit;
  if (!o) return {x, y, dir: 0};
  const t0 = toSec(o.from ?? 0, words), t1 = o.until !== undefined ? toSec(o.until, words) : Infinity;
  if (t < t0 || t > t1) return {x, y, dir: 0};
  const a = (t - t0) * (o.speed ?? 3) + (o.phase ?? 0);
  return {x: o.cx + Math.cos(a) * o.rx, y: o.cy + Math.sin(a) * o.ry, dir: -Math.sin(a) >= 0 ? 1 : -1};
};

// vitesse (pour l'inclinaison et l'inertie)
export const velocityAt = (el: Element, words: Word[], t: number, lag = 0) => {
  const dt = 2 / FPS;
  const a = positionAt(el, words, t - lag - dt), b = positionAt(el, words, t - lag);
  return {vx: (b.x - a.x) / dt, vy: (b.y - a.y) / dt};
};
