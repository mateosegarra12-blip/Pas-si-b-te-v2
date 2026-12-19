// Scènes « vision » : la tache aveugle (réutilisables pour tout sujet sur l'œil et le cerveau).
import React from 'react';
import {BG, C, F} from './theme';
import {clamp, eInOut, eOut, prog, rnd, spring} from './lib';
import {Brain, Face, Sacha} from './chars';
import {Arrow, Box, Cross, Onomato, Stamp} from './ui';
import type {Ctx} from './scenes';

const K = C.ink;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>{children}</svg>;
const RaysBg: React.FC<{t: number; a: string; b: string; speed?: number}> = ({t, a, b, speed = 6}) => (
  <g><rect width={1080} height={1920} fill={a} />
    <g transform={`translate(540,900) rotate(${t * speed})`}>{Array.from({length: 18}).map((_, i) => { const a1 = (i / 18) * Math.PI * 2, a2 = a1 + Math.PI / 18; return <path key={i} d={`M 0 0 L ${Math.cos(a1) * 2200} ${Math.sin(a1) * 2200} L ${Math.cos(a2) * 2200} ${Math.sin(a2) * 2200} Z`} fill={b} />; })}</g></g>
);

// Trou noir qui tourne
export const Hole: React.FC<{x: number; y: number; r: number; t: number; fill?: number}> = ({x, y, r, t, fill = 0}) => r < 2 ? null : (
  <g transform={`translate(${x},${y})`} opacity={1 - fill}>
    <circle r={r * 1.12} fill="#5B2A86" opacity={0.35} />
    <circle r={r} fill="#0B0B12" stroke={K} strokeWidth={8} />
    <g transform={`rotate(${t * 140})`}>{[0, 1, 2, 3].map((i) => <path key={i} d={`M 0 0 Q ${r * 0.5} ${-r * 0.2} ${r * 0.85} ${r * 0.1}`} fill="none" stroke="#6E44A8" strokeWidth={7} opacity={0.8} transform={`rotate(${i * 90})`} />)}</g>
  </g>
);

// La « vision » : un paysage encadré ; trou noir optionnel, rempli par le cerveau (fill 0..1)
export const View: React.FC<{x: number; y: number; w: number; h: number; t: number; hole?: {x: number; y: number; r: number}; fill?: number; pote?: {x: number; y: number; s: number; headless?: number}; id: string}> = ({x, y, w, h, t, hole, fill = 0, pote, id}) => (
  <g transform={`translate(${x},${y})`}>
    <defs><clipPath id={id}><rect width={w} height={h} rx={34} /></clipPath></defs>
    <g clipPath={`url(#${id})`}>
      <rect width={w} height={h} fill="#8FD3F5" />
      <circle cx={w * 0.8} cy={h * 0.2} r={70} fill="#FFD23F" stroke={K} strokeWidth={8} />
      {[0, 1].map((i) => <g key={i} transform={`translate(${((i * 420 + t * 30) % (w + 300)) - 150},${110 + i * 90})`}><ellipse rx={90} ry={36} fill="#fff" /><ellipse cx={-50} cy={10} rx={60} ry={28} fill="#fff" /><ellipse cx={55} cy={8} rx={60} ry={30} fill="#fff" /></g>)}
      <path d={`M 0 ${h * 0.62} Q ${w * 0.3} ${h * 0.5} ${w * 0.6} ${h * 0.6} T ${w} ${h * 0.56} V ${h} H 0 Z`} fill="#7FCB6A" stroke={K} strokeWidth={8} />
      <path d={`M 0 ${h * 0.75} Q ${w * 0.4} ${h * 0.68} ${w} ${h * 0.78} V ${h} H 0 Z`} fill="#5FB451" />
      <g transform={`translate(${w * 0.15},${h * 0.62})`}><rect x={-14} y={-60} width={28} height={70} fill="#8E5532" stroke={K} strokeWidth={6} /><circle cy={-100} r={60} fill="#3E9E4A" stroke={K} strokeWidth={7} /></g>
      {pote && <g transform={`translate(${pote.x},${pote.y}) scale(${pote.s})`}>
        <g opacity={1 - (pote.headless ?? 0)}><Sacha x={0} y={0} s={1} t={t} mood="happy" arm="wave" /></g>
        {(pote.headless ?? 0) > 0 && <g opacity={pote.headless}><path d="M -200 520 Q -210 230 -120 200 L 120 200 Q 210 230 200 520 Z" fill={C.teal} stroke={K} strokeWidth={12} /><rect x={-42} y={150} width={84} height={60} fill={C.skin} stroke={K} strokeWidth={10} /></g>}
      </g>}
      {hole && fill > 0 && <g opacity={fill}><circle cx={hole.x} cy={hole.y} r={hole.r * (1 - fill * 0.02)} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="14 12" opacity={1 - fill} /></g>}
      {hole && <Hole x={hole.x} y={hole.y} r={hole.r * (1 - fill)} t={t} />}
    </g>
    <rect width={w} height={h} rx={34} fill="none" stroke={K} strokeWidth={14} />
  </g>
);

