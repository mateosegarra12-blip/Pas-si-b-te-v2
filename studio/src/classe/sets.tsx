// Décors plein écran (1080 x 1920) du style Classe sociale.
import React from 'react';
import {H, K, W} from './theme';
import * as D from './draw';

const S = {stroke: K.ink, strokeWidth: K.lw, strokeLinejoin: 'round' as const};
const at = (x: number, y: number, el: React.ReactNode, s = 1) => <g transform={`translate(${x},${y}) scale(${s})`}>{el}</g>;

// sol en parquet
const Wood: React.FC<{y: number}> = ({y}) => (
  <g>
    <rect x={-20} y={y} width={W + 40} height={H - y + 20} fill="#B67C4E" {...S} />
    {Array.from({length: 9}).map((_, i) => {
      const x0 = -60 + i * 150;
      return <path key={i} d={`M${x0 + 80},${y} L${x0},${H}`} stroke={K.ink} strokeWidth={3} />;
    })}
  </g>
);

const Sky: React.FC<{top?: string; bottom?: string; clouds?: boolean}> = ({top = '#8EC3EA', bottom = '#BFDDF2', clouds}) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#sky)" />
    {clouds &&
      [
        [210, 190, 1],
        [880, 230, 0.8],
        [620, 120, 0.6],
      ].map(([x, y, s], i) => (
        <path key={i} transform={`translate(${x},${y}) scale(${s})`} d="M-90,20 Q-90,-20 -50,-20 Q-40,-50 0,-48 Q40,-50 50,-20 Q90,-20 90,20 Z" fill="#fff" {...S} />
      ))}
  </g>
);

// ---------------------------------------------------------------- salon (logement modeste)
export const Living: React.FC<{wall?: string; floorY?: number}> = ({wall = '#CFE5D4', floorY = 1480}) => (
  <g>
    <rect width={W} height={H} fill={wall} />
    <rect x={-10} y={floorY - 24} width={W + 20} height={24} fill="#b9cdbd" {...S} strokeWidth={3} />
    <Wood y={floorY} />
    {at(540, 300, <D.Window w={260} />)}
    {at(150, 420, <D.Frame />)}
    {at(560, floorY + 10, <D.Sofa w={560} />)}
    {at(200, floorY + 20, <D.TvCabinet />)}
    {at(740, floorY + 20, <D.Washer />)}
    {at(925, floorY + 20, <D.Fridge />)}
  </g>
);

// ---------------------------------------------------------------- bureau (grandes baies vitrées)
export const Office: React.FC<{city?: boolean}> = ({city}) => (
  <g>
    <rect width={W} height={H} fill="#DCE3EC" />
    {city ? (
      <>
        <rect x={0} y={0} width={W} height={1420} fill="#BCD3EA" />
        {Array.from({length: 11}).map((_, i) => {
          const h = 420 + ((i * 137) % 360);
          return <rect key={i} x={i * 100 - 10} y={1420 - h} width={110} height={h} fill={i % 2 ? '#6E86AE' : '#8DA2C4'} {...S} strokeWidth={3} />;
        })}
        {Array.from({length: 6}).map((_, i) => (
          <path key={i} d={`M${i * 216},0 L${i * 216},1420`} stroke="#4d5a72" strokeWidth={10} />
        ))}
      </>
    ) : (
      <>
        <rect x={-10} y={70} width={W + 20} height={150} fill="#A8C9EA" {...S} />
        {Array.from({length: 7}).map((_, i) => (
          <path key={i} d={`M${i * 160 + 20},70 L${i * 160 + 20},220`} {...S} />
        ))}
      </>
    )}
    <rect x={-10} y={1420} width={W + 20} height={H - 1400} fill="#A2A6AE" {...S} />
    {!city && (
      <>
        {at(260, 1440, <D.Desk w={300} />)}
        {at(800, 1440, <D.Desk w={300} />)}
        {at(60, 1440, <D.Plant w={0.8} />)}
        {at(530, 1440, <D.Plant w={0.8} />)}
        {at(1030, 1440, <D.Plant w={0.8} />)}
      </>
    )}
  </g>
);

