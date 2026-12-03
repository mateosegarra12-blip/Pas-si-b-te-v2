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
export const Hills: React.FC<{night?: boolean}> = ({night}) => (
  <g>
    <Sky top={night ? '#1E2A55' : '#9CC8EA'} bottom={night ? '#34407a' : '#D8E8F2'} />
    <path d="M-10,900 Q140,780 280,880 Q420,760 560,870 Q720,760 860,860 Q980,800 1100,860 L1100,1200 L-10,1200 Z" fill={night ? '#4a4a5e' : '#C7A887'} {...S} />
    <rect x={-10} y={1150} width={W + 20} height={H - 1150} fill={night ? '#3d3a45' : '#C49A6C'} {...S} />
    {[120, 360, 640, 900].map((x, i) => at(x, 1160, <D.Shack w={0.9} color={i % 2 ? '#8a9bb0' : '#b08f6a'} />))}
  </g>
);

// ---------------------------------------------------------------- PYRAMIDE DES 7 CLASSES
// Coordonnées monde : 1080 x 1920. Étage 1 = en bas.
export const PYR = {top: 150, bottom: 1880, halfTop: 175, halfBottom: 535};
export const floorH = (PYR.bottom - PYR.top) / 7;
export const floorY = (lvl: number) => PYR.bottom - (lvl - 0.5) * floorH; // centre de l'étage
const half = (y: number) => PYR.halfTop + ((y - PYR.top) / (PYR.bottom - PYR.top)) * (PYR.halfBottom - PYR.halfTop);

const FLOOR_BG = ['', '#B98A5E', '#D3B285', '#B9BAC0', '#DCC9A5', '#8CC56B', '#E9EEF2', '#F2D35B'];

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
              {at(cx - 380, g, <D.Shack w={0.75} color="#a8865f" />)}
              {at(cx - 210, g, <D.Shack w={0.75} />)}
              {at(cx + 20, g, <D.Flags w={260} />)}
              {at(cx + 220, g, <D.Fire t={t} />, 0.9)}
              <Mini x={cx + 320} y={g} shirt="#8b6b4a" t={t} seed={1} />
              <Mini x={cx + 400} y={g} shirt="#c46a3a" t={t} seed={2} s={0.15} />
              <Mini x={cx + 460} y={g} shirt="#556b8a" t={t} seed={3} s={0.13} />
              {at(cx - 110, g - 2, <ellipse rx={40} ry={8} fill="#8f6a46" />)}
            </>
          )}
          {l === 2 && (
            <>
              <g>
                <rect x={cx - 470} y={g - 150} width={200} height={150} fill="#B4553C" {...S} />
                {[0, 1, 2, 3].map((r) => (
                  <path key={r} d={`M${cx - 470},${g - 150 + r * 38} L${cx - 270},${g - 150 + r * 38}`} stroke="#7b3627" strokeWidth={3} />
                ))}
              </g>
              {at(cx - 140, g, <D.Bike w={0.85} />)}
              {at(cx + 60, g, <D.Car color="#D9774A" w={0.9} />)}
              <Mini x={cx + 250} y={g} shirt="#4CA35A" t={t} seed={4} />
            </>
          )}
          {l === 3 && (
            <>
              <g>
                <rect x={cx - 420} y={g - 170} width={220} height={170} fill="#E9E1D0" {...S} />
                <rect x={cx - 380} y={g - 130} width={70} height={56} fill="#a9d2ee" {...S} />
                <rect x={cx - 280} y={g - 100} width={46} height={100} fill="#8a5a33" {...S} />
              </g>
              {at(cx - 20, g, <D.Moto w={0.9} />)}
              <Mini x={cx + 140} y={g} shirt="#E0563F" t={t} seed={5} hair="long" />
              {at(cx + 300, g, <D.SignPost w={0.9} />)}
            </>
          )}
          {l === 4 && (
            <>
              {at(cx - 250, g, <D.Building w={0.75} />)}
              <Mini x={cx - 40} y={g} shirt="#F4F4F4" t={t} seed={6} hair="long" />
              {at(cx + 130, g, <D.Car w={0.9} />)}
              {at(cx + 280, g, <D.SignPost w={0.9} color="#3d7fd1" />)}
            </>
          )}
          {l === 5 && (
            <>
              {at(cx - 250, g, <D.Tree w={0.8} />)}
              {at(cx - 120, g, <D.Fence w={240} />)}
              {at(cx - 110, g, <D.Car color="#2f5fb0" w={0.9} />)}
              <Mini x={cx - 90} y={g - 30} shirt="#4CA35A" t={t} seed={7} s={0.16} />
              {at(cx + 130, g, <D.House w={0.75} />)}
            </>
          )}
          {l === 6 && (
            <>
              {at(cx - 80, g, <D.GlassHouse w={0.8} />)}
              <Mini x={cx - 150} y={g} shirt="#2E3C66" t={t} seed={8} />
              {at(cx + 110, g, <D.Car color="#222" w={0.8} />)}
              {at(cx + 110, g + 2, <D.Pool w={0.7} />)}
            </>
          )}
          {l === 7 && (
            <>
              {at(cx - 20, g, <D.Mansion w={0.62} />)}
              {at(cx - 20, g - 170, <D.Plane w={0.55} />)}
              {at(cx - 120, g, <D.Tree w={0.5} />)}
              {at(cx + 110, g, <D.Money w={0.6} />)}
              <Mini x={cx + 40} y={g} shirt="#2E3C66" t={t} seed={9} s={0.15} />
            </>
          )}
        </g>
        <path d={`M${cx - h0},${y0} L${cx + h0},${y0} L${cx + h1},${y1} L${cx - h1},${y1} Z`} fill="none" {...S} />
        {/* numéro d'étage */}
        <g transform={`translate(${cx + (h0 + h1) / 2 + 2},${y0 + floorH * 0.5})`}>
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
      {/* étoiles au sommet */}
      {[
        [-70, 60],
        [-30, 30],
        [10, 50],
        [50, 25],
        [90, 55],
        [130, 40],
      ].map(([x, y], i) => (
        <path
          key={i}
          transform={`translate(${W / 2 + x - 30},${PYR.top - 110 + y}) scale(${1 + 0.15 * Math.sin(t * 4 + i)})`}
          d="M0,-14 L4,-4 L14,-4 L6,3 L9,14 L0,7 L-9,14 L-6,3 L-14,-4 L-4,-4 Z"
          fill="#F6C41C"
          stroke={K.ink}
          strokeWidth={2}
        />
      ))}
      {floors}
    </g>
  );
};

export const SETS: Record<string, React.FC<any>> = {living: Living, office: Office, street: Street, favela: Favela, hills: Hills, pyramid: Pyramid};
