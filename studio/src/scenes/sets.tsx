import React from 'react';
import {C, FONT, H, STROKE, W} from '../brand';

// ================= Décors modulaires V2.4 =================
// Chaque pièce est construite à partir d'un style (kitchen, bedroom, living) et d'une graine
// (seed) qui fait varier couleurs, côté du mobilier, objets au mur et sol. Même seed = même lieu
// (continuité entre plans) ; seed différente = autre lieu, pour ne pas répéter les compositions.

const M = 260;
const pick = <T,>(arr: T[], seed: number, k = 0) => arr[Math.abs(seed * 7 + k * 13) % arr.length];
const S = STROKE;

const WALLS = ['#BFEBDD', '#FFE3C2', '#CFE6FF', '#F7D6E6', '#E3F0B8', '#D9D2FF', '#FFD9C7'];
const ACCENT = ['#FF6B5E', '#3D7BFF', '#2EC4B6', '#FFB23F', '#B07BFF', '#FF4FA3'];

const Floor: React.FC<{y: number; kind: string; c1: string; c2: string}> = ({y, kind, c1, c2}) => {
  const vp = {x: W / 2, y: y - 520};
  const lines = Array.from({length: 17}).map((_, i) => -M + i * ((W + 2 * M) / 16));
  const k = (H + M - vp.y) / (y - vp.y);
  const rows = [y, y + 70, y + 160, y + 280, y + 440, y + 650, H + M];
  if (kind === 'checker') {
    // carrelage : grille en perspective (lignes fuyantes + rangées de plus en plus espacées)
    const grid = Array.from({length: 23}).map((_, i) => -M * 2 + i * ((W + 4 * M) / 22));
    return (
      <g>
        <rect x={-M} y={y} width={W + 2 * M} height={H - y + M} fill={c1} />
        {grid.map((bx, i) => <line key={i} x1={vp.x + (bx - vp.x) / k} y1={y} x2={bx} y2={H + M} stroke={c2} strokeWidth={7} />)}
        {[y + 40, y + 100, y + 180, y + 290, y + 440, y + 640, y + 900].map((yy) => <line key={yy} x1={-M} y1={yy} x2={W + M} y2={yy} stroke={c2} strokeWidth={7} />)}
      </g>
    );
  }
  return (
    <g>
      <rect x={-M} y={y} width={W + 2 * M} height={H - y + M} fill={c1} />
      {lines.map((bx, i) => <line key={i} x1={vp.x + (bx - vp.x) / k} y1={y} x2={bx} y2={H + M} stroke={c2} strokeWidth={kind === 'carpet' ? 0 : 6} />)}
      {kind !== 'carpet' && rows.slice(1, -1).map((yy) => <line key={yy} x1={-M} y1={yy} x2={W + M} y2={yy} stroke={c2} strokeWidth={5} />)}
      {kind === 'carpet' && Array.from({length: 40}).map((_, i) => <circle key={i} cx={-M + ((i * 137) % (W + 2 * M))} cy={y + 40 + ((i * 89) % (H - y))} r={5} fill={c2} opacity={0.6} />)}
    </g>
  );
};

const Window: React.FC<{x: number; y: number; w: number; h: number; night: boolean; curtains?: string}> = ({x, y, w, h, night, curtains}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-10} y={-10} width={w + 20} height={h + 20} rx={12} fill="#F4F1EA" stroke={C.ink} strokeWidth={S} />
    <rect x={8} y={8} width={w - 16} height={h - 16} fill={night ? '#2E3666' : '#9FE3FF'} stroke={C.ink} strokeWidth={5} />
    {night ? <circle cx={w * 0.7} cy={h * 0.3} r={22} fill="#FFF3B0" /> : <ellipse cx={w * 0.35} cy={h * 0.35} rx={w * 0.18} ry={h * 0.08} fill="white" />}
    <line x1={w / 2} y1={8} x2={w / 2} y2={h - 8} stroke={C.ink} strokeWidth={7} />
    {curtains && (
      <g fill={curtains} stroke={C.ink} strokeWidth={5}>
        <path d={`M-20,-20 L${w * 0.28},-20 Q${w * 0.18},${h * 0.5} ${w * 0.3},${h + 20} L-20,${h + 20} Z`} />
        <path d={`M${w + 20},-20 L${w * 0.72},-20 Q${w * 0.82},${h * 0.5} ${w * 0.7},${h + 20} L${w + 20},${h + 20} Z`} />
      </g>
    )}
  </g>
);

const Frame: React.FC<{x: number; y: number; w: number; h: number; c: string}> = ({x, y, w, h, c}) => (
  <g transform={`translate(${x},${y})`}>
    <rect width={w} height={h} rx={8} fill="#FFF7E6" stroke={C.ink} strokeWidth={S} />
    <path d={`M${w * 0.12},${h * 0.85} L${w * 0.42},${h * 0.4} L${w * 0.62},${h * 0.65} L${w * 0.75},${h * 0.5} L${w * 0.9},${h * 0.85} Z`} fill={c} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

const Clock: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={60} fill="white" stroke={C.ink} strokeWidth={S} />
    <line x1={0} y1={0} x2={0} y2={-38} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin(t) * 30} y2={-Math.cos(t) * 30} stroke={C.red} strokeWidth={5} strokeLinecap="round" />
  </g>
);

