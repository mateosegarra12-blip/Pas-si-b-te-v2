// Épisode 03 — « Qu'est-ce que ça fait d'être empêché de dormir » (le konveyer, Moscou 1937).
import React from 'react';
import {K, clamp01, ease, easeOut, lerp, pop} from './theme';
import {POSES, Toi, mixPose, walkPose} from './Toi';
import {Crowd, Person} from './People';
import {Table} from './Sets';
import {Parchment, Quill, Waves, type SceneProps} from './Shots';
import {Bubble} from './ShotsCalas';

type Out = {el: React.ReactNode; zoom?: [number, number, number, number]; shake?: number};
const ING = {torso: '#4A4A52', legs: '#2A2A30'};
const NKVD = {robe: '#5A5A3A', hat: 'nkvd' as const};
const FONTC = "'Roboto Condensed', sans-serif";

// position du perso sur le tabouret (pieds) et de sa tête
const SX = 330;
const SY = 1700;
const SS = 1.05;
const HEAD: [number, number] = [SX, SY - 450 * SS];

// ── Décors ──
// salle d'interrogatoire : murs vert administratif / crème, horloge, porte, bureau, lampe braquée
const Room: React.FC<{t: number; clock?: number; breathe?: number; door?: number}> = ({t, clock = 1, breathe = 0, door = 0}) => {
  const b = 1 + breathe * 0.04 * Math.sin(t * 2.2);
  return (
    <g>
      <g transform={`translate(540 960) scale(${b} ${2 - b}) translate(-540 -960)`}>
        <rect width={1080} height={1920} fill="#C9BC98" />
        <rect y={1060} width={1080} height={480} fill="#3E5A48" />
        <rect y={1050} width={1080} height={14} fill="#2A3A30" />
        {/* porte */}
        <rect x={760} y={640} width={250} height={900} fill="#5A3E2A" stroke="#2A1A10" strokeWidth={10} />
        {door > 0 && <rect x={760} y={640} width={250 * door} height={900} fill="#F6EED0" opacity={0.9} />}
        <circle cx={790} cy={1110} r={12} fill={K.gold} />
        {/* horloge */}
        <g transform="translate(600 900) scale(0.8)">
          <circle r={86} fill="#F4EEE2" stroke="#2A1A10" strokeWidth={10} />
          {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-70} x2={0} y2={-58} stroke="#2A1A10" strokeWidth={5} transform={`rotate(${i * 30})`} />)}
          <line x1={0} y1={0} x2={0} y2={-46} stroke="#2A1A10" strokeWidth={8} strokeLinecap="round" transform={`rotate(${t * 30 * clock})`} />
          <line x1={0} y1={0} x2={0} y2={-64} stroke={K.red} strokeWidth={5} strokeLinecap="round" transform={`rotate(${t * 360 * clock})`} />
        </g>
      </g>
      <rect y={1540} width={1080} height={380} fill="#5A4A3A" />
      <rect y={1540} width={1080} height={12} fill="#000" opacity={0.3} />
      <rect width={1080} height={700} fill="url(#topFade)" opacity={0.6} />
    </g>
  );
};

const Stool: React.FC = () => (
  <g fill={K.woodDark} stroke="#1A0E08" strokeWidth={5}>
    <rect x={SX - 95} y={SY - 175 * SS} width={190} height={26} rx={8} />
    <rect x={SX - 80} y={SY - 155 * SS} width={18} height={150 * SS} />
    <rect x={SX + 62} y={SY - 155 * SS} width={18} height={150 * SS} />
  </g>
);

// bureau + lampe braquée sur le visage (faisceau lumineux)
const Desk: React.FC<{t: number; glare?: number}> = ({t, glare = 1}) => {
  const fl = 1 + 0.03 * Math.sin(t * 40);
  return (
    <g>
      <path d={`M700 1236 L${HEAD[0] - 120} ${HEAD[1] - 170} L${HEAD[0] - 120} ${HEAD[1] + 230} L700 1290Z`} fill="#FFF4C8" opacity={0.28 * glare * fl} />
      <circle cx={HEAD[0]} cy={HEAD[1]} r={190} fill="#FFF4C8" opacity={0.22 * glare} filter="url(#blur20)" />
      <rect x={600} y={1360} width={480} height={50} fill="url(#woodGrad)" stroke="#2A1A10" strokeWidth={6} />
      <rect x={640} y={1410} width={400} height={300} fill={K.woodDark} stroke="#2A1A10" strokeWidth={6} />
      {/* lampe */}
      <rect x={760} y={1340} width={90} height={22} rx={6} fill="#1E1E22" />
      <line x1={805} y1={1340} x2={770} y2={1260} stroke="#1E1E22" strokeWidth={12} />
      <path d="M770 1260 L705 1215 L690 1300 Z" fill="#1E1E22" />
      <circle cx={700} cy={1258} r={30 * fl} fill="#FFFBE6" filter="url(#glow)" />
      <rect x={880} y={1330} width={140} height={30} fill={K.paper} stroke={K.paperDark} strokeWidth={3} />
    </g>
  );
};

