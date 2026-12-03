// Objets supplémentaires du style Classe sociale (même trait, mêmes aplats).
import React from 'react';
import {K} from './theme';
import {Person} from './draw';

const S = {stroke: K.ink, strokeWidth: K.lw, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
type P = {w?: number; t?: number; color?: string; label?: string; inner?: string; p?: number; [k: string]: any};
const T: React.FC<{y: number; size: number; children: any; fill?: string}> = ({y, size, children, fill = K.ink}) => (
  <text y={y} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={size} fill={fill}>
    {children}
  </text>
);

export const Sun: React.FC<P> = ({t = 0}) => (
  <g transform={`rotate(${t * 12})`}>
    {Array.from({length: 10}).map((_, i) => (
      <path key={i} transform={`rotate(${i * 36})`} d="M0,-80 L0,-110" {...S} stroke="#E8A912" strokeWidth={8} />
    ))}
    <circle r={62} fill="#F6C41C" {...S} />
  </g>
);
export const Sack: React.FC<P> = () => (
  <g>
    <path d="M-70,0 Q-90,-80 -50,-120 L50,-120 Q90,-80 70,0 Z" fill="#D8BF8A" {...S} />
    <path d="M-50,-120 Q0,-140 50,-120" fill="none" {...S} />
    <path d="M-30,-60 L30,-60 M-20,-40 L20,-40" stroke="#a88f5a" strokeWidth={4} />
  </g>
);
export const Faucet: React.FC<P> = () => (
  <g>
    <rect x={-90} y={-70} width={110} height={40} rx={10} fill="#B9BEC6" {...S} />
    <path d="M20,-70 L60,-70 Q90,-70 90,-40 L90,-10 L60,-10 L60,-40 L20,-40 Z" fill="#B9BEC6" {...S} />
    <rect x={-40} y={-100} width={20} height={30} fill="#888" {...S} />
    <rect x={-60} y={-112} width={60} height={14} rx={6} fill="#888" {...S} />
    <path d="M75,10 Q65,30 75,40 Q85,30 75,10 Z" fill="#7cc3ef" {...S} strokeWidth={3} />
  </g>
);
export const Bulb: React.FC<P> = () => (
  <g>
    <circle cy={-70} r={55} fill="#FFF3A8" {...S} />
    <rect x={-24} y={-22} width={48} height={34} fill="#9aa0a8" {...S} />
    <path d="M-24,-6 L24,-6" {...S} strokeWidth={3} />
  </g>
);
export const Toilet: React.FC<P> = () => (
  <g>
    <rect x={-20} y={-160} width={80} height={70} rx={8} fill="#fff" {...S} />
    <path d="M-70,-90 L70,-90 Q70,-40 30,-30 L30,0 L-30,0 L-30,-30 Q-70,-40 -70,-90 Z" fill="#fff" {...S} />
    <ellipse cx={0} cy={-90} rx={70} ry={14} fill="#e8eef2" {...S} />
  </g>
);
export const Bowl: React.FC<P> = ({full = true}) => (
  <g>
    {full && <path d="M-70,-40 Q-50,-90 0,-92 Q50,-90 70,-40 Z" fill="#fbfbf2" {...S} />}
    <path d="M-90,-40 L90,-40 Q80,20 0,24 Q-80,20 -90,-40 Z" fill="#E0563F" {...S} />
    <path d="M-40,22 L40,22 L30,40 L-30,40 Z" fill="#E0563F" {...S} />
  </g>
);
export const Plate: React.FC<P> = () => (
  <g>
    <ellipse rx={110} ry={34} fill="#fff" {...S} />
    <ellipse rx={70} ry={20} fill="#f1f1f1" stroke="#bbb" strokeWidth={3} />
    <ellipse cx={-20} cy={-6} rx={30} ry={14} fill="#F3C531" {...S} strokeWidth={3} />
    <ellipse cx={25} cy={-4} rx={26} ry={12} fill="#4CA35A" {...S} strokeWidth={3} />
  </g>
);
export const Piggy: React.FC<P> = () => (
  <g>
    <ellipse cx={0} cy={-80} rx={110} ry={80} fill="#F2A7B8" {...S} />
    <ellipse cx={108} cy={-84} rx={24} ry={28} fill="#F2A7B8" {...S} />
    <circle cx={102} cy={-90} r={4} fill={K.ink} />
    <circle cx={114} cy={-78} r={4} fill={K.ink} />
    <path d="M-40,-150 L-20,-185 L0,-154 Z" fill="#F2A7B8" {...S} />
    <circle cx={50} cy={-110} r={8} fill={K.ink} />
    <rect x={-20} y={-164} width={50} height={10} rx={4} fill={K.ink} />
    {[-70, -20, 30, 70].map((x) => (
      <rect key={x} x={x - 12} y={-20} width={24} height={26} fill="#F2A7B8" {...S} strokeWidth={4} />
    ))}
  </g>
);
export const Shield: React.FC<P> = () => (
  <g>
    <path d="M0,-200 L90,-170 Q95,-60 0,0 Q-95,-60 -90,-170 Z" fill="#3D7FD1" {...S} />
    <path d="M-36,-100 L-8,-72 L40,-128" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
export const Safe: React.FC<P> = () => (
  <g>
    <rect x={-90} y={-180} width={180} height={180} rx={10} fill="#8A929C" {...S} />
    <rect x={-70} y={-160} width={140} height={140} rx={6} fill="#A3ABB5" {...S} />
    <circle cx={0} cy={-90} r={36} fill="#5f6770" {...S} />
    <path d="M0,-90 L0,-118 M0,-90 L22,-80" stroke="#fff" strokeWidth={5} />
  </g>
);
export const Storm: React.FC<P> = ({t = 0}) => {
  const flash = Math.floor(t * 4) % 3 === 0;
  return (
    <g>
      <path d="M-170,30 Q-180,-40 -110,-50 Q-90,-120 -10,-110 Q50,-160 110,-100 Q190,-100 180,-20 Q190,30 130,40 L-130,40 Q-170,40 -170,30 Z" fill="#6B7280" {...S} />
      {flash && <path d="M-10,40 L-50,130 L-10,130 L-40,230 L50,100 L10,100 L40,40 Z" fill="#F6C41C" {...S} />}
      {[-120, -60, 60, 120].map((x, i) => (
        <path key={x} d={`M${x},${60 + ((t * 300 + i * 40) % 120)} l-10,30`} stroke="#7cc3ef" strokeWidth={6} strokeLinecap="round" />
      ))}
    </g>
  );
};
export const Rain: React.FC<P> = ({t = 0, w = 1080}) => (
  <g>
    {Array.from({length: 60}).map((_, i) => {
      const x = (i * 97) % w;
      const y = ((i * 211 + t * 900) % 1900) - 50;
      return <path key={i} d={`M${x},${y} l-14,40`} stroke="#9cc6e6" strokeWidth={5} strokeLinecap="round" opacity={0.8} />;
    })}
  </g>
);
// enfant malade dans un lit (origine : bas du lit)
export const SickBed: React.FC<P> = ({t = 0}) => (
  <g>
    <rect x={-230} y={-120} width={460} height={60} fill="#8a5a33" {...S} />
    <rect x={-240} y={-200} width={30} height={200} fill="#6b4a30" {...S} />
    <rect x={210} y={-160} width={30} height={160} fill="#6b4a30" {...S} />
    <rect x={-200} y={-176} width={130} height={56} rx={22} fill="#fff" {...S} />
    <g transform="translate(-130,-205) scale(0.55)">
      <circle r={92} fill={K.skin[1]} {...S} />
      <path d="M-90,-10 Q-96,-94 0,-95 Q96,-94 90,-10 Q60,-50 0,-56 Q-60,-50 -90,-10 Z" fill="#1f1a18" {...S} />
      <path d="M-56,6 Q-32,-8 -8,6 M8,6 Q32,-8 56,6" fill="none" {...S} />
      <path d="M-16,56 Q0,44 16,56" fill="none" {...S} />
      <ellipse cx={-56} cy={40} rx={20} ry={13} fill="#E0453A" opacity={0.6} />
      <ellipse cx={56} cy={40} rx={20} ry={13} fill="#E0453A" opacity={0.6} />
      <path d="M10,48 L80,20" stroke="#fff" strokeWidth={12} />
      <path d="M10,48 L80,20" fill="none" stroke={K.ink} strokeWidth={3} />
      <circle cx={70 + Math.sin(t * 5) * 4} cy={-70} r={10} fill="#7cc3ef" {...S} strokeWidth={3} />
    </g>
    <path d="M-80,-120 Q-60,-190 60,-180 Q200,-180 210,-120 Z" fill="#3D7FD1" {...S} />
  </g>
);
export const MedBox: React.FC<P> = () => (
  <g>
    <rect x={-80} y={-120} width={160} height={120} rx={8} fill="#fff" {...S} />
    <rect x={-16} y={-96} width={32} height={72} fill="#E0332F" />
    <rect x={-36} y={-76} width={72} height={32} fill="#E0332F" />
    <rect x={-40} y={-150} width={34} height={30} rx={6} fill="#F3C531" {...S} strokeWidth={3} />
  </g>
);
export const Tshirt: React.FC<P> = ({t = 0, holes = 0, color = '#F39A2B'}) => (
  <g>
    <path d="M-110,-260 L-40,-280 Q0,-250 40,-280 L110,-260 L160,-190 L110,-160 L100,-180 L100,0 L-100,0 L-100,-180 L-110,-160 L-160,-190 Z" fill={color} {...S} />
    {holes >= 1 && <path d="M-50,-120 l18,-14 l14,10 l12,-12 l6,20 l-16,10 l-20,-4 Z" fill="#fff" {...S} strokeWidth={3} />}
    {holes >= 2 && <path d="M40,-60 l14,-16 l18,8 l2,22 l-20,8 l-12,-10 Z" fill="#fff" {...S} strokeWidth={3} />}
    {holes >= 2 && <rect x={-90} y={-60} width={50} height={46} fill="#7a8fb0" {...S} strokeWidth={3} strokeDasharray="8 6" />}
    {holes >= 3 && <path d="M60,-200 l12,-10 l16,6 l-4,18 l-18,4 Z" fill="#fff" {...S} strokeWidth={3} />}
  </g>
);
export const Phone: React.FC<P> = () => (
  <g>
    <rect x={-70} y={-260} width={140} height={260} rx={20} fill="#2c2c2c" {...S} />
    <rect x={-56} y={-236} width={112} height={196} rx={6} fill="#5aa9e6" />
    <circle cx={0} cy={-20} r={10} fill="#555" />
  </g>
);
export const Briefcase: React.FC<P> = () => (
  <g>
    <rect x={-40} y={-150} width={80} height={36} rx={10} fill="none" {...S} strokeWidth={10} />
    <rect x={-100} y={-125} width={200} height={125} rx={14} fill="#8a5a33" {...S} />
    <path d="M-100,-75 L100,-75" {...S} />
    <rect x={-16} y={-86} width={32} height={22} fill="#F3C531" {...S} strokeWidth={3} />
  </g>
);
export const GradCap: React.FC<P> = () => (
  <g>
    <path d="M-60,-60 L-60,-20 Q0,10 60,-20 L60,-60 Z" fill="#2c2c2c" {...S} />
    <path d="M-130,-90 L0,-140 L130,-90 L0,-40 Z" fill="#3a3a3a" {...S} />
    <path d="M90,-76 L90,-20" stroke="#F3C531" strokeWidth={6} />
    <circle cx={90} cy={-16} r={9} fill="#F3C531" />
  </g>
);
export const Clock: React.FC<P> = ({t = 0, w = 1}) => (
  <g transform={`scale(${w})`}>
    <circle cy={-90} r={90} fill="#fff" {...S} />
    {Array.from({length: 12}).map((_, i) => (
      <path key={i} transform={`translate(0,-90) rotate(${i * 30})`} d="M0,-78 L0,-66" {...S} strokeWidth={4} />
    ))}
    <path transform={`translate(0,-90) rotate(${t * 240})`} d="M0,0 L0,-66" {...S} strokeWidth={5} stroke="#E0332F" />
    <path transform={`translate(0,-90) rotate(${t * 20})`} d="M0,0 L0,-44" {...S} strokeWidth={7} />
    <circle cy={-90} r={8} fill={K.ink} />
  </g>
);
export const Gem: React.FC<P> = () => (
  <g>
    <path d="M-90,-120 L-50,-170 L50,-170 L90,-120 L0,0 Z" fill="#8FD3F4" {...S} />
    <path d="M-90,-120 L90,-120 M-50,-170 L-20,-120 L0,0 M50,-170 L20,-120 L0,0" fill="none" {...S} strokeWidth={3} />
  </g>
);
export const Crate: React.FC<P> = () => (
  <g>
    <rect x={-80} y={-110} width={160} height={110} fill="#C9A06A" {...S} />
    <path d="M-80,-55 L80,-55 M-80,-110 L80,0" stroke="#8a6a42" strokeWidth={5} />
  </g>
);
export const OldChair: React.FC<P> = () => (
  <g>
    <rect x={-50} y={-210} width={14} height={210} fill="#8a5a33" {...S} strokeWidth={4} />
    <rect x={36} y={-90} width={14} height={90} fill="#8a5a33" {...S} strokeWidth={4} />
    <rect x={-56} y={-100} width={112} height={18} fill="#a5733f" {...S} strokeWidth={4} />
    <rect x={-50} y={-210} width={90} height={16} fill="#a5733f" {...S} strokeWidth={4} transform="rotate(4 -50 -210)" />
  </g>
);
export const Question: React.FC<P> = ({w = 1, color = '#F6C41C'}) => (
  <text transform={`scale(${w})`} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={150} fill={color} stroke={K.ink} strokeWidth={8} paintOrder="stroke">
    ?
  </text>
);
// bulle de pensée ; inner = nom d'un objet de PROPS à dessiner dedans
export const Bubble: React.FC<P & {Inner?: React.FC<any>}> = ({Inner, inner_s = 0.8, w = 300}) => (
  <g>
    <circle cx={-w * 0.42} cy={w * 0.5} r={14} fill="#fff" {...S} strokeWidth={4} />
    <circle cx={-w * 0.3} cy={w * 0.36} r={22} fill="#fff" {...S} strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={w * 0.55} ry={w * 0.38} fill="#fff" {...S} />
    {Inner && <g transform={`translate(0,${w * 0.15}) scale(${inner_s})`}><Inner t={0} /></g>}
  </g>
);
export const Beach: React.FC<P> = () => (
  <g>
    <rect x={-150} y={-120} width={300} height={70} fill="#58b8e8" {...S} strokeWidth={3} />
    <rect x={-150} y={-50} width={300} height={50} fill="#F2D88A" {...S} strokeWidth={3} />
    <circle cx={90} cy={-170} r={34} fill="#F6C41C" {...S} strokeWidth={3} />
    <path d="M-80,-40 Q-88,-120 -60,-190" fill="none" stroke="#8a5a33" strokeWidth={10} strokeLinecap="round" />
    {[-150, -100, -50, 0].map((a, i) => (
      <path key={i} transform={`translate(-60,-190) rotate(${a})`} d="M0,0 Q30,-16 64,4 Q30,-4 0,0 Z" fill="#3f8f45" {...S} strokeWidth={3} />
    ))}
  </g>
);
export const EmptyBowl: React.FC<P> = () => <Bowl full={false} />;
export const NotEqual: React.FC<P> = () => (
  <g stroke={K.ink} strokeWidth={16} strokeLinecap="round">
    <path d="M-50,-20 L50,-20 M-50,20 L50,20" />
    <path d="M30,-60 L-30,60" stroke="#E0332F" />
  </g>
);
export const CycleArrow: React.FC<P> = ({w = 1, color = '#F6C41C'}) => (
  <path transform={`scale(${w})`} d="M0,-26 L120,-26 L120,-52 L180,0 L120,52 L120,26 L0,26 Z" fill={color} {...S} />
);
export const Kid: React.FC<P> = ({t = 0}) => <Person look={{kid: true, shirt: 'yellow', hair: 'curly', skin: 1}} t={t} />;

// cadre rouge qui se dessine (pour pointer un élément) — origine au centre
export const Box: React.FC<P> = ({w = 400, h = 200, t = 0, at = 0, color = '#E0332F'}) => {
  const per = 2 * (w + h);
  const u = Math.max(0, Math.min(1, (t - at) / 0.35));
  return <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="none" stroke={color} strokeWidth={12} strokeDasharray={per} strokeDashoffset={per * (1 - u)} strokeLinecap="round" />;
};

export const PROPS2: Record<string, React.FC<any>> = {
  box: Box,
  sun: Sun, sack: Sack, faucet: Faucet, bulb: Bulb, toilet: Toilet, bowl: Bowl, emptybowl: EmptyBowl, plate: Plate, piggy: Piggy,
  shield: Shield, safe: Safe, storm: Storm, rain: Rain, sickbed: SickBed, medbox: MedBox, tshirt: Tshirt, phone: Phone,
  briefcase: Briefcase, gradcap: GradCap, clock: Clock, gem: Gem, crate: Crate, oldchair: OldChair, question: Question,
  bubble: Bubble, beach: Beach, notequal: NotEqual, cyclearrow: CycleArrow, kid: Kid,
};
