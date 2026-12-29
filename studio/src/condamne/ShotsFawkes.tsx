// Épisode 11 — « Qu'est-ce que ça fait d'être pendu par les poignets » : Guy Fawkes (Londres, 1605-1606).
import React from 'react';
import {K, clamp01, ease, easeOut, lerp, pop} from './theme';
import {POSES, Toi, mixPose, walkPose} from './Toi';
import {Crowd, Person} from './People';
import {Flame} from './Sets';
import {Parchment, Quill, Waves, type SceneProps} from './Shots';
import {Bubble} from './ShotsCalas';

type Out = {el: React.ReactNode; zoom?: [number, number, number, number]; shake?: number};
type P = [number, number];
const FONTC = "'Roboto Condensed', sans-serif";
const GUY = {torso: '#4A3A2E', legs: '#2E241C'};
const RX = 540;
const RY = 720; // anneaux
const S = 1;
const FEET = RY + 720 * S; // pieds suspendus
const FLOOR = 1720;
const HEAD: P = [RX, FEET - 560 * S];
const GUARD = {robe: '#6A1A1A', hat: 'cap' as const, hatColor: '#1A1A1A'};

const lastHit = (t: number, hits: number[]) => {
  const h = hits.filter((x) => x <= t).pop();
  return h === undefined ? 9 : t - h;
};

// cachot de la Tour : mur de pierre clair, soupirail
const Wall: React.FC<{t: number; dark?: number}> = ({t, dark = 0}) => (
  <g>
    <rect width={1080} height={1920} fill="#CFC2A6" />
    <rect width={1080} height={1920} fill="url(#stones)" opacity={0.4} />
    <rect x={780} y={380} width={160} height={110} fill="#FFF2CC" />
    <path d="M780 490 L560 1720 L980 1720 L940 490Z" fill="#FFF2CC" opacity={0.15} />
    <rect y={FLOOR} width={1080} height={1920 - FLOOR} fill="#8A7C62" />
    {dark > 0 && <rect width={1080} height={1920} fill="#000" opacity={dark} />}
  </g>
);
const Rings: React.FC<{glow?: number}> = ({glow = 0}) => (
  <g>
    {[-60, 60].map((dx) => (
      <g key={dx}>
        <rect x={RX + dx - 12} y={RY - 80} width={24} height={50} fill="#4A4A50" />
        <circle cx={RX + dx * 0.95} cy={RY - 18} r={30} fill="none" stroke={glow > 0 ? K.red : '#5A5A62'} strokeWidth={12} filter={glow > 0 ? 'url(#glowS)' : undefined} />
      </g>
    ))}
  </g>
);

// toi suspendu ; drop = chute brève ; twist ; hands = 0 normal → 1 violettes ; heat épaules
const Hanging: React.FC<{t: number; mood?: any; drop?: number; twist?: number; hands?: number; heat?: number; kick?: number; lids?: number; dy?: number}> = ({t, mood = 'pain', drop = 0, twist = 0, hands = 0, heat = 0, kick = 0, lids = 0, dy = 0}) => {
  const pose = mixPose(POSES.stretch, POSES.stretch, 0) as any;
  const k = kick * Math.sin(t * 12);
  const p2 = {...pose, ftL: [pose.ftL[0] - 20 + k * 30, pose.ftL[1] - 10 - Math.abs(k) * 30], ftR: [pose.ftR[0] + 20 - k * 30, pose.ftR[1] - 10 - Math.abs(k) * 20], knL: [pose.knL[0] - 10 + k * 15, pose.knL[1]], knR: [pose.knR[0] + 10 - k * 15, pose.knR[1]]};
  return (
    <g transform={`translate(0 ${drop * 40 + dy}) rotate(${twist * 6} ${RX} ${RY})`}>
      <Toi pose={p2} x={RX} y={FEET} s={S} costume={GUY} mood={mood} look={[0, -0.8]} heatShoulders={heat} lids={lids} />
      {hands > 0 && [-1, 1].map((sd) => <circle key={sd} cx={RX + sd * 56} cy={RY} r={36} fill={hands > 0.6 ? '#7A4AA8' : '#B86A9A'} opacity={0.85} />)}
      {hands > 0.6 && [-1, 1].map((sd) => <circle key={sd} cx={RX + sd * 56} cy={RY} r={36} fill="#8A8A9A" opacity={clamp01((hands - 0.6) / 0.4) * 0.5} />)}
    </g>
  );
};
const Step: React.FC<{x?: number; y?: number; rot?: number}> = ({x = 0, y = 0, rot = 0}) => (
  <g transform={`translate(${RX - 120 + x} ${FEET + 10 + y}) rotate(${rot} 120 140)`}>
    <rect width={240} height={FLOOR - FEET - 10} fill={K.wood} stroke={K.woodDark} strokeWidth={6} />
    <line x1={0} y1={60} x2={240} y2={60} stroke={K.woodDark} strokeWidth={4} />
  </g>
);

