import React from 'react';
import {C, FONT, STROKE} from '../brand';

// Toutes les icônes sont dessinées centrées sur (0,0), taille ~200 px à l'échelle 1.

export const Heart: React.FC<{color?: string; size?: number}> = ({color = C.red, size = 1}) => (
  <g transform={`scale(${size})`}>
    <path
      d="M0,78 C-40,48 -98,12 -98,-36 C-98,-74 -70,-96 -42,-96 C-20,-96 -6,-84 0,-68 C6,-84 20,-96 42,-96 C70,-96 98,-74 98,-36 C98,12 40,48 0,78 Z"
      fill={color}
      stroke={C.ink}
      strokeWidth={STROKE}
      strokeLinejoin="round"
    />
    <path d="M30,62 C58,38 88,8 90,-30" fill="none" stroke="rgba(30,27,58,0.18)" strokeWidth={16} strokeLinecap="round" />
    <ellipse cx={-50} cy={-52} rx={22} ry={14} fill="white" opacity={0.85} transform="rotate(-30 -50 -52)" />
    <circle cx={-22} cy={-70} r={6} fill="white" opacity={0.85} />
  </g>
);

export const Drop: React.FC<{color?: string}> = ({color = C.blue}) => (
  <g>
    <path
      d="M0,-100 C22,-60 70,-14 70,32 C70,72 38,98 0,98 C-38,98 -70,72 -70,32 C-70,-14 -22,-60 0,-100 Z"
      fill={color}
      stroke={C.ink}
      strokeWidth={STROKE}
      strokeLinejoin="round"
    />
    <path d="M44,30 C44,58 26,74 6,78" fill="none" stroke="rgba(30,27,58,0.2)" strokeWidth={14} strokeLinecap="round" />
    <ellipse cx={-30} cy={16} rx={13} ry={24} fill="white" opacity={0.85} transform="rotate(20 -30 16)" />
  </g>
);

export const Glyph: React.FC<{ch: string; color?: string; size?: number}> = ({ch, color = C.yellow, size = 170}) => (
  <text
    x={0}
    y={size * 0.35}
    textAnchor="middle"
    fontFamily={FONT}
    fontWeight={800}
    fontSize={size}
    fill={color}
    stroke={C.ink}
    strokeWidth={size * 0.085}
    strokeLinejoin="round"
    paintOrder="stroke"
  >
    {ch}
  </text>
);

export const Sparkle: React.FC<{color?: string}> = ({color = C.yellow}) => (
  <path
    d="M0,-60 C8,-18 18,-8 60,0 C18,8 8,18 0,60 C-8,18 -18,8 -60,0 C-18,-8 -8,-18 0,-60 Z"
    fill={color}
    stroke={C.ink}
    strokeWidth={STROKE * 0.8}
    strokeLinejoin="round"
  />
);

export const Pill: React.FC<{text: string; bg?: string; fg?: string; fontSize?: number}> = ({text, bg = C.yellow, fg = C.ink, fontSize = 54}) => {
  const w = text.length * fontSize * 0.56 + fontSize * 1.3;
  const h = fontSize * 1.5;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2 + 8} width={w} height={h} rx={h / 2} fill={C.ink} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} stroke={C.ink} strokeWidth={STROKE} />
      <text x={0} y={fontSize * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fontSize} fill={fg} letterSpacing={1}>
        {text}
      </text>
    </g>
  );
};

// Tampon signature PAS SI BÊTE (VRAI ! / FAUX !)
export const Stamp: React.FC<{text: string; color?: string}> = ({text, color = C.green}) => {
  const fs = 150;
  const w = text.length * fs * 0.58 + 120;
  const h = fs * 1.45;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2 + 14} width={w} height={h} rx={44} fill={C.ink} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={44} fill={color} stroke={C.ink} strokeWidth={STROKE * 1.4} />
      <rect x={-w / 2 + 22} y={-h / 2 + 22} width={w - 44} height={h - 44} rx={28} fill="none" stroke="white" strokeWidth={8} strokeDasharray="2 22" strokeLinecap="round" opacity={0.9} />
      <text x={0} y={fs * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fs} fill="white" stroke={C.ink} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">
        {text}
      </text>
    </g>
  );
};

export const Cross: React.FC<{color?: string}> = ({color = C.red}) => (
  <g>
    {[45, -45].map((r) => (
      <g key={r} transform={`rotate(${r})`}>
        <rect x={-110} y={-26} width={220} height={52} rx={26} fill={color} stroke={C.ink} strokeWidth={STROKE} />
      </g>
    ))}
  </g>
);

export const Check: React.FC = () => (
  <g>
    <circle r={80} fill={C.green} stroke={C.ink} strokeWidth={STROKE} />
    <path d="M-38,2 L-10,30 L40,-24" fill="none" stroke="white" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

// Lignes d'impact autour d'un point (renforce une révélation)
export const Burst: React.FC<{color?: string; r?: number; n?: number; p?: number}> = ({color = 'white', r = 260, n = 12, p = 1}) => (
  <g opacity={Math.max(0, 1 - Math.max(0, p - 0.5) * 2)}>
    {Array.from({length: n}).map((_, i) => {
      const a = (i / n) * Math.PI * 2;
      const r0 = r * (0.7 + p * 0.5), r1 = r0 + 60 * (1 - p * 0.5);
      return (
        <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={color} strokeWidth={14} strokeLinecap="round" />
      );
    })}
  </g>
);
