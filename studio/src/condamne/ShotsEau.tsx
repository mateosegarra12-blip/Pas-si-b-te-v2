// Épisode 10 — « Qu'est-ce que ça fait d'avoir un entonnoir dans la bouche » : la question de l'eau (Brinvilliers, Paris 1676).
// Vue de profil : toi couché sur le tréteau, la corne-entonnoir dans la bouche, l'eau bleue qui remplit le ventre comme une jauge.
import React from 'react';
import {K, clamp01, ease, easeOut, lerp, pop} from './theme';
import {POSES, Toi, mixPose} from './Toi';
import {Crowd, Person} from './People';
import {Flame} from './Sets';
import {Parchment, Quill, Waves, type SceneProps} from './Shots';
import {Bubble} from './ShotsCalas';
import {Paris} from './ShotsEcartele';

type Out = {el: React.ReactNode; zoom?: [number, number, number, number]; shake?: number};
const FONTC = "'Roboto Condensed', sans-serif";
const ROBE = {torso: '#F2EEE6', legs: '#E4DED2'}; // chemise blanche de la question
const LX = 180; // pieds
const LY = 1180; // axe du corps couché
const LS = 1;
const HX = LX + 560 * LS; // tête
const MOUTH: [number, number] = [HX - 30, LY - 40];
const BELLY: [number, number] = [LX + 330 * LS, LY];
const WATER = '#3AA8FF';

const lastHit = (t: number, hits: number[]) => {
  const h = hits.filter((x) => x <= t).pop();
  return h === undefined ? 9 : t - h;
};

const Room: React.FC<{t: number; light?: number}> = ({t, light = 1}) => (
  <g>
    <rect width={1080} height={1920} fill="#D6C8AC" />
    <rect width={1080} height={1920} fill="url(#stones)" opacity={0.25} />
    {/* voûte */}
    <path d="M0 620 Q540 300 1080 620 L1080 0 L0 0Z" fill="#B8A888" />
    <path d="M0 620 Q540 300 1080 620" stroke="#8A7A60" strokeWidth={10} fill="none" />
    {/* soupirail lumineux */}
    <rect x={460} y={500} width={160} height={90} fill="#FFF4D0" opacity={light} />
    <path d="M460 590 L360 1500 L820 1500 L620 590Z" fill="#FFF4D0" opacity={0.18 * light} />
    <rect y={1500} width={1080} height={420} fill="#9A8A6E" />
  </g>
);

const Trestle: React.FC = () => (
  <g>
    <rect x={LX - 60} y={LY + 50} width={720} height={36} rx={8} fill={K.wood} stroke={K.woodDark} strokeWidth={5} />
    {[LX - 20, LX + 600].map((x) => <path key={x} d={`M${x} ${LY + 86} L${x - 50} 1500 M${x} ${LY + 86} L${x + 50} 1500`} stroke={K.woodDark} strokeWidth={18} />)}
    {/* cordes aux chevilles et poignets */}
    <path d={`M${LX - 70} ${LY - 10} L${LX - 30} ${LY + 50}`} stroke="#C9A86A" strokeWidth={10} />
    <path d={`M${HX + 120} ${LY - 10} L${HX + 60} ${LY + 50}`} stroke="#C9A86A" strokeWidth={10} />
  </g>
);

