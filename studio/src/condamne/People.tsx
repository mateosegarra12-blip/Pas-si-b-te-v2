// Personnages secondaires : plats, sans radiographie, léger liseré rouge (comme dans les refs).
import React from 'react';
import {K} from './theme';

export type Hat = 'none' | 'beret' | 'helmet' | 'judge' | 'hood' | 'tiara' | 'cap' | 'wig' | 'whiteHood' | 'bonnet' | 'tricorne' | 'nkvd' | 'coolie' | 'kepi' | 'qing' | 'crown';

export const Person: React.FC<{
  x: number; y: number; s?: number; flip?: boolean;
  robe?: string; skin?: string; hat?: Hat; hatColor?: string;
  armL?: number; armR?: number; // angle des bras (0 = le long du corps, 90 = à l'horizontale vers l'extérieur, 170 = levé)
  hold?: 'axe' | 'hammer' | 'paper' | 'halberd' | 'none';
  walk?: number; // phase de marche (radians) ou undefined
  lean?: number;
  rim?: number; // intensité du liseré
}> = ({x, y, s = 1, flip, robe = '#3B2C5A', skin = '#C98E6A', hat = 'none', hatColor = '#1A1414', armL = 8, armR = 8, hold = 'none', walk, lean = 0, rim = 1}) => {
  const sw = walk === undefined ? 0 : Math.sin(walk);
  const arm = (side: 1 | -1, ang: number) => {
    const a = ((ang + (walk !== undefined ? side * sw * 14 : 0)) * Math.PI) / 180;
    const sx = side * 58;
    const sy = -440;
    const len = 190;
    const ex = sx + side * Math.sin(a) * len;
    const ey = sy + Math.cos(a) * len;
    return {sx, sy, ex, ey};
  };
  const L = arm(-1, armL);
  const R = arm(1, armR);
  const st = {stroke: K.red, strokeWidth: 3 * rim, filter: 'url(#glowS)'};
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${lean})`}>
      <ellipse cx={0} cy={6} rx={100} ry={14} fill="#000" opacity={0.35} />
      {/* jambes */}
      <g fill="#1C1416" {...st}>
        <rect x={-46 + sw * 16} y={-140} width={36} height={140} rx={10} />
        <rect x={10 - sw * 16} y={-140} width={36} height={140} rx={10} />
      </g>
      {/* robe */}
      <path d="M-62 -460 Q0 -478 62 -460 L84 -120 Q0 -100 -84 -120Z" fill={robe} {...st} />
      <path d="M-62 -460 Q0 -478 62 -460 L66 -420 Q0 -436 -66 -420Z" fill="#000" opacity={0.18} />
      {/* bras */}
      <g strokeLinecap="round">
        <line x1={L.sx} y1={L.sy} x2={L.ex} y2={L.ey} stroke={K.red} strokeWidth={44} opacity={0.5 * rim} filter="url(#glowS)" />
        <line x1={L.sx} y1={L.sy} x2={L.ex} y2={L.ey} stroke={robe} strokeWidth={38} />
        <circle cx={L.ex} cy={L.ey} r={18} fill={skin} />
        <line x1={R.sx} y1={R.sy} x2={R.ex} y2={R.ey} stroke={K.red} strokeWidth={44} opacity={0.5 * rim} filter="url(#glowS)" />
        <line x1={R.sx} y1={R.sy} x2={R.ex} y2={R.ey} stroke={robe} strokeWidth={38} />
        <circle cx={R.ex} cy={R.ey} r={18} fill={skin} />
      </g>
      {hold === 'axe' && (
        <g transform={`translate(${R.ex} ${R.ey}) rotate(${-armR + 90})`}>
          <rect x={-8} y={-200} width={16} height={240} rx={6} fill={K.woodDark} />
          <path d="M8 -200 Q90 -190 96 -130 Q60 -140 8 -140Z" fill="#9AA0A8" stroke="#555" strokeWidth={3} />
        </g>
      )}
      {hold === 'hammer' && (
        <g transform={`translate(${R.ex} ${R.ey}) rotate(${-armR + 90})`}>
          <rect x={-7} y={-140} width={14} height={160} rx={5} fill={K.woodDark} />
          <rect x={-34} y={-172} width={68} height={38} rx={6} fill="#7A7A80" />
        </g>
      )}
      {hold === 'halberd' && (
        <g transform={`translate(${R.ex} ${R.ey})`}>
          <rect x={-6} y={-420} width={12} height={520} fill={K.woodDark} />
          <path d="M0 -470 L14 -420 L-14 -420Z M6 -410 Q60 -400 56 -350 L6 -360Z" fill="#9AA0A8" />
        </g>
      )}
      {hold === 'paper' && (
        <g transform={`translate(${R.ex} ${R.ey - 30}) rotate(-8)`}>
          <rect x={-40} y={-60} width={80} height={104} fill={K.paper} stroke={K.paperDark} strokeWidth={3} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={-28} y1={-40 + i * 20} x2={28} y2={-40 + i * 20} stroke={K.ink} strokeWidth={4} opacity={0.6} />)}
        </g>
      )}
      {/* tête */}
      <g transform="translate(0 -530)">
        <rect x={-18} y={40} width={36} height={30} fill={skin} />
        <ellipse cx={0} cy={0} rx={56} ry={62} fill={skin} {...st} />
        <circle cx={-18} cy={-2} r={7} fill="#1A1414" />
        <circle cx={20} cy={-2} r={7} fill="#1A1414" />
        <path d="M-14 30 Q2 24 16 30" stroke="#5A2E22" strokeWidth={5} fill="none" strokeLinecap="round" />
        {hat === 'beret' && <path d="M-62 -16 Q-66 -84 4 -86 Q74 -84 62 -16 Q34 -40 2 -42 Q-30 -40 -62 -16Z" fill={hatColor} />}
        {hat === 'cap' && <path d="M-60 -20 Q-56 -76 4 -78 Q66 -76 62 -20Z" fill={hatColor} />}
        {hat === 'helmet' && (
          <g>
            <path d="M-66 -10 Q-60 -86 0 -88 Q60 -86 66 -10 Z" fill="#8E949C" stroke="#4A4E54" strokeWidth={4} />
            <path d="M-96 -8 Q0 -40 96 -8 Q0 -22 -96 -8Z" fill="#8E949C" stroke="#4A4E54" strokeWidth={4} />
          </g>
        )}
        {hat === 'judge' && <rect x={-50} y={-110} width={100} height={70} rx={10} fill={hatColor} />}
        {hat === 'hood' && (
          <g>
            <path d="M-70 60 Q-80 -60 0 -96 Q80 -60 70 60 L50 60 Q52 -30 0 -40 Q-52 -30 -50 60Z" fill="#141010" />
            <rect x={-48} y={-22} width={96} height={30} fill="#141010" />
            <circle cx={-18} cy={-6} r={6} fill="#FF3B2F" />
            <circle cx={20} cy={-6} r={6} fill="#FF3B2F" />
          </g>
        )}
        {hat === 'wig' && (
          <g fill="#EDE7DC" stroke="#B8AE9E" strokeWidth={3}>
            <path d="M-58 10 Q-70 -80 0 -82 Q70 -80 58 10 Q50 -40 0 -46 Q-50 -40 -58 10Z" />
            {[-1, 1].map((sd) => [0, 1, 2].map((i) => <circle key={`${sd}${i}`} cx={sd * 62} cy={-10 + i * 30} r={18} />))}
          </g>
        )}
        {hat === 'whiteHood' && (
          <g>
            <path d="M-62 70 L-50 -40 L0 -190 L50 -40 L62 70Z" fill="#F2EEE6" stroke="#C9C2B4" strokeWidth={4} />
            <ellipse cx={-18} cy={-6} rx={9} ry={6} fill="#1A1414" />
            <ellipse cx={20} cy={-6} rx={9} ry={6} fill="#1A1414" />
          </g>
        )}
        {hat === 'bonnet' && <path d="M-60 -10 Q-64 -80 0 -82 Q64 -80 60 -10 Q30 -30 0 -30 Q-30 -30 -60 -10Z" fill="#F4F0E6" stroke="#C9C2B4" strokeWidth={3} />}
        {hat === 'nkvd' && (
          <g>
            <path d="M-72 -44 Q-70 -96 4 -100 Q78 -96 74 -44Z" fill="#1E3A7A" />
            <rect x={-66} y={-48} width={136} height={18} fill="#B3262A" />
            <path d="M-50 -30 Q4 -10 60 -30 L56 -22 Q4 -2 -46 -22Z" fill="#0E0E10" />
            <path d="M4 -86 L8 -76 L18 -76 L10 -70 L13 -60 L4 -66 L-5 -60 L-2 -70 L-10 -76 L0 -76Z" fill="#FF3B2F" />
          </g>
        )}
        {hat === 'crown' && <g><path d="M-56 -50 L-60 -120 L-30 -90 L4 -130 L38 -90 L68 -120 L64 -50Z" fill={K.gold} stroke="#8A6A20" strokeWidth={4} /><circle cx={4} cy={-80} r={9} fill={K.red} /></g>}
        {hat === 'coolie' && <path d="M-100 -30 L4 -110 L108 -30 Q4 -44 -100 -30Z" fill={hatColor} stroke="#6A5A30" strokeWidth={3} />}
        {hat === 'kepi' && <g><path d="M-54 -40 L-50 -104 L58 -104 L62 -40Z" fill="#B3262A" /><rect x={-58} y={-52} width={124} height={14} fill="#1E2A5A" /><path d="M-56 -40 Q4 -20 66 -40 L60 -30 Q4 -14 -50 -30Z" fill="#111" /></g>}
        {hat === 'qing' && <g><path d="M-76 -40 Q-74 -96 4 -98 Q82 -96 80 -40Z" fill="#1A1A1E" /><circle cx={4} cy={-104} r={12} fill={K.red} /></g>}
        {hat === 'tricorne' && <path d="M-90 -30 Q0 -120 90 -30 Q50 -50 0 -50 Q-50 -50 -90 -30Z" fill={hatColor} />}
        {hat === 'tiara' && (
          <g>
            <path d="M-40 -40 Q-44 -150 0 -160 Q44 -150 40 -40Z" fill="#F4F0E6" stroke={K.gold} strokeWidth={5} />
            {[-90, -120, -145].map((yy) => <path key={yy} d={`M-40 ${yy + 30} Q0 ${yy + 20} 40 ${yy + 30}`} stroke={K.gold} strokeWidth={9} fill="none" />)}
            <path d="M0 -160 L0 -186 M-10 -176 L10 -176" stroke={K.gold} strokeWidth={6} />
          </g>
        )}
      </g>
    </g>
  );
};

// foule : rangées de silhouettes simples
export const Crowd: React.FC<{y: number; n?: number; seed?: number; color?: string; t?: number}> = ({y, n = 12, seed = 1, color = '#160E0C', t = 0}) => (
  <g fill={color}>
    {Array.from({length: n}).map((_, i) => {
      const r = Math.sin(seed * 999 + i * 77.7) * 0.5 + 0.5;
      const x = (i + 0.5) * (1080 / n) + (r - 0.5) * 40;
      const h = 150 + r * 60;
      const bob = Math.sin(t * 3 + i) * 4;
      return (
        <g key={i} transform={`translate(${x} ${y + bob})`}>
          <path d={`M-40 0 L-34 ${-h + 50} Q0 ${-h + 30} 34 ${-h + 50} L40 0Z`} />
          <circle cx={0} cy={-h + 14} r={30} />
        </g>
      );
    })}
  </g>
);
