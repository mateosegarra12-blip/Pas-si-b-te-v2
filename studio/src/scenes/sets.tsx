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
