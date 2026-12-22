// Épisode 04 — « Qu'est-ce que ça fait d'avoir les jambes écrasées » : les brodequins (Cartouche, Paris 1721).
import React from 'react';
import {K, clamp01, ease, easeOut, lerp, pop} from './theme';
import {POSES, Toi, mixPose, walkPose} from './Toi';
import {Head} from './Head';
import {Crowd, Person} from './People';
import {Candle, Cell, Torch} from './Sets';
import {Parchment, Quill, Waves, type SceneProps} from './Shots';
import {Bubble} from './ShotsCalas';

type Out = {el: React.ReactNode; zoom?: [number, number, number, number]; shake?: number};
const CART = {torso: '#5A2A1A', legs: '#2A1A12'};
const FONTC = "'Roboto Condensed', sans-serif";
const SX = 400;
const SY = 1700;
const SS = 1.05;
const HEAD: [number, number] = [SX, SY - 450 * SS];
const LEGS: [number, number] = [SX, SY - 70];

const lastHit = (t: number, hits: number[]) => {
  const h = hits.filter((x) => x <= t).pop();
  return h === undefined ? 9 : t - h;
};
const Flash: React.FC<{on: boolean; o?: number}> = ({on, o = 0.3}) => (on ? <rect x={-300} y={-300} width={1680} height={2520} fill="#fff" opacity={o} /> : null);

// ── Décors ──
const Room: React.FC<{t: number}> = ({t}) => (
  <g>
    <Cell t={t} window />
    <rect x={0} y={1520} width={1080} height={400} fill="#000" opacity={0.15} />
  </g>
);

const Bench: React.FC = () => (
  <g fill={K.woodDark} stroke="#1A0E08" strokeWidth={5}>
    <rect x={SX - 260} y={SY - 175 * SS} width={520} height={30} rx={8} />
    <rect x={SX - 240} y={SY - 150 * SS} width={22} height={150 * SS} />
    <rect x={SX + 218} y={SY - 150 * SS} width={22} height={150 * SS} />
  </g>
);

// les brodequins : 4 planches autour des deux jambes, cordes, coins enfoncés (n), écrasement (sq 0..1)
const Boots: React.FC<{n: number; sq?: number; feet?: number; bones?: number; t: number}> = ({n, sq = 0, feet = 0, bones = 0, t}) => {
  const top = SY - 150 * SS;
  const bot = SY - 20;
  const gap = lerp(20, 4, sq);
  const w = lerp(64, 54, sq);
  const xs = [-2 * w - gap * 1.5, -w - gap / 2, gap / 2, w + gap * 1.5];
  const footCol = feet < 0.5 ? K.body : feet < 1 ? '#6A3A8A' : '#5A6A8A';
  return (
    <g>
      {/* pieds qui dépassent */}
      {[-1, 1].map((sd) => <ellipse key={sd} cx={SX + sd * 62 * SS} cy={SY - 10} rx={42} ry={20} fill={footCol} stroke={feet > 0.5 ? '#B06AE0' : K.red} strokeWidth={4} filter="url(#glowS)" />)}
      {xs.map((x, i) => (
        <rect key={i} x={SX + x} y={top} width={w} height={bot - top} rx={6} fill={i % 2 ? '#8A5A30' : '#7A4A26'} stroke="#2A1A10" strokeWidth={5} />
      ))}
      {[0.18, 0.5, 0.82].map((k) => <rect key={k} x={SX + xs[0] - 10} y={lerp(top, bot, k) - 10} width={xs[3] + w - xs[0] + 20} height={20} rx={8} fill="#C9A05A" stroke="#5A3E1E" strokeWidth={4} />)}
      {/* coins enfoncés (entre les planches du milieu) */}
      {Array.from({length: n}).map((_, i) => {
        const x = SX + (i % 2 ? xs[2] - gap / 2 : xs[1] + w + gap / 2) + (i % 2 ? 0 : 0);
        const y = top + 30 + Math.floor(i / 2) * ((bot - top - 60) / 4);
        return <path key={i} d={`M${x - 12} ${y - 30} L${x + 12} ${y - 30} L${x} ${y + 40}Z`} fill="#C98A4A" stroke="#3A2414" strokeWidth={4} />;
      })}
      {/* os des tibias qui plient (rayons X) */}
      {bones > 0 && [-1, 1].map((sd) => (
        <path key={sd} d={`M${SX + sd * 70} ${top - 10} Q${SX + sd * (70 - 40 * bones)} ${(top + bot) / 2} ${SX + sd * 64} ${bot}`} stroke={K.bone} strokeWidth={14} fill="none" strokeLinecap="round" filter="url(#glow)" opacity={0.9} />
      ))}
      {bones > 0 && <Waves x={SX + 140} y={(top + bot) / 2} t={t} side={1} s={0.8} />}
    </g>
  );
};

