// Épisode 02 — Jean Calas, Toulouse 1761 : décors et scènes propres à l'histoire.
import React from 'react';
import {K, clamp01, ease, easeOut, lerp, pop} from './theme';
import {POSES, Toi, walkPose, mixPose} from './Toi';
import {Crowd, Person} from './People';
import {Candle, Torch, Flame, Court, Bench, Table} from './Sets';
import {Arrow, Box, Parchment, Quill, Waves, type SceneProps} from './Shots';

type Out = {el: React.ReactNode; zoom?: [number, number, number, number]; shake?: number};
const CALAS = {torso: '#3A3040', legs: '#2A1A14'};
const TopDark: React.FC = () => <rect width={1080} height={700} fill="url(#topFade)" />;

// ── Décors ──
// Toulouse, la ville rose : briques roses, clocher octogonal de Saint-Sernin, Garonne
const Toulouse: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#sunset)" />
    <circle cx={300} cy={1120} r={380} fill="url(#sunGlow)" />
    <circle cx={300} cy={1120} r={90} fill="#FFE6A8" />
    <g fill="#5A2420">
      {/* Saint-Sernin : clocher à étages */}
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={640 + i * 12} y={1000 - i * 70} width={140 - i * 24} height={72} />)}
      <path d="M700 650 L712 590 L724 650Z" />
      <rect x={560} y={1060} width={300} height={140} />
      <path d="M0 1200 L0 1080 L100 1050 L180 1080 L180 1040 L280 1010 L360 1060 L360 1200Z" />
      <path d="M860 1200 L860 1070 L960 1040 L1080 1070 L1080 1200Z" />
    </g>
    <g fill="#C86A50" opacity={0.55}>
      {Array.from({length: 22}).map((_, i) => <rect key={i} x={(i * 53) % 1080} y={1100 + (i % 4) * 22} width={40} height={10} />)}
    </g>
    <g fill={K.gold} opacity={0.9}>{[[60, 1130], [230, 1100], [600, 1110], [900, 1120], [990, 1150]].map(([x, y], i) => <rect key={i} x={x} y={y} width={12} height={16} />)}</g>
    <rect y={1200} width={1080} height={720} fill="#3A1A20" />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M0 ${1230 + i * 36} Q270 ${1222 + i * 36 + Math.sin(t * 2 + i) * 6} 540 ${1230 + i * 36} T1080 ${1230 + i * 36}`} stroke="#E07050" strokeWidth={2} fill="none" opacity={0.45 - i * 0.04} />)}
    <rect y={1600} width={1080} height={320} fill="url(#cobbles)" />
    <TopDark />
  </g>
);

const Church: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#dusk)" />
    <path d="M200 1600 L200 900 L540 640 L880 900 L880 1600Z" fill="#8A4A3A" stroke="#2A140E" strokeWidth={8} />
    <circle cx={540} cy={900} r={90} fill="#2A140E" />
    <circle cx={540} cy={900} r={70} fill="#E8B04A" opacity={0.85} />
    <path d="M440 1600 L440 1240 Q540 1130 640 1240 L640 1600Z" fill="#2A140E" />
    <path d="M540 520 L540 640 M505 560 L575 560" stroke="#2A140E" strokeWidth={16} />
    <Torch x={330} y={1200} t={t} />
    <Torch x={750} y={1200} t={t} />
    <rect y={1600} width={1080} height={320} fill="url(#cobbles)" />
    <TopDark />
  </g>
);

// boutique de tissus : rouleaux d'étoffes, comptoir, escalier
const Shop: React.FC<{t: number; dark?: boolean}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="#3A2418" />
    {[0, 1, 2].map((r) => (
      <g key={r}>
        <rect x={60} y={560 + r * 230} width={520} height={20} fill="#5A3820" />
        {Array.from({length: 8}).map((_, i) => <rect key={i} x={74 + i * 62} y={410 + r * 230 + (i % 2) * 10} width={54} height={150 - (i % 2) * 10} rx={10} fill={['#8A2A2A', '#2A5A6A', '#C9A040', '#4A3A6A', '#6A8A3A'][(i + r * 2) % 5]} />)}
      </g>
    ))}
    {/* escalier */}
    {Array.from({length: 7}).map((_, i) => <rect key={i} x={680 + i * 50} y={1520 - i * 110} width={400} height={110} fill="#4A2E1A" stroke="#2A1A10" strokeWidth={6} />)}
    <rect x={60} y={1380} width={600} height={160} fill="url(#woodGrad)" stroke="#2A1A10" strokeWidth={6} />
    <Candle x={160} y={1380} t={t} h={90} />
    <rect y={1540} width={1080} height={380} fill="url(#floorGrad)" />
    <TopDark />
  </g>
);

const NightStreet: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#nightSky)" />
    {[[0, 700, 360], [360, 780, 340], [700, 680, 380]].map(([x, y, w], i) => (
      <g key={i}>
        <rect x={x} y={y} width={w} height={1000} fill={['#6A3A30', '#5A3028', '#704036'][i]} stroke="#1A0E0A" strokeWidth={6} />
        {[0, 1].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={x + 50 + c * (w / 2)} y={y + 90 + r * 230} width={70} height={120} rx={35} fill={(r + c + i) % 2 ? K.gold : '#140A08'} />))}
      </g>
    ))}
    <rect y={1540} width={1080} height={380} fill="url(#cobbles)" />
    <TopDark />
  </g>
);

const Square: React.FC<{t: number; night?: boolean}> = ({t, night}) => (
  <g>
    <rect width={1080} height={1920} fill={night ? 'url(#dusk)' : 'url(#sunset)'} />
    <circle cx={760} cy={1060} r={360} fill="url(#sunGlow)" opacity={night ? 0.5 : 1} />
    <g fill="#4A2020">
      <path d="M0 1240 L0 1000 L120 960 L220 1000 L220 940 L330 900 L420 960 L420 1240Z" />
      <path d="M660 1240 L660 980 L780 940 L860 980 L1080 950 L1080 1240Z" />
    </g>
    <rect y={1240} width={1080} height={680} fill="url(#cobbles)" />
    <TopDark />
  </g>
);

// la roue posée à plat sur un poteau (vue de trois quarts)
const Wheel: React.FC<{x: number; y: number; s?: number; spin?: number}> = ({x, y, s = 1, spin = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-22} y={20} width={44} height={560} fill={K.woodDark} stroke="#1A0E08" strokeWidth={6} />
    <ellipse cx={0} cy={0} rx={300} ry={70} fill="#5A3820" stroke="#1A0E08" strokeWidth={10} />
    <ellipse cx={0} cy={0} rx={250} ry={52} fill="none" stroke="#3A2414" strokeWidth={6} />
    {Array.from({length: 8}).map((_, i) => {
      const a = (i / 8) * Math.PI * 2 + spin;
      return <line key={i} x1={0} y1={0} x2={250 * Math.cos(a)} y2={52 * Math.sin(a)} stroke="#3A2414" strokeWidth={10} />;
    })}
    <ellipse cx={0} cy={0} rx={34} ry={10} fill="#2A1A10" />
  </g>
);

const Scaffold: React.FC = () => (
  <g>
    <rect x={140} y={1380} width={800} height={70} fill="url(#woodGrad)" stroke="#2A1A10" strokeWidth={6} />
    {[180, 420, 660, 880].map((x) => <rect key={x} x={x} y={1450} width={40} height={300} fill={K.woodDark} />)}
  </g>
);

// croix de Saint-André (X)
const StAndrew: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`} fill={K.woodDark} stroke="#1A0E08" strokeWidth={6}>
    <rect x={-30} y={-420} width={60} height={840} transform="rotate(35)" />
    <rect x={-30} y={-420} width={60} height={840} transform="rotate(-35)" />
  </g>
);

