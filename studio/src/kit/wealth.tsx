import React from 'react';
import {C, FONT, STROKE} from '../brand';

// ======== Série « Pyramide de la richesse » : objets dédiés (style compatible look crayon) ========

// Pyramide à 5 niveaux : niveau `hi` mis en évidence, les autres grisés ; numéros sur le côté
const LV = ['#8E6B4A', '#C98B5B', '#E3B35E', '#8CC084', '#6FA8DC'];
export const Pyramid: React.FC<{hi?: number; t: number; reveal?: number}> = ({hi = 1, t, reveal = 1}) => {
  const H = 160, top = -5 * H;
  return (
    <g>
      {[1, 2, 3, 4, 5].map((n) => {
        const y1 = -(n - 1) * H, y0 = y1 - H;
        const w1 = 520 - (n - 1) * 92, w0 = 520 - n * 92;
        const vis = Math.max(0, Math.min(1, reveal * 5 - (n - 1)));
        const on = n === hi;
        return (
          <g key={n} opacity={vis} transform={`translate(0,${(1 - vis) * 40})`}>
            <path d={`M${-w1},${y1} L${w1},${y1} L${w0},${y0} L${-w0},${y0} Z`} fill={LV[n - 1]} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
            {!on && <path d={`M${-w1},${y1} L${w1},${y1} L${w0},${y0} L${-w0},${y0} Z`} fill="white" opacity={0.45} />}
            {on && <path d={`M${-w1 - 10},${y1 + 8} L${w1 + 10},${y1 + 8} L${w0 + 10},${y0 - 8} L${-w0 - 10},${y0 - 8} Z`} fill="none" stroke="#FFD23F" strokeWidth={10} strokeLinejoin="round" opacity={0.6 + 0.4 * Math.sin(t * 6)} />}
            <g transform={`translate(${w1 + 40},${y1 - H / 2})`}>
              <circle r={34} fill="white" stroke={C.ink} strokeWidth={5} />
              <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={C.ink}>{n}</text>
            </g>
          </g>
        );
      })}
      <g opacity={Math.max(0, Math.min(1, reveal * 5 - 4))} transform={`translate(0,${top - 40})`}>
        <path d="M-40,0 L-40,-50 L-20,-30 L0,-60 L20,-30 L40,-50 L40,0 Z" fill="#FFD23F" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g>
  );
};

// Flèche dessinée qui pointe (animation d'accroche) ; dir en degrés
export const Arrow: React.FC<{t: number; color?: string}> = ({t, color = '#FF4D5E'}) => {
  const k = Math.sin(t * 8) * 12;
  return (
    <g transform={`translate(${k},0)`}>
      <path d="M-170,-22 L20,-22 L20,-60 L110,0 L20,60 L20,22 L-170,22 Z" fill={color} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    </g>
  );
};

// Cadre rectangulaire qui « entoure » un élément (tracé progressif)
export const Box: React.FC<{w: number; h: number; p: number; color?: string}> = ({w, h, p, color = '#FF4D5E'}) => {
  const L = 2 * (w + h);
  return <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="none" stroke={color} strokeWidth={12} strokeDasharray={`${L * Math.min(1, p)} ${L}`} strokeLinecap="round" />;
};

// Cabane en tôle ondulée
export const Shack: React.FC<{color?: string; door?: string}> = ({color = '#9AA6B8', door = '#6B4A2E'}) => (
  <g>
    <rect x={-170} y={-230} width={340} height={230} fill={color} stroke={C.ink} strokeWidth={STROKE} />
    {Array.from({length: 9}).map((_, k) => <line key={k} x1={-150 + k * 38} y1={-230} x2={-150 + k * 38} y2={0} stroke="#7A8698" strokeWidth={6} />)}
    <rect x={-40} y={-150} width={90} height={150} fill={door} stroke={C.ink} strokeWidth={STROKE} />
    <rect x={80} y={-180} width={60} height={50} fill="#BFE6FF" stroke={C.ink} strokeWidth={5} />
    <path d="M-200,-220 L200,-260 L210,-230 L-190,-190 Z" fill="#B7BFCC" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    {Array.from({length: 10}).map((_, k) => <line key={k} x1={-190 + k * 40} y1={-195 - k * 4} x2={-195 + k * 40} y2={-222 - k * 4} stroke="#8E96A8" strokeWidth={5} />)}
    <rect x={-120} y={-275} width={50} height={22} fill="#C7A27A" stroke={C.ink} strokeWidth={4} transform="rotate(-6 -95 -264)" />
  </g>
);

