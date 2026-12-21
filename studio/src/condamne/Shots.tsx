// Scènes de l'épisode. Chaque scène reçoit t (s depuis le début du plan), d (durée) et m (repères de la voix, en s locales).
import React from 'react';
import {K, clamp01, ease, easeOut, lerp, pop} from './theme';
import {POSES, Toi, mixPose, walkPose} from './Toi';
import {Crowd, Person} from './People';
import {Bench, Candle, Cell, Court, Farm, Florence, Palace, PrisonExt, Rome, Square, Street, Study, Table, Torch} from './Sets';

export type SceneProps = {t: number; d: number; m: Record<string, number>};
type Out = {el: React.ReactNode; zoom?: [number, number, number, number]; shake?: number};
// zoom = [x, y, échelle début, échelle fin] (caméra lente pendant le plan)

const ph = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const MACHIA = {torso: '#6E1418', legs: '#2A1412', hat: 'berretto' as const, hatColor: '#9E1E22'};
const PRISON = {torso: '#3A2A22', legs: '#2A1A14'};

// ondes de douleur (arcs rouges)
const Waves: React.FC<{x: number; y: number; t: number; side?: 1 | -1; s?: number}> = ({x, y, t, side = -1, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${side * s} ${s})`} stroke={K.red} strokeWidth={8} fill="none" strokeLinecap="round" filter="url(#glowS)">
    {[0, 1, 2].map((i) => {
      const k = (t * 1.6 + i / 3) % 1;
      return <path key={i} d={`M${60 + k * 90} -${50 + k * 60} A${80 + k * 90} ${80 + k * 90} 0 0 1 ${60 + k * 90} ${50 + k * 60}`} opacity={1 - k} />;
    })}
  </g>
);

// flèche d'accroche animée (dessinée puis qui pulse)
export const Arrow: React.FC<{x: number; y: number; ang: number; t: number; len?: number}> = ({x, y, ang, t, len = 220}) => {
  const k = easeOut(t / 0.35);
  const pulse = 1 + Math.sin(t * 10) * 0.05 * clamp01(t - 0.35);
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${pulse})`} opacity={k > 0 ? 1 : 0} filter="url(#glow)">
      <path d={`M${-len} 0 Q${-len / 2} ${-30} 0 0`} stroke={K.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={len * 1.2} strokeDashoffset={len * 1.2 * (1 - k)} />
      {k > 0.8 && <path d="M-46 -30 L4 0 L-40 36" stroke={K.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

// rectangle d'accroche (se dessine autour d'un élément)
export const Box: React.FC<{x: number; y: number; w: number; h: number; t: number}> = ({x, y, w, h, t}) => {
  const k = easeOut(t / 0.4);
  const per = 2 * (w + h);
  return t < 0 ? null : (
    <rect x={x} y={y} width={w} height={h} rx={14} fill="none" stroke={K.red} strokeWidth={10} strokeDasharray={per} strokeDashoffset={per * (1 - k)} filter="url(#glow)" />
  );
};

const Pulley: React.FC<{x: number; y: number; t: number; spin?: number}> = ({x, y, spin = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-16} y={-60} width={32} height={60} fill="#3A3330" />
    <g transform={`rotate(${spin})`}>
      <circle r={52} fill="#5A4A40" stroke="#2A221E" strokeWidth={8} />
      <circle r={14} fill="#2A221E" />
      {[0, 60, 120].map((a) => <line key={a} x1={0} y1={0} x2={46 * Math.cos((a * Math.PI) / 180)} y2={46 * Math.sin((a * Math.PI) / 180)} stroke="#2A221E" strokeWidth={8} />)}
    </g>
  </g>
);

const Rope: React.FC<{x1: number; y1: number; x2: number; y2: number}> = (p) => (
  <g>
    <line {...p} stroke="#5A3E1E" strokeWidth={14} strokeLinecap="round" />
    <line {...p} stroke="#C9A05A" strokeWidth={8} strokeDasharray="14 8" strokeLinecap="round" />
  </g>
);

// parchemin avec lignes d'écriture
const Parchment: React.FC<{x: number; y: number; w: number; h: number; rot?: number; lines?: number; children?: React.ReactNode; reveal?: number}> = ({x, y, w, h, rot = 0, lines = 0, children, reveal = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} fill="#000" opacity={0.35} filter="url(#blur6)" />
    <path d={`M${-w / 2} ${-h / 2} L${w / 2} ${-h / 2 + 6} L${w / 2 - 4} ${h / 2} L${-w / 2 + 6} ${h / 2 - 4}Z`} fill="url(#paperGrad)" stroke={K.paperDark} strokeWidth={4} />
    {Array.from({length: lines}).map((_, i) => {
      const k = clamp01(reveal * lines - i);
      return <line key={i} x1={-w / 2 + 50} y1={-h / 2 + 80 + i * 52} x2={-w / 2 + 50 + (w - 100) * k * (0.7 + ((i * 37) % 30) / 100)} y2={-h / 2 + 80 + i * 52} stroke={K.ink} strokeWidth={6} strokeLinecap="round" opacity={0.75} />;
    })}
    {children}
  </g>
);

const Quill: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g transform={`translate(${x + Math.sin(t * 9) * 14} ${y + Math.cos(t * 13) * 6}) rotate(-35)`}>
    <path d="M0 0 L10 -40 Q30 -200 70 -260 Q50 -150 22 -36Z" fill="#F4EEE2" stroke="#B8AA98" strokeWidth={3} />
    <line x1={4} y1={-10} x2={50} y2={-220} stroke="#B8AA98" strokeWidth={3} />
  </g>
);

const Coin: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={8} rx={46} ry={16} fill="#8A6A1A" />
    <ellipse cx={0} cy={0} rx={46} ry={16} fill={K.gold} stroke="#A07A20" strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={26} ry={8} fill="none" stroke="#C9A040" strokeWidth={3} />
  </g>
);

const Louse: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 5 + x) * 20})`}>
    <ellipse rx={30} ry={22} fill="#3A2A1A" stroke="#C9A05A" strokeWidth={3} />
    <circle cx={30} cy={0} r={12} fill="#3A2A1A" />
    <g stroke="#3A2A1A" strokeWidth={4}>
      {[-1, 1].map((sd) => [-16, 0, 16].map((xx) => <line key={`${sd}${xx}`} x1={xx} y1={sd * 18} x2={xx + Math.sin(t * 20 + xx) * 6} y2={sd * 38} />))}
    </g>
  </g>
);

// ─────────────────────────── SCÈNES ───────────────────────────
export const SCENES: Record<string, (p: SceneProps) => Out> = {
  // 1. HOOK : estrapade en cours, cachot éclairé, flèche à 1 s
  hook: ({t}) => {
    const drop = (t % 1.6) / 1.6;
    const yOff = drop < 0.18 ? lerp(0, 160, drop / 0.18) : drop < 0.3 ? 160 - pop((drop - 0.18) / 0.3) * 20 : lerp(140, 0, ease((drop - 0.3) / 0.7));
    const k = drop < 0.18 ? drop / 0.18 : 1 - ease((drop - 0.18) / 0.5);
    const pose = mixPose(POSES.hang, POSES.hangDrop, k);
    const hy = 1320 + yOff;
    return {
      el: (
        <g>
          <Cell t={t} pulley window={false} />
          <Pulley x={540} y={500} t={t} spin={yOff * 2} />
          <Rope x1={540} y1={552} x2={540} y2={hy - 660} />
          <Rope x1={592} y1={500} x2={760} y2={1500} />
          <Person x={820} y={1640} robe="#2A1E2A" hat="hood" armL={40} armR={150} s={0.95} flip />
          <Toi pose={pose} x={540} y={hy} costume={MACHIA} mood="pain" heatShoulders={0.5 + 0.5 * k} beat={(Math.sin(t * 16) + 1) / 2} />
          <Waves x={540} y={hy - 520} t={t} side={-1} />
          <Waves x={540} y={hy - 520} t={t} side={1} />
          {t > 0.95 && <Arrow x={420} y={hy - 640} ang={30} t={t - 0.95} />}
        </g>
      ),
      zoom: [540, 1000, 1.08, 1.0],
      shake: drop > 0.17 && drop < 0.24 ? 14 : 0,
    };
  },

  // 2. Florence 1513 : Toi (diplomate) marche devant la ville au coucher du soleil
  florence: ({t, d, m}) => {
    const x = lerp(260, 640, ease(t / d));
    return {
      el: (
        <g>
          <Florence t={t} />
          <Toi pose={walkPose(t * 7)} x={x} y={1790} s={0.85} costume={MACHIA} mood="calm" look={[0.6, 0]} />
        </g>
      ),
      zoom: [540, 1100, 1.0, 1.08],
    };
  },

  // 3. Les Médicis reprennent la ville : drapeau qui monte, soldats
  medici: ({t, d}) => ({
    el: (
      <g>
        <Florence t={t} flag={easeOut(t / 1.2)} />
        {[0, 1, 2].map((i) => (
          <Person key={i} x={lerp(-200, 260 + i * 200, ease((t - i * 0.15) / 1.4))} y={1820} s={0.55} robe="#2A3A6A" hat="helmet" hold="halberd" armR={10} walk={t * 8 + i} />
        ))}
      </g>
    ),
    zoom: [700, 1250, 1.0, 1.08],
  }),

  // 4. On te chasse + 1000 florins
  chasse: ({t, d, m}) => {
    const push = ease(t / 0.8);
    const coins = m.florins ?? 1.6;
    return {
      el: (
        <g>
          <Palace t={t} />
          <Person x={lerp(560, 640, push)} y={1660} s={0.9} robe="#2A3A6A" hat="helmet" armL={20} armR={80} />
          <Toi pose={mixPose(POSES.stand, POSES.shrug, push)} x={lerp(500, 260, push)} y={1700} s={0.85} costume={MACHIA} mood="fear" look={[1, 0]} />
          {Array.from({length: 6}).map((_, i) => {
            const k = clamp01((t - 0.3 - i * 0.08) / 1.2);
            return k > 0 && k < 1 ? <rect key={i} x={360 + i * 30 - k * 200} y={1100 + k * 500 + Math.sin(k * 10 + i) * 40} width={70} height={90} fill={K.paper} transform={`rotate(${k * 300 + i * 40} ${400 + i * 30} ${1200})`} /> : null;
          })}
          {t > coins - 0.1 && Array.from({length: 10}).map((_, i) => {
            const k = easeOut((t - coins - i * 0.06) / 0.4);
            return k > 0 ? <Coin key={i} x={880 + (i % 3) * 40 - 40} y={lerp(1200, 1640 - Math.floor(i / 3) * 18 - (i % 3) * 6, k)} s={1.1} /> : null;
          })}
        </g>
      ),
      zoom: [500, 1400, 1.0, 1.06],
    };
  },

  // 5. Un jeune comploteur laisse tomber une feuille
  feuille: ({t, d}) => {
    const x = lerp(-100, 1180, t / d);
    const fallT = clamp01((t - 0.6) / 1.6);
    return {
      el: (
        <g>
          <Street t={t} />
          <Person x={x} y={1800} s={0.8} robe="#3A5A3A" hat="cap" hatColor="#2A1A10" walk={t * 12} lean={-6} />
          {t > 0.6 && (
            <g transform={`translate(${lerp(-100, 1180, 0.6 / d) + 40 + Math.sin(fallT * 8) * 60} ${lerp(1420, 1720, easeOut(fallT))}) rotate(${Math.sin(fallT * 9) * 40})`}>
              <rect x={-50} y={-64} width={100} height={128} fill={K.paper} stroke={K.paperDark} strokeWidth={4} />
              {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-36} y1={-44 + i * 22} x2={34} y2={-44 + i * 22} stroke={K.ink} strokeWidth={4} opacity={0.6} />)}
            </g>
          )}
          {t > 2.2 && <Arrow x={lerp(-100, 1180, 0.6 / d) - 70} y={1560} ang={60} t={t - 2.2} len={160} />}
        </g>
      ),
      zoom: [540, 1500, 1.0, 1.08],
    };
  },

  // 6. La liste de 20 noms — le tien est dessus (entouré)
  liste: ({t, m}) => {
    const circ = m.tien ?? 1.3;
    const names = ['P. P. BOSCOLI', 'A. CAPPONI', 'N. VALORI', 'G. FOLCHI', 'N. MACHIAVELLI', 'L. CAPPONI', 'P. SODERINI', 'G. GUICCIARDINI'];
    return {
      el: (
        <g>
          <Table t={t} />
          <Parchment x={520} y={1200} w={720} h={900} rot={-3}>
            <text x={0} y={-340} textAnchor="middle" fontFamily="Georgia, serif" fontSize={54} fontStyle="italic" fill={K.ink}>Nomi</text>
            {names.map((n, i) => (
              <text key={n} x={-280} y={-240 + i * 84} fontFamily="Georgia, serif" fontSize={46} fill={K.ink} opacity={clamp01((t - i * 0.08) / 0.3)}>{n}</text>
            ))}
            {t > circ && <Box x={-300} y={-240 + 4 * 84 - 58} w={560} h={80} t={t - circ} />}
          </Parchment>
        </g>
      ),
      zoom: [520, 1200, 1.0, 1.12],
    };
  },

  // 7. Personne ne te croit : juges
  juges: ({t, m}) => {
    const shake = Math.sin(t * 8) * 6;
    return {
      el: (
        <g>
          <Court t={t} />
          {[260, 540, 820].map((x, i) => <Person key={x} x={x + (t > (m.personne ?? 1) ? shake : 0)} y={1250} s={0.62} robe="#1E1418" hat="judge" armL={10} armR={i === 1 ? 70 : 10} hold={i === 1 ? 'paper' : 'none'} />)}
          <Bench />
          <Toi pose={mixPose(POSES.stand, POSES.shrug, ease(t / 0.5))} x={540} y={1880} s={0.75} costume={MACHIA} mood="fear" look={[0, -1]} />
          {t > (m.personne ?? 1) && (
            <text x={540} y={760} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={220} fill={K.red} filter="url(#glow)" transform={`scale(${pop((t - (m.personne ?? 1)) / 0.4)})`} style={{transformOrigin: '540px 700px'}}>✗</text>
          )}
        </g>
      ),
      zoom: [540, 1300, 1.0, 1.06],
    };
  },

  // 8. Prison des Stinche : gardes qui t'emmènent
  stinche: ({t, d}) => {
    const x = lerp(140, 520, ease(t / d));
    return {
      el: (
        <g>
          <PrisonExt t={t} />
          <Person x={x - 150} y={1820} s={0.7} robe="#2A3A6A" hat="helmet" armR={70} walk={t * 9} />
          <Toi pose={mixPose(walkPose(t * 7), POSES.tied, 0.6)} x={x} y={1840} s={0.66} costume={MACHIA} mood="fear" look={[1, 0]} />
          <Person x={x + 150} y={1820} s={0.7} robe="#2A3A6A" hat="helmet" armL={70} hold="halberd" walk={t * 9 + 1} />
        </g>
      ),
      zoom: [540, 1300, 1.0, 1.08],
    };
  },

  // 9. Cellule : chaînes, poux, odeur
  cellule: ({t, m}) => {
    const poux = m.poux ?? 1.1;
    const odeur = m.odeur ?? 2.4;
    return {
      el: (
        <g>
          <Cell t={t} straw />
          <Toi pose={POSES.sitFloor} x={540} y={1700} s={1.05} costume={PRISON} mood={t > odeur ? 'pain' : 'sad'} chains look={[0, t > poux ? 1 : 0]} beat={(Math.sin(t * 8) + 1) / 2} />
          {t > poux && Array.from({length: 5}).map((_, i) => {
            const k = clamp01((t - poux - i * 0.12) / 0.3);
            return k > 0 ? <Louse key={i} x={380 + i * 80 + Math.sin(t * 2 + i) * 30} y={1290 + (i % 2) * 120 + Math.cos(t * 3 + i) * 20} t={t} s={k * (0.9 + (i % 2) * 0.4)} /> : null;
          })}
          {t > odeur && [0, 1, 2].map((i) => (
            <path key={i} d={`M${420 + i * 110} ${1560 - ((t - odeur) * 140 + i * 60) % 400} q-30 -40 0 -80 q30 -40 0 -80`} stroke="#7AA03A" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.75} />
          ))}
          {t < poux && <Box x={330} y={1560} w={420} h={170} t={t - 0.3} />}
        </g>
      ),
      zoom: [540, 1400, 1.05, 1.12],
    };
  },

  // 10–11. Poignets attachés dans le dos (vu de dos), puis la caméra suit la corde jusqu'à la poulie
  attache: ({t, d, m}) => {
    const up = m.corde ?? 1.2;
    const k = ease(t / 0.9);
    const pan = ease((t - up) / 1.2);
    return {
      el: (
        <g>
          <Cell t={t} pulley window={false} />
          <Pulley x={540} y={500} t={t} spin={t > up ? (t - up) * 200 : 0} />
          <Rope x1={540} y1={552} x2={540} y2={1430} />
          <Rope x1={592} y1={500} x2={860} y2={1700} />
          <Toi pose={POSES.tiedBack} x={540} y={1760} s={1.0} costume={PRISON} back />
          <g transform="translate(540 1478)">
            {[0, 1, 2].map((i) => <ellipse key={i} cx={0} cy={i * 16 - 16} rx={46} ry={10} fill="none" stroke="#C9A05A" strokeWidth={10} opacity={clamp01(k * 3 - i)} />)}
          </g>
          <Person x={lerp(980, 820, k)} y={1800} s={0.95} robe="#2A1E2A" hat="hood" armL={70} armR={40} flip />
          {t > 0.35 && t < up && <Box x={440} y={1400} w={200} h={150} t={t - 0.35} />}
          {t > up + 0.6 && <Arrow x={430} y={560} ang={0} t={t - up - 0.6} len={180} />}
        </g>
      ),
      zoom: [540, lerp(1460, 700, pan), lerp(1.5, 1.3, pan), lerp(1.55, 1.3, pan)],
    };
  },

  // 12. On te hisse — épaules qui portent tout le poids
  hisse: ({t, d, m}) => {
    const k = ease(t / 1.4);
    const hy = lerp(1720, 1360, k);
    const pose = mixPose(POSES.tied, POSES.hang, k);
    return {
      el: (
        <g>
          <Cell t={t} pulley window={false} />
          <Pulley x={540} y={500} t={t} spin={k * 300} />
          <Rope x1={540} y1={552} x2={540} y2={hy - (k > 0.5 ? 660 : 290)} />
          <Rope x1={592} y1={500} x2={840} y2={1600} />
          <Person x={860} y={1720} s={0.9} robe="#2A1E2A" hat="hood" armL={150} armR={120} flip lean={-4} />
          <Toi pose={pose} x={540} y={hy} costume={PRISON} mood="pain" heatShoulders={clamp01((t - (m.epaules ?? 1)) / 0.5)} beat={(Math.sin(t * 14) + 1) / 2} />
          {t > (m.epaules ?? 1) && (
            <g stroke={K.red} strokeWidth={10} fill="none" strokeLinecap="round" filter="url(#glowS)">
              {[-1, 1].map((sd) => (
                <g key={sd} transform={`translate(${540 + sd * 120} ${hy - 380})`}>
                  <line x1={0} y1={0} x2={0} y2={110} />
                  <path d="M-22 84 L0 112 L22 84" />
                </g>
              ))}
            </g>
          )}
        </g>
      ),
      zoom: [540, 1050, 1.0, 1.1],
    };
  },

  // 13. On lâche la corde — arrêt net — épaules qui craquent
  lache: ({t, m}) => {
    const lt = m.lache ?? 0.3;
    const stop = m.arrete ?? 1.0;
    const crack = m.craquent ?? 2.8;
    const fall = clamp01((t - lt) / Math.max(0.2, stop - lt));
    const hy = t < stop ? lerp(1360, 1700, fall * fall) : 1700 - pop((t - stop) / 0.6) * 0 - Math.sin((t - stop) * 30) * 18 * Math.exp(-(t - stop) * 5);
    const pose = mixPose(POSES.hang, POSES.hangDrop, t > stop ? 1 : fall);
    const zoomIn = t > crack ? ease((t - crack) / 0.4) : 0;
    return {
      el: (
        <g>
          <Cell t={t} pulley window={false} />
          <Pulley x={540} y={500} t={t} spin={-fall * 600} />
          <Rope x1={540} y1={552} x2={540} y2={hy - 664} />
          <Person x={860} y={1720} s={0.9} robe="#2A1E2A" hat="hood" armL={110} armR={60} flip />
          <Toi pose={pose} x={540} y={hy} costume={PRISON} mood={t > stop ? 'pain' : 'fear'} heatShoulders={t > stop ? 1 : 0} beat={(Math.sin(t * 18) + 1) / 2} />
          <rect y={1720} width={1080} height={12} fill="#000" opacity={0.4} />
          {t > crack && (
            <g stroke="#FFFFFF" strokeWidth={7} fill="none" filter="url(#glow)" opacity={1 - clamp01((t - crack - 0.6) / 0.4)}>
              {[-1, 1].map((sd) => <path key={sd} d={`M${540 + sd * 60} ${hy - 460} l${sd * 20} -20 l${sd * -14} -16 l${sd * 22} -22`} />)}
            </g>
          )}
          {t > stop && t < stop + 0.15 && <rect width={1080} height={1920} fill="#fff" opacity={0.25} />}
        </g>
      ),
      zoom: [540, lerp(1150, 1180, zoomIn), lerp(1.0, 1.0, 0) + zoomIn * 0.5, 1.02 + zoomIn * 0.5],
      shake: t > stop && t < stop + 0.25 ? 18 : t > crack && t < crack + 0.2 ? 12 : 0,
    };
  },

  // 14/15. Les chutes (compteur géré par le plan) : la corde lâche à chaque repère
  chutes: ({t, m}) => {
    const drops = Object.keys(m).filter((k) => k.startsWith('c')).map((k) => m[k]).sort((a, b) => a - b);
    const last = drops.filter((x) => x <= t + 0.05).pop();
    const dt = last === undefined ? 9 : t - last;
    const yOff = dt < 0.14 ? lerp(-60, 120, dt / 0.14) : 120 - Math.sin((dt - 0.14) * 28) * 20 * Math.exp(-(dt - 0.14) * 6) - lerp(0, 180, ease((dt - 0.3) / 0.6));
    const hy = 1500 + yOff;
    const judge = m.avoue !== undefined && t > m.avoue - 0.1;
    return {
      el: (
        <g>
          <Cell t={t} pulley window={false} />
          <Pulley x={540} y={500} t={t} spin={yOff * 3} />
          <Rope x1={540} y1={552} x2={540} y2={hy - 664} />
          <Person x={180} y={1760} s={0.85} robe="#1E1418" hat="judge" armL={10} armR={judge ? 95 : 15} lean={judge ? 8 : 0} hold={judge ? 'none' : 'paper'} />
          <Person x={880} y={1760} s={0.9} robe="#2A1E2A" hat="hood" armL={140} armR={120} flip />
          <Toi pose={mixPose(POSES.hang, POSES.hangDrop, dt < 0.6 ? 1 - dt / 0.6 : 0)} x={560} y={hy} costume={PRISON} mood={m.rien !== undefined && t > m.rien ? 'defiant' : 'pain'} heatShoulders={0.7 + 0.3 * Math.exp(-dt * 3)} beat={(Math.sin(t * 20) + 1) / 2} />
          {dt < 0.6 && <Waves x={560} y={hy - 520} t={t} side={1} />}
          {judge && t < (m.avoue ?? 0) + 1.4 && (
            <g transform={`translate(330 1040) scale(${pop((t - (m.avoue ?? 0)) / 0.4)})`}>
              <path d="M-170 -70 Q-170 -110 -130 -110 L130 -110 Q170 -110 170 -70 L170 10 Q170 50 130 50 L-60 50 L-110 110 L-90 50 L-130 50 Q-170 50 -170 10Z" fill="#fff" stroke={K.red} strokeWidth={6} />
              <text x={0} y={-10} textAnchor="middle" fontFamily="'Roboto Condensed', sans-serif" fontWeight={900} fontSize={74} fill={K.ink}>AVOUE !</text>
            </g>
          )}
        </g>
      ),
      zoom: [560, 1150, 1.0, 1.06],
      shake: dt < 0.2 ? 16 : 0,
    };
  },

  // 16. « Tu as tenu mieux que tu ne l'aurais cru » : la lettre s'écrit
  lettre: ({t, d}) => {
    const k = clamp01(t / (d - 0.3));
    return {
      el: (
        <g>
          <Table t={t} />
          <Parchment x={500} y={1250} w={760} h={920} rot={2} lines={11} reveal={k}>
            <text x={-310} y={-400} fontFamily="Georgia, serif" fontStyle="italic" fontSize={44} fill={K.ink}>Magnifico Francesco…</text>
            <text x={300} y={420} textAnchor="end" fontFamily="Georgia, serif" fontStyle="italic" fontSize={40} fill={K.ink} opacity={clamp01(k * 3 - 2)}>Niccolò, 1513</text>
          </Parchment>
          <Quill x={180 + (k * 11 % 1) * 560} y={830 + Math.floor(k * 11) * 52} t={t} />
        </g>
      ),
      zoom: [520, 1200, 1.0, 1.08],
    };
  },

  // 17. Bras morts : il écrit des poèmes aux Médicis dans la cellule
  poemes: ({t, m}) => {
    const write = m.poemes ?? 1.8;
    return {
      el: (
        <g>
          <Cell t={t} />
          <Toi pose={t > write ? POSES.writeLimp : POSES.limp} x={540} y={1760} s={1.25} costume={PRISON} mood="sad" look={[0, 1]} />
          <rect x={260} y={1380} width={560} height={40} fill="url(#woodGrad)" />
          <rect x={300} y={1420} width={30} height={300} fill={K.woodDark} />
          <rect x={750} y={1420} width={30} height={300} fill={K.woodDark} />
          <Candle x={330} y={1380} t={t} h={70} />
          {t > write && (
            <g>
              <Parchment x={560} y={1350} w={260} h={60} rot={-4} />
              <Quill x={600} y={1330} t={t} />
              <g transform={`translate(780 ${900 - (t - write) * 40})`} opacity={clamp01((t - write) / 0.3)}>
                <Parchment x={0} y={0} w={300} h={380} rot={6} lines={5} reveal={clamp01((t - write) / 1.2)}>
                  <text x={0} y={-140} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={34} fill={K.ink}>A Giuliano</text>
                </Parchment>
              </g>
            </g>
          )}
          {t < write && [-1, 1].map((sd) => <g key={sd} stroke={K.red} strokeWidth={10} fill="none" strokeLinecap="round" filter="url(#glowS)" opacity={clamp01((t - 0.5) * 3)}><line x1={540 + sd * 170} y1={1280} x2={540 + sd * 170} y2={1400} /><path d={`M${540 + sd * 170 - 22} 1376 L${540 + sd * 170} 1404 L${540 + sd * 170 + 22} 1376`} /></g>)}
        </g>
      ),
      zoom: [540, 1250, 1.0, 1.06],
    };
  },

  // 18. Les comploteurs exécutés (vus depuis la fenêtre) + tu attends ton tour
  execution: ({t, m}) => {
    const swing = m.tranchee ?? 1.0;
    const turn = m.toi ?? 1.8;
    const ax = clamp01((t - swing + 0.5) / 0.5);
    const face = t > turn ? ease((t - turn) / 0.5) : 0;
    return {
      el: (
        <g>
          <Square t={t} />
          <Crowd y={1500} n={9} seed={2} t={t} />
          <rect x={360} y={1300} width={360} height={60} fill={K.woodDark} />
          <rect x={380} y={1360} width={30} height={200} fill={K.woodDark} />
          <rect x={670} y={1360} width={30} height={200} fill={K.woodDark} />
          <Person x={620} y={1300} s={0.6} robe="#141010" hat="hood" armR={lerp(170, 70, ax)} armL={lerp(160, 60, ax)} hold="axe" />
          <rect x={430} y={1240} width={100} height={60} fill="#3A2A1A" />
          {t > swing && <rect width={1080} height={1920} fill={K.red} opacity={0.25 * (1 - clamp01((t - swing) / 0.3))} />}
          {/* fenêtre de la cellule au premier plan */}
          <path d="M0 0 H1080 V1920 H0Z M200 560 H880 V1700 H200Z" fill="url(#bricks)" fillRule="evenodd" />
          <g stroke="#2A2220" strokeWidth={22}>
            {[340, 540, 740].map((x) => <line key={x} x1={x} y1={560} x2={x} y2={1700} />)}
            <line x1={200} y1={1100} x2={880} y2={1100} />
          </g>
          <rect width={1080} height={600} fill="url(#topFade)" />
          {face > 0 && (
            <g opacity={face}>
              <g transform={`translate(540 ${lerp(2400, 2160, face)}) scale(1.6)`}>
                <Toi pose={POSES.stand} x={0} y={0} costume={PRISON} mood="fear" look={[0, -1]} beat={(Math.sin(t * 22) + 1) / 2} />
              </g>
            </g>
          )}
        </g>
      ),
      zoom: [540, 1200, 1.0, 1.06],
    };
  },

  // 19. Trois semaines plus tard, un Médicis devient pape
  pape: ({t, m}) => {
    const pope = m.pape ?? 1.2;
    return {
      el: (
        <g>
          <Rome t={t} />
          {[0, 1, 2, 3].map((i) => {
            const k = ((t * 0.35 + i * 0.25) % 1);
            return <circle key={i} cx={560 + Math.sin(k * 6 + i) * 30} cy={760 - k * 420} r={40 + k * 80} fill="#F4F0E6" opacity={(1 - k) * 0.8} />;
          })}
          <Crowd y={1700} n={10} seed={5} t={t} />
          {t > pope - 0.4 && (
            <Person x={540} y={lerp(2300, 1500, easeOut((t - pope + 0.4) / 0.7))} s={0.95} robe="#F4F0E6" skin="#E0B090" hat="tiara" armL={150} armR={150} rim={1.4} />
          )}
        </g>
      ),
      zoom: [540, 1250, 1.0, 1.06],
    };
  },

  // 20. On ouvre les prisons : la porte s'ouvre, la lumière, Toi sort
  sortie: ({t, d}) => {
    const open = ease(t / 0.8);
    const walk = clamp01((t - 0.5) / (d - 0.5));
    return {
      el: (
        <g>
          <PrisonExt t={t} open={open} />
          <Toi pose={walkPose(t * 6)} x={540} y={lerp(1600, 1860, walk)} s={lerp(0.5, 0.75, walk)} costume={PRISON} mood="calm" look={[0, 1]} />
          <Crowd y={1920} n={6} seed={8} t={t} />
        </g>
      ),
      zoom: [540, 1380, 1.0, 1.08],
    };
  },

  // 21. Retour à la ferme, ruiné, oublié
  ferme: ({t, d}) => {
    const k = t / d;
    return {
      el: (
        <g>
          <Farm t={t} />
          <Toi pose={walkPose(t * 5)} x={lerp(500, 600, k)} y={lerp(1900, 1520, k)} s={lerp(0.7, 0.42, k)} costume={MACHIA} mood="sad" look={[0, -1]} />
        </g>
      ),
      zoom: [580, 1300, 1.0, 1.06],
    };
  },

  // 22. Chaque soir tu écris un livre — Le Prince
  livre: ({t, m}) => {
    const titre = m.prince ?? 2.0;
    return {
      el: (
        <g>
          <Study t={t} />
          <Toi pose={POSES.write} x={540} y={1760} s={1.0} costume={MACHIA} mood="calm" look={[0, 1]} />
          <rect x={160} y={1420} width={760} height={50} fill="url(#woodGrad)" />
          <rect x={160} y={1470} width={760} height={450} fill={K.woodDark} />
          <Candle x={240} y={1420} t={t} h={110} />
          <Quill x={590} y={1400} t={t} />
          <Parchment x={560} y={1420} w={300} h={50} rot={-2} />
          {t > titre && (
            <g transform={`translate(540 980) scale(${pop((t - titre) / 0.5)})`}>
              <rect x={-230} y={-300} width={460} height={600} rx={14} fill="#5A1418" stroke={K.gold} strokeWidth={10} filter="url(#glowS)" />
              <rect x={-200} y={-270} width={400} height={540} rx={8} fill="none" stroke={K.gold} strokeWidth={4} />
              <text x={0} y={-60} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={58} fill={K.gold}>IL PRINCIPE</text>
              <text x={0} y={30} textAnchor="middle" fontFamily="Georgia, serif" fontSize={36} fill={K.gold}>Niccolò Machiavelli</text>
              <text x={0} y={200} textAnchor="middle" fontFamily="Georgia, serif" fontSize={40} fill={K.gold}>1513</text>
            </g>
          )}
        </g>
      ),
      zoom: [540, 1250, 1.0, 1.06],
    };
  },

  // 23. Fin : la dédicace aux Médicis, l'ombre de la corde tombe sur la page (écho au hook)
  dedicace: ({t, m}) => {
    const fam = m.famille ?? 0.6;
    return {
      el: (
        <g>
          <Table t={t} />
          <Parchment x={540} y={1180} w={820} h={1000} rot={0}>
            <text x={0} y={-340} textAnchor="middle" fontFamily="Georgia, serif" fontSize={46} fill={K.ink}>NICOLAUS MACLAVELLUS</text>
            <text x={0} y={-270} textAnchor="middle" fontFamily="Georgia, serif" fontSize={46} fill={K.ink}>AD MAGNIFICUM</text>
            <text x={0} y={-160} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={70} fill={K.ink}>LAURENTIUM</text>
            <text x={0} y={-70} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={70} fill={K.ink}>MEDICEM</text>
            <g transform="translate(0 170)">
              <path d="M-110 -120 L110 -120 L110 40 Q110 130 0 160 Q-110 130 -110 40Z" fill={K.gold} stroke="#8A6A1A" strokeWidth={6} />
              {[[-50, -70], [0, -84], [50, -70], [-60, 0], [60, 0], [0, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={24} fill={i === 1 ? '#2A4AA0' : K.redDeep} />)}
            </g>
            {t > fam && <Box x={-180} y={30} w={360} h={330} t={t - fam} />}
          </Parchment>
          {/* l'ombre de la corde qui se balance */}
          <g opacity={0.6} transform={`rotate(${Math.sin(t * 2) * 5} 930 0)`}>
            <line x1={930} y1={0} x2={930} y2={1380} stroke="#000" strokeWidth={28} filter="url(#blur6)" />
            <ellipse cx={930} cy={1450} rx={56} ry={80} fill="none" stroke="#000" strokeWidth={24} filter="url(#blur6)" />
          </g>
        </g>
      ),
      zoom: [540, 1180, 1.0, 1.1],
    };
  },
};
