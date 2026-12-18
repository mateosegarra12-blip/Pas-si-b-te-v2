// Décors et scènes du style TON CORPS MENT. Chaque scène = un type de plan utilisable dans story.json.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BG, C, F} from './theme';
import {clamp, eInOut, eOut, noise1, prog, rnd, spring} from './lib';
import {Brain, Doctor, Drop, Face, Finger, Hand, Sacha} from './chars';
import {Arrow, Box, Cross, Onomato, Stamp} from './ui';
import type {Shot, Story} from './types';
import {Scene2} from './scenes2';

export type Ctx = {t: number; lt: number; d: number; shot: Shot; story: Story; at: (p?: string, d?: number) => number};
const K = C.ink;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>{children}</svg>;

// ---------------- décors ----------------
export const Bathroom: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill={C.tileL} />
    {Array.from({length: 12}).map((_, i) => <path key={'v' + i} d={`M ${i * 100 + 40} 0 V 1920`} stroke={C.tile} strokeWidth={8} />)}
    {Array.from({length: 20}).map((_, i) => <path key={'h' + i} d={`M 0 ${i * 100 + 30} H 1080`} stroke={C.tile} strokeWidth={8} />)}
    <g transform={`translate(820,${200 + Math.sin(t) * 4})`}><path d="M 0 0 V 120" stroke="#9AA" strokeWidth={14} /><path d="M -60 120 H 60 L 40 170 H -40 Z" fill="#C9D3D8" stroke={K} strokeWidth={9} strokeLinejoin="round" /></g>
  </g>
);
const Tub: React.FC<{t: number; y?: number; foam?: boolean}> = ({t, y = 1250, foam = true}) => (
  <g>
    <rect x={-40} y={y} width={1160} height={720} fill="#8FD3E3" stroke={K} strokeWidth={14} /><rect x={-40} y={y + 160} width={1160} height={26} fill="#6FC0D4" /><rect x={-40} y={y + 220} width={1160} height={12} fill="#6FC0D4" />
    <rect x={-40} y={y - 40} width={1160} height={60} rx={30} fill="#BDE7F1" stroke={K} strokeWidth={14} />
    <rect x={0} y={y + 20} width={1080} height={60} fill={C.water} opacity={0.6} />
    {foam && Array.from({length: 22}).map((_, i) => {
      const x = (i * 97 + 30) % 1120 - 20, r = 40 + rnd(i) * 40;
      return <circle key={i} cx={x + Math.sin(t * 1.5 + i) * 8} cy={y - 40 + Math.cos(t * 2 + i) * 6 - rnd(i + 3) * 30} r={r} fill="#fff" stroke={K} strokeWidth={8} />;
    })}
    {foam && Array.from({length: 22}).map((_, i) => {
      const x = (i * 97 + 30) % 1120 - 20, r = 40 + rnd(i) * 40;
      return <circle key={'f' + i} cx={x + Math.sin(t * 1.5 + i) * 8} cy={y - 40 + Math.cos(t * 2 + i) * 6 - rnd(i + 3) * 30} r={r - 4} fill="#fff" />;
    })}
  </g>
);
export const Office: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill={C.wall} />
    <rect x={0} y={1180} width={1080} height={740} fill={C.wallD} />
    <g transform="translate(640,330)"><rect width={330} height={400} fill="#BFE6F7" stroke={K} strokeWidth={14} /><path d="M 165 0 V 400 M 0 200 H 330" stroke={K} strokeWidth={12} /><path d="M 40 60 Q 80 40 120 60" fill="none" stroke="#fff" strokeWidth={10} opacity={0.8} /></g>
    <g transform="translate(110,380)"><rect width={260} height={200} fill="#F5EFE0" stroke={K} strokeWidth={12} /><path d="M 40 60 H 220 M 40 100 H 200 M 40 140 H 160" stroke={C.greyD} strokeWidth={9} /></g>
    <g transform="translate(110,640)">{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 50} y={-90 + (i % 2) * 15} width={42} height={90 - (i % 2) * 15} fill={['#E8433F', '#3E95C9', '#FFD23F', '#2BA6A0', '#8E5532'][i]} stroke={K} strokeWidth={7} />)}<rect x={-10} y={0} width={270} height={18} fill={C.woodD} stroke={K} strokeWidth={7} /></g>
  </g>
);
const Desk: React.FC<{y?: number}> = ({y = 1330}) => (
  <g><rect x={-40} y={y} width={1160} height={90} rx={10} fill={C.wood} stroke={K} strokeWidth={14} /><rect x={-40} y={y + 90} width={1160} height={600} fill={C.woodD} stroke={K} strokeWidth={14} /></g>
);
export const Rays: React.FC<{t: number; a?: string; b?: string; cx?: number; cy?: number; speed?: number}> = ({t, a = '#C2457E', b = '#D9619A', cx = 540, cy = 900, speed = 8}) => (
  <g>
    <rect width={1080} height={1920} fill={a} />
    <g transform={`translate(${cx},${cy}) rotate(${t * speed})`}>
      {Array.from({length: 18}).map((_, i) => { const a1 = (i / 18) * Math.PI * 2, a2 = a1 + Math.PI / 18; return <path key={i} d={`M 0 0 L ${Math.cos(a1) * 2200} ${Math.sin(a1) * 2200} L ${Math.cos(a2) * 2200} ${Math.sin(a2) * 2200} Z`} fill={b} />; })}
    </g>
  </g>
);
const Lab: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#FFF4D6" />
    {Array.from({length: 9}).map((_, i) => <path key={i} d={`M 0 ${i * 220 + 60} H 1080`} stroke="#F6E6BC" strokeWidth={6} />)}
    <rect x={0} y={1290} width={1080} height={640} fill="#E9F1F2" stroke={K} strokeWidth={14} />
  </g>
);