// toi, assis sur le banc, jambes dans les brodequins
const Seated: React.FC<{t: number; mood?: any; slump?: number; lids?: number; tremble?: number}> = ({t, mood = 'fear', slump = 0, lids = 0, tremble = 0}) => {
  const tr = tremble * Math.sin(t * 55) * 4;
  return (
    <g>
      <Bench />
      <g transform={`translate(${tr} 0)`}>
        <Toi pose={mixPose(POSES.sit, POSES.sitSlump, slump)} x={SX} y={SY} s={SS} costume={CART} mood={mood} lids={lids} look={[1, 0]} />
      </g>
    </g>
  );
};

// bourreau au maillet : coup à chaque instant de "hits"
const Executioner: React.FC<{t: number; hits: number[]; x?: number}> = ({t, hits, x = 800}) => {
  const dt = lastHit(t, hits);
  const next = hits.find((h) => h > t) ?? 99;
  const up = clamp01(1 - (next - t) / 0.35);
  const arm = dt < 0.15 ? lerp(165, 60, dt / 0.15) : lerp(60, 165, Math.max(up, clamp01((dt - 0.15) / 0.6) * 0.3));
  return <Person x={x} y={SY + 10} s={0.95} robe="#141010" hat="hood" armR={arm} armL={30} hold="hammer" flip />;
};

const TortureShot: React.FC<{t: number; n: number; hits?: number[]; sq?: number; feet?: number; bones?: number; mood?: any; slump?: number; lids?: number; extra?: React.ReactNode; doctor?: number}> = ({t, n, hits = [], sq = 0, feet = 0, bones = 0, mood = 'pain', slump = 0, lids = 0, extra, doctor}) => {
  const dt = lastHit(t, hits);
  return (
    <g>
      <Room t={t} />
      <Seated t={t} mood={dt < 0.5 ? 'pain' : mood} slump={slump} lids={lids} tremble={dt < 0.5 ? 1 : 0} />
      <Boots n={n} sq={sq} feet={feet} bones={bones} t={t} />
      {doctor !== undefined && <Person x={lerp(-150, 150, ease(clamp01(doctor / 0.6)))} y={SY + 20} s={0.85} robe="#1A1A1A" hat="wig" armR={80} walk={doctor < 0.6 ? doctor * 8 : undefined} />}
      <Executioner t={t} hits={hits} />
      {dt < 0.45 && <Waves x={SX + 150} y={SY - 90} t={dt} side={1} s={1.1} />}
      {extra}
      <Flash on={dt < 0.08} />
    </g>
  );
};

const Paris: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#sunset)" />
    <circle cx={300} cy={1060} r={340} fill="url(#sunGlow)" />
    <g fill="#3A1A1E">
      {/* Notre-Dame : deux tours + flèche */}
      <rect x={520} y={760} width={130} height={420} />
      <rect x={760} y={760} width={130} height={420} />
      <rect x={640} y={900} width={130} height={280} />
      <circle cx={705} cy={960} r={40} fill="#E8A04A" />
      <path d="M920 1180 L940 820 L960 1180Z" />
      <path d="M0 1180 L0 1020 L120 990 L200 1030 L320 990 L440 1040 L440 1180Z" />
    </g>
    <rect y={1180} width={1080} height={300} fill="#3A1A2A" />
    {Array.from({length: 6}).map((_, i) => <path key={i} d={`M0 ${1210 + i * 40} Q270 ${1200 + i * 40 + Math.sin(t * 2 + i) * 6} 540 ${1210 + i * 40} T1080 ${1210 + i * 40}`} stroke="#E07050" strokeWidth={2} fill="none" opacity={0.5 - i * 0.06} />)}
    <rect y={1480} width={1080} height={440} fill="url(#cobbles)" />
    <rect width={1080} height={700} fill="url(#topFade)" />
  </g>
);

