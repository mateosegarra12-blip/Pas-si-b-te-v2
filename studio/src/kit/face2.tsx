import React from 'react';
import {C, STROKE} from '../brand';

// Visage caricatural V2.1 commun à tous les personnages.
// Yeux blancs + petites pupilles mobiles, paupières lourdes, sourcils épais,
// bouches expressives avec dents. Tout est piloté par des paramètres continus.

export type FaceP = {
  lookX: number; // -1..1
  lookY: number;
  lid: number; // 0 ouvert, 0.5 blasé, 1 fermé
  brow: number; // -1 colère, 0 neutre, 1 étonné
  browTilt: number; // asymétrie (sourcil levé, air sceptique)
  mouth: string; // smile, smirk, grin, grimace, o, scream, flat, frown, chew
  open: number; // 0..1
  pupil: number; // taille relative (0.6 = choc)
  blink: number;
};

export const blinkAt = (t: number, seed = 0) => {
  const period = 3.4 + (seed % 3) * 0.6;
  const p = ((t + seed * 0.83) % period) / period;
  const d = 0.045;
  return p > 1 - d ? Math.sin(((p - (1 - d)) / d) * Math.PI) : 0;
};

export const Eye: React.FC<{x: number; y: number; rx: number; ry: number; f: FaceP; skin: string; mirror?: boolean}> = ({x, y, rx, ry, f, skin, mirror}) => {
  const lid = Math.min(1, Math.max(f.lid, f.blink));
  const pr = rx * 0.42 * (f.pupil ?? 1);
  const px = x + f.lookX * rx * 0.42;
  const py = y + f.lookY * ry * 0.38;
  const id = `eye-${Math.round(x)}-${Math.round(y)}-${Math.round(rx)}`;
  // la paupière descend du haut ; son bord est légèrement incliné (air blasé/fâché)
  const tilt = (mirror ? -1 : 1) * (f.brow < 0 ? -0.25 : 0.12);
  const lidY = y - ry + lid * ry * 2.1;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <ellipse cx={x} cy={y} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="white" />
      <g clipPath={`url(#${id})`}>
        <circle cx={px} cy={py} r={pr} fill={C.ink} />
        <circle cx={px + pr * 0.35} cy={py - pr * 0.38} r={pr * 0.34} fill="white" />
        {lid > 0.02 && (
          <path
            d={`M${x - rx - 4},${y - ry - 4} L${x + rx + 4},${y - ry - 4} L${x + rx + 4},${lidY + tilt * rx} L${x - rx - 4},${lidY - tilt * rx} Z`}
            fill={skin}
            stroke={C.ink}
            strokeWidth={STROKE * 0.8}
          />
        )}
      </g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={C.ink} strokeWidth={STROKE * 0.85} />
    </g>
  );
};

export const Brow: React.FC<{x: number; y: number; w: number; f: FaceP; side: 1 | -1}> = ({x, y, w, f, side}) => {
  // brow<0 : sourcils froncés vers le centre ; brow>0 : levés
  const raise = f.brow * 16 + (side === 1 ? f.browTilt * 14 : -f.browTilt * 4);
  const ang = -side * f.brow * 14 + (side === 1 ? -f.browTilt * 10 : 0);
  return (
    <g transform={`translate(${x},${y - raise}) rotate(${ang})`}>
      <rect x={-w / 2} y={-8} width={w} height={17} rx={8.5} fill={C.ink} />
    </g>
  );
};

