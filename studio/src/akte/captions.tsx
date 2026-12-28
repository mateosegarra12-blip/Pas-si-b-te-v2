// Sous-titres : groupes de 1 à 3 mots, le mot prononcé passe en rouge (comme les vidéos de référence).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from './theme';
import type {Word} from './types';

// contour noir épais (anneau d'ombres nettes) : lisible sur n'importe quel fond
const OUTLINE = '6.0px 0.0px 0 #000, 5.5px 2.3px 0 #000, 4.2px 4.2px 0 #000, 2.3px 5.5px 0 #000, 0.0px 6.0px 0 #000, -2.3px 5.5px 0 #000, -4.2px 4.2px 0 #000, -5.5px 2.3px 0 #000, -6.0px 0.0px 0 #000, -5.5px -2.3px 0 #000, -4.2px -4.2px 0 #000, -2.3px -5.5px 0 #000, -0.0px -6.0px 0 #000, 2.3px -5.5px 0 #000, 4.2px -4.2px 0 #000, 5.5px -2.3px 0 #000, 3.0px 0.0px 0 #000, 2.1px 2.1px 0 #000, 0.0px 3.0px 0 #000, -2.1px 2.1px 0 #000, -3.0px 0.0px 0 #000, -2.1px -2.1px 0 #000, -0.0px -3.0px 0 #000, 2.1px -2.1px 0 #000, 0 8px 18px rgba(0,0,0,.85)';

type Group = {words: Word[]; s: number; e: number};

export const groupWords = (all: (Word & {intro?: boolean})[]): Group[] => {
  const words = all; // sous-titres dès la 1re seconde, y compris la phrase de série pendant le tirage
  const gs: Group[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) gs.push({words: cur, s: cur[0].s, e: cur[cur.length - 1].e}); cur = []; };
  words.forEach((w, i) => {
    cur.push(w);
    const len = cur.map((x) => x.w).join(' ').length;
    const next = words[i + 1];
    const punct = /[.!?…:;,–]$/.test(w.w) || w.w === '–';
    const gap = next ? next.s - w.e > 0.35 : true;
    if (punct || gap || cur.length >= 3 || len > 16) flush();
  });
  flush();
  // chaque groupe reste affiché jusqu'au suivant (pas de trou)
  gs.forEach((g, i) => { if (gs[i + 1]) g.e = Math.min(gs[i + 1].s, g.e + 0.6); });
  return gs;
};

export const Captions: React.FC<{words: Word[]; t: number; y?: number; groups: Group[]}> = ({t, y = 1400, groups}) => {
  const v = t;
  const g = groups.find((x) => v >= x.s - 0.03 && v < x.e);
  if (!g) return null;
  const k = Math.min(1, (v - g.s + 0.03) / 0.09);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', fontFamily: F.cap, fontWeight: 800, fontSize: 66, lineHeight: 1.15, color: '#fff', textShadow: OUTLINE, transform: `scale(${0.94 + 0.06 * k})`, opacity: 0.4 + 0.6 * k}}>
        {g.words.map((w, i) => {
          // un seul mot rouge : le dernier mot commencé
          const cur = g.words.reduce((m, x, j) => (v >= x.s - 0.04 ? j : m), 0);
          const on = i === cur;
          const spoken = v >= w.s - 0.04;
          return <span key={i} style={{color: on ? C.red : '#fff', opacity: spoken || i === 0 ? 1 : 0.92}}>{w.w}{i < g.words.length - 1 ? ' ' : ''}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};