// ---------------------------------------------------------------- rue de ville colorée
export const Street: React.FC = () => {
  const cols = ['#7CC9A0', '#EE9AA6', '#A58DD8', '#F5B77E', '#79A9E0', '#F3D66B'];
  return (
    <g>
      <Sky clouds />
      {Array.from({length: 8}).map((_, i) => (
        <rect key={'g' + i} x={i * 150 - 20} y={560 - ((i * 97) % 220)} width={120} height={700} fill="#B9BEC6" {...S} strokeWidth={3} />
      ))}
      {Array.from({length: 6}).map((_, i) => {
        const h = 520 + ((i * 71) % 160);
        return (
          <g key={i}>
            <rect x={i * 185 - 20} y={1290 - h} width={180} height={h} fill={cols[i]} {...S} />
            {[0, 1, 2, 3, 4].map((r) =>
              [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={i * 185 + 2 + c * 52} y={1290 - h + 30 + r * 80} width={34} height={44} fill="#fff" {...S} strokeWidth={3} />),
            )}
          </g>
        );
      })}
      <rect x={-10} y={1290} width={W + 20} height={110} fill="#C9CBCF" {...S} />
      <rect x={-10} y={1400} width={W + 20} height={H - 1400} fill="#6C6F76" {...S} />
      {Array.from({length: 7}).map((_, i) => (
        <rect key={i} x={i * 170 + 10} y={1660} width={90} height={14} fill="#fff" />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- quartier populaire (maisons empilées)
export const Favela: React.FC = () => {
  const cols = ['#C9765A', '#D9A066', '#B85C4A', '#E2B985', '#8FA3B8', '#C98E62', '#A8695A'];
  const rows = [];
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++) {
      const x = c * 128 - 40 + (r % 2) * 50;
      const y = 520 + r * 95;
      const i = (r * 7 + c * 3) % cols.length;
      rows.push(
        <g key={`${r}-${c}`}>
          <rect x={x} y={y} width={122} height={92} fill={cols[i]} {...S} strokeWidth={3} />
          <rect x={x + 18} y={y + 24} width={30} height={30} fill="#9cc6e6" {...S} strokeWidth={2} />
          <rect x={x + 70} y={y + 24} width={30} height={30} fill="#9cc6e6" {...S} strokeWidth={2} />
        </g>,
      );
    }
  return (
    <g>
      <Sky />
      {rows}
      <path d="M-10,700 Q540,760 1100,690" fill="none" stroke="#2c2c2c" strokeWidth={3} />
      <path d="M-10,820 Q540,880 1100,810" fill="none" stroke="#2c2c2c" strokeWidth={3} />
      <rect x={-10} y={1380} width={W + 20} height={H - 1380} fill="#A89A88" {...S} />
    </g>
  );
};

// ---------------------------------------------------------------- collines + cabanes (extrême pauvreté)
export const Hills: React.FC<{night?: boolean; t?: number}> = ({night, t = 0}) => (
  <g>
    <Sky top={night ? '#1E2A55' : '#9CC8EA'} bottom={night ? '#34407a' : '#D8E8F2'} />
    <path d="M-10,900 Q140,780 280,880 Q420,760 560,870 Q720,760 860,860 Q980,800 1100,860 L1100,1200 L-10,1200 Z" fill={night ? '#4a4a5e' : '#C7A887'} {...S} />
    <rect x={-10} y={1150} width={W + 20} height={H - 1150} fill={night ? '#3d3a45' : '#C49A6C'} {...S} />
    {[120, 360, 640, 900].map((x, i) => at(x, 1160, <D.Shack w={0.9} color={i % 2 ? '#8a9bb0' : '#b08f6a'} />))}
    {[0, 1, 2].map((i) => {
      const u = ((t * 0.5 + i / 3) % 1);
      return <circle key={'s' + i} cx={360 + Math.sin(u * 6) * 14} cy={1010 - u * 260} r={14 + u * 26} fill={night ? '#777' : '#d9d9d9'} opacity={0.75 * (1 - u)} />;
    })}
    {!night &&
      [0, 1].map((i) => {
        const x = ((t * 120 + i * 520) % 1400) - 160;
        const y = 420 + i * 90 + Math.sin(t * 2 + i) * 20;
        const f = Math.sin(t * 12 + i) * 14;
        return <path key={'b' + i} d={`M${x - 26},${y - f} Q${x - 12},${y - 10} ${x},${y} Q${x + 12},${y - 10} ${x + 26},${y - f}`} fill="none" stroke={K.ink} strokeWidth={4} strokeLinecap="round" />;
      })}
  </g>
);

// ---------------------------------------------------------------- PYRAMIDE DES 7 CLASSES
// Coordonnées monde : 1080 x 1920. Étage 1 = en bas.
export const PYR = {top: 150, bottom: 1880, halfTop: 175, halfBottom: 535};
export const floorH = (PYR.bottom - PYR.top) / 7;
export const floorY = (lvl: number) => PYR.bottom - (lvl - 0.5) * floorH; // centre de l'étage
const half = (y: number) => PYR.halfTop + ((y - PYR.top) / (PYR.bottom - PYR.top)) * (PYR.halfBottom - PYR.halfTop);

const FLOOR_BG = ['', '#C49A6C', '#D8BE93', '#C9C1B4', '#E6D5B3', '#9CCB72', '#DDE8F1', '#F4D763'];

// objets propres à la pyramide
const Tent: React.FC<{color?: string}> = ({color = '#5f8fb8'}) => (
  <g>
    <path d="M-90,0 L0,-120 L90,0 Z" fill={color} {...S} />
    <path d="M0,-120 L-18,0 L18,0 Z" fill="#3a3a3a" {...S} strokeWidth={3} />
  </g>
);
const Jerrycans: React.FC = () => (
  <g>
    {[-34, 10].map((x, i) => (
      <g key={i}>
        <rect x={x} y={-56} width={34} height={56} rx={5} fill={i ? '#E0B63A' : '#3E9B4F'} {...S} strokeWidth={3} />
        <rect x={x + 8} y={-66} width={14} height={10} fill="#555" {...S} strokeWidth={2} />
      </g>
    ))}
  </g>
);
const Cart: React.FC = () => (
  <g>
    <rect x={-70} y={-80} width={140} height={50} fill="#9a6a42" {...S} />
    {[-40, 0, 40].map((x) => <circle key={x} cx={x} cy={-92} r={16} fill={x ? '#E0563F' : '#F3C531'} {...S} strokeWidth={3} />)}
    <circle cx={-40} cy={-20} r={20} fill="#3a3a3a" {...S} />
    <circle cx={40} cy={-20} r={20} fill="#3a3a3a" {...S} />
  </g>
);
const Stall: React.FC = () => (
  <g>
    <rect x={-110} y={-90} width={220} height={90} fill="#E9D8B4" {...S} />
    <path d="M-130,-150 L130,-150 L120,-110 L-120,-110 Z" fill="#E0563F" {...S} />
    {[-80, -26, 28, 82].map((x) => <rect key={x} x={x - 14} y={-150} width={26} height={40} fill="#fff" opacity={0.85} />)}
    <path d="M-110,-110 L-110,-90 M110,-110 L110,-90" {...S} />
    {[-60, -20, 20, 60].map((x, i) => <circle key={x} cx={x} cy={-102 + 10} r={13} fill={['#F28B1F', '#4CA35A', '#E0563F', '#F3C531'][i]} {...S} strokeWidth={2} />)}
  </g>
);
const Garage: React.FC = () => (
  <g>
    <rect x={-70} y={-120} width={140} height={120} fill="#F4E9D2" {...S} />
    <rect x={-52} y={-96} width={104} height={96} fill="#b9bec6" {...S} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M-52,${-74 + i * 22} L52,${-74 + i * 22}`} stroke="#7d828a" strokeWidth={3} />)}
  </g>
);
const Palm: React.FC = () => (
  <g>
    <path d="M0,0 Q-8,-90 10,-170" fill="none" stroke="#8a5a33" strokeWidth={16} strokeLinecap="round" />
    {[-150, -110, -60, -20, 20].map((a, i) => (
      <path key={i} transform={`translate(10,-170) rotate(${a})`} d="M0,0 Q40,-20 80,6 Q40,-4 0,0 Z" fill="#3f8f45" {...S} strokeWidth={3} />
    ))}
  </g>
);
const Tower: React.FC = () => (
  <g>
    <rect x={-70} y={-220} width={140} height={220} fill="#9CC3E4" {...S} />
    {[0, 1, 2, 3, 4, 5].map((r) => <path key={r} d={`M-70,${-190 + r * 32} L70,${-190 + r * 32}`} stroke="#5d7fa3" strokeWidth={3} />)}
    {[-35, 0, 35].map((x) => <path key={x} d={`M${x},-220 L${x},0`} stroke="#5d7fa3" strokeWidth={3} />)}
    <rect x={-40} y={-246} width={80} height={26} fill="#F2C12E" {...S} />
    <text y={-226} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={20} fill={K.ink}>$</text>
  </g>
);
const Heli: React.FC<{t: number}> = ({t}) => (
  <g transform={`translate(0,${Math.sin(t * 3) * 6})`}>
    <ellipse cx={0} cy={0} rx={46} ry={26} fill="#2E3C66" {...S} />
    <path d="M40,-4 L110,-10 L116,-28" fill="none" {...S} />
    <ellipse cx={-10} cy={-4} rx={18} ry={13} fill="#a9d2ee" {...S} strokeWidth={3} />
    <path d={`M${-70 * Math.cos(t * 30)},-34 L${70 * Math.cos(t * 30)},-34 M0,-26 L0,-34`} {...S} />
    <path d="M-30,30 L30,30" {...S} />
  </g>
);

// petit personnage (échelle pyramide)
const Mini: React.FC<{x: number; y: number; shirt: string; t: number; s?: number; hair?: any; seed?: number}> = ({x, y, shirt, t, s = 0.19, hair = 'short', seed = 0}) =>
  at(x, y, <D.Person look={{shirt, hair, skin: seed % 3}} t={t} seed={seed} />, s);

export const Pyramid: React.FC<{t: number; highlight?: number}> = ({t}) => {
  const floors = [];
  for (let l = 1; l <= 7; l++) {
    const y0 = PYR.bottom - l * floorH;
    const y1 = y0 + floorH;
    const h0 = half(y0);
    const h1 = half(y1);
    const g = y1 - 6; // ligne du sol
    const cx = W / 2;
    const clip = `pyr${l}`;
    floors.push(
      <g key={l}>
        <clipPath id={clip}>
          <path d={`M${cx - h0},${y0} L${cx + h0},${y0} L${cx + h1},${y1} L${cx - h1},${y1} Z`} />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <rect x={0} y={y0} width={W} height={floorH} fill={FLOOR_BG[l]} />
          <rect x={0} y={g - 4} width={W} height={10} fill="rgba(0,0,0,.18)" />
          {l === 1 && (
            <>
              {at(cx - 400, g, <Tent color="#5f8fb8" />)}
              {at(cx - 230, g, <D.Shack w={0.7} color="#9a8a72" />)}
              {at(cx - 60, g, <Jerrycans />)}
              {at(cx + 90, g, <D.Fire t={t} />, 0.85)}
              <Mini x={cx + 210} y={g} shirt="#a0522d" t={t} seed={11} />
              <Mini x={cx + 290} y={g} shirt="#5b7d5a" t={t} seed={12} s={0.14} hair="bun" />
              {at(cx + 400, g, <Tent color="#c9784a" />, 0.8)}
            </>
          )}
          {l === 2 && (
            <>
              <g>
                <rect x={cx - 450} y={g - 140} width={210} height={140} fill="#CFC4B0" {...S} />
                <path d={`M${cx - 470},${g - 140} L${cx - 220},${g - 160} L${cx - 220},${g - 138} L${cx - 470},${g - 122} Z`} fill="#8a99ab" {...S} />
                <rect x={cx - 400} y={g - 90} width={44} height={90} fill="#5b4636" {...S} />
                <rect x={cx - 320} y={g - 110} width={50} height={40} fill="#a9d2ee" {...S} />
              </g>
              <Mini x={cx - 130} y={g} shirt="#E0563F" t={t} seed={13} hair="bun" />
              {at(cx + 40, g, <Cart />)}
              {at(cx + 230, g, <D.Bike w={0.8} />)}
            </>
          )}
          {l === 3 && (
            <>
              {at(cx - 300, g, <Stall />)}
              <Mini x={cx - 110} y={g} shirt="#3D7FD1" t={t} seed={14} />
              {at(cx + 60, g, <D.Moto w={0.85} color="#2f7d4f" />)}
              {at(cx + 260, g, <D.Building w={0.55} color="#C9B28C" />)}
            </>
          )}
          {l === 4 && (
            <>
              {at(cx - 280, g, <D.Building w={0.72} color="#7FA6C9" />)}
              {at(cx - 40, g, <D.Car color="#E0563F" w={0.85} />)}
              <Mini x={cx + 120} y={g} shirt="#F3C531" t={t} seed={15} hair="long" />
              <Mini x={cx + 190} y={g} shirt="#4CA35A" t={t} seed={16} s={0.14} />
              {at(cx + 300, g, <D.SignPost w={0.9} color="#2F6DB5" />)}
            </>
          )}
          {l === 5 && (
            <>
              {at(cx - 210, g, <D.House w={0.72} color="#F4E9D2" head="#3f6fa8" />)}
              {at(cx - 20, g, <Garage />)}
              {at(cx + 130, g, <D.Car color="#9a9a9a" w={0.85} />)}
              {at(cx + 280, g, <D.Tree w={0.7} />)}
              <Mini x={cx + 230} y={g} shirt="#8A62C9" t={t} seed={17} s={0.15} />
            </>
          )}
          {l === 6 && (
            <>
              {at(cx - 110, g, <D.GlassHouse w={0.75} />)}
              {at(cx + 90, g + 2, <D.Pool w={0.6} />)}
              {at(cx + 200, g, <Palm />)}
              <Mini x={cx + 60} y={g - 40} shirt="#F4F4F4" t={t} seed={18} s={0.15} hair="long" />
            </>
          )}
          {l === 7 && (
            <>
              {at(cx - 60, g, <Tower />)}
              {at(cx + 80, g - 150, <Heli t={t} />)}
              {at(cx + 90, g, <D.Money w={0.55} />)}
              <Mini x={cx + 20} y={g} shirt="#1f1f1f" t={t} seed={19} s={0.14} />
            </>
          )}
        </g>
        <path d={`M${cx - h0},${y0} L${cx + h0},${y0} L${cx + h1},${y1} L${cx - h1},${y1} Z`} fill="none" {...S} />
        {/* numéro d'étage */}
        <g transform={`translate(${cx - (h0 + h1) / 2 - 2},${y0 + floorH * 0.5})`}>
          <circle r={19} fill="#fff" {...S} strokeWidth={3} />
          <text y={8} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={22} fill={K.ink}>
            {l}
          </text>
        </g>
      </g>,
    );
  }
  return (
    <g>
      <rect x={-3000} y={-3000} width={7000} height={7000} fill="#B8D6EC" />
      <Sky top="#9DC7E6" bottom="#CFE3EE" />
      <rect x={-3000} y={PYR.bottom - 2} width={7000} height={2000} fill="#A57A50" stroke={K.ink} strokeWidth={K.lw} />
      {/* couronne au sommet */}
      <g transform={`translate(${W / 2},${PYR.top - 40}) rotate(${Math.sin(t * 2) * 4})`}>
        <path d="M-60,30 L-70,-30 L-35,0 L0,-45 L35,0 L70,-30 L60,30 Z" fill="#F6C41C" stroke={K.ink} strokeWidth={4} strokeLinejoin="round" />
        {[-70, 0, 70].map((x, i) => <circle key={i} cx={x} cy={i === 1 ? -48 : -33} r={9} fill="#E0332F" stroke={K.ink} strokeWidth={3} />)}
      </g>
      {floors}
    </g>
  );
};

// ---------------------------------------------------------------- pavillon (vie « normale », pour le hook)
export const Suburb: React.FC = () => (
  <g>
    <Sky clouds />
    <rect x={-10} y={1180} width={W + 20} height={300} fill="#8CC56B" {...S} />
    {at(330, 1250, <D.House w={2.1} color="#F4E9D2" head="#d9553b" />)}
    {at(880, 1250, <D.Tree w={1.6} />)}
    {at(540, 1250, <D.Fence w={1100} />)}
    <rect x={-10} y={1480} width={W + 20} height={H - 1480} fill="#BFC3C9" {...S} />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${i * 170},1480 L${i * 170 - 60},${H}`} stroke="#8d9198" strokeWidth={3} />)}
  </g>
);

// ---------------------------------------------------------------- pièce en tôle (intérieur pauvre)
export const TinRoom: React.FC<{night?: boolean; t?: number}> = ({night, t = 0}) => {
  const sw = Math.sin(t * 2.2) * 6;
  const cols = ['#C9765A', '#8FA3B8', '#D9A066', '#7d8e9e', '#B85C4A', '#A3B1BF', '#C98E62', '#6f8296'];
  return (
    <g>
      {Array.from({length: 12}).map((_, i) => (
        <g key={i}>
          <rect x={i * 92 - 10} y={-10} width={92} height={1530} fill={cols[i % cols.length]} {...S} strokeWidth={3} />
          {[18, 36, 54, 72].map((dx) => <path key={dx} d={`M${i * 92 - 10 + dx},-10 L${i * 92 - 10 + dx},1520`} stroke="rgba(0,0,0,.18)" strokeWidth={4} />)}
        </g>
      ))}
      <rect x={-10} y={1500} width={W + 20} height={H - 1500} fill="#9B7A57" {...S} />
      {Array.from({length: 14}).map((_, i) => <circle key={i} cx={(i * 173) % W} cy={1560 + ((i * 89) % 320)} r={6} fill="#7d5e40" />)}
      <g transform={`rotate(${sw} 540 0)`}>
        <path d="M540,0 L540,150" stroke={K.ink} strokeWidth={4} />
        <circle cx={540} cy={180} r={30} fill={night ? '#6b6b6b' : '#FFF3A8'} {...S} />
      </g>
      <rect x={760} y={480} width={220} height={18} fill="#8a5a33" {...S} />
      {[790, 850, 910].map((x, i) => <rect key={x} x={x} y={430} width={36} height={50} fill={['#E0563F', '#F3C531', '#4CA35A'][i]} {...S} strokeWidth={3} />)}
      {night && <rect width={W} height={H} fill="#0d1440" opacity={0.45} />}
    </g>
  );
};

// ---------------------------------------------------------------- supermarché (rayons)
export const Market: React.FC<{label?: string}> = ({label = 'SUPERMARCHÉ'}) => {
  const cols = ['#E0563F', '#3D7FD1', '#F3C531', '#4CA35A', '#8A62C9', '#F28B1F', '#EE8A8A'];
  return (
    <g>
      <rect width={W} height={H} fill="#EEF1F4" />
      <rect x={-10} y={60} width={W + 20} height={90} fill="#E0332F" {...S} />
      <text x={W / 2} y={125} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill="#fff">{label}</text>
      {[0, 1].map((side) => (
        <g key={side} transform={`translate(${side ? 640 : 20},0)`}>
          <rect x={0} y={260} width={420} height={1160} fill="#d5dbe2" {...S} />
          {[0, 1, 2, 3, 4].map((r) => (
            <g key={r}>
              <rect x={0} y={420 + r * 230} width={420} height={18} fill="#9aa3ad" {...S} strokeWidth={3} />
              {[0, 1, 2, 3, 4, 5].map((c) => (
                <rect key={c} x={16 + c * 66} y={420 + r * 230 - 120 + ((c * 37 + r * 11) % 30)} width={52} height={120 - ((c * 37 + r * 11) % 30)} fill={cols[(c + r * 2 + side) % cols.length]} {...S} strokeWidth={3} />
              ))}
            </g>
          ))}
        </g>
      ))}
      <rect x={-10} y={1420} width={W + 20} height={H - 1400} fill="#D9DEE4" {...S} />
      {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${i * 150},1420 L${i * 150 - 80},${H}`} stroke="#b9c0c8" strokeWidth={3} />)}
    </g>
  );
};

export const SETS: Record<string, React.FC<any>> = {market: Market, suburb: Suburb, tinroom: TinRoom, living: Living, office: Office, street: Street, favela: Favela, hills: Hills, pyramid: Pyramid};