export const MouthV2: React.FC<{x: number; y: number; w: number; f: FaceP; tongue?: string}> = ({x, y, w, f, tongue = '#FF6F91'}) => {
  const h = w * 0.5;
  const o = f.open;
  const sw = STROKE * 0.85;
  switch (f.mouth) {
    case 'grin':
    case 'grimace': {
      const top = f.mouth === 'grin' ? -h * 0.15 : -h * 0.32;
      const bot = f.mouth === 'grin' ? h * (0.55 + o * 0.3) : h * 0.32;
      const d = f.mouth === 'grin'
        ? `M${-w / 2},${top} Q0,${top - 6} ${w / 2},${top} Q${w * 0.42},${bot} 0,${bot} Q${-w * 0.42},${bot} ${-w / 2},${top} Z`
        : `M${-w / 2},${top} L${w / 2},${top} Q${w / 2 + 4},${bot} ${w * 0.4},${bot} L${-w * 0.4},${bot} Q${-w / 2 - 4},${bot} ${-w / 2},${top} Z`;
      return (
        <g transform={`translate(${x},${y})`}>
          <path d={d} fill="white" stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />
          {f.mouth === 'grimace' ? (
            <g stroke={C.ink} strokeWidth={4}>
              <line x1={-w / 2 + 4} y1={0} x2={w / 2 - 4} y2={0} />
              {[-0.25, 0, 0.25].map((k) => (
                <line key={k} x1={k * w} y1={top} x2={k * w} y2={bot} />
              ))}
            </g>
          ) : (
            <path d={`M${-w * 0.42},${top + h * 0.28} Q0,${top + h * 0.4} ${w * 0.42},${top + h * 0.28}`} fill="none" stroke={C.ink} strokeWidth={4} />
          )}
        </g>
      );
    }
    case 'smirk':
      return (
        <g transform={`translate(${x},${y})`}>
          <path d={`M${-w * 0.4},${h * 0.1} Q${w * 0.05},${h * 0.28} ${w * 0.45},${-h * 0.28}`} fill="none" stroke={C.ink} strokeWidth={sw * 1.15} strokeLinecap="round" />
          <path d={`M${w * 0.38},${-h * 0.36} L${w * 0.5},${-h * 0.16}`} stroke={C.ink} strokeWidth={sw} strokeLinecap="round" />
        </g>
      );
    case 'o':
    case 'scream': {
      const rx = f.mouth === 'o' ? w * 0.18 : w * 0.36;
      const ry = (f.mouth === 'o' ? h * 0.35 : h * 0.75) * (0.6 + o * 0.6);
      return (
        <g transform={`translate(${x},${y + ry * 0.4})`}>
          <ellipse rx={rx} ry={ry} fill={C.ink} />
          <ellipse cy={ry * 0.5} rx={rx * 0.6} ry={ry * 0.35} fill={tongue} />
          {f.mouth === 'scream' && <rect x={-rx * 0.6} y={-ry} width={rx * 1.2} height={ry * 0.3} rx={4} fill="white" />}
        </g>
      );
    }
    case 'frown':
      return <path d={`M${x - w * 0.35},${y + h * 0.2} Q${x},${y - h * 0.3} ${x + w * 0.35},${y + h * 0.2}`} fill="none" stroke={C.ink} strokeWidth={sw * 1.15} strokeLinecap="round" />;
    case 'flat':
      return <path d={`M${x - w * 0.3},${y} L${x + w * 0.3},${y + 3}`} stroke={C.ink} strokeWidth={sw * 1.15} strokeLinecap="round" />;
    case 'chew': {
      const k = 0.4 + o * 0.6;
      return <ellipse cx={x} cy={y} rx={w * 0.22} ry={h * 0.22 * k} fill={C.ink} />;
    }
    default: {
      // smile (ouvert selon open)
      const bot = h * (0.25 + o * 0.5);
      return (
        <g transform={`translate(${x},${y})`}>
          <path d={`M${-w * 0.4},${-h * 0.1} Q0,${bot * 1.5} ${w * 0.4},${-h * 0.1} Q0,${h * 0.1} ${-w * 0.4},${-h * 0.1} Z`} fill={C.ink} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />
          {o > 0.3 && <ellipse cy={bot * 0.75} rx={w * 0.14} ry={bot * 0.25} fill={tongue} />}
        </g>
      );
    }
  }
};

export const Sweat: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x},${y + ((t * 60) % 30)}) scale(${s})`}>
    <path d="M0,-26 C8,-12 18,0 18,10 C18,22 9,28 0,28 C-9,28 -18,22 -18,10 C-18,0 -8,-12 0,-26 Z" fill="#8FD8FF" stroke={C.ink} strokeWidth={4} />
    <ellipse cx={-6} cy={8} rx={4} ry={7} fill="white" />
  </g>
);