const Shelf: React.FC<{x: number; y: number; seed: number}> = ({x, y, seed}) => (
  <g transform={`translate(${x},${y})`}>
    {[0, 1, 2, 3, 4].map((k) => {
      const h = 70 + ((seed + k * 3) % 3) * 16;
      return <rect key={k} x={10 + k * 34} y={-h} width={28} height={h} rx={4} fill={pick(ACCENT, seed, k)} stroke={C.ink} strokeWidth={4} transform={k === 4 ? `rotate(14 ${24 + k * 34} 0)` : undefined} />;
    })}
    <rect x={-10} y={0} width={230} height={18} rx={6} fill="#A0623A" stroke={C.ink} strokeWidth={S} />
  </g>
);

const Plant: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-40, -10, 20, 45].map((a, k) => <path key={k} d={`M0,-60 Q${a},-170 ${a * 1.6},-${200 + k * 10}`} fill="none" stroke="#2FA351" strokeWidth={22} strokeLinecap="round" />)}
    <path d="M-50,-70 L50,-70 L38,0 L-38,0 Z" fill="#E0853D" stroke={C.ink} strokeWidth={S} strokeLinejoin="round" />
  </g>
);

export const RoomStyled: React.FC<{t: number; style?: string; seed?: number; night?: boolean; floorY?: number}> = ({t, style = 'living', seed = 1, night = false, floorY = 1100}) => {
  const wall = pick(WALLS, seed);
  const acc = pick(ACCENT, seed, 1);
  const acc2 = pick(ACCENT, seed, 2);
  const mirror = seed % 2 === 1;
  const X = (x: number, w = 0) => (mirror ? W - x - w : x);
  const fy = floorY;
  let floor = {kind: 'planks', c1: '#E8A66B', c2: '#D4925A'};
  if (style === 'bathroom') floor = {kind: 'checker', c1: '#F4F1EA', c2: pick(['#B9D9E8', '#D6C9F0'], seed)};
  if (style === 'kitchen') floor = {kind: 'checker', c1: '#F4F1EA', c2: pick(['#9FB4C8', '#E7B7A0', '#B9D9C4'], seed)};
  if (style === 'bedroom') floor = seed % 3 === 0 ? {kind: 'carpet', c1: '#B9A6E8', c2: '#9F8AD6'} : {kind: 'planks', c1: '#D9A27A', c2: '#C08861'};
  return (
    <g>
      <rect x={-M} y={-M} width={W + 2 * M} height={fy + M} fill={wall} />
      {style === 'bedroom' && Array.from({length: 12}).map((_, i) => <rect key={i} x={-M + i * 140} y={-M} width={60} height={fy + M} fill="white" opacity={0.18} />)}
      {style === 'living' && Array.from({length: 30}).map((_, i) => <circle key={i} cx={-M + (i % 6) * 280 + ((Math.floor(i / 6) % 2) * 140)} cy={-M + Math.floor(i / 6) * 260} r={16} fill="white" opacity={0.22} />)}
      {style === 'kitchen' && (
        <g>
          {/* crédence carrelée + meubles hauts */}
          <rect x={-M} y={fy - 430} width={W + 2 * M} height={190} fill="white" opacity={0.65} />
          {Array.from({length: 22}).map((_, i) => <line key={i} x1={-M + i * 80} y1={fy - 430} x2={-M + i * 80} y2={fy - 240} stroke="#C9D6DF" strokeWidth={4} />)}
          {[fy - 380, fy - 320].map((yy) => <line key={yy} x1={-M} y1={yy} x2={W + M} y2={yy} stroke="#C9D6DF" strokeWidth={4} />)}
          <g>
            {[0, 1, 2].map((k) => <rect key={k} x={X(-40 + k * 230, 220)} y={fy - 820} width={220} height={240} rx={14} fill={acc} stroke={C.ink} strokeWidth={S} />)}
            {[0, 1, 2].map((k) => <circle key={'h' + k} cx={X(-40 + k * 230, 220) + 110} cy={fy - 600} r={9} fill={C.ink} />)}
          </g>
          {/* plan de travail + meubles bas */}
          <rect x={X(-M, 960)} y={fy - 250} width={960 + M} height={250} fill={acc} stroke={C.ink} strokeWidth={S} />
          {[0, 1, 2].map((k) => <rect key={'d' + k} x={X(-20 + k * 230, 200)} y={fy - 210} width={200} height={190} rx={10} fill="white" opacity={0.25} stroke={C.ink} strokeWidth={4} />)}
          <rect x={X(-M, 990)} y={fy - 272} width={990 + M} height={34} rx={8} fill="#F4F1EA" stroke={C.ink} strokeWidth={S} />
          {/* casserole + bocal */}
          <g transform={`translate(${X(200)},${fy - 272})`}>
            <rect x={-60} y={-80} width={120} height={80} rx={14} fill="#9AA6C9" stroke={C.ink} strokeWidth={S} />
            <rect x={60} y={-66} width={70} height={14} rx={7} fill={C.ink} />
          </g>
          <g transform={`translate(${X(520)},${fy - 272})`}>
            <rect x={-40} y={-110} width={80} height={110} rx={14} fill="rgba(200,240,255,0.7)" stroke={C.ink} strokeWidth={S} />
            <rect x={-30} y={-60} width={60} height={56} rx={8} fill="#FFB23F" />
          </g>
          {/* frigo */}
          <g transform={`translate(${X(870, 240)},${fy - 660})`}>
            <rect width={240} height={660} rx={26} fill="#F4F7FA" stroke={C.ink} strokeWidth={S} />
            <line x1={0} y1={230} x2={240} y2={230} stroke={C.ink} strokeWidth={S} />
            <rect x={mirror ? 200 : 20} y={120} width={14} height={90} rx={7} fill={C.ink} />
            <rect x={mirror ? 200 : 20} y={270} width={14} height={120} rx={7} fill={C.ink} />
            <circle cx={150} cy={330} r={18} fill={acc2} stroke={C.ink} strokeWidth={4} />
          </g>
        </g>
      )}
      {style === 'bathroom' && (
        <g>
          {/* carrelage mural, miroir, lavabo, étagère */}
          <rect x={-M} y={fy - 520} width={W + 2 * M} height={520} fill="white" opacity={0.55} />
          {Array.from({length: 24}).map((_, i) => <line key={i} x1={-M + i * 70} y1={fy - 520} x2={-M + i * 70} y2={fy} stroke="#C9D6DF" strokeWidth={4} />)}
          {Array.from({length: 8}).map((_, i) => <line key={'h' + i} x1={-M} y1={fy - 520 + i * 70} x2={W + M} y2={fy - 520 + i * 70} stroke="#C9D6DF" strokeWidth={4} />)}
          <g transform={`translate(${X(540)},${fy - 760})`}>
            <rect x={-230} y={-200} width={460} height={420} rx={40} fill="#BFE9F5" stroke={C.ink} strokeWidth={S} />
            <path d="M-160,-150 L-60,-150 L-180,60 Z" fill="white" opacity={0.5} />
            <path d="M120,-140 L170,-140 L60,100 L20,100 Z" fill="white" opacity={0.35} />
          </g>
          <g transform={`translate(${X(540)},${fy - 330})`}>
            <path d="M-260,0 L260,0 Q250,120 0,130 Q-250,120 -260,0 Z" fill="white" stroke={C.ink} strokeWidth={S} />
            <rect x={-12} y={130} width={24} height={200} fill="#E3E8F0" stroke={C.ink} strokeWidth={5} />
            <path d="M-30,-10 L-30,-70 Q-30,-90 0,-90 L50,-90" fill="none" stroke="#9AA6C9" strokeWidth={22} strokeLinecap="round" />
          </g>
          <g transform={`translate(${X(150)},${fy - 620})`}>
            <rect x={-80} y={0} width={160} height={16} rx={6} fill="#A0623A" stroke={C.ink} strokeWidth={5} />
            <rect x={-60} y={-80} width={36} height={80} rx={10} fill={acc} stroke={C.ink} strokeWidth={5} />
            <rect x={-10} y={-110} width={40} height={110} rx={12} fill={acc2} stroke={C.ink} strokeWidth={5} />
            <circle cx={55} cy={-24} r={24} fill="#FFD23F" stroke={C.ink} strokeWidth={5} />
          </g>
          <g transform={`translate(${X(930)},${fy - 360})`}>
            <rect x={-20} y={0} width={40} height={240} rx={8} fill="#E3E8F0" stroke={C.ink} strokeWidth={5} />
            <rect x={-80} y={-60} width={160} height={240} rx={20} fill={acc} stroke={C.ink} strokeWidth={S} />
          </g>
        </g>
      )}
      {style === 'bedroom' && (
        <g>
          <Window x={X(120, 300)} y={fy - 700} w={300} h={300} night={night} curtains={acc2} />
          <Frame x={X(700, 200)} y={fy - 720} w={200} h={150} c={acc} />
          <Shelf x={X(700, 220)} y={fy - 470} seed={seed} />
          <g transform={`translate(${X(880, 0)},${fy})`}>
            <rect x={-90} y={-170} width={180} height={170} rx={12} fill="#C47A47" stroke={C.ink} strokeWidth={S} />
            <rect x={-70} y={-130} width={140} height={44} rx={8} fill="#E09A63" stroke={C.ink} strokeWidth={4} />
            <path d="M-40,-170 L40,-170 L24,-260 L-24,-260 Z" fill={acc2} stroke={C.ink} strokeWidth={S} strokeLinejoin="round" />
            <rect x={-6} y={-200} width={12} height={30} fill={C.ink} />
            {night && <circle cx={0} cy={-230} r={130} fill="rgba(255,236,150,0.25)" />}
          </g>
        </g>
      )}
      {style === 'living' && (
        <g>
          <Window x={X(80, 280)} y={fy - 760} w={280} h={330} night={night} curtains={seed % 3 ? acc2 : undefined} />
          <Clock x={X(560)} y={fy - 680} t={t} />
          <Frame x={X(760, 220)} y={fy - 780} w={220} h={160} c={acc2} />
          {/* canapé */}
          <g transform={`translate(${X(760)},${fy})`}>
            <rect x={-280} y={-260} width={560} height={150} rx={50} fill={acc} stroke={C.ink} strokeWidth={S} />
            <rect x={-300} y={-150} width={600} height={120} rx={40} fill={acc} stroke={C.ink} strokeWidth={S} />
            <rect x={-330} y={-210} width={80} height={200} rx={36} fill={acc} stroke={C.ink} strokeWidth={S} />
            <rect x={250} y={-210} width={80} height={200} rx={36} fill={acc} stroke={C.ink} strokeWidth={S} />
            <rect x={-200} y={-240} width={140} height={100} rx={26} fill={pick(ACCENT, seed, 4)} stroke={C.ink} strokeWidth={5} transform="rotate(-8 -130 -190)" />
          </g>
          <Plant x={X(120)} y={fy + 10} s={1.1} />
        </g>
      )}
      <rect x={-M} y={fy - 30} width={W + 2 * M} height={34} fill={night ? '#3B4372' : '#F7F3EC'} stroke={C.ink} strokeWidth={S} />
      <Floor y={fy} kind={floor.kind} c1={night ? '#6E4C66' : floor.c1} c2={night ? '#5E3F57' : floor.c2} />
      <line x1={-M} y1={fy} x2={W + M} y2={fy} stroke={C.ink} strokeWidth={S} />
      {style === 'bedroom' && <ellipse cx={X(560)} cy={fy + 260} rx={380} ry={90} fill={acc} opacity={0.55} stroke={C.ink} strokeWidth={5} />}
      {night && <rect x={-M} y={-M} width={W + 2 * M} height={H + 2 * M} fill="#1c2250" opacity={0.28} />}
    </g>
  );
};