const Greve: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#dusk)" />
    {/* Hôtel de Ville */}
    <rect x={80} y={680} width={920} height={560} fill="#8A6A5A" stroke="#3A2A20" strokeWidth={6} />
    <path d="M60 690 L540 520 L1020 690Z" fill="#4A3A40" />
    <rect x={470} y={540} width={140} height={160} fill="#6A5A50" />
    <circle cx={540} cy={610} r={34} fill="#F4EEE2" />
    {[0, 1, 2].map((r) => Array.from({length: 8}).map((_, c) => <rect key={`${r}${c}`} x={130 + c * 110} y={740 + r * 150} width={50} height={90} rx={25} fill={(r + c) % 4 === 1 ? K.gold : '#2A1E1A'} />))}
    <rect y={1240} width={1080} height={680} fill="url(#cobbles)" />
    <rect width={1080} height={600} fill="url(#topFade)" />
  </g>
);

export const SCENES_BROD: Record<string, (p: SceneProps) => Out> = {
  // HOOK : maillet, coins, jambes écrasées ; coups calés sur les zooms (0,9 s / 1,45 s) puis un dernier
  bHook: ({t, d}) => {
    const hits = [0.85, 1.4, 2.3, d - 0.5];
    const n = 2 + hits.filter((h) => h <= t).length;
    return {
      // image claire dès la 1re frame : grande lueur chaude sur la scène
      el: (
        <g>
          <TortureShot t={t} n={Math.min(n, 6)} hits={hits} sq={clamp01(n / 8)} bones={t > 2.3 ? 0.5 : 0} />
          <circle cx={SX + 120} cy={SY - 380} r={760} fill="url(#torchLight)" opacity={0.55} style={{mixBlendMode: 'screen'}} />
          <rect width={1080} height={1920} fill="#FFB060" opacity={0.12} style={{mixBlendMode: 'screen'}} />
        </g>
      ),
      zoom: [SX + 60, SY - 300, 1, 1],
      shake: lastHit(t, hits) < 0.2 ? 16 : 0,
    };
  },

  paris: ({t}) => ({
    el: (
      <g>
        <Paris t={t} />
        <Crowd y={1760} n={8} seed={31} t={t} color="#1E1214" />
      </g>
    ),
    zoom: [600, 1000, 1.0, 1.1],
  }),

  // avis de recherche : CARTOUCHE
  cartouche: ({t}) => ({
    el: (
      <g>
        <rect width={1080} height={1920} fill="url(#stones)" />
        <Torch x={150} y={800} t={t} />
        <Torch x={930} y={800} t={t} />
        <Parchment x={540} y={1080} w={680} h={900} rot={-3}>
          <text x={0} y={-330} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={64} fill={K.ink}>AVIS</text>
          <text x={0} y={-270} textAnchor="middle" fontFamily="Georgia, serif" fontSize={34} fill={K.ink}>de par le Roy</text>
          <g transform="translate(0 -60) scale(2.4)">
            <Head mood="defiant" look={[0, 0]} />
          </g>
          <rect x={-300} y={120} width={600} height={300} fill="url(#paperGrad)" />
          <text x={0} y={210} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={110} fill={K.red}>CARTOUCHE</text>
          <text x={0} y={290} textAnchor="middle" fontFamily="Georgia, serif" fontSize={40} fill={K.ink}>voleur — chef de bande</text>
          <text x={0} y={350} textAnchor="middle" fontFamily="Georgia, serif" fontSize={34} fill={K.ink}>Paris, 1721</text>
        </Parchment>
      </g>
    ),
    zoom: [540, 1050, 1.0, 1.1],
  }),

  // on t'attrape (gardes) ; on veut les noms de ta bande
  attrape: ({t, m}) => {
    const noms = m.noms ?? 1.6;
    const k = ease(clamp01(t / 0.5));
    return {
      el: (
        <g>
          <Paris t={t} />
          <Toi pose={mixPose(walkPose(t * 8), POSES.tied, k)} x={540} y={1800} s={0.85} costume={CART} mood="defiant" look={[-1, 0]} />
          <Person x={lerp(-100, 330, k)} y={1800} s={0.85} robe="#2A3A6A" hat="tricorne" armR={100} walk={k < 1 ? t * 8 : undefined} />
          <Person x={lerp(1180, 760, k)} y={1800} s={0.85} robe="#2A3A6A" hat="tricorne" hold="halberd" armL={20} walk={k < 1 ? t * 8 : undefined} flip />
          {t > noms && <Bubble x={420} y={880} t={t - noms} text="LES NOMS !" w={400} />}
          {t > noms && [0, 1, 2, 3, 4].map((i) => (
            <text key={i} x={180 + i * 180} y={1140 + (i % 2) * 60} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={80} fill="#fff" opacity={clamp01((t - noms - i * 0.08) / 0.2)}>?</text>
          ))}
        </g>
      ),
      zoom: [540, 1300, 1.0, 1.08],
    };
  },

  // on t'assoit, on place tes jambes entre les planches, on serre ; « les brodequins »
  pose: ({t, m}) => {
    const place = m.place ?? 1;
    const serre = m.serrees ?? 3.5;
    const nom = m.brodequins ?? 6.6;
    const boards = clamp01((t - place) / 0.6);
    return {
      el: (
        <g>
          <Room t={t} />
          <Seated t={t} mood="fear" />
          {boards > 0 && <g opacity={boards} transform={`translate(0 ${(1 - boards) * 80})`}><Boots n={0} sq={t > serre ? 0.2 : 0} t={t} /></g>}
          <Person x={lerp(1150, 800, ease(clamp01(t / 0.7)))} y={SY + 10} s={0.95} robe="#141010" hat="hood" armR={60} armL={60} walk={t < 0.7 ? t * 8 : undefined} flip />
          {t > nom && (
            <g transform={`translate(540 980) scale(${pop((t - nom) / 0.4)})`}>
              <rect x={-300} y={-60} width={600} height={110} rx={10} fill={K.night} stroke={K.red} strokeWidth={5} />
              <text x={0} y={20} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={70} fill="#fff">LES BRODEQUINS</text>
            </g>
          )}
        </g>
      ),
      zoom: t > place ? [SX + 80, SY - 160, 1.2, 1.4] : [540, 1300, 1.0, 1.05],
    };
  },

  // le bourreau prend le maillet et le coin, il l'enfonce
  bourreau: ({t, m}) => ({
    el: <TortureShot t={t} n={t > (m.enfonce ?? 2.2) ? 1 : 0} hits={[m.enfonce ?? 2.2]} mood="fear" />,
    zoom: [600, 1350, 1.0, 1.08],
    shake: lastHit(t, [m.enfonce ?? 2.2]) < 0.2 ? 14 : 0,
  }),

  // coin 1 : l'étau ; chaque coup résonne jusque dans ta mâchoire
  coin1: ({t, m}) => {
    const jaw = m.machoire ?? 4.6;
    const hits = [0.1, 2.9, jaw - 0.1];
    return {
      el: <TortureShot t={t} n={1} hits={hits} sq={0.25} extra={t > jaw - 0.2 ? <Waves x={HEAD[0] + 40} y={HEAD[1] + 20} t={t} side={1} s={0.9} /> : null} />,
      zoom: t > jaw - 0.3 ? [HEAD[0], HEAD[1] + 40, 1.5, 1.6] : [SX + 60, SY - 150, 1.3, 1.45],
      shake: lastHit(t, hits) < 0.2 ? 14 : 0,
    };
  },

  // coin 2 : le sang ne passe plus, pieds violets puis insensibles
  coin2: ({t, m}) => {
    const vio = m.violets ?? 2.4;
    const plus = m.plus ?? 4;
    const hits = [0.1];
    return {
      el: <TortureShot t={t} n={2} hits={hits} sq={0.4} feet={t > plus ? 1 : t > vio - 0.2 ? 0.7 : 0} mood="fear" />,
      zoom: t > vio - 0.3 ? [SX, SY - 40, 1.6, 1.7] : [SX + 60, SY - 150, 1.3, 1.4],
      shake: lastHit(t, hits) < 0.2 ? 14 : 0,
    };
  },

  // coin 3 : les tibias plient ; le bois grince… ou tes os
  coin3: ({t, m}) => {
    const gr = m.grincer ?? 2.5;
    const hits = [0.1, gr];
    return {
      el: <TortureShot t={t} n={3} hits={hits} sq={0.55} feet={1} bones={clamp01((t - 0.4) / 1.5) * 0.8} />,
      zoom: [SX + 40, SY - 120, 1.4, 1.55],
      shake: lastHit(t, hits) < 0.2 ? 14 : 0,
    };
  },

  // coin 4 : souffle coupé, sueur, nausée ; le médecin vérifie
  coin4: ({t, m}) => {
    const med = m.medecin ?? 3.4;
    const hits = [0.1];
    const sweat = clamp01((t - 1.8) / 0.4);
    return {
      el: (
        <TortureShot t={t} n={4} hits={hits} sq={0.65} feet={1} bones={0.8} slump={0.4} lids={0.4} doctor={t > med - 0.3 ? t - med + 0.3 : undefined}
          extra={sweat > 0 ? (
            <g>
              {[0, 1, 2, 3].map((i) => {
                const k = (t * 0.9 + i / 4) % 1;
                return <path key={i} d={`M${HEAD[0] - 70 + i * 45} ${HEAD[1] - 50 + k * 120} q-8 14 0 20 q8 -6 0 -20Z`} fill="#BFE4FF" opacity={sweat * (1 - k)} />;
              })}
              <rect width={1080} height={1920} fill="#6AA04A" opacity={0.08 * sweat} />
            </g>
          ) : null} />
      ),
      zoom: t < med - 0.3 ? [HEAD[0], HEAD[1] + 60, 1.4, 1.5] : [400, 1350, 1.05, 1.1],
      shake: lastHit(t, hits) < 0.2 ? 14 : 0,
    };
  },

  // on te demande les noms ; tu te tais
  noms: ({t, m}) => {
    const tais = m.tais ?? 1;
    return {
      el: (
        <TortureShot t={t} n={4} sq={0.65} feet={1} bones={0.8} mood={t > tais ? 'defiant' : 'pain'} slump={0.2}
          extra={
            <g>
              <Person x={700} y={SY + 10} s={0.9} robe="#8A1A1A" hat="judge" hold="paper" armL={70} flip />
              <Bubble x={720} y={900} t={t} text="LES NOMS !" w={380} />
              {t > tais && (
                <g transform={`translate(${HEAD[0] - 30} ${HEAD[1] + 20}) scale(${pop((t - tais) / 0.3)})`}>
                  <rect x={-40} y={-10} width={80} height={14} rx={6} fill={K.red} />
                </g>
              )}
            </g>
          } />
      ),
      zoom: [520, 1300, 1.05, 1.15],
    };
  },

  // coins 5, 6… 8 : les genoux craquent ; tu ne dis rien
  coins58: ({t, m}) => {
    const hits = [0.1, m.six ?? 0.8, m.genoux ?? 1.4, m.huit ?? 2.2];
    const n = 4 + hits.filter((h) => h <= t).length;
    return {
      el: <TortureShot t={t} n={Math.min(8, n === 7 ? 7 : n)} hits={hits} sq={lerp(0.7, 1, clamp01((n - 4) / 4))} feet={1} bones={1} mood={t > (m.rien ?? 3.2) ? 'defiant' : 'pain'} slump={0.3} />,
      zoom: t > (m.rien ?? 3.2) - 0.2 ? [HEAD[0], HEAD[1] + 60, 1.45, 1.55] : [SX + 60, SY - 200, 1.2, 1.35],
      shake: lastHit(t, hits) < 0.22 ? 18 : 0,
    };
  },

  // souvenir : ta bande t'a juré qu'elle viendrait te libérer
  serment: ({t, m}) => {
    const jur = m.viendront ?? 2.3;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="url(#bricks)" />
          <rect width={1080} height={1920} fill="#E8A04A" opacity={0.12} />
          <rect y={1400} width={1080} height={520} fill="url(#floorGrad)" />
          <rect x={160} y={1380} width={760} height={50} fill="url(#woodGrad)" stroke="#2A1A10" strokeWidth={6} />
          <Candle x={540} y={1380} t={t} h={100} />
          {[[230, '#4A3A2A', 'tricorne'], [400, '#3A2A3A', 'cap'], [700, '#2A3A2A', 'tricorne'], [870, '#5A2A2A', 'beret']].map(([x, c, h], i) => (
            <Person key={i} x={x as number} y={1650} s={0.78} robe={c as string} hat={h as any} armR={i < 2 ? 120 : 30} armL={i >= 2 ? 120 : 30} flip={i >= 2} />
          ))}
          <Toi pose={POSES.stand} x={555} y={1700} s={0.8} costume={CART} mood="calm" look={[0, 0]} />
          {t > jur && <Bubble x={540} y={880} t={t - jur} text="ON VIENDRA TE CHERCHER !" w={720} />}
          {/* bords « souvenir » */}
          <rect width={1080} height={1920} fill="none" stroke="#E8D8B0" strokeWidth={30} opacity={0.5} />
        </g>
      ),
      zoom: [540, 1300, 1.0, 1.08],
    };
  },

  // 28 novembre, place de Grève : tu cherches tes amis… personne ne vient
  greve: ({t, m}) => {
    const look = m.cherches ?? 3.8;
    const nobody = m.personne ?? 4.6;
    const pan = t > look ? ease(clamp01((t - look) / 1.2)) : 0;
    return {
      el: (
        <g>
          <Greve t={t} />
          <rect x={300} y={1230} width={480} height={60} fill="url(#woodGrad)" stroke="#2A1A10" strokeWidth={6} />
          {[330, 520, 720].map((x) => <rect key={x} x={x} y={1290} width={34} height={260} fill={K.woodDark} />)}
          <g transform="translate(540 1230) scale(0.7)">
            <Toi pose={mixPose(POSES.stand, POSES.tied, 1)} x={0} y={0} costume={CART} mood={t > nobody ? 'sad' : 'calm'} look={[Math.sin(t * 1.5), 0.3]} />
          </g>
          <Person x={700} y={1230} s={0.6} robe="#141010" hat="hood" hold="hammer" flip />
          <Crowd y={1720} n={10} seed={41} t={t} />
          <Crowd y={1920} n={9} seed={43} t={t} color="#0E0806" />
          {t > nobody && <rect width={1080} height={1920} fill="#000" opacity={0.25 * clamp01((t - nobody) / 0.4)} />}
        </g>
      ),
      zoom: [lerp(540, 540, pan), lerp(1150, 1650, pan), 1.15, 1.25],
    };
  },

  // alors tu parles toute la nuit : des dizaines de noms
  aveux: ({t, m}) => {
    const n0 = m.noms ?? 2.5;
    const scroll = t > n0 - 0.6 ? (t - n0 + 0.6) * 180 : 0;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="url(#stones)" />
          <circle cx={300} cy={1200} r={600} fill="url(#torchLight)" opacity={0.6} />
          <Toi pose={POSES.sit} x={260} y={1760} s={0.9} costume={CART} mood="sad" look={[1, 0.3]} />
          <rect x={420} y={1400} width={620} height={50} fill="url(#woodGrad)" stroke="#2A1A10" strokeWidth={6} />
          <rect x={460} y={1450} width={540} height={300} fill={K.woodDark} />
          <Candle x={500} y={1400} t={t} h={90} />
          <g transform={`translate(0 ${-scroll})`}>
            <Parchment x={770} y={1050 + 400} w={420} h={1400} rot={-1}>
              {Array.from({length: 16}).map((_, i) => (
                <g key={i} opacity={clamp01((t - 0.3 - i * 0.15) / 0.2)}>
                  <text x={-180} y={-610 + i * 78} fontFamily="Georgia, serif" fontSize={36} fill={K.ink}>{i + 1}.</text>
                  <path d={`M-120 ${-620 + i * 78} q20 -18 40 0 t40 -6 q25 -16 45 2 t50 -8 q20 10 ${60 + (i * 37) % 80} -4`} stroke={K.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
                </g>
              ))}
            </Parchment>
          </g>
          <Quill x={940} y={1380} t={t} />
        </g>
      ),
      zoom: [640, 1250, 1.0, 1.1],
    };
  },
};