const Barrel: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-50 -70 Q-64 0 -50 70 L50 70 Q64 0 50 -70Z" fill="#8A5A30" stroke="#4A2E1A" strokeWidth={5} />
    <path d="M-58 -36 L58 -36 M-58 36 L58 36" stroke="#3A3A3E" strokeWidth={8} />
  </g>
);

const London: React.FC<{t: number; tower?: boolean}> = ({t, tower}) => (
  <g>
    <rect width={1080} height={1920} fill="#E8D4B4" />
    <circle cx={260} cy={620} r={150} fill="#FFF0CC" />
    {tower ? (
      <g fill="#9A8A74" stroke="#5A4A3A" strokeWidth={6}>
        <rect x={260} y={820} width={560} height={480} />
        {[260, 760].map((x) => <rect key={x} x={x} y={700} width={60} height={140} />)}
        {[400, 640].map((x) => <rect key={x} x={x} y={740} width={40} height={100} />)}
        {Array.from({length: 9}).map((_, i) => <rect key={i} x={262 + i * 62} y={800} width={34} height={30} />)}
        <rect x={500} y={1120} width={80} height={180} fill="#3A2E24" />
      </g>
    ) : (
      <g fill="#A8927A" stroke="#6A5440" strokeWidth={5}>
        <rect x={100} y={980} width={880} height={320} />
        {Array.from({length: 9}).map((_, i) => <rect key={i} x={130 + i * 95} y={1010} width={30} height={90} fill="#5A4A3A" />)}
        <rect x={760} y={600} width={120} height={400} />
        <path d="M760 600 L820 520 L880 600Z" />
        <circle cx={820} cy={700} r={34} fill="#F4ECD4" />
      </g>
    )}
    <rect y={1300} width={1080} height={620} fill="#6A8A9A" />
    {Array.from({length: 6}).map((_, i) => <path key={i} d={`M0 ${1350 + i * 90} Q270 ${1340 + i * 90 + Math.sin(t * 2 + i) * 8} 540 ${1350 + i * 90} T1080 ${1350 + i * 90}`} stroke="#B8D0DA" strokeWidth={4} fill="none" opacity={0.6} />)}
  </g>
);

