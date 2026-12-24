// Épisode 07 — « Qu'est-ce que ça fait d'être enchaîné au fond d'une cage » : les cages à tigres (Côn Sơn, 1969).
import React from 'react';
import {K, clamp01, ease, easeOut, lerp, pop} from './theme';
import {POSES, Toi, mixPose, walkPose} from './Toi';
import {Crowd, Person} from './People';
import {Parchment, Waves, type SceneProps} from './Shots';
import {Bubble} from './ShotsCalas';

type Out = {el: React.ReactNode; zoom?: [number, number, number, number]; shake?: number};
const PRIS = {torso: '#3A3A34', legs: '#2A2A24'};
const FONTC = "'Roboto Condensed', sans-serif";
const GUARD = {robe: '#4A5A3A', hat: 'helmet' as const, hatColor: '#3A4A2A'};
// cage vue en coupe : fosse entre x 240 et 840, sol à 1640, barreaux à 760, passerelle à 720
const FX0 = 240;
const FX1 = 840;
const FLOOR = 1640;
const BARS = 760;
const PX = 540; // position du prisonnier
const PS = 1.0;
const PHEAD: [number, number] = [PX, FLOOR - 400 * PS];

// bond vers les barreaux (pieds restés enchaînés au sol)
const REACH = {
  head: [0, -585] as [number, number], neck: [0, -515] as [number, number], tilt: -6,
  shL: [-60, -492] as [number, number], shR: [60, -492] as [number, number], elL: [-90, -610] as [number, number], elR: [90, -610] as [number, number], haL: [-70, -730] as [number, number], haR: [70, -730] as [number, number],
  hipL: [-34, -270] as [number, number], hipR: [34, -270] as [number, number], knL: [-100, -150] as [number, number], knR: [100, -150] as [number, number], ftL: [-120, -10] as [number, number], ftR: [120, -10] as [number, number],
};
// plié, mains sur le visage (après la chaux)
const COVER = {
  head: [0, -380] as [number, number], neck: [0, -318] as [number, number], tilt: 18,
  shL: [-58, -300] as [number, number], shR: [58, -300] as [number, number], elL: [-110, -250] as [number, number], elR: [110, -250] as [number, number], haL: [-26, -380] as [number, number], haR: [26, -380] as [number, number],
  hipL: [-34, -110] as [number, number], hipR: [34, -110] as [number, number], knL: [-90, -150] as [number, number], knR: [90, -150] as [number, number], ftL: [-120, -10] as [number, number], ftR: [120, -10] as [number, number],
};

const lastHit = (t: number, hits: number[]) => {
  const h = hits.filter((x) => x <= t).pop();
  return h === undefined ? 9 : t - h;
};