// Œil cartoon de face
const EyeBall: React.FC<{x: number; y: number; r: number; t: number; look?: number; lid?: number}> = ({x, y, r, t, look = 0, lid = 0}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r} fill="#fff" stroke={K} strokeWidth={14} />
    <path d={`M ${-r * 0.7} ${-r * 0.2} Q ${-r * 0.5} ${-r * 0.3} ${-r * 0.4} ${-r * 0.15}`} stroke="#F28C8C" strokeWidth={5} fill="none" />
    <g transform={`translate(${look * r * 0.3 + Math.sin(t * 1.3) * r * 0.05},${Math.cos(t) * r * 0.04})`}>
      <circle r={r * 0.48} fill="#3E95C9" stroke={K} strokeWidth={10} />
      <circle r={r * 0.24} fill="#0B0B12" />
      <circle cx={-r * 0.12} cy={-r * 0.14} r={r * 0.08} fill="#fff" />
    </g>
    {lid > 0 && <path d={`M ${-r - 10} ${-r - 10} H ${r + 10} V ${-r + 2 * r * lid} Q 0 ${-r + 2 * r * lid + 30} ${-r - 10} ${-r + 2 * r * lid} Z`} fill={C.skin} stroke={K} strokeWidth={12} />}
  </g>
);

// Personnage du XVIIe siècle (perruque bouclée) — savant ou roi
const Wigged: React.FC<{x: number; y: number; s?: number; t: number; king?: boolean; wink?: boolean; mood?: any}> = ({x, y, s = 1, t, king, wink, mood = 'smile'}) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2) * 4}) scale(${s})`}>
    <path d="M -230 560 Q -230 240 -120 210 L 120 210 Q 230 240 230 560 Z" fill={king ? '#B3263A' : '#6B4A2E'} stroke={K} strokeWidth={12} strokeLinejoin="round" />
    {king && <path d="M -200 260 Q 0 330 200 260 L 210 330 Q 0 400 -210 330 Z" fill="#fff" stroke={K} strokeWidth={10} />}
    {king && [-140, -70, 0, 70, 140].map((xx) => <circle key={xx} cx={xx} cy={320 + Math.abs(xx) * -0.1} r={8} fill={K} />)}
    <path d="M -50 210 Q 0 300 50 210 L 40 330 Q 0 350 -40 330 Z" fill="#fff" stroke={K} strokeWidth={9} />
    {Array.from({length: 14}).map((_, i) => { const a = Math.PI * (0.05 + i / 13 * 0.9); return <circle key={i} cx={Math.cos(a) * -190} cy={-40 + Math.sin(a) * 120 + (i % 2) * 20} r={62} fill={king ? '#2B1D14' : '#8A5A35'} stroke={K} strokeWidth={9} />; })}
    <ellipse cx={0} cy={0} rx={140} ry={160} fill={C.skin} stroke={K} strokeWidth={12} />
    <path d="M -150 -40 Q -160 -190 0 -200 Q 160 -190 150 -40 Q 120 -130 0 -140 Q -120 -130 -150 -40 Z" fill={king ? '#2B1D14' : '#8A5A35'} stroke={K} strokeWidth={10} />
    <g style={{color: C.skin}}><Face x={0} y={10} s={1.05} t={t} mood={mood} wink={wink} /></g>
    {king && <path d="M -70 62 Q -35 50 0 60 Q 35 50 70 62" fill="none" stroke="#2B1D14" strokeWidth={10} strokeLinecap="round" />}
    {king && <g transform="translate(0,-200)"><path d="M -110 40 L -120 -60 L -60 -10 L 0 -80 L 60 -10 L 120 -60 L 110 40 Z" fill="#FFD23F" stroke={K} strokeWidth={10} strokeLinejoin="round" />{[-80, 0, 80].map((xx) => <circle key={xx} cx={xx} cy={10} r={12} fill={C.red} stroke={K} strokeWidth={5} />)}</g>}
  </g>
);

export const Scene3: React.FC<{c: Ctx}> = ({c}) => {
  const {t, lt, shot, at} = c;
  switch (shot.scene) {
    // Accroche (et reprise) : ta vision, avec un trou noir que le cerveau rebouche
    case 'vision_hook': {
      const reprise = shot.phase === 'reprise', hook = !shot.phase;
      const tm = at(shot.lieAt ?? 'ment', 3.5);
      const fill = reprise ? 0.5 + 0.35 * Math.sin(lt * 2.5) * 0.5 + 0.2 * eInOut(prog(lt, 0, 3)) : eInOut(prog(t, tm, 1.0));
      const bk = spring(t - (reprise ? c.shot.start! + 0.3 : tm - 0.3), 10);
      const nose = 0.3 + 0.7 * clamp((t - tm) * 1.5);
      return <>
        <Svg>
          <RaysBg t={t} a={BG.world[0]} b={BG.world[1]} />
          <View id="vh" x={70} y={360} w={940} h={760} t={t} hole={{x: 600, y: 360, r: 150 + Math.sin(t * 3) * 8}} fill={clamp(fill)} />
          {bk > 0 && <g transform={`translate(230,${1300 - 40 * Math.sin(t * 3)}) scale(${0.5 * Math.min(1, bk)})`}><Brain x={0} y={0} t={t} mood="smug" nose={nose} look={0.6} /></g>}
          {reprise && <g transform="translate(560,1270)"><rect x={-200} y={-34} width={420} height={68} rx={34} fill="#fff" stroke={K} strokeWidth={10} /><rect x={-190} y={-24} width={400 * ((lt * 0.4) % 1)} height={48} rx={24} fill="#2FAE5B" /></g>}
        </Svg>
        {hook && <Arrow x={470} y={520} t0={0.25} t={t} ang={200} />}
        {hook && <Box x={470} y={540} w={360} h={360} t0={0.55} t={t} />}
        {hook && <Onomato text="ZWOUP !" x={820} y={430} t0={0.15} t={t} rot={10} dur={1.4} />}
        {reprise && <Onomato text="EN COURS…" x={720} y={1180} t0={c.shot.start! + 0.6} t={t} rot={-4} size={70} color="#fff" dur={9} />}
      </>;
    }
    // Le téléphone et le compte à rebours de 30 s
    case 'phone_timer': {
      const k = spring(lt, 10);
      const n = Math.max(0, 30 - Math.floor(lt * 4));
      return <>
        <Svg>
          <RaysBg t={t} a={BG.world[0]} b={BG.world[1]} />
          <g transform={`translate(540,${960 + (1 - Math.min(k, 1)) * 500}) rotate(${Math.sin(t * 3) * 3})`}>
            <rect x={-260} y={-480} width={520} height={960} rx={70} fill="#222" stroke={K} strokeWidth={14} />
            <rect x={-230} y={-440} width={460} height={880} rx={44} fill="#fff" />
            <path d="M -170 -20 H -110 M -140 -50 V 10" stroke={K} strokeWidth={14} strokeLinecap="round" />
            <circle cx={150} cy={-20} r={24} fill={K} />
            <rect x={-60} y={-470} width={120} height={22} rx={11} fill="#444" />
          </g>
          <g transform="translate(800,560)"><circle r={130} fill="#fff" stroke={K} strokeWidth={14} /><circle r={100} fill="none" stroke={C.red} strokeWidth={22} strokeDasharray={628} strokeDashoffset={628 * (1 - n / 30)} transform="rotate(-90)" /><text y={36} textAnchor="middle" fontFamily={F.cap} fontSize={100} fill={K}>{n}</text></g>
        </Svg>
        <Onomato text="LA PREUVE" x={330} y={520} t0={c.shot.start! + 0.6} t={t} rot={-8} size={96} dur={3} />
      </>;
    }
    // L'œil-caméra (fausse idée) + croix
    case 'eye_camera': {
      const fx = at(shot.crossAt ?? 'faux', 2.5);
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.science} />
          <g transform={`translate(540,${900 + Math.sin(t * 2) * 10})`}>
            <rect x={-330} y={-230} width={560} height={460} rx={50} fill="#5A6270" stroke={K} strokeWidth={14} />
            <rect x={-250} y={-300} width={180} height={80} rx={20} fill="#5A6270" stroke={K} strokeWidth={12} />
            <rect x={230} y={-130} width={160} height={260} rx={20} fill="#454C57" stroke={K} strokeWidth={12} />
            <EyeBall x={-50} y={0} r={170} t={t} look={0.8} />
            <circle cx={170} cy={-170} r={22} fill={C.red} opacity={Math.sin(t * 8) > 0 ? 1 : 0.3} />
            <text x={110} y={-158} fontFamily={F.cap} fontSize={40} fill="#fff" textAnchor="end">REC</text>
          </g>
          {t < fx && Array.from({length: 4}).map((_, i) => { const u = (lt * 0.8 + i / 4) % 1; return <g key={i} transform={`translate(${1100 - u * 1300},${1320})`}><rect x={-90} y={-70} width={180} height={140} fill="#2B2B2B" stroke={K} strokeWidth={8} /><rect x={-70} y={-50} width={140} height={100} fill="#8FD3F5" /><rect x={-70} y={10} width={140} height={40} fill="#7FCB6A" /></g>; })}
        </Svg>
        <Cross x={540} y={900} t0={fx} t={t} s={1.2} />
      </>;
    }
    // Œil en coupe : phase cable (le nerf part vers le cerveau) / spot (aucun capteur)
    case 'eye_section': {
      const spot = shot.phase === 'spot';
      const cx = 470, cy = 980, R = 330;
      const disc = {x: cx + R * 0.93, y: cy + R * 0.36};
      const z = spot ? 1 + 0.5 * eInOut(prog(lt, 0.2, 1.2)) : 1;
      const glow = (lt * 0.8) % 1;
      const zero = at(shot.zeroAt ?? 'zéro', 3);
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.inside} />
          <g transform={`translate(${disc.x},${disc.y}) scale(${z}) translate(${-disc.x},${-disc.y})`}>
            {/* rayons de lumière qui entrent */}
            {[-60, 0, 60].map((d, i) => <path key={i} d={`M 0 ${cy + d - 40} L ${cx - R + 30} ${cy + d * 0.6} L ${cx + R - 30} ${cy - d * 0.9}`} fill="none" stroke="#FFD23F" strokeWidth={10} strokeDasharray="30 20" strokeDashoffset={-lt * 120} opacity={0.9} />)}
            {/* câble (nerf optique) vers le cerveau */}
            <path d={`M ${disc.x} ${disc.y} C ${disc.x + 160} ${disc.y + 40} 1000 700 900 420`} fill="none" stroke={K} strokeWidth={84} strokeLinecap="round" />
            <path d={`M ${disc.x} ${disc.y} C ${disc.x + 160} ${disc.y + 40} 1000 700 900 420`} fill="none" stroke="#F5C542" strokeWidth={60} strokeLinecap="round" />
            <path d={`M ${disc.x} ${disc.y} C ${disc.x + 160} ${disc.y + 40} 1000 700 900 420`} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeDasharray="40 900" strokeDashoffset={-glow * 940} opacity={0.9} />
            <circle cx={cx} cy={cy} r={R} fill="#fff" stroke={K} strokeWidth={16} />
            <circle cx={cx} cy={cy} r={R - 30} fill="#FBE3D8" />
            <path d={`M ${cx - R + 10} ${cy - 120} Q ${cx - R - 70} ${cy} ${cx - R + 10} ${cy + 120}`} fill="#CDEBFA" stroke={K} strokeWidth={12} />
            <ellipse cx={cx - R + 90} cy={cy} rx={40} ry={100} fill="#E8F6FD" stroke={K} strokeWidth={10} />
            {/* capteurs le long de la rétine, aucun sur la sortie du nerf */}
            {Array.from({length: 26}).map((_, i) => {
              const a = -1.25 + i * 0.1; if (Math.abs(a - 0.37) < 0.16) return null;
              const px = cx + (R - 34) * Math.cos(a), py = cy + (R - 34) * Math.sin(a);
              return <g key={i} transform={`translate(${px},${py}) rotate(${(a * 180) / Math.PI + 90})`}><rect x={-9} y={0} width={18} height={44} rx={9} fill="#F28C8C" stroke={K} strokeWidth={5} /><circle cy={4} r={3} fill={K} /></g>;
            })}
            <circle cx={disc.x - 18} cy={disc.y - 6} r={34} fill="#F5C542" stroke={K} strokeWidth={8} />
            <g transform="translate(900,360) scale(0.36)"><Brain x={0} y={0} t={t} mood="smile" /></g>
          </g>
        </Svg>
        {spot && <Arrow x={760} y={1200} t0={at(shot.arrowAt ?? 'aucun', 1)} t={t} ang={-130} len={220} />}
        {spot && <Stamp text="ZÉRO" x={380} y={760} t0={zero} t={t} size={170} rot={-6} />}
        {!spot && <Onomato text="BZZ" x={860} y={720} t0={c.shot.start! + 0.6} t={t} rot={8} size={90} dur={3} />}
      </>;
    }
    // Le trou efface la tête du pote
    case 'vision_hole': {
      const te = at(shot.eraseAt ?? 'effacer', 2.5);
      const mv = eInOut(prog(t, te - 0.6, 0.7));
      const hx = 250 + 280 * mv, hy = 220 + 90 * mv;
      const headless = clamp((t - te) * 3);
      return <>
        <Svg>
          <RaysBg t={t} a={BG.world[0]} b={BG.world[1]} />
          <View id="vp" x={70} y={360} w={940} h={900} t={t} hole={{x: hx, y: hy, r: 120}} pote={{x: 530, y: 360, s: 0.62, headless}} />
        </Svg>
        {!shot.stamp && <Onomato text="POUF !" x={820} y={470} t0={te + 0.25} t={t} rot={10} />}
        <Stamp text={shot.stamp ?? '2 M'} x={shot.stamp ? 540 : 230} y={1180} t0={at(shot.stampAt ?? 'mètres', 3.5)} t={t} size={shot.stamp ? 130 : 110} rot={-6} />
      </>;
    }
    // Le cerveau fait un copier-coller (Photoshop) ; phase 2 : 24 h/24 + l'autre œil
    case 'photoshop': {
      const p2 = shot.phase === 'nonstop';
      const fill = p2 ? 0.35 + 0.3 * Math.sin(lt * 3) : eInOut(prog(t, at(shot.copyAt ?? 'copier-coller', 1), 1.6));
      const eye2 = p2 && shot.eye !== false ? spring(t - at(shot.eyeAt ?? 'autre', 2.5), 10) : 0;
      return <>
        <Svg>
          <rect width={1080} height={1920} fill={BG.inside} />
          <rect x={60} y={360} width={960} height={820} rx={30} fill="#2E3440" stroke={K} strokeWidth={14} />
          <rect x={60} y={360} width={960} height={70} rx={30} fill="#3B4252" stroke={K} strokeWidth={14} />
          {['#E8433F', '#FFD23F', '#2FAE5B'].map((col, i) => <circle key={i} cx={110 + i * 50} cy={395} r={16} fill={col} />)}
          <text x={540} y={410} textAnchor="middle" fontFamily={F.small} fontWeight={800} fontSize={34} fill="#cfd6e0">VISION.PSD</text>
          <View id="vps" x={110} y={460} w={860} h={680} t={t} hole={{x: 430, y: 330, r: 140}} fill={clamp(fill)} />
          {!p2 && <g transform={`translate(${540 + Math.sin(t * 6) * 70},${790 + Math.cos(t * 5) * 50})`}><path d="M 0 0 L 0 110 L 28 84 L 50 130 L 72 120 L 50 76 L 88 74 Z" fill="#fff" stroke={K} strokeWidth={9} strokeLinejoin="round" /></g>}
          <g transform={`translate(870,1660) scale(0.42)`}><Brain x={0} y={0} t={t} mood={p2 ? 'grit' : 'smug'} look={-0.6} /></g>
          {p2 && <g transform="translate(210,1680)"><circle r={110} fill="#fff" stroke={K} strokeWidth={12} /><path d="M 0 0 V -80" stroke={K} strokeWidth={12} strokeLinecap="round" transform={`rotate(${lt * 720})`} /><path d="M 0 0 V -55" stroke={C.red} strokeWidth={12} strokeLinecap="round" transform={`rotate(${lt * 60})`} /><circle r={12} fill={K} /></g>}
          {eye2 > 0 && <g transform={`translate(540,800) scale(${eye2 * 0.9})`}><EyeBall x={0} y={0} r={150} t={t} look={-0.5} /></g>}
        </Svg>
        {!p2 && <Onomato text="CTRL+C CTRL+V" x={540} y={1300} t0={at(shot.copyAt ?? 'copier-coller', 1) + 0.2} t={t} rot={-5} size={82} dur={3} />}
        {p2 && shot.stampAt !== false && <Stamp text="24 H / 24" x={540} y={1270} t0={at(shot.stampAt ?? 'vingt-quatre', 1)} t={t} size={120} rot={-4} />}
      </>;
    }
    // LE TEST : écran fixe (sinon ça ne marche pas) — croix à gauche, point à droite
    case 'blind_test': {
      return <>
        <Svg>
          <rect width={1080} height={1920} fill="#fff" />
          <path d="M 110 900 H 230 M 170 840 V 960" stroke={K} strokeWidth={24} strokeLinecap="round" />
          <circle cx={930} cy={900} r={46} fill={K} />
          <g transform="translate(540,640)">
            {t < at(shot.closeAt ?? 'ferme', 0.5) ? <EyeBall x={-110} y={0} r={70} t={t} /> : <path d="M -180 0 Q -110 50 -40 0" fill="none" stroke={K} strokeWidth={14} strokeLinecap="round" />}
            <EyeBall x={110} y={0} r={70} t={t} look={-1} />
          </g>
        </Svg>
        <Onomato text="ENCORE !" x={540} y={1180} t0={at('encore', 7)} t={t} rot={-6} size={100} dur={0.7} />
        <Onomato text="ENCORE !" x={560} y={1200} t0={at('encore,', 7.7) + 0.7} t={t} rot={6} size={110} dur={0.7} />
        <Onomato text="DISPARU ?" x={540} y={1180} t0={at(shot.goneAt ?? 'disparaît', 9)} t={t} rot={-4} size={110} dur={3} />
      </>;
    }
    // Edme Mariotte, 1668
    case 'savant': {
      return <>
        <Svg>
          <rect width={1080} height={1920} fill="#F3E3C3" />
          <rect x={0} y={1280} width={1080} height={640} fill="#8E5532" />
          <g transform="translate(760,520)"><rect x={-150} y={-190} width={300} height={380} fill="#BFE6F7" stroke={K} strokeWidth={14} /><path d="M 0 -190 V 190 M -150 0 H 150" stroke={K} strokeWidth={12} /></g>
          <Wigged x={470} y={860} s={1.05} t={t} wink={Math.sin(t * 1.5) > 0.3} mood="o" />
        </Svg>
        <Stamp text="1668" x={800} y={1180} t0={at(shot.stampAt ?? '1668', 2.5)} t={t} size={150} />
        <Onomato text="FRANCE" x={250} y={420} t0={at('Français', 1.2)} t={t} rot={8} size={80} color="#fff" dur={3} />
      </>;
    }
    // Charles II « décapite » ses courtisans en fermant un œil
    case 'king': {
      const td = at(shot.cutAt ?? 'décapiter', 2.5);
      return <>
        <Svg>
          <rect width={1080} height={1920} fill="#EBD9F2" />
          <rect x={0} y={1300} width={1080} height={620} fill="#B98FCB" />
          {[0, 1, 2].map((i) => {
            const gone = shot.phase === 'intro' ? 0 : clamp((t - td - i * 0.45) * 4);
            const x = 200 + i * 340, col = ['#3E95C9', '#2FAE5B', '#E0A92B'][i];
            return <g key={i} transform={`translate(${x},${1080 + Math.sin(t * 3 + i) * 6}) scale(0.55)`}>
              <path d="M -170 520 Q -170 230 -100 200 L 100 200 Q 170 230 170 520 Z" fill={col} stroke={K} strokeWidth={14} />
              <rect x={-36} y={150} width={72} height={60} fill={C.skin} stroke={K} strokeWidth={10} />
              <g opacity={1 - gone}><ellipse cx={0} cy={20} rx={120} ry={140} fill={C.skin} stroke={K} strokeWidth={12} /><path d="M -120 -10 Q -130 -130 0 -140 Q 130 -130 120 -10 Q 90 -80 0 -90 Q -90 -80 -120 -10 Z" fill="#E8E0D0" stroke={K} strokeWidth={10} /><g style={{color: C.skin}}><Face x={0} y={30} s={0.9} t={t} mood="o" seed={i} /></g></g>
              {gone > 0 && <text y={60} textAnchor="middle" fontFamily={F.cap} fontSize={140} fill={K} opacity={gone}>?</text>}
            </g>;
          })}
          <Wigged x={540} y={560} s={0.82} t={t} king wink={shot.phase !== 'intro' && t > td - 0.4} mood="smug" />
        </Svg>
        {shot.phase !== 'intro' && <Onomato text="COUIC !" x={820} y={930} t0={td + 0.2} t={t} rot={10} size={100} dur={2.5} />}
      </>;
    }
    default: return null;
  }
};
