// Épisode 08 — « Qu'est-ce que ça fait d'être découpé morceau par morceau » : le lingchi (Pékin, 1905).
// Entailles en néon rouge sur le corps rayons X : aucun gore réaliste.
import React from 'react';
import {K, clamp01, ease, easeOut, lerp, pop} from './theme';
import {POSES, Toi, mixPose, walkPose} from './Toi';
import {Person} from './People';
import {Parchment, Waves, type SceneProps} from './Shots';

type Out = {el: React.ReactNode; zoom?: [number, number, number, number]; shake?: number};
type P = [number, number];
const FONTC = "'Roboto Condensed', sans-serif";
const PRIS = {torso: '#2A2420', legs: '#1E1A18'};
const BOURREAU = {robe: '#7A1E1A', hat: 'qing' as const, hatColor: '#1A1A1E'};
const SOLDAT = {robe: '#2A3A6A', hat: 'kepi' as const, hatColor: '#B3262A'};
const PX = 540;
const GROUND = 1660;
const S = 1.1;
const at = (p: P): P => [PX + p[0] * S, GROUND + p[1] * S];
const HEAD = at([0, -560]);

// entailles (coordonnées du corps, pose « attaché »)
const CUTS: {a: P; b: P}[] = [
  {a: [-46, -430], b: [-8, -398]}, // 1 : poitrine gauche
  {a: [46, -430], b: [8, -398]}, // 2 : poitrine droite
  {a: [-70, -440], b: [-60, -380]}, // 3-4 : bras
  {a: [70, -440], b: [60, -380]},
  {a: [-30, -350], b: [20, -330]}, // 5+
  {a: [-36, -300], b: [10, -290]},
  {a: [30, -310], b: [-10, -296]},
  {a: [-40, -200], b: [-30, -150]},
  {a: [40, -200], b: [30, -150]},
  {a: [-20, -250], b: [24, -236]},
];

const lastHit = (t: number, hits: number[]) => {
  const h = hits.filter((x) => x <= t).pop();
  return h === undefined ? 9 : t - h;
};

const Cuts: React.FC<{n: number; fresh?: number; t: number}> = ({n, fresh = 9, t}) => (
  <g filter="url(#glowS)">
    {CUTS.slice(0, n).map((c, i) => {
      const a = at(c.a);
      const b = at(c.b);
      const isNew = i === n - 1;
      const k = isNew ? clamp01(fresh / 0.15) : 1;
      return (
        <g key={i}>
          <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], k)} y2={lerp(a[1], b[1], k)} stroke={K.red} strokeWidth={isNew && fresh < 0.6 ? 12 : 8} strokeLinecap="round" opacity={0.75 + 0.25 * Math.sin(t * 6 + i)} />
          {k >= 1 && [0, 1].map((j) => {
            const d = ((t * 0.5 + j * 0.5 + i * 0.13) % 1);
            const x = lerp(a[0], b[0], 0.3 + j * 0.4);
            const y = lerp(a[1], b[1], 0.3 + j * 0.4);
            return <line key={j} x1={x} y1={y} x2={x} y2={y + 10 + d * 50} stroke={K.red} strokeWidth={4} strokeLinecap="round" opacity={0.7 * (1 - d)} />;
          })}
        </g>
      );
    })}
  </g>
);

const Roofs: React.FC<{y: number; color: string; s?: number}> = ({y, color, s = 1}) => (
  <g fill={color} transform={`translate(0 ${y}) scale(1 ${s})`}>
    {[[-40, 260], [260, 300], [600, 240], [880, 280]].map(([x, w], i) => (
      <g key={i}>
        <rect x={x + 30} y={-140} width={w - 60} height={140} />
        <path d={`M${x - 20} -140 Q${x + w / 2} -170 ${x + w + 20} -140 L${x + w - 20} -200 Q${x + w / 2} -186 ${x + 20} -200Z`} />
        <path d={`M${x - 20} -140 q-10 -6 -14 -24 M${x + w + 20} -140 q10 -6 14 -24`} stroke={color} strokeWidth={8} fill="none" />
      </g>
    ))}
  </g>
);