const Bucher: React.FC<{x: number; y: number; t: number; fire?: number}> = ({x, y, t, fire = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({length: 7}).map((_, i) => <rect key={i} x={-200 + (i % 3) * 30} y={-i * 34} width={400 - (i % 3) * 60} height={30} rx={14} fill={i % 2 ? '#6A4426' : '#5A3820'} stroke="#2A1A10" strokeWidth={4} />)}
    <rect x={-14} y={-500} width={28} height={500} fill={K.woodDark} />
    {fire > 0 && (
      <g opacity={fire}>
        <circle cx={0} cy={-260} r={420} fill="url(#torchLight)" />
        {Array.from({length: 9}).map((_, i) => <Flame key={i} x={-200 + i * 50} y={-180 + Math.abs(i - 4) * 30} t={t + i} s={2.2 + Math.sin(i * 7) * 0.6} />)}
      </g>
    )}
  </g>
);

const Bubble: React.FC<{x: number; y: number; t: number; text: string; w?: number}> = ({x, y, t, text, w = 340}) => (
  <g transform={`translate(${x} ${y}) scale(${pop(t / 0.4)})`}>
    <path d={`M${-w / 2} -70 Q${-w / 2} -110 ${-w / 2 + 40} -110 L${w / 2 - 40} -110 Q${w / 2} -110 ${w / 2} -70 L${w / 2} 10 Q${w / 2} 50 ${w / 2 - 40} 50 L-40 50 L-90 110 L-70 50 L${-w / 2 + 40} 50 Q${-w / 2} 50 ${-w / 2} 10Z`} fill="#fff" stroke={K.red} strokeWidth={6} />
    <text x={0} y={-12} textAnchor="middle" fontFamily="'Roboto Condensed', sans-serif" fontWeight={900} fontSize={62} fill={K.ink}>{text}</text>
  </g>
);

