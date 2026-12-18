// Personnages et « organes à visage » du style TON CORPS MENT (SVG).
import React from 'react';
import {C} from './theme';
import {clamp, noise1} from './lib';

const K = C.ink;
export type Mood = 'smile' | 'open' | 'sad' | 'smug' | 'o' | 'grit' | 'happy' | 'flat';

// clignement naturel (toutes les ~3 s, décalé par graine)
export const blinkAt = (t: number, seed = 0) => { const p = (t + seed * 0.77) % 3.1; return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0; };

export const Face: React.FC<{x: number; y: number; s?: number; mood?: Mood; look?: number; lookY?: number; t?: number; seed?: number; blush?: boolean; lids?: number; wink?: boolean; closed?: boolean; brows?: 'up' | 'angry' | 'sad' | 'none'}> = ({x, y, s = 1, mood = 'smile', look = 0, lookY = 0, t = 0, seed = 0, blush = true, lids = 0, wink, closed, brows = 'none'}) => {
  const b = Math.max(blinkAt(t, seed), lids);
  const eye = (ex: number, closed: boolean) => (
    <g transform={`translate(${ex},0)`}>
      {closed ? <path d="M -26 4 Q 0 22 26 4" fill="none" stroke={K} strokeWidth={8} strokeLinecap="round" /> : <>
        <ellipse cx={0} cy={0} rx={28} ry={34 * (1 - b * 0.9)} fill="#fff" stroke={K} strokeWidth={7} />
        {b < 0.6 && <><circle cx={look * 10} cy={6 + lookY * 8} r={15} fill={K} /><circle cx={look * 10 + 6} cy={lookY * 8} r={5.5} fill="#fff" /></>}
        {lids > 0 && <path d={`M -31 ${-36} L 31 ${-36} L 31 ${-36 + 40 * lids} L -31 ${-36 + 40 * lids} Z`} fill="currentColor" stroke="none" />}
        {lids > 0 && <path d={`M -29 ${-34 + 40 * lids} L 29 ${-34 + 40 * lids}`} stroke={K} strokeWidth={7} strokeLinecap="round" />}
      </>}
    </g>
  );
  const mouth: Record<Mood, React.ReactNode> = {
    smile: <path d="M -30 62 Q 0 88 30 62" fill="none" stroke={K} strokeWidth={8} strokeLinecap="round" />,
    happy: <path d="M -34 58 Q 0 104 34 58 Z" fill="#8A2A3B" stroke={K} strokeWidth={7} strokeLinejoin="round" />,
    open: <ellipse cx={0} cy={72} rx={22} ry={26} fill="#8A2A3B" stroke={K} strokeWidth={7} />,
    o: <ellipse cx={0} cy={70} rx={12} ry={15} fill="#8A2A3B" stroke={K} strokeWidth={7} />,
    sad: <path d="M -28 80 Q 0 58 28 80" fill="none" stroke={K} strokeWidth={8} strokeLinecap="round" />,
    smug: <><path d="M -30 66 Q 5 86 34 58" fill="none" stroke={K} strokeWidth={8} strokeLinecap="round" /><path d="M 30 52 L 38 64" stroke={K} strokeWidth={7} strokeLinecap="round" /></>,
    grit: <><rect x={-34} y={56} width={68} height={28} rx={8} fill="#fff" stroke={K} strokeWidth={7} /><path d="M -12 56 V 84 M 12 56 V 84" stroke={K} strokeWidth={5} /></>,
    flat: <path d="M -24 70 L 24 70" stroke={K} strokeWidth={8} strokeLinecap="round" />,
  };
  const br = brows === 'none' ? null : brows === 'up'
    ? <><path d="M -66 -56 Q -44 -72 -22 -60" fill="none" stroke={K} strokeWidth={8} strokeLinecap="round" /><path d="M 22 -60 Q 44 -72 66 -56" fill="none" stroke={K} strokeWidth={8} strokeLinecap="round" /></>
    : brows === 'angry' ? <><path d="M -66 -60 L -20 -44" stroke={K} strokeWidth={9} strokeLinecap="round" /><path d="M 20 -44 L 66 -60" stroke={K} strokeWidth={9} strokeLinecap="round" /></>
      : <><path d="M -64 -44 L -22 -58" stroke={K} strokeWidth={8} strokeLinecap="round" /><path d="M 22 -58 L 64 -44" stroke={K} strokeWidth={8} strokeLinecap="round" /></>;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {blush && <><ellipse cx={-62} cy={44} rx={22} ry={12} fill={C.blush} opacity={0.5} /><ellipse cx={62} cy={44} rx={22} ry={12} fill={C.blush} opacity={0.5} /></>}
      {eye(-38, !!closed)}{eye(38, !!wink || !!closed)}
      {br}
      {mouth[mood]}
    </g>
  );
};