// place du marché, plein jour (fond clair)
const Square: React.FC<{t: number; crowd?: number; near?: number; haze?: number}> = ({t, crowd = 1, near = 0, haze = 0}) => (
  <g>
    <rect width={1080} height={1920} fill="#E9D8B4" />
    <rect width={1080} height={900} fill="url(#topFade)" opacity={0.35} />
    <circle cx={820} cy={420} r={110} fill="#FFF4D6" opacity={0.8} />
    <Roofs y={1180} color="#8A6E58" s={0.9} />
    <Roofs y={1260} color="#6A5040" />
    <rect y={1260} width={1080} height={660} fill="#B8A486" />
    {Array.from({length: 7}).map((_, i) => <line key={i} x1={0} y1={1300 + i * 90} x2={1080} y2={1300 + i * 90} stroke="#A08E70" strokeWidth={3} />)}
    {/* foule en arc derrière */}
    <g opacity={crowd}>
      {Array.from({length: 13}).map((_, i) => {
        const x = 40 + i * 84;
        const bob = Math.sin(t * 2.4 + i * 1.7) * 6;
        const sc = lerp(0.5, 0.62, near);
        return <Person key={i} x={x} y={1330 + bob + (i % 2) * 20} s={sc} robe={['#3A4A6A', '#5A3A2A', '#2A2A3A', '#6A5A3A'][i % 4]} hat={i % 3 === 0 ? 'coolie' : 'none'} hatColor="#C8B070" flip={x > 540} />;
      })}
    </g>
    {haze > 0 && <rect width={1080} height={1920} fill="#B89ACF" opacity={haze * 0.35} />}
  </g>
);

const Post: React.FC = () => {
  const top = at([0, -700]);
  return (
    <g>
      <rect x={PX - 26} y={top[1]} width={52} height={GROUND - top[1] + 10} fill={K.wood} stroke={K.woodDark} strokeWidth={5} />
      <rect x={PX - 120} y={top[1] + 40} width={240} height={34} fill={K.wood} stroke={K.woodDark} strokeWidth={5} />
    </g>
  );
};
const Ropes: React.FC = () => (
  <g stroke="#C9A86A" strokeWidth={10} fill="none" strokeLinecap="round">
    {[-470, -280, -120].map((y) => {
      const a = at([-70, y]);
      const b = at([70, y]);
      return <path key={y} d={`M${a[0]} ${a[1]} Q${PX} ${a[1] + 18} ${b[0]} ${b[1]}`} />;
    })}
  </g>
);

// toi attaché au poteau (twist = se tord)
const Tied: React.FC<{t: number; mood?: any; twist?: number; look?: P; lids?: number; heat?: number}> = ({t, mood = 'fear', twist = 0, look = [0, 0], lids = 0, heat = 0}) => {
  const pose = mixPose(POSES.tied, TWIST, Math.abs(twist));
  return (
    <g>
      <Post />
      <g transform={`translate(${PX} 0) scale(${twist < 0 ? -1 : 1} 1) translate(${-PX} 0)`}>
        <Toi pose={pose} x={PX} y={GROUND} s={S} costume={PRIS} mood={mood} look={twist < 0 ? [-look[0], look[1]] : look} lids={lids} heatShoulders={heat} />
      </g>
      <Ropes />
    </g>
  );
};
const TWIST = {
  head: [26, -548] as P, neck: [12, -486] as P, tilt: 22, armsBehind: true,
  shL: [-50, -462] as P, shR: [66, -470] as P, elL: [-44, -360] as P, elR: [56, -362] as P, haL: [-4, -290] as P, haR: [12, -290] as P,
  hipL: [-22, -270] as P, hipR: [40, -268] as P, knL: [-30, -138] as P, knR: [42, -136] as P, ftL: [-40, 0] as P, ftR: [40, 0] as P,
};

const Blade: React.FC<{x: number; y: number; rot: number; glint?: boolean}> = ({x, y, rot, glint}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-14} y={0} width={28} height={80} rx={6} fill={K.woodDark} />
    <path d="M-16 0 L-10 -170 Q20 -150 16 0Z" fill="#D8DCE2" stroke="#7A8088" strokeWidth={4} />
    {glint && <path d="M-4 -150 L0 -40" stroke="#fff" strokeWidth={6} strokeLinecap="round" />}
  </g>
);

// bourreau à côté du poteau ; bras levé = armR
const Executioner: React.FC<{x?: number; arm: number; blade?: boolean; flip?: boolean; s?: number}> = ({x = 840, arm, blade = true, flip = true, s = 0.98}) => (
  <g>
    <Person x={x} y={GROUND} s={s} robe={BOURREAU.robe} hat={BOURREAU.hat} hatColor={BOURREAU.hatColor} armL={flip ? arm : 10} armR={flip ? 10 : arm} flip={flip} />
  </g>
);