// Toi couché (rotation de -90°) : pour le chevalet et la roue
const Lying: React.FC<{x: number; y: number; s?: number; mood?: any; pull?: number; costume?: any; heat?: number}> = ({x, y, s = 1, mood = 'pain', pull = 0, costume = CALAS, heat = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(90) scale(${s})`}>
    <Toi pose={mixPose(POSES.stand, POSES.stretch, 1)} x={0} y={0} costume={costume} mood={mood} look={[1, 0]} heatShoulders={heat || pull} />
  </g>
);

export const SCENES_CALAS: Record<string, (p: SceneProps) => Out> = {
  // HOOK : sur la roue, sur la place, au coucher du soleil (image lumineuse), le bourreau lève la barre
  calHook: ({t}) => {
    // pendant le cri (0–1,75 s) : coups rapides + flash rouge à chaque impact ; ensuite rythme plus lent
    const per = t < 1.75 ? 0.58 : 1.1;
    const hit = (t % per) / per;
    const bar = hit < 0.3 ? lerp(165, 35, ease(hit / 0.3)) : lerp(35, 165, ease((hit - 0.3) / 0.7));
    const impact = hit > 0.28 && hit < 0.4;
    return {
      el: (
        <g>
          <Square t={t} />
          <Crowd y={1700} n={9} seed={3} t={t} />
          <Wheel x={540} y={1180} spin={0} />
          <Lying x={180} y={1170} s={0.9} mood="pain" heat={impact ? 1 : 0.6} />
          <Person x={860} y={1780} s={0.9} robe="#141010" hat="hood" armR={bar} armL={bar - 10} hold="hammer" flip />
          <Waves x={760} y={1150} t={t} side={1} s={impact ? 1.4 : 1} />
          {t > 0.25 && <Arrow x={430} y={880} ang={55} t={t - 0.25} />}
          {t > 0.5 && <Box x={110} y={1060} w={860} h={220} t={t - 0.5} />}
          {impact && <rect x={-200} y={-200} width={1480} height={2320} fill={K.red} opacity={0.22} />}
        </g>
      ),
      zoom: [700, 1160, 1.12, 1.0],
      shake: impact ? 18 : 0,
    };
  },

  toulouse: ({t, d}) => ({
    el: (
      <g>
        <Toulouse t={t} />
        <Toi pose={walkPose(t * 6)} x={lerp(260, 600, ease(t / d))} y={1790} s={0.85} costume={CALAS} mood="calm" look={[0.6, 0]} />
      </g>
    ),
    zoom: [540, 1100, 1.0, 1.08],
  }),

  // protestant dans une ville catholique : la foule devant l'église, toi à l'écart avec ta bible noire
  eglise: ({t}) => ({
    el: (
      <g>
        <Church t={t} />
        <Crowd y={1760} n={7} seed={4} t={t} color="#2A1414" />
        <g transform="translate(860 1880) scale(0.8)">
          <Toi pose={POSES.write} x={0} y={0} costume={CALAS} mood="sad" look={[-1, 0]} />
          <rect x={-40} y={-330} width={80} height={60} rx={6} fill="#120A0A" stroke="#3A2A2A" strokeWidth={4} />
          <path d="M0 -322 L0 -282 M-14 -308 L14 -308" stroke={K.gold} strokeWidth={5} />
        </g>
      </g>
    ),
    zoom: [600, 1250, 1.0, 1.06],
  }),

  // le fils descend dans la boutique
  boutique: ({t, d}) => {
    const k = ease(t / d);
    return {
      el: (
        <g>
          <Shop t={t} />
          <Person x={lerp(980, 700, k)} y={lerp(860, 1560, k)} s={0.7} robe="#3A4A6A" walk={t * 7} />
        </g>
      ),
      zoom: [700, 1200, 1.0, 1.06],
    };
  },

  // tu le trouves : seulement l'ombre, entre deux portes ; toi, la bougie à la main
  pendu: ({t}) => (
    {
      el: (
        <g>
          <Shop t={t} />
          <rect x={600} y={700} width={420} height={840} fill="#1A0E08" />
          <rect x={600} y={700} width={60} height={840} fill={K.woodDark} />
          <rect x={960} y={700} width={60} height={840} fill={K.woodDark} />
          <rect x={600} y={760} width={420} height={30} fill={K.woodDark} />
          <g opacity={0.75} transform={`rotate(${Math.sin(t * 1.5) * 2} 810 790)`}>
            <line x1={810} y1={790} x2={810} y2={900} stroke="#000" strokeWidth={8} />
            <ellipse cx={810} cy={950} rx={36} ry={44} fill="#000" />
            <path d="M770 990 L850 990 L860 1250 L760 1250Z" fill="#000" />
            <path d="M780 1250 L790 1450 M840 1250 L830 1450" stroke="#000" strokeWidth={30} />
          </g>
          <g transform="translate(330 1760) scale(1.0)">
            <Toi pose={mixPose(POSES.stand, POSES.shrug, 0.4)} x={0} y={0} costume={CALAS} mood="fear" look={[1, -0.3]} />
          </g>
          <Candle x={470} y={1300} t={t} h={60} />
        </g>
      ),
      zoom: [600, 1250, 1.0, 1.08],
    }
  ),

  // le corps d'un suicidé traîné dans les rues (sur une claie, sous un drap)
  claie: ({t, d}) => {
    const x = lerp(1250, -300, t / d);
    return {
      el: (
        <g>
          <NightStreet t={t} />
          <Crowd y={1520} n={8} seed={6} t={t} color="#1A0E0C" />
          <g transform={`translate(${x} 1700)`}>
            <path d="M0 -40 L380 60 L380 90 L0 -10Z" fill="#6A4A2A" stroke="#2A1A10" strokeWidth={5} />
            <path d="M60 -40 Q200 -90 340 30 L340 60 Q200 10 60 -10Z" fill="#E8E0D0" />
            <Person x={-120} y={0} s={0.7} robe="#2A3A6A" hat="tricorne" walk={t * 8} armR={60} />
          </g>
        </g>
      ),
      zoom: [540, 1450, 1.0, 1.05],
    };
  },

  // tu mens : « on l'a trouvé par terre » (le capitoul note)
  ment: ({t, m}) => (
    {
      el: (
        <g>
          <Shop t={t} />
          <path d="M520 1660 Q700 1610 900 1660 L900 1700 L520 1700Z" fill="#E8E0D0" />
          <Person x={820} y={1640} s={0.8} robe="#8A1A1A" hat="judge" hold="paper" armR={70} />
          <Toi pose={mixPose(POSES.stand, POSES.shrug, 0.3)} x={330} y={1700} s={0.9} costume={CALAS} mood="sad" look={[1, 0.5]} />
          {t > (m.terre ?? 2) && <Arrow x={560} y={1560} ang={70} t={t - (m.terre ?? 2)} len={160} />}
        </g>
      ),
      zoom: [560, 1350, 1.0, 1.06],
    }
  ),

  // dehors, la foule aux torches ; quelqu'un crie
  foule: ({t, m}) => {
    const cry = m.crie ?? 1.4;
    return {
      el: (
        <g>
          <NightStreet t={t} />
          <Torch x={200} y={1250} t={t} />
          <Torch x={880} y={1250} t={t} />
          <Crowd y={1700} n={10} seed={7} t={t} />
          <Crowd y={1920} n={8} seed={9} t={t} color="#0E0806" />
          <Person x={540} y={1760} s={0.75} robe="#5A2A1A" hat="cap" armR={160} armL={20} />
          {t > cry && <Bubble x={560} y={900} t={t - cry} text="IL L'A TUÉ !" w={420} />}
        </g>
      ),
      zoom: [540, 1350, 1.0, 1.08],
    };
  },

  // arrestation de toute la famille
  arrestation: ({t, d}) => {
    const x = lerp(0, 120, ease(t / d));
    return {
      el: (
        <g>
          <NightStreet t={t} />
          <Torch x={980} y={1250} t={t} />
          <Person x={80 + x} y={1800} s={0.72} robe="#2A3A6A" hat="helmet" hold="halberd" walk={t * 7} />
          <Toi pose={mixPose(walkPose(t * 6), POSES.tied, 0.5)} x={290 + x} y={1820} s={0.7} costume={CALAS} mood="fear" look={[-1, 0]} />
          <Person x={480 + x} y={1800} s={0.68} robe="#5A2A4A" hat="bonnet" walk={t * 7 + 1} />
          <Person x={640 + x} y={1800} s={0.66} robe="#3A4A6A" walk={t * 7 + 2} />
          <Person x={790 + x} y={1800} s={0.64} robe="#4A4A3A" hat="bonnet" walk={t * 7 + 3} />
          <Person x={950 + x} y={1800} s={0.72} robe="#2A3A6A" hat="helmet" walk={t * 7 + 4} />
        </g>
      ),
      zoom: [540, 1400, 1.0, 1.05],
    };
  },

  // enterré comme un martyr : pénitents blancs, cercueil, cierges
  martyr: ({t, d}) => {
    const x = lerp(-200, 200, t / d);
    return {
      el: (
        <g>
          <Church t={t} />
          <g transform={`translate(${x} 0)`}>
            {[0, 1, 2, 3].map((i) => <Person key={i} x={200 + i * 180} y={1820} s={0.66} robe="#F2EEE6" hat="none" walk={t * 5 + i} armR={i % 2 ? 70 : 10} rim={0.6} />)}
            <rect x={240} y={1340} width={480} height={90} rx={12} fill="#3A2014" stroke={K.gold} strokeWidth={5} />
            <path d="M480 1300 L480 1340 M465 1315 L495 1315" stroke={K.gold} strokeWidth={6} />
            {[120, 860].map((cx) => <Candle key={cx} x={cx} y={1500} t={t} h={160} />)}
          </g>
          <Crowd y={1920} n={9} seed={11} t={t} color="#140A08" />
        </g>
      ),
      zoom: [540, 1400, 1.0, 1.05],
    };
  },

  // procès : 13 juges, 8 votent la mort
  proces: ({t, m}) => {
    const vote = m.huit ?? 1.8;
    return {
      el: (
        <g>
          <Court t={t} />
          {Array.from({length: 13}).map((_, i) => {
            const row = i < 7 ? 0 : 1;
            const x = row === 0 ? 150 + i * 130 : 215 + (i - 7) * 130;
            const red = t > vote + i * 0.05 && i < 8;
            return (
              <g key={i}>
                <Person x={x} y={row === 0 ? 1160 : 1290} s={0.42} robe={red ? '#8A1A1A' : '#1E1418'} hat="judge" armR={red && t > vote ? 150 : 10} />
              </g>
            );
          })}
          <Bench />
          <g transform="translate(540 1720)">
            <Parchment x={0} y={0} w={420} h={260} rot={-4} lines={3}>
              {t < vote && <text x={0} y={30} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={46} fill={K.red}>AUCUNE PREUVE</text>}
            </Parchment>
          </g>
        </g>
      ),
      zoom: [540, 1300, 1.0, 1.06],
    };
  },

  // la question : le chevalet (on t'étire), puis l'eau (entonnoir)
  question: ({t, m}) => {
    const eau = m.eau ?? 3;
    const face = m.innocent ?? 4;
    const pull = clamp01((t - (m.etire ?? 1.5)) / 1.0);
    const zoomFace = t > face - 0.3 ? ease((t - face + 0.3) / 0.5) : 0;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="url(#bricks)" />
          <Torch x={140} y={820} t={t} />
          <Torch x={940} y={820} t={t} />
          <rect y={1560} width={1080} height={360} fill="url(#floorGrad)" />
          <rect x={120} y={1300} width={840} height={60} fill="url(#woodGrad)" stroke="#2A1A10" strokeWidth={6} />
          {[160, 900].map((x) => <rect key={x} x={x} y={1360} width={40} height={260} fill={K.woodDark} />)}
          <Lying x={lerp(200, 170, pull)} y={1265} s={0.95} mood={t > face ? 'defiant' : 'pain'} pull={pull} />
          {/* treuil */}
          <g transform={`translate(1000 1300) rotate(${pull * 400})`}>
            <circle r={60} fill="none" stroke="#3A2414" strokeWidth={14} />
            <line x1={-60} y1={0} x2={60} y2={0} stroke="#3A2414" strokeWidth={12} />
            <line x1={0} y1={-60} x2={0} y2={60} stroke="#3A2414" strokeWidth={12} />
          </g>
          <line x1={940} y1={1300} x2={880} y2={1278} stroke="#C9A05A" strokeWidth={10} />
          <Person x={1000} y={1760} s={0.8} robe="#141010" hat="hood" armL={90} armR={90} flip />
          {t > eau - 0.2 && (
            <g transform="translate(732 1110)">
              <path d="M-60 -120 L60 -120 L12 0 L-12 0Z" fill="#8A8A90" stroke="#4A4A50" strokeWidth={5} />
              <rect x={-10} y={0} width={20} height={70} fill="#8A8A90" />
              <path d={`M-40 -260 Q0 -180 0 -120`} stroke="#6AB8E0" strokeWidth={22} fill="none" opacity={0.85} />
              <rect x={-90} y={-420} width={120} height={150} rx={12} fill="#6A4A2A" transform="rotate(-30)" />
            </g>
          )}
        </g>
      ),
      zoom: [lerp(540, 720, zoomFace), lerp(1250, 1260, zoomFace), 1.0 + zoomFace * 0.9, 1.05 + zoomFace * 0.95],
    };
  },

  // la croix de Saint-André sur l'échafaud, la barre de fer, les coups
  croix: ({t, m}) => {
    const hits = Object.keys(m).filter((k) => k.startsWith('h')).map((k) => m[k]).sort((a, b) => a - b);
    const last = hits.filter((x) => x <= t + 0.05).pop();
    const dt = last === undefined ? 9 : t - last;
    const raise = clamp01((t - (m.barre ?? 2)) / 0.5);
    const arm = dt < 0.25 ? lerp(170, 60, dt / 0.25) : lerp(60, 170 * raise + 20 * (1 - raise), clamp01((dt - 0.25) / 0.4));
    return {
      el: (
        <g>
          <Square t={t} />
          <Crowd y={1900} n={9} seed={12} t={t} />
          <Scaffold />
          <StAndrew x={480} y={1000} />
          <g transform="translate(480 1330) scale(0.9)">
            <Toi pose={POSES.spread} x={0} y={0} costume={CALAS} mood={dt < 0.6 ? 'pain' : 'fear'} heatShoulders={dt < 0.8 ? 1 : hits.filter((x) => x <= t).length ? 0.5 : 0} />
          </g>
          {dt < 0.5 && <Waves x={480} y={790} t={t} side={1} />}
          <Person x={820} y={1380} s={0.9} robe="#141010" hat="hood" armR={arm} armL={arm - 20} hold="hammer" flip />
          {dt < 0.12 && <rect width={1080} height={1920} fill="#fff" opacity={0.25} />}
        </g>
      ),
      zoom: [540, 1100, 1.0, 1.06],
      shake: dt < 0.2 ? 16 : 0,
    };
  },

  // sur la roue, visage vers le ciel, 2 heures
  roue: ({t}) => ({
    el: (
      <g>
        <Square t={t} night />
        <Crowd y={1760} n={9} seed={14} t={t} />
        <Wheel x={540} y={1180} />
        <Lying x={180} y={1170} s={0.9} mood="sad" heat={0.7} />
        <circle cx={860} cy={700} r={46} fill="#F3E6C8" opacity={clamp01(t / 2)} />
      </g>
    ),
    zoom: [540, 1150, 1.0, 1.1],
  }),

  // le juge s'approche : avoue, le bûcher est prêt ; tu réponds : je meurs innocent
  jugeRoue: ({t, m}) => {
    const av = m.avoue ?? 0.8;
    const rep = m.meurs ?? 2.5;
    return {
      el: (
        <g>
          <Square t={t} night />
          <Bucher x={860} y={1560} t={t} />
          <Wheel x={420} y={1180} />
          <Lying x={60} y={1170} s={0.9} mood={t > rep ? 'defiant' : 'sad'} heat={0.6} />
          <Person x={lerp(1100, 760, ease(t / 0.8))} y={1780} s={0.85} robe="#8A1A1A" hat="judge" armL={90} walk={t < 0.8 ? t * 7 : undefined} flip />
          {t > av && t < rep && <Bubble x={720} y={880} t={t - av} text="AVOUE !" />}
          {t > rep && <Bubble x={330} y={820} t={t - rep} text="JE MEURS INNOCENT" w={560} />}
        </g>
      ),
      zoom: [500, 1200, 1.0, 1.06],
    };
  },

  // on t'étrangle, puis on te brûle (les flammes, sans rien montrer d'autre)
  bucher: ({t}) => ({
    el: (
      <g>
        <Square t={t} night />
        <Crowd y={1900} n={9} seed={15} t={t} />
        <Bucher x={540} y={1600} t={t} fire={easeOut(t / 0.5)} />
      </g>
    ),
    zoom: [540, 1250, 1.0, 1.08],
  }),

  // Voltaire lit ton histoire, puis écrit à toute l'Europe (lettres qui s'envolent vers la carte)
  voltaire: ({t, m}) => {
    const name = m.voltaire ?? 1.3;
    const ecrit = m.ecrit ?? 2.2;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="url(#bricks)" />
          {/* carte de l'Europe stylisée */}
          <g transform="translate(540 820)">
            <rect x={-420} y={-260} width={840} height={520} rx={12} fill="#E8D8B0" stroke="#5A3A1E" strokeWidth={10} />
            <path d="M-300 120 Q-320 0 -240 -60 Q-200 -160 -80 -180 Q40 -220 140 -160 Q260 -170 320 -60 Q360 40 280 140 Q160 200 40 160 Q-100 210 -300 120Z" fill="#C9B080" stroke="#8A6A3A" strokeWidth={4} />
            {[[-220, 40], [-80, -60], [60, -120], [200, -40], [120, 90], [-40, 120]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={14} fill={K.red} opacity={clamp01((t - ecrit - i * 0.15) / 0.2)} />
            ))}
          </g>
          {t > ecrit && Array.from({length: 6}).map((_, i) => {
            const k = clamp01((t - ecrit - i * 0.15) / 0.6);
            const tx = [[-220, 40], [-80, -60], [60, -120], [200, -40], [120, 90], [-40, 120]][i];
            return k > 0 && k < 1 ? <rect key={i} x={lerp(540, 540 + tx[0], k) - 30} y={lerp(1450, 820 + tx[1], k) - 20} width={60} height={40} fill={K.paper} stroke={K.paperDark} strokeWidth={3} /> : null;
          })}
          <rect x={160} y={1460} width={760} height={50} fill="url(#woodGrad)" />
          <rect x={160} y={1510} width={760} height={410} fill={K.woodDark} />
          <Person x={540} y={1700} s={0.9} robe="#8A2A2A" hat="wig" armR={70} armL={60} />
          <Candle x={250} y={1460} t={t} h={110} />
          <Quill x={680} y={1440} t={t} />
          <Parchment x={640} y={1460} w={240} h={50} rot={-3} />
          {t > name && (
            <g transform={`translate(540 1180) scale(${pop((t - name) / 0.4)})`}>
              <rect x={-190} y={-50} width={380} height={90} rx={10} fill={K.night} stroke={K.red} strokeWidth={5} />
              <text x={0} y={18} textAnchor="middle" fontFamily="'Roboto Condensed', sans-serif" fontWeight={900} fontSize={60} fill="#fff">VOLTAIRE</text>
            </g>
          )}
        </g>
      ),
      zoom: [540, 1200, 1.0, 1.05],
    };
  },

  // 3 ans jour pour jour : réhabilitation, tampon INNOCENT ; la roue vide en fond (écho au hook)
  innocent: ({t, m}) => {
    const st = m.innocent ?? 3.2;
    return {
      el: (
        <g>
          <Square t={t} />
          <g opacity={0.5}><Wheel x={540} y={1300} s={0.8} /></g>
          <Parchment x={540} y={1150} w={700} h={820} rot={-2}>
            <text x={0} y={-300} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={52} fill={K.ink}>ARRÊT DU CONSEIL DU ROI</text>
            <text x={0} y={-220} textAnchor="middle" fontFamily="Georgia, serif" fontSize={40} fill={K.ink}>9 mars 1765</text>
            <text x={0} y={-120} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={64} fill={K.ink}>JEAN CALAS</text>
            {[0, 1, 2, 3].map((i) => <line key={i} x1={-260} y1={-40 + i * 50} x2={260 - (i % 2) * 80} y2={-40 + i * 50} stroke={K.ink} strokeWidth={6} opacity={0.6} />)}
            {t > st && (
              <g transform={`rotate(-12) scale(${lerp(2.2, 1, easeOut((t - st) / 0.25))})`} opacity={clamp01((t - st) / 0.1)}>
                <rect x={-250} y={160} width={500} height={130} rx={12} fill="none" stroke={K.red} strokeWidth={14} />
                <text x={0} y={258} textAnchor="middle" fontFamily="'Roboto Condensed', sans-serif" fontWeight={900} fontSize={104} fill={K.red}>INNOCENT</text>
              </g>
            )}
          </Parchment>
        </g>
      ),
      zoom: [540, 1150, 1.0, 1.08],
      shake: t > st && t < st + 0.2 ? 12 : 0,
    };
  },
};
