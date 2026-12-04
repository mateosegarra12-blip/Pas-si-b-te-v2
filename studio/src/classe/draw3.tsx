// Objets du niveau 1 « Mélenchon » (supermarché, budget, piège…), même trait que le reste.
import React from 'react';
import {K} from './theme';

const S = {stroke: K.ink, strokeWidth: K.lw, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
type P = {w?: number; t?: number; label?: string; value?: string; color?: string; [k: string]: any};
const Txt: React.FC<{x?: number; y: number; size: number; fill?: string; children: any}> = ({x = 0, y, size, fill = K.ink, children}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={size} fill={fill}>{children}</text>
);

export const FridgeOpen: React.FC<P> = () => (
  <g>
    <rect x={-120} y={-460} width={240} height={460} rx={10} fill="#e9eef2" {...S} />
    <rect x={-100} y={-440} width={200} height={420} fill="#f7fbff" {...S} strokeWidth={3} />
    {[-330, -220, -110].map((y) => <path key={y} d={`M-100,${y} L100,${y}`} stroke="#9fb3c4" strokeWidth={4} />)}
    <rect x={-60} y={-140} width={34} height={30} fill="#E0563F" {...S} strokeWidth={3} />
    <path d="M120,-460 L200,-430 L200,-20 L120,0 Z" fill="#fbfbfb" {...S} />
    <circle cx={60} cy={-280} r={6} fill="#9fb3c4" />
  </g>
);
export const Chart: React.FC<P> = () => (
  <g>
    <rect x={-150} y={-230} width={300} height={230} fill="#fff" {...S} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-110 + i * 60} y={-60 - i * 40} width={36} height={50 + i * 40} fill="#bfe5c4" {...S} strokeWidth={3} />)}
    <path d="M-120,-60 L-50,-100 L10,-90 L90,-190" fill="none" stroke="#3E9B4F" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M90,-190 L60,-185 M90,-190 L88,-160" stroke="#3E9B4F" strokeWidth={10} strokeLinecap="round" />
  </g>
);
export const Tooth: React.FC<P> = ({t = 0}) => (
  <g transform={`rotate(${Math.sin(t * 10) * 4})`}>
    <path d="M-80,-200 Q-90,-250 -40,-250 Q0,-230 40,-250 Q90,-250 80,-200 Q75,-140 60,-60 Q50,0 30,0 Q15,0 10,-60 Q0,-80 -10,-60 Q-15,0 -30,0 Q-50,0 -60,-60 Q-75,-140 -80,-200 Z" fill="#fff" {...S} />
    <path d="M30,-220 L10,-180 L30,-160 L5,-120" fill="none" stroke="#E0332F" strokeWidth={6} />
  </g>
);
// balance du budget : penche quand tilt>0
export const Balance: React.FC<P> = ({t = 0, tiltAt, left = '€', right = 'DÉPENSES', tilt = -18}) => {
  const u = tiltAt === undefined ? 0 : Math.max(0, Math.min(1, (t - tiltAt) / 0.5));
  const a = tilt * u + (u > 0 ? Math.sin((t - tiltAt) * 12) * 3 * (1 - u) : 0);
  return (
    <g>
      <path d="M0,0 L0,-260" {...S} strokeWidth={10} />
      <path d="M-70,0 L70,0" {...S} strokeWidth={10} />
      <g transform={`translate(0,-260) rotate(${a})`}>
        <path d="M-210,0 L210,0" {...S} strokeWidth={10} />
        <g transform={`translate(-200,0) rotate(${-a})`}>
          <path d="M0,0 L-50,90 M0,0 L50,90" {...S} strokeWidth={3} />
          <path d="M-70,90 Q0,130 70,90 Z" fill="#F3C531" {...S} />
          <Txt y={84} size={left.length > 4 ? 24 : 30}>{left}</Txt>
        </g>
        <g transform={`translate(200,0) rotate(${-a})`}>
          <path d="M0,0 L-50,90 M0,0 L50,90" {...S} strokeWidth={3} />
          <path d="M-70,90 Q0,130 70,90 Z" fill="#E0563F" {...S} />
          <Txt y={84} size={right.length > 6 ? 24 : 30}>{right}</Txt>
        </g>
      </g>
      <circle cy={-260} r={14} fill="#888" {...S} />
    </g>
  );
};
export const Cage: React.FC<P> = ({w = 380}) => (
  <g>
    <rect x={-w / 2} y={-w * 1.4} width={w} height={22} rx={8} fill="#6b6f76" {...S} />
    <rect x={-w / 2} y={-22} width={w} height={22} rx={8} fill="#6b6f76" {...S} />
    {Array.from({length: 7}).map((_, i) => <rect key={i} x={-w / 2 + 10 + i * ((w - 30) / 6)} y={-w * 1.4 + 20} width={12} height={w * 1.4 - 40} fill="#8a9099" {...S} strokeWidth={3} />)}
    <rect x={-40} y={-w * 0.7} width={80} height={60} rx={10} fill="#F3C531" {...S} />
    <circle cy={-w * 0.7 + 34} r={9} fill={K.ink} />
  </g>
);
export const Cake: React.FC<P> = () => (
  <g>
    <rect x={-110} y={-120} width={220} height={120} rx={10} fill="#F2A7B8" {...S} />
    <path d="M-110,-90 Q-80,-60 -55,-90 Q-25,-60 0,-90 Q25,-60 55,-90 Q80,-60 110,-90" fill="none" stroke="#fff" strokeWidth={14} />
    <rect x={-8} y={-180} width={16} height={60} fill="#fff" {...S} strokeWidth={3} />
    <path d="M0,-200 Q-10,-185 0,-180 Q10,-185 0,-200 Z" fill="#F28B1F" {...S} strokeWidth={2} />
  </g>
);
export const Pasta: React.FC<P> = ({value = '0,89 €'}) => (
  <g>
    <path d="M-70,0 L-80,-230 L80,-230 L70,0 Z" fill="#3D7FD1" {...S} />
    <rect x={-50} y={-180} width={100} height={90} rx={10} fill="#F3E7B0" {...S} strokeWidth={3} />
    {[-30, -10, 10, 30].map((x) => <path key={x} d={`M${x},-170 L${x + 6},-100`} stroke="#d9b45a" strokeWidth={6} />)}
    <Txt y={-40} size={26} fill="#fff">PÂTES</Txt>
    <g transform="translate(70,-250) rotate(10)"><PriceTag value={value} /></g>
  </g>
);
export const PriceTag: React.FC<P> = ({value = '1 €', color = '#F6C41C'}) => (
  <g>
    <path d="M-70,-30 L50,-30 L80,0 L50,30 L-70,30 Z" fill={color} {...S} strokeWidth={4} />
    <circle cx={46} cy={0} r={6} fill="#fff" {...S} strokeWidth={2} />
    <Txt x={-12} y={11} size={30}>{value}</Txt>
  </g>
);
export const BigPack: React.FC<P> = () => (
  <g>
    <rect x={-150} y={-260} width={300} height={260} fill="#C9A06A" {...S} />
    <path d="M-150,-200 L150,-200" stroke="#8a6a42" strokeWidth={5} />
    <rect x={-100} y={-150} width={200} height={90} fill="#fff" {...S} strokeWidth={3} />
    <Txt y={-92} size={44}>LOT x10</Txt>
  </g>
);
export const Wallet: React.FC<P> = ({t = 0}) => (
  <g>
    <rect x={-120} y={-150} width={240} height={150} rx={18} fill="#7a4a2a" {...S} />
    <path d="M-120,-110 Q0,-60 120,-110" fill="none" {...S} />
    <path d={`M${-30 + Math.sin(t * 6) * 10},-190 l20,-14 l20,14`} fill="none" stroke="#bbb" strokeWidth={5} strokeLinecap="round" />
    <path d={`M${20 + Math.cos(t * 6) * 10},-215 l15,-10 l15,10`} fill="none" stroke="#bbb" strokeWidth={5} strokeLinecap="round" />
  </g>
);
// courants d'air froid (logement mal isolé)
export const Draft: React.FC<P> = ({t = 0}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const u = (t * 0.8 + i / 3) % 1;
      return <path key={i} d={`M${u * 300},${i * 50} q40,-30 80,0 t80,0`} fill="none" stroke="#7cc3ef" strokeWidth={8} strokeLinecap="round" opacity={1 - u} />;
    })}
    {[0, 1, 2, 3].map((i) => {
      const y = ((t * 120 + i * 70) % 260);
      return <g key={'f' + i} transform={`translate(${60 + i * 70},${y - 40}) rotate(${t * 90})`}><path d="M-14,0 L14,0 M0,-14 L0,14 M-10,-10 L10,10 M-10,10 L10,-10" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></g>;
    })}
  </g>
);
export const AlarmClock: React.FC<P> = ({t = 0}) => (
  <g transform={`rotate(${Math.sin(t * 40) * 6})`}>
    <circle cx={-60} cy={-170} r={30} fill="#E0332F" {...S} />
    <circle cx={60} cy={-170} r={30} fill="#E0332F" {...S} />
    <circle cy={-100} r={90} fill="#E0332F" {...S} />
    <circle cy={-100} r={70} fill="#fff" {...S} strokeWidth={3} />
    <path d="M0,-100 L0,-150 M0,-100 L35,-100" {...S} strokeWidth={7} />
    <path d="M-60,-20 L-75,5 M60,-20 L75,5" {...S} strokeWidth={8} />
  </g>
);
export const Bed: React.FC<P> = () => (
  <g>
    <rect x={-260} y={-120} width={520} height={60} fill="#8a5a33" {...S} />
    <rect x={-270} y={-230} width={30} height={230} fill="#6b4a30" {...S} />
    <rect x={240} y={-170} width={30} height={170} fill="#6b4a30" {...S} />
    <rect x={-235} y={-185} width={140} height={60} rx={24} fill="#fff" {...S} />
    <path d="M-110,-120 Q-90,-200 60,-190 Q230,-190 240,-120 Z" fill="#8A62C9" {...S} />
  </g>
);

