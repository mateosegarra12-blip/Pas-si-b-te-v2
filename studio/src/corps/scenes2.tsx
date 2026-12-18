// Scènes ajoutées pour la vidéo « craquer ses doigts » (réutilisables : articulation, IRM, trophée…).
import React from 'react';
import {C, F} from './theme';
import {clamp, eInOut, eOut, prog, rnd, spring} from './lib';
import {Doctor, Face, Hand, Sacha} from './chars';
import {Arrow, Box, Cross, Onomato, Stamp} from './ui';
import type {Ctx} from './scenes';

const K = C.ink;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>{children}</svg>;
const RaysBg: React.FC<{t: number; a: string; b: string; speed?: number}> = ({t, a, b, speed = 6}) => (
  <g><rect width={1080} height={1920} fill={a} />
    <g transform={`translate(540,900) rotate(${t * speed})`}>{Array.from({length: 18}).map((_, i) => { const a1 = (i / 18) * Math.PI * 2, a2 = a1 + Math.PI / 18; return <path key={i} d={`M 0 0 L ${Math.cos(a1) * 2200} ${Math.sin(a1) * 2200} L ${Math.cos(a2) * 2200} ${Math.sin(a2) * 2200} Z`} fill={b} />; })}</g></g>
);

// Os cartoon vertical (extrémité arrondie vers le centre)
const Bone: React.FC<{x: number; y: number; dir: 1 | -1; t: number; mood?: any; face?: boolean; len?: number}> = ({x, y, dir, t, mood = 'smile', face = true, len = 700}) => (
  <g transform={`translate(${x},${y}) scale(1,${dir})`}>
    <rect x={-95} y={-len} width={190} height={len} fill="#F4EAD2" stroke={K} strokeWidth={14} />
    <path d="M -95 -40 Q -170 -20 -150 40 Q -120 95 0 80 Q 120 95 150 40 Q 170 -20 95 -40 Z" fill="#F4EAD2" stroke={K} strokeWidth={14} strokeLinejoin="round" />
    <rect x={-81} y={-60} width={162} height={50} fill="#F4EAD2" />
    <path d="M -60 -300 Q -40 -320 -20 -300" fill="none" stroke="#D9C9A3" strokeWidth={8} />
    {face && <g transform={`scale(1,${dir})`}><Face x={0} y={dir > 0 ? -150 : 150} s={0.75} t={t} mood={mood} blush={false} /></g>}
  </g>
);

// Bulle de gaz avec visage
const Bubble: React.FC<{x: number; y: number; r: number; t: number; mood?: any}> = ({x, y, r, t, mood = 'happy'}) => r < 2 ? null : (
  <g transform={`translate(${x},${y})`}>
    <circle r={r} fill="rgba(255,255,255,.85)" stroke={K} strokeWidth={Math.max(4, r * 0.09)} />
    <ellipse cx={-r * 0.38} cy={-r * 0.4} rx={r * 0.22} ry={r * 0.13} fill="#fff" transform={`rotate(-30 ${-r * 0.38} ${-r * 0.4})`} />
    {r > 30 && <Face x={0} y={-r * 0.15} s={r / 150} t={t} mood={mood} blush={false} />}
  </g>
);

// Articulation en coupe : deux os, la poche (capsule) et le liquide. gap = écart, bub = taille de la bulle
const Joint: React.FC<{t: number; gap: number; bub: number; mood?: any; boneMood?: any; cy?: number}> = ({t, gap, bub, mood, boneMood, cy = 980}) => {
  const top = cy - 60 - gap / 2, bot = cy + 60 + gap / 2;
  const capH = bot - top + 260;
  return <g>
    <rect x={270} y={cy - capH / 2} width={540} height={capH} rx={200} fill="#F6B6C2" stroke={K} strokeWidth={14} />
    <rect x={300} y={cy - capH / 2 + 30} width={480} height={capH - 60} rx={180} fill="#FCE7A6" opacity={0.95} />
    {Array.from({length: 8}).map((_, i) => <circle key={i} cx={340 + rnd(i) * 400} cy={cy - capH / 2 + 60 + ((rnd(i + 5) * (capH - 120) + t * 30 * (i % 2 ? 1 : -1)) % (capH - 120) + capH - 120) % (capH - 120)} r={6 + rnd(i + 2) * 6} fill="#F5D670" />)}
    <Bone x={540} y={top} dir={1} t={t} mood={boneMood} />
    <Bone x={540} y={bot} dir={-1} t={t} mood={boneMood} />
    <Bubble x={540} y={cy} r={bub} t={t} mood={mood} />
  </g>;
};