// ---------- Main (paume vers nous, doigts en haut) ----------
// wr : fripage 0..1 (par doigt possible), faces : visages au bout des doigts
const FING = [
  {x: -118, w: 66, h: 230, a: 0},    // auriculaire
  {x: -42, w: 74, h: 300, a: 0},     // annulaire
  {x: 42, w: 76, h: 330, a: 0},      // majeur
  {x: 124, w: 72, h: 290, a: 0},     // index
];
export const Hand: React.FC<{x: number; y: number; s?: number; t: number; wr?: number | number[]; faces?: boolean; moods?: Mood[]; tires?: number; skin?: string; flip?: boolean; spread?: number; bandage?: number; wink?: number; ink?: string; bend?: number; bendIdx?: number; sleeve?: string; sleeveLen?: number}> = ({x, y, s = 1, t, wr = 0, faces = true, moods, tires = 0, skin = C.skin, flip, spread = 0, bandage = -1, wink = -1, ink = K, bend = 0, bendIdx = 3, sleeve, sleeveLen = 900}) => {
  const w = (i: number) => (Array.isArray(wr) ? wr[i] ?? 0 : wr);
  const fingers = FING.map((f, i) => ({...f, a: (i - 1.5) * (4 + spread) + (i === bendIdx ? bend : 0)}));
  const thumb = {x: 190, y: -20, w: 80, h: 200, a: 38};
  const shape = (f: {x: number; w: number; h: number; a: number}, yb = -150) => (
    <g transform={`translate(${f.x},${yb}) rotate(${f.a})`}>
      <rect x={-f.w / 2} y={-f.h} width={f.w} height={f.h + 40} rx={f.w / 2} />
    </g>
  );
  const tip = (f: {x: number; w: number; h: number; a: number}, i: number, yb = -150) => {
    const wi = w(i);
    const lines = [0, 1, 2, 3].map((k) => {
      const yy = -f.h + 30 + k * 22;
      const amp = 4 + 6 * wi;
      const hw = f.w / 2 - 8;
      return <path key={k} d={`M ${-hw} ${yy} Q ${-hw / 2} ${yy - amp} 0 ${yy} T ${hw} ${yy}`} fill="none" stroke={C.skinD} strokeWidth={5} strokeLinecap="round" opacity={wi} />;
    });
    return (
      <g key={i} transform={`translate(${f.x},${yb}) rotate(${f.a})`}>
        {lines}
        {tires > 0 && <g opacity={tires}><rect x={-f.w / 2 - 6} y={-f.h - 6} width={f.w + 12} height={74} rx={30} fill="#2B2B2B" stroke={K} strokeWidth={6} />{[0, 1, 2, 3].map((k) => <path key={k} d={`M ${-f.w / 2 + 6 + k * (f.w - 12) / 3} ${-f.h + 2} l 10 16 l -10 16 l 10 16`} fill="none" stroke="#666" strokeWidth={5} />)}</g>}
        {bandage === i && <g><rect x={-f.w / 2 - 2} y={-f.h + 130} width={f.w + 4} height={40} rx={6} fill="#F3D9B0" stroke={K} strokeWidth={6} /><circle cx={-12} cy={-f.h + 150} r={3} fill={C.skinD} /><circle cx={12} cy={-f.h + 150} r={3} fill={C.skinD} /></g>}
        {faces && <Face x={0} y={-f.h + 70 + (tires > 0 ? 30 : 0)} s={0.42} t={t} seed={i * 1.7} mood={moods?.[i] ?? (wi > 0.6 ? 'flat' : 'smile')} lids={wi > 0.6 && !moods ? 0.25 : 0} blush={false} look={noise1(t * 0.5, i) * 0.8} wink={wink === i} />}
      </g>
    );
  };
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} style={{color: skin}}>
      <g fill={skin} stroke={ink} strokeWidth={18} strokeLinejoin="round">
        {fingers.map((f) => shape(f))}
        {shape(thumb, thumb.y)}
        <rect x={-165} y={-190} width={350} height={330} rx={110} />
        <rect x={-120} y={100} width={250} height={260} rx={30} />
      </g>
      <g fill={skin}>
        {fingers.map((f) => shape(f))}
        {shape(thumb, thumb.y)}
        <rect x={-165} y={-190} width={350} height={330} rx={110} />
        <rect x={-120} y={100} width={250} height={260} rx={30} />
      </g>
      {sleeve && <g><rect x={-150} y={250} width={310} height={sleeveLen} rx={30} fill={sleeve} stroke={ink} strokeWidth={18} /><rect x={-150} y={250} width={310} height={70} rx={24} fill={sleeve} stroke={ink} strokeWidth={14} />{sleeveLen > 300 && <path d="M -110 400 Q -90 600 -100 800 M 110 420 Q 90 620 100 820" fill="none" stroke={ink} strokeWidth={8} opacity={0.25} />}</g>}
      <path d="M -110 40 Q 0 90 120 10" fill="none" stroke={C.skinD} strokeWidth={7} strokeLinecap="round" opacity={0.7} />
      <path d="M -120 -60 Q -20 -40 90 -110" fill="none" stroke={C.skinD} strokeWidth={7} strokeLinecap="round" opacity={0.7} />
      {fingers.map((f, i) => tip(f, i))}
    </g>
  );
};