// ---------- Rue (extérieur) ----------
export const StreetBg: React.FC<{t: number; seed?: number; floorY?: number}> = ({t, seed = 2, floorY = 1150}) => {
  const fy = floorY;
  const houses = [0, 1, 2, 3, 4].map((k) => ({x: -M + k * 330, w: 300, h: 420 + ((seed + k * 5) % 3) * 90, c: pick(['#FFB27A', '#9FD8FF', '#F7D6E6', '#E3F0B8', '#D9D2FF', '#FFE27A'], seed, k)}));
  return (
    <g>
      <defs>
        <linearGradient id="streetsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7FD3FF" />
          <stop offset="1" stopColor="#DDF5FF" />
        </linearGradient>
      </defs>
      <rect x={-M} y={-M} width={W + 2 * M} height={H + 2 * M} fill="url(#streetsky)" />
      {[[180, 260], [760, 200]].map(([x, y], k) => (
        <g key={k} transform={`translate(${x + Math.sin(t * 0.2 + k) * 20},${y})`} fill="white">
          <ellipse rx={90} ry={32} />
          <ellipse cx={-50} cy={10} rx={50} ry={24} />
          <ellipse cx={55} cy={8} rx={60} ry={26} />
        </g>
      ))}
      {houses.map((h, k) => (
        <g key={k} transform={`translate(${h.x},${fy - 40})`}>
          <rect x={0} y={-h.h} width={h.w} height={h.h} fill={h.c} stroke={C.ink} strokeWidth={S} />
          <path d={`M-16,${-h.h} L${h.w / 2},${-h.h - 120} L${h.w + 16},${-h.h} Z`} fill={pick(['#E8574F', '#5D6590', '#A0623A'], seed, k)} stroke={C.ink} strokeWidth={S} strokeLinejoin="round" />
          {[0, 1].map((r) => [0, 1].map((cc) => (
            <rect key={r + '' + cc} x={40 + cc * 130} y={-h.h + 50 + r * 130} width={90} height={90} rx={8} fill="#BFEFFF" stroke={C.ink} strokeWidth={5} />
          )))}
          <rect x={h.w / 2 - 45} y={-150} width={90} height={150} rx={10} fill={pick(ACCENT, seed, k + 3)} stroke={C.ink} strokeWidth={S} />
        </g>
      ))}
      {/* trottoir + route */}
      <rect x={-M} y={fy - 40} width={W + 2 * M} height={130} fill="#D8D3CA" stroke={C.ink} strokeWidth={S} />
      {Array.from({length: 12}).map((_, i) => <line key={i} x1={-M + i * 150} y1={fy - 40} x2={-M + i * 150 - 30} y2={fy + 90} stroke="#BDB6AA" strokeWidth={5} />)}
      <rect x={-M} y={fy + 90} width={W + 2 * M} height={H - fy + M} fill="#6B6F85" />
      {Array.from({length: 8}).map((_, i) => <rect key={i} x={-M + i * 230} y={fy + 330} width={130} height={22} rx={11} fill="white" opacity={0.85} />)}
      {/* lampadaire */}
      <g transform={`translate(${seed % 2 ? 900 : 160},${fy - 40})`}>
        <rect x={-10} y={-620} width={20} height={620} fill="#4F5A8C" stroke={C.ink} strokeWidth={5} />
        <path d="M0,-620 Q60,-660 110,-620" fill="none" stroke="#4F5A8C" strokeWidth={18} />
        <ellipse cx={110} cy={-600} rx={34} ry={20} fill="#FFF3A8" stroke={C.ink} strokeWidth={5} />
      </g>
    </g>
  );
};