const Interrogator: React.FC<{x?: number; t: number; armR?: number; walk?: number; robe?: string}> = ({x = 900, t, armR = 10, walk, robe}) => (
  <Person x={x} y={1640} s={0.82} robe={robe ?? NKVD.robe} hat="nkvd" armR={armR} armL={10} walk={walk} flip />
);

// le prisonnier sur son tabouret
const Seated: React.FC<{t: number; slump?: number; lids?: number; mood?: any; tremble?: number; look?: [number, number]}> = ({t, slump = 0, lids = 0, mood = 'fear', tremble = 0, look = [1, 0]}) => {
  const p = mixPose(POSES.sit, POSES.sitSlump, slump);
  const tr = tremble * Math.sin(t * 60) * 4;
  return (
    <g>
      <Stool />
      <g transform={`translate(${tr} 0)`}>
        <Toi pose={p} x={SX} y={SY} s={SS} costume={ING} mood={mood} lids={lids} look={look} />
      </g>
    </g>
  );
};

// garde qui frappe la nuque (derrière le prisonnier)
const Guard: React.FC<{dt: number}> = ({dt}) => {
  const arm = dt < 0 ? 150 : dt < 0.18 ? lerp(165, 70, dt / 0.18) : lerp(70, 150, clamp01((dt - 0.18) / 0.5));
  return <Person x={120} y={1660} s={0.86} robe={NKVD.robe} hat="nkvd" armR={arm} armL={10} />;
};

const lastHit = (t: number, hits: number[]) => {
  const h = hits.filter((x) => x <= t).pop();
  return h === undefined ? 9 : t - h;
};

const Flash: React.FC<{on: boolean; color?: string; o?: number}> = ({on, color = '#fff', o = 0.35}) => (on ? <rect x={-300} y={-300} width={1680} height={2520} fill={color} opacity={o} /> : null);

const Moscow: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#sunset)" />
    <circle cx={760} cy={1080} r={340} fill="url(#sunGlow)" />
    <g fill="#4A1E22">
      {/* tour avec étoile rouge */}
      <rect x={200} y={760} width={120} height={440} />
      <path d="M190 770 L260 600 L330 770Z" />
      <rect x={250} y={540} width={20} height={70} />
      {/* bulbes */}
      {[[480, 880, 70], [600, 820, 90], [720, 900, 64]].map(([x, y, r], i) => (
        <g key={i}>
          <rect x={x - r * 0.6} y={y} width={r * 1.2} height={1200 - y} />
          <path d={`M${x - r} ${y} Q${x - r} ${y - r * 1.2} ${x} ${y - r * 2} Q${x + r} ${y - r * 1.2} ${x + r} ${y}Z`} fill={['#7A2A2A', '#2A5A4A', '#8A6A2A'][i]} />
          <line x1={x} y1={y - r * 2} x2={x} y2={y - r * 2 - 50} stroke="#4A1E22" strokeWidth={8} />
        </g>
      ))}
      <path d="M0 1200 L0 1040 L120 1040 L120 1200Z" />
      <path d="M840 1200 L840 1000 L1080 1000 L1080 1200Z" />
    </g>
    <path d="M260 520 L268 545 L294 545 L273 560 L281 585 L260 570 L239 585 L247 560 L226 545 L252 545Z" fill={K.red} filter="url(#glow)" />
    {/* muraille crénelée */}
    <rect y={1140} width={1080} height={80} fill="#6A2A24" />
    {Array.from({length: 18}).map((_, i) => <rect key={i} x={i * 62} y={1110} width={36} height={34} fill="#6A2A24" />)}
    <rect y={1220} width={1080} height={700} fill="#EDE6E0" />
    <rect y={1220} width={1080} height={700} fill="url(#cobbles)" opacity={0.25} />
    {/* neige */}
    {Array.from({length: 60}).map((_, i) => {
      const x = (i * 173 + t * 30 * (1 + (i % 3))) % 1080;
      const y = (i * 311 + t * 120 * (1 + (i % 2))) % 1920;
      return <circle key={i} cx={x} cy={y} r={3 + (i % 3) * 2} fill="#fff" opacity={0.85} />;
    })}
  </g>
);

