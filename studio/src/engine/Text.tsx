import React from 'react';
import {spring} from 'remotion';
import {C, FONT, FPS, HIGHLIGHT, W} from '../brand';
import type {Word} from './types';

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
const easeIn = (p: number) => p * p * p;

export type TitleSpec = {text: string; hl?: string[]; color?: string[]; sync?: boolean; impact?: boolean};

export const Title: React.FC<{spec: TitleSpec; t: number; tIn: number; tOut?: number; words: Word[]}> = ({spec, t, tIn, tOut, words}) => {
  const {text, hl = [], color, sync = true, impact} = spec;
  const toks = text.split(' ').reduce<string[]>((acc, w) => {
    if (/^[?!:;]+$/.test(w) && acc.length) acc[acc.length - 1] += ' ' + w;
    else acc.push(w);
    return acc;
  }, []);
  // découpage en lignes équilibrées
  const total = toks.join(' ').length;
  let split = toks.length;
  if (total > 14 && toks.length > 1) {
    let best = Infinity;
    for (let i = 1; i < toks.length; i++) {
      const a = toks.slice(0, i).join(' ').length, b = toks.slice(i).join(' ').length;
      const score = Math.abs(a - b) + (b > a ? 0 : 2);
      if (score < best) { best = score; split = i; }
    }
  }
  const lines = [toks.slice(0, split), toks.slice(split)].filter((l) => l.length);
  const longest = Math.max(...lines.map((l) => l.join(' ').length));
  const size = Math.min(132, Math.floor(1700 / Math.max(8, longest)));

  // horaires d'apparition
  const times: number[] = [];
  let ptr = 0;
  const cand = words.filter((w) => w.s >= tIn - 0.3 && w.s <= tIn + 3.5);
  toks.forEach((w, i) => {
    let at = tIn + i * 0.07;
    if (sync) {
      for (let j = ptr; j < cand.length; j++) {
        if (same(w, cand[j].w)) { at = Math.max(tIn, cand[j].s - 0.06); ptr = j + 1; break; }
      }
    }
    at = Math.min(at, tIn + 1.0 + i * 0.05);
    if (i > 0) at = Math.max(at, times[i - 1] + 0.05);
    times.push(at);
  });
  const hlN = hl.map(norm);
  let k = 0;
  let wi = 0;
  const lastIn = times[times.length - 1];
  const imp = impact ? springP((t - lastIn) * FPS, 400, 12) : 1;
  const impScale = impact && t >= lastIn ? 1.25 - 0.25 * imp : 1;
  return (
    <div style={{position: 'absolute', top: 290, left: 40, width: W - 80, textAlign: 'center', lineHeight: 1.0, transform: `scale(${impScale})`}}>
      {lines.map((line, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {line.map((w) => {
            const i = wi++;
            const isHl = hlN.includes(norm(w));
            const isNum = /^\d+$/.test(w.replace(/ .*/, ''));
            const col = isHl || isNum ? (color?.[k] ?? HIGHLIGHT[k++ % HIGHLIGHT.length]) : C.white;
            const f = (t - times[i]) * FPS;
            if (f < 0) return <span key={i} style={{display: 'inline-block', margin: '0 12px', fontSize: size, opacity: 0, fontFamily: FONT, fontWeight: 800}}>{w}</span>;
            const strong = isHl || isNum;
            const p = strong ? springP(f, 320, 13, 0.7) : springP(f, 300, 20, 0.6);
            let ty = strong ? 0 : (1 - p) * 46;
            let sc = strong ? 0.35 + 0.65 * p : 0.72 + 0.28 * p;
            let rot = strong ? -2 * Math.min(1, p) - (1 - Math.min(1, p)) * 8 : 0;
            let op = Math.min(1, f / 3);
            // sortie en cascade
            if (tOut !== undefined && t >= tOut) {
              const e = Math.max(0, Math.min(1, ((t - tOut) * FPS - i * 0.7) / 5));
              const q = easeIn(e);
              ty -= q * 40;
              sc *= 1 - 0.2 * q;
              op *= 1 - q;
            }
            let label = w;
            if (isNum) {
              const n = parseInt(w, 10);
              if (n > 1) label = String(Math.max(1, Math.min(n, Math.ceil((f / 9) * n)))) + w.slice(String(n).length);
            }
            const lit = strong && f >= 3 ? col : C.white;
            const bar = strong ? Math.max(0, Math.min(1, (f - 4) / 8)) : 0;
            return (
              <span key={i} style={{display: 'inline-block', position: 'relative', margin: '0 12px', transform: `translateY(${ty}px) scale(${sc}) rotate(${rot}deg)`, opacity: op}}>
                {strong && (
                  <span style={{position: 'absolute', left: -6, right: -6, bottom: size * 0.04, height: size * 0.16, borderRadius: size * 0.08, background: col, border: `4px solid ${C.ink}`, transform: `scaleX(${1 - Math.pow(1 - bar, 3)})`, transformOrigin: 'left center', opacity: bar > 0 ? 1 : 0}} />
                )}
                <span style={{position: 'relative', fontFamily: FONT, fontWeight: 800, fontSize: size, color: lit, WebkitTextStroke: `${size * 0.16}px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.08}px 0 ${C.ink}`, letterSpacing: 1, textTransform: 'uppercase'}}>
                  {label}
                </span>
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