// Un gros doigt seul (bout du doigt vu de face)
export const Finger: React.FC<{x: number; y: number; s?: number; t: number; wr?: number; mood?: Mood; tire?: number; w?: number; h?: number}> = ({x, y, s = 1, t, wr = 0, mood, tire = 0, w = 300, h = 900}) => {
  const lines = Array.from({length: 7}).map((_, k) => {
    const yy = -h + 120 + k * 52;
    const amp = 6 + 22 * wr;
    const hw = w / 2 - 22;
    return <path key={k} d={`M ${-hw} ${yy} Q ${-hw * 0.66} ${yy - amp} ${-hw / 3} ${yy} T ${hw / 3} ${yy} T ${hw} ${yy}`} fill="none" stroke={C.skinD} strokeWidth={10} strokeLinecap="round" opacity={clamp(wr * 1.4)} />;
  });
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-w / 2} y={-h} width={w} height={h + 200} rx={w / 2} fill={C.skin} stroke={K} strokeWidth={14} />
      {lines}
      {tire > 0 && <g opacity={tire}><rect x={-w / 2 - 14} y={-h - 14} width={w + 28} height={300} rx={120} fill="#2E2E2E" stroke={K} strokeWidth={12} />{Array.from({length: 6}).map((_, k) => <path key={k} d={`M ${-w / 2 + 30 + k * (w - 60) / 5} ${-h + 10} l 22 40 l -22 40 l 22 40 l -22 40 l 22 40`} fill="none" stroke="#6A6A6A" strokeWidth={12} strokeLinejoin="round" />)}</g>}
      <Face x={0} y={-h + 330} s={1.2} t={t} mood={mood ?? (wr > 0.5 ? 'smug' : 'smile')} />
    </g>
  );
};