// ---------------- scènes ----------------
export const Scene: React.FC<{c: Ctx}> = ({c}) => {
  const {t, lt, shot, at} = c;
  switch (shot.scene) {
    // 1. Accroche : main qui sort du bain, les doigts se fripent, les gouttes rebondissent
    case 'bath_hand': {
      const rise = eOut(prog(lt, 0, 0.5));
      const wr = eInOut(prog(t, at('fripent', 0.3), 0.7));
      const tBounce = at("l'eau", 1.6);
      return <>
        <Svg>
          <Bathroom t={t} />
          <Hand x={540 + Math.sin(t * 1.8) * 10} y={1280 - rise * 260} s={1.35} t={t} wr={wr} spread={3 * wr} />
          {[0, 1, 2, 3].map((i) => {
            const u = t - tBounce - i * 0.12;
            if (u < 0 || u > 1.4) return null;
            const fx = [380, 480, 600, 710][i];
            const y0 = 340, yHit = 560 + [80, 0, -30, 20][i];
            const yy = u < 0.35 ? y0 + (yHit - y0) * (u / 0.35) : yHit - Math.sin((u - 0.35) * 3) * 160;
            const xx = fx + (u > 0.35 ? (u - 0.35) * (i % 2 ? 260 : -260) : 0);
            return <Drop key={i} x={xx} y={yy} s={0.8} face t={t} mood={u > 0.35 ? 'o' : 'smile'} />;
          })}
          <Tub t={t} y={1300} />
        </Svg>
        <Arrow x={690} y={520} t0={0.35} t={t} ang={200} />
        <Box x={250} y={300} w={590} h={340} t0={0.7} t={t} />
        <Onomato text="POUF !" x={830} y={330} t0={at('fripent', 0.5) + 0.25} t={t} rot={10} />
        <Onomato text="TOC !" x={250} y={520} t0={tBounce + 0.36} t={t} rot={-12} size={90} color="#fff" />
      </>;
    }
    // 2. Salle des commandes : le cerveau appuie sur FRIPER
    case 'control': {
      const press = at(shot.pressAt ?? 'fripe', 0.8);
      const p = t >= press ? Math.max(0, 1 - (t - press) * 3) : 0;
      const screenW = clamp((t - press) * 1.5);
      return <>
        <Svg>
          <rect width={1080} height={1920} fill="#F3E3C3" />
          <rect x={0} y={1280} width={1080} height={640} fill="#8E5532" />
          {[0, 1].map((i) => <g key={i} transform={`translate(${290 + i * 500},420)`}><circle r={190} fill="#BCD7E6" stroke="#8B6A3A" strokeWidth={30} /><circle r={190} fill="none" stroke={K} strokeWidth={10} /><Hand x={0} y={90} s={0.33} t={t} wr={screenW} faces={false} /></g>)}
          <rect x={140} y={1040} width={800} height={360} rx={30} fill="#3B4048" stroke={K} strokeWidth={14} />
          <rect x={190} y={1080} width={300} height={140} rx={14} fill="#163" stroke={K} strokeWidth={8} />
          <text x={340} y={1170} textAnchor="middle" fontFamily={F.cap} fontSize={52} fill="#5f5">{t > press ? 'DOIGTS : FRIPE' : 'DOIGTS : OK'}</text>
          <g transform={`translate(720,${1150 + p * 22})`}><ellipse cx={0} cy={40} rx={130} ry={42} fill="#7A1B1B" stroke={K} strokeWidth={10} /><ellipse cx={0} cy={22} rx={120} ry={42} fill={C.red} stroke={K} strokeWidth={10} /></g>
          <text x={720} y={1310} textAnchor="middle" fontFamily={F.cap} fontSize={56} fill="#fff" stroke={K} strokeWidth={10} paintOrder="stroke">FRIPER</text>
          <path d={`M 690 ${740} Q 780 900 ${720} ${1110 + p * 22}`} fill="none" stroke={K} strokeWidth={70} strokeLinecap="round" />
          <path d={`M 690 ${740} Q 780 900 ${720} ${1110 + p * 22}`} fill="none" stroke={C.pink} strokeWidth={50} strokeLinecap="round" />
          <Brain x={480} y={800 + Math.sin(t * 3) * 8} s={0.95} t={t} mood={t > press ? 'happy' : 'smug'} look={0.6} />
        </Svg>
        <Onomato text="CLIC !" x={880} y={1020} t0={press} t={t} rot={8} />
      </>;
    }
    // 3. L'éponge qui boit l'eau… puis la croix rouge
    case 'sponge': {
      const fx = at(shot.crossAt ?? 'faux', 2.6);
      const grow = t < fx ? eOut(prog(lt, 0.3, 2.2)) : Math.max(0, 1 - (t - fx) * 2.5);
      const sx = 1 + 0.35 * grow, sy = 1 + 0.25 * grow;
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.science} />
          <rect x={0} y={1250} width={1080} height={700} fill={C.water} stroke={K} strokeWidth={12} />
          {Array.from({length: 7}).map((_, i) => { const u = (lt * 1.3 + i / 7) % 1; return t < fx ? <Drop key={i} x={540 + Math.sin(i * 2) * 300 * (1 - u)} y={1250 - u * 420} s={0.55} /> : null; })}
          <g transform={`translate(540,${860 + Math.sin(t * 3) * 10}) scale(${sx},${sy})`}>
            <rect x={-230} y={-200} width={460} height={400} rx={60} fill="#FFD54A" stroke={K} strokeWidth={14} />
            {[[-150, -120, 22], [120, -140, 18], [-160, 110, 16], [150, 120, 24], [-40, 150, 14], [60, -160, 12]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.8} fill="#E0A92B" />)}
            <Face x={0} y={-20} s={1.3} t={t} mood={t < fx ? 'happy' : 'sad'} brows={t < fx ? 'none' : 'sad'} />
          </g>
        </Svg>
        <Onomato text="GLOU !" x={830} y={600} t0={c.shot.start! + 0.6} t={t} rot={10} dur={1.4} />
        <Cross x={540} y={860} t0={fx} t={t} s={1.15} />
      </>;
    }
    // 4. Carton « EN VRAI… » avec chrono qui tourne
    case 'card': {
      const k = spring(lt, 10);
      return <>
        <Svg>
          <Rays t={t} a={BG.card[0]} b={BG.card[1]} speed={14} />
          {!shot.clock && <g transform={`translate(540,1120) rotate(${Math.sin(lt * 4) * 10})`}>
            <path d="M 95 95 L 230 230" stroke={K} strokeWidth={60} strokeLinecap="round" /><path d="M 100 100 L 225 225" stroke="#8E5532" strokeWidth={36} strokeLinecap="round" />
            <circle r={150} fill="rgba(200,235,250,.9)" stroke={K} strokeWidth={22} /><ellipse cx={-50} cy={-55} rx={40} ry={24} fill="#fff" transform="rotate(-35 -50 -55)" />
          </g>}
          {shot.clock && <g transform={`translate(540,1120)`}>
            <circle r={150} fill="#fff" stroke={K} strokeWidth={16} />
            <rect x={-24} y={-200} width={48} height={50} rx={10} fill={K} />
            {Array.from({length: 12}).map((_, i) => <path key={i} d="M 0 -120 V -100" stroke={K} strokeWidth={10} transform={`rotate(${i * 30})`} />)}
            <path d="M 0 0 V -110" stroke={C.red} strokeWidth={14} strokeLinecap="round" transform={`rotate(${lt * 240})`} />
            <circle r={14} fill={K} />
          </g>}
        </Svg>
        <div style={{position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', transform: `scale(${k})`}}>
          <div style={{fontFamily: F.cap, fontSize: 170, color: C.yellow, WebkitTextStroke: `24px ${K}`, paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,.25)'}}>EN VRAI…</div>
        </div>
      </>;
    }
    // 5. Vue rayons X : l'ordre part du cerveau et descend par les nerfs jusqu'aux doigts
    case 'xray': {
      const go = at(shot.goAt ?? 'envoie', 0.5);
      const p = eInOut(prog(t, go, 1.3));
      const pts: [number, number][] = [[470, 520], [520, 700], [660, 780], [760, 1000], [820, 1190], [860, 1350]];
      const seg = (u: number) => { const n = pts.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)), r = f - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r]; };
      const [bx, by] = seg(p);
      const glow = 'drop-shadow(0 0 14px #59C8FF)';
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={C.navy} />
          {Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 9) * 1920} r={2 + rnd(i + 3) * 3} fill="#2A3D66" />)}
          <g style={{filter: glow}} fill="rgba(89,200,255,.12)" stroke={C.neon} strokeWidth={10} strokeLinejoin="round">
            <ellipse cx={470} cy={430} rx={130} ry={150} />
            <path d="M 420 570 L 410 640 Q 260 660 230 780 L 200 1500 L 330 1500 L 360 1000 L 380 1700 L 560 1700 L 580 1000 Q 600 920 640 800 Q 700 900 760 1000 Q 800 1100 820 1190 L 900 1180 Q 880 1080 830 960 Q 760 760 600 660 Q 540 640 520 640 L 520 570 Z" />
          </g>
          <g transform="translate(860,1350)"><rect x={-140} y={-40} width={280} height={170} rx={40} fill="rgba(126,200,240,.35)" stroke={C.neon} strokeWidth={10} /></g>
          <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke="#FFE066" strokeWidth={8} strokeDasharray="18 16" opacity={0.6} />
          <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke="#FFE066" strokeWidth={14} strokeLinecap="round" strokeDasharray={1400} strokeDashoffset={1400 * (1 - p)} style={{filter: 'drop-shadow(0 0 12px #FFE066)'}} />
          <Brain x={470} y={420} s={0.36} t={t} mood={p > 0 ? 'grit' : 'smug'} />
          {p > 0 && p < 1 && <g transform={`translate(${bx},${by}) rotate(${Math.sin(t * 30) * 8})`}><path d="M -20 -50 L 26 -8 L 2 -4 L 20 50 L -26 2 L 0 -2 Z" fill="#FFE066" stroke={K} strokeWidth={6} strokeLinejoin="round" /></g>}
        </Svg>
        <Onomato text="BZZT !" x={300} y={1180} t0={go + 1.1} t={t} rot={-10} />
      </>;
    }
    // 6. Coupe du bout du doigt : les vaisseaux se serrent
    case 'vessels': {
      const sq = eInOut(prog(t, at(shot.squeezeAt ?? 'serrent', 1.5), 0.6));
      const thick = 120 - 70 * sq;
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.inside} />
          <path d="M 100 1700 V 700 Q 100 260 540 260 Q 980 260 980 700 V 1700 Z" fill={C.skinL} stroke={K} strokeWidth={16} />
          <path d="M 150 1700 V 720 Q 150 320 540 320 Q 930 320 930 720 V 1700 Z" fill={C.flesh} />
          {[0, 1, 2].map((i) => {
            const y = 760 + i * 300;
            const th = thick * (1 - 0.15 * i);
            const wv = Math.sin(t * 4 + i) * 6;
            return <g key={i}>
              <path d={`M 150 ${y + wv} C 400 ${y - 40} 680 ${y + 40} 930 ${y - wv}`} fill="none" stroke={K} strokeWidth={th + 18} strokeLinecap="butt" />
              <path d={`M 150 ${y + wv} C 400 ${y - 40} 680 ${y + 40} 930 ${y - wv}`} fill="none" stroke={C.red} strokeWidth={th} strokeLinecap="butt" />
              {Array.from({length: 4}).map((_, j) => { const u = (lt * 0.5 + j / 4) % 1; return <circle key={j} cx={150 + u * 780} cy={y + Math.sin(u * 6) * 6} r={Math.max(6, th * 0.18)} fill="#FF9A9A" />; })}
              <Face x={540} y={y - 20} s={0.55 + 0.25 * (1 - sq)} t={t} seed={i} mood={sq > 0.3 ? 'grit' : 'smile'} blush={false} brows={sq > 0.3 ? 'angry' : 'none'} />
              {sq > 0.2 && <g opacity={sq}><path d={`M 260 ${y - 120} L 260 ${y - 60} M 240 ${y - 80} L 260 ${y - 55} L 280 ${y - 80}`} stroke={K} strokeWidth={10} fill="none" strokeLinecap="round" /><path d={`M 260 ${y + 120} L 260 ${y + 60} M 240 ${y + 80} L 260 ${y + 55} L 280 ${y + 80}`} stroke={K} strokeWidth={10} fill="none" strokeLinecap="round" /></g>}
            </g>;
          })}
        </Svg>
        <Onomato text="SKRRT !" x={800} y={560} t0={at(shot.squeezeAt ?? 'serrent', 1.5) + 0.1} t={t} rot={8} />
      </>;
    }
    // 7. Le doigt perd du volume mais la peau garde sa taille : elle se plisse
    case 'shrink': {
      const p = eInOut(prog(t, at('perd', 0.2), 1.2));
      const wv = eInOut(prog(t, at(shot.foldAt ?? 'plisse', 2.6), 0.6));
      const wav = (x0: number, x1: number, y: number, amp: number, n = 9) => { let d = `M ${x0} ${y}`; const step = (x1 - x0) / n; for (let i = 0; i < n; i++) d += ` Q ${x0 + step * (i + 0.5)} ${y + (i % 2 ? amp : -amp)} ${x0 + step * (i + 1)} ${y}`; return d; };
      const sideW = (x: number, y0: number, y1: number, amp: number, n = 10) => { let d = `M ${x} ${y0}`; const step = (y1 - y0) / n; for (let i = 0; i < n; i++) d += ` Q ${x + (i % 2 ? amp : -amp)} ${y0 + step * (i + 0.5)} ${x} ${y0 + step * (i + 1)}`; return d; };
      const amp = 34 * Math.max(wv, p * 0.4);
      const inner = 1 - 0.16 * p;
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.science} />
          <g transform={`translate(540,1060) scale(${inner})`}><rect x={-300} y={-720} width={600} height={1400} rx={300} fill={C.fleshD} opacity={0.55} /></g>
          <rect x={240} y={330} width={600} height={1600} rx={300} fill={C.skin} stroke={K} strokeWidth={16} />
          <g fill="none" stroke={C.skinD} strokeWidth={12} strokeLinecap="round">
            {[480, 600, 720, 840, 960].map((y) => <path key={y} d={wav(320, 760, y, amp)} />)}
            <path d={sideW(300, 600, 1500, amp * 0.6)} /><path d={sideW(780, 600, 1500, amp * 0.6)} />
          </g>
          <Face x={540} y={1150} s={1.3} t={t} mood={wv > 0.4 ? 'o' : 'smile'} brows={wv > 0.4 ? 'up' : 'none'} />
          {p > 0.05 && <g opacity={clamp(p * 3) * (1 - wv)}>
            <path d="M 140 1000 H 220 M 200 980 L 225 1000 L 200 1020" stroke={C.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 940 1000 H 860 M 880 980 L 855 1000 L 880 1020" stroke={C.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>}
        </Svg>
        <Onomato text="FRRRIP !" x={540} y={1420} t0={at(shot.foldAt ?? 'plisse', 2.6) + 0.1} t={t} rot={-6} />
      </>;
    }
    // 8. Sacha dans un pull XXL
    case 'pull': {
      const g = eOut(prog(lt, 0.15, 0.6));
      return <>
        <Svg>
          <Rays t={t} a={BG.world[0]} b={BG.world[1]} cy={900} speed={6} />
          <Sacha x={540} y={700 + Math.sin(t * 4) * 6} s={1.05} t={t} xxl={g} mood="o" brows="up" look={-0.5} />
        </Svg>
        <Onomato text="XXL" x={840} y={1080} t0={c.shot.start! + 0.5} t={t} rot={12} size={130} />
      </>;
    }
    // 9. La preuve : main dans l'eau, 4 doigts fripés, le doigt au nerf coupé reste lisse
    case 'nerve_hand': {
      const fz = at(shot.focusAt ?? 'doigt-là', 2.8);
      return <>
        <Svg>
          <Bathroom t={t} />
          <Hand x={540} y={1150} s={1.4} t={t} wr={[1, 1, 1, 0]} bandage={3} moods={['flat', 'flat', 'flat', t > fz ? 'happy' : 'smug']} />
          <rect x={60} y={1280} width={960} height={500} rx={60} fill={C.water} stroke={K} strokeWidth={14} opacity={0.92} />
          <path d="M 60 1300 Q 300 1270 540 1300 T 1020 1300" fill="none" stroke="#fff" strokeWidth={10} opacity={0.7} />
        </Svg>
        <Arrow x={760} y={420} t0={at('coupé', 1.8) - 0.1} t={t} ang={200} />
        {t > fz && <Onomato text="LISSE !" x={870} y={300} t0={fz} t={t} rot={10} dur={3} />}
      </>;
    }
    // 10. Le médecin fait le test (bassine + chrono), puis valide
    case 'doctor': {
      const phase = shot.phase ?? 'test';
      return <>
        <Svg>
          <Office t={t} />
          <Doctor x={330} y={820} s={1.05} t={t} arm={phase === 'board' ? 'board' : 'up'} check={phase === 'board' ? eOut(prog(t, at(shot.checkAt ?? 'marche', 1.8), 0.5)) : 0} mood={phase === 'board' ? 'smile' : 'open'} look={0.5} />
          <Desk />
          {phase === 'test' && <g>
            <path d="M 600 1250 L 640 1360 H 940 L 980 1250 Z" fill="#CFE0EA" stroke={K} strokeWidth={12} strokeLinejoin="round" />
            <ellipse cx={790} cy={1250} rx={190} ry={30} fill={C.water} stroke={K} strokeWidth={10} />
            <Hand x={790} y={1260} s={0.55} t={t} wr={eOut(prog(lt, 0.4, 1.5))} faces={false} />
            <g transform="translate(880,1020)"><circle r={70} fill="#fff" stroke={K} strokeWidth={10} /><path d="M 0 0 V -50" stroke={C.red} strokeWidth={9} strokeLinecap="round" transform={`rotate(${lt * 300})`} /><rect x={-14} y={-98} width={28} height={28} rx={6} fill={K} /></g>
          </g>}
        </Svg>
        {phase === 'test' && <Stamp text={shot.stamp ?? '1930'} x={540} y={560} t0={at(shot.stampAt ?? '1930', 1.2)} t={t} />}
        {phase === 'board' && <Onomato text="TEST OK !" x={760} y={600} t0={at(shot.checkAt ?? 'marche', 1.8) + 0.3} t={t} rot={8} size={96} />}
      </>;
    }
    // 11. Sacha regarde sa main fripée : « pourquoi ? »
    case 'why': {
      return <>
        <Svg>
          <Rays t={t} a={BG.world[0]} b={BG.world[1]} speed={5} />
          <Sacha x={420} y={860} s={1.2} t={t} mood={shot.mood ?? "o"} brows={shot.brows ?? "up"} look={0.8} lookY={-0.2} hold={{wr: shot.wr ?? 1, moods: ['flat', 'o', 'flat', 'o']}} />
        </Svg>
        {[0, 1, 2].map((i) => <Onomato key={i} text="?" x={[700, 820, 600][i]} y={[420, 560, 300][i]} t0={c.shot.start! + 0.2 + i * 0.3} t={t} rot={[-10, 12, 4][i]} size={[160, 120, 100][i]} color="#fff" dur={5} />)}
      </>;
    }
    // 12. Pneus pluie : le bout du doigt devient un pneu qui chasse l'eau
    case 'tire': {
      const m = eInOut(prog(t, at(shot.tireAt ?? 'pneus', 0.6), 0.5));
      const roll = lt * 220;
      return <>
        <Svg>
          <rect width={1080} height={1920} fill="#CFE6F2" />
          {Array.from({length: 30}).map((_, i) => <path key={i} d={`M ${(rnd(i) * 1200 - (lt * 900 + i * 60) % 1200 + 1200) % 1200 - 60} ${rnd(i + 4) * 1100} l -18 46`} stroke="#8DBBD6" strokeWidth={6} strokeLinecap="round" />)}
          <rect x={0} y={1360} width={1080} height={560} fill="#5F646B" />
          <rect x={0} y={1350} width={1080} height={30} fill={C.water} opacity={0.8} />
          {Array.from({length: 6}).map((_, i) => <rect key={i} x={((i * 260 - roll) % 1560 + 1560) % 1560 - 240} y={1600} width={140} height={26} rx={10} fill="#fff" opacity={0.8} />)}
          <g transform="translate(540,1080)">
            <g opacity={1 - m}><Finger x={0} y={560} s={0.8} t={t} wr={1} h={700} /></g>
            <g opacity={m} transform={`scale(${0.6 + 0.4 * m})`}>
              <circle r={290} fill="#2B2B2B" stroke={K} strokeWidth={16} />
              <g transform={`rotate(${roll})`}>{Array.from({length: 16}).map((_, i) => <path key={i} d="M 0 -290 L 22 -240 L 0 -200" fill="none" stroke="#777" strokeWidth={16} transform={`rotate(${i * 22.5})`} />)}</g>
              <circle r={150} fill="#C9CDD3" stroke={K} strokeWidth={14} />
              <g transform={`rotate(${roll})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={0} cy={-90} r={18} fill="#8B929C" transform={`rotate(${a})`} />)}</g>
              <Face x={0} y={-10} s={0.9} t={t} mood="happy" blush={false} />
            </g>
          </g>
          {m > 0.5 && Array.from({length: 14}).map((_, i) => { const u = (lt * 1.6 + i / 14) % 1; const side = i % 2 ? 1 : -1; return <Drop key={i} x={540 + side * (260 + u * 420)} y={1360 - Math.sin(u * Math.PI) * 360} s={0.45} />; })}
        </Svg>
        <Onomato text="SPLASH !" x={540} y={560} t0={at(shot.tireAt ?? 'pneus', 0.6) + 0.4} t={t} rot={-6} dur={2.5} />
      </>;
    }
    // 13. Doigt fripé qui attrape une bille mouillée
    case 'grip': {
      const g = eOut(prog(t, at(shot.gripAt ?? 'attraper', 1.2), 0.4));
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.science} />
          <g transform={`translate(540,${1240 - g * 120})`}>
            <circle r={190} fill="#5DB7E8" stroke={K} strokeWidth={14} />
            <ellipse cx={-60} cy={-70} rx={50} ry={34} fill="#fff" opacity={0.8} />
            <Face x={0} y={10} s={0.85} t={t} mood={g > 0.5 ? 'o' : 'smile'} blush={false} />
          </g>
          <Finger x={540} y={1050 - g * 120} s={1} t={t} wr={1} h={640} mood={g > 0.5 ? 'grit' : 'smug'} />
          {Array.from({length: 10}).map((_, i) => { const u = (lt * 1.4 + i / 10) % 1; const side = i % 2 ? 1 : -1; return <Drop key={i} x={540 + side * (110 + u * 260)} y={1000 - g * 120 + u * 260} s={0.35} />; })}
        </Svg>
        <Onomato text="AGRIP !" x={830} y={560} t0={at(shot.gripAt ?? 'attraper', 1.2) + 0.2} t={t} rot={8} dur={2.5} />
      </>;
    }
    // 14. La course aux billes (2013 : le fripé gagne / 2014 : égalité)
    case 'race': {
      const tie = !!shot.tie;
      const ix = c.story.shots.indexOf(shot);
      const lt = shot.cont && ix > 0 ? c.lt + (shot.start! - c.story.shots[ix - 1].start!) : c.lt;
      const sp = shot.stampAt ? at(shot.stampAt, 2) : -99;
      const n = (side: number) => { const rate = tie ? 2.2 : side ? 2.46 : 2.2; return Math.min(30, Math.floor(lt * rate)); };
      const lane = (side: number) => {
        const cx = side ? 790 : 290;
        const cnt = n(side);
        const ph = (lt * (tie ? 2.2 : side ? 2.46 : 2.2)) % 1;
        const hy = 1010 - Math.sin(ph * Math.PI) * 220;
        const hx = cx - 60 + ph * 120;
        return <g key={side}>
          <path d={`M ${cx - 200} 1130 L ${cx - 170} 1280 H ${cx + 10} L ${cx + 40} 1130 Z`} fill="#CFE0EA" stroke={K} strokeWidth={10} strokeLinejoin="round" />
          <ellipse cx={cx - 80} cy={1130} rx={120} ry={20} fill={C.water} stroke={K} strokeWidth={8} />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={cx - 140 + i * 40} cy={1150} r={18} fill={['#5DB7E8', '#F28C8C', '#7FD18B', '#FFD23F'][i]} stroke={K} strokeWidth={5} />)}
          <rect x={cx + 60} y={1100} width={130} height={180} rx={14} fill="#fff" stroke={K} strokeWidth={10} />
          {Array.from({length: cnt}).map((_, i) => <circle key={i} cx={cx + 90 + (i % 3) * 35} cy={1255 - Math.floor(i / 3) * 34} r={16} fill={['#5DB7E8', '#F28C8C', '#7FD18B', '#FFD23F'][i % 4]} stroke={K} strokeWidth={5} />)}
          <g transform={`translate(${hx},${hy}) rotate(180)`}><Hand x={0} y={0} s={0.42} t={t} wr={side ? 1 : 0} faces={false} /></g>
          <text x={cx} y={560} textAnchor="middle" fontFamily={F.cap} fontSize={64} fill="#fff" stroke={K} strokeWidth={12} paintOrder="stroke">{side ? 'FRIPÉS' : 'LISSES'}</text>
          <g transform={`translate(${cx},700)`}><rect x={-110} y={-60} width={220} height={120} rx={20} fill="#2E3440" stroke={K} strokeWidth={10} /><text y={28} textAnchor="middle" fontFamily={F.cap} fontSize={84} fill={C.yellow}>{cnt}</text></g>
        </g>;
      };
      return <>
        <Svg>
          <Lab />
          <path d="M 540 480 V 1330" stroke={K} strokeWidth={10} strokeDasharray="30 24" />
          {lane(0)}{lane(1)}
        </Svg>
        {shot.stamp && <Stamp text={shot.stamp} x={540} y={1000} t0={sp} t={t} size={tie ? 150 : 200} rot={-5} sub={shot.stampSub} />}
      </>;
    }
    // 15. Balance du débat
    case 'scale': {
      const a = Math.sin(t * 2.4) * 14;
      const rad = (a * Math.PI) / 180;
      const L = 330;
      const pan = (side: number) => { const x = 540 + side * L * Math.cos(rad), y = 820 + side * L * Math.sin(rad); return <g key={side} transform={`translate(${x},${y})`}>
        <path d="M 0 0 L -120 260 M 0 0 L 120 260" stroke={K} strokeWidth={8} />
        <path d="M -150 260 Q 0 340 150 260 Z" fill={C.yellow} stroke={K} strokeWidth={10} />
        <g transform="translate(0,250)"><Finger x={0} y={0} s={0.28} t={t} wr={side > 0 ? 1 : 0} h={600} /></g>
        <text y={400} textAnchor="middle" fontFamily={F.cap} fontSize={56} fill="#fff" stroke={K} strokeWidth={10} paintOrder="stroke">{side < 0 ? 'UTILE' : 'INUTILE'}</text>
      </g>; };
      return <Svg>
        <Rays t={t} a="#CFE3F5" b={BG.science} speed={5} />
        <path d="M 540 820 V 1500" stroke={K} strokeWidth={40} /><path d="M 540 820 V 1500" stroke="#C9A24A" strokeWidth={24} />
        <rect x={400} y={1480} width={280} height={60} rx={20} fill="#C9A24A" stroke={K} strokeWidth={10} />
        <g transform={`rotate(${a} 540 820)`}><rect x={190} y={800} width={700} height={40} rx={20} fill="#C9A24A" stroke={K} strokeWidth={10} /></g>
        <circle cx={540} cy={820} r={36} fill="#C9A24A" stroke={K} strokeWidth={10} />
        {pan(-1)}{pan(1)}
      </Svg>;
    }
    // 16. Sacha qui traîne dans le bain (canard + horloge qui file)
    case 'bath_relax': {
      return <>
        <Svg>
          <Bathroom t={t} />
          <g transform="translate(830,520)"><circle r={110} fill="#fff" stroke={K} strokeWidth={12} /><path d="M 0 0 V -80" stroke={K} strokeWidth={12} strokeLinecap="round" transform={`rotate(${lt * 360})`} /><path d="M 0 0 V -55" stroke={C.red} strokeWidth={12} strokeLinecap="round" transform={`rotate(${lt * 30})`} /><circle r={12} fill={K} /></g>
          <Sacha x={430} y={1010} s={1.05} t={t} mood="happy" closed noBody />
          <g transform={`translate(${720 + Math.sin(t * 1.5) * 30},${1230 + Math.sin(t * 3) * 10})`}>
            <ellipse cx={0} cy={0} rx={90} ry={55} fill={C.yellow} stroke={K} strokeWidth={10} />
            <circle cx={-50} cy={-70} r={48} fill={C.yellow} stroke={K} strokeWidth={10} />
            <path d="M -96 -70 L -130 -60 L -96 -52 Z" fill="#F28C28" stroke={K} strokeWidth={7} strokeLinejoin="round" />
            <circle cx={-58} cy={-82} r={9} fill={K} />
          </g>
          <Tub t={t} y={1300} />
        </Svg>
        <Stamp text="1 H" x={830} y={760} t0={at(shot.stampAt ?? 'heure', 1.3)} t={t} size={120} rot={8} />
      </>;
    }
    // 17. Fin de l'histoire : les doigts sortent du bain avec des pneus pluie
    case 'tires_hand': {
      const m = eOut(prog(t, at(shot.tireAt ?? 'pneus', 1.6), 0.35));
      const rise = eOut(prog(lt, 0, 0.4));
      return <>
        <Svg>
          <Bathroom t={t} />
          <Hand x={540} y={1300 - rise * 240} s={1.35} t={t} wr={1} tires={m} moods={['happy', 'happy', 'happy', 'smug']} wink={m > 0.5 ? 3 : -1} />
          <Tub t={t} y={1300} />
        </Svg>
        <Onomato text="VROUM !" x={820} y={320} t0={at(shot.tireAt ?? 'pneus', 1.6) + 0.2} t={t} rot={10} dur={3} />
      </>;
    }
    // 18. Question finale + commentaire, avec la mascotte
    case 'cta': {
      const k = spring(lt - 0.1, 9);
      const bub = spring(t - at(shot.bubbleAt ?? 'dis-le', 2.5), 12);
      return <>
        <Svg>
          <Rays t={t} a={BG.end[0]} b={BG.end[1]} speed={9} />
          <g transform={`translate(0,${(1 - Math.min(k, 1)) * 400})`}><Brain x={540} y={880 + Math.sin(t * 3) * 12} s={1.05} t={t} mood="smug" nose={0.6 + 0.4 * Math.abs(Math.sin(t * 1.5))} look={0.3} /></g>
          {bub > 0 && <g transform={`translate(540,1180) scale(${bub})`}>
            <path d="M -330 -110 H 330 Q 370 -110 370 -70 V 70 Q 370 110 330 110 H 40 L -20 180 L -40 110 H -330 Q -370 110 -370 70 V -70 Q -370 -110 -330 -110 Z" fill="#fff" stroke={K} strokeWidth={14} strokeLinejoin="round" />
            <circle cx={-180} cy={0} r={22} fill={K} /><circle cx={-60} cy={0} r={22} fill={K} /><circle cx={60} cy={0} r={22} fill={K} />
            <text x={220} y={40} textAnchor="middle" fontFamily={F.cap} fontSize={120} fill={C.red}>?</text>
          </g>}
        </Svg>
        {(shot.pills ?? []).map((p: string, i: number) => { const k2 = spring(t - at(p, 1 + i * 0.6), 12); return k2 <= 0 ? null : <div key={p} style={{position: 'absolute', left: [70, 400, 720][i % 3], top: 420 + (i % 2) * 40, transform: `scale(${k2}) rotate(${[-6, 4, -3][i % 3]}deg)`, background: '#fff', border: `7px solid ${K}`, borderRadius: 24, padding: '10px 26px', fontFamily: F.cap, fontSize: 64, color: K}}>{p.toUpperCase()}</div>; })}
      </>;
    }
    default:
      return <Scene2 c={c} />;
  }
};