// toi couché ; belly 0..1 = eau dans le ventre ; arch = cambrure
const Lying: React.FC<{t: number; mood?: any; belly?: number; arch?: number; throat?: number; heat?: number; lids?: number}> = ({t, mood = 'fear', belly = 0, arch = 0, throat = 0, heat = 0, lids = 0}) => {
  const rx = 50 + belly * 120;
  const ry = 34 + belly * 100;
  return (
    <g transform={`rotate(${-arch * 6} ${BELLY[0]} ${LY + 50})`}>
      {/* ventre qui gonfle (peau) */}
      {belly > 0.05 && <ellipse cx={BELLY[0]} cy={LY - ry * 0.55} rx={rx + 30} ry={ry * 0.9} fill="#E8E2D6" stroke={K.red} strokeWidth={4} opacity={0.9} />}
      <g transform={`translate(${LX} ${LY}) rotate(90) scale(${LS})`}>
        <Toi pose={mixPose(POSES.stand, POSES.stretch, 1)} x={0} y={0} costume={ROBE} mood={mood} look={[1, 0]} heatShoulders={heat} lids={lids} />
      </g>
      {/* eau : gorge + estomac en jauge bleue */}
      {throat > 0 && <line x1={MOUTH[0]} y1={MOUTH[1] + 20} x2={lerp(MOUTH[0], BELLY[0] + 40, throat)} y2={LY - 10} stroke={WATER} strokeWidth={16} strokeLinecap="round" opacity={0.85} filter="url(#glowS)" />}
      {belly > 0 && (
        <g>
          <ellipse cx={BELLY[0]} cy={LY - ry * 0.45} rx={rx} ry={ry * 0.75} fill={WATER} opacity={0.7} filter="url(#glowS)" />
          <path d={`M${BELLY[0] - rx * 0.8} ${LY - ry * 0.45 + Math.sin(t * 6) * 6} Q${BELLY[0]} ${LY - ry * 0.45 - 14 + Math.sin(t * 6 + 1) * 8} ${BELLY[0] + rx * 0.8} ${LY - ry * 0.45 + Math.sin(t * 6 + 2) * 6}`} stroke="#BFE6FF" strokeWidth={6} fill="none" />
        </g>
      )}
    </g>
  );
};

// la corne-entonnoir plantée dans la bouche
const Horn: React.FC<{tilt?: number}> = ({tilt = 0}) => (
  <g transform={`rotate(${tilt} ${MOUTH[0]} ${MOUTH[1]})`}>
    <path d={`M${MOUTH[0] - 8} ${MOUTH[1]} L${MOUTH[0] - 70} ${MOUTH[1] - 300} L${MOUTH[0] + 90} ${MOUTH[1] - 300} L${MOUTH[0] + 8} ${MOUTH[1]}Z`} fill="#E6D2A6" stroke="#8A6A3A" strokeWidth={6} />
    <ellipse cx={MOUTH[0] + 10} cy={MOUTH[1] - 300} rx={80} ry={20} fill="#C8B080" stroke="#8A6A3A" strokeWidth={6} />
  </g>
);

// le pichet qui verse (pour 0..1)
const Pitcher: React.FC<{pour: number; t: number}> = ({pour, t}) => {
  const px = MOUTH[0] + 150;
  const py = MOUTH[1] - 470;
  return (
    <g>
      <g transform={`translate(${px} ${py}) rotate(${-pour * 70})`}>
        <path d="M-60 -90 L60 -90 L74 80 Q0 110 -74 80Z" fill="#9A6A4A" stroke="#4A2E1A" strokeWidth={6} />
        <path d="M-60 -90 L-100 -110 L-56 -60" fill="#9A6A4A" stroke="#4A2E1A" strokeWidth={6} />
        <path d="M60 -50 Q120 -20 66 40" stroke="#4A2E1A" strokeWidth={14} fill="none" />
      </g>
      {pour > 0.5 && <path d={`M${px - 100} ${py - 40} Q${MOUTH[0] + 10} ${py + 20} ${MOUTH[0] + 10} ${MOUTH[1] - 300}`} stroke={WATER} strokeWidth={26} fill="none" strokeDasharray="34 10" strokeDashoffset={-t * 300} opacity={0.9} />}
    </g>
  );
};

const NoseSpray: React.FC<{dt: number}> = ({dt}) => {
  if (dt < 0 || dt > 0.7) return null;
  const k = dt / 0.7;
  return (
    <g opacity={1 - k}>
      {Array.from({length: 8}).map((_, i) => {
        const a = -Math.PI / 2 + (i - 3.5) * 0.25;
        return <circle key={i} cx={HX - 10 + Math.cos(a) * 200 * k} cy={LY - 70 + Math.sin(a) * 260 * k + 200 * k * k} r={12 - i % 3 * 3} fill={WATER} />;
      })}
    </g>
  );
};

const Overflow: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g opacity={k}>
    {[-1, 1].map((sd) => (
      <path key={sd} d={`M${MOUTH[0] + sd * 70} ${MOUTH[1] - 300} q${sd * 40} 120 ${sd * 30} 300 q${sd * -10} 120 ${sd * 20} 420`} stroke={WATER} strokeWidth={14} fill="none" strokeDasharray="30 12" strokeDashoffset={-t * 260} opacity={0.8} />
    ))}
    <ellipse cx={MOUTH[0]} cy={1500} rx={240 * k} ry={30 * k} fill={WATER} opacity={0.5} />
  </g>
);