// ---------- Vue microscope (zoom scientifique) ----------
export const MicroBg: React.FC<{t: number; texture?: string}> = ({t, texture = 'cheese'}) => {
  const base: Record<string, [string, string, string]> = {
    cheese: ['#FFD36B', '#F5B83D', '#E8453C'],
    tile: ['#E3EEF3', '#B7CCD6', '#9FB4C8'],
    skin: ['#FFD1AE', '#F2B48C', '#E89A7A'],
    cells: ['#D8F7D0', '#A8E3A0', '#7BC96F'],
  };
  const [a, b, c] = base[texture] ?? base.cheese;
  const blobs = Array.from({length: 26}).map((_, i) => ({
    x: -M + ((i * 263) % (W + 2 * M)),
    y: -M + ((i * 431) % (H + 2 * M)),
    r: 40 + ((i * 37) % 70),
  }));
  return (
    <g>
      <rect x={-M} y={-M} width={W + 2 * M} height={H + 2 * M} fill={a} />
      {blobs.map((q, i) => (
        <g key={i} transform={`translate(${q.x + Math.sin(t * 0.4 + i) * 8},${q.y + Math.cos(t * 0.3 + i) * 8})`}>
          {texture === 'cells' || texture === 'skin' ? (
            <ellipse rx={q.r} ry={q.r * 0.75} fill={b} stroke={c} strokeWidth={6} opacity={0.8} />
          ) : texture === 'tile' ? (
            <path d={`M${-q.r},0 L${q.r * 0.4},${q.r * 0.2} L${q.r},${q.r * 0.9}`} fill="none" stroke={b} strokeWidth={8} strokeLinecap="round" />
          ) : (
            <g>
              <circle r={q.r * 0.6} fill={b} opacity={0.9} />
              {i % 4 === 0 && <ellipse cx={q.r * 0.5} cy={q.r * 0.3} rx={q.r * 0.9} ry={q.r * 0.5} fill={c} opacity={0.85} />}
              <circle cx={-q.r * 0.2} cy={-q.r * 0.2} r={q.r * 0.12} fill="white" opacity={0.6} />
            </g>
          )}
        </g>
      ))}
    </g>
  );
};