// la cage en coupe (murs de pierre, barreaux, passerelle, lumière qui tombe)
const Cage: React.FC<{t: number; light?: number; mates?: number; children?: React.ReactNode; guards?: number[]}> = ({t, light = 1, mates = 0, children, guards = []}) => (
  <g>
    <rect width={1080} height={1920} fill="#3A3026" />
    {/* lumière du dehors au-dessus */}
    <rect width={1080} height={BARS} fill="#D8C08A" />
    <rect width={1080} height={BARS} fill="url(#topFade)" opacity={0.5} />
    {/* murs de pierre */}
    <rect x={0} y={BARS} width={FX0} height={1920 - BARS} fill="url(#stones)" />
    <rect x={FX1} y={BARS} width={1080 - FX1} height={1920 - BARS} fill="url(#stones)" />
    <rect x={FX0} y={BARS} width={FX1 - FX0} height={FLOOR - BARS} fill="#5A4E40" />
    <rect x={FX0} y={BARS} width={FX1 - FX0} height={FLOOR - BARS} fill="url(#stones)" opacity={0.35} />
    <rect x={0} y={FLOOR} width={1080} height={1920 - FLOOR} fill="#2A241C" />
    {/* rayons de lumière à travers les barreaux */}
    <g opacity={0.22 * light}>
      {Array.from({length: 6}).map((_, i) => (
        <path key={i} d={`M${FX0 + 20 + i * 100} ${BARS} L${FX0 + 60 + i * 100} ${BARS} L${FX0 + 120 + i * 100} ${FLOOR} L${FX0 + 60 + i * 100} ${FLOOR}Z`} fill="#FFF2C0" />
      ))}
    </g>
    {/* barre de fer au sol */}
    <rect x={FX0 + 10} y={FLOOR - 26} width={FX1 - FX0 - 20} height={16} rx={8} fill="#5A5A60" stroke="#2A2A2E" strokeWidth={4} />
    {/* codétenus */}
    {Array.from({length: mates}).map((_, i) => (
      <g key={i} opacity={0.75} transform={`translate(${[300, 420, 680, 790][i]} ${FLOOR}) scale(${[0.62, 0.66, 0.66, 0.62][i]})`}>
        <Toi pose={POSES.sitFloor} x={0} y={0} s={1} costume={{torso: '#4A443A', legs: '#3A342C'}} mood="sad" look={[i < 2 ? 1 : -1, 0.3]} />
      </g>
    ))}
    {children}
    {/* barreaux (vus en coupe) + passerelle */}
    {Array.from({length: 14}).map((_, i) => <circle key={i} cx={FX0 + 20 + i * 44} cy={BARS} r={10} fill="#3A3A40" stroke="#1A1A1E" strokeWidth={3} />)}
    <rect x={0} y={BARS - 50} width={FX0 - 10} height={36} fill={K.woodDark} />
    <rect x={FX1 + 10} y={BARS - 50} width={1080 - FX1} height={36} fill={K.woodDark} />
    <rect x={0} y={BARS - 50} width={1080} height={10} fill="#2A1A10" opacity={0.7} />
    {guards.map((gx, i) => <Person key={i} x={gx} y={BARS - 50} s={0.62} robe={GUARD.robe} hat={GUARD.hat} hatColor={GUARD.hatColor} armR={20} flip={gx > 540} lean={gx > 540 ? -8 : 8} />)}
  </g>
);

// toi, assis au sol, chevilles enchaînées
const Prisoner: React.FC<{t: number; mood?: any; lids?: number; heat?: number; slump?: number; pose?: any; look?: [number, number]; thin?: number}> = ({t, mood = 'fear', lids = 0, heat = 0, slump = 0, pose, look = [0, -0.6], thin = 0}) => {
  const p = pose ?? mixPose(POSES.sitFloor, POSES.sitFloor, 0);
  return (
    <g>
      <g transform={`translate(${PX} 0) scale(${1 - thin * 0.12} 1) translate(${-PX} 0) rotate(${slump * 14} ${PX} ${FLOOR})`}>
        <Toi pose={p} x={PX} y={FLOOR} s={PS} costume={PRIS} mood={mood} lids={lids} look={look} heatShoulders={heat} />
      </g>
      {/* fers aux chevilles */}
      {[-1, 1].map((sd) => <rect key={sd} x={PX + sd * 120 * PS - 22} y={FLOOR - 34} width={44} height={26} rx={8} fill="none" stroke="#8A8A92" strokeWidth={8} />)}
    </g>
  );
};

const LimeCloud: React.FC<{dt: number; x?: number; y?: number}> = ({dt, x = PX, y = PHEAD[1]}) => {
  if (dt < 0 || dt > 1.6) return null;
  const k = easeOut(dt / 0.8);
  return (
    <g opacity={1 - clamp01((dt - 0.8) / 0.8)}>
      <path d={`M${x + 120} ${BARS - 20} Q${x + 60} ${lerp(BARS, y, k)} ${x} ${lerp(BARS, y, k)}`} stroke="#F4F2EA" strokeWidth={60} fill="none" opacity={0.6} filter="url(#blur6)" />
      {Array.from({length: 14}).map((_, i) => (
        <circle key={i} cx={x + Math.sin(i * 2.1) * 160 * k} cy={y + Math.cos(i * 1.7) * 120 * k} r={40 + (i % 4) * 20} fill="#F8F6EE" opacity={0.75} filter="url(#blur6)" />
      ))}
    </g>
  );
};