export const Tap: React.FC<{dry?: boolean; t: number}> = ({dry = true, t}) => (
  <g>
    <rect x={-20} y={-160} width={40} height={160} fill="#8E96A8" stroke={C.ink} strokeWidth={STROKE} />
    <path d="M-20,-150 L-90,-150 Q-110,-150 -110,-130 L-110,-110 L-80,-110 L-80,-125 L-20,-125 Z" fill="#B7BFCC" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <rect x={-10} y={-190} width={20} height={30} fill="#FF4D5E" stroke={C.ink} strokeWidth={4} />
    {dry ? <circle cx={-95} cy={-95 + ((t * 40) % 30)} r={6} fill="#9FD8FF" stroke={C.ink} strokeWidth={2} opacity={0.5} /> : <rect x={-102} y={-108} width={14} height={120} fill="#9FD8FF" />}
  </g>
);
export const Bulb: React.FC<{on?: boolean}> = ({on = false}) => (
  <g>
    <line x1={0} y1={-200} x2={0} y2={-110} stroke={C.ink} strokeWidth={5} />
    <rect x={-20} y={-115} width={40} height={30} fill="#8E96A8" stroke={C.ink} strokeWidth={4} />
    <circle cx={0} cy={-50} r={44} fill={on ? '#FFF3A8' : '#D9D9E0'} stroke={C.ink} strokeWidth={STROKE} />
    <path d="M-12,-50 L-4,-30 L4,-50 L12,-30" fill="none" stroke="#8E96A8" strokeWidth={4} />
  </g>
);
export const Toilet: React.FC = () => (
  <g>
    <rect x={-50} y={-200} width={100} height={80} rx={12} fill="white" stroke={C.ink} strokeWidth={STROKE} />
    <path d="M-80,-110 L80,-110 Q80,-40 30,-30 L30,0 L-30,0 L-30,-30 Q-80,-40 -80,-110 Z" fill="white" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <ellipse cx={0} cy={-110} rx={70} ry={16} fill="#E3E8F0" stroke={C.ink} strokeWidth={5} />
  </g>
);
export const Coin: React.FC = () => (
  <g>
    <circle r={46} fill="#FFD23F" stroke={C.ink} strokeWidth={STROKE} />
    <circle r={32} fill="none" stroke="#E0A92E" strokeWidth={5} />
    <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#B07A14">$</text>
  </g>
);
export const Bowl: React.FC<{full?: number}> = ({full = 1}) => (
  <g>
    {full > 0 && <ellipse cx={0} cy={-46} rx={100 * full} ry={34 * full} fill="#F4E1B5" stroke={C.ink} strokeWidth={4} />}
    {full > 0 && [[-40, -60], [10, -70], [40, -52]].map(([x, y], k) => <circle key={k} cx={x * full} cy={y} r={10 * full} fill="#FFFFFF" stroke={C.ink} strokeWidth={2} />)}
    <path d="M-120,-50 L120,-50 Q110,40 0,40 Q-110,40 -120,-50 Z" fill="#C8423B" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M-90,-30 Q0,-10 90,-30" fill="none" stroke="white" strokeWidth={6} opacity={0.4} />
  </g>
);
export const Pills: React.FC = () => (
  <g>
    <rect x={-60} y={-160} width={120} height={160} rx={18} fill="#F4F1EA" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-70} y={-195} width={140} height={44} rx={10} fill="#3D7BFF" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-40} y={-120} width={80} height={60} rx={8} fill="white" stroke={C.ink} strokeWidth={4} />
    <path d="M-12,-100 L12,-100 M0,-112 L0,-88" stroke="#FF4D5E" strokeWidth={8} />
  </g>
);
export const Calendar: React.FC<{n?: number}> = ({n = 30}) => (
  <g>
    <rect x={-110} y={-120} width={220} height={220} rx={16} fill="white" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-110} y={-120} width={220} height={60} rx={16} fill="#C8423B" stroke={C.ink} strokeWidth={STROKE} />
    {[-60, 60].map((x) => <rect key={x} x={x - 8} y={-140} width={16} height={40} rx={6} fill={C.ink} />)}
    <text y={55} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={90} fill={C.ink}>{n}</text>
  </g>
);
export const Shirt: React.FC<{worn?: boolean}> = ({worn = true}) => (
  <g>
    <path d="M-70,-120 L-130,-80 L-100,-30 L-70,-50 L-70,90 L70,90 L70,-50 L100,-30 L130,-80 L70,-120 Q0,-80 -70,-120 Z" fill="#7FA6C9" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    {worn && <g fill="#5E86A8" stroke={C.ink} strokeWidth={3}><circle cx={-30} cy={10} r={16} /><rect x={20} y={40} width={34} height={26} rx={4} fill="#C98B5B" /><path d="M-60,70 l10,-14 l10,14 l10,-14" fill="none" /></g>}
  </g>
);
export const Suitcase: React.FC = () => (
  <g>
    <rect x={-40} y={-150} width={80} height={40} rx={14} fill="none" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-110} y={-120} width={220} height={150} rx={20} fill="#FF8FB8" stroke={C.ink} strokeWidth={STROKE} />
    <circle cx={-50} cy={-50} r={22} fill="#FFD23F" stroke={C.ink} strokeWidth={4} />
    <path d="M20,-80 L80,-80 L50,-30 Z" fill="#3DD68C" stroke={C.ink} strokeWidth={4} />
  </g>
);
// Cycle de la pauvreté : 3 étapes autour d'un cercle de flèches qui tourne
export const Cycle: React.FC<{t: number; labels: string[]; lit: number}> = ({t, labels, lit}) => {
  const R = 230;
  return (
    <g>
      <g transform={`rotate(${t * 25})`}>
        {[0, 1, 2].map((k) => (
          <g key={k} transform={`rotate(${k * 120})`}>
            <path d={`M${R},0 A${R},${R} 0 0 1 ${R * Math.cos(1.6)},${R * Math.sin(1.6)}`} fill="none" stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
            <path d={`M${R},0 A${R},${R} 0 0 1 ${R * Math.cos(1.6)},${R * Math.sin(1.6)}`} fill="none" stroke="#FF4D5E" strokeWidth={12} strokeLinecap="round" />
            <path d={`M${R * Math.cos(1.6) + 6},${R * Math.sin(1.6) - 34} L${R * Math.cos(1.75)},${R * Math.sin(1.75)} L${R * Math.cos(1.6) + 36},${R * Math.sin(1.6) + 12} Z`} fill="#FF4D5E" stroke={C.ink} strokeWidth={4} />
          </g>
        ))}
      </g>
      {labels.map((l, k) => {
        const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3;
        const on = k < lit;
        return (
          <g key={k} transform={`translate(${Math.cos(a) * R * 1.05},${Math.sin(a) * R * 1.05}) scale(${on ? 1 : 0.85})`} opacity={on ? 1 : 0.35}>
            <rect x={-l.length * 15 - 24} y={-36} width={l.length * 30 + 48} height={72} rx={36} fill={on ? '#FFD23F' : 'white'} stroke={C.ink} strokeWidth={5} />
            <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={C.ink}>{l}</text>
          </g>
        );
      })}
    </g>
  );
};
