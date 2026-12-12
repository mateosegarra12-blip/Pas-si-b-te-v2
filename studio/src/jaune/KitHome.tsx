// Objets « maison & famille » du style jaune
import React from 'react';
import {easeOut, prog} from './anim';
import {FI, GREEN, GROUND, K, RED} from './Kit';

// lit avec quelqu'un qui dort (Zzz animés)
export const Bed: React.FC<{x: number; t: number; hair?: string; blanket?: string}> = ({x, t, hair = '#3b2516', blanket = '#4a90d9'}) => (
  <g transform={`translate(${x} ${GROUND})`}>
    <rect x={-230} y={-260} width={30} height={260} rx={8} fill="#a8683a" stroke={K} strokeWidth={6} />
    <rect x={200} y={-170} width={26} height={170} rx={8} fill="#a8683a" stroke={K} strokeWidth={6} />
    <rect x={-220} y={-130} width={440} height={70} rx={10} fill="#a8683a" stroke={K} strokeWidth={6} />
    <rect x={-215} y={-170} width={430} height={46} rx={14} fill="#fff" stroke={K} strokeWidth={5} />
    <ellipse cx={-150} cy={-190} rx={56} ry={30} fill="#fff" stroke={K} strokeWidth={5} />
    <circle cx={-140} cy={-214} r={38} fill="#f0bc93" stroke={K} strokeWidth={5} />
    <path d="M-176 -222 Q-170 -262 -132 -258 Q-104 -254 -104 -226 Q-120 -240 -140 -238 Q-160 -238 -176 -222 Z" fill={hair} stroke={K} strokeWidth={4} />
    <path d="M-156 -212 Q-150 -206 -144 -212 M-128 -212 Q-122 -206 -116 -212" stroke={K} strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d={`M-110 -${196 + Math.sin(t * 4) * 6} Q20 -${236 + Math.sin(t * 4) * 6} 210 -180 L210 -130 L-110 -130 Z`} fill={blanket} stroke={K} strokeWidth={6} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => {
      const ph = ((t * 0.9 + i / 3) % 1);
      return <text key={i} x={-90 + ph * 90} y={-280 - ph * 160} fontFamily={FI} fontWeight={900} fontSize={40 + ph * 30} fill="#fff" stroke={K} strokeWidth={5} paintOrder="stroke" opacity={1 - ph}>Z</text>;
    })}
  </g>
);
export const Fridge: React.FC<{x: number; open?: number}> = ({x, open = 0}) => (
  <g transform={`translate(${x} ${GROUND})`}>
    <rect x={-120} y={-470} width={240} height={470} rx={20} fill="#f2f4f7" stroke={K} strokeWidth={7} />
    <rect x={-120} y={-470} width={240} height={150} rx={20} fill="#e6e9ee" stroke={K} strokeWidth={7} />
    <rect x={80} y={-430} width={14} height={70} rx={6} fill="#9aa3ad" stroke={K} strokeWidth={4} />
    <rect x={80} y={-290} width={14} height={110} rx={6} fill="#9aa3ad" stroke={K} strokeWidth={4} />
    {open > 0 && (
      <g opacity={open}>
        <rect x={-104} y={-300} width={190} height={280} fill="#fff7d6" stroke={K} strokeWidth={4} />
        <circle cx={-50} cy={-250} r={28} fill={RED} stroke={K} strokeWidth={4} />
        <rect x={0} y={-280} width={50} height={64} rx={8} fill="#7ec8ff" stroke={K} strokeWidth={4} />
        <rect x={-80} y={-160} width={140} height={40} rx={10} fill="#ffd166" stroke={K} strokeWidth={4} />
      </g>
    )}
  </g>
);
export const Plate: React.FC = () => (
  <g>
    <ellipse cx={0} cy={10} rx={86} ry={30} fill="#fff" stroke={K} strokeWidth={6} />
    <path d="M-60 0 Q0 -60 60 0 Z" fill="#e2463c" stroke={K} strokeWidth={5} />
    <path d="M-40 -6 Q-20 -30 0 -10 Q20 -34 40 -6" stroke="#ffd166" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);