// cadre de lentille : bord de microscope + grossissement
export const MicroLens: React.FC = () => (
  <g>
    <defs>
      <mask id="lensmask">
        <rect width={W} height={H} fill="white" />
        <circle cx={W / 2} cy={H * 0.52} r={500} fill="black" />
      </mask>
    </defs>
    <rect width={W} height={H} fill="#2A2650" opacity={0.82} mask="url(#lensmask)" />
    <circle cx={W / 2} cy={H * 0.52} r={500} fill="none" stroke={C.ink} strokeWidth={22} />
    <circle cx={W / 2} cy={H * 0.52} r={485} fill="none" stroke="white" strokeWidth={6} opacity={0.5} />
    <path d={`M${W / 2 - 380},${H * 0.52 - 250} A460,460 0 0 1 ${W / 2 - 150},${H * 0.52 - 440}`} fill="none" stroke="white" strokeWidth={14} strokeLinecap="round" opacity={0.6} />
    <g transform={`translate(${W / 2 + 330},${H * 0.52 - 420})`}>
      <rect x={-90} y={-36} width={180} height={72} rx={36} fill={C.pink} stroke={C.ink} strokeWidth={S} />
      <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill="white">x1000</text>
    </g>
  </g>
);

// ---------- Plage : ciel, mer, sable, parasol (seed = variantes) ----------
export const BeachBg: React.FC<{t: number; seed?: number; seaY?: number; sandY?: number}> = ({t, seed = 1, seaY = 760, sandY = 1180}) => {
  const umb = pick(['#FF4D5E', '#3D7BFF', '#FFB23F', '#B07BFF'], seed);
  const ux = seed % 2 ? 860 : 190;
  return (
    <g>
      <defs>
        <linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6FD0FF" />
          <stop offset="1" stopColor="#D8F6FF" />
        </linearGradient>
        <linearGradient id="bsea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3FC3E0" />
          <stop offset="1" stopColor="#1FA0C8" />
        </linearGradient>
      </defs>
      <rect x={-M} y={-M} width={W + 2 * M} height={H + 2 * M} fill="url(#bsky)" />
      <circle cx={seed % 2 ? 200 : 860} cy={260} r={90} fill="#FFE27A" />
      {[[300, 200], [760, 330]].map(([x, y], k) => (
        <g key={k} transform={`translate(${x + Math.sin(t * 0.2 + k) * 20},${y})`} fill="white">
          <ellipse rx={90} ry={30} />
          <ellipse cx={-50} cy={8} rx={50} ry={22} />
          <ellipse cx={55} cy={6} rx={60} ry={24} />
        </g>
      ))}
      <rect x={-M} y={seaY} width={W + 2 * M} height={sandY - seaY + 40} fill="url(#bsea)" />
      {Array.from({length: 7}).map((_, i) => (
        <path key={i} d={`M${-M + ((i * 233 + t * 30) % (W + 2 * M))},${seaY + 60 + (i % 3) * 110} q20,-14 40,0 q20,14 40,0`} fill="none" stroke="white" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
      ))}
      <path d={`M${-M},${sandY} Q${W / 2},${sandY - 40} ${W + M},${sandY} L${W + M},${H + M} L${-M},${H + M} Z`} fill="#FFE2A3" stroke={C.ink} strokeWidth={S} />
      <path d={`M${-M},${sandY + 6} Q${W / 2},${sandY - 34} ${W + M},${sandY + 6}`} fill="none" stroke="white" strokeWidth={14} opacity={0.8} />
      {[[140, 120], [420, 260], [760, 160], [930, 380], [300, 480]].map(([x, dy], i) => <ellipse key={i} cx={x} cy={sandY + dy} rx={14} ry={6} fill="#E7B061" />)}
      {/* parasol + serviette */}
      <g transform={`translate(${ux},${sandY + 120})`}>
        <rect x={-6} y={-420} width={12} height={420} fill="#F4F1EA" stroke={C.ink} strokeWidth={5} />
        <path d="M-220,-380 Q0,-560 220,-380 Z" fill={umb} stroke={C.ink} strokeWidth={S} strokeLinejoin="round" />
        <path d="M-110,-410 Q0,-560 0,-560 M110,-410 Q0,-560 0,-560" fill="none" stroke="white" strokeWidth={10} opacity={0.7} />
      </g>
      <g transform={`translate(${seed % 2 ? 300 : 760},${sandY + 300}) rotate(-6)`}>
        <rect x={-150} y={-50} width={300} height={100} rx={12} fill={pick(['#FF8FB8', '#2EC4B6', '#FFD23F'], seed, 2)} stroke={C.ink} strokeWidth={S} />
        {[-90, -30, 30, 90].map((x) => <rect key={x} x={x - 10} y={-50} width={20} height={100} fill="white" opacity={0.5} />)}
      </g>
    </g>
  );
};