const Snow: React.FC<{t: number}> = ({t}) => (
  <g>
    {Array.from({length: 50}).map((_, i) => {
      const x = (i * 173 + t * 30 * (1 + (i % 3))) % 1080;
      const y = (i * 311 + t * 120 * (1 + (i % 2))) % 1920;
      return <circle key={i} cx={x} cy={y} r={3 + (i % 3) * 2} fill="#fff" opacity={0.8} />;
    })}
  </g>
);

const Lubyanka: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#dusk)" />
    <rect x={60} y={560} width={960} height={760} fill="#C8A458" stroke="#5A4420" strokeWidth={8} />
    <rect x={60} y={540} width={960} height={40} fill="#8A6A30" />
    <g transform="translate(540 500)">
      <rect x={-90} y={-40} width={180} height={80} fill="#C8A458" stroke="#5A4420" strokeWidth={6} />
      <circle r={30} fill="#F4EEE2" stroke="#2A1A10" strokeWidth={5} />
    </g>
    {[0, 1, 2, 3, 4].map((r) => Array.from({length: 9}).map((_, c) => (
      <rect key={`${r}${c}`} x={100 + c * 102} y={610 + r * 130} width={56} height={84} fill={(r * 9 + c) % 7 === 3 ? K.gold : '#2A2420'} />
    )))}
    <rect x={460} y={1180} width={160} height={140} fill="#2A1A10" />
    <rect y={1320} width={1080} height={600} fill="#D8D2CC" />
    <rect y={1320} width={1080} height={600} fill="url(#cobbles)" opacity={0.3} />
    {/* voiture noire */}
    <g transform={`translate(${lerp(-400, 300, easeOut(t / 1.2))} 1560)`}>
      <path d="M0 0 L60 -90 L320 -90 L380 0 L440 10 L440 70 L-40 70 L-40 10Z" fill="#141416" stroke="#000" strokeWidth={4} />
      <rect x={90} y={-76} width={90} height={60} fill="#3A4A5A" />
      <rect x={200} y={-76} width={90} height={60} fill="#3A4A5A" />
      <circle cx={60} cy={74} r={42} fill="#0A0A0A" />
      <circle cx={330} cy={74} r={42} fill="#0A0A0A" />
      <circle cx={430} cy={30} r={14} fill="#FFF4C8" filter="url(#glow)" />
    </g>
    <Snow t={t} />
    <rect width={1080} height={700} fill="url(#topFade)" />
  </g>
);