const Camera: React.FC<{x: number; y: number; s?: number; flash?: number}> = ({x, y, s = 1, flash = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-50 0 L-90 220 M0 0 L0 230 M50 0 L90 220" stroke={K.woodDark} strokeWidth={10} />
    <rect x={-70} y={-110} width={90} height={110} fill={K.wood} stroke={K.woodDark} strokeWidth={5} />
    <path d="M20 -100 L90 -80 L90 -30 L20 -10Z" fill="#2A2A2A" />
    <circle cx={96} cy={-55} r={20} fill="#111" stroke="#666" strokeWidth={4} />
    {flash > 0 && <circle cx={-20} cy={-150} r={60 + flash * 120} fill="#FFFBE0" opacity={flash} filter="url(#blur6)" />}
  </g>
);

export const SCENES_LING: Record<string, (p: SceneProps) => Out> = {
  // HOOK (clair) : attaché au poteau sur la place ; à chaque coup la lame passe, une entaille s'allume, il se tord et hurle
  lHook: ({t, d}) => {
    const hits = [0.85, 1.4, 2.6, d - 0.7];
    const dt = lastHit(t, hits);
    const n = hits.filter((x) => x <= t).length;
    const twist = n > 0 && dt < 0.7 ? (n % 2 ? 1 : -1) * Math.sin(clamp01(dt / 0.7) * Math.PI) : 0.15 * Math.sin(t * 5);
    const swing = dt < 0.25 ? -40 + dt * 400 : 40;
    const tremble = Math.sin(t * 45) * (dt < 0.8 ? 8 : 3);
    return {
      el: (
        <g>
          <Square t={t} near={0.6} />
          <circle cx={PX} cy={HEAD[1] + 260} r={380} fill="url(#heat)" opacity={dt < 0.6 ? 0.9 * (1 - dt / 0.6) + 0.2 : 0.2 + 0.1 * Math.sin(t * 9)} />
          <g transform={`translate(${tremble} 0)`}>
            <Tied t={t} mood="pain" twist={twist} look={[0.5, -0.4]} heat={dt < 0.8 ? 1 : 0.4} />
            <Cuts n={Math.min(n, CUTS.length)} fresh={dt} t={t} />
          </g>
          <Executioner arm={dt < 0.3 ? 60 : 150} />
          <Blade x={dt < 0.3 ? 700 : 760} y={dt < 0.3 ? HEAD[1] + 330 : HEAD[1] + 120} rot={swing} glint />
          {dt < 0.12 && <line x1={PX - 220} y1={HEAD[1] + 180} x2={PX + 240} y2={HEAD[1] + 300} stroke="#fff" strokeWidth={14} filter="url(#glowS)" opacity={1 - dt / 0.12} />}
          {(dt < 0.7) && <Waves x={HEAD[0] + 100} y={HEAD[1]} t={t % 0.6} side={1} />}
          {(dt < 0.7) && <Waves x={HEAD[0] - 100} y={HEAD[1]} t={t % 0.6} side={-1} />}
          {dt < 0.08 && <rect x={-300} y={-300} width={1680} height={2520} fill={K.red} opacity={0.3} />}
        </g>
      ),
      zoom: [PX, HEAD[1] + 300, 1.2, 1.2],
      shake: dt < 0.25 ? 18 : 0,
    };
  },

  // Pékin 1905 : toits, porte de la ville
  pekin: ({t}) => (
    {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#F0D9A8" />
          <circle cx={540} cy={760} r={220} fill="#FFF1C8" />
          <Roofs y={1150} color="#A07858" s={0.8} />
          {/* grande porte à double toit */}
          <g transform="translate(540 1400)">
            <rect x={-340} y={-200} width={680} height={340} fill="#9A3A2A" stroke="#4A1A10" strokeWidth={8} />
            <path d="M-180 140 L-180 -40 Q0 -120 180 -40 L180 140Z" fill="#2A1A14" />
            <path d="M-440 -200 Q0 -260 440 -200 L380 -300 Q0 -270 -380 -300Z" fill="#3A3A40" />
            <rect x={-260} y={-420} width={520} height={130} fill="#9A3A2A" stroke="#4A1A10" strokeWidth={8} />
            <path d="M-360 -420 Q0 -470 360 -420 L310 -510 Q0 -490 -310 -510Z" fill="#3A3A40" />
          </g>
          <rect y={1540} width={1080} height={380} fill="#B8A486" />
          {Array.from({length: 6}).map((_, i) => <Person key={i} x={120 + i * 170 + Math.sin(t + i) * 10} y={1760 + (i % 2) * 40} s={0.55} robe={['#3A4A6A', '#5A3A2A', '#2A2A3A'][i % 3]} hat={i % 2 ? 'coolie' : 'none'} hatColor="#C8B070" walk={t * 5 + i} flip={i % 2 === 0} />)}
        </g>
      ),
      zoom: [540, 1250, 1.1, 1.0],
    }
  ),

  // Fou Tchou-li accusé ; la sentence LINGCHI
  sentence: ({t, m}) => {
    const prince = m.prince ?? 2.2;
    const ling = m.lingchi ?? 3.8;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#E4CFA4" />
          <rect x={120} y={700} width={840} height={760} fill="#B03A2A" stroke="#5A1A10" strokeWidth={8} />
          <path d="M60 700 Q540 620 1020 700 L960 620 Q540 580 120 620Z" fill="#3A3A40" />
          <rect y={1460} width={1080} height={460} fill="#A8946E" />
          <Person x={780} y={1560} s={0.95} robe="#2A3A5A" hat="qing" hatColor="#1A1A1E" armL={t > prince - 0.4 ? 95 : 20} flip />
          <g transform={`translate(340 1640)`}>
            <Toi pose={t > ling ? POSES.limp : POSES.tied} x={0} y={0} s={0.95} costume={PRIS} mood="fear" look={[1, -0.2]} />
          </g>
          {t > prince - 0.2 && t < ling && (
            <g transform={`translate(780 1000) scale(${pop((t - prince + 0.2) / 0.4)})`}>
              <circle r={90} fill="#F4E6C0" stroke={K.ink} strokeWidth={5} />
              <path d="M-40 30 Q0 -70 40 30Z" fill={K.gold} />
              <circle cy={-40} r={22} fill={K.ink} />
              <path d="M-70 -70 L70 70" stroke={K.red} strokeWidth={10} />
            </g>
          )}
          {t > ling - 0.2 && (
            <Parchment x={560} y={960} w={560} h={480} rot={-3} reveal={1}>
              <text x={0} y={-90} textAnchor="middle" fontFamily="serif" fontWeight={900} fontSize={120} fill={K.ink}>凌遲</text>
              <text x={0} y={40} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={84} fill={K.red}>LINGCHI</text>
              <text x={0} y={130} textAnchor="middle" fontFamily={FONTC} fontWeight={700} fontSize={48} fill={K.ink}>LA MORT LENTE</text>
            </Parchment>
          )}
        </g>
      ),
      zoom: t > ling - 0.2 ? [560, 980, 1.0, 1.12] : [540, 1250, 1.0, 1.06],
      shake: t > ling - 0.2 && t < ling + 0.1 ? 10 : 0,
    };
  },

  // la place : des centaines de gens ; soldats français avec un appareil photo
  place: ({t, m}) => {
    const sold = m.soldats ?? 3.3;
    const photo = m.photo ?? 4.7;
    return {
      el: (
        <g>
          <Square t={t} />
          <Post />
          {/* toi, amené par deux gardes */}
          <Person x={lerp(-100, 300, ease(clamp01(t / 2)))} y={1820} s={0.9} robe={BOURREAU.robe} hat="qing" hatColor="#1A1A1E" walk={t < 2 ? t * 6 : undefined} armR={90} />
          <Toi pose={t < 2 ? walkPose(t * 6) : POSES.tied} x={lerp(60, 440, ease(clamp01(t / 2)))} y={1840} s={0.9} costume={PRIS} mood="fear" look={[1, 0]} />
          {t > sold - 0.4 && (
            <g transform={`translate(${lerp(1200, 0, ease(clamp01((t - sold + 0.4) / 1)))} 0)`}>
              <Person x={800} y={1800} s={0.85} robe={SOLDAT.robe} hat={SOLDAT.hat} hatColor={SOLDAT.hatColor} flip />
              <Person x={960} y={1820} s={0.85} robe={SOLDAT.robe} hat={SOLDAT.hat} hatColor={SOLDAT.hatColor} armL={60} flip />
              <Camera x={700} y={1560} s={0.9} flash={t > photo && t < photo + 0.4 ? 1 - (t - photo) / 0.4 : 0} />
            </g>
          )}
          {t > photo && t < photo + 0.12 && <rect width={1080} height={1920} fill="#fff" opacity={0.6} />}
        </g>
      ),
      zoom: t > sold - 0.2 ? [760, 1500, 1.1, 1.2] : [540, 1300, 1.0, 1.08],
    };
  },

  // attaché debout au poteau, bras tirés en arrière, poitrine en avant
  poteau: ({t, m}) => {
    const bras = m.bras ?? 2.0;
    const poit = m.poitrine ?? 3.3;
    return {
      el: (
        <g>
          <Square t={t} near={0.3} />
          <Tied t={t} mood="fear" look={[0, -0.3]} twist={t < bras ? 0.3 * Math.sin(t * 6) : 0} />
          {t > bras && t < poit && [-1, 1].map((sd) => <path key={sd} d={`M${PX + sd * 60} ${HEAD[1] + 200} q${sd * 60} 40 ${sd * 20} 120`} stroke={K.red} strokeWidth={8} fill="none" filter="url(#glowS)" markerEnd="" />)}
          {t > poit && <circle cx={PX} cy={at([0, -410])[1]} r={110} fill="none" stroke={K.red} strokeWidth={8} filter="url(#glow)" opacity={clamp01((t - poit) / 0.2)} />}
          <Executioner arm={10} x={880} />
        </g>
      ),
      zoom: t > poit - 0.2 ? [PX, at([0, -400])[1], 1.45, 1.55] : [PX, 1250, 1.0, 1.08],
    };
  },

  // l'opium : une pipe, la fumée, la tête qui part
  opium: ({t, m}) => {
    const fum = m.fumer ?? 1.1;
    const tien = m.longtemps ?? 3.6;
    const haze = clamp01((t - fum - 0.4) / 1.2);
    return {
      el: (
        <g>
          <Square t={t} near={0.3} haze={haze} />
          <Tied t={t} mood={haze > 0.5 ? 'calm' : 'fear'} lids={haze * 0.5} look={[0.6, 0]} twist={Math.sin(t * 1.2) * 0.2 * haze} />
          <Person x={800} y={GROUND} s={0.98} robe={BOURREAU.robe} hat="qing" hatColor="#1A1A1E" armL={95} flip />
          {/* pipe tendue jusqu'à la bouche */}
          <line x1={720} y1={HEAD[1] + 90} x2={HEAD[0] + 40} y2={HEAD[1] + 50} stroke={K.woodDark} strokeWidth={14} strokeLinecap="round" />
          <circle cx={720} cy={HEAD[1] + 90} r={20} fill="#2A2A2A" />
          {t > fum && Array.from({length: 6}).map((_, i) => {
            const k = ((t - fum) * 0.5 + i / 6) % 1;
            return <circle key={i} cx={HEAD[0] + 30 + Math.sin(k * 6 + i) * 60} cy={HEAD[1] + 30 - k * 360} r={30 + k * 70} fill="#D8CCE8" opacity={0.55 * (1 - k)} filter="url(#blur6)" />;
          })}
          {t > tien - 0.3 && (
            <g transform={`translate(540 ${HEAD[1] - 140}) scale(${pop((t - tien + 0.3) / 0.4)})`}>
              <rect x={-250} y={-55} width={500} height={100} rx={12} fill={K.night} stroke={K.red} strokeWidth={5} />
              <text x={0} y={18} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={56} fill="#fff">TENIR + LONGTEMPS</text>
            </g>
          )}
        </g>
      ),
      zoom: [PX + 60, HEAD[1] + 120, 1.3, 1.45],
    };
  },

  // coupure 1 : la lame, l'entaille, le froid puis la douleur, il essuie, recommence
  k1: ({t, m}) => {
    const lame = m.lame ?? 1.9;
    const ent = m.entaille ?? 2.5;
    const froid = m.froid ?? 4.1;
    const doul = m.douleur ?? 4.8;
    const ess = m.essuie ?? 5.5;
    const rec = m.recommence ?? 6.4;
    const cut = t > ent;
    const bx = t < lame ? 900 : t < ent ? 760 : t < ess ? 790 : t < rec ? 860 : 760;
    const by = t < lame ? HEAD[1] + 420 : t < ent ? HEAD[1] + 120 : HEAD[1] + 300;
    return {
      el: (
        <g>
          <Square t={t} near={0.5} />
          <Tied t={t} mood={t > doul ? 'pain' : 'fear'} look={[0.4, 0.5]} twist={t > doul && t < doul + 0.8 ? Math.sin(clamp01((t - doul) / 0.8) * Math.PI) : 0} heat={t > doul ? 0.7 : 0} />
          {cut && <Cuts n={1} fresh={t - ent} t={t} />}
          {t > froid && t < doul && <circle cx={at(CUTS[0].a)[0] + 20} cy={at(CUTS[0].a)[1] + 16} r={80} fill="#7ACBFF" opacity={0.5} filter="url(#blur6)" />}
          <Executioner arm={t < lame ? 20 : 120} />
          <Blade x={bx} y={by} rot={t < ent && t > lame ? -30 : 20} glint={t > lame && t < ent} />
          {t > ess && t < rec && <rect x={850} y={by - 160} width={60} height={30} fill="#E8E0D0" transform={`rotate(20 ${bx} ${by})`} />}
          {t > ent && t < ent + 0.12 && <line x1={PX - 160} y1={HEAD[1] + 160} x2={PX + 200} y2={HEAD[1] + 250} stroke="#fff" strokeWidth={14} filter="url(#glowS)" />}
        </g>
      ),
      zoom: t > ent - 0.3 && t < ess ? [PX - 20, at([0, -410])[1], 1.5, 1.6] : [PX + 80, HEAD[1] + 260, 1.15, 1.25],
      shake: t > ent && t < ent + 0.2 ? 14 : t > doul && t < doul + 0.2 ? 10 : 0,
    };
  },

  // coupure 2 : l'autre côté, il se tord, les cordes tiennent, la foule se rapproche
  k2: ({t, m}) => {
    const cote = m.cote ?? 0.9;
    const tord = m.tord ?? 2.1;
    const foule = m.foule ?? 3.9;
    const near = t > foule - 0.3 ? ease(clamp01((t - foule + 0.3) / 1.2)) : 0;
    const tw = t > tord - 0.2 && t < foule ? Math.sin((t - tord) * 7) * 0.9 : 0;
    return {
      el: (
        <g>
          <Square t={t} near={0.5 + near * 0.5} />
          <Tied t={t} mood="pain" look={[-0.4, 0]} twist={tw} heat={0.6} />
          <Cuts n={2} fresh={t - cote} t={t} />
          {t > tord && t < foule && <g stroke={K.red} strokeWidth={8} fill="none" filter="url(#glowS)">{[-470, -280, -120].map((y) => <path key={y} d={`M${at([-80, y])[0]} ${at([0, y])[1]} L${at([80, y])[0]} ${at([0, y])[1]}`} opacity={0.6 + 0.4 * Math.sin(t * 20)} />)}</g>}
          <Executioner arm={t < cote + 0.3 ? 120 : 30} />
          {/* foule en premier plan qui monte */}
          <g opacity={near}>
            {Array.from({length: 7}).map((_, i) => (
              <g key={i} transform={`translate(${60 + i * 160} ${lerp(2500, 2000, near)}) scale(2.4)`}>
                <circle cx={0} cy={-150} r={46} fill="#1A120E" />
                <path d="M-70 0 Q-70 -110 0 -110 Q70 -110 70 0Z" fill="#1A120E" />
              </g>
            ))}
          </g>
        </g>
      ),
      zoom: t > foule - 0.3 ? [PX, HEAD[1] + 400, 1.0, 1.05] : [PX, HEAD[1] + 260, 1.3, 1.45],
      shake: t > cote && t < cote + 0.2 ? 14 : Math.abs(tw) > 0.8 ? 6 : 0,
    };
  },

  // coupure 5 : les bras ; l'opium brouille tout ; la foule très loin
  k5: ({t, m}) => {
    const bras = m.bras ?? 1.0;
    const op = m.opium ?? 1.6;
    const haze = clamp01((t - op) / 1);
    const n = t > bras ? 5 : 2;
    return {
      el: (
        <g>
          <Square t={t} near={1 - haze} haze={haze} />
          {haze > 0 && <rect width={1080} height={1920} fill="#E4DAEE" opacity={haze * 0.45} />}
          <g transform={`rotate(${Math.sin(t * 1.3) * 2 * haze} ${PX} ${GROUND})`}>
            <Tied t={t} mood="sad" lids={0.2 + haze * 0.4} look={[0, -0.2]} twist={Math.sin(t * 1.1) * 0.25 * haze} heat={0.5} />
            <Cuts n={n} fresh={t - bras} t={t} />
          </g>
          {haze > 0 && Array.from({length: 4}).map((_, i) => <circle key={i} cx={200 + i * 230} cy={900 + Math.sin(t + i) * 80} r={180} fill="#E8DCF4" opacity={0.25 * haze} filter="url(#blur20)" />)}
        </g>
      ),
      zoom: t < op ? [PX, at([0, -420])[1], 1.4, 1.5] : [PX, HEAD[1] + 300, 1.2, 1.1],
      shake: t > bras && t < bras + 0.2 ? 12 : 0,
    };
  },

  // coupure 10 : tu ne cries plus, yeux au ciel ; la photo : « on dirait que tu souris »
  k10: ({t, m}) => {
    const ciel = m.ciel ?? 2.7;
    const ph = m.photos ?? 3.5;
    const souris = m.souris ?? 4.5;
    const frozen = t > ph;
    const sc = (
      <g>
        <Square t={frozen ? ph : t} near={0.8} haze={0.6} />
        <Tied t={t} mood={t > souris - 0.2 ? 'calm' : 'sad'} look={t > ciel - 0.3 ? [0.2, -1] : [0, 0]} lids={0.3} heat={0.3} />
        <Cuts n={10} fresh={t} t={frozen ? ph : t} />
      </g>
    );
    return {
      el: (
        <g>
          {sc}
          {frozen && <rect x={-300} y={-300} width={1680} height={2520} fill="#777" style={{mixBlendMode: 'saturation'}} />}
          {frozen && <rect x={-300} y={-300} width={1680} height={2520} fill="#C8A878" opacity={0.45} style={{mixBlendMode: 'multiply'}} />}
          {frozen && <rect x={30} y={250} width={1020} height={1640} fill="none" stroke="#F4ECDC" strokeWidth={40} />}
          {t > ph && t < ph + 0.18 && <rect width={1080} height={1920} fill="#fff" opacity={0.85 * (1 - (t - ph) / 0.18)} />}
          {t > souris - 0.2 && <path d={`M${HEAD[0] - 20} ${HEAD[1] + 44} Q${HEAD[0]} ${HEAD[1] + 56} ${HEAD[0] + 20} ${HEAD[1] + 44}`} stroke={K.red} strokeWidth={4} fill="none" filter="url(#glowS)" opacity={clamp01((t - souris + 0.2) / 0.3)} />}
        </g>
      ),
      zoom: t > souris - 0.3 ? [HEAD[0], HEAD[1] + 40, 1.9, 2.1] : t > ciel - 0.3 ? [HEAD[0], HEAD[1] + 100, 1.4, 1.55] : [PX, HEAD[1] + 280, 1.2, 1.3],
    };
  },

  // le bourreau continue… jusqu'à ce que ton cœur lâche
  fin: ({t, m}) => {
    const lache = m.lache ?? 3.2;
    const hits = [0.3, 1.0, 1.6, 2.2, 2.7];
    const dt = lastHit(t, hits);
    const dead = t > lache;
    return {
      el: (
        <g>
          <Square t={t} near={1} haze={0.4} />
          <g transform={`translate(${dt < 0.15 && !dead ? Math.sin(t * 60) * 6 : 0} 0)`}>
            <Post />
            <Toi pose={dead ? mixPose(POSES.tied, POSES.limp, 0.6) : POSES.tied} x={PX} y={GROUND} s={S} costume={PRIS} mood={dead ? 'sad' : 'pain'} lids={dead ? 1 : 0.4} look={[0, 1]} />
            <Ropes />
            <Cuts n={10} t={t} />
          </g>
          {!dead && <Executioner arm={dt < 0.25 ? 120 : 40} />}
          {!dead && <Blade x={dt < 0.25 ? 760 : 840} y={dt < 0.25 ? HEAD[1] + 200 : HEAD[1] + 380} rot={dt < 0.25 ? -30 : 20} glint={dt < 0.25} />}
          {dead && <rect width={1080} height={1920} fill={K.red} opacity={0.25 * clamp01(1 - (t - lache) / 0.5) + 0.08} />}
          {dead && <line x1={100} y1={HEAD[1] - 140} x2={980} y2={HEAD[1] - 140} stroke={K.red} strokeWidth={6} filter="url(#glowS)" opacity={clamp01((t - lache) / 0.3)} />}
        </g>
      ),
      zoom: dead ? [PX, HEAD[1] + 200, 1.3, 1.35] : [PX, HEAD[1] + 300, 1.1, 1.25],
      shake: dt < 0.15 && !dead ? 8 : t > lache && t < lache + 0.2 ? 10 : 0,
    };
  },

  // les cartes postales vendues dans toute l'Europe
  cartes: ({t, m}) => {
    const eur = m.europe ?? 3.4;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#2A3A4A" />
          {eur > 0 && t > eur - 0.4 && (
            <g opacity={clamp01((t - eur + 0.4) / 0.4)} fill="#3A4E62" stroke="#5A7088" strokeWidth={4}>
              <path d="M180 600 L420 520 L620 560 L860 500 L960 700 L880 900 L700 980 L520 960 L380 1060 L240 980 L200 800Z" />
            </g>
          )}
          {Array.from({length: 6}).map((_, i) => {
            const k = easeOut(clamp01((t - i * 0.35) / 0.45));
            const x = [360, 720, 300, 760, 520, 540][i];
            const y = [820, 900, 1240, 1300, 1080, 1560][i];
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${[-10, 8, 6, -7, -3, 4][i] + (1 - k) * 30}) scale(${lerp(1.8, 1, k)})`} opacity={k}>
                <rect x={-230} y={-150} width={460} height={300} fill="#F2E8D2" stroke="#B8A888" strokeWidth={4} />
                <rect x={-210} y={-130} width={250} height={260} fill="#8A7458" />
                <rect x={-100} y={-110} width={20} height={230} fill="#4A3424" />
                <circle cx={-90} cy={-60} r={24} fill="#C8B090" />
                <rect x={130} y={-130} width={80} height={90} fill="none" stroke={K.red} strokeWidth={4} />
                <text x={110} y={30} textAnchor="middle" fontFamily={FONTC} fontSize={28} fontWeight={700} fill={K.ink}>CARTE POSTALE</text>
                {[0, 1, 2].map((j) => <line key={j} x1={60} y1={70 + j * 26} x2={200} y2={70 + j * 26} stroke={K.ink} strokeWidth={3} opacity={0.5} />)}
              </g>
            );
          })}
        </g>
      ),
      zoom: [540, 1150, 1.05, 1.0],
    };
  },

  // l'édit de l'empereur : ABOLI ; tu es l'un des derniers
  edit: ({t, m}) => {
    const ab = m.abolit ?? 2.1;
    const der = m.derniers ?? 4.2;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#5A1A14" />
          <g transform={`translate(540 1100) scale(1, ${easeOut(clamp01(t / 0.6))})`}>
            <rect x={-380} y={-560} width={760} height={1120} fill="#F2D27A" stroke="#8A6A20" strokeWidth={8} />
            <rect x={-420} y={-590} width={840} height={40} rx={20} fill={K.woodDark} />
            <rect x={-420} y={550} width={840} height={40} rx={20} fill={K.woodDark} />
            {Array.from({length: 7}).map((_, i) => <line key={i} x1={260 - i * 90} y1={-460} x2={260 - i * 90} y2={240 + (i % 3) * 60} stroke={K.ink} strokeWidth={14} strokeDasharray="40 20" opacity={0.7} />)}
            <rect x={-330} y={300} width={140} height={140} fill={K.red} opacity={0.85} />
          </g>
          {t > ab && (
            <g transform={`translate(540 1150) rotate(-12) scale(${lerp(2.2, 1, easeOut(clamp01((t - ab) / 0.3)))})`} opacity={clamp01((t - ab) / 0.15)}>
              <rect x={-260} y={-90} width={520} height={170} rx={14} fill="none" stroke={K.red} strokeWidth={14} />
              <text x={0} y={45} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={130} fill={K.red}>ABOLI</text>
            </g>
          )}
          {t > der - 0.2 && (
            <g transform={`translate(540 ${1580}) scale(${pop((t - der + 0.2) / 0.4)})`}>
              <rect x={-360} y={-60} width={720} height={110} rx={12} fill={K.night} stroke={K.red} strokeWidth={5} />
              <text x={0} y={20} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={60} fill="#fff">L'UN DES DERNIERS</text>
            </g>
          )}
        </g>
      ),
      zoom: [540, 1150, 1.0, 1.1],
      shake: t > ab && t < ab + 0.2 ? 14 : 0,
    };
  },
};