// billet de banque (valeur au choix : « 1 000 € »)
export const Banknote: React.FC<P> = ({value = '1 000 €', w = 1}) => (
  <g transform={`scale(${w}) rotate(-6)`}>
    <rect x={-190} y={-95} width={380} height={190} rx={14} fill="#8FD19E" {...S} />
    <rect x={-160} y={-68} width={320} height={136} rx={10} fill="none" stroke="#3E9B4F" strokeWidth={5} />
    <circle cx={-105} cy={0} r={42} fill="#C8EBCF" {...S} strokeWidth={4} />
    <Txt x={-105} y={14} size={40} fill="#2F8A4C">€</Txt>
    <Txt x={value.length > 7 ? 62 : 55} y={value.length > 7 ? 17 : 20} size={value.length > 7 ? 46 : 58} fill={K.ink}>{value}</Txt>
  </g>
);
// calculatrice (les courses deviennent un calcul)
export const Calc: React.FC<P> = ({t = 0}) => (
  <g>
    <rect x={-120} y={-330} width={240} height={330} rx={22} fill="#4a5363" {...S} />
    <rect x={-95} y={-305} width={190} height={70} rx={8} fill="#cfe8c4" {...S} strokeWidth={3} />
    <Txt x={20} y={-253} size={40}>{String(Math.floor((t * 7) % 10)) + ',' + String(Math.floor((t * 13) % 100)).padStart(2, '0')}</Txt>
    {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => (
      <rect key={r * 3 + c} x={-90 + c * 64} y={-215 + r * 52} width={52} height={40} rx={8} fill={c === 2 && r === 3 ? '#E0563F' : '#eef0f3'} {...S} strokeWidth={3} />
    )))}
  </g>
);

