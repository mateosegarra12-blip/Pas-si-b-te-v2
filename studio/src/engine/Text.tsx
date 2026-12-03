import React from 'react';
import {spring} from 'remotion';
import {C, FONT, FPS, HIGHLIGHT, W} from '../brand';
import type {Word} from './types';
import {FONT_CRAYON} from './look';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9œ]/g, '');

// ---------- Titres V2.2 : typographie animée, synchronisée avec la voix ----------
// - chaque mot du titre apparaît quand il est prononcé (sinon en cascade rapide)
// - lignes équilibrées, apparition ligne par ligne
// - mots normaux : montée + pop amorti ; mots-clés : pop marqué + couleur + soulignement
// - chiffres : comptage rapide ; sortie en cascade quand un nouveau titre arrive
// - aucun mouvement permanent une fois posé
const NUM: Record<string, string> = {un: '1', une: '1', eins: '1', deux: '2', zwei: '2', trois: '3', drei: '3', quatre: '4', vier: '4', cinq: '5', funf: '5', six: '6', sechs: '6', sept: '7', sieben: '7', huit: '8', acht: '8', neuf: '9', neun: '9', dix: '10', zehn: '10'};
const key = (s: string) => {
  const n = norm(s);
  return NUM[n] ?? n;
};
const same = (a: string, b: string) => {
  const x = key(a), y = key(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const m = Math.min(x.length, y.length);
  return m >= 4 && x.slice(0, Math.max(4, m - 1)) === y.slice(0, Math.max(4, m - 1));
};
const springP = (f: number, stiffness: number, damping: number, mass = 0.6) => (f <= 0 ? 0 : spring({frame: f, fps: FPS, config: {stiffness, damping, mass}}));

export type TitleSpec = {text: string; hl?: string[]; color?: string[]; sync?: boolean; impact?: boolean; style?: string; layout?: string};

// ================= Moteur typographique V2.3 (kinetic typography) =================
// Règles :
// - importance des mots : liaison (petit) < normal < mot-clé (grand) < chiffre (très grand)
// - le style d'entrée dépend de l'intonation du titre (question, exclamation/révélation, constat)
//   et varie d'un titre à l'autre (sélection déterministe, jamais deux fois de suite le même)
// - lignes décalées dans le temps ; mots synchronisés sur la voix
// - mot-clé déjà affiché puis prononcé : accent bref (pulsation + flash)
// - impacts de la scène (secousses, coups de zoom) : le titre encaisse le choc
// - sortie animée avant chaque changement de plan ; aucun soulignement ni trait décoratif
// - après l'entrée, le texte reste immobile (lisibilité)

const SMALL = new Set(['a', 'au', 'aux', 'le', 'la', 'les', 'l', 'de', 'du', 'des', 'd', 'et', 'en', 'ou', 'un', 'une', 'ca', 'ce', 'se', 'sa', 'son', 'ses', 'ta', 'ton', 'tes', 'pour', 'par', 'sur', 'vs', 'que', 'qui', 'est', 'il', 'elle', 'der', 'die', 'das', 'und', 'ein', 'eine', 'den', 'dem', 'im', 'zu', 'mit', 'ist']);

type Role = 'small' | 'word' | 'key' | 'num';
const SCALE: Record<Role, number> = {small: 0.7, word: 1, key: 1.34, num: 1.7};

const hash = (s: string) => {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};
const sp = (f: number, stiffness: number, damping: number, mass = 0.6) => (f <= 0 ? 0 : spring({frame: f, fps: FPS, config: {stiffness, damping, mass}}));
const cl = (v: number) => Math.max(0, Math.min(1, v));

// Entrées des mots normaux
type Fx = {ty: number; tx: number; sx: number; sy: number; rot: number; op: number};
const ENTER_WORD: Record<string, (f: number, side: number) => Fx> = {
  rise: (f) => { const p = sp(f, 380, 11); return {ty: (1 - p) * 110, tx: 0, sx: 0.4 + 0.6 * p, sy: 0.4 + 0.6 * p, rot: 0, op: cl(f / 2)}; },
  drop: (f) => { const p = sp(f, 400, 11); return {ty: -(1 - p) * 140, tx: 0, sx: 1 + (1 - p) * 0.15, sy: 0.6 + 0.4 * p, rot: 0, op: cl(f / 2)}; },
  zoom: (f) => { const p = sp(f, 440, 10); return {ty: 0, tx: 0, sx: p, sy: p, rot: 0, op: cl(f / 2)}; },
  slide: (f, side) => { const p = sp(f, 340, 13); return {ty: 0, tx: side * (1 - p) * 240, sx: 1, sy: 1, rot: side * (1 - p) * 10, op: cl(f / 2)}; },
};
// Entrées des mots-clés (plus marquées)
const ENTER_KEY: Record<string, (f: number, len?: number) => Fx> = {
  slam: (f, len = 4) => {
    const p = sp(f, 520, 16, 0.7);
    const from = 1 + 1.6 * Math.min(1, 4 / Math.max(1, len)); // mots longs : départ moins grand
    const s = from - (from - 1) * p;
    const squash = f > 3 && f < 11 ? 1 - Math.sin(((f - 3) / 8) * Math.PI) * 0.24 : 1;
    return {ty: 0, tx: 0, sx: s * (2 - squash), sy: s * squash, rot: -3 * p, op: cl(f / 1.5)};
  },
  elastic: (f) => {
    const p = sp(f, 260, 9, 0.6);
    const wob = Math.exp(-f / 6) * Math.sin(f * 0.9) * 0.25;
    return {ty: 0, tx: 0, sx: p * (1 + wob), sy: p * (1 - wob), rot: 0, op: cl(f / 2)};
  },
  spin: (f) => { const p = sp(f, 300, 14); return {ty: 0, tx: 0, sx: p, sy: p, rot: (1 - p) * -28 - 2, op: cl(f / 2)}; },
  pop: (f) => { const p = sp(f, 380, 10, 0.5); return {ty: (1 - p) * 30, tx: 0, sx: p, sy: p, rot: -2 * p, op: cl(f / 2)}; },
};
// Sorties (avant coupe ou titre suivant)
const EXIT: Record<string, (e: number) => Fx> = {
  shrink: (e) => ({ty: 0, tx: 0, sx: 1 - 0.6 * e, sy: 1 - 0.6 * e, rot: 0, op: 1 - e}),
  up: (e) => ({ty: -80 * e, tx: 0, sx: 1, sy: 1 + 0.2 * e, rot: 0, op: 1 - e}),
  down: (e) => ({ty: 90 * e, tx: 0, sx: 1, sy: 1 - 0.2 * e, rot: 0, op: 1 - e}),
  flick: (e) => ({ty: -30 * e, tx: 0, sx: 1 + 0.25 * e, sy: 1 + 0.25 * e, rot: 6 * e, op: 1 - e}),
};

// Choix du style selon l'intonation + variation
const pickStyle = (text: string, impact?: boolean, forced?: string) => {
  const h = hash(text);
  const q = /\?/.test(text), ex = /!/.test(text) || impact;
  const wordFx = q ? ['drop', 'zoom', 'slide'] : ex ? ['zoom', 'rise'] : ['rise', 'slide', 'drop'];
  const keyFx = forced ?? (ex ? 'slam' : q ? (h % 2 ? 'elastic' : 'spin') : ['pop', 'elastic', 'slam'][h % 3]);
  const exitFx = ['shrink', 'up', 'flick', 'down'][h % 4];
  return {word: wordFx[h % wordFx.length], key: keyFx, exit: exitFx, question: q, excl: ex};
};

export const Title: React.FC<{spec: TitleSpec; t: number; tIn: number; tOut?: number; words: Word[]; hits?: number[]; hook?: boolean}> = ({spec, t, tIn, tOut, words, hits = [], hook}) => {
  const {text, hl = [], color, sync = true, impact} = spec;
  const toks = text.split(' ').reduce<string[]>((acc, w) => {
    if (/^[?!:;]+$/.test(w) && acc.length) acc[acc.length - 1] += ' ' + w;
    else acc.push(w);
    return acc;
  }, []);
  const hlN = hl.map(norm);
  const roles: Role[] = toks.map((w) => {
    const n = norm(w);
    if (/^\d+/.test(w)) return 'num';
    if (hlN.includes(n)) return 'key';
    if (SMALL.has(n)) return 'small';
    return 'word';
  });
  const style = pickStyle(text, impact, spec.style);

  // ---- mise en page variée (V2.4) : stack | hero | tilt | stagger ----
  const strongIdx = roles.map((r, i) => (r === 'key' || r === 'num' ? i : -1)).filter((i) => i >= 0);
  const h0 = hash(text);
  const layout = spec.layout ?? (strongIdx.length === 1 && toks.length <= 5 && toks.length > 1 ? 'hero' : style.excl ? 'tilt' : style.question ? 'stagger' : ['stack', 'tilt', 'stagger'][h0 % 3]);
  const heroBoost = (i: number) => (layout === 'hero' && strongIdx[0] === i ? 1.35 : 1);
  const wid = (i: number) => (toks[i].length * 0.62 + 0.5) * SCALE[roles[i]] * heroBoost(i);
  const totalW = toks.reduce((a, _, i) => a + wid(i), 0);
  let lines: number[][] = [toks.map((_, i) => i)];
  if (layout === 'hero' && toks.length > 1) {
    const sI = strongIdx[0];
    lines = sI === 0 ? [[0], toks.slice(1).map((_, i) => i + 1)] : [toks.slice(0, sI).map((_, i) => i), toks.slice(sI).map((_, i) => i + sI)];
  } else if (totalW > 11 && toks.length > 1) {
    let best = Infinity, cut = 1;
    for (let c = 1; c < toks.length; c++) {
      const a = toks.slice(0, c).reduce((x, _, i) => x + wid(i), 0);
      const b = totalW - a;
      const pen = (roles[c - 1] === 'small' ? 2 : 0) + Math.abs(a - b);
      if (pen < best) { best = pen; cut = c; }
    }
    lines = [toks.slice(0, cut).map((_, i) => i), toks.slice(cut).map((_, i) => i + cut)];
  }
  const lineW = lines.map((l) => l.reduce((a, i) => a + wid(i), 0));
  const base = Math.min(150, Math.floor(1030 / Math.max(...lineW, 5.5)));
  const blockRot = layout === 'tilt' ? -3 : 0;
  const lineShift = (li: number) => (layout === 'stagger' && lines.length > 1 ? (li === 0 ? -50 : 50) : layout === 'tilt' && lines.length > 1 ? (li === 0 ? -20 : 30) : 0);

  // horaires : synchronisés sur la voix, lignes décalées
  const times: number[] = [];
  let ptr = 0;
  const cand = words.filter((w) => w.s >= tIn - 0.3 && w.s <= tIn + 3.5);
  const spoken: (number | null)[] = [];
  const cadence = hook ? 0.11 : 0.07;
  toks.forEach((w, i) => {
    let at = tIn + i * cadence;
    let sw: number | null = null;
    if (sync || hook) {
      for (let j = ptr; j < cand.length; j++) {
        if (same(w, cand[j].w)) { sw = cand[j].s; if (sync) at = Math.max(tIn, cand[j].s - 0.06); ptr = j + 1; break; }
      }
    }
    spoken.push(sw);
    at = Math.min(at, tIn + 1.0 + i * 0.05);
    if (i > 0) at = Math.max(at, times[i - 1] + (lines.length > 1 && i === lines[1][0] ? 0.12 : 0.05));
    times.push(at);
  });

  // chocs synchronisés avec la scène (et la révélation du titre lui-même)
  const allHits = [...hits, ...(impact ? [times[times.length - 1]] : [])];
  let jolt = 0, joltX = 0;
  for (const h of allHits) {
    const f = (t - h) * FPS;
    if (f >= 0 && f < 10) {
      const d = 1 - f / 10;
      jolt += Math.sin((f / 10) * Math.PI) * 0.08 * d;
      joltX += Math.sin(f * 2.6) * 10 * d;
    }
  }

  let k = 0;
  return (
    <div style={{position: 'absolute', top: 280, left: 30, width: W - 60, textAlign: 'center', transform: `translateX(${joltX}px) scale(${1 + jolt}) rotate(${blockRot}deg)`}}>
      {lines.map((line, li) => (
        <div key={li} style={{whiteSpace: 'nowrap', lineHeight: 1.02, marginTop: li ? -base * 0.06 : 0, transform: `translateX(${lineShift(li)}px)`}}>
          {line.map((i) => {
            const w = toks[i];
            const role = roles[i];
            const strong = role === 'key' || role === 'num';
            const col = strong ? (color?.[k] ?? HIGHLIGHT[k++ % HIGHLIGHT.length]) : C.white;
            const size = base * SCALE[role] * heroBoost(i);
            const f = (t - times[i]) * FPS;
            const hidden = f < 0;
            let fx: Fx = {ty: 0, tx: 0, sx: 1, sy: 1, rot: 0, op: 1};
            if (!hidden) {
              if (role === 'num') {
                fx = ENTER_KEY.slam(f, w.length);
              } else if (role === 'key') {
                fx = ENTER_KEY[style.key](f, w.length);
              } else {
                const side = i < (lines[0]?.length ?? 0) ? -1 : 1;
                fx = ENTER_WORD[style.word](f, side);
              }
              // accent quand un mot-clé déjà affiché est prononcé (rythme de la voix)
              const sw = spoken[i];
              if (strong && sw !== null && sw > times[i] + 0.25) {
                const g = (t - sw) * FPS;
                if (g >= 0 && g < 9) {
                  const pulse = Math.sin((g / 9) * Math.PI) * 0.14;
                  fx.sx *= 1 + pulse;
                  fx.sy *= 1 + pulse;
                }
              }
              // jamais plus large que l'écran, même au pic d'un effet
              const estW = w.length * size * 0.62 + size * 0.3;
              const maxS = Math.max(1, 1030 / estW);
              if (fx.sx > maxS) { fx.sy *= maxS / fx.sx; fx.sx = maxS; }
              // mots-clés posés : bref battement périodique (attire l'œil sans gêner la lecture)
              if (strong && f > 24) {
                const per = 64, g = (f - 24 + i * 11) % per;
                if (g < 8) {
                  const k = Math.sin((g / 8) * Math.PI) * 0.07;
                  fx.sx *= 1 + k;
                  fx.sy *= 1 + k;
                  fx.rot += Math.sin((g / 8) * Math.PI * 2) * 1.5;
                }
              }
              // ponctuation ? ! : petit balancement unique
              if (/[?!]$/.test(w) && f > 6 && f < 20) fx.rot += Math.sin(((f - 6) / 14) * Math.PI * 2) * 5 * (1 - (f - 6) / 14);
              // sortie
              if (tOut !== undefined && t >= tOut) {
                const order = style.exit === 'down' ? toks.length - i : i;
                const e = cl(((t - tOut) * FPS - order * 0.6) / 5);
                const x = EXIT[style.exit](e * e);
                fx = {ty: fx.ty + x.ty, tx: fx.tx + x.tx, sx: fx.sx * x.sx, sy: fx.sy * x.sy, rot: fx.rot + x.rot, op: fx.op * x.op};
              }
            }
            // chiffres : comptage rapide avec pulsation à chaque incrément
            let label = w;
            if (role === 'num' && !hidden) {
              const n = parseInt(w, 10);
              const steps = Math.min(n, 12);
              const cur = Math.max(1, Math.min(n, Math.ceil((f / 10) * steps) * Math.ceil(n / steps)));
              label = String(Math.min(cur, n)) + w.slice(String(n).length);
            }
            const lit = strong && f >= 2 ? col : C.white;
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  margin: `0 ${size * 0.14}px`,
                  verticalAlign: 'middle',
                  transform: `translate(${fx.tx}px,${fx.ty}px) rotate(${fx.rot}deg) scale(${fx.sx},${fx.sy})`,
                  opacity: hidden ? 0 : fx.op,
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: size,
                  color: lit,
                  WebkitTextStroke: `${size * (strong ? 0.17 : 0.15)}px ${C.ink}`,
                  paintOrder: 'stroke fill',
                  textShadow: `0 ${size * (strong ? 0.1 : 0.07)}px 0 ${C.ink}`,
                  letterSpacing: strong ? 2 : 1,
                  textTransform: 'uppercase',
                }}
              >
                {label}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ---------- Sous-titres : position fixe, mot prononcé en rose ----------
type Tok = {text: string; s: number; e: number};

export const buildTokens = (words: Word[], fix: Record<string, string> = {}): Tok[] => {
  const out: Tok[] = [];
  for (const w of words) {
    const raw = w.w.trim();
    if (!raw) continue;
    if (/^[?!.,;:]+$/.test(raw) && out.length) {
      out[out.length - 1].text += raw;
      continue;
    }
    if ((raw.startsWith("'") || raw.startsWith('’')) && out.length) {
      out[out.length - 1].text += raw;
      out[out.length - 1].e = w.e;
      continue;
    }
    out.push({text: raw, s: w.s, e: w.e});
  }
  // corrections par position (#index du mot de la transcription)
  let idx = 0;
  for (const w of words) {
    const f2 = fix['#' + idx];
    idx++;
    if (f2) {
      const tok = out.find((o) => o.s === w.s);
      if (tok) tok.text = f2 + tok.text.slice(tok.text.replace(/[?!.,;:]+$/, '').length);
    }
  }
  for (const t of out) {
    const key = t.text.replace(/[?!.,;:]+$/, '');
    const punct = t.text.slice(key.length);
    const f = fix[key.toLowerCase()];
    if (f) t.text = f + punct;
  }
  return out;
};

export const chunk = (toks: Tok[]): Tok[][] => {
  const res: Tok[][] = [];
  let cur: Tok[] = [];
  const len = () => cur.reduce((a, t) => a + t.text.length + 1, 0);
  for (const t of toks) {
    const gap = cur.length ? t.s - cur[cur.length - 1].e : 0;
    if (cur.length && (cur.length >= 3 || len() + t.text.length > 17 || gap > 0.35)) {
      res.push(cur);
      cur = [];
    }
    cur.push(t);
    if (/[.,!?;:]$/.test(t.text)) {
      res.push(cur);
      cur = [];
    }
  }
  if (cur.length) res.push(cur);
  return res;
};

export const Subtitles: React.FC<{chunks: Tok[][]; t: number}> = ({chunks, t}) => {
  let idx = -1;
  for (let i = 0; i < chunks.length; i++) {
    const next = chunks[i + 1];
    const end = next ? next[0].s : chunks[i][chunks[i].length - 1].e + 0.6;
    if (t >= chunks[i][0].s - 0.05 && t < end) idx = i;
  }
  if (idx < 0) return null;
  const ch = chunks[idx];
  return (
    <div style={{position: 'absolute', top: 1290, left: 40, width: W - 80, textAlign: 'center'}}>
      {ch.map((tk, i) => {
        const active = t >= tk.s - 0.03 && (i === ch.length - 1 || t < ch[i + 1].s - 0.03);
        const age = (t - tk.s) * FPS;
        const bump = active ? 1 + Math.max(0, Math.sin(Math.min(1, age / 6) * Math.PI)) * 0.14 : 1;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '0 10px',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 84,
              color: active ? C.pink : C.white,
              WebkitTextStroke: `14px #000`,
              paintOrder: 'stroke fill',
              textShadow: '0 6px 0 #000',
              transform: `scale(${bump}) translateY(${active ? -4 : 0}px)`,
            }}
          >
            {tk.text}
          </span>
        );
      })}
    </div>
  );
};

// ================= Look « crayon » : sous-titres mot par mot + bandeaux =================

// un seul mot à la fois, MAJUSCULES, blanc contour noir ; mots importants colorés ; position fixe basse
export const SubtitlesWord: React.FC<{toks: Tok[]; t: number; keys: Set<string>; color?: string}> = ({toks, t, keys, color = C.pink}) => {
  let cur: Tok | null = null;
  for (let i = 0; i < toks.length; i++) {
    const nx = toks[i + 1];
    const end = nx ? Math.min(nx.s, toks[i].e + 0.7) : toks[i].e + 0.6;
    if (t >= toks[i].s - 0.04 && t < end) cur = toks[i];
  }
  if (!cur) return null;
  const word = cur.text.replace(/[,.;:]+$/, '');
  const n = norm(word);
  const hot = /\d/.test(word) || keys.has(n);
  const age = (t - cur.s) * FPS;
  const p = Math.min(1, Math.max(0, age / 4));
  const sc = 0.7 + 0.3 * (1 - Math.pow(1 - p, 3)) + (age < 6 ? Math.sin((age / 6) * Math.PI) * 0.08 : 0);
  const size = word.length > 12 ? 78 : 92;
  return (
    <div style={{position: 'absolute', top: 1500, left: 0, width: W, textAlign: 'center'}}>
      <span style={{display: 'inline-block', transform: `scale(${sc})`, fontFamily: FONT_CRAYON, fontWeight: 900, fontSize: size, letterSpacing: 1, color: hot ? color : '#FFFFFF', WebkitTextStroke: `${size * 0.16}px #111`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.06}px 0 #111`, textTransform: 'uppercase'}}>
        {word}
      </span>
    </div>
  );
};

const RIBBONS = ['#C8423B', '#2F5E9E', '#3C8C4F', '#7A4FA8', '#C9822E'];
// titre en bandeau (ruban à bouts fourchus), petit, en haut de l'image
export const RibbonTitle: React.FC<{text: string; t: number; tIn: number; tOut?: number; idx: number}> = ({text, t, tIn, tOut, idx}) => {
  const f = (t - tIn) * FPS;
  if (f < 0) return null;
  const p = spring({frame: f, fps: FPS, config: {stiffness: 320, damping: 16, mass: 0.6}});
  let op = Math.min(1, f / 3), sx = p;
  if (tOut !== undefined && t > tOut) {
    const e = Math.min(1, ((t - tOut) * FPS) / 5);
    op *= 1 - e;
    sx *= 1 - 0.3 * e;
  }
  const col = RIBBONS[idx % RIBBONS.length];
  const fs = text.length > 26 ? 34 : 40;
  const w = text.length * fs * 0.66 + 70;
  const h = fs * 1.7;
  return (
    <div style={{position: 'absolute', top: 330, left: 0, width: W, display: 'flex', justifyContent: 'center', opacity: op}}>
      <svg width={w + 90} height={h + 30} style={{transform: `scaleX(${sx}) rotate(-1.5deg)`, overflow: 'visible'}}>
        <g transform="translate(45,8)">
          <path d={`M-40,${h * 0.18} L10,${h * 0.18} L10,${h * 1.02} L-40,${h * 1.02} L-22,${h * 0.6} Z`} fill={shadeHex(col, 0.7)} stroke="#111" strokeWidth={3} />
          <path d={`M${w + 40},${h * 0.18} L${w - 10},${h * 0.18} L${w - 10},${h * 1.02} L${w + 40},${h * 1.02} L${w + 22},${h * 0.6} Z`} fill={shadeHex(col, 0.7)} stroke="#111" strokeWidth={3} />
          <rect x={0} y={0} width={w} height={h} fill={col} stroke="#111" strokeWidth={3.5} />
          <text x={w / 2} y={h * 0.66} textAnchor="middle" fontFamily={FONT_CRAYON} fontWeight={800} fontSize={fs} fill="white" letterSpacing={1}>{text.toUpperCase()}</text>
        </g>
      </svg>
    </div>
  );
};
const shadeHex = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(Math.min(255, v * k));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

// gros titre d'accroche jaune, contour noir, mot à mot (comme les références)
export const HookTitle: React.FC<{text: string; t: number; tIn: number; tOut?: number}> = ({text, t, tIn, tOut}) => {
  const ws = text.split(' ');
  let op = 1;
  if (tOut !== undefined && t > tOut) op = 1 - Math.min(1, ((t - tOut) * FPS) / 5);
  const fs = text.length > 22 ? 96 : 112;
  return (
    <div style={{position: 'absolute', top: 330, left: 50, width: W - 100, textAlign: 'center', lineHeight: 1.0, opacity: op}}>
      {ws.map((w, i) => {
        const f = (t - tIn) * FPS - i * 3;
        const p = f <= 0 ? 0 : spring({frame: f, fps: FPS, config: {stiffness: 380, damping: 12, mass: 0.6}});
        return (
          <span key={i} style={{display: 'inline-block', margin: '0 12px', opacity: f > 0 ? 1 : 0, transform: `scale(${p})`, fontFamily: FONT_CRAYON, fontWeight: 900, fontSize: fs, color: '#FFD23F', WebkitTextStroke: `${fs * 0.15}px #111`, paintOrder: 'stroke fill', textShadow: `0 ${fs * 0.07}px 0 #111`, textTransform: 'uppercase'}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};
