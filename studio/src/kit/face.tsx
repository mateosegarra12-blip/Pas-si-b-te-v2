import React from 'react';
import {C} from '../brand';

// Visage commun à tous les personnages : même yeux, mêmes joues, mêmes bouches
// => tout l'univers PAS SI BÊTE se reconnaît immédiatement.

export type Mood = 'happy' | 'grin' | 'surprised' | 'puzzled' | 'proud' | 'scared' | 'neutral';

export const blinkAmount = (t: number, seed = 0) => {
  const period = 3.1 + (seed % 3) * 0.37;
  const p = ((t + seed * 0.71) % period) / period;
  const d = 0.05; // durée relative du clignement
  return p > 1 - d ? Math.sin(((p - (1 - d)) / d) * Math.PI) : 0;
};

export const Eye: React.FC<{x: number; y: number; r?: number; blink: number; mood: Mood; look?: number}> = ({x, y, r = 26, blink, mood, look = 0}) => {
  const big = mood === 'surprised' || mood === 'scared' ? 1.25 : 1;
  if (mood === 'grin' || mood === 'proud') {
    // yeux plissés de plaisir ^ ^
    return <path d={`M${x - r},${y + 6} Q${x},${y - r * 1.2} ${x + r},${y + 6}`} fill="none" stroke={C.ink} strokeWidth={r * 0.42} strokeLinecap="round" />;
  }
  const sy = Math.max(0.08, 1 - blink);
  return (
    <g transform={`translate(${x + look * 6},${y}) scale(${big},${big * sy})`}>
      <ellipse rx={r} ry={r * 1.3} fill={C.ink} />
      <circle cx={r * 0.32} cy={-r * 0.48} r={r * 0.4} fill="white" />
      <circle cx={-r * 0.34} cy={r * 0.42} r={r * 0.18} fill="white" />
    </g>
  );
};

export const Brows: React.FC<{x: number; y: number; mood: Mood; w?: number}> = ({x, y, mood, w = 30}) => {
  if (mood === 'puzzled')
    return (
      <g stroke={C.ink} strokeWidth={9} strokeLinecap="round" fill="none">
        <path d={`M${-x - w / 2},${y - 14} Q${-x},${y - 34} ${-x + w / 2},${y - 18}`} />
        <path d={`M${x - w / 2},${y + 4} L${x + w / 2},${y}`} />
      </g>
    );
  if (mood === 'scared' || mood === 'surprised')
    return (
      <g stroke={C.ink} strokeWidth={9} strokeLinecap="round" fill="none">
        <path d={`M${-x - w / 2},${y - 18} Q${-x},${y - 34} ${-x + w / 2},${y - 22}`} />
        <path d={`M${x - w / 2},${y - 22} Q${x},${y - 34} ${x + w / 2},${y - 18}`} />
      </g>
    );
  return null;
};

export const Mouth: React.FC<{x?: number; y: number; mood: Mood; s?: number; talk?: number}> = ({x = 0, y, mood, s = 1, talk = 0}) => {
  const k = s;
  if (mood === 'grin' || mood === 'proud' || mood === 'happy') {
    const open = mood === 'happy' ? 10 + talk * 10 : 26;
    return (
      <g transform={`translate(${x},${y}) scale(${k})`}>
        <path d={`M-30,-6 Q0,${open + 4} 30,-6 Z`} fill={C.ink} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        {open > 14 && <path d={`M-12,${open * 0.55} Q0,${open * 0.3} 12,${open * 0.55} Q0,${open * 0.8} -12,${open * 0.55} Z`} fill="#FF6F91" />}
      </g>
    );
  }
  if (mood === 'surprised' || mood === 'scared')
    return <ellipse cx={x} cy={y + 4} rx={14 * k} ry={(18 + talk * 6) * k} fill={C.ink} />;
  if (mood === 'puzzled')
    return <path d={`M${x - 22 * k},${y} Q${x - 8 * k},${y - 8 * k} ${x},${y} T${x + 22 * k},${y}`} fill="none" stroke={C.ink} strokeWidth={7 * k} strokeLinecap="round" />;
  return <path d={`M${x - 20 * k},${y - 4} Q${x},${y + 12 * k} ${x + 20 * k},${y - 4}`} fill="none" stroke={C.ink} strokeWidth={7 * k} strokeLinecap="round" />;
};

export const Cheeks: React.FC<{x: number; y: number; rx?: number}> = ({x, y, rx = 26}) => (
  <g fill={C.blush} opacity={0.75}>
    <ellipse cx={-x} cy={y} rx={rx} ry={rx * 0.58} />
    <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.58} />
  </g>
);