export const Bulb: React.FC<{t: number}> = ({t}) => (
  <g>
    <circle r={60 + Math.sin(t * 10) * 4} fill="#fff59d" opacity={0.5} />
    <path d="M-36 -10 Q-36 -56 0 -56 Q36 -56 36 -10 Q36 14 18 30 L-18 30 Q-36 14 -36 -10 Z" fill="#ffe14d" stroke={K} strokeWidth={6} />
    <rect x={-18} y={30} width={36} height={26} rx={4} fill="#9aa3ad" stroke={K} strokeWidth={5} />
  </g>
);
export const Roof: React.FC = () => (
  <g>
    <path d="M-80 10 L0 -60 L80 10 Z" fill={RED} stroke={K} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-56} y={10} width={112} height={70} fill="#fff" stroke={K} strokeWidth={6} />
    <rect x={-14} y={36} width={28} height={44} fill="#a8683a" stroke={K} strokeWidth={4} />
  </g>
);
export const Receipt: React.FC<{rot?: number}> = ({rot = 0}) => (
  <g transform={`rotate(${rot})`}>
    <path d="M-60 -90 L60 -90 L60 80 L45 92 L30 80 L15 92 L0 80 L-15 92 L-30 80 L-45 92 L-60 80 Z" fill="#fff" stroke={K} strokeWidth={5} strokeLinejoin="round" />
    {[-60, -36, -12, 12, 36].map((y) => <rect key={y} x={-42} y={y} width={y === 36 ? 50 : 84} height={9} fill="#ccc" />)}
  </g>
);
export const Piggy: React.FC<{label?: string}> = ({label}) => (
  <g>
    <ellipse cx={0} cy={0} rx={120} ry={90} fill="#ff9fc0" stroke={K} strokeWidth={7} />
    <circle cx={105} cy={-10} r={34} fill="#ff9fc0" stroke={K} strokeWidth={6} />
    <circle cx={115} cy={-14} r={5} fill={K} /><circle cx={100} cy={-14} r={5} fill={K} />
    <path d="M-30 -86 L-10 -120 L10 -86" fill="#ff9fc0" stroke={K} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-30} y={-94} width={60} height={12} rx={6} fill={K} />
    <circle cx={50} cy={-30} r={8} fill={K} />
    {[-70, 50].map((lx) => <rect key={lx} x={lx} y={70} width={30} height={46} rx={8} fill="#ff9fc0" stroke={K} strokeWidth={6} />)}
    {label && <text x={-10} y={20} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={42} fill={K}>{label}</text>}
  </g>
);
export const HealthCard: React.FC = () => (
  <g>
    <rect x={-210} y={-130} width={420} height={260} rx={24} fill="#2a9d8f" stroke={K} strokeWidth={7} />
    <rect x={-170} y={-60} width={90} height={70} rx={10} fill="#ffd166" stroke={K} strokeWidth={4} />
    <text x={-170} y={-84} fontFamily={FI} fontWeight={900} fontSize={30} fill="#fff">Krankenversicherung</text>
    <rect x={-60} y={-40} width={220} height={16} rx={6} fill="#fff" opacity={0.8} />
    <rect x={-60} y={-6} width={160} height={16} rx={6} fill="#fff" opacity={0.8} />
    <path d="M150 60 h30 v-30 h24 v30 h30 v24 h-30 v30 h-24 v-30 h-30 Z" transform="translate(-60 -10) scale(0.8)" fill="#fff" stroke={K} strokeWidth={4} />
  </g>
);
// graphique en barres qui montent
export const Bars: React.FC<{t: number; data: {label: string; value: string; h: number; t0: number}[]; hot?: number}> = ({t, data, hot}) => (
  <g>
    <rect x={-330} y={0} width={660} height={8} fill={K} />
    {data.map((d, i) => {
      const p = easeOut(prog(t, d.t0, 0.45));
      const x = -255 + i * 170;
      const isHot = hot === i;
      return (
        <g key={i}>
          <rect x={x - 55} y={-d.h * p} width={110} height={d.h * p} rx={8} fill={isHot ? GREEN : '#2f6fbd'} stroke={K} strokeWidth={6} />
          <text x={x} y={52} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={36} fill={K}>{d.label}</text>
          {p > 0.6 && <text x={x} y={-d.h * p - 20} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={32} fill="#fff" stroke={K} strokeWidth={7} paintOrder="stroke">{d.value}</text>}
        </g>
      );
    })}
  </g>
);
export const GradCap: React.FC = () => (
  <g>
    <path d="M-70 0 L0 -30 L70 0 L0 30 Z" fill="#1d2230" stroke={K} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-40 14 L-40 40 Q0 60 40 40 L40 14" fill="#1d2230" stroke={K} strokeWidth={5} />
    <path d="M50 4 L56 50" stroke="#ffd166" strokeWidth={6} strokeLinecap="round" />
  </g>
);
