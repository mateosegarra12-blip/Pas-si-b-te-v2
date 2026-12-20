// Scènes « oreille / son » (vidéo 04 : les oreilles qui sifflent) — réutilisables pour tout sujet audition.
import React from 'react';
import {BG, C, F} from './theme';
import {clamp, eInOut, eOut, prog, spring} from './lib';
import {Brain, Face, Sacha} from './chars';
import type {Mood} from './chars';
import {Arrow, Cross, Onomato, Stamp} from './ui';
import type {Ctx} from './scenes';

const K = C.ink;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>{children}</svg>;
const RaysBg: React.FC<{t: number; a: string; b: string; speed?: number}> = ({t, a, b, speed = 6}) => (
  <g><rect width={1080} height={1920} fill={a} />
    <g transform={`translate(540,900) rotate(${t * speed})`}>{Array.from({length: 18}).map((_, i) => { const a1 = (i / 18) * Math.PI * 2, a2 = a1 + Math.PI / 18; return <path key={i} d={`M 0 0 L ${Math.cos(a1) * 2200} ${Math.sin(a1) * 2200} L ${Math.cos(a2) * 2200} ${Math.sin(a2) * 2200} Z`} fill={b} />; })}</g></g>
);

// Enceinte qui pulse
export const Speaker: React.FC<{x: number; y: number; s?: number; t: number; power?: number}> = ({x, y, s = 1, t, power = 1}) => {
  const p = 1 + 0.08 * power * Math.abs(Math.sin(t * 14));
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-140} y={-230} width={280} height={460} rx={26} fill="#2E3440" stroke={K} strokeWidth={14} />
    <g transform={`translate(0,-110) scale(${p})`}><circle r={70} fill="#4C566A" stroke={K} strokeWidth={10} /><circle r={26} fill="#222" /></g>
    <g transform={`translate(0,75) scale(${p})`}><circle r={110} fill="#4C566A" stroke={K} strokeWidth={10} /><circle r={42} fill="#222" /></g>
  </g>;
};
// Ondes sonores qui partent d'un point (dir = 1 vers la droite, -1 vers la gauche)
export const Waves: React.FC<{x: number; y: number; t: number; dir?: number; col?: string; n?: number; size?: number}> = ({x, y, t, dir = 1, col = C.yellow, n = 3, size = 1}) => (
  <g transform={`translate(${x},${y}) scale(${dir * size},${size})`}>
    {Array.from({length: n}).map((_, i) => { const u = (t * 1.6 + i / n) % 1; return <path key={i} d={`M ${40 + u * 200} ${-60 - u * 80} Q ${90 + u * 240} 0 ${40 + u * 200} ${60 + u * 80}`} fill="none" stroke={col} strokeWidth={16} strokeLinecap="round" opacity={1 - u} />; })}
  </g>
);
// Sifflement : petit zigzag qui vibre
export const Ring: React.FC<{x: number; y: number; t: number; dir?: number; op?: number; col?: string}> = ({x, y, t, dir = 1, op = 1, col = C.red}) => op <= 0 ? null : (
  <g transform={`translate(${x},${y}) scale(${dir},1)`} opacity={op}>
    {[0, 1].map((i) => <path key={i} d={`M ${20 + i * 30} ${-30 - i * 30} l 20 ${10 + Math.sin(t * 40) * 6} l -10 ${14} l 24 ${10} l -10 ${14} l 24 ${10}`} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" transform={`rotate(${-20 + i * 30})`} />)}
  </g>
);
// Oreille-personnage (organe avec un visage)
export const EarChar: React.FC<{x: number; y: number; s?: number; t: number; mood?: Mood; closed?: boolean; seed?: number}> = ({x, y, s = 1, t, mood = 'smile', closed, seed = 0}) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2 + seed) * 6}) scale(${s})`}>
    <path d="M 10 -260 C 210 -260 260 -80 200 30 C 160 110 90 120 80 200 C 70 270 -10 300 -60 250 C -100 210 -60 160 -90 120 C -170 30 -190 -260 10 -260 Z" fill={C.pink} stroke={K} strokeWidth={14} strokeLinejoin="round" />
    <path d="M 20 -190 C 140 -190 170 -80 120 -10 C 90 30 50 40 40 90" fill="none" stroke={C.pinkD} strokeWidth={16} strokeLinecap="round" />
    <g style={{color: C.pink}}><Face x={-10} y={-40} s={0.75} t={t} mood={mood} closed={closed} seed={seed} /></g>
  </g>
);
// Cellule ciliée : corps avec visage + touffe de poils
// state: 0 normal, bend 0..1 (poils tordus), broken 0..1 (poils cassés), dead 0..1 (gris + yeux fermés), grow 0..1 (repousse)
export const HairCell: React.FC<{x: number; y: number; s?: number; t: number; sway?: number; bend?: number; broken?: number; dead?: number; grow?: number; seed?: number; col?: string}> = ({x, y, s = 1, t, sway = 0, bend = 0, broken = 0, dead = 0, grow = 1, seed = 0, col = '#F7B7C6'}) => {
  const ang = Math.sin(t * 9 + seed) * 14 * sway + bend * 55;
  const hl = (1 - broken * 0.65) * grow;
  const fill = dead > 0.5 ? '#C9CDD3' : col;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-40, 0, 40].map((dx, i) => <g key={i} transform={`translate(${dx},-110) rotate(${ang})`}>
      <path d={`M 0 0 V ${-(110 + i * 25 - Math.abs(dx) * 0.4) * hl}`} stroke={K} strokeWidth={20} strokeLinecap="round" />
      <path d={`M 0 0 V ${-(110 + i * 25 - Math.abs(dx) * 0.4) * hl}`} stroke={dead > 0.5 ? '#9AA1AB' : '#F28C8C'} strokeWidth={9} strokeLinecap="round" />
    </g>)}
    <rect x={-85} y={-120} width={170} height={240} rx={70} fill={fill} stroke={K} strokeWidth={12} />
    {dead > 0.5
      ? <g stroke={K} strokeWidth={9} strokeLinecap="round"><path d="M -45 -25 l 26 26 m 0 -26 l -26 26" /><path d="M 19 -25 l 26 26 m 0 -26 l -26 26" /><path d="M -25 45 Q 0 30 25 45" fill="none" /></g>
      : <g style={{color: fill}}><Face x={0} y={0} s={0.55} t={t} mood={bend > 0.3 ? 'grit' : 'happy'} seed={seed} /></g>}
  </g>;
};
// Souris de labo
const Mouse: React.FC<{x: number; y: number; s?: number; t: number; mood?: Mood; wince?: number}> = ({x, y, s = 1, t, mood = 'smile', wince = 0}) => (
  <g transform={`translate(${x},${y + Math.sin(t * 5) * 4}) scale(${s})`}>
    <path d="M 150 120 Q 300 160 280 40" fill="none" stroke="#F2A7B8" strokeWidth={14} strokeLinecap="round" />
    <ellipse cx={20} cy={110} rx={170} ry={110} fill="#D9DCE1" stroke={K} strokeWidth={12} />
    {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 105},${-80}) rotate(${d * (15 + wince * 15)})`}><circle r={80} fill="#D9DCE1" stroke={K} strokeWidth={12} /><circle r={48} fill="#F7B7C6" /></g>)}
    <ellipse cx={0} cy={0} rx={130} ry={115} fill="#D9DCE1" stroke={K} strokeWidth={12} />
    <g style={{color: '#D9DCE1'}}><Face x={0} y={10} s={0.75} t={t} mood={wince > 0.3 ? 'grit' : mood} closed={wince > 0.3} /></g>
    <circle cx={0} cy={60} r={14} fill="#F28C8C" stroke={K} strokeWidth={6} />
  </g>
);
// Oiseau
const Bird: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x},${y + Math.sin(t * 4) * 8}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={150} ry={130} fill="#7EC8F0" stroke={K} strokeWidth={12} />
    <path d={`M -40 20 Q -170 ${-40 + Math.sin(t * 12) * 30} -150 80 Q -80 90 -40 60 Z`} fill="#3E95C9" stroke={K} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 130 -10 L 210 15 L 130 40 Z" fill={C.yellow} stroke={K} strokeWidth={10} strokeLinejoin="round" />
    <g style={{color: '#7EC8F0'}}><Face x={50} y={-20} s={0.65} t={t} mood="happy" /></g>
  </g>
);
// Bouchon d'oreille en mousse
const Plug: React.FC<{x: number; y: number; s?: number; t: number; face?: boolean; rot?: number}> = ({x, y, s = 1, t, face, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -70 -120 Q -90 0 -60 120 Q 0 150 60 120 Q 90 0 70 -120 Q 0 -150 -70 -120 Z" fill="#FFB23F" stroke={K} strokeWidth={12} strokeLinejoin="round" />
    {face && <g style={{color: '#FFB23F'}}><Face x={0} y={0} s={0.6} t={t} mood="happy" /></g>}
  </g>
);
// Casque (arceau) posé sur la tête de Sacha (coordonnées de Sacha)
const Headphones: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -170 20 Q -180 -250 0 -250 Q 180 -250 170 20" fill="none" stroke={K} strokeWidth={36} strokeLinecap="round" />
    <path d="M -170 20 Q -180 -250 0 -250 Q 180 -250 170 20" fill="none" stroke="#4C566A" strokeWidth={20} strokeLinecap="round" />
    {[-1, 1].map((d) => <rect key={d} x={d * 175 - 45} y={-40} width={90} height={130} rx={36} fill="#E8433F" stroke={K} strokeWidth={12} />)}
  </g>
);
// Jauge en décibels (demi-cercle) — v de 0 à 120
const Gauge: React.FC<{x: number; y: number; s?: number; v: number; wob?: number}> = ({x, y, s = 1, v, wob = 0}) => {
  const a = -180 + (clamp(v + wob, 0, 120) / 120) * 180;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -300 0 A 300 300 0 0 1 300 0 Z" fill="#fff" stroke={K} strokeWidth={14} />
    {[['#2FAE5B', -180, -112], ['#FFD23F', -112, -75], ['#E8433F', -75, 0]].map(([col, a1, a2], i) => { const r = 250, p = (d: number) => `${Math.cos((d * Math.PI) / 180) * r} ${Math.sin((d * Math.PI) / 180) * r}`; return <path key={i} d={`M ${p(a1 as number)} A ${r} ${r} 0 0 1 ${p(a2 as number)}`} fill="none" stroke={col as string} strokeWidth={46} />; })}
    <g transform={`rotate(${a})`}><path d="M 0 -14 L 240 0 L 0 14 Z" fill={K} /></g>
    <circle r={30} fill={K} />
    <text y={-80} textAnchor="middle" fontFamily={F.cap} fontSize={64} fill={K}>{Math.round(v)} dB</text>
  </g>;
};
// Escargot de la cochlée (spirale)
const Spiral: React.FC<{x: number; y: number; s?: number; t: number; face?: boolean}> = ({x, y, s = 1, t, face = true}) => {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) { const a = i * 0.13, r = 190 - i * 1.45; pts.push(`${Math.cos(a) * r} ${Math.sin(a) * r}`); }
  return <g transform={`translate(${x},${y}) rotate(${Math.sin(t * 1.5) * 4}) scale(${s})`}>
    <circle r={215} fill="#F7B7C6" stroke={K} strokeWidth={14} />
    <path d={`M ${pts.join(' L ')}`} fill="none" stroke={K} strokeWidth={30} strokeLinecap="round" />
    <path d={`M ${pts.join(' L ')}`} fill="none" stroke="#F28C8C" strokeWidth={14} strokeLinecap="round" />
    {face && <g style={{color: '#F7B7C6'}}><Face x={0} y={110} s={0.55} t={t} mood="smile" /></g>}
  </g>;
};

