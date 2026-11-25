import React from 'react';
import {spring} from 'remotion';
import {C, FONT, FPS, HIGHLIGHT, W} from '../brand';
import type {Word} from './types';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9œ]/g, '');

// ---------- Titre de plan : en haut, 2 lignes max, mots-clés colorés ----------
export const Title: React.FC<{text: string; hl?: string[]; color?: string[]; localFrame: number}> = ({text, hl = [], color, localFrame}) => {
  const words = text.split(' ').reduce<string[]>((acc, w) => {
    if (/^[?!:;]+$/.test(w) && acc.length) acc[acc.length - 1] += '\u00A0' + w;
    else acc.push(w);
    return acc;
  }, []);
  const hlN = hl.map(norm);
  let k = 0;
  const size = text.length > 26 ? 100 : text.length > 16 ? 112 : 128;
  return (
    <div style={{position: 'absolute', top: 300, left: 60, width: W - 120, textAlign: 'center', lineHeight: 1.02}}>
      {words.map((w, i) => {
        const isHl = hlN.includes(norm(w));
        const col = isHl ? (color?.[k] ?? HIGHLIGHT[k++ % HIGHLIGHT.length]) : C.white;
        // mots normaux : pop rapide ; mots-clés : arrivent après, « tamponnés » (grands -> taille finale)
        const delay = i * 1.5 + (isHl ? 5 : 0);
        const sp = spring({frame: localFrame - delay, fps: FPS, config: isHl ? {stiffness: 380, damping: 14, mass: 0.6} : {stiffness: 260, damping: 12, mass: 0.5}});
        const kwScale = isHl ? (localFrame - delay < 0 ? 0 : 1.9 - 0.9 * sp) : sp;
        const kwRot = isHl ? -2 - (1 - Math.min(1, sp)) * 10 : 0;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '0 12px',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: size,
              color: col,
              WebkitTextStroke: `${size * 0.16}px ${C.ink}`,
              paintOrder: 'stroke fill',
              textShadow: `0 ${size * 0.08}px 0 ${C.ink}`,
              letterSpacing: 1,
              transform: `scale(${kwScale}) rotate(${kwRot}deg)`,
              opacity: localFrame - delay < 0 ? 0 : 1,
              textTransform: 'uppercase',
            }}
          >
            {w}
          </span>
        );
      })}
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
