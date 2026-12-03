// ===================================================================
// V2.9 — Réalisateur caméra automatique (couche additive, tous les plans)
// 1. Profil de mouvement de fond, choisi par plan (jamais deux fois de suite le même) :
//    push (avancée lente), pull (recul révélateur), driftL/driftR (travelling latéral),
//    rise/sink (mouvement vertical), arc (travelling + zoom), breathe (respiration ample)
// 2. Punch-in automatique + micro-secousse sur les événements forts (sursaut, saut, tampon, chute)
// 3. Recadrages de relance : si rien ne se passe pendant > 1,6 s, petit recadrage doux
// 4. Micro-mouvement « caméra à l'épaule » à très faible amplitude (l'image n'est jamais figée)
// Le storyboard peut désactiver (camera.auto = false) ou forcer un profil (camera.profile).
// ===================================================================
import {FPS} from '../brand';
import {toSec} from './anim';
import type {Shot, Word} from './types';
import {isCrayon} from './look';

export type CamOffset = {dx: number; dy: number; zoom: number; shx: number; shy: number};

const hash = (n: number) => {
  let h = Math.floor(n * 1000) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
};
const PROFILES = ['push', 'driftL', 'pull', 'rise', 'arc', 'driftR', 'push', 'sink', 'breathe'];
const ease = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOut = (p: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);

// bruit doux (somme de sinus incommensurables)
const noise = (t: number, s: number) => Math.sin(t * 0.71 + s) * 0.6 + Math.sin(t * 1.37 + s * 2.1) * 0.3 + Math.sin(t * 2.53 + s * 0.7) * 0.1;

const STRONG = new Set(['take', 'jump', 'stumble', 'tipover', 'bounce']);

export const beatsOf = (shot: Shot, words: Word[]) => {
  const strong: number[] = [];
  const all: number[] = [shot.start];
  for (const e of shot.elements as any[]) {
    if (e.enter !== undefined) {
      const t = toSec(e.enter, words);
      all.push(t);
      if (e.type === 'stamp') strong.push(t);
    }
    for (const f of e.fx ?? []) {
      if (f.type === 'beat') continue;
      const t = toSec(f.at, words);
      all.push(t);
      if (STRONG.has(f.type)) strong.push(t);
    }
    for (const k of e.keys ?? []) all.push(toSec(k.at, words));
    for (const m of e.moves ?? []) {
      const t = toSec(m.at, words);
      all.push(t, t + (m.dur ?? 0.8));
      if (m.style === 'fall' || m.style === 'throw') strong.push(t + (m.dur ?? 0.8) * 0.75);
    }
  }
  const cam: any = (shot as any).camera ?? {};
  for (const k of cam.keys ?? []) all.push(toSec(k.at, words));
  for (const p of [...(cam.punches ?? []), ...(cam.shakes ?? [])]) all.push(toSec(p, words));
  for (const t of (shot as any).titles ?? []) all.push(toSec(t.at, words));
  all.push(shot.end);
  const inShot = (t: number) => t >= shot.start - 0.01 && t <= shot.end + 0.01;
  return {strong: strong.filter(inShot).sort((a, b) => a - b), all: all.filter(inShot).sort((a, b) => a - b)};
};

export const directorOffset = (shot: Shot, idx: number, words: Word[], t: number, frame: number): CamOffset => {
  const cam: any = (shot as any).camera ?? {};
  const out: CamOffset = {dx: 0, dy: 0, zoom: 1, shx: 0, shy: 0};
  if (cam.auto === false) return out;
  const dur = Math.max(0.3, shot.end - shot.start);
  const k = ease((t - shot.start) / dur);
  const amp = cam.autoAmp ?? (isCrayon() ? 0.45 : 1); // références : caméra posée, la vie vient du trait et des objets
  const isMicro = (shot.bg as any)?.type === 'micro';

  // 1. profil de fond (varié d'un plan à l'autre)
  const prof = cam.profile ?? PROFILES[(hash(shot.start + idx * 7.3) + idx) % PROFILES.length];
  const Z = 0.09 * amp, X = 56 * amp, Y = 48 * amp;
  switch (prof) {
    case 'push': out.zoom *= 1 + Z * k; break;
    case 'pull': out.zoom *= 1 + Z * (1 - k); break;
    case 'driftL': out.dx += X * (0.5 - k) * 2; out.zoom *= 1 + Z * 0.4; break;
    case 'driftR': out.dx -= X * (0.5 - k) * 2; out.zoom *= 1 + Z * 0.4; break;
    case 'rise': out.dy += Y * (0.5 - k) * 2; out.zoom *= 1 + Z * 0.5 * k; break;
    case 'sink': out.dy -= Y * (0.5 - k) * 2; out.zoom *= 1 + Z * 0.5 * k; break;
    case 'arc': out.dx += X * Math.sin(k * Math.PI) * 0.8; out.zoom *= 1 + Z * k; break;
    case 'breathe': out.zoom *= 1 + Z * 0.6 * Math.sin(k * Math.PI); break;
  }
  if (isMicro) out.zoom *= 1 + 0.05 * amp * k; // plongée continue dans les vues microscopiques

  const {strong, all} = beatsOf(shot, words);
  // 2. punch-in + micro-secousse sur les événements forts
  for (const s of strong) {
    const f = frame - Math.round(s * FPS);
    if (f >= 0 && f < 16) {
      const env = f < 3 ? f / 3 : 1 - (f - 3) / 13;
      out.zoom *= 1 + 0.06 * amp * Math.max(0, env);
      const a = Math.max(0, 1 - f / 10) * 10 * amp;
      out.shx += Math.sin(f * 2.9 + s) * a;
      out.shy += Math.cos(f * 3.3 + s) * a;
    }
  }
  // 3. recadrages de relance dans les « trous » de plus de 1,6 s
  let side = idx % 2 ? 1 : -1;
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1], b = all[i];
    if (b - a < 1.1) continue;
    const n = Math.max(1, Math.floor((b - a) / 0.9));
    for (let j = 1; j <= n; j++) {
      const tj = a + ((b - a) * j) / (n + 1);
      const p = easeOut((t - tj) / 0.45);
      if (t >= tj) {
        out.dx += side * 32 * amp * p;
        out.zoom *= 1 + 0.035 * amp * p;
      }
      side = -side;
    }
  }
  // 4. caméra à l'épaule (très légère)
  out.dx += noise(t, idx * 3.1) * 7 * amp;
  out.dy += noise(t + 11, idx * 1.7) * 6 * amp;
  return out;
};