// jauge « dégâts » : barre qui se remplit (p de 0 à 1), du jaune au rouge, avec le pourcentage
export const Meter: React.FC<P> = ({p = 0, label = 'SCHADEN', final, w = 760}) => {
  const q = Math.max(0, Math.min(1, p));
  const col = q > 0.66 ? '#E0332F' : q > 0.3 ? '#F28B1F' : '#F2C12E';
  const txt = final && q > 0 && q < 0.02 ? final : `${Math.round(q * 100)} %`;
  return (
    <g>
      <Txt y={-58} size={44}>{label}</Txt>
      <rect x={-w / 2} y={-34} width={w} height={68} rx={34} fill="#fff" {...S} />
      <rect x={-w / 2} y={-34} width={Math.max(68, w * q)} height={68} rx={34} fill={col} {...S} />
      <Txt x={w / 2 - 95} y={17} size={46}>{txt}</Txt>
    </g>
  );
};

export const PROPS3: Record<string, React.FC<any>> = {
  fridgeopen: FridgeOpen, chart: Chart, tooth: Tooth, balance: Balance, cage: Cage, cake: Cake, pasta: Pasta,
  pricetag: PriceTag, bigpack: BigPack, wallet: Wallet, draft: Draft, alarm: AlarmClock, bed: Bed, banknote: Banknote, calc: Calc, meter: Meter,
};