const Island: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#sunset)" />
    <circle cx={700} cy={1000} r={340} fill="url(#sunGlow)" />
    <path d="M0 1120 Q200 900 420 1010 Q600 860 820 980 Q960 920 1080 1000 L1080 1200 L0 1200Z" fill="#2A3A2A" />
    {/* murs de la prison */}
    <rect x={160} y={1080} width={760} height={140} fill="#C8B8A0" stroke="#5A4A3A" strokeWidth={6} />
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={190 + i * 92} y={1110} width={34} height={50} fill="#3A2E24" />)}
    <rect x={480} y={980} width={60} height={120} fill="#C8B8A0" stroke="#5A4A3A" strokeWidth={6} />
    <rect y={1200} width={1080} height={720} fill="#2A4A5A" />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M0 ${1240 + i * 70} Q270 ${1230 + i * 70 + Math.sin(t * 2 + i) * 8} 540 ${1240 + i * 70} T1080 ${1240 + i * 70}`} stroke="#E8B080" strokeWidth={3} fill="none" opacity={0.5 - i * 0.05} />)}
    {/* palmiers */}
    {[90, 980].map((x, i) => (
      <g key={i} transform={`translate(${x} 1200) rotate(${Math.sin(t * 1.4 + i) * 2})`}>
        <path d="M0 0 Q14 -200 -10 -420" stroke="#2A1E14" strokeWidth={24} fill="none" />
        {[-60, -20, 20, 60, 100, 140].map((a) => <path key={a} d={`M-10 -420 q${80 * Math.cos((a * Math.PI) / 180)} ${-40} ${170 * Math.cos((a * Math.PI) / 180)} ${60 + 40 * Math.sin((a * Math.PI) / 180)}`} stroke="#1E3A1E" strokeWidth={22} fill="none" strokeLinecap="round" />)}
      </g>
    ))}
    <rect width={1080} height={700} fill="url(#topFade)" />
  </g>
);

const Yard: React.FC<{t: number; door?: number}> = ({t, door = 0}) => (
  <g>
    <rect width={1080} height={1920} fill="#E8D8B0" />
    <rect y={0} width={1080} height={700} fill="url(#topFade)" opacity={0.5} />
    <rect x={60} y={700} width={960} height={860} fill="#C8B8A0" stroke="#6A5A48" strokeWidth={8} />
    <rect x={400} y={1080} width={280} height={480} fill="#2A2018" />
    <rect x={400} y={1080} width={280 * (1 - door)} height={480} fill="#6A5A48" stroke="#3A2E24" strokeWidth={6} />
    {door > 0 && <rect x={400 + 280 * (1 - door)} y={1080} width={280 * door} height={480} fill="#0E0A08" />}
    <rect y={1560} width={1080} height={360} fill="#B8A888" />
  </g>
);

export const SCENES_TIG: Record<string, (p: SceneProps) => Out> = {
  // HOOK (clair) : le perso se débat. Il bondit vers les barreaux, les chaînes le retiennent, il prend la chaux en plein visage,
  // se plie en hurlant, retente, et reprend un jet. Action du perso à chaque coup, pas seulement des zooms.
  tHook: ({t, d}) => {
    const hits = [0.85, 1.4, d - 0.7];
    const dt = lastHit(t, hits);
    const nHit = hits.filter((x) => x <= t).length;
    // phase 1 : bond vers le haut (0 → 0.3) puis tiré en bas par les chaînes (0.55 → 0.8)
    const up1 = t < 0.85 ? easeOut(clamp01(t / 0.25)) * (1 - ease(clamp01((t - 0.55) / 0.25)) * 0.55) : 0;
    // phase 3 : retente d'attraper les barreaux entre le 2e et le 3e coup
    const up2 = t > 2 && t < d - 0.7 ? ease(clamp01((t - 2) / 0.9)) : 0;
    const up = Math.max(up1, up2 * 0.9);
    const cover = nHit > 0 ? Math.max(0, 1 - clamp01((dt - 0.5) / 0.5)) * (1 - up2) : 0; // mains sur le visage après un jet
    let pose = mixPose(POSES.sitFloor, REACH, up);
    pose = mixPose(pose, COVER, cover * (1 - up));
    const tremble = (nHit > 0 && dt < 1 ? 7 : 3) * Math.sin(t * 47);
    const recoil = dt < 0.5 && nHit > 0 ? (1 - dt / 0.5) * -16 : 0;
    const taut = up > 0.4;
    return {
      el: (
        <Cage t={t} light={1.3} mates={2} guards={[880]}>
          {/* halo rouge de douleur qui pulse à chaque coup */}
          <circle cx={PX} cy={FLOOR - 300} r={360} fill="url(#heat)" opacity={dt < 0.6 ? 0.9 * (1 - dt / 0.6) + 0.25 : 0.25 + 0.1 * Math.sin(t * 9)} />
          <g transform={`translate(${tremble} 0) rotate(${recoil} ${PX} ${FLOOR})`}>
            <Toi pose={pose} x={PX} y={FLOOR} s={PS} costume={PRIS} mood="pain" look={up > 0.3 ? [0, -1] : [0.2, 0.4]} heatShoulders={dt < 0.8 ? 1 : 0.5} />
          </g>
          {/* fers + chaînes tendues vers la barre quand il tire */}
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <rect x={PX + sd * 120 - 22} y={FLOOR - 34} width={44} height={26} rx={8} fill="none" stroke={taut ? K.red : '#8A8A92'} strokeWidth={9} filter={taut ? 'url(#glowS)' : undefined} />
              {taut && Array.from({length: 5}).map((_, k) => <line key={k} x1={PX + sd * 120} y1={FLOOR - 30} x2={PX + sd * 120 + Math.sin(t * 60 + k * 2) * 40} y2={FLOOR - 30 - 20 - k * 12} stroke="#FFD27A" strokeWidth={4} />)}
            </g>
          ))}
          {/* cri */}
          {(dt < 0.6 || up1 > 0.6) && <Waves x={PHEAD[0] + 110} y={PHEAD[1] - up * 150} t={t % 0.6} side={1} />}
          {(dt < 0.6 || up1 > 0.6) && <Waves x={PHEAD[0] - 110} y={PHEAD[1] - up * 150} t={t % 0.6} side={-1} />}
          <g opacity={0.5}><LimeCloud dt={dt} y={PHEAD[1] - 60} /></g>
          {dt < 0.1 && <rect x={-300} y={-300} width={1680} height={2520} fill="#fff" opacity={0.55} />}
        </Cage>
      ),
      zoom: [PX, FLOOR - 330, 1.25, 1.25],
      shake: dt < 0.25 ? 18 : up1 > 0.3 && t > 0.55 && t < 0.8 ? 12 : 0,
    };
  },

  vietnam: ({t}) => ({el: <Island t={t} />, zoom: [540, 1100, 1.0, 1.1]}),

  // étudiant arrêté, emmené vers le bâtiment caché
  etudiant: ({t, m}) => {
    const emm = m.emmene ?? 2.3;
    if (t >= emm) {
      const k = ease(clamp01((t - emm) / 1.6));
      return {
        el: (
          <g>
            <Yard t={t} door={clamp01((t - emm - 0.8) / 0.6)} />
            <Person x={lerp(80, 400, k)} y={1800} s={0.85} robe={GUARD.robe} hat={GUARD.hat} hatColor={GUARD.hatColor} walk={t * 7} armR={100} />
            <Toi pose={mixPose(walkPose(t * 7), POSES.tied, 0.6)} x={lerp(240, 560, k)} y={1820} s={0.85} costume={{torso: '#E8E8E0', legs: '#2A2A3A'}} mood="fear" look={[1, 0]} />
            <Person x={lerp(400, 720, k)} y={1800} s={0.85} robe={GUARD.robe} hat={GUARD.hat} hatColor={GUARD.hatColor} walk={t * 7 + 2} armL={100} flip />
          </g>
        ),
        zoom: [540, 1300, 1.0, 1.1],
      };
    }
    return {
      el: (
        <g>
          <Island t={t} />
          <Toi pose={POSES.write} x={420} y={1800} s={0.9} costume={{torso: '#E8E8E0', legs: '#2A2A3A'}} mood="fear" look={[1, 0]} />
          <rect x={300} y={1440} width={120} height={150} fill="#7A2A2A" transform="rotate(-8 360 1510)" />
          <Person x={760} y={1800} s={0.9} robe={GUARD.robe} hat={GUARD.hat} hatColor={GUARD.hatColor} armR={110} flip />
        </g>
      ),
      zoom: [560, 1350, 1.0, 1.06],
    };
  },

  // les cellules : 1,5 m ; pas de toit, des barreaux ; « les cages à tigres »
  cellules: ({t, m}) => {
    const bar = m.barreaux ?? 3.4;
    const nom = m.tigres ?? 5.1;
    return {
      el: (
        <Cage t={t}>
          <g opacity={clamp01((t - 1.4) / 0.3)}>
            <line x1={FX0 + 10} y1={1200} x2={FX1 - 10} y2={1200} stroke={K.red} strokeWidth={8} filter="url(#glowS)" />
            <path d={`M${FX0 + 10} 1170 L${FX0 + 10} 1230 M${FX1 - 10} 1170 L${FX1 - 10} 1230`} stroke={K.red} strokeWidth={8} />
          </g>
          {t > bar && Array.from({length: 14}).map((_, i) => <circle key={i} cx={FX0 + 20 + i * 44} cy={BARS} r={18} fill="none" stroke={K.red} strokeWidth={5} opacity={clamp01((t - bar - i * 0.03) / 0.2)} filter="url(#glowS)" />)}
          {t > nom && (
            <g transform={`translate(540 1000) scale(${pop((t - nom) / 0.4)})`}>
              <rect x={-320} y={-60} width={640} height={110} rx={10} fill={K.night} stroke={K.red} strokeWidth={5} />
              <text x={0} y={20} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={70} fill="#fff">CAGES À TIGRES</text>
            </g>
          )}
        </Cage>
      ),
      zoom: t > bar - 0.2 && t < nom ? [540, BARS + 100, 1.3, 1.4] : [540, 1200, 1.0, 1.06],
    };
  },

  // on te pousse dedans, avec 4 autres ; chevilles à la barre au ras du sol
  pousse: ({t, m}) => {
    const ch = m.chevilles ?? 2.7;
    const fall = easeOut(clamp01(t / 0.5));
    return {
      el: (
        <Cage t={t} mates={4} guards={[160, 920]}>
          <g transform={`translate(0 ${(1 - fall) * -700})`}>
            <Prisoner t={t} mood="fear" look={[0, -1]} />
          </g>
          {t > ch && [-1, 1].map((sd) => <circle key={sd} cx={PX + sd * 120} cy={FLOOR - 22} r={50} fill="none" stroke={K.red} strokeWidth={7} filter="url(#glow)" opacity={clamp01((t - ch) / 0.2)} />)}
        </Cage>
      ),
      zoom: t > ch - 0.2 ? [PX, FLOOR - 60, 1.55, 1.7] : [540, 1250, 1.0, 1.06],
      shake: t > 0.45 && t < 0.65 ? 12 : 0,
    };
  },

  // jour 1 : tu ne peux pas te lever, pas t'allonger ; assis, plié
  tj1: ({t, m}) => {
    const lever = m.lever ?? 0.9;
    const allonger = m.allonger ?? 1.9;
    const tryUp = t > lever && t < allonger ? Math.sin(clamp01((t - lever) / 0.9) * Math.PI) : 0;
    const tryDown = t > allonger && t < allonger + 1 ? Math.sin(clamp01((t - allonger) / 0.9) * Math.PI) : 0;
    return {
      el: (
        <Cage t={t} mates={4}>
          <g transform={`translate(0 ${-tryUp * 60}) rotate(${-tryDown * 25} ${PX} ${FLOOR})`}>
            <Prisoner t={t} mood={tryUp + tryDown > 0.3 ? 'pain' : 'sad'} look={[0, 0]} />
          </g>
          {(tryUp > 0.5 || tryDown > 0.5) && [-1, 1].map((sd) => <rect key={sd} x={PX + sd * 120 - 30} y={FLOOR - 40} width={60} height={40} fill="none" stroke={K.red} strokeWidth={8} filter="url(#glow)" />)}
        </Cage>
      ),
      zoom: [PX, FLOOR - 220, 1.3, 1.4],
      shake: tryUp > 0.9 || tryDown > 0.9 ? 6 : 0,
    };
  },

  // jour 3 : genoux qui brûlent ; les gardes sur la passerelle, qui te regardent d'en haut
  tj3: ({t, m}) => {
    const g = m.gardes ?? 2.8;
    const an = m.animal ?? 5.8;
    const gx = t > g - 0.3 ? lerp(-100, 300, ease(clamp01((t - g + 0.3) / 1.2))) : -200;
    return {
      el: (
        <Cage t={t} mates={4} guards={[gx, gx + 520]}>
          <Prisoner t={t} mood="sad" heat={0.4} look={[0, -1]} />
          {t < g && [-1, 1].map((sd) => <circle key={sd} cx={PX + sd * 90} cy={FLOOR - 150} r={50} fill={K.red} opacity={0.3 + 0.2 * Math.sin(t * 8)} filter="url(#blur6)" />)}
        </Cage>
      ),
      zoom: t > an - 0.4 ? [540, 1100, 1.0, 1.0] : t > g - 0.3 ? [540, 900, 1.0, 1.1] : [PX, FLOOR - 150, 1.5, 1.6],
    };
  },

  // semaine 2 : de l'eau… le garde jette la chaux vive ; peau qui brûle, yeux qui pleurent
  ts2: ({t, m}) => {
    const dem = m.demandes ?? 0.8;
    const seau = m.seau ?? 2.5;
    const jet = m.jette ?? 3.1;
    const peau = m.peau ?? 4.5;
    return {
      el: (
        <Cage t={t} mates={4}>
          <Prisoner t={t} mood={t > jet ? 'pain' : 'sad'} heat={t > peau ? 1 : 0} lids={t > peau ? 0.6 : 0} look={[0.3, -1]} />
          <Person x={760} y={BARS - 50} s={0.72} robe={GUARD.robe} hat={GUARD.hat} hatColor={GUARD.hatColor} armL={t > seau ? 120 : 20} armR={t > seau ? 120 : 20} flip lean={-10} />
          {t > seau - 0.2 && <path d="M690 560 L790 560 L770 660 L710 660Z" fill="#8A8A90" stroke="#3A3A40" strokeWidth={5} transform={t > jet ? 'rotate(-60 740 610)' : ''} />}
          {t > dem && t < seau && <Bubble x={PX - 120} y={PHEAD[1] - 200} t={t - dem} text="DE L'EAU…" w={360} />}
          <LimeCloud dt={t - jet} />
          {t > peau && [0, 1].map((i) => {
            const k = ((t - peau) * 1.4 + i * 0.5) % 1;
            return <path key={i} d={`M${PHEAD[0] - 24 + i * 46} ${PHEAD[1] - 6 + k * 90} q-8 14 0 20 q8 -6 0 -20Z`} fill="#9FD8FF" opacity={1 - k} />;
          })}
        </Cage>
      ),
      zoom: t > jet - 0.1 ? [PX, PHEAD[1] + 60, 1.3, 1.45] : [600, 1100, 1.0, 1.08],
      shake: t > jet && t < jet + 0.25 ? 12 : 0,
    };
  },

  // mois 2 : pieds insensibles, muscles qui fondent ; tu dors assis, le front contre la pierre
  tm2: ({t, m}) => {
    const dors = m.dors ?? 2.8;
    const lean = t > dors - 0.3 ? ease(clamp01((t - dors + 0.3) / 0.8)) : 0;
    return {
      el: (
        <Cage t={t} mates={4} light={0.6}>
          <g transform={`translate(${lean * 150} 0)`}>
            <Prisoner t={t} mood="sad" lids={0.3 + lean * 0.7} thin={1} slump={lean} look={[1, 0]} />
          </g>
          {t < dors && [-1, 1].map((sd) => <ellipse key={sd} cx={PX + sd * 120} cy={FLOOR - 12} rx={46} ry={20} fill="#7A8AA0" opacity={0.85} />)}
        </Cage>
      ),
      zoom: t < dors - 0.3 ? [PX, FLOOR - 80, 1.5, 1.6] : [PX + 150, PHEAD[1] + 80, 1.3, 1.4],
    };
  },

  // mois 6 : on te détache, tu essaies de te lever, tes jambes lâchent, tu rampes
  tm6: ({t, m}) => {
    const det = m.detache ?? 1;
    const lev = m.lever ?? 2.4;
    const ramp = m.rampes ?? 4.3;
    const up = t > lev && t < ramp ? Math.sin(clamp01((t - lev) / 1.4) * Math.PI) : 0;
    if (t > ramp - 0.2) {
      const k = t - ramp + 0.2;
      return {
        el: (
          <g>
            <Yard t={t} door={1} />
            <g transform={`translate(${lerp(200, 520, clamp01(k / 3))} 1720) rotate(90) scale(0.8)`}>
              <Toi pose={walkPose(k * 4)} x={0} y={0} costume={PRIS} mood="pain" look={[0, 0]} />
            </g>
            <Person x={900} y={1800} s={0.85} robe={GUARD.robe} hat={GUARD.hat} hatColor={GUARD.hatColor} flip />
          </g>
        ),
        zoom: [540, 1550, 1.2, 1.3],
      };
    }
    return {
      el: (
        <Cage t={t} mates={4}>
          <g transform={`translate(0 ${-up * 120})`}>
            <Toi pose={mixPose(POSES.sitFloor, POSES.limp, up)} x={PX} y={FLOOR} s={PS} costume={PRIS} mood={up > 0.3 ? 'pain' : 'sad'} look={[0, -0.6]} />
          </g>
          {t < det && [-1, 1].map((sd) => <rect key={sd} x={PX + sd * 120 - 22} y={FLOOR - 34} width={44} height={26} rx={8} fill="none" stroke="#8A8A92" strokeWidth={8} />)}
          {t >= det && t < det + 0.6 && [-1, 1].map((sd) => <rect key={sd} x={PX + sd * 120 - 22 + sd * (t - det) * 200} y={FLOOR - 34 - (t - det) * 100} width={44} height={26} rx={8} fill="none" stroke="#8A8A92" strokeWidth={8} />)}
        </Cage>
      ),
      zoom: [PX, FLOOR - 250, 1.2, 1.3],
      shake: up > 0.85 ? 6 : 0,
    };
  },

  // juillet 1970 : deux députés américains, la carte dessinée, la porte cachée
  deputes: ({t, m}) => {
    const carte = m.carte ?? 4.5;
    const porte = m.porte ?? 6.2;
    return {
      el: (
        <g>
          <Yard t={t} door={t > porte ? clamp01((t - porte) / 0.5) : 0} />
          {t > porte && <rect x={400} y={1080} width={280} height={480} fill="#FFF2C0" opacity={0.15} />}
          <Person x={lerp(-150, 260, ease(clamp01(t / 1.5)))} y={1800} s={0.88} robe="#2A2A3A" hat="none" armR={t > carte ? 80 : 10} walk={t < 1.5 ? t * 7 : undefined} />
          <Person x={lerp(1230, 820, ease(clamp01((t - 0.3) / 1.5)))} y={1800} s={0.88} robe="#3A3A4A" hat="none" armL={t > porte - 0.3 ? 140 : 10} walk={t < 1.8 ? t * 7 : undefined} flip />
          {t > carte && (
            <g transform={`translate(330 1380) rotate(-6) scale(${pop((t - carte) / 0.4)})`}>
              <rect x={-120} y={-90} width={240} height={180} fill={K.paper} stroke={K.paperDark} strokeWidth={4} />
              <path d="M-90 60 L-40 -20 L20 30 L80 -50" stroke={K.ink} strokeWidth={5} fill="none" strokeDasharray="12 8" />
              <path d="M70 -60 l20 20 m0 -20 l-20 20" stroke={K.red} strokeWidth={8} />
            </g>
          )}
        </g>
      ),
      zoom: t > porte - 0.2 ? [540, 1300, 1.15, 1.25] : [540, 1350, 1.0, 1.06],
    };
  },

  // les photos font le tour du monde
  photos: ({t}) => {
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#1E1E22" />
          {[0, 1, 2].map((i) => {
            const k = easeOut(clamp01((t - i * 0.25) / 0.4));
            return (
              <g key={i} transform={`translate(${540 + (i - 1) * 60} ${1050 + (i - 1) * 40}) rotate(${(i - 1) * 8 + (1 - k) * 40}) scale(${lerp(2, 1, k)})`} opacity={k}>
                <rect x={-330} y={-440} width={660} height={880} fill="#F2EEE4" stroke="#999" strokeWidth={4} />
                <text x={0} y={-360} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={60} fill={K.ink}>{['THE TIGER CAGES', 'LES CAGES À TIGRES', 'CÔN SƠN'][i]}</text>
                <line x1={-280} y1={-320} x2={280} y2={-320} stroke={K.ink} strokeWidth={4} />
                <g transform="translate(0 20) scale(0.5)">
                  <rect x={-520} y={-500} width={1040} height={860} fill="#3A3026" />
                  {Array.from({length: 14}).map((_, j) => <rect key={j} x={-500 + j * 74} y={-500} width={20} height={860} fill="#1A1A1E" />)}
                  <circle cx={0} cy={0} r={120} fill="#C9B89A" opacity={0.5} />
                </g>
                {[0, 1, 2].map((j) => <line key={j} x1={-280} y1={320 + j * 36} x2={280 - j * 60} y2={320 + j * 36} stroke={K.ink} strokeWidth={6} opacity={0.5} />)}
              </g>
            );
          })}
        </g>
      ),
      zoom: [540, 1050, 1.0, 1.08],
    };
  },

  // quelques mois plus tard : contrat pour de nouvelles cellules… encore plus petites
  contrat: ({t, m}) => {
    const small = m.petites ?? 5.3;
    const k = t > small - 0.3 ? easeOut(clamp01((t - small + 0.3) / 0.5)) : 0;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#1E3A6A" />
          {Array.from({length: 30}).map((_, i) => <line key={i} x1={0} y1={i * 70} x2={1080} y2={i * 70} stroke="#3A5A8A" strokeWidth={2} />)}
          {Array.from({length: 16}).map((_, i) => <line key={i} x1={i * 70} y1={0} x2={i * 70} y2={1920} stroke="#3A5A8A" strokeWidth={2} />)}
          <text x={540} y={720} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={54} fill="#CFE0FF">NOUVELLES CELLULES D'ISOLEMENT</text>
          {/* ancienne cellule en pointillés, nouvelle qui rétrécit */}
          <rect x={300} y={860} width={480} height={720} fill="none" stroke="#CFE0FF" strokeWidth={6} strokeDasharray="20 14" opacity={0.6} />
          <rect x={lerp(300, 345, k)} y={lerp(860, 925, k)} width={lerp(480, 390, k)} height={lerp(720, 590, k)} fill="none" stroke={k > 0 ? K.red : '#FFFFFF'} strokeWidth={10} filter={k > 0 ? 'url(#glowS)' : undefined} />
          {Array.from({length: 6}).map((_, i) => <rect key={i} x={140 + i * 140} y={1640} width={100} height={150} fill="none" stroke="#CFE0FF" strokeWidth={5} />)}
          {k > 0 && (
            <g transform={`translate(540 1250) rotate(-8) scale(${lerp(2, 1, k)})`} opacity={k}>
              <rect x={-330} y={-70} width={660} height={130} rx={12} fill="#000000AA" stroke={K.red} strokeWidth={10} />
              <text x={0} y={28} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={70} fill={K.red}>ENCORE PLUS PETITES</text>
            </g>
          )}
        </g>
      ),
      zoom: [540, 1200, 1.0, 1.08],
      shake: k > 0 && k < 0.6 ? 10 : 0,
    };
  },
};