// ================= V2.5 : environnements aquatiques cohérents =================
// Géométrie de l'eau d'un décor : sert au moteur pour immerger correctement chaque élément
// (partie sous la surface translucide, ligne d'écume, pas d'ombre au sol dans l'eau).
export type WaterGeom = {kind: 'sea'; surface: number} | {kind: 'shore'; x0: number; y0: number; slope: number; top: number};
export const waterOf = (bg: any): WaterGeom | null => {
  if (bg?.type === 'sea') return {kind: 'sea', surface: bg.surface ?? 1150};
  if (bg?.type === 'shore') return {kind: 'shore', x0: bg.shoreX ?? 470, y0: bg.shoreY ?? 760, slope: bg.slope ?? 0.42, top: bg.shoreY ?? 760};
  return null;
};
// ligne d'eau (y écran) pour un élément posé en (x, y) de hauteur h ; null = hors de l'eau
export const wadeLine = (w: WaterGeom | null, x: number, y: number, h: number): number | null => {
  if (!w) return null;
  if (w.kind === 'sea') return y > w.surface ? w.surface : null;
  const sx = w.x0 + (y - w.y0) * w.slope;
  const depth = x - sx;
  if (depth <= 0 || y < w.top) return null;
  return y - Math.min(h * 0.55, depth * 0.6);
};

const Coast: React.FC<{y: number; t: number}> = ({y, t}) => (
  <g>
    <path d={`M${-M},${y} Q300,${y - 40} 620,${y - 10} T${W + M},${y - 20} L${W + M},${y + 40} L${-M},${y + 40} Z`} fill="#FFE2A3" stroke={C.ink} strokeWidth={4} />
    {[120, 430, 760, 980].map((x, k) => (
      <g key={k} transform={`translate(${x},${y - 18})`}>
        <line x1={0} y1={0} x2={0} y2={-34} stroke={C.ink} strokeWidth={3} />
        <path d="M-22,-30 Q0,-52 22,-30 Z" fill={pick(['#FF4D5E', '#3D7BFF', '#FFB23F', '#B07BFF'], k)} stroke={C.ink} strokeWidth={3} />
      </g>
    ))}
    <g transform={`translate(${880 + Math.sin(t * 0.3) * 6},${y - 60})`}>
      <path d="M0,60 Q6,20 2,-20" fill="none" stroke="#9A6440" strokeWidth={8} />
      <path d="M2,-20 Q-30,-34 -44,-14 M2,-20 Q34,-36 46,-12 M2,-20 Q-6,-50 -22,-56" fill="none" stroke="#2FA351" strokeWidth={10} strokeLinecap="round" />
    </g>
  </g>
);