// ---------- Sacha (le « toi » muet) ----------
export const Sacha: React.FC<{x: number; y: number; s?: number; t: number; mood?: Mood; look?: number; lookY?: number; brows?: 'up' | 'angry' | 'sad' | 'none'; xxl?: number; arm?: 'none' | 'point' | 'hand' | 'wave'; wink?: boolean; noBody?: boolean; lids?: number; closed?: boolean; hold?: {bend?: number; wr?: number; moods?: Mood[]}}> = ({x, y, s = 1, t, mood = 'smile', look = 0, lookY = 0, brows = 'none', xxl = 0, arm = 'none', wink, noBody, lids = 0, closed, hold}) => {
  const sw = 1 + xxl * 0.8; // sweat qui grossit
  const breathe = Math.sin(t * 2.2) * 4;
  return (
    <g transform={`translate(${x},${y + breathe}) scale(${s})`}>
      {!noBody && <g>
        {/* corps / sweat */}
        <path d={`M ${-200 * sw} ${520 + 140 * xxl} Q ${-210 * sw} 230 ${-120} 200 L 120 200 Q ${210 * sw} 230 ${200 * sw} ${520 + 140 * xxl} Z`} fill={C.teal} stroke={K} strokeWidth={12} strokeLinejoin="round" />
        {xxl > 0 && <g fill="none" stroke={C.tealD} strokeWidth={9} strokeLinecap="round" opacity={xxl}>
          <path d="M -150 330 Q -100 360 -60 330" /><path d="M 60 360 Q 110 390 160 350" /><path d="M -170 430 Q -110 460 -40 430" /><path d="M 30 450 Q 100 480 170 440" /><path d="M -60 260 Q 0 290 60 260" />
        </g>}
        <path d="M -110 205 Q 0 280 110 205" fill={C.tealD} stroke={K} strokeWidth={10} />
        <path d="M -30 240 L -38 330 M 30 240 L 38 330" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        {/* manches XXL qui pendent */}
        {xxl > 0 && <g opacity={xxl}>
          <path d={`M ${-200 * sw + 10} 330 Q ${-260 * sw} 480 ${-230 * sw} ${640 + Math.sin(t * 3) * 10} L ${-150 * sw} 640 Z`} fill={C.teal} stroke={K} strokeWidth={12} strokeLinejoin="round" />
          <path d={`M ${200 * sw - 10} 330 Q ${260 * sw} 480 ${230 * sw} ${640 + Math.cos(t * 3) * 10} L ${150 * sw} 640 Z`} fill={C.teal} stroke={K} strokeWidth={12} strokeLinejoin="round" />
        </g>}
        {arm === 'point' && <g transform={`rotate(${-8 + Math.sin(t * 5) * 3} 140 260)`}>
          <path d="M 140 260 Q 260 230 330 120" fill="none" stroke={K} strokeWidth={84} strokeLinecap="round" />
          <path d="M 140 260 Q 260 230 330 120" fill="none" stroke={C.teal} strokeWidth={64} strokeLinecap="round" />
          <circle cx={345} cy={95} r={42} fill={C.skin} stroke={K} strokeWidth={10} />
          <rect x={335} y={0} width={30} height={90} rx={15} fill={C.skin} stroke={K} strokeWidth={9} />
        </g>}
        {arm === 'wave' && <g transform={`rotate(${Math.sin(t * 8) * 12} 140 260)`}>
          <path d="M 140 260 Q 250 200 280 60" fill="none" stroke={K} strokeWidth={84} strokeLinecap="round" />
          <path d="M 140 260 Q 250 200 280 60" fill="none" stroke={C.teal} strokeWidth={64} strokeLinecap="round" />
          <circle cx={285} cy={30} r={50} fill={C.skin} stroke={K} strokeWidth={10} />
        </g>}
      </g>}
      {hold && !noBody && <g><path d="M 150 300 Q 300 300 340 120" fill="none" stroke={K} strokeWidth={104} strokeLinecap="round" /><path d="M 150 300 Q 300 300 340 120" fill="none" stroke={C.teal} strokeWidth={80} strokeLinecap="round" /></g>}
      {/* cou + tête */}
      <rect x={-42} y={130} width={84} height={90} fill={C.skin} stroke={K} strokeWidth={10} />
      <ellipse cx={-150} cy={20} rx={34} ry={44} fill={C.skin} stroke={K} strokeWidth={10} />
      <ellipse cx={150} cy={20} rx={34} ry={44} fill={C.skin} stroke={K} strokeWidth={10} />
      <ellipse cx={0} cy={0} rx={155} ry={175} fill={C.skin} stroke={K} strokeWidth={12} />
      {/* cheveux en bataille */}
      <path d="M -160 -10 Q -175 -150 -60 -190 Q 0 -230 70 -195 Q 170 -170 162 -20 Q 140 -95 90 -110 Q 60 -70 10 -105 Q -30 -70 -70 -100 Q -110 -70 -160 -10 Z" fill={C.hair} stroke={K} strokeWidth={12} strokeLinejoin="round" />
      <path d="M -40 -200 Q -20 -250 10 -215 M 40 -205 Q 80 -245 90 -190" fill="none" stroke={K} strokeWidth={10} strokeLinecap="round" />
      <g style={{color: C.skin}}><Face x={0} y={10} s={1.15} t={t} mood={mood} look={look} lookY={lookY} brows={brows} wink={wink} lids={lids} closed={closed} /></g>
      {hold && !noBody && <Hand x={345} y={120 - 300 * 0.55} s={0.55} t={t} bend={hold.bend ?? 0} wr={hold.wr ?? 0} moods={hold.moods} sleeve={C.teal} sleeveLen={110} />}
    </g>
  );
};