export const Scene4: React.FC<{c: Ctx}> = ({c}) => {
  const {t, lt, shot, at} = c;
  const st = shot.start!;
  switch (shot.scene) {
    // Accroche : concert lumineux, enceintes, les oreilles de Sacha sifflent
    case 'concert_hook': {
      return <>
        <Svg>
          <RaysBg t={t} a={BG.world[0]} b={BG.world[1]} speed={12} />
          <rect x={0} y={1240} width={1080} height={680} fill="#C2457E" />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${120 + i * 210} 330 L ${40 + i * 210 + Math.sin(t * 3 + i) * 120} 1240 L ${200 + i * 210 + Math.sin(t * 3 + i) * 120} 1240 Z`} fill={['#FFD23F', '#7EC8F0', '#F5A3B5', '#2FAE5B', '#FFD23F'][i]} opacity={0.35} />)}
          <Speaker x={160} y={900} t={t} power={1.5} /><Speaker x={920} y={900} t={t} power={1.5} />
          <Waves x={300} y={820} t={t} /><Waves x={780} y={820} t={t} dir={-1} />
          <Sacha x={540} y={1020} s={0.8} t={t} mood="grit" brows="angry" closed />
          <Ring x={680} y={1030} t={t} /><Ring x={400} y={1030} t={t} dir={-1} />
        </Svg>
        <Arrow x={668} y={985} t0={0.25} t={t} ang={90} len={250} />
        <Onomato text="BZZZIII !" x={540} y={470} t0={0.1} t={t} rot={-6} size={120} dur={2.4} />
      </>;
    }
    // L'oreille triste perd un morceau de son audition (barre qui se casse)
    case 'ear_loss': {
      const tp = at(shot.lossAt ?? 'perdu', 1.3);
      const fall = eOut(prog(t, tp, 0.6));
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.inside} />
          <EarChar x={370} y={860} s={1.25} t={t} mood={t > tp ? 'sad' : 'o'} />
          <g transform="translate(840,560)">
            <rect x={-80} y={-20} width={160} height={560} rx={30} fill="#fff" stroke={K} strokeWidth={14} />
            {[0, 1, 2, 3, 4].map((i) => { const top = i === 0; return <rect key={i} x={-58} y={10 + i * 104 + (top ? fall * 900 : 0)} width={116} height={86} rx={16} fill={i < 2 ? '#FFD23F' : '#2FAE5B'} stroke={K} strokeWidth={8} transform={top ? `rotate(${fall * 60} 0 ${50 + i * 104 + fall * 900})` : undefined} opacity={top ? 1 - fall : 1} />; })}
          </g>
        </Svg>
        <Onomato text="CRAC" x={860} y={480} t0={tp} t={t} rot={8} size={90} dur={1.5} />
        <Stamp text="POUR TOUJOURS" x={540} y={1250} t0={at(shot.stampAt ?? 'toujours', 2.6)} t={t} size={110} rot={-5} />
      </>;
    }
    // Le lendemain : Sacha au lit, le sifflement s'efface
    case 'morning': {
      return <>
        <Svg>
          <RaysBg t={t} a={BG.world[0]} b={BG.world[1]} />
          <g transform="translate(800,520)"><rect x={-150} y={-150} width={300} height={300} fill="#BFE6F7" stroke={K} strokeWidth={14} /><circle cx={40} cy={-20} r={60} fill={C.yellow} stroke={K} strokeWidth={8} /><path d="M 0 -150 V 150 M -150 0 H 150" stroke={K} strokeWidth={12} /></g>
          <rect x={100} y={1010} width={880} height={260} rx={40} fill="#fff" stroke={K} strokeWidth={14} />
          <Sacha x={360} y={960} s={0.7} t={t} mood="smile" noBody />
          <path d="M 80 1060 Q 540 990 1000 1060 V 1330 H 80 Z" fill="#7EC8F0" stroke={K} strokeWidth={14} />
          <Ring x={480} y={975} t={t} op={1 - clamp(lt / 1.2)} />
        </Svg>
        <Onomato text="PLUS RIEN ?" x={700} y={850} t0={st + 0.9} t={t} rot={6} size={90} dur={3} />
      </>;
    }
    // Idée reçue : l'oreille fatiguée qui dort (+ croix)
    case 'ear_rest': {
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.science} />
          <rect x={150} y={1000} width={780} height={200} rx={40} fill="#fff" stroke={K} strokeWidth={14} />
          <EarChar x={540} y={830} s={0.9} t={t} closed mood="smile" />
          <path d="M 140 1080 Q 540 1010 940 1080 V 1260 H 140 Z" fill="#F5A3B5" stroke={K} strokeWidth={14} />
          {[0, 1, 2].map((i) => { const u = (lt * 0.7 + i / 3) % 1; return <text key={i} x={760 + u * 120} y={600 - u * 220} fontFamily={F.cap} fontSize={70 + i * 10} fill={K} opacity={1 - u}>Z</text>; })}
        </Svg>
        <Cross x={540} y={860} t0={at(shot.crossAt ?? 'faux', 2.8)} t={t} s={1.1} />
      </>;
    }
    // L'oreille en coupe : conduit puis escargot (cochlée)
    case 'cochlea': {
      const z = 1 + 0.25 * eInOut(prog(lt, 0.6, 1.6));
      const tc = at(shot.nameAt ?? 'cochlée', 1.6);
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.inside} />
          <g transform={`translate(700,860) scale(${z}) translate(-700,-860)`}>
            <path d="M 60 560 C 300 520 330 760 230 860 C 160 930 200 1080 90 1120" fill={C.skin} stroke={K} strokeWidth={14} />
            <path d="M 200 830 C 300 820 380 860 480 860" fill="none" stroke={K} strokeWidth={84} strokeLinecap="round" />
            <path d="M 200 830 C 300 820 380 860 480 860" fill="none" stroke="#FBE3D8" strokeWidth={56} strokeLinecap="round" />
            <ellipse cx={480} cy={860} rx={22} ry={60} fill="#E8B04A" stroke={K} strokeWidth={8} />
            <Spiral x={700} y={860} s={0.95} t={t} />
            <Waves x={150} y={840} t={t} size={0.6} />
          </g>
        </Svg>
        <Arrow x={720} y={600} t0={tc} t={t} ang={80} len={240} />
        <Onomato text="LA COCHLÉE" x={700} y={1250} t0={tc} t={t} rot={-4} size={100} dur={3} />
      </>;
    }
    // Les cellules à poils : phase count / dance / break
    case 'cells': {
      const ph = shot.phase ?? 'count';
      const xs = [150, 345, 540, 735, 930];
      const tb = at(shot.bendAt ?? 'tordent', 1.4), tk = at(shot.breakAt ?? 'cassent', 2.1), td = at(shot.deadAt ?? 'meurent', 3);
      const toBrain = ph === 'dance';
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.inside} />
          <rect x={0} y={1110} width={1080} height={200} fill="#F2B5A5" />
          {toBrain && <g transform="translate(540,470) scale(0.36)"><Brain x={0} y={0} t={t} mood="happy" /></g>}
          {toBrain && xs.map((x, i) => { const u = (lt * 0.9 + i * 0.21) % 1; return <g key={i}><path d={`M ${x} 1000 Q ${x} 700 540 560`} fill="none" stroke="#E8B04A" strokeWidth={10} strokeDasharray="4 16" strokeLinecap="round" /><circle cx={x + (540 - x) * u * u} cy={1000 - 440 * u} r={16} fill={C.yellow} stroke={K} strokeWidth={6} /></g>; })}
          {xs.map((x, i) => {
            const pop = ph === 'count' ? spring(lt - 0.1 - i * 0.12, 12) : 1;
            if (pop <= 0) return null;
            return <g key={i} transform={`translate(${x},1100) scale(${Math.min(1.1, pop)}) translate(${-x},-1100)`}>
              <HairCell x={x} y={1100} s={0.85} t={t} seed={i} sway={ph === 'count' ? 0.3 : 1}
                bend={ph === 'break' ? eOut(prog(t, tb, 0.3)) : 0}
                broken={ph === 'break' ? eOut(prog(t, tk + i * 0.08, 0.15)) : 0}
                dead={ph === 'break' ? (t > td + i * 0.1 ? 1 : 0) : 0} />
            </g>;
          })}
          {ph === 'dance' && <Waves x={-60} y={760} t={t} size={0.9} />}
          {ph === 'break' && <g opacity={clamp((t - st) * 3)}><Waves x={-80} y={700} t={t * 1.6} size={1.4} col={C.red} n={4} /></g>}
          {ph === 'break' && t > tk && xs.map((x, i) => { const u = clamp((t - tk - i * 0.08) / 0.8); return <path key={i} d={`M ${x + 60 + u * 90} ${830 - u * 140 + u * u * 260} l 30 -50`} stroke={K} strokeWidth={14} strokeLinecap="round" opacity={1 - u} />; })}
        </Svg>
        {ph === 'count' && <Stamp text="15 000" x={540} y={560} t0={at(shot.stampAt ?? 'quinze', 0.7)} t={t} size={180} rot={-5} sub="PAR OREILLE" />}
        {ph === 'break' && <Onomato text="CRAC !" x={760} y={520} t0={tk} t={t} rot={8} size={130} dur={1.4} />}
        {ph === 'break' && <Onomato text="BOUM" x={300} y={460} t0={st + 0.05} t={t} rot={-8} size={110} dur={1.3} />}
      </>;
    }
    // Humain : jamais / Oiseau : ça repousse
    case 'regrow': {
      const tbird = at(shot.birdAt ?? 'oiseaux', 2.1);
      const g = eOut(prog(t, tbird + 0.4, 1.4));
      return <>
        <Svg>
          <rect width={540} height={1920} fill={BG.inside} />
          <rect x={540} width={540} height={1920} fill={BG.science} />
          <path d="M 540 0 V 1920" stroke={K} strokeWidth={14} />
          <Sacha x={270} y={640} s={0.55} t={t} mood="sad" brows="sad" />
          {[160, 380].map((x, i) => <HairCell key={i} x={x} y={1150} s={0.6} t={t} broken={1} dead={1} seed={i} />)}
          {t > tbird - 0.3 && <Bird x={810} y={640} s={0.85} t={t} />}
          {t > tbird - 0.3 && [700, 920].map((x, i) => <HairCell key={i} x={x} y={1150} s={0.6} t={t} grow={0.25 + 0.75 * g} sway={g} seed={i + 3} />)}
        </Svg>
        <Stamp text="JAMAIS" x={270} y={960} t0={at(shot.stampAt ?? 'jamais', 1.2)} t={t} size={120} rot={-6} />
        <Onomato text="ÇA REPOUSSE !" x={810} y={960} t0={tbird + 0.6} t={t} rot={5} size={78} dur={3} />
      </>;
    }
    // Le cerveau ne reçoit plus rien (phase empty) puis monte le volume (phase volume)
    case 'brain_volume': {
      const vol = shot.phase === 'volume';
      const turn = vol ? eInOut(prog(lt, 0.2, 1.4)) : 0;
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.inside} />
          {!vol && <g>
            {[230, 430].map((x, i) => <HairCell key={i} x={x} y={1150} s={0.6} t={t} broken={1} dead={1} seed={i} />)}
            <path d="M 330 1000 Q 330 820 520 760" fill="none" stroke="#C9CDD3" strokeWidth={12} strokeDasharray="6 20" strokeLinecap="round" />
            <g transform="translate(700,700) scale(0.55)"><Brain x={0} y={0} t={t} mood="o" look={-0.6} /></g>
          </g>}
          {vol && <g>
            <g transform="translate(540,620) scale(0.5)"><Brain x={0} y={0} t={t} mood="grit" /></g>
            <g transform="translate(540,1130)">
              <circle r={170} fill="#4C566A" stroke={K} strokeWidth={14} />
              <g transform={`rotate(${-120 + turn * 240})`}><circle r={120} fill="#E5E9F0" stroke={K} strokeWidth={10} /><rect x={-14} y={-115} width={28} height={70} rx={10} fill={C.red} /></g>
              {Array.from({length: 9}).map((_, i) => <circle key={i} cx={Math.cos(((-210 + i * 30) * Math.PI) / 180) * 210} cy={Math.sin(((-210 + i * 30) * Math.PI) / 180) * 210} r={14} fill={i / 8 <= turn ? C.red : '#fff'} stroke={K} strokeWidth={5} />)}
            </g>
            <Ring x={720} y={600} t={t} op={turn} /><Ring x={360} y={600} t={t} dir={-1} op={turn} />
          </g>}
        </Svg>
        {!vol && <Onomato text="…RIEN ?" x={720} y={1000} t0={at('rien', 1.9)} t={t} rot={6} size={100} dur={3} />}
        {vol && <Onomato text="IIIIIIII" x={540} y={420} t0={st + 0.8} t={t} rot={-3} size={110} color="#fff" dur={3} />}
      </>;
    }
    // Comparaison : une radio entre deux stations
    case 'radio': {
      return <>
        <Svg>
          <RaysBg t={t} a={BG.world[0]} b={BG.world[1]} />
          <g transform={`translate(540,880) rotate(${Math.sin(t * 20) * 1.5})`}>
            <path d="M -200 -260 L 160 -420" stroke={K} strokeWidth={14} strokeLinecap="round" />
            <rect x={-380} y={-260} width={760} height={480} rx={50} fill="#C68B59" stroke={K} strokeWidth={14} />
            <circle cx={-170} cy={0} r={150} fill="#8E5532" stroke={K} strokeWidth={12} />
            {[-60, -20, 20, 60].map((d) => <path key={d} d={`M -290 ${d} H -50`} stroke="#5A3A28" strokeWidth={10} />)}
            <rect x={30} y={-150} width={300} height={130} rx={20} fill="#FFF2CC" stroke={K} strokeWidth={10} />
            {[70, 140, 210, 280].map((x, i) => <path key={i} d={`M ${x} -140 V ${i % 2 ? -110 : -95}`} stroke={K} strokeWidth={6} />)}
            <path d={`M ${175 + Math.sin(t * 6) * 25} -145 V -25`} stroke={C.red} strokeWidth={10} />
            <circle cx={110} cy={90} r={50} fill="#E5E9F0" stroke={K} strokeWidth={10} /><circle cx={250} cy={90} r={50} fill="#E5E9F0" stroke={K} strokeWidth={10} />
          </g>
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${200 + i * 130} ${520 + Math.sin(t * 30 + i) * 30} l 20 -30 l 20 30 l 20 -30`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.9} />)}
        </Svg>
        <Onomato text="KSSHHH" x={540} y={1260} t0={st + 0.2} t={t} rot={-4} size={120} dur={3} />
      </>;
    }
    // Labo : souris + enceinte (2009)
    case 'lab': {
      const tb = at(shot.boomAt ?? 'gros', 3.6);
      const boom = t > tb ? 1 : 0;
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.science} />
          <rect x={80} y={760} width={600} height={500} rx={30} fill="rgba(255,255,255,.55)" stroke={K} strokeWidth={12} />
          {Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${140 + i * 60} 760 V 1260`} stroke={K} strokeWidth={5} opacity={0.6} />)}
          <Mouse x={360} y={1060} s={0.85} t={t} wince={boom} />
          <Speaker x={880} y={1000} s={0.8} t={t} power={boom * 3} />
          {boom > 0 && <Waves x={760} y={960} t={t * 1.5} dir={-1} col={C.red} size={1.2} />}
          <g transform="translate(270,500)"><rect x={-110} y={-140} width={220} height={260} rx={20} fill="#fff" stroke={K} strokeWidth={10} /><path d="M -60 -60 H 60 M -60 0 H 60 M -60 60 H 20" stroke={K} strokeWidth={10} strokeLinecap="round" /></g>
        </Svg>
        <Stamp text="2009" x={760} y={520} t0={at(shot.stampAt ?? '2009', 0.8)} t={t} size={150} rot={6} />
        <Onomato text="BOUM !" x={820} y={720} t0={tb} t={t} rot={8} size={110} dur={1.5} />
      </>;
    }
    // Connexions oreille → cerveau : la moitié se coupe
    case 'synapse': {
      const tm = at(shot.cutAt ?? 'moitié', 1.7);
      const ys = [640, 800, 960, 1120, 1280];
      const cut = [false, true, false, true, true];
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.inside} />
          <g transform="translate(860,960) scale(0.5)"><Brain x={0} y={0} t={t} mood={t > tm ? 'sad' : 'smile'} look={-0.6} /></g>
          {ys.map((y, i) => {
            const k = cut[i] ? eOut(prog(t, tm + i * 0.25, 0.4)) : 0;
            return <g key={i}>
              <path d={`M 250 ${y} C 450 ${y} 520 960 ${700 - k * 200} ${960 + (y - 960) * 0.35 + k * 160}`} fill="none" stroke={K} strokeWidth={22} strokeLinecap="round" />
              <path d={`M 250 ${y} C 450 ${y} 520 960 ${700 - k * 200} ${960 + (y - 960) * 0.35 + k * 160}`} fill="none" stroke={k > 0 ? '#C9CDD3' : C.yellow} strokeWidth={10} strokeLinecap="round" />
              {k > 0 && <path d={`M ${720 - k * 20} ${960 + (y - 960) * 0.35 - 10} l 40 0`} stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={k} />}
              <g transform={`translate(170,${y}) scale(0.42)`}><HairCell x={0} y={60} t={t} seed={i} sway={0.6} /></g>
            </g>;
          })}
        </Svg>
        <Stamp text="50 %" x={560} y={500} t0={tm} t={t} size={160} rot={-6} sub="DES CONNEXIONS" />
        <Onomato text="CLIC CLIC" x={560} y={1330} t0={tm + 0.3} t={t} rot={4} size={80} dur={2} />
      </>;
    }
    // Test d'audition classique : « NORMAL » alors que c'est abîmé
    case 'hearing_test': {
      const tv = at(shot.blindAt ?? 'voit', 2.4);
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.science} />
          <Sacha x={290} y={1000} s={0.62} t={t} mood="smile" look={0.6} />
          <Headphones x={290} y={1000} s={0.62} />
          <g transform="translate(770,820)">
            <rect x={-250} y={-260} width={500} height={420} rx={30} fill="#2E3440" stroke={K} strokeWidth={14} />
            <rect x={-215} y={-225} width={430} height={350} rx={16} fill="#E6F4FA" />
            <path d={`M -180 -120 ${[-90, 0, 90, 180].map((x, i) => `L ${x} ${-120 + [10, -5, 15, 0][i]}`).join(' ')}`} fill="none" stroke="#2FAE5B" strokeWidth={14} strokeLinejoin="round" />
            <text x={0} y={60} textAnchor="middle" fontFamily={F.cap} fontSize={84} fill="#2FAE5B">NORMAL ✓</text>
            <rect x={-30} y={160} width={60} height={80} fill="#4C566A" stroke={K} strokeWidth={10} />
          </g>
        </Svg>
        <Arrow x={290} y={860} t0={tv} t={t} ang={135} len={200} />
        <Onomato text="CACHÉE" x={300} y={600} t0={tv} t={t} rot={-6} size={100} dur={3} />
      </>;
    }
    // Décibels : phase meter (100 dB) / phase time (15 min vs 2 h)
    case 'db': {
      if (shot.phase !== 'time') {
        const tc = at(shot.dbAt ?? 'cent', 1);
        const v = 30 + 70 * eOut(prog(t, tc - 0.4, 0.6));
        return <>
          <Svg>
            <rect width={1080} height={1920} fill={BG.science} />
            <Gauge x={540} y={1000} s={1.25} v={v} wob={Math.sin(t * 20) * 2 * (t > tc ? 1 : 0)} />
            <Speaker x={540} y={1270} s={0.45} t={t} power={2} />
          </Svg>
          <Stamp text="100 dB" x={540} y={520} t0={tc} t={t} size={150} rot={-5} />
        </>;
      }
      const t15 = at(shot.minAt ?? 'quinze', 2.7), t2 = at(shot.hAt ?? 'heures', 4.5);
      const fill = clamp((t - st) / Math.max(0.5, t15 - st));
      const bar = eOut(prog(t, t2 - 0.6, 0.8));
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.science} />
          <g transform="translate(540,800)">
            <circle r={190} fill="#fff" stroke={K} strokeWidth={14} />
            <path d={`M 0 0 L 0 -160 A 160 160 0 ${fill * 0.25 > 0.5 ? 1 : 0} 1 ${Math.sin(fill * 0.25 * Math.PI * 2) * 160} ${-Math.cos(fill * 0.25 * Math.PI * 2) * 160} Z`} fill={C.red} opacity={0.85} />
            <rect x={-28} y={-250} width={56} height={50} rx={10} fill={K} />
            <path d="M 0 0 V -150" stroke={K} strokeWidth={12} strokeLinecap="round" transform={`rotate(${fill * 90})`} />
            <circle r={14} fill={K} />
          </g>
          <g transform="translate(100,1150)">
            <rect width={880} height={90} rx={45} fill="#fff" stroke={K} strokeWidth={12} />
            <rect x={8} y={8} width={(864 / 8) * Math.max(fill, 0.02)} height={74} rx={37} fill={C.red} />
            {bar > 0 && <rect x={8 + 864 / 8} y={8} width={(864 * 7 / 8) * bar} height={74} rx={30} fill="#7A1F1D" opacity={0.85} />}
          </g>
        </Svg>
        <Stamp text="15 MIN" x={540} y={460} t0={t15} t={t} size={140} rot={-6} />
        <Stamp text="2 H" x={800} y={1050} t0={t2} t={t} size={120} rot={6} />
      </>;
    }
    // Foule de jeunes : 1 milliard
    case 'crowd': {
      const tm = at(shot.stampAt ?? 'milliard', 1.5);
      return <>
        <Svg>
          <RaysBg t={t} a={BG.world[0]} b={BG.world[1]} />
          {Array.from({length: 24}).map((_, i) => {
            const r = Math.floor(i / 6), cI = i % 6;
            const k = spring(lt - 0.05 - i * 0.04, 12);
            if (k <= 0) return null;
            const x = 110 + cI * 172 + (r % 2) * 40, y = 540 + r * 170;
            const hue = ['#2BA6A0', '#E8433F', '#7EC8F0', '#FFD23F', '#C2457E', '#2FAE5B'][(i * 7) % 6];
            return <g key={i} transform={`translate(${x},${y + Math.sin(t * 6 + i) * 6}) scale(${0.28 * Math.min(1.1, k)})`}>
              <path d="M -200 520 Q -210 230 -120 200 L 120 200 Q 210 230 200 520 Z" fill={hue} stroke={K} strokeWidth={14} />
              <ellipse cx={-150} cy={20} rx={34} ry={44} fill={C.skin} stroke={K} strokeWidth={12} /><ellipse cx={150} cy={20} rx={34} ry={44} fill={C.skin} stroke={K} strokeWidth={12} />
              <ellipse rx={150} ry={170} fill={C.skin} stroke={K} strokeWidth={14} />
              <g style={{color: C.skin}}><Face x={0} y={10} s={1.1} t={t} mood={t > tm ? 'o' : 'happy'} seed={i} /></g>
            </g>;
          })}
        </Svg>
        <Stamp text="1 MILLIARD" x={540} y={1300} t0={tm} t={t} size={130} rot={-5} sub="DE JEUNES (OMS)" />
      </>;
    }
    // Les bouchons : phase price / wear
    case 'plugs': {
      if (shot.phase !== 'wear') {
        return <>
          <Svg>
            <RaysBg t={t} a={BG.world[0]} b={BG.world[1]} speed={10} />
            <Plug x={420} y={880} s={1.5} t={t} face rot={-12 + Math.sin(t * 3) * 5} />
            <Plug x={680} y={900} s={1.5} t={t} face rot={12 - Math.sin(t * 3) * 5} />
            <g transform={`translate(780,600) rotate(${10 + Math.sin(t * 4) * 6})`}><path d="M -40 -70 H 180 V 70 H -40 L -100 0 Z" fill="#fff" stroke={K} strokeWidth={12} strokeLinejoin="round" /><circle cx={-50} cy={0} r={14} fill={K} /><text x={70} y={30} textAnchor="middle" fontFamily={F.cap} fontSize={90} fill={C.red}>€</text></g>
          </Svg>
          <Onomato text="QUELQUES €" x={540} y={1250} t0={at('quelques', 0.6)} t={t} rot={-4} size={110} dur={3} />
        </>;
      }
      const tv = at(shot.dbAt ?? 'vingt', 2.3);
      const v = 100 - 20 * eOut(prog(t, tv, 0.6));
      return <>
        <Svg>
          <RaysBg t={t} a={BG.world[0]} b={BG.world[1]} speed={12} />
          <Speaker x={140} y={960} s={0.8} t={t} /><Speaker x={940} y={960} s={0.8} t={t} />
          <Sacha x={540} y={1000} s={0.75} t={t} mood="happy" />
          {[-1, 1].map((d) => { const k = spring(lt - 0.2, 12); return <g key={d} transform={`translate(${540 + d * 112},1015) scale(${0.32 * Math.min(1, k)})`}><Plug x={0} y={0} t={t} /></g>; })}
          {[0, 1, 2].map((i) => { const u = (lt * 0.5 + i / 3) % 1; return <text key={i} x={300 + i * 220} y={700 - u * 200} fontFamily={F.cap} fontSize={80} fill={K} opacity={1 - u}>♪</text>; })}
          <Gauge x={540} y={640} s={0.5} v={v} />
        </Svg>
        <Stamp text="-20 dB" x={540} y={1300} t0={tv} t={t} size={140} rot={-5} />
      </>;
    }
    // Pause : Sacha s'éloigne des enceintes
    case 'pause': {
      const m = eInOut(prog(lt, 0.1, 1.3));
      return <>
        <Svg>
          <RaysBg t={t} a={BG.world[0]} b={BG.world[1]} />
          <Speaker x={170} y={930} s={0.75} t={t} power={1 - m * 0.8} />
          <g opacity={1 - m * 0.7}><Waves x={290} y={860} t={t} size={0.8} /></g>
          <Sacha x={430 + m * 330} y={1000} s={0.7} t={t} mood="happy" />
        </Svg>
        <Stamp text="PAUSE" x={760} y={560} t0={at('pause', 0.3)} t={t} size={140} rot={6} />
      </>;
    }
    default: return null;
  }
};