// Pleine mer, vue en coupe : ciel, côte au loin, surface, monde sous-marin, fond.
export const SeaBg: React.FC<{t: number; surface?: number}> = ({t, surface = 1150}) => (
  <g>
    <defs>
      <linearGradient id="seasky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6FD0FF" />
        <stop offset="1" stopColor="#D8F6FF" />
      </linearGradient>
      <linearGradient id="seatop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5CD3EA" />
        <stop offset="1" stopColor="#2BB3D6" />
      </linearGradient>
      <linearGradient id="seadeep" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3AB4D8" />
        <stop offset="1" stopColor="#1E7FB5" />
      </linearGradient>
    </defs>
    <rect x={-M} y={-M} width={W + 2 * M} height={H + 2 * M} fill="url(#seasky)" />
    <circle cx={850} cy={250} r={85} fill="#FFE27A" />
    {[[260, 220], [700, 330]].map(([x, y], k) => (
      <g key={k} transform={`translate(${x + Math.sin(t * 0.2 + k) * 20},${y})`} fill="white">
        <ellipse rx={90} ry={30} />
        <ellipse cx={-50} cy={8} rx={50} ry={22} />
      </g>
    ))}
    <Coast y={640} t={t} />
    <rect x={-M} y={660} width={W + 2 * M} height={surface - 660} fill="url(#seatop)" />
    {Array.from({length: 9}).map((_, i) => (
      <path key={i} d={`M${-M + ((i * 211 + t * 25) % (W + 2 * M))},${700 + (i % 4) * 110} q18,-10 36,0 q18,10 36,0`} fill="none" stroke="white" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
    ))}
    {/* sous la surface */}
    <rect x={-M} y={surface} width={W + 2 * M} height={H + M - surface} fill="url(#seadeep)" />
    {[0.15, 0.4, 0.65, 0.88].map((r, i) => {
      const x = -M + r * (W + 2 * M) + Math.sin(t * 0.6 + i) * 30;
      return <path key={i} d={`M${x - 40},${surface} L${x + 40},${surface} L${x + 160},${H + M} L${x - 60},${H + M} Z`} fill="white" opacity={0.08} />;
    })}
    <path d={`M${-M},${surface + 650} Q300,${surface + 610} 560,${surface + 640} T${W + M},${surface + 630} L${W + M},${H + M} L${-M},${H + M} Z`} fill="#F4C778" stroke={C.ink} strokeWidth={S} />
    {[[90, 1], [180, 0.7], [960, 0.9]].map(([x, k], i) => (
      <path key={i} d={`M${x},${surface + 660} q${-20 + Math.sin(t + i) * 10},-90 ${Math.sin(t * 1.3 + i) * 15},-${180 * (k as number)} q${20},-60 ${-10},-${100 * (k as number)}`} fill="none" stroke="#2FA351" strokeWidth={22} strokeLinecap="round" />
    ))}
    {Array.from({length: 10}).map((_, i) => {
      const x = -M / 2 + ((i * 173) % (W + M));
      const y = H + M - ((t * (50 + (i % 3) * 25) + i * 140) % (H + M - surface));
      return <circle key={i} cx={x} cy={y} r={7 + (i % 3) * 4} fill="none" stroke="white" strokeWidth={3} opacity={0.6} />;
    })}
  </g>
);

// Surface de la mer dessinée PAR-DESSUS les personnages (ligne d'eau, reflets)
export const SeaSurface: React.FC<{t: number; surface?: number}> = ({t, surface = 1150}) => {
  const pts = Array.from({length: 25}).map((_, i) => `${(-M + (i / 24) * (W + 2 * M)).toFixed(0)},${(surface + Math.sin(t * 2.6 + i * 0.8) * 9).toFixed(1)}`);
  return (
    <g>
      <rect x={-M} y={surface} width={W + 2 * M} height={60} fill="white" opacity={0.12} />
      <path d={`M${pts.join(' L')}`} fill="none" stroke={C.ink} strokeWidth={S} />
      <path d={`M${pts.join(' L')}`} fill="none" stroke="white" strokeWidth={8} opacity={0.85} transform="translate(0,10)" />
    </g>
  );
};