export const SCENES_FAWKES: Record<string, (p: SceneProps) => Out> = {
  // HOOK (clair) : suspendu par les poignets ; à chaque coup, la marche est arrachée → chute sèche, poignets rouges, cri, jambes qui battent
  gHook: ({t, d}) => {
    const hits = [0.6, 1.3, 2.2, d - 0.5];
    const dt = lastHit(t, hits);
    const n = hits.filter((x) => x <= t).length;
    const drop = dt < 0.15 ? dt / 0.15 : dt < 0.5 ? 1 - ((dt - 0.15) / 0.35) * 0.6 : 0.4;
    return {
      el: (
        <g>
          <Wall t={t} />
          <circle cx={RX} cy={RY + 120} r={380} fill="url(#heat)" opacity={dt < 0.6 ? 0.8 * (1 - dt / 0.6) + 0.15 : 0.15} />
          {n === 0 ? <Step /> : dt < 0.5 && <Step x={dt * 900} y={dt * 300} rot={dt * 80} />}
          <Rings glow={dt < 0.6 ? 1 : 0.5} />
          <g transform={`translate(${Math.sin(t * 40) * (dt < 0.5 ? 6 : 2)} 0)`}>
            <Hanging t={t} mood="pain" drop={n > 0 ? drop : 0} twist={dt < 0.8 ? Math.sin(dt * 9) : 0.2 * Math.sin(t * 2)} heat={dt < 0.6 ? 1 : 0.5} kick={n > 0 ? 1 : 0} />
          </g>
          {n > 0 && dt < 0.7 && <Waves x={HEAD[0] + 100} y={HEAD[1] + 40} t={t % 0.6} side={1} />}
          {n > 0 && dt < 0.7 && <Waves x={HEAD[0] - 100} y={HEAD[1] + 40} t={t % 0.6} side={-1} />}
          {dt < 0.08 && <rect x={-300} y={-300} width={1680} height={2520} fill={K.red} opacity={0.3} />}
        </g>
      ),
      zoom: [RX, RY + 320, 1.2, 1.2],
      shake: dt < 0.25 ? 16 : 0,
    };
  },

  londres: ({t}) => ({el: <London t={t} />, zoom: [540, 1100, 1.12, 1.0]}),

  // sous le Parlement : 36 barils, la lanterne ; faire sauter le roi
  cave: ({t, m}) => {
    const tr = m.trouve ?? 1.5;
    const bar = m.barils ?? 3.1;
    const sau = m.sauter ?? 4.9;
    const boom = t > sau - 0.1 ? clamp01((t - sau + 0.1) / 0.5) : 0;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#C8B898" />
          <rect width={1080} height={1920} fill="url(#stones)" opacity={0.35} />
          <path d="M0 520 Q540 260 1080 520 L1080 0 L0 0Z" fill="#A89878" />
          <rect y={1600} width={1080} height={320} fill="#7A6A52" />
          {Array.from({length: 3}).map((_, r) => Array.from({length: 6 - r}).map((_, c) => (
            <g key={`${r}${c}`} opacity={t > bar - 0.4 + (r * 6 + c) * 0.03 || r === 0 ? 1 : 0.85}>
              <Barrel x={580 + c * 90 + r * 45 - 120} y={1530 - r * 140} s={0.8} />
            </g>
          )))}
          <Toi pose={POSES.stand} x={260} y={1640} s={0.9} costume={GUY} mood={t > tr ? 'fear' : 'defiant'} look={[1, 0]} />
          <g transform="translate(340 1300)">
            <rect x={-24} y={-40} width={48} height={70} fill="#3A3A3E" />
            <Flame x={0} y={20} t={t} s={0.5} />
            <circle r={120} fill="#FFE8A0" opacity={0.25} />
          </g>
          {t > tr && <Person x={lerp(-100, 110, ease(clamp01((t - tr) / 0.6)))} y={1640} s={0.9} robe={GUARD.robe} hat="helmet" hatColor="#5A5A60" armR={80} />}
          {boom > 0 && (
            <g opacity={boom < 1 ? 1 : 0.9}>
              <circle cx={600} cy={1200} r={200 + boom * 700} fill="#FFB43A" opacity={0.7 * (1 - boom * 0.4)} />
              <circle cx={600} cy={1200} r={100 + boom * 400} fill="#FFF0B0" opacity={0.8 * (1 - boom * 0.5)} />
              <g transform={`translate(600 900) scale(${pop((t - sau) / 0.4) * 1.8})`}>
                <path d="M-70 30 L-80 -55 L-40 -20 L0 -70 L40 -20 L80 -55 L70 30Z" fill={K.gold} stroke="#8A6A20" strokeWidth={5} />
                <path d="M-90 -80 L90 80" stroke={K.red} strokeWidth={14} />
              </g>
            </g>
          )}
        </g>
      ),
      zoom: t > bar - 0.3 && t < sau - 0.2 ? [700, 1350, 1.2, 1.3] : [540, 1300, 1.0, 1.08],
      shake: t > sau && t < sau + 0.4 ? 18 : 0,
    };
  },

  // la Tour de Londres ; l'ordre du roi
  tour: ({t, m}) => {
    const sig = m.signe ?? 2.0;
    const dou = m.doucement ?? 3.2;
    const bout = m.bout ?? 4.6;
    if (t < sig - 0.3) return {el: <London t={t} tower />, zoom: [540, 1050, 1.0, 1.1]};
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#5A2A2A" />
          <Parchment x={540} y={1100} w={720} h={760} rot={-2} reveal={1}>
            <text x={0} y={-270} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={50} fill={K.ink}>ORDRE DU ROI</text>
            {t > dou - 0.2 && <text x={0} y={-100} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={54} fill={K.ink}>« Doucement d'abord…</text>}
            {t > bout - 0.3 && <text x={0} y={10} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={58} fill={K.red}>…jusqu'au bout. »</text>}
            <text x={160} y={210} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={46} fill={K.ink}>James R.</text>
            <circle cx={-200} cy={230} r={60} fill={K.redDeep} />
          </Parchment>
          <Quill x={720} y={1330} t={t} />
        </g>
      ),
      zoom: t > bout - 0.3 ? [540, 1050, 1.2, 1.3] : [540, 1100, 1.0, 1.1],
    };
  },

  // on attache tes poignets aux anneaux ; on retire la marche
  anneaux: ({t, m}) => {
    const ann = m.anneaux ?? 1.2;
    const ret = m.retire ?? 3.1;
    const dt = t - ret;
    return {
      el: (
        <g>
          <Wall t={t} />
          {dt < 0 ? <Step /> : dt < 0.6 && <Step x={dt * 700} y={dt * 200} rot={dt * 60} />}
          <Rings glow={t > ann && t < ann + 0.6 ? 1 : 0} />
          <Hanging t={t} mood={dt > 0 ? 'pain' : 'fear'} dy={dt < 0 ? -10 : 0} drop={dt > 0 && dt < 0.4 ? 1 - dt / 0.4 : 0} kick={dt > 0 ? 1 : 0} />
          <Person x={800} y={FLOOR} s={0.95} robe={GUARD.robe} hat={GUARD.hat} hatColor={GUARD.hatColor} armL={dt > -0.4 && dt < 0.4 ? 60 : 140} flip />
        </g>
      ),
      zoom: t < ret - 0.3 ? [RX, RY + 60, 1.5, 1.6] : [RX, RY + 450, 1.05, 1.15],
      shake: dt > 0 && dt < 0.25 ? 14 : 0,
    };
  },

  // heure 1 : tout ton poids tire sur les poignets ; le fer scie la peau
  h1: ({t, m}) => {
    const poi = m.poids ?? 0.9;
    const sci = m.scie ?? 3.1;
    return {
      el: (
        <g>
          <Wall t={t} />
          <Rings glow={t > sci ? 1 : 0} />
          <Hanging t={t} mood="pain" twist={0.2 * Math.sin(t * 1.5)} />
          {t > poi && t < sci && (
            <g stroke={K.red} strokeWidth={10} fill={K.red} filter="url(#glowS)">
              {[[RX - 70, 1200], [RX + 70, 1200], [RX, 1000]].map(([x, y], i) => {
                const k = (t * 1.2 + i * 0.3) % 1;
                return <g key={i} opacity={1 - k}><line x1={x} y1={y + k * 120} x2={x} y2={y + 80 + k * 120} /><path d={`M${x - 22} ${y + 80 + k * 120} L${x + 22} ${y + 80 + k * 120} L${x} ${y + 116 + k * 120}Z`} /></g>;
              })}
            </g>
          )}
          {t > sci && [-1, 1].map((sd) => <path key={sd} d={`M${RX + sd * 56 - 30} ${RY + 10} l60 -14`} stroke={K.red} strokeWidth={8} filter="url(#glowS)" />)}
        </g>
      ),
      zoom: t > sci - 0.2 ? [RX, RY + 20, 1.8, 1.95] : [RX, RY + 400, 1.1, 1.2],
      shake: t > sci && t < sci + 0.2 ? 8 : 0,
    };
  },

  // heure 2 : mains violettes, insensibles
  h2: ({t, m}) => {
    const vio = m.violettes ?? 1.1;
    const sens = m.sens ?? 2.2;
    const hands = t < vio - 0.4 ? 0 : t < sens ? 0.5 : 0.6 + clamp01((t - sens) / 0.6) * 0.4;
    return {
      el: (
        <g>
          <Wall t={t} />
          <Rings />
          <Hanging t={t} mood="sad" hands={hands} twist={0.15 * Math.sin(t * 1.3)} />
          {t > sens && [-1, 1].map((sd) => <text key={sd} x={RX + sd * 150} y={RY - 70} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={56} fill="#fff" stroke="#000" strokeWidth={8} paintOrder="stroke">?</text>)}
        </g>
      ),
      zoom: [RX, RY + 40, 1.75, 1.9],
    };
  },

  // heure 4 : épaules qui brûlent, respiration difficile ; décroché ; on recommence le lendemain
  h4: ({t, m}) => {
    const ep = m.epaules ?? 0.9;
    const resp = m.respiration ?? 2.4;
    const dec = m.decroche ?? 3.9;
    const rec = m.recommence ?? 5.1;
    if (t > dec - 0.1 && t < rec - 0.2) {
      const k = clamp01((t - dec + 0.1) / 0.3);
      return {
        el: (
          <g>
            <Wall t={t} />
            <Rings />
            <g transform={`translate(${RX} ${FLOOR}) rotate(${-80 * k}) translate(${-RX} ${-FLOOR})`}>
              <Toi pose={POSES.limp} x={RX} y={FLOOR} s={S} costume={GUY} mood="sad" lids={0.6} look={[0, 1]} />
            </g>
          </g>
        ),
        zoom: [RX, FLOOR - 200, 1.2, 1.3],
        shake: k < 1 && k > 0.8 ? 10 : 0,
      };
    }
    const breath = t > resp ? Math.sin(t * 2.2) : 0;
    return {
      el: (
        <g>
          <Wall t={t} />
          <Rings />
          <Hanging t={t} mood="pain" heat={t > ep ? 1 : 0.3} hands={0.7} dy={breath * -8} />
          {t > resp && t < dec && <Waves x={HEAD[0] + 90} y={HEAD[1] + 40} t={(t * 0.5) % 1} side={1} />}
          {t > rec - 0.2 && (
            <g transform={`translate(860 380) scale(${pop((t - rec + 0.2) / 0.4)})`}>
              <rect x={-110} y={-120} width={220} height={240} rx={14} fill="#F4ECDC" stroke={K.ink} strokeWidth={5} />
              <rect x={-110} y={-120} width={220} height={60} fill={K.red} />
              <text y={60} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={90} fill={K.ink}>+1</text>
            </g>
          )}
        </g>
      ),
      zoom: t > ep - 0.2 && t < resp ? [RX, RY + 140, 1.5, 1.6] : [RX, RY + 380, 1.1, 1.2],
    };
  },

  // jour 4 : tu donnes les noms ; la plume ; la main tremble ; « Guido » ; la signature aux archives
  j4: ({t, m}) => {
    const noms = m.noms ?? 1.5;
    const plu = m.plume ?? 2.4;
    const gui = m.guido ?? 5.4;
    const arch = m.archives ?? 7.4;
    if (t > gui + 0.6) {
      return {
        el: (
          <g>
            <rect width={1080} height={1920} fill="#3A2A20" />
            <Parchment x={540} y={760} w={760} h={360} rot={-1} reveal={1}>
              <text x={-320} y={-110} fontFamily={FONTC} fontWeight={700} fontSize={38} fill={K.ink}>AVANT</text>
              <text x={0} y={40} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={90} fill={K.ink}>Guido Fawkes</text>
            </Parchment>
            <Parchment x={540} y={1260} w={760} h={360} rot={1.5} reveal={1}>
              <text x={-320} y={-110} fontFamily={FONTC} fontWeight={700} fontSize={38} fill={K.red}>APRÈS</text>
              <path d="M-200 20 q10 -40 20 0 q6 30 14 -10 q12 -50 24 10 l8 -20 q14 30 26 -6 q10 -30 16 20 q8 -40 22 4" stroke={K.ink} strokeWidth={6} fill="none" />
            </Parchment>
            {t > arch - 0.3 && (
              <g transform={`translate(540 1640) scale(${pop((t - arch + 0.3) / 0.4)})`}>
                <rect x={-220} y={-60} width={440} height={100} rx={12} fill={K.night} stroke={K.red} strokeWidth={5} />
                <text y={10} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={54} fill="#fff">ARCHIVES</text>
              </g>
            )}
          </g>
        ),
        zoom: [540, 1050, 1.0, 1.1],
      };
    }
    const shake = t > plu ? Math.sin(t * 50) * 6 : 0;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#C8B898" />
          <rect x={120} y={1100} width={840} height={60} fill={K.woodDark} />
          {t < plu && (
            <g>
              <Toi pose={POSES.limp} x={380} y={1700} s={0.95} costume={GUY} mood="sad" lids={0.4} look={[1, 0]} />
              <Person x={800} y={1700} s={0.95} robe="#2A2A3A" hat="judge" hatColor="#1A1A1A" flip />
              {t > noms - 0.3 && <Bubble x={420} y={1000} t={t - noms + 0.3} text="✕ ✕ ✕ ✕" w={360} />}
            </g>
          )}
          {t >= plu && (
            <g>
              <Parchment x={540} y={1300} w={760} h={520} rot={-2} reveal={1} lines={4} />
              {t > gui - 0.2 && <text x={420} y={1480} fontFamily="Georgia, serif" fontStyle="italic" fontSize={80} fill={K.ink} transform={`rotate(${Math.sin(t * 30) * 3} 420 1480)`}>Guido</text>}
              <g transform={`translate(${shake} 0)`}>
                <path d="M700 1500 Q760 1460 860 1520 L900 1640 L760 1640Z" fill="#E0B090" />
                <Quill x={620} y={1480} t={t * 3} />
              </g>
            </g>
          )}
        </g>
      ),
      zoom: t >= plu ? [560, 1400, 1.3, 1.45] : [560, 1300, 1.0, 1.08],
    };
  },

  // janvier 1606 : la peine ; traîné sur une claie ; trois complices avant toi
  janvier: ({t, m}) => {
    const pei = m.peine ?? 1.6;
    const tr = m.traine ?? 4.2;
    const tro = m.trois ?? 5.8;
    if (t < tr - 0.3) {
      return {
        el: (
          <g>
            <rect width={1080} height={1920} fill="#4A2A24" />
            {t > pei - 0.3 && (
              <Parchment x={540} y={1050} w={720} h={520} rot={-2} reveal={1}>
                <text x={0} y={-60} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={80} fill={K.ink}>PENDU,</text>
                <text x={0} y={60} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={66} fill={K.red}>PUIS DÉCOUPÉ</text>
                <text x={0} y={150} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={66} fill={K.red}>VIVANT</text>
              </Parchment>
            )}
          </g>
        ),
        zoom: [540, 1050, 1.0, 1.12],
        shake: t > pei && t < pei + 0.2 ? 10 : 0,
      };
    }
    const k = clamp01((t - tr + 0.3) / 3);
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#DCC8A4" />
          <rect y={1500} width={1080} height={420} fill="#9A8A6E" />
          {/* potence avec les 3 complices au loin */}
          <g transform="translate(780 1500)">
            <rect x={-200} y={-620} width={20} height={620} fill={K.woodDark} />
            <rect x={-200} y={-620} width={260} height={20} fill={K.woodDark} />
            {t > tro - 0.2 && [0, 1, 2].map((i) => (
              <g key={i} opacity={clamp01((t - tro + 0.2 - i * 0.3) / 0.3)}>
                <line x1={-150 + i * 80} y1={-600} x2={-150 + i * 80} y2={-500} stroke="#C9A86A" strokeWidth={5} />
                <Person x={-150 + i * 80} y={-250} s={0.5} robe="#2A2A2A" hat="none" />
              </g>
            ))}
          </g>
          <Crowd y={1920} n={9} seed={7} t={t} />
          {/* la claie tirée par un cheval */}
          <g transform={`translate(${lerp(-200, 380, ease(k))} 1620)`}>
            <path d="M0 0 L300 -30 L320 10 L10 40Z" fill="#B8945A" stroke="#6A4A2A" strokeWidth={6} />
            {Array.from({length: 6}).map((_, i) => <line key={i} x1={20 + i * 50} y1={-10} x2={30 + i * 50} y2={30} stroke="#6A4A2A" strokeWidth={5} />)}
            <g transform="translate(40 -10) rotate(-84)">
              <Toi pose={POSES.tied} x={0} y={0} s={0.55} costume={GUY} mood="fear" look={[1, 0]} />
            </g>
            <line x1={300} y1={-20} x2={420} y2={-90} stroke="#C9A86A" strokeWidth={6} />
          </g>
        </g>
      ),
      zoom: t > tro - 0.2 ? [700, 1150, 1.2, 1.3] : [540, 1400, 1.05, 1.15],
    };
  },

  // tu montes l'échelle, on t'aide… tu sautes ; ta nuque se brise ; tu leur échappes
  echelle: ({t, m}) => {
    const ai = m.aider ?? 1.8;
    const sau = m.sautes ?? 3.0;
    const nuq = m.nuque ?? 3.7;
    const ech = m.echappes ?? 5.9;
    const climb = clamp01(t / sau);
    const fall = t > sau ? easeOut(clamp01((t - sau) / 0.35)) : 0;
    const gx = 540;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#DCC8A4" />
          <rect y={1600} width={1080} height={320} fill="#9A8A6E" />
          {/* potence + échelle */}
          <rect x={gx + 160} y={420} width={30} height={1180} fill={K.woodDark} />
          <rect x={gx - 120} y={420} width={310} height={30} fill={K.woodDark} />
          <line x1={gx - 60} y1={450} x2={gx - 60} y2={t < sau ? 760 : lerp(860, 1030, fall)} stroke="#C9A86A" strokeWidth={8} />
          <g>
            <line x1={gx - 160} y1={1600} x2={gx - 40} y2={760} stroke={K.wood} strokeWidth={14} />
            <line x1={gx - 60} y1={1600} x2={gx + 60} y2={760} stroke={K.wood} strokeWidth={14} />
            {Array.from({length: 9}).map((_, i) => <line key={i} x1={lerp(gx - 160, gx - 40, i / 9)} y1={lerp(1600, 760, i / 9)} x2={lerp(gx - 60, gx + 60, i / 9)} y2={lerp(1600, 760, i / 9)} stroke={K.wood} strokeWidth={10} />)}
          </g>
          {t < sau ? (
            <Toi pose={walkPose(t * 3)} x={lerp(gx - 140, gx - 60, climb)} y={lerp(1600, 1300, ease(climb))} s={0.8} costume={GUY} mood="sad" lids={0.4} look={[0, -1]} />
          ) : (
            <g transform={`translate(0 ${fall * 180})`}>
              <Toi pose={mixPose(POSES.stand, POSES.limp, fall)} x={gx - 60} y={1300} s={0.8} costume={GUY} mood={t > nuq ? 'sad' : 'defiant'} lids={t > nuq ? 1 : 0} look={[0, 1]} />
            </g>
          )}
          {t < sau && t > ai - 0.4 && <Person x={gx - 260} y={1600} s={0.85} robe={GUARD.robe} hat={GUARD.hat} hatColor={GUARD.hatColor} armR={70} />}
          {t > sau && t < sau + 0.12 && <rect width={1080} height={1920} fill="#fff" opacity={0.7} />}
          {t > nuq - 0.05 && t < nuq + 0.4 && <text x={gx + 120} y={900} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={120} fill={K.red} stroke="#000" strokeWidth={12} paintOrder="stroke">CRAC</text>}
          {/* le bourreau arrive avec son couteau… trop tard */}
          {t > nuq + 0.6 && <Person x={lerp(1200, 860, ease(clamp01((t - nuq - 0.6) / 0.8)))} y={1600} s={0.95} robe="#2A1A1A" hat="hood" hatColor="#1A1A1A" armL={60} flip />}
          {t > ech - 0.3 && (
            <g transform={`translate(540 900) rotate(-8) scale(${pop((t - ech + 0.3) / 0.4)})`}>
              <rect x={-250} y={-70} width={500} height={120} rx={14} fill="#000000AA" stroke={K.red} strokeWidth={10} />
              <text y={22} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={76} fill={K.red}>TROP TARD</text>
            </g>
          )}
        </g>
      ),
      zoom: t > sau - 0.2 && t < ech - 0.3 ? [gx - 40, 1300, 1.3, 1.45] : [540, 1150, 1.0, 1.08],
      shake: t > sau + 0.3 && t < sau + 0.5 ? 14 : t > nuq && t < nuq + 0.2 ? 14 : 0,
    };
  },

  // chaque 5 novembre : feux d'artifice et la poupée qui brûle
  bonfire: ({t, m}) => {
    const feu = m.feux ?? 2.9;
    const pou = m.poupee ?? 4.3;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#2A2A4A" />
          <rect width={1080} height={900} fill="#3A3A6A" opacity={0.6} />
          {t > feu - 0.4 && [0, 1, 2, 3].map((i) => {
            const k = ((t - feu + 0.4) * 0.6 + i * 0.27) % 1;
            const cx = [260, 800, 520, 900][i];
            const cy = [500, 420, 700, 800][i];
            const col = [K.gold, K.red, '#7ACBFF', '#FF8AE0'][i];
            return (
              <g key={i} opacity={1 - k}>
                {Array.from({length: 14}).map((_, j) => {
                  const a = (j / 14) * Math.PI * 2;
                  return <line key={j} x1={cx + Math.cos(a) * 40 * k} y1={cy + Math.sin(a) * 40 * k} x2={cx + Math.cos(a) * 220 * k} y2={cy + Math.sin(a) * 220 * k + k * 40} stroke={col} strokeWidth={6} strokeLinecap="round" />;
                })}
              </g>
            );
          })}
          <rect y={1500} width={1080} height={420} fill="#3A3A2E" />
          {/* bûcher + poupée */}
          <g transform="translate(540 1520)">
            {Array.from({length: 9}).map((_, i) => <Flame key={i} x={-200 + i * 50} y={0} t={t + i} s={2.4 - Math.abs(i - 4) * 0.35} />)}
            <rect x={-12} y={-560} width={24} height={500} fill={K.woodDark} />
            <g transform="translate(0 -260)">
              <Person x={0} y={0} s={0.7} robe="#6A4A2A" hat="tricorne" hatColor="#1A1A1A" armL={90} armR={90} />
              <path d="M-40 -270 q40 30 80 0" stroke="#1A1A1A" strokeWidth={8} fill="none" />
            </g>
            <circle r={420} cy={-200} fill="#FFB43A" opacity={0.18} />
          </g>
          <Crowd y={1920} n={10} seed={3} t={t} color="#0E0A10" />
          {t > pou - 0.2 && <circle cx={540} cy={1200} r={160} fill="none" stroke={K.red} strokeWidth={8} filter="url(#glowS)" opacity={clamp01((t - pou + 0.2) / 0.3)} />}
        </g>
      ),
      zoom: t > pou - 0.3 ? [540, 1250, 1.2, 1.35] : [540, 1050, 1.0, 1.08],
    };
  },
};
