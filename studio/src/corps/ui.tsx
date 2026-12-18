// Éléments d'habillage communs : sous-titre mot par mot, étiquette du haut, bruitages, tampons, flèche, cadre.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from './theme';
import {clamp, eOut, prog, spring} from './lib';
import type {Word} from './types';

const outline = (w: number, col = C.ink) => ({WebkitTextStroke: `${w}px ${col}`, paintOrder: 'stroke fill' as any});

// Comme les vidéos sources : UN mot à la fois, blanc, très gras, contour noir, centré en bas.
export const capWords = (words: Word[]) => {
  const out: Word[] = [];
  words.forEach((w) => {
    if (!/[\p{L}\p{N}]/u.test(w.w)) { if (out.length) out[out.length - 1] = {...out[out.length - 1], w: out[out.length - 1].w + ' ' + w.w}; return; }
    out.push({...w});
  });
  // chaque mot reste jusqu'au suivant (pas de trou), sauf vraie pause
  out.forEach((w, i) => { const n = out[i + 1]; w.e = n ? (n.s - w.e < 0.5 ? n.s : w.e + 0.25) : w.e + 0.5; });
  return out;
};

export const Caption: React.FC<{words: Word[]; t: number; y?: number}> = ({words, t, y = 1440}) => {
  const w = words.find((x) => t >= x.s - 0.02 && t < x.e);
  if (!w) return null;
  const k = spring(t - w.s + 0.02, 14);
  const txt = w.w.replace(/[.,!?…:;]+$/g, '').replace(/ \?$/, '').toUpperCase();
  const size = txt.length > 11 ? 92 : txt.length > 8 ? 104 : 118;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: y, left: 30, right: 30, textAlign: 'center', fontFamily: F.cap, fontSize: size, color: '#fff', letterSpacing: 1, transform: `scale(${0.7 + 0.3 * Math.min(k, 1.08)})`, ...outline(22), textShadow: '0 8px 0 rgba(0,0,0,.25)'}}>{txt}</div>
    </AbsoluteFill>
  );
};

// Petite étiquette blanche à bord noir, en haut (« LE COU », « SIGNAL D'ALARME »…)
export const Label: React.FC<{text: string; t0: number; t: number; y?: number}> = ({text, t0, t, y = 250}) => {
  const k = spring(t - t0, 13);
  return (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
      <div style={{fontFamily: F.cap, fontSize: 54, color: C.ink, background: '#fff', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '6px 26px 4px', transform: `scale(${Math.max(0, k)}) rotate(${-1.5 + Math.sin(t * 2) * 0.6}deg)`, boxShadow: '0 6px 0 rgba(0,0,0,.18)', whiteSpace: 'nowrap'}}>{text.toUpperCase()}</div>
    </div>
  );
};

// Bruitage écrit (POUF !, GLOU !) jaune ou blanc
export const Onomato: React.FC<{text: string; x: number; y: number; t0: number; t: number; rot?: number; size?: number; color?: string; dur?: number}> = ({text, x, y, t0, t, rot = -8, size = 110, color = C.yellow, dur = 1.6}) => {
  const u = t - t0;
  if (u < 0 || u > dur) return null;
  const k = spring(u, 16);
  const wob = Math.sin(u * 22) * 3 * clamp(1 - u * 2);
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot + wob}deg) scale(${k})`, fontFamily: F.cap, fontSize: size, color, ...outline(16), whiteSpace: 'nowrap', textShadow: '0 6px 0 rgba(0,0,0,.25)'}}>{text}</div>;
};

// Gros chiffre / tampon qui claque (« +12 % », « 1930 »)
export const Stamp: React.FC<{text: string; x: number; y: number; t0: number; t: number; rot?: number; size?: number; color?: string; sub?: string}> = ({text, x, y, t0, t, rot = -6, size = 190, color = C.yellow, sub}) => {
  const u = t - t0;
  if (u < 0) return null;
  const k = u < 0.12 ? 2.2 - 1.2 * (u / 0.12) : 1 + 0.04 * Math.sin((u - 0.12) * 3);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${k})`, textAlign: 'center', opacity: clamp(u / 0.06)}}>
      <div style={{fontFamily: F.cap, fontSize: size, color, ...outline(20), lineHeight: 1, textShadow: '0 10px 0 rgba(0,0,0,.25)', whiteSpace: 'nowrap'}}>{text}</div>
      {sub && <div style={{fontFamily: F.cap, fontSize: 60, color: '#fff', ...outline(12), marginTop: 6, whiteSpace: 'nowrap'}}>{sub}</div>}
    </div>
  );
};

// Flèche rouge dessinée qui arrive et pointe (animation d'accroche des 1res secondes)
export const Arrow: React.FC<{x: number; y: number; t0: number; t: number; ang?: number; len?: number}> = ({x, y, t0, t, ang = 135, len = 230}) => {
  const u = t - t0;
  if (u < 0) return null;
  const p = eOut(prog(u, 0, 0.35));
  const bob = Math.sin(u * 7) * 14 * clamp(u * 3);
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
      <g transform={`translate(${x},${y}) rotate(${ang}) translate(${-bob - (1 - p) * 200},0)`} opacity={clamp(u / 0.08)}>
        <path d={`M ${-len} 0 L -70 0`} stroke={C.ink} strokeWidth={46} strokeLinecap="round" />
        <path d="M -95 -62 L 0 0 L -95 62 Z" fill={C.ink} stroke={C.ink} strokeWidth={22} strokeLinejoin="round" />
        <path d={`M ${-len} 0 L -70 0`} stroke={C.red} strokeWidth={26} strokeLinecap="round" />
        <path d="M -88 -48 L -8 0 L -88 48 Z" fill={C.red} />
      </g>
    </svg>
  );
};

// Cadre rouge (rectangle) qui se dessine autour d'un détail — pas de cercle rouge (choix de l'utilisateur)
export const Box: React.FC<{x: number; y: number; w: number; h: number; t0: number; t: number; round?: boolean}> = ({x, y, w, h, t0, t, round}) => {
  const u = t - t0;
  if (u < 0) return null;
  const p = eOut(prog(u, 0, 0.45));
  const per = round ? Math.PI * (w + h) / 2 * 1.05 : 2 * (w + h);
  const pulse = 1 + 0.025 * Math.sin(u * 8);
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
      <g transform={`translate(${x + w / 2},${y + h / 2}) scale(${pulse}) translate(${-w / 2},${-h / 2})`}>
        {round
          ? <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill="none" stroke={C.red} strokeWidth={16} strokeDasharray={per} strokeDashoffset={per * (1 - p)} strokeLinecap="round" />
          : <rect width={w} height={h} rx={26} fill="none" stroke={C.red} strokeWidth={16} strokeDasharray={per} strokeDashoffset={per * (1 - p)} strokeLinecap="round" />}
      </g>
    </svg>
  );
};

// Grande croix rouge qui claque
export const Cross: React.FC<{x: number; y: number; t0: number; t: number; s?: number}> = ({x, y, t0, t, s = 1}) => {
  const u = t - t0;
  if (u < 0) return null;
  const k = u < 0.1 ? 2 - u / 0.1 : 1;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
      <g transform={`translate(${x},${y}) scale(${k * s}) rotate(-4)`}>
        {[45, -45].map((a) => <g key={a} transform={`rotate(${a})`}><rect x={-230} y={-42} width={460} height={84} rx={40} fill={C.ink} /><rect x={-216} y={-28} width={432} height={56} rx={28} fill={C.red} /></g>)}
      </g>
    </svg>
  );
};

export const Fill: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill>{children}</AbsoluteFill>;