// ---------- Médecin (le nôtre : chauve, lunettes rondes, moustache grise, pas de masque) ----------
export const Doctor: React.FC<{x: number; y: number; s?: number; t: number; mood?: Mood; look?: number; arm?: 'board' | 'none' | 'up'; check?: number; hands?: {bendL?: number; moodsL?: Mood[]; moodsR?: Mood[]}}> = ({x, y, s = 1, t, mood = 'smile', look = 0, arm = 'none', check = 0, hands}) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2) * 3}) scale(${s})`}>
    <path d="M -230 560 Q -230 240 -120 210 L 120 210 Q 230 240 230 560 Z" fill="#fff" stroke={K} strokeWidth={12} strokeLinejoin="round" />
    <path d="M -60 212 L 0 330 L 60 212 Z" fill="#CFE6F2" stroke={K} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -10 240 L 10 240 L 18 330 L 0 360 L -18 330 Z" fill={C.red} stroke={K} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -120 215 L -60 380 M 120 215 L 60 380" stroke={K} strokeWidth={9} />
    <path d="M -80 230 Q -110 380 -40 420" fill="none" stroke="#555" strokeWidth={12} /><circle cx={-40} cy={425} r={20} fill="#AAB" stroke={K} strokeWidth={7} />
    <rect x={-42} y={140} width={84} height={80} fill={C.skin} stroke={K} strokeWidth={10} />
    <ellipse cx={-150} cy={20} rx={32} ry={42} fill={C.skin} stroke={K} strokeWidth={10} />
    <ellipse cx={150} cy={20} rx={32} ry={42} fill={C.skin} stroke={K} strokeWidth={10} />
    <ellipse cx={0} cy={0} rx={155} ry={170} fill={C.skin} stroke={K} strokeWidth={12} />
    <path d="M -150 -40 Q -170 -90 -120 -100 M 150 -40 Q 170 -90 120 -100" fill="none" stroke="#B9B9B9" strokeWidth={30} strokeLinecap="round" />
    <g style={{color: C.skin}}><Face x={0} y={0} s={1.05} t={t} mood={mood} look={look} blush={false} /></g>
    <g fill="none" stroke={K} strokeWidth={8}><circle cx={-40} cy={0} r={46} /><circle cx={40} cy={0} r={46} /><path d="M -6 -4 L 6 -4" /></g>
    <path d="M -70 52 Q -35 30 0 46 Q 35 30 70 52 Q 40 72 0 60 Q -40 72 -70 52 Z" fill="#9A9A9A" stroke={K} strokeWidth={7} strokeLinejoin="round" />
    {hands && [-1, 1].map((sd) => <g key={sd}>
      <path d={`M ${sd * 190} 300 Q ${sd * 330} 300 ${sd * 350} 140`} fill="none" stroke={K} strokeWidth={104} strokeLinecap="round" />
      <path d={`M ${sd * 190} 300 Q ${sd * 330} 300 ${sd * 350} 140`} fill="none" stroke="#fff" strokeWidth={80} strokeLinecap="round" />
      <Hand x={sd * 355} y={140 - 300 * 0.55} s={0.55} t={t} flip={sd < 0} sleeve="#fff" sleeveLen={110} bend={sd > 0 ? hands.bendL ?? 0 : 0} moods={sd > 0 ? hands.moodsL : hands.moodsR} />
    </g>)}
    {arm === 'board' && <g transform={`rotate(${-6 + Math.sin(t * 3) * 2}) translate(120,260)`}>
      <rect x={-20} y={0} width={210} height={270} rx={14} fill="#C68B59" stroke={K} strokeWidth={10} />
      <rect x={0} y={24} width={170} height={226} fill="#fff" stroke={K} strokeWidth={6} />
      <path d="M 20 70 H 150 M 20 110 H 150 M 20 150 H 110" stroke={C.greyD} strokeWidth={8} />
      {check > 0 && <path d="M 50 190 L 85 225 L 160 120" fill="none" stroke="#2FAE5B" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={240} strokeDashoffset={240 * (1 - check)} />}
      <circle cx={150} cy={340} r={46} fill={C.skin} stroke={K} strokeWidth={10} />
    </g>}
    {arm === 'up' && <g transform={`rotate(${Math.sin(t * 4) * 6} 180 260)`}>
      <path d="M 180 260 Q 290 200 300 70" fill="none" stroke={K} strokeWidth={90} strokeLinecap="round" />
      <path d="M 180 260 Q 290 200 300 70" fill="none" stroke="#fff" strokeWidth={70} strokeLinecap="round" />
      <circle cx={302} cy={40} r={46} fill={C.skin} stroke={K} strokeWidth={10} />
      <rect x={290} y={-60} width={28} height={90} rx={14} fill={C.skin} stroke={K} strokeWidth={9} />
    </g>}
  </g>
);

// ---------- Cerveau (mascotte) ----------
const LOBES: [number, number, number][] = [[-67, -100, 125], [68, -100, 125], [-167, -40, 110], [168, -40, 110], [-222, 50, 90], [223, 50, 90], [-132, 95, 110], [0, 105, 115], [133, 95, 110], [0, 0, 150]];
export const Brain: React.FC<{x: number; y: number; s?: number; t: number; mood?: Mood; nose?: number; look?: number; lids?: number; wink?: boolean}> = ({x, y, s = 1, t, mood = 'smug', nose = 0, look = 0, lids = 0, wink}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {LOBES.map(([a, b, r], i) => <circle key={'o' + i} cx={a} cy={b} r={r} fill={K} stroke={K} strokeWidth={28} />)}
    {LOBES.map(([a, b, r], i) => <circle key={'f' + i} cx={a} cy={b} r={r} fill={C.pink} />)}
    <g fill="none" stroke={C.pinkD} strokeWidth={11} strokeLinecap="round">
      <path d="M 0 -220 C -17 -190 18 -175 0 -145 C -17 -120 13 -110 0 -90" />
      <path d="M -112 -190 C -82 -175 -102 -150 -72 -140" /><path d="M 113 -190 C 83 -175 103 -150 73 -140" />
      <path d="M -212 -90 C -182 -100 -182 -65 -152 -75" /><path d="M 213 -90 C 183 -100 183 -65 153 -75" />
      <path d="M -257 40 C -227 25 -212 60 -187 45" /><path d="M 258 40 C 228 25 213 60 188 45" />
      <path d="M -182 140 C -152 160 -132 135 -102 160" /><path d="M 183 140 C 153 160 133 135 103 160" />
      <path d="M -42 180 C -17 195 18 195 43 180" />
    </g>
    <g style={{color: C.pink}}><Face x={6} y={-10} s={1.25} t={t} mood={mood} look={look} lids={lids} wink={wink} /></g>
    {nose > 0 && <g>
      <path d={`M -4 28 C 80 28 ${200 * nose} 28 ${20 + 270 * nose} 36 A 17 17 0 0 1 ${20 + 270 * nose} 70 C ${200 * nose} 76 80 80 -4 86 Z`} fill="#F08DA5" />
      <path d={`M 4 28 C 80 28 ${200 * nose} 28 ${20 + 270 * nose} 36 A 17 17 0 0 1 ${20 + 270 * nose} 70 C ${200 * nose} 76 80 80 4 86`} fill="none" stroke={K} strokeWidth={11} strokeLinecap="round" />
    </g>}
  </g>
);

// Gouttes d'eau
export const Drop: React.FC<{x: number; y: number; s?: number; face?: boolean; t?: number; mood?: Mood}> = ({x, y, s = 1, face, t = 0, mood = 'smile'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M 0 -60 C 20 -25 42 0 42 22 A 42 42 0 0 1 -42 22 C -42 0 -20 -25 0 -60 Z" fill={C.blue} stroke={K} strokeWidth={8} />
    <ellipse cx={-14} cy={10} rx={7} ry={12} fill="#fff" opacity={0.8} />
    {face && <Face x={4} y={18} s={0.3} t={t} mood={mood} blush={false} />}
  </g>
);