export const SCENES_EAU: Record<string, (p: SceneProps) => Out> = {
  // HOOK (clair) : chaque pichet fait gonfler le ventre d'un coup, l'eau gicle du nez, tu te cambres et tousses
  qHook: ({t, d}) => {
    const hits = [0.6, 1.3, 2.2, d - 0.5];
    const dt = lastHit(t, hits);
    const n = hits.filter((x) => x <= t).length;
    const belly = clamp01(0.25 + n * 0.2 + (dt < 0.3 ? 0.08 * Math.sin((dt / 0.3) * Math.PI) : 0));
    const arch = dt < 0.6 ? Math.sin((dt / 0.6) * Math.PI) : 0.1 * Math.sin(t * 6);
    return {
      el: (
        <g>
          <Room t={t} />
          <circle cx={BELLY[0] + 80} cy={LY - 120} r={420} fill="url(#heat)" opacity={dt < 0.6 ? 0.7 * (1 - dt / 0.6) + 0.15 : 0.15} />
          <Trestle />
          <g transform={`translate(${Math.sin(t * 40) * (dt < 0.6 ? 7 : 2)} 0)`}>
            <Lying t={t} mood="pain" belly={belly} arch={arch} throat={1} heat={dt < 0.6 ? 1 : 0.4} />
            <Horn tilt={arch * 6} />
          </g>
          <Pitcher pour={dt < 0.45 && n > 0 ? 1 : 0.2} t={t} />
          <NoseSpray dt={n > 0 ? dt - 0.15 : -1} />
          {dt < 0.6 && n > 0 && <Waves x={HX + 90} y={LY - 60} t={t % 0.6} side={1} />}
          {dt < 0.08 && <rect x={-300} y={-300} width={1680} height={2520} fill={WATER} opacity={0.25} />}
        </g>
      ),
      zoom: [BELLY[0] + 120, LY - 160, 1.25, 1.25],
      shake: dt < 0.25 ? 16 : 0,
    };
  },

  paris: ({t}) => ({el: <Paris t={t} />, zoom: [540, 1200, 1.12, 1.0]}),

  // la marquise ; le poison ; le père et les deux frères
  marquise: ({t, m}) => {
    const poi = m.poison ?? 3.7;
    const pere = m.pere ?? 4.5;
    const fr = m.freres ?? 5.2;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#EAD8B8" />
          {/* salon : tenture, cadre doré */}
          <rect x={60} y={420} width={960} height={1100} fill="#7A2A3A" />
          <rect x={300} y={520} width={480} height={360} fill="none" stroke={K.gold} strokeWidth={14} />
          <rect y={1520} width={1080} height={400} fill="#8A5A3A" />
          <Person x={540} y={1640} s={1.15} robe="#5A2A6A" hat="wig" hatColor="#E8E0D0" armR={t > poi ? 70 : 10} />
          {t > poi - 0.2 && (
            <g transform={`translate(700 1200) scale(${pop((t - poi + 0.2) / 0.4)})`}>
              <path d="M-26 -90 L26 -90 L26 -50 Q60 -20 60 30 Q60 90 0 90 Q-60 90 -60 30 Q-60 -20 -26 -50Z" fill="#7ACB6A" stroke="#2A4A2A" strokeWidth={5} opacity={0.9} />
              <rect x={-30} y={-120} width={60} height={34} fill={K.woodDark} />
              <path d="M-26 10 l52 0 M-14 -14 l28 52 M14 -14 l-28 52" stroke="#1A2A1A" strokeWidth={6} />
            </g>
          )}
          {[[pere, 220, 1.05], [fr, 860, 0.9], [fr + 0.3, 980, 0.9]].map(([tt, x, sc], i) => t > (tt as number) - 0.2 && (
            <g key={i} opacity={clamp01((t - (tt as number) + 0.2) / 0.3)}>
              <Person x={x as number} y={1640} s={sc as number} robe="#2A2A3A" hat="wig" hatColor="#D8D0C0" flip={(x as number) > 540} lean={(x as number) > 540 ? -14 : 14} />
              <path d={`M${(x as number) - 60} 1200 l120 120 m0 -120 l-120 120`} stroke={K.red} strokeWidth={14} filter="url(#glowS)" />
            </g>
          ))}
        </g>
      ),
      zoom: [540, 1300, 1.0, 1.08],
    };
  },

  // la salle sous le palais ; on t'attache sur le tréteau
  salle: ({t, m}) => {
    const att = m.attache ?? 3.1;
    const bras = m.bras ?? 4.3;
    if (t < att - 0.2) {
      return {
        el: (
          <g>
            <Room t={t} />
            {/* escalier qui descend */}
            {Array.from({length: 8}).map((_, i) => <rect key={i} x={120 + i * 60} y={760 + i * 92} width={420} height={92} fill={i % 2 ? '#B8A888' : '#A89878'} />)}
            <g transform={`translate(${lerp(260, 640, ease(t / (att - 0.2)))} ${lerp(860, 1500, ease(t / (att - 0.2)))})`}>
              <Toi pose={POSES.tied} x={0} y={0} s={0.8} costume={ROBE} mood="fear" look={[1, 0.3]} />
            </g>
            <Person x={lerp(120, 500, ease(t / (att - 0.2)))} y={lerp(860, 1500, ease(t / (att - 0.2)))} s={0.8} robe="#2A1A1A" hat="hood" hatColor="#1A1A1A" />
          </g>
        ),
        zoom: [540, 1150, 1.0, 1.1],
      };
    }
    const tight = t > bras;
    return {
      el: (
        <g>
          <Room t={t} />
          <Trestle />
          <Lying t={t} mood="fear" heat={tight ? 0.7 : 0} />
          {tight && <g stroke={K.red} strokeWidth={8} filter="url(#glowS)" fill="none"><path d={`M${LX - 100} ${LY} l-60 0 m0 0 l24 -20 m-24 20 l24 20`} /><path d={`M${HX + 150} ${LY} l60 0 m0 0 l-24 -20 m24 20 l-24 20`} /></g>}
          <Person x={900} y={1500} s={0.95} robe="#2A1A1A" hat="hood" hatColor="#1A1A1A" armL={tight ? 60 : 20} flip />
        </g>
      ),
      zoom: [540, LY - 100, 1.05, 1.15],
    };
  },

  // on te pince le nez ; la corne de vache dans la bouche
  nez: ({t, m}) => {
    const pin = m.pince ?? 0.8;
    const cor = m.corne ?? 2.5;
    const hornIn = clamp01((t - cor + 0.2) / 0.5);
    return {
      el: (
        <g>
          <Room t={t} />
          <Trestle />
          <Lying t={t} mood="fear" />
          {/* main qui pince */}
          {t > pin && (
            <g transform={`translate(${HX + 30} ${LY - 150})`}>
              <path d="M0 0 L200 -260" stroke="#2A1A1A" strokeWidth={50} strokeLinecap="round" />
              <circle cx={0} cy={0} r={30} fill="#E0B090" />
              <path d="M-14 26 q-6 30 14 40 M14 26 q6 30 -14 40" stroke="#C08060" strokeWidth={8} fill="none" />
            </g>
          )}
          {t > pin && t < pin + 0.5 && <circle cx={HX + 30} cy={LY - 110} r={70} fill="none" stroke={K.red} strokeWidth={8} filter="url(#glowS)" />}
          {hornIn > 0 && <g transform={`translate(${(1 - hornIn) * -120} ${(1 - hornIn) * -260})`}><Horn /></g>}
        </g>
      ),
      zoom: [HX - 40, LY - 160, 1.7, 1.85],
      shake: t > cor && t < cor + 0.2 ? 8 : 0,
    };
  },

  // pichet 1 : l'eau froide remplit la gorge ; tu avales pour respirer
  p1: ({t, m}) => {
    const eau = m.eau ?? 1.0;
    const av = m.avales ?? 2.7;
    const throat = clamp01((t - eau) / 1.2);
    const gulp = t > av ? Math.max(0, Math.sin((t - av) * 5)) : 0;
    return {
      el: (
        <g>
          <Room t={t} />
          <Trestle />
          <Lying t={t} mood={t > av ? 'pain' : 'fear'} throat={throat} belly={throat * 0.2} arch={gulp * 0.3} />
          <Horn />
          <Pitcher pour={t > eau - 0.3 ? 1 : 0} t={t} />
          {t > eau && <circle cx={MOUTH[0] - 50} cy={LY - 40} r={60} fill="#7ACBFF" opacity={0.5} filter="url(#blur6)" />}
        </g>
      ),
      zoom: t > av - 0.2 ? [HX - 100, LY - 100, 1.5, 1.6] : [HX - 60, LY - 300, 1.2, 1.35],
    };
  },

  // pichet 2 : le ventre se tend, tu tousses, l'eau ressort par le nez, la tête cogne
  p2: ({t, m}) => {
    const ven = m.ventre ?? 1.1;
    const tou = m.tousses ?? 2.2;
    const nez = m.nez ?? 3.0;
    const cog = m.cogne ?? 4.3;
    const beat = t > cog ? Math.max(0, Math.sin(t * 9)) : 0;
    return {
      el: (
        <g>
          <Room t={t} />
          <Trestle />
          <Lying t={t} mood="pain" throat={1} belly={0.2 + 0.25 * clamp01((t - ven) / 0.8)} arch={t > tou && t < tou + 0.8 ? Math.sin(((t - tou) / 0.8) * Math.PI) * 0.8 : 0} />
          <Horn />
          <Pitcher pour={t < tou ? 1 : 0.2} t={t} />
          <NoseSpray dt={t - nez} />
          {t > tou && t < tou + 0.8 && <Waves x={HX + 90} y={LY - 60} t={t % 0.6} side={1} />}
          {t > cog && <circle cx={HX} cy={LY} r={110 + beat * 40} fill="none" stroke={K.red} strokeWidth={10} opacity={beat} filter="url(#glowS)" />}
        </g>
      ),
      zoom: t > cog - 0.2 ? [HX - 20, LY - 60, 1.6, 1.7] : t > ven - 0.2 && t < tou ? [BELLY[0], LY - 100, 1.5, 1.6] : [HX - 120, LY - 160, 1.3, 1.4],
      shake: t > tou && t < tou + 0.4 ? 10 : beat > 0.9 ? 6 : 0,
    };
  },

  // pichet 4 : tu ne peux plus avaler, l'eau déborde, tu te noies sur la terre ferme
  p4: ({t, m}) => {
    const deb = m.deborde ?? 2.2;
    const noy = m.noyer ?? 3.6;
    const drown = clamp01((t - noy + 0.3) / 0.8);
    return {
      el: (
        <g>
          <Room t={t} />
          <Trestle />
          <Lying t={t} mood="pain" throat={1} belly={0.55} arch={0.2 + 0.2 * Math.sin(t * 5)} heat={0.6} />
          <Horn />
          <Pitcher pour={1} t={t} />
          <Overflow t={t} k={clamp01((t - deb + 0.2) / 0.4)} />
          {/* l'écran se remplit d'eau */}
          {drown > 0 && (
            <g>
              <rect x={-300} y={lerp(2200, -300, drown)} width={1680} height={2600} fill="#2A88D8" opacity={0.45} />
              {Array.from({length: 10}).map((_, i) => {
                const k = (t * 0.6 + i / 10) % 1;
                return <circle key={i} cx={100 + i * 95} cy={1900 - k * 1700} r={10 + (i % 3) * 8} fill="none" stroke="#DFF4FF" strokeWidth={4} opacity={drown * (1 - k)} />;
              })}
            </g>
          )}
        </g>
      ),
      zoom: [HX - 80, LY - 180, 1.3, 1.45],
      shake: t > deb && t < deb + 0.2 ? 8 : 0,
    };
  },

  // tu cries : « Vous voulez me noyer ! »
  cri: ({t, m}) => {
    const v = m.voulez ?? 0.8;
    return {
      el: (
        <g>
          <Room t={t} />
          <Trestle />
          <Lying t={t} mood="pain" throat={1} belly={0.6} arch={0.5 + 0.3 * Math.sin(t * 7)} heat={0.8} />
          <Waves x={HX + 90} y={LY - 60} t={t % 0.6} side={1} s={1.3} />
          {t > v - 0.1 && <Bubble x={HX - 200} y={LY - 400} t={t - v + 0.1} text="ME NOYER !" w={420} />}
          <Person x={140} y={1500} s={0.9} robe="#2A2A3A" hat="judge" hatColor="#1A1A1A" armR={40} />
        </g>
      ),
      zoom: [HX - 160, LY - 300, 1.2, 1.3],
      shake: 4,
    };
  },

  // pichet 6 : ventre gonflé comme un tambour ; chaque gorgée coupe le souffle
  p6: ({t, m}) => {
    const gon = m.gonfle ?? 1.5;
    const tam = m.tambour ?? 2.4;
    const souf = m.souffle ?? 4.2;
    const belly = lerp(0.6, 0.95, clamp01((t - gon + 0.2) / 0.6));
    const boom = t > tam ? Math.max(0, Math.sin((t - tam) * 8)) : 0;
    return {
      el: (
        <g>
          <Room t={t} />
          <Trestle />
          <Lying t={t} mood="pain" throat={1} belly={belly + boom * 0.04} arch={0.2} heat={0.6} lids={t > souf ? 0.4 : 0} />
          <Horn />
          <Pitcher pour={1} t={t} />
          {t > tam && t < souf && (
            <g transform={`translate(${BELLY[0]} ${LY - 330}) scale(${1 + boom * 0.15})`}>
              <text textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={100} fill={K.red} stroke="#000" strokeWidth={10} paintOrder="stroke">BOUM</text>
            </g>
          )}
          {t > souf - 0.2 && <path d={`M${HX + 40} ${LY - 80} q40 -20 80 0`} stroke="#fff" strokeWidth={8} strokeDasharray="10 12" fill="none" opacity={0.8} />}
        </g>
      ),
      zoom: t < souf - 0.2 ? [BELLY[0] + 40, LY - 160, 1.45, 1.6] : [HX - 40, LY - 120, 1.5, 1.6],
      shake: boom > 0.9 ? 8 : 0,
    };
  },

  // pichet 8 : on s'arrête ; tu n'as rien dit ; on te détache, trempée, tremblante
  p8: ({t, m}) => {
    const arr = m.arrete ?? 1.1;
    const rien = m.rien ?? 2.2;
    const det = m.detache ?? 3.4;
    const dry = clamp01((t - det) / 0.6);
    return {
      el: (
        <g>
          <Room t={t} />
          {t < det && <Trestle />}
          <g transform={`translate(${Math.sin(t * 50) * (t > det ? 5 : 2)} 0)`}>
            <Lying t={t} mood="sad" throat={t < arr ? 1 : 0} belly={0.9 - dry * 0.3} heat={0.3} lids={0.3} />
          </g>
          {t < arr && <Horn />}
          {t < arr && <Pitcher pour={1} t={t} />}
          {t >= arr && <Pitcher pour={0} t={t} />}
          {t > rien - 0.2 && t < det && (
            <g transform={`translate(${HX - 60} ${LY - 260}) scale(${pop((t - rien + 0.2) / 0.3)})`}>
              <rect x={-90} y={-40} width={180} height={70} rx={10} fill={K.night} stroke={K.red} strokeWidth={4} />
              <text y={14} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={44} fill="#fff">« … »</text>
            </g>
          )}
          {/* gouttes qui tombent */}
          {Array.from({length: 8}).map((_, i) => {
            const k = (t * 1.3 + i / 8) % 1;
            return <circle key={i} cx={LX + 60 + i * 70} cy={LY + 60 + k * 300} r={7} fill={WATER} opacity={1 - k} />;
          })}
          {t > det && <Person x={860} y={1500} s={0.95} robe="#2A1A1A" hat="hood" hatColor="#1A1A1A" armL={30} flip />}
        </g>
      ),
      zoom: [540, LY - 100, 1.1, 1.2],
    };
  },

  // quelques heures plus tard, place de Grève : la tête (hors champ), la foule
  greve: ({t, m}) => {
    const cp = m.coupe ?? 1.4;
    const fou = m.foule ?? 3.1;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#F0D8B0" />
          <circle cx={800} cy={600} r={150} fill="#FFF0CC" />
          {/* échafaud */}
          <rect x={240} y={1180} width={600} height={60} fill={K.wood} stroke={K.woodDark} strokeWidth={6} />
          <rect x={260} y={1240} width={560} height={300} fill={K.woodDark} />
          <Toi pose={mixPose(POSES.tied, POSES.limp, 0.3)} x={420} y={1180} s={0.85} costume={ROBE} mood="sad" lids={0.5} look={[1, 0.5]} />
          <Person x={660} y={1180} s={0.9} robe="#2A1A1A" hat="hood" hatColor="#1A1A1A" armL={t > cp - 0.3 && t < cp ? 170 : t > cp ? 60 : 120} flip />
          {t > cp - 0.05 && t < cp + 0.15 && <path d="M700 780 Q560 920 380 980" stroke="#fff" strokeWidth={20} fill="none" filter="url(#glowS)" />}
          {t > cp && t < cp + 0.25 && <rect width={1080} height={1920} fill={K.red} opacity={0.45 * (1 - (t - cp) / 0.25)} />}
          <g transform={`translate(0 ${t > fou - 0.3 ? 0 : 120})`}><Crowd y={1920} n={9} seed={4} t={t} /></g>
        </g>
      ),
      zoom: t > cp - 0.3 && t < cp + 0.5 ? [520, 1000, 1.25, 1.3] : [540, 1250, 1.0, 1.06],
      shake: t > cp && t < cp + 0.2 ? 16 : 0,
    };
  },

  // le corps brûlé, les cendres jetées au vent au-dessus de Paris
  cendres: ({t, m}) => {
    const cen = m.cendres ?? 1.7;
    const k = clamp01((t - cen + 0.3) / 2.5);
    return {
      el: (
        <g>
          <Paris t={t} />
          <rect width={1080} height={1920} fill="#FFB060" opacity={0.15} />
          {t < cen + 0.6 && Array.from({length: 7}).map((_, i) => <Flame key={i} x={360 + i * 60} y={1620} t={t + i} s={2.6 - Math.abs(i - 3) * 0.4} />)}
          {Array.from({length: 80}).map((_, i) => {
            const r = (i * 37) % 100 / 100;
            const ph = clamp01(k * 1.3 - r * 0.3);
            return <circle key={i} cx={540 + Math.sin(i * 2.3) * 60 + ph * (200 + r * 700) * (i % 2 ? 1 : -0.6)} cy={1580 - ph * (700 + r * 700)} r={6 + (i % 4) * 3} fill={i % 3 ? '#4A4440' : '#8A8480'} opacity={ph > 0 ? 0.9 - ph * 0.5 : 0} />;
          })}
        </g>
      ),
      zoom: [540, lerp(1500, 900, ease(k)), 1.15, 1.05],
    };
  },

  // la lettre de Madame de Sévigné : « Elle est en l'air. Nous la respirerons. »
  lettre: ({t, m}) => {
    const air = m.air ?? 2.5;
    const res = m.respirerons ?? 3.8;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#5A3A2A" />
          <Parchment x={540} y={1080} w={760} h={820} rot={-2} reveal={1}>
            <text x={-300} y={-310} fontFamily="Georgia, serif" fontStyle="italic" fontSize={40} fill={K.ink}>Paris, 17 juillet 1676</text>
            <text x={-300} y={-240} fontFamily="Georgia, serif" fontStyle="italic" fontSize={40} fill={K.ink}>Ma très chère fille,</text>
            {[0, 1, 2].map((i) => <line key={i} x1={-300} y1={-170 + i * 50} x2={280 - i * 60} y2={-170 + i * 50} stroke={K.ink} strokeWidth={5} opacity={0.5} />)}
            {t > air - 0.2 && <text x={-300} y={40} fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={56} fill={K.red} opacity={clamp01((t - air + 0.2) / 0.3)}>« Elle est en l'air.</text>}
            {t > res - 0.2 && <text x={-300} y={130} fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={56} fill={K.red} opacity={clamp01((t - res + 0.2) / 0.3)}>Nous la respirerons. »</text>}
            <text x={120} y={300} fontFamily="Georgia, serif" fontStyle="italic" fontSize={40} fill={K.ink}>Mme de Sévigné</text>
          </Parchment>
          <Quill x={t > res ? 760 : 680} y={t > res ? 1240 : 1150} t={t} />
          {Array.from({length: 14}).map((_, i) => {
            const k = (t * 0.25 + i / 14) % 1;
            return <circle key={i} cx={(i * 83) % 1080} cy={1900 - k * 1800} r={4 + (i % 3) * 2} fill="#8A8480" opacity={0.6 * (1 - k)} />;
          })}
        </g>
      ),
      zoom: t > res - 0.3 ? [540, 1100, 1.2, 1.3] : [540, 1050, 1.0, 1.1],
    };
  },
};