export const SCENES_KONV: Record<string, (p: SceneProps) => Out> = {
  // HOOK (lumineux) : la lampe en pleine face, les yeux qui se ferment, le garde qui frappe la nuque
  // coups calés sur les zooms du hook (0,9 s et 1,45 s), puis un dernier à la fin du plan
  kHook: ({t, d}) => {
    const hits = [0.85, 1.4, d - 0.55];
    const dt = lastHit(t, hits);
    const next = hits.find((h) => h > t) ?? 99;
    const lids = dt < 0.15 ? 0 : clamp01(1 - (next - t) / 0.4) * 0.9 + (t > 1.6 ? clamp01((t - 1.6) / (d - 2.2)) * 0.6 : 0);
    return {
      el: (
        <g>
          <Room t={t} clock={6} />
          <Guard dt={dt} />
          <Seated t={t} lids={Math.min(1, lids)} slump={dt < 0.3 ? 0 : clamp01(lids)} mood={dt < 0.4 ? 'pain' : 'fear'} />
          <Desk t={t} glare={1.3} />
          <Interrogator t={t} armR={60} />
          {dt < 0.4 && <Waves x={HEAD[0] - 60} y={HEAD[1] - 20} t={dt} side={-1} s={1.2} />}
          <Flash on={dt < 0.1} />
        </g>
      ),
      zoom: [HEAD[0], HEAD[1] + 60, 1, 1],
      shake: dt < 0.2 ? 16 : 0,
    };
  },

  moscou: ({t, d}) => ({
    el: (
      <g>
        <Moscow t={t} />
        <Crowd y={1700} n={7} seed={21} t={t} color="#1E1A1A" />
      </g>
    ),
    zoom: [540, 1000, 1.0, 1.1],
  }),

  // ingénieur à sa planche ; dans l'encadrement de la porte, le voisin dénonce à un agent
  ingenieur: ({t, m}) => {
    const den = m.denonce ?? 1.2;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#B8A888" />
          <rect y={1400} width={1080} height={520} fill="#5A4A3A" />
          <g transform="translate(120 760) rotate(-8)">
            <rect width={460} height={360} fill="#2A4A7A" stroke="#1A2A4A" strokeWidth={10} />
            <g stroke="#CFE0FF" strokeWidth={4} fill="none" opacity={0.85}>
              <circle cx={150} cy={170} r={80} /><circle cx={150} cy={170} r={30} />
              <path d="M240 80 L420 80 L420 280 L240 280Z M240 180 L420 180" />
              {Array.from({length: 8}).map((_, i) => <line key={i} x1={150} y1={170} x2={150 + 80 * Math.cos(i * 0.785)} y2={170 + 80 * Math.sin(i * 0.785)} />)}
            </g>
          </g>
          <Toi pose={POSES.write} x={360} y={1720} s={0.95} costume={ING} mood="calm" look={[-0.6, 0.4]} />
          {/* porte entrouverte : le voisin et l'agent */}
          <rect x={720} y={700} width={300} height={720} fill="#2A1A10" />
          <rect x={720} y={700} width={300} height={720} fill="#F4E0A0" opacity={0.25} />
          <Person x={800} y={1420} s={0.62} robe="#6A4A3A" hat="cap" hatColor="#3A2A20" armR={110} lean={-6} />
          <Person x={950} y={1420} s={0.66} robe={NKVD.robe} hat="nkvd" flip hold="paper" armR={60} />
          {t > den && <Bubble x={760} y={600} t={t - den} text="C'EST LUI." w={320} />}
        </g>
      ),
      zoom: [700, 1150, 1.0, 1.08],
    };
  },

  loubianka: ({t}) => ({el: <Lubyanka t={t} />, zoom: [540, 1100, 1.0, 1.08]}),

  // on t'assoit, la lampe s'allume, la règle
  assis: ({t, m}) => {
    const on = clamp01((t - 0.5) / 0.15);
    const regle = m.regle ?? 2.3;
    const signe = m.signe ?? 4;
    return {
      el: (
        <g>
          <Room t={t} />
          <Seated t={t} mood="fear" look={[1, 0]} />
          <Desk t={t} glare={on} />
          <Interrogator t={t} armR={t > regle ? 95 : 10} />
          {t > regle && t < signe && <Bubble x={760} y={980} t={t - regle} text="TU NE DORS PLUS." w={520} />}
          {t > signe && (
            <g transform={`translate(800 1000) scale(${pop((t - signe) / 0.4)})`}>
              <Parchment x={0} y={0} w={300} h={220} rot={4} lines={3}>
                <rect x={-110} y={60} width={220} height={4} fill={K.red} />
                <text x={0} y={50} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={34} fill={K.red}>SIGNE ICI</text>
              </Parchment>
            </g>
          )}
        </g>
      ),
      zoom: [560, 1250, 1.0, 1.06],
    };
  },

  // interdiction de fermer les yeux et de s'appuyer : gros plan, puis le mur
  droit: ({t, m}) => {
    const yeux = m.yeux ?? 1.1;
    const mur = m.mur ?? 2.3;
    const toWall = clamp01((t - (mur - 0.9)) / 0.6);
    const lids = t > 0.3 && t < yeux + 0.3 ? 0.7 * Math.sin(clamp01((t - 0.3) / (yeux)) * Math.PI) : 0;
    return {
      el: (
        <g>
          <Room t={t} />
          <rect x={0} y={1050} width={60} height={500} fill="#2A3A30" />
          <Seated t={t} mood="fear" lids={lids} slump={0} look={[1, 0]} />
          <Desk t={t} />
          <Person x={lerp(1200, 160, ease(clamp01(t / 0.6)))} y={1660} s={0.86} robe={NKVD.robe} hat="nkvd" armR={t > yeux - 0.2 ? 120 : 10} walk={t < 0.6 ? t * 8 : undefined} />
          {t > yeux - 0.2 && t < mur - 0.9 && <Bubble x={400} y={880} t={t - yeux + 0.2} text="OUVRE LES YEUX !" w={500} />}
          {t > mur - 0.9 && (
            <g opacity={toWall}>
              <line x1={40} y1={1100} x2={200} y2={1260} stroke={K.red} strokeWidth={22} strokeLinecap="round" filter="url(#glow)" />
              <line x1={200} y1={1100} x2={40} y2={1260} stroke={K.red} strokeWidth={22} strokeLinecap="round" filter="url(#glow)" />
            </g>
          )}
        </g>
      ),
      zoom: t < mur - 0.9 ? [HEAD[0], HEAD[1] + 40, 1.35, 1.5] : [300, 1300, 1.05, 1.1],
    };
  },

  // relais des interrogateurs toutes les 8 h ; eux dorment ; la lampe ne s'éteint jamais
  relais: ({t, m, d}) => {
    const dor = m.dorment ?? 1.9;
    const lamp = m.lampe ?? 3.1;
    if (t >= dor && t < lamp) {
      // écran partagé : en haut l'interrogateur qui dort dans son lit, en bas toi, éveillé
      return {
        el: (
          <g>
            <Room t={t} clock={30} />
            <Seated t={t} mood="sad" look={[1, 0]} />
            <Desk t={t} />
            <g transform="translate(0 0)">
              <rect x={0} y={0} width={1080} height={760} fill="#1E2A44" />
              <rect x={0} y={754} width={1080} height={12} fill={K.red} />
              <rect x={200} y={560} width={680} height={110} rx={20} fill="#E8E0D0" />
              <rect x={200} y={520} width={200} height={70} rx={30} fill="#F4EEE6" />
              <circle cx={300} cy={520} r={44} fill="#C98E6A" />
              <path d="M256 510 Q300 450 344 510Z" fill="#1E3A7A" />
              <path d="M380 560 Q640 500 880 560 L880 600 L380 600Z" fill="#7A2A2A" />
              {[0, 1, 2].map((i) => <text key={i} x={420 + i * 60} y={460 - i * 50 - ((t * 40) % 30)} fontFamily={FONTC} fontWeight={900} fontSize={60 + i * 14} fill="#fff" opacity={0.85}>Z</text>)}
            </g>
          </g>
        ),
        zoom: [540, 960, 1.0, 1.0],
      };
    }
    // la relève : l'un sort, l'autre entre ; horloge qui tourne vite
    const swap = clamp01((t - 0.4) / 1.2);
    return {
      el: (
        <g>
          <Room t={t} clock={40} door={t < lamp ? clamp01(Math.sin(swap * Math.PI) * 1.3) : 0} />
          <Seated t={t} mood="sad" look={[1, 0]} lids={t > lamp ? 0.2 : 0} />
          <Desk t={t} glare={t > lamp ? 1.6 : 1} />
          {t < lamp ? (
            <g>
              <Person x={lerp(900, 880, swap)} y={lerp(1640, 1540, swap)} s={lerp(0.82, 0.6, swap)} robe={NKVD.robe} hat="nkvd" walk={t * 7} flip />
              <Person x={lerp(880, 900, swap)} y={lerp(1540, 1640, swap)} s={lerp(0.6, 0.82, swap)} robe="#4A4A30" hat="nkvd" walk={t * 7 + 2} flip />
            </g>
          ) : (
            <Interrogator t={t} armR={20} robe="#4A4A30" />
          )}
        </g>
      ),
      zoom: t > lamp ? [700, 1260, 1.25, 1.45] : [560, 1150, 1.0, 1.06],
    };
  },

  // heure 24 : comme ivre, mains qui tremblent, froid
  h24: ({t, m}) => {
    const mains = m.mains ?? 2.3;
    const froid = m.froid ?? 3.1;
    const sway = Math.sin(t * 2.4) * 6;
    return {
      el: (
        <g>
          <Room t={t} clock={12} />
          <g transform={`rotate(${sway} ${SX} ${SY})`}>
            <Seated t={t} mood="sad" lids={0.35} slump={0.2} tremble={t > mains ? 1 : 0} look={[0.6, 0.3]} />
          </g>
          <Desk t={t} />
          <Interrogator t={t} armR={30} />
          {t > froid && (
            <g opacity={clamp01((t - froid) / 0.3)}>
              <rect width={1080} height={1920} fill="#9FD0FF" opacity={0.14} />
              {Array.from({length: 4}).map((_, i) => {
                const k = (t * 0.8 + i / 4) % 1;
                return <ellipse key={i} cx={HEAD[0] + 70 + k * 120} cy={HEAD[1] + 30 - k * 60} rx={20 + k * 40} ry={14 + k * 24} fill="#fff" opacity={0.5 * (1 - k)} />;
              })}
            </g>
          )}
        </g>
      ),
      zoom: t > mains && t < froid ? [SX, SY - 200, 1.5, 1.6] : [480, 1250, 1.05, 1.15],
    };
  },

  // heure 48 : les yeux se ferment tout seuls, 3 secondes, le garde frappe ; encore, et encore
  h48: ({t, m}) => {
    const hits = [m.frappe ?? 2.9, m.e1 ?? 4.2, m.e2 ?? 4.7];
    const dt = lastHit(t, hits);
    const next = hits.find((h) => h > t) ?? 99;
    const closing = clamp01((t - 0.4) / 1.4);
    const lids = dt < 0.25 ? 0 : t < hits[0] ? closing : clamp01(1 - (next - t) / 0.35);
    return {
      el: (
        <g>
          <Room t={t} clock={12} />
          <Guard dt={dt} />
          <Seated t={t} lids={lids} slump={dt < 0.25 ? 0 : lids} mood={dt < 0.45 ? 'pain' : 'sad'} />
          <Desk t={t} />
          <Interrogator t={t} armR={20} />
          {dt < 0.4 && <Waves x={HEAD[0] - 60} y={HEAD[1] - 20} t={dt} side={-1} s={1.2} />}
          <Flash on={dt < 0.08} />
        </g>
      ),
      zoom: [HEAD[0], HEAD[1] + 80, 1.15, 1.35],
      shake: dt < 0.2 ? 16 : 0,
    };
  },

  // heure 72 : les murs respirent, la voix de ta femme dans le couloir… elle n'est pas là
  h72: ({t, m}) => {
    const fem = m.femme ?? 2.3;
    const la = m.la ?? 3.8;
    const ghost = t > fem - 0.3 ? clamp01((t - fem + 0.3) / 0.5) * (t > la ? clamp01(1 - (t - la) / 0.25) : 1) : 0;
    return {
      el: (
        <g>
          <Room t={t} breathe={1} door={t > fem - 0.4 ? clamp01((t - fem + 0.4) / 0.4) : 0} clock={-8} />
          {ghost > 0 && (
            <g opacity={ghost * (0.6 + 0.2 * Math.sin(t * 9))}>
              <Person x={885} y={1520} s={0.62} robe="#E8E0F0" skin="#E8E0F0" hat="none" armR={40} rim={0.4} />
            </g>
          )}
          <Seated t={t} lids={0.25} slump={0.15} mood="fear" look={[1, -0.1]} />
          <Desk t={t} />
          {t > fem && t < la && <Bubble x={700} y={980} t={t - fem} text="CHÉRI ?" w={280} />}
          <rect width={1080} height={1920} fill="#6A2AFF" opacity={0.06 + 0.05 * Math.sin(t * 3)} />
        </g>
      ),
      zoom: [620, 1150, 1.0, 1.12],
    };
  },

  // heure 96 : tu oublies tout ; les chevilles enflées
  h96: ({t, m}) => {
    const ch = m.chevilles ?? 3.1;
    const sw = t > ch ? easeOut((t - ch) / 0.6) : 0;
    return {
      el: (
        <g>
          <Room t={t} clock={12} />
          <Seated t={t} lids={0.45} slump={0.5} mood="sad" look={[0, 0.2]} />
          {[-1, 1].map((sd) => (
            <ellipse key={sd} cx={SX + sd * 62 * SS} cy={SY - 30} rx={26 + 30 * sw} ry={30 + 22 * sw} fill="#6A2A2A" stroke={K.red} strokeWidth={6} opacity={0.4 + 0.6 * sw} filter="url(#glowS)" />
          ))}
          <Desk t={t} />
          <Interrogator t={t} armR={20} />
          {t < ch && [0, 1, 2].map((i) => {
            const k = (t * 0.6 + i / 3) % 1;
            return <text key={i} x={HEAD[0] - 120 + i * 120} y={HEAD[1] - 160 - k * 120} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={90} fill={K.red} opacity={1 - k}>?</text>;
          })}
        </g>
      ),
      zoom: t > ch - 0.1 ? [SX, SY - 60, 1.6, 1.75] : [HEAD[0] + 80, HEAD[1] + 120, 1.25, 1.35],
    };
  },

  // jour 5 : le cœur cogne, électrocardiogramme ; tu pleures
  j5: ({t, m}) => {
    const pl = m.pleures ?? 2.5;
    const beat = Math.pow(Math.max(0, Math.sin(t * 2 * Math.PI * 2.4)), 8);
    const chest: [number, number] = [SX + 20, SY - 300 * SS];
    return {
      el: (
        <g>
          <Room t={t} clock={12} />
          <Seated t={t} lids={0.3} slump={0.35} mood="sad" look={[0.2, 0.3]} />
          <g transform={`translate(${chest[0]} ${chest[1]}) scale(${0.9 + 0.35 * beat})`}>
            <path d="M0 30 C-60 -10 -50 -60 -14 -56 C0 -54 0 -40 0 -36 C0 -40 0 -54 14 -56 C50 -60 60 -10 0 30Z" fill={K.red} filter="url(#glow)" />
          </g>
          {t > pl && [0, 1].map((i) => {
            const k = ((t - pl) * 1.4 + i * 0.5) % 1;
            return <path key={i} d={`M${HEAD[0] - 26 + i * 50} ${HEAD[1] - 10 + k * 90} q-8 14 0 20 q8 -6 0 -20Z`} fill="#9FD8FF" opacity={1 - k} />;
          })}
          <Desk t={t} glare={0.8} />
          <g transform="translate(0 1780)">
            <rect x={0} y={-90} width={1080} height={180} fill="#050808" opacity={0.85} />
            <path d={Array.from({length: 54}).map((_, i) => {
              const x = i * 20;
              const ph = (x / 1080 * 6 - t * 2.4 * 1.0) % 1;
              const pp = ((ph % 1) + 1) % 1;
              const y = pp > 0.45 && pp < 0.5 ? -70 : pp > 0.5 && pp < 0.55 ? 50 : 0;
              return `${i ? 'L' : 'M'}${x} ${y}`;
            }).join(' ')} stroke="#4CFF8A" strokeWidth={6} fill="none" filter="url(#glowS)" />
          </g>
        </g>
      ),
      zoom: t < pl - 0.2 ? [chest[0], chest[1], 1.4, 1.5] : [HEAD[0], HEAD[1] + 40, 1.6, 1.7],
      shake: beat > 0.6 ? 3 : 0,
    };
  },

  // jour 7 : la feuille, « espion japonais », tu signes
  j7: ({t, m}) => {
    const jap = m.japonais ?? 2.2;
    const sig = m.signe ?? 4.4;
    const sk = clamp01((t - sig) / 0.9);
    return {
      el: (
        <g>
          <Table t={t} candle={false} />
          <circle cx={540} cy={900} r={600} fill="#FFF4C8" opacity={0.12} />
          <g transform={`translate(0 ${lerp(-900, 0, easeOut(t / 0.5))})`}>
            <Parchment x={540} y={1200} w={760} h={900} rot={-2}>
              <text x={0} y={-330} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={50} fill={K.ink}>PROCÈS-VERBAL</text>
              <text x={0} y={-260} textAnchor="middle" fontFamily="Georgia, serif" fontSize={36} fill={K.ink}>N.K.V.D. — Moscou, 1937</text>
              {[0, 1, 2].map((i) => <line key={i} x1={-300} y1={-180 + i * 50} x2={300 - i * 70} y2={-180 + i * 50} stroke={K.ink} strokeWidth={6} opacity={0.6} />)}
              <text x={0} y={20} textAnchor="middle" fontFamily="Georgia, serif" fontSize={40} fill={K.ink}>Je reconnais être</text>
              {t > jap && (
                <g transform={`translate(0 110) scale(${pop((t - jap) / 0.4)})`}>
                  <text x={0} y={0} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={86} fill={K.red}>UN ESPION JAPONAIS</text>
                </g>
              )}
              <line x1={-60} y1={330} x2={300} y2={330} stroke={K.ink} strokeWidth={4} />
              {t > sig && <path d="M-40 320 q30 -60 50 0 t50 -10 q20 -40 40 0 t60 -20 q30 10 60 -10" stroke="#1A2A6A" strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - sk)} />}
            </Parchment>
          </g>
          {t > sig - 0.4 && (
            <g transform={`translate(${lerp(500, 840, sk)} ${1520 + Math.sin(t * 20) * 12})`}>
              <Quill x={0} y={0} t={t} />
              <rect x={10} y={-10} width={340} height={80} rx={40} fill="#5A4A4A" transform="rotate(-20)" />
            </g>
          )}
        </g>
      ),
      zoom: t > sig ? [700, 1520, 1.2, 1.35] : [540, 1100, 1.0, 1.08],
    };
  },

  // tu dors 14 heures… et au réveil : 10 ans de camp
  dort: ({t, m}) => {
    const st = m.camp ?? 2;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="url(#bricks)" />
          <rect y={1420} width={1080} height={500} fill="url(#floorGrad)" />
          <g transform="translate(560 500)">
            <rect width={140} height={160} rx={70} fill="#9FB8D8" />
            <g stroke="#3A2A22" strokeWidth={10}><line x1={35} y1={10} x2={35} y2={160} /><line x1={70} y1={0} x2={70} y2={160} /><line x1={105} y1={10} x2={105} y2={160} /></g>
          </g>
          <g transform="translate(180 1600) rotate(90) scale(0.95)">
            <Toi pose={POSES.stand} x={0} y={0} costume={ING} mood="calm" lids={t > st - 0.6 ? 1 - clamp01((t - st + 0.6) / 0.3) : 1} />
          </g>
          {t < st - 0.6 && [0, 1, 2].map((i) => <text key={i} x={760 + i * 50} y={1340 - i * 60 - ((t * 40) % 30)} fontFamily={FONTC} fontWeight={900} fontSize={60 + i * 16} fill="#fff" opacity={0.85}>Z</text>)}
          {t > st && (
            <g transform={`translate(540 950) rotate(-10) scale(${lerp(2.2, 1, easeOut((t - st) / 0.25))})`} opacity={clamp01((t - st) / 0.1)}>
              <rect x={-330} y={-90} width={660} height={180} rx={14} fill="#00000066" stroke={K.red} strokeWidth={14} />
              <text x={0} y={34} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={96} fill={K.red}>10 ANS DE CAMP</text>
            </g>
          )}
        </g>
      ),
      zoom: [540, 1300, 1.0, 1.08],
      shake: t > st && t < st + 0.2 ? 12 : 0,
    };
  },

  // deux ans plus tard : l'homme qui dirigeait ces nuits — Nikolaï Iejov — est arrêté
  iejov: ({t, m}) => {
    const nom = m.nom ?? 2.4;
    const arr = m.arrete ?? 3.5;
    const k = clamp01((t - arr + 0.4) / 0.5);
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#C9BC98" />
          <rect y={1060} width={1080} height={480} fill="#3E5A48" />
          <rect x={300} y={560} width={480} height={300} fill="#7A1E1E" />
          <path d="M540 600 L556 650 L608 650 L566 680 L582 730 L540 700 L498 730 L514 680 L472 650 L524 650Z" fill={K.gold} />
          <rect y={1540} width={1080} height={380} fill="#5A4A3A" />
          <Person x={540} y={1640} s={0.92} robe="#3A4A3A" hat="nkvd" armR={t < arr ? 30 : 150} armL={t < arr ? 30 : 150} />
          <rect x={200} y={1360} width={680} height={50} fill="url(#woodGrad)" stroke="#2A1A10" strokeWidth={6} />
          <rect x={240} y={1410} width={600} height={300} fill={K.woodDark} />
          <Person x={lerp(-200, 330, k)} y={1700} s={0.9} robe={NKVD.robe} hat="nkvd" armR={110} walk={k < 1 ? t * 8 : undefined} />
          <Person x={lerp(1280, 750, k)} y={1700} s={0.9} robe={NKVD.robe} hat="nkvd" armR={110} walk={k < 1 ? t * 8 : undefined} flip />
          {t > nom && (
            <g transform={`translate(540 1000) scale(${pop((t - nom) / 0.4)})`}>
              <rect x={-260} y={-56} width={520} height={100} rx={10} fill={K.night} stroke={K.red} strokeWidth={5} />
              <text x={0} y={18} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={60} fill="#fff">NIKOLAÏ IEJOV</text>
            </g>
          )}
        </g>
      ),
      zoom: [540, 1250, 1.0, 1.08],
      shake: t > arr && t < arr + 0.2 ? 10 : 0,
    };
  },

  // enfermé à son tour, sous la même lampe ; il avoue tout
  iejovFin: ({t, m}) => {
    const av = m.avoue ?? 1.6;
    return {
      el: (
        <g>
          <Room t={t} clock={6} />
          <Stool />
          <Person x={SX} y={SY} s={0.95} robe="#3A3A3A" hat="none" armL={10} armR={t > av ? 60 : 10} lean={4} />
          <Desk t={t} glare={1.3} />
          <Interrogator t={t} armR={60} />
          {t > av && <Bubble x={420} y={880} t={t - av} text="J'AVOUE TOUT." w={460} />}
        </g>
      ),
      zoom: [SX + 100, SY - 400, 1.1, 1.3],
    };
  },
};