export const Scene2: React.FC<{c: Ctx}> = ({c}) => {
  const {t, lt, shot, at} = c;
  switch (shot.scene) {
    // Accroche : une main fait craquer son doigt (flèche + cadre sur l'articulation, loupe avec la bulle)
    case 'crack_hook': {
      const tc = at(shot.crackAt ?? 'craquer', 0.5);
      const bend = t < tc ? -28 * eOut(prog(t, tc - 0.45, 0.4)) : -28 * Math.max(0, 1 - (t - tc) * 4) + Math.sin((t - tc) * 30) * 4 * Math.max(0, 1 - (t - tc) * 2);
      const shake = t >= tc && t < tc + 0.25 ? Math.sin(t * 90) * 10 : 0;
      const lo = eOut(prog(t, tc + 0.5, 0.35));
      return <>
        <Svg>
          <RaysBg t={t} a="#FFE7A8" b="#FFF2CC" />
          <Hand x={480 + shake} y={1250} s={1.45} t={t} bend={bend} moods={['smile', 'smile', 'o', t > tc ? 'grit' : 'smile']} />
          {lo > 0 && <g transform={`translate(820,600) scale(${lo * 0.85})`}>
            <circle r={180} fill="#fff" stroke={K} strokeWidth={14} />
            <g transform="scale(0.32) translate(-540,-980)"><Joint t={t} gap={60} bub={110} /></g>
            <circle r={180} fill="none" stroke={K} strokeWidth={14} />
            <path d="M 120 130 L 220 240" stroke={K} strokeWidth={34} strokeLinecap="round" />
          </g>}
        </Svg>
        <Arrow x={600} y={560} t0={0.3} t={t} ang={210} />
        <Box x={560} y={450} w={190} h={260} t0={0.6} t={t} round />
        <Onomato text="CRAC !" x={300} y={480} t0={tc} t={t} rot={-10} size={130} />
      </>;
    }
    // Articulation : phases gel / pull / pop / dissolve
    case 'joint': {
      const ph = shot.phase ?? 'gel';
      let gap = 60, bub = 0, mood: any = 'happy', bm: any = 'smile';
      if (ph === 'intro') { gap = 260; bub = 100 * spring(lt - 0.3, 8); }
      if (ph === 'gel') { gap = 60 + Math.sin(t * 2) * 6; }
      if (ph === 'pull') { gap = 60 + 200 * eInOut(prog(t, at(shot.pullAt ?? 'écartent', 1), 0.5)); bm = gap > 120 ? 'o' : 'smile'; }
      if (ph === 'pop') { gap = 260; bub = 100 * spring(t - at(shot.bubAt ?? 'bulle', 0.4), 10); bm = 'o'; }
      if (ph === 'dissolve') { gap = 260 - 200 * eInOut(prog(lt, 0.3, d0(c))); bub = 100 * (1 - eInOut(prog(lt, 0.3, d0(c)))); mood = 'sad'; }
      const clac = shot.clacAt ? at(shot.clacAt, 3) : -9;
      const pa = ph === 'pull' ? eOut(prog(t, at(shot.pullAt ?? 'écartent', 1), 0.3)) : 0;
      return <>
        <Svg>
          <rect width={1080} height={1920} fill="#FFEDE6" />
          <Joint t={t} gap={gap} bub={bub} mood={mood} boneMood={bm} />
          {pa > 0 && <g opacity={pa} fill="none" stroke={C.red} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round">
            <path d={`M 900 ${700 - 60 * Math.sin(t * 6)} V ${520 - 60 * Math.sin(t * 6)} M 860 ${570 - 60 * Math.sin(t * 6)} L 900 ${520 - 60 * Math.sin(t * 6)} L 940 ${570 - 60 * Math.sin(t * 6)}`} />
            <path d={`M 900 ${1260 + 60 * Math.sin(t * 6)} V ${1440 + 60 * Math.sin(t * 6)} M 860 ${1390 + 60 * Math.sin(t * 6)} L 900 ${1440 + 60 * Math.sin(t * 6)} L 940 ${1390 + 60 * Math.sin(t * 6)}`} />
          </g>}
          {ph === 'dissolve' && <g transform="translate(860,1720)"><circle r={110} fill="#fff" stroke={K} strokeWidth={12} /><path d="M 0 0 V -80" stroke={C.red} strokeWidth={12} strokeLinecap="round" transform={`rotate(${lt * 240})`} /><circle r={12} fill={K} /></g>}
        </Svg>
        {ph === 'intro' && <Onomato text="POP !" x={820} y={780} t0={c.shot.start! + 0.45} t={t} rot={10} />}
        {ph === 'pop' && <Onomato text="BLOP !" x={830} y={760} t0={at(shot.bubAt ?? 'bulle', 0.4) + 0.15} t={t} rot={10} />}
        {clac > 0 && <Stamp text="CLAC !" x={540} y={560} t0={clac} t={t} size={170} />}
        {ph === 'dissolve' && <Stamp text="20 MIN" x={380} y={1720} t0={at(shot.stampAt ?? 'vingtaine', 1)} t={t} size={130} rot={-4} />}
      </>;
    }
    // Les os qui frottent (fausse idée) + croix
    case 'bones_rub': {
      const fx = at(shot.crossAt ?? 'faux', 2.6);
      const rub = t < fx ? Math.sin(t * 14) * 40 : 0;
      return <>
        <Svg>
          <rect width={1080} height={1920} fill="#E6F4FA" />
          <g transform={`translate(${rub},0)`}><Bone x={540} y={900} dir={1} t={t} mood={t < fx ? 'grit' : 'sad'} /></g>
          <g transform={`translate(${-rub},0)`}><Bone x={540} y={1060} dir={-1} t={t} mood={t < fx ? 'grit' : 'sad'} /></g>
          {t < fx && Array.from({length: 8}).map((_, i) => { const u = (lt * 3 + i / 8) % 1; const a = (i / 8) * Math.PI * 2; return <path key={i} d={`M ${540 + Math.cos(a) * (100 + u * 220)} ${980 + Math.sin(a) * (40 + u * 120)} l 14 -26 l 6 18 l 18 -10`} fill="none" stroke="#FFB020" strokeWidth={10} strokeLinecap="round" opacity={1 - u} />; })}
        </Svg>
        <Onomato text="SKRITCH !" x={540} y={620} t0={c.shot.start! + 0.4} t={t} rot={-6} dur={1.6} />
        <Cross x={540} y={980} t0={fx} t={t} s={1.15} />
      </>;
    }
    // IRM : machine / câble / écran
    case 'mri': {
      const ph = shot.phase ?? 'machine';
      if (ph === 'machine') {
        const slide = eInOut(prog(lt, 0.4, 1.6));
        return <>
          <Svg>
            <rect width={1080} height={1920} fill="#EAF2F6" />
            <rect x={0} y={1350} width={1080} height={570} fill="#CBD8E0" />
            <rect x={80} y={1200} width={920} height={70} rx={30} fill="#fff" stroke={K} strokeWidth={12} />
            <g transform={`translate(${720 - slide * 260},1150)`}><Hand x={0} y={0} s={0.45} t={t} /></g>
            <circle cx={540} cy={900} r={420} fill="#fff" stroke={K} strokeWidth={16} />
            <circle cx={540} cy={900} r={230} fill="#2F3A48" stroke={K} strokeWidth={14} />
            <circle cx={540} cy={900} r={330} fill="none" stroke="#DCE6EC" strokeWidth={30} />
            <rect x={430} y={1300} width={220} height={90} rx={16} fill="#2BA6A0" stroke={K} strokeWidth={10} />
            <text x={540} y={1365} textAnchor="middle" fontFamily={F.cap} fontSize={64} fill="#fff">IRM</text>
            <rect x={360} y={600} width={360} height={0} />
          </Svg>
          <Stamp text="2015" x={540} y={520} t0={at(shot.stampAt ?? '2015', 0.4)} t={t} size={150} />
        </>;
      }
      if (ph === 'cable') {
        const pull = eInOut(prog(lt, 0.3, 1.8)) * 120;
        return <>
          <Svg>
            <rect width={1080} height={1920} fill="#EAF2F6" />
            <rect x={60} y={760} width={960} height={420} rx={210} fill="rgba(160,200,230,.35)" stroke={K} strokeWidth={14} />
            <g transform="translate(330,970) rotate(90)"><Hand x={0} y={0} s={0.7} t={t} moods={['smile', 'smile', 'smile', 'o']} /></g>
            <path d={`M 700 990 H ${880 + pull}`} stroke="#555" strokeWidth={16} />
            <circle cx={690} cy={990} r={26} fill="#F3D9B0" stroke={K} strokeWidth={8} />
            <g transform={`translate(${900 + pull},990)`}><circle r={60} fill="#8B929C" stroke={K} strokeWidth={12} /><path d="M -40 0 H 40 M 0 -40 V 40" stroke={K} strokeWidth={10} transform={`rotate(${lt * 200})`} /></g>
          </Svg>
          <Onomato text="TIRE !" x={820} y={650} t0={c.shot.start! + 0.3} t={t} rot={8} dur={2.5} />
        </>;
      }
      // écran : image IRM en gris, la bulle noire apparaît pile au bruit
      const tb = at(shot.bubAt ?? 'bulle', 0.6);
      const b = 70 * spring(t - tb, 10);
      return <>
        <Svg>
          <rect width={1080} height={1920} fill="#DDE7EE" />
          <rect x={90} y={420} width={900} height={1000} rx={40} fill="#3B4048" stroke={K} strokeWidth={16} />
          <rect x={140} y={470} width={800} height={900} rx={20} fill="#0E0E0E" />
          <g filter="url(#blur)">
            <defs><filter id="blur"><feGaussianBlur stdDeviation={4} /></filter></defs>
            <rect x={460} y={470} width={160} height={380} fill="#9A9A9A" /><ellipse cx={540} cy={850} rx={130} ry={60} fill="#B5B5B5" />
            <rect x={460} y={990} width={160} height={380} fill="#9A9A9A" /><ellipse cx={540} cy={990} rx={130} ry={60} fill="#B5B5B5" />
            <ellipse cx={540} cy={920} rx={190} ry={170} fill="#6E6E6E" opacity={0.6} />
            {b > 1 && <circle cx={540} cy={920} r={b} fill="#000" />}
          </g>
          <text x={170} y={530} fontFamily={F.small} fontWeight={800} fontSize={36} fill="#7CF">IRM · DOIGT</text>
          <circle cx={900} cy={520} r={14} fill={C.red} opacity={Math.sin(t * 6) > 0 ? 1 : 0.2} />
        </Svg>
        <Box x={400} y={780} w={280} h={280} t0={tb} t={t} round />
        <Onomato text="CLAC !" x={800} y={360} t0={at(shot.clacAt ?? 'bruit', 1.8)} t={t} rot={-8} size={120} dur={2} />
      </>;
    }
    // Sacha essaie de recraquer : rien ne se passe
    case 'retry': {
      const tr = at(shot.tryAt ?? 'craquer', 0.8);
      const bend = -22 * Math.abs(Math.sin(clamp((t - tr) * 3) * Math.PI * 2));
      return <>
        <Svg>
          <RaysBg t={t} a="#DCEFE9" b="#EAF7F3" />
          <Sacha x={380} y={820} s={1.1} t={t} mood={t > tr + 0.6 ? 'flat' : 'smile'} brows={t > tr + 0.6 ? 'sad' : 'none'} look={0.8} lookY={0.4} />
          <Hand x={800} y={1430} s={0.8} t={t} bend={t > tr ? bend : 0} moods={['smile', 'smile', 'smile', 'flat']} />
        </Svg>
        <Onomato text="…" x={820} y={720} t0={tr + 0.7} t={t} rot={0} size={170} color="#fff" dur={4} />
        <Cross x={820} y={820} t0={tr + 1.1} t={t} s={0.45} />
      </>;
    }
    // Le médecin américain et ses deux mains (gauche qui craque, droite jamais)
    case 'unger': {
      const ph = shot.phase ?? 'intro';
      const crack = ph === 'crack' || ph === 'right';
      const beat = crack ? (t * 1.7) % 1 : 1;
      const bendL = crack && ph === 'crack' ? -24 * Math.max(0, Math.sin(beat * Math.PI)) : 0;
      const yrs = ph === 'crack' ? Math.round(50 * eOut(prog(t, c.shot.start! + 0.5, Math.max(0.6, at(shot.yearsAt ?? 'cinquante', 3) - c.shot.start! - 0.5)))) : ph === 'right' ? 50 : 0;
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={C.wall} />
          <rect x={0} y={1250} width={1080} height={670} fill={C.wallD} />
          <Doctor x={540} y={560} s={0.72} t={t} mood={ph === 'intro' ? 'smile' : 'smug'} />
          <Hand x={250} y={1350} s={0.72} t={t} bend={bendL} moods={['smile', 'smile', 'smile', bendL < -10 ? 'grit' : 'smile']} />
          <Hand x={830} y={1350} s={0.72} t={t} flip moods={['flat', 'flat', 'flat', 'flat']} />
          <text x={250} y={1640} textAnchor="middle" fontFamily={F.cap} fontSize={60} fill="#fff" stroke={K} strokeWidth={12} paintOrder="stroke">GAUCHE</text>
          <text x={830} y={1640} textAnchor="middle" fontFamily={F.cap} fontSize={60} fill="#fff" stroke={K} strokeWidth={12} paintOrder="stroke">DROITE</text>
          {crack && <g transform="translate(860,470)"><rect x={-150} y={-90} width={300} height={190} rx={18} fill="#fff" stroke={K} strokeWidth={12} /><rect x={-150} y={-90} width={300} height={55} rx={18} fill={C.red} stroke={K} strokeWidth={12} /><text y={75} textAnchor="middle" fontFamily={F.cap} fontSize={78} fill={K}>{yrs} ANS</text></g>}
        </Svg>
        {ph === 'crack' && [0, 1, 2, 3, 4, 5].map((i) => <Onomato key={i} text="CRAC !" x={250 + (i % 2 ? 80 : -60)} y={800 + (i % 3) * 30} t0={c.shot.start! + 0.3 + i / 1.7} t={t} rot={i % 2 ? 10 : -10} size={90} dur={0.5} />)}
        {ph === 'right' && <Box x={680} y={930} w={300} h={560} t0={at(shot.boxAt ?? 'jamais', 0.4)} t={t} />}
        {ph === 'right' && <Stamp text="JAMAIS" x={830} y={850} t0={at(shot.boxAt ?? 'jamais', 0.4) + 0.2} t={t} size={110} rot={6} />}
      </>;
    }
    // Résultat : deux mains aux rayons X, aucune arthrose
    case 'xray_hands': {
      const ck = (i: number) => eOut(prog(t, c.shot.start! + 0.5 + i * 0.4, 0.4));
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={C.navy} />
          {[0, 1].map((i) => <g key={i} style={{filter: 'drop-shadow(0 0 12px #59C8FF)'}}><Hand x={i ? 810 : 270} y={1100} s={0.66} t={t} flip={!!i} skin="rgba(89,200,255,.12)" ink={C.neon} faces={false} /></g>)}
          {[0, 1].map((i) => <g key={'c' + i} transform={`translate(${i ? 790 : 290},1480) scale(${ck(i)})`}><circle r={80} fill="#2FAE5B" stroke={K} strokeWidth={10} /><path d="M -38 2 L -10 30 L 40 -30" fill="none" stroke="#fff" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" /></g>)}
        </Svg>
        <Stamp text="0 ARTHROSE" x={540} y={560} t0={at(shot.stampAt ?? 'aucune', 0.6)} t={t} size={130} rot={-5} />
      </>;
    }
    // Trophée du prix insolite + confettis
    case 'trophy': {
      const k = spring(lt - 0.15, 8);
      return <>
        <Svg>
          <RaysBg t={t} a="#C2457E" b="#D9619A" speed={10} />
          {Array.from({length: 40}).map((_, i) => { const u = (lt * 0.35 + rnd(i)) % 1; return <rect key={i} x={rnd(i + 2) * 1080} y={-40 + u * 2000} width={22} height={34} rx={4} fill={['#FFD23F', '#7EC8F0', '#7FD18B', '#fff'][i % 4]} transform={`rotate(${lt * 200 + i * 40} ${rnd(i + 2) * 1080} ${-40 + u * 2000})`} />; })}
          <g transform={`translate(540,${980 + (1 - Math.min(k, 1)) * 600}) scale(${Math.min(1.05, k)})`}>
            <path d="M -260 -380 Q -380 -380 -360 -250 Q -340 -150 -200 -140" fill="none" stroke={K} strokeWidth={50} /><path d="M -260 -380 Q -380 -380 -360 -250 Q -340 -150 -200 -140" fill="none" stroke="#F2B624" strokeWidth={30} />
            <path d="M 260 -380 Q 380 -380 360 -250 Q 340 -150 200 -140" fill="none" stroke={K} strokeWidth={50} /><path d="M 260 -380 Q 380 -380 360 -250 Q 340 -150 200 -140" fill="none" stroke="#F2B624" strokeWidth={30} />
            <path d="M -260 -420 H 260 Q 250 -60 40 0 V 140 H -40 V 0 Q -250 -60 -260 -420 Z" fill="#FFD23F" stroke={K} strokeWidth={14} strokeLinejoin="round" />
            <rect x={-200} y={140} width={400} height={170} rx={16} fill="#5A3A28" stroke={K} strokeWidth={14} />
            <rect x={-150} y={180} width={300} height={90} rx={10} fill="#F2D27A" stroke={K} strokeWidth={8} />
            <text y={248} textAnchor="middle" fontFamily={F.cap} fontSize={64} fill={K}>IG NOBEL</text>
            <Face x={0} y={-250} s={1.05} t={t} mood="happy" blush />
          </g>
        </Svg>
        <Onomato text="INSOLITE !" x={540} y={460} t0={at(shot.insoAt ?? 'insolites', 2.5)} t={t} rot={-6} size={110} dur={3} />
      </>;
    }
    // « Arrête ! » … « c'est juste une bulle »
    case 'sacha_crack': {
      const ta = at(shot.stopAt ?? "d'arrêter", 1);
      const tb = at(shot.bubAt ?? 'bulle', 3);
      const bend = t > ta + 0.6 ? -20 * Math.max(0, Math.sin(((t - ta) * 1.6 % 1) * Math.PI)) : 0;
      const bb = 120 * spring(t - tb, 10);
      return <>
        <Svg>
          <RaysBg t={t} a="#FFE7A8" b="#FFF2CC" />
          <Sacha x={560} y={820} s={1.1} t={t} mood={t > ta + 0.5 ? 'smug' : 'smile'} look={t < ta + 0.5 ? -0.8 : 0.5} />
          <Hand x={820} y={1430} s={0.78} t={t} bend={bend} />
          {bb > 2 && <g transform="translate(860,640)"><circle r={bb} fill="rgba(255,255,255,.9)" stroke={K} strokeWidth={10} />{bb > 40 && <Face x={0} y={-15} s={bb / 140} t={t} mood="happy" blush={false} />}</g>}
        </Svg>
        {t > ta && <div style={{position: 'absolute', left: 40, top: 470, transform: `scale(${spring(t - ta, 12)}) rotate(-6deg)`, transformOrigin: '20% 100%', background: '#fff', border: `8px solid ${K}`, borderRadius: 40, padding: '18px 36px', fontFamily: F.cap, fontSize: 84, color: C.red}}>ARRÊTE !</div>}
      </>;
    }
    default: return null;
  }
};

const d0 = (c: Ctx) => Math.max(0.8, c.d - 0.6);
