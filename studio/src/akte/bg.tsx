// Fond commun : noir chaud, halos rouges flous qui dérivent, grain de film, vignette.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, H, W} from './theme';
import {noise1, rnd} from './lib';

export const Bokeh: React.FC<{t: number; seed?: number; n?: number; strength?: number}> = ({t, seed = 1, n = 5, strength = 1}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: n}).map((_, i) => {
      const x = rnd(seed * 13 + i) * W + noise1(t * 0.15, seed + i) * 160;
      const y = rnd(seed * 7 + i * 3) * H + noise1(t * 0.12, seed + i + 50) * 200;
      const r = 180 + rnd(seed + i * 9) * 260;
      const a = (0.18 + 0.22 * rnd(i + seed * 5)) * strength * (0.75 + 0.25 * Math.sin(t * 0.8 + i));
      const col = i % 4 === 3 ? '200,90,40' : '200,30,25';
      return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, rgba(${col},${a}) 0%, rgba(${col},0) 70%)`}} />;
    })}
  </AbsoluteFill>
);

export const Base: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${C.bg2} 0%, ${C.bg} 70%)`}} />
);

export const Grain: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: 0.22}}>
    <svg width={W} height={H}>
      <filter id="akgrain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 9} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.4 -0.2" /></filter>
      <rect width={W} height={H} filter="url(#akgrain)" />
    </svg>
  </AbsoluteFill>
);

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)'}} />
);

// cône de lumière qui tombe du haut (lampe suspendue / projecteur)
export const Cone: React.FC<{x: number; y?: number; w?: number; h?: number; a?: number; sway?: number; t?: number}> = ({x, y = -40, w = 520, h = 1500, a = 0.28, sway = 0, t = 0}) => {
  const dx = Math.sin(t * 0.9) * sway;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <defs>
        <linearGradient id={`cone${x}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.light} stopOpacity={a * 1.6} /><stop offset="1" stopColor={C.light} stopOpacity={0} /></linearGradient>
        <radialGradient id={`pool${x}`}><stop offset="0" stopColor={C.light} stopOpacity={a * 0.9} /><stop offset="1" stopColor={C.light} stopOpacity={0} /></radialGradient>
      </defs>
      <polygon points={`${x - 30},${y} ${x + 30},${y} ${x + dx + w / 2},${y + h} ${x + dx - w / 2},${y + h}`} fill={`url(#cone${x})`} />
      <ellipse cx={x + dx} cy={y + h - 40} rx={w / 2} ry={60} fill={`url(#pool${x})`} />
    </svg>
  );
};