// Plage avec la mer d'un côté (rivage en diagonale) : serviette et parasol toujours sur le sable sec.
export const ShoreBg: React.FC<{t: number; seed?: number; shoreX?: number; shoreY?: number; slope?: number}> = ({t, seed = 1, shoreX = 470, shoreY = 760, slope = 0.42}) => {
  const sx = (y: number) => shoreX + (y - shoreY) * slope;
  const yb = H + M;
  const foam = Array.from({length: 16}).map((_, i) => {
    const y = shoreY + (i / 15) * (yb - shoreY);
    return `${(sx(y) + Math.sin(t * 2 + i) * 10).toFixed(1)},${y.toFixed(0)}`;
  });
  const umb = pick(['#FF4D5E', '#3D7BFF', '#FFB23F', '#B07BFF'], seed);
  return (
    <g>
      <defs>
        <linearGradient id="shsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6FD0FF" />
          <stop offset="1" stopColor="#D8F6FF" />
        </linearGradient>
        <linearGradient id="shsea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4CC9E3" />
          <stop offset="1" stopColor="#1F98C6" />
        </linearGradient>
      </defs>
      <rect x={-M} y={-M} width={W + 2 * M} height={H + 2 * M} fill="url(#shsky)" />
      <circle cx={190} cy={260} r={85} fill="#FFE27A" />
      <rect x={-M} y={shoreY - 120} width={W + 2 * M} height={H} fill="url(#shsea)" />
      {Array.from({length: 7}).map((_, i) => (
        <path key={i} d={`M${600 + ((i * 97 + t * 25) % 600)},${shoreY - 80 + (i % 4) * 150} q18,-10 36,0 q18,10 36,0`} fill="none" stroke="white" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      ))}
      {/* sable sec */}
      <path d={`M${-M},${shoreY - 40} L${sx(shoreY - 40)},${shoreY - 40} L${sx(yb)},${yb} L${-M},${yb} Z`} fill="#FFE2A3" />
      <path d={`M${-M},${shoreY - 40} L${sx(shoreY - 40)},${shoreY - 40}`} stroke={C.ink} strokeWidth={S} />
      {/* sable mouillé + écume */}
      <path d={`M${sx(shoreY - 40)},${shoreY - 40} L${sx(yb)},${yb} L${sx(yb) - 90},${yb} L${sx(shoreY - 40) - 30},${shoreY - 40} Z`} fill="#EBC98A" />
      <path d={`M${foam.join(' L')}`} fill="none" stroke="white" strokeWidth={16} strokeLinecap="round" opacity={0.9} />
      {[[120, shoreY + 200], [260, shoreY + 520], [80, shoreY + 760]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={14} ry={6} fill="#E7B061" />)}
      <g transform={`translate(${130},${shoreY + 360})`}>
        <rect x={-6} y={-420} width={12} height={420} fill="#F4F1EA" stroke={C.ink} strokeWidth={5} />
        <path d="M-200,-380 Q0,-540 200,-380 Z" fill={umb} stroke={C.ink} strokeWidth={S} strokeLinejoin="round" />
      </g>
      <g transform={`translate(${170},${shoreY + 560}) rotate(-8)`}>
        <rect x={-140} y={-46} width={280} height={92} rx={12} fill={pick(['#FF8FB8', '#2EC4B6', '#FFD23F'], seed, 2)} stroke={C.ink} strokeWidth={S} />
        {[-80, -25, 30, 85].map((x) => <rect key={x} x={x - 10} y={-46} width={20} height={92} fill="white" opacity={0.5} />)}
      </g>
    </g>
  );
};

// ---------- Bidonville : collines, cabanes de tôle, sol de terre ----------
export const SlumBg: React.FC<{t: number; floorY?: number; dusk?: boolean}> = ({t, floorY = 1180, dusk = false}) => {
  const fy = floorY;
  const sh = (x: number, y: number, s: number, c: string) => (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-90} y={-110} width={180} height={110} fill={c} stroke={C.ink} strokeWidth={5} />
      <path d="M-105,-105 L105,-125 L108,-108 L-102,-90 Z" fill="#B7BFCC" stroke={C.ink} strokeWidth={5} />
      <rect x={-20} y={-70} width={40} height={70} fill="#6B4A2E" stroke={C.ink} strokeWidth={4} />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id="slumsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dusk ? '#F2B27A' : '#8FCBF0'} />
          <stop offset="1" stopColor={dusk ? '#F7DDB0' : '#DCEFF8'} />
        </linearGradient>
      </defs>
      <rect x={-M} y={-M} width={W + 2 * M} height={H + 2 * M} fill="url(#slumsky)" />
      <circle cx={830} cy={300} r={70} fill="#FFE27A" stroke={C.ink} strokeWidth={4} />
      <path d={`M${-M},${fy - 330} L 120,${fy - 470} L 300,${fy - 360} L 520,${fy - 520} L 760,${fy - 380} L 980,${fy - 500} L ${W + M},${fy - 360} L ${W + M},${fy} L ${-M},${fy} Z`} fill="#A3896B" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {[[-60, fy - 300, 0.55, '#9AA6B8'], [130, fy - 330, 0.5, '#C98B5B'], [330, fy - 290, 0.55, '#8E96A8'], [560, fy - 340, 0.5, '#B7A27A'], [780, fy - 300, 0.55, '#9AA6B8'], [990, fy - 330, 0.5, '#C98B5B'],
        [40, fy - 170, 0.75, '#B7BFCC'], [300, fy - 190, 0.7, '#C98B5B'], [560, fy - 160, 0.75, '#9AA6B8'], [840, fy - 185, 0.72, '#8E96A8'], [1080, fy - 170, 0.75, '#B7A27A']].map(([x, y, s, c], k) => <g key={k}>{sh(x as number, y as number, s as number, c as string)}</g>)}
      <rect x={-M} y={fy} width={W + 2 * M} height={H - fy + M} fill="#C9A878" />
      <line x1={-M} y1={fy} x2={W + M} y2={fy} stroke={C.ink} strokeWidth={S} />
      {[[120, 90], [420, 220], [760, 140], [930, 330], [260, 420], [640, 520]].map(([x, dy], i) => <ellipse key={i} cx={x} cy={fy + dy} rx={22} ry={7} fill="#A88A5E" />)}
      {/* corde à linge */}
      <path d={`M 60,${fy - 330} Q 300,${fy - 290} 520,${fy - 330}`} fill="none" stroke={C.ink} strokeWidth={3} />
      {[140, 230, 330, 430].map((x, k) => <rect key={x} x={x} y={fy - 318 + Math.sin(t * 2 + k) * 3} width={40} height={50} fill={['#FF6B5E', '#3D7BFF', '#FFD23F', '#3DD68C'][k]} stroke={C.ink} strokeWidth={3} />)}
    </g>
  );
};
