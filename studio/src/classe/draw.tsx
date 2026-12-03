// Personnages et objets dessinés (SVG), trait noir épais, aplats de couleur.
// Origine de chaque élément : centre-bas (les pieds / la base), sauf indication.
import React from 'react';
import {K} from './theme';

const S = {stroke: K.ink, strokeWidth: K.lw, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

// ------------------------------------------------------------------ personnage
export type PersonLook = {
  skin?: number | string; // index dans K.skin ou couleur
  shirt?: string; // nom (K.shirt) ou couleur
  hair?: 'short' | 'bun' | 'long' | 'bald' | 'curly' | 'none' | 'helmet';
  glasses?: boolean;
  pants?: string;
  tie?: boolean;
  kid?: boolean;
  hairColor?: string;
  jacket?: string; // veste par-dessus le t-shirt
};
export type Pose = 'idle' | 'wave' | 'both' | 'shrug' | 'hold';
export type Mood = 'neutral' | 'happy' | 'sad' | 'surprised' | 'eyesClosed';

const col = (c: string | undefined, table: Record<string, string>, d: string) => (c ? table[c] ?? c : d);

// beat : réaction automatique sur un mot important (age = secondes depuis le mot, kind 0..3)
export const Person: React.FC<{look?: PersonLook; pose?: Pose; mood?: Mood; t: number; seed?: number; beat?: {age: number; kind: number}}> = ({
  look = {},
  pose = 'idle',
  mood = 'neutral',
  t,
  seed = 0,
  beat,
}) => {
  const bu = beat ? Math.min(1, beat.age / 0.7) : 1;
  const env = beat ? Math.sin(Math.PI * bu) : 0;
  const hop = beat && beat.kind === 0 ? -26 * Math.sin(Math.PI * Math.min(1, beat.age / 0.32)) : 0;
  const tilt = beat && beat.kind === 2 ? 9 * env * (seed % 2 ? 1 : -1) : 0;
  const skin = typeof look.skin === 'string' ? look.skin : K.skin[(look.skin ?? 0) % K.skin.length];
  const shirt = col(look.shirt, K.shirt, K.shirt.orange);
  const pants = look.pants ?? K.pants;
  // respiration légère + clignement
  const bob = Math.sin((t + seed * 0.37) * Math.PI * 1.1) * 2.5;
  const ph = (t + seed * 0.91) % 3.4;
  const blink = mood === 'eyesClosed' || (ph > 3.25 && ph < 3.4);
  const armL = (pose === 'both' ? -150 : pose === 'shrug' ? -55 : 0) + (beat && beat.kind === 3 && pose === 'idle' ? -130 * env : 0);
  const armR = (pose === 'wave' || pose === 'both' ? 150 + Math.sin(t * 9) * 8 : pose === 'shrug' ? 55 : pose === 'hold' ? -70 : 0) + (beat && beat.kind === 1 && pose === 'idle' ? 130 * env : 0);
  const k = look.kid ? 0.72 : 1;
  return (
    <g transform={`scale(${k}) translate(0,${hop})`}>
      {/* chaussures */}
      <ellipse cx={-27} cy={-10} rx={29} ry={13} fill={K.shoes} {...S} />
      <ellipse cx={27} cy={-10} rx={29} ry={13} fill={K.shoes} {...S} />
      {/* jambes */}
      <rect x={-46} y={-205} width={40} height={192} fill={pants} {...S} />
      <rect x={6} y={-205} width={40} height={192} fill={pants} {...S} />
      <g transform={`translate(0,${bob})`}>
        {/* bras gauche (écran) */}
        <g transform={`rotate(${armL} -74 -350)`}>
          <rect x={-96} y={-350} width={24} height={150} rx={10} fill={skin} {...S} />
          <circle cx={-84} cy={-198} r={15} fill={skin} {...S} />
        </g>
        <g transform={`rotate(${armR} 74 -350)`}>
          <rect x={72} y={-350} width={24} height={150} rx={10} fill={skin} {...S} />
          <circle cx={84} cy={-198} r={15} fill={skin} {...S} />
        </g>
        {/* t-shirt */}
        <path d="M-70,-368 L70,-368 L98,-318 L76,-304 L66,-318 L62,-196 L-62,-196 L-66,-318 L-76,-304 L-98,-318 Z" fill={shirt} {...S} />
        {look.jacket && (
          <>
            <path d="M-70,-368 L-6,-368 L-6,-196 L-62,-196 L-66,-318 L-76,-304 L-98,-318 Z" fill={look.jacket} {...S} />
            <path d="M70,-368 L6,-368 L6,-196 L62,-196 L66,-318 L76,-304 L98,-318 Z" fill={look.jacket} {...S} />
            <circle cx={-18} cy={-300} r={5} fill={K.ink} />
            <circle cx={-18} cy={-250} r={5} fill={K.ink} />
          </>
        )}
        {look.tie && <path d="M0,-362 L-10,-338 L0,-262 L10,-338 Z" fill="#B23A3A" {...S} strokeWidth={3} />}
        {look.glasses === undefined && shirt === K.shirt.white && <path d="M-14,-366 Q0,-330 14,-366" fill="none" {...S} strokeWidth={3} />}
        {/* cou */}
        <rect x={-14} y={-385} width={28} height={22} fill={skin} {...S} />
        {/* tête */}
        <g transform={`translate(0,-472) rotate(${tilt})`}>
          {look.hair === 'long' && <path d="M-98,-10 Q-104,-100 0,-104 Q104,-100 98,-10 L104,95 L66,95 L70,10 L-70,10 L-66,95 L-104,95 Z" fill="#1f1a18" {...S} />}
          <circle cx={-92} cy={8} r={17} fill={skin} {...S} />
          <circle cx={92} cy={8} r={17} fill={skin} {...S} />
          <circle cx={0} cy={0} r={92} fill={skin} {...S} />
          {/* cheveux */}
          {look.hair !== 'none' && look.hair !== 'bald' && look.hair !== 'helmet' && (
            <path
              d={
                look.hair === 'curly'
                  ? 'M-92,-6 Q-100,-96 0,-98 Q100,-96 92,-6 Q80,-30 66,-40 Q50,-24 34,-44 Q18,-26 0,-46 Q-18,-26 -34,-44 Q-50,-24 -66,-40 Q-80,-30 -92,-6 Z'
                  : 'M-90,-10 Q-96,-94 0,-95 Q96,-94 90,-10 Q84,-44 60,-52 Q40,-38 18,-56 Q-6,-40 -30,-56 Q-56,-40 -74,-50 Q-88,-36 -90,-10 Z'
              }
              fill={look.hairColor ?? '#1f1a18'}
              {...S}
            />
          )}
          {look.hair === 'bun' && <circle cx={0} cy={-104} r={26} fill="#1f1a18" {...S} />}
          {look.hair === 'bald' && (
            <>
              <path d="M-90,10 Q-96,-40 -70,-60 L-60,-20 Z" fill="#8d8d8d" {...S} strokeWidth={3} />
              <path d="M90,10 Q96,-40 70,-60 L60,-20 Z" fill="#8d8d8d" {...S} strokeWidth={3} />
            </>
          )}
          {look.hair === 'helmet' && (
            <>
              <path d="M-96,-14 Q-96,-110 0,-112 Q96,-110 96,-14 Z" fill="#F2C12E" {...S} />
              <rect x={-112} y={-22} width={224} height={18} rx={8} fill="#F2C12E" {...S} />
            </>
          )}
          {/* joues */}
          <ellipse cx={-56} cy={42} rx={17} ry={11} fill={K.cheek} opacity={0.5} />
          <ellipse cx={56} cy={42} rx={17} ry={11} fill={K.cheek} opacity={0.5} />
          {/* yeux */}
          {blink ? (
            <>
              <path d="M-56,6 Q-32,22 -8,6" fill="none" {...S} />
              <path d="M8,6 Q32,22 56,6" fill="none" {...S} />
            </>
          ) : (
            <>
              <circle cx={-31} cy={0} r={mood === 'surprised' ? 28 : 25} fill="#fff" {...S} />
              <circle cx={31} cy={0} r={mood === 'surprised' ? 28 : 25} fill="#fff" {...S} />
              <circle cx={-29} cy={3} r={9} fill={K.ink} />
              <circle cx={33} cy={3} r={9} fill={K.ink} />
              {mood === 'sad' && (
                <>
                  <path d="M-58,-30 L-10,-22" {...S} />
                  <path d="M58,-30 L10,-22" {...S} />
                </>
              )}
            </>
          )}
          {look.glasses && (
            <g fill="none" {...S} strokeWidth={4}>
              <circle cx={-31} cy={0} r={31} />
              <circle cx={31} cy={0} r={31} />
              <path d="M-1,0 L1,0" />
            </g>
          )}
          {/* bouche */}
          {mood === 'happy' ? (
            <path d="M-18,44 Q0,62 18,44" fill="none" {...S} strokeWidth={4} />
          ) : mood === 'sad' ? (
            <path d="M-16,56 Q0,44 16,56" fill="none" {...S} strokeWidth={4} />
          ) : mood === 'surprised' ? (
            <ellipse cx={0} cy={52} rx={10} ry={13} fill="#5a2a22" {...S} strokeWidth={4} />
          ) : (
            <path d="M-14,50 Q0,56 14,50" fill="none" {...S} strokeWidth={4} />
          )}
        </g>
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ objets
type P = {w?: number; color?: string; t?: number; label?: string; value?: string; head?: string; p?: number};

export const Window: React.FC<P> = ({w = 240}) => (
  <g>
    <rect x={-w / 2 - 18} y={-30} width={w + 36} height={16} fill="#7a5233" {...S} />
    <rect x={-w / 2} y={-14} width={w} height={250} fill="#a9d2ee" {...S} />
    <path d={`M0,-14 L0,236`} {...S} />
    <rect x={-w / 2 - 20} y={-14} width={46} height={262} fill="#F2C12E" {...S} />
    <rect x={w / 2 - 26} y={-14} width={46} height={262} fill="#F2C12E" {...S} />
  </g>
);
export const Frame: React.FC<P> = () => (
  <g>
    <rect x={-42} y={-38} width={84} height={76} fill="#8a5a33" {...S} />
    <rect x={-28} y={-24} width={56} height={48} fill="#f6efd8" {...S} strokeWidth={3} />
    <circle cx={-11} cy={-8} r={6} fill="#c96" {...S} strokeWidth={2} />
    <rect x={-17} y={0} width={12} height={18} fill="#e06a4f" {...S} strokeWidth={2} />
    <circle cx={11} cy={-8} r={6} fill="#c96" {...S} strokeWidth={2} />
    <rect x={5} y={0} width={12} height={18} fill="#3d7fd1" {...S} strokeWidth={2} />
  </g>
);
export const TvCabinet: React.FC<P> = () => (
  <g>
    <rect x={-120} y={-190} width={240} height={190} fill="#8a5a33" {...S} />
    <path d="M0,-190 L0,0" {...S} />
    <rect x={-110} y={-370} width={220} height={150} fill="#2c2c2c" {...S} />
    <rect x={-96} y={-356} width={192} height={122} fill="#3d84d6" />
    <rect x={-66} y={-318} width={52} height={36} fill="#F2C12E" />
    <rect x={2} y={-318} width={52} height={36} fill="#4CA35A" />
    <rect x={-16} y={-220} width={32} height={30} fill="#2c2c2c" {...S} />
  </g>
);
export const Sofa: React.FC<P> = ({w = 520}) => (
  <g>
    <rect x={-w / 2} y={-150} width={w} height={150} rx={22} fill="#3466b5" {...S} />
    <rect x={-w / 2 + 20} y={-70} width={w - 40} height={60} rx={14} fill="#3a73c8" {...S} />
  </g>
);
export const Washer: React.FC<P> = () => (
  <g>
    <rect x={-80} y={-170} width={160} height={170} fill="#f7f7f7" {...S} />
    <path d="M-80,-140 L80,-140" {...S} />
    <circle cx={52} cy={-155} r={5} fill={K.ink} />
    <circle cx={0} cy={-70} r={50} fill="#cfe4f5" {...S} />
    <circle cx={0} cy={-70} r={34} fill="none" {...S} strokeWidth={3} />
  </g>
);
export const Fridge: React.FC<P> = () => (
  <g>
    <rect x={-85} y={-450} width={170} height={450} rx={10} fill="#fbfbfb" {...S} />
    <path d="M-85,-280 L85,-280" {...S} />
    <path d="M60,-420 L60,-330 M60,-250 L60,-170" {...S} />
    {/* box internet */}
    <rect x={-40} y={-488} width={80} height={36} rx={6} fill="#2c2c2c" {...S} />
    <path d="M-26,-488 L-34,-530 M26,-488 L34,-530" {...S} strokeWidth={4} />
    <circle cx={-10} cy={-470} r={4} fill="#5d5" />
    <circle cx={6} cy={-470} r={4} fill="#5d5" />
  </g>
);
export const Plant: React.FC<P> = ({w = 1}) => (
  <g transform={`scale(${w})`}>
    <path d="M-30,-60 L30,-60 L22,0 L-22,0 Z" fill="#c8643b" {...S} />
    {[-50, -25, 0, 25, 50].map((a, i) => (
      <path key={i} d={`M0,-60 Q${a * 0.6},-110 ${a},-${130 - Math.abs(a)}`} fill="none" stroke="#3f8f45" strokeWidth={14} strokeLinecap="round" />
    ))}
  </g>
);
export const Desk: React.FC<P> = ({w = 300}) => (
  <g>
    <rect x={-w / 2} y={-130} width={w} height={20} fill="#9a6a42" {...S} />
    <rect x={-w / 2 + 14} y={-110} width={10} height={110} fill="#6b4a30" {...S} strokeWidth={3} />
    <rect x={w / 2 - 24} y={-110} width={10} height={110} fill="#6b4a30" {...S} strokeWidth={3} />
  </g>
);

// carte calendrier « PAR MOIS / 250 $ » — origine au centre
export const Calendar: React.FC<P> = ({label = 'PAR MOIS', value = '', head = K.red, w = 270}) => {
  const h = w * 0.78;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#fff" {...S} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.24} fill={head} {...S} />
      <rect x={-w * 0.3 - 6} y={-h / 2 - 22} width={12} height={40} rx={5} fill="#888" {...S} strokeWidth={3} />
      <rect x={w * 0.3 - 6} y={-h / 2 - 22} width={12} height={40} rx={5} fill="#888" {...S} strokeWidth={3} />
      <text x={0} y={-h / 2 + h * 0.165} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={w * 0.095} fill="#fff">
        {label}
      </text>
      <text x={0} y={h * 0.2} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={w * 0.2} fill={K.ink}>
        {value}
      </text>
    </g>
  );
};

// pièce « 1$ » — origine au centre
export const Coin: React.FC<P> = ({w = 70, label = '1$'}) => (
  <g>
    <circle r={w / 2} fill="#F2C12E" {...S} strokeWidth={4} />
    <circle r={w / 2 - 9} fill="none" stroke="#c99a12" strokeWidth={3} />
    <text y={w * 0.12} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={w * 0.3} fill="#a77d05">
      {label}
    </text>
  </g>
);

// barre de progression (fourchette) — origine au centre ; p = remplissage 0..1
export const Bar: React.FC<P & {left?: string; right?: string}> = ({w = 560, p = 0, left = '', right = ''}) => (
  <g>
    <rect x={-w / 2} y={-18} width={w} height={36} fill="#fff" {...S} />
    <rect x={-w / 2} y={-18} width={w * Math.max(0, Math.min(1, p))} height={36} fill="#F2C12E" {...S} />
    <text x={-w / 2} y={58} fontFamily="Montserrat" fontWeight={800} fontSize={28} fill={K.ink}>
      {left}
    </text>
    <text x={w / 2} y={58} textAnchor="end" fontFamily="Montserrat" fontWeight={800} fontSize={28} fill={K.ink}>
      {right}
    </text>
  </g>
);

export const Check: React.FC<P> = ({w = 90}) => (
  <g>
    <circle r={w / 2} fill="#3EA84F" stroke="#fff" strokeWidth={6} />
    <path d={`M${-w * 0.22},0 L${-w * 0.05},${w * 0.18} L${w * 0.25},${-w * 0.17}`} fill="none" stroke="#fff" strokeWidth={w * 0.12} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
export const Cross: React.FC<P> = ({w = 200}) => (
  <g stroke={K.red} strokeWidth={w * 0.14} strokeLinecap="round">
    <path d={`M${-w / 2},${-w / 2} L${w / 2},${w / 2}`} />
    <path d={`M${w / 2},${-w / 2} L${-w / 2},${w / 2}`} />
  </g>
);
export const ArrowUp: React.FC<P> = ({w = 110, color = '#F6C41C'}) => (
  <path
    d={`M0,${-w * 1.3} L${w * 0.55},${-w * 0.6} L${w * 0.22},${-w * 0.6} L${w * 0.22},0 L${-w * 0.22},0 L${-w * 0.22},${-w * 0.6} L${-w * 0.55},${-w * 0.6} Z`}
    fill={color}
    {...S}
  />
);
export const Contract: React.FC<P> = ({w = 200, label = 'CONTRAT'}) => (
  <g transform="rotate(-4)">
    <rect x={-w / 2} y={-w * 0.65} width={w} height={w * 1.3} fill="#fff" {...S} />
    <text y={-w * 0.45} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={w * 0.11} fill={K.ink}>
      {label}
    </text>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M${-w * 0.36},${-w * 0.28 + i * w * 0.13} L${w * 0.36},${-w * 0.28 + i * w * 0.13}`} stroke="#999" strokeWidth={3} />
    ))}
    <path d={`M${w * 0.05},${w * 0.5} q15,-20 30,0 t30,0`} fill="none" stroke={K.ink} strokeWidth={3} />
  </g>
);
export const Envelope: React.FC<P> = ({w = 230, label = 'SALAIRE'}) => (
  <g>
    <rect x={-w * 0.38} y={-w * 0.55} width={w * 0.76} height={w * 0.3} fill="#5fb565" {...S} strokeWidth={4} />
    <rect x={-w / 2} y={-w * 0.38} width={w} height={w * 0.6} fill="#f3e6c4" {...S} />
    <path d={`M${-w / 2},${-w * 0.38} L0,${-w * 0.05} L${w / 2},${-w * 0.38}`} fill="none" {...S} />
    <text y={w * 0.14} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={w * 0.08} fill={K.ink}>
      {label}
    </text>
  </g>
);

// ------------------------------------------------------------------ véhicules / bâtiments (petits, pour la pyramide)
export const Car: React.FC<P> = ({color = '#3d7fd1', w = 1}) => (
  <g transform={`scale(${w})`}>
    <path d="M-80,-22 L-80,-50 L-46,-54 L-28,-84 L34,-84 L54,-54 L80,-48 L80,-22 Z" fill={color} {...S} />
    <path d="M-22,-78 L-8,-56 M-18,-78 L28,-78 L42,-56 L-36,-56 Z" fill="#cfe4f5" {...S} strokeWidth={3} />
    <circle cx={-46} cy={-20} r={18} fill="#2c2c2c" {...S} />
    <circle cx={46} cy={-20} r={18} fill="#2c2c2c" {...S} />
  </g>
);
export const Bike: React.FC<P> = ({w = 1}) => (
  <g transform={`scale(${w})`} fill="none" {...S} strokeWidth={4}>
    <circle cx={-40} cy={-30} r={28} />
    <circle cx={40} cy={-30} r={28} />
    <path d="M-40,-30 L-10,-70 L30,-70 L40,-30 M-10,-70 L0,-30 L30,-70 M-14,-80 L-2,-80 M30,-70 L26,-86 L40,-88" />
  </g>
);
export const Moto: React.FC<P> = ({w = 1, color = '#d23a2e'}) => (
  <g transform={`scale(${w})`}>
    <circle cx={-48} cy={-28} r={26} fill="#2c2c2c" {...S} />
    <circle cx={48} cy={-28} r={26} fill="#2c2c2c" {...S} />
    <path d="M-52,-50 L-20,-66 L36,-66 L56,-40 L20,-36 Z" fill={color} {...S} />
    <path d="M36,-66 L44,-92 L58,-92" fill="none" {...S} />
  </g>
);
export const Shack: React.FC<P> = ({w = 1, color = '#7f8fa3'}) => (
  <g transform={`scale(${w})`}>
    <rect x={-90} y={-130} width={180} height={130} fill={color} {...S} />
    {[-60, -30, 0, 30, 60].map((x) => (
      <path key={x} d={`M${x},-128 L${x},-2`} stroke="#5f6e80" strokeWidth={4} />
    ))}
    <path d="M-104,-130 L104,-146 L104,-126 L-104,-114 Z" fill="#6c7a8c" {...S} />
    <rect x={-30} y={-80} width={44} height={80} fill="#4a3a2e" {...S} />
  </g>
);
export const House: React.FC<P> = ({w = 1, color = '#f2e3c2', head = '#d9553b'}) => (
  <g transform={`scale(${w})`}>
    <rect x={-100} y={-150} width={200} height={150} fill={color} {...S} />
    <path d="M-120,-150 L0,-240 L120,-150 Z" fill={head} {...S} />
    <rect x={-22} y={-80} width={44} height={80} fill="#8a5a33" {...S} />
    <rect x={-80} y={-120} width={42} height={40} fill="#a9d2ee" {...S} />
    <rect x={38} y={-120} width={42} height={40} fill="#a9d2ee" {...S} />
  </g>
);
export const Building: React.FC<P> = ({w = 1, color = '#d26a4f'}) => (
  <g transform={`scale(${w})`}>
    <rect x={-110} y={-260} width={220} height={260} fill={color} {...S} />
    {[0, 1, 2, 3].map((r) =>
      [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-84 + c * 62} y={-236 + r * 58} width={44} height={40} fill="#a9d2ee" {...S} strokeWidth={3} />),
    )}
  </g>
);
export const Tree: React.FC<P> = ({w = 1}) => (
  <g transform={`scale(${w})`}>
    <rect x={-10} y={-110} width={20} height={110} fill="#7a5233" {...S} />
    <circle cx={0} cy={-150} r={62} fill="#4CA35A" {...S} />
  </g>
);
export const Fire: React.FC<P> = ({t = 0}) => (
  <g>
    <path d={`M-26,0 Q-30,-40 -6,-${60 + Math.sin(t * 14) * 6} Q2,-30 12,-50 Q30,-24 26,0 Z`} fill="#F28B1F" {...S} strokeWidth={3} />
    <path d="M-36,-60 L36,-60 L28,-110 L-28,-110 Z" fill="#3a3a3a" {...S} />
  </g>
);
export const Flags: React.FC<P> = ({w = 300}) => (
  <g>
    <path d={`M${-w / 2},-120 Q0,-90 ${w / 2},-120`} fill="none" stroke={K.ink} strokeWidth={3} />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const x = -w / 2 + 30 + i * ((w - 60) / 5);
      const cs = ['#E0563F', '#3D7FD1', '#F3C531', '#4CA35A', '#8A62C9', '#E0563F'];
      return <rect key={i} x={x - 13} y={-112 + Math.abs(i - 2.5) * -3} width={26} height={30} fill={cs[i]} {...S} strokeWidth={2} />;
    })}
  </g>
);
export const Mansion: React.FC<P> = ({w = 1}) => (
  <g transform={`scale(${w})`}>
    <rect x={-150} y={-160} width={300} height={160} fill="#fbfbfb" {...S} />
    <path d="M-170,-160 L0,-230 L170,-160 Z" fill="#fbfbfb" {...S} />
    {[-110, -55, 0, 55, 110].map((x) => (
      <rect key={x} x={x - 9} y={-150} width={18} height={150} fill="#eee" {...S} strokeWidth={3} />
    ))}
    <rect x={-20} y={-80} width={40} height={80} fill="#8a5a33" {...S} />
  </g>
);
export const Plane: React.FC<P> = ({w = 1}) => (
  <g transform={`scale(${w})`}>
    <path d="M-90,0 Q-90,-18 -60,-18 L70,-18 Q95,-14 100,0 Q95,10 70,10 L-60,10 Q-90,10 -90,0 Z" fill="#fff" {...S} />
    <path d="M-10,-6 L-40,-52 L-20,-52 L30,-6 Z M-70,-14 L-86,-44 L-72,-44 L-52,-14 Z" fill="#dfe6ee" {...S} strokeWidth={3} />
  </g>
);
export const Money: React.FC<P> = ({w = 1}) => (
  <g transform={`scale(${w})`}>
    {[0, 1, 2].map((i) => (
      <rect key={i} x={-46} y={-26 - i * 18} width={92} height={22} fill="#5fb565" {...S} strokeWidth={3} />
    ))}
  </g>
);
export const GlassHouse: React.FC<P> = ({w = 1}) => (
  <g transform={`scale(${w})`}>
    <rect x={-150} y={-170} width={300} height={170} fill="#fbfbfb" {...S} />
    <rect x={-160} y={-186} width={320} height={18} fill="#3a3a3a" {...S} />
    <rect x={-120} y={-140} width={170} height={110} fill="#a9d2ee" {...S} />
    <path d="M-35,-140 L-35,-30" {...S} strokeWidth={3} />
    <rect x={80} y={-90} width={40} height={90} fill="#3a3a3a" {...S} />
  </g>
);
export const Pool: React.FC<P> = ({w = 1}) => (
  <g transform={`scale(${w})`}>
    <rect x={-110} y={-36} width={220} height={36} fill="#58b8e8" {...S} />
  </g>
);
export const SignPost: React.FC<P> = ({w = 1, color = '#3a3a3a'}) => (
  <g transform={`scale(${w})`}>
    <path d="M0,0 L0,-170" {...S} />
    <rect x={-50} y={-200} width={100} height={46} fill={color} {...S} />
  </g>
);
export const Fence: React.FC<P> = ({w = 220}) => (
  <g>
    {Array.from({length: Math.floor(w / 22)}).map((_, i) => (
      <rect key={i} x={-w / 2 + i * 22} y={-60} width={14} height={60} fill="#fff" {...S} strokeWidth={3} />
    ))}
  </g>
);

export const PROPS: Record<string, React.FC<any>> = {
  window: Window, frame: Frame, tv: TvCabinet, sofa: Sofa, washer: Washer, fridge: Fridge, plant: Plant, desk: Desk,
  calendar: Calendar, coin: Coin, bar: Bar, check: Check, cross: Cross, arrow: ArrowUp, contract: Contract, envelope: Envelope,
  car: Car, bike: Bike, moto: Moto, shack: Shack, house: House, building: Building, tree: Tree, fire: Fire, flags: Flags,
  mansion: Mansion, plane: Plane, money: Money, glasshouse: GlassHouse, pool: Pool, sign: SignPost, fence: Fence,
};
