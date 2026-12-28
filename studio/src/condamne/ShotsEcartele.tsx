// Épisode 09 — « Qu'est-ce que ça fait d'être tiré par quatre chevaux » : Damiens, place de Grève, 1757.
// Le corps est vu de haut, allongé en X sur l'estrade ; les chevaux tirent aux 4 coins. Blessures en néon rouge.
import React from 'react';
import {K, clamp01, ease, easeOut, lerp, pop} from './theme';
import {POSES, Toi, walkPose} from './Toi';
import {Person} from './People';
import {Flame} from './Sets';
import {Parchment, Waves, type SceneProps} from './Shots';

type Out = {el: React.ReactNode; zoom?: [number, number, number, number]; shake?: number};
type P = [number, number];
const FONTC = "'Roboto Condensed', sans-serif";
const PRIS = {torso: '#E8E0D0', legs: '#3A3028'};
const BX = 540;
const BY = 1500; // pieds du corps couché (vue de haut)
const S = 1;
const HEADY = BY - 560 * S;
const CHEST: P = [BX, BY - 420];

const lastHit = (t: number, hits: number[]) => {
  const h = hits.filter((x) => x <= t).pop();
  return h === undefined ? 9 : t - h;
};

// pose en X, étirée selon pull (0..1)
const stretched = (pull: number) => {
  const sp = POSES.spread as any;
  const a = 40 * pull;
  const off = (p: P, dx: number, dy: number): P => [p[0] + dx, p[1] + dy];
  return {
    ...sp,
    elL: off(sp.elL, -a * 0.5, -a * 0.4), elR: off(sp.elR, a * 0.5, -a * 0.4),
    haL: off(sp.haL, -a, -a * 0.8), haR: off(sp.haR, a, -a * 0.8),
    knL: off(sp.knL, -a * 0.4, a * 0.3), knR: off(sp.knR, a * 0.4, a * 0.3),
    ftL: off(sp.ftL, -a * 0.8, a * 0.6), ftR: off(sp.ftR, a * 0.8, a * 0.6),
  };
};
const limb = (pose: any, k: 'haL' | 'haR' | 'ftL' | 'ftR'): P => [BX + pose[k][0] * S, BY + pose[k][1] * S];

// cheval vu de profil ; dir 1 = regarde à droite ; strain = tire ; tired = épuisé
const Horse: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; strain?: number; tired?: number; t: number; color?: string}> = ({x, y, s = 0.6, dir = 1, strain = 0, tired = 0, t, color = '#6A4428'}) => {
  const lean = strain * 10 * (1 - tired);
  const step = Math.sin(t * (6 + strain * 6)) * 12 * strain * (1 - tired);
  const headDrop = tired * 70;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s}) rotate(${lean})`}>
      <ellipse cx={0} cy={-6} rx={150} ry={16} fill="#000" opacity={0.25} />
      {/* pattes */}
      {[[-100, -1], [-70, 1], [80, -1], [110, 1]].map(([lx, ph], i) => (
        <line key={i} x1={lx} y1={-150} x2={lx - 30 * strain + ph * step} y2={0} stroke={i % 2 ? color : '#4A2E1A'} strokeWidth={26} strokeLinecap="round" />
      ))}
      <path d="M-150 -170 Q-200 -150 -190 -60" stroke="#2A1A10" strokeWidth={22} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-180} rx={160} ry={70} fill={color} stroke="#2A1A10" strokeWidth={5} />
      {/* cou + tête */}
      <path d={`M100 -210 L170 ${-320 + headDrop} L215 ${-300 + headDrop} L150 -170Z`} fill={color} stroke="#2A1A10" strokeWidth={5} />
      <path d={`M150 -210 L170 ${-320 + headDrop}`} stroke="#2A1A10" strokeWidth={14} />
      <g transform={`translate(205 ${-305 + headDrop}) rotate(${30 + tired * 40})`}>
        <ellipse cx={30} cy={0} rx={60} ry={28} fill={color} stroke="#2A1A10" strokeWidth={5} />
        <circle cx={10} cy={-10} r={6} fill="#111" />
        <path d="M-10 -26 L0 -50 L10 -24" fill={color} stroke="#2A1A10" strokeWidth={4} />
      </g>
      {/* harnais */}
      <path d="M-60 -240 L-60 -120 M60 -240 L60 -120" stroke="#3A2A1A" strokeWidth={10} />
      {tired > 0.3 && [0, 1].map((i) => {
        const k = (t * 1.2 + i * 0.5) % 1;
        return <path key={i} d={`M${-20 + i * 60} ${-250 + k * 80} q-8 14 0 20 q8 -6 0 -20Z`} fill="#9FD8FF" opacity={1 - k} />;
      })}
    </g>
  );
};
const hookPt = (x: number, y: number, s: number, dir: 1 | -1): P => [x - dir * 160 * s, y - 180 * s];

type HorseDef = {x: number; y: number; dir: 1 | -1; limb: 'haL' | 'haR' | 'ftL' | 'ftR'};
const H4: HorseDef[] = [
  {x: 150, y: 640, dir: -1, limb: 'haL'},
  {x: 930, y: 640, dir: 1, limb: 'haR'},
  {x: 170, y: 1900, dir: -1, limb: 'ftL'},
  {x: 910, y: 1900, dir: 1, limb: 'ftR'},
];
const H6: HorseDef[] = [...H4, {x: 90, y: 1230, dir: -1, limb: 'haL'}, {x: 990, y: 1230, dir: 1, limb: 'haR'}];

// l'estrade vue de haut, le corps en X, les cordes, les chevaux
const Rack: React.FC<{t: number; pull?: number; horses?: HorseDef[] | null; ropes?: number; mood?: any; joints?: number; wounds?: number; flash?: number; tired?: number; look?: P; extra?: React.ReactNode; hs?: number}> = ({t, pull = 0, horses = H4, ropes = 1, mood = 'fear', joints = 0, wounds = 0, flash = 0, tired = 0, look = [0, 0], extra, hs = 0.55}) => {
  const pose = stretched(pull);
  const jPts: P[] = [[pose.shL[0], pose.shL[1]], [pose.shR[0], pose.shR[1]], [pose.hipL[0], pose.hipL[1]], [pose.hipR[0], pose.hipR[1]]];
  return (
    <g>
      <rect width={1080} height={1920} fill="#D9CCB0" />
      <rect width={1080} height={1920} fill="url(#cobbles)" opacity={0.35} />
      {/* estrade en planches */}
      <rect x={200} y={760} width={680} height={860} fill={K.wood} stroke={K.woodDark} strokeWidth={8} />
      {Array.from({length: 8}).map((_, i) => <line key={i} x1={200 + i * 85} y1={760} x2={200 + i * 85} y2={1620} stroke={K.woodDark} strokeWidth={4} opacity={0.6} />)}
      {/* chevaux + cordes */}
      {horses && horses.map((h, i) => {
        const hp = hookPt(h.x, h.y, hs, h.dir);
        const lp = limb(pose, h.limb);
        return (
          <g key={i}>
            {ropes > 0 && <line x1={lp[0]} y1={lp[1]} x2={lerp(lp[0], hp[0], ropes)} y2={lerp(lp[1], hp[1], ropes)} stroke={flash > 0 ? K.red : '#C9A86A'} strokeWidth={10} filter={flash > 0 ? 'url(#glowS)' : undefined} />}
            <Horse x={h.x} y={h.y} s={hs} dir={h.dir} strain={pull} tired={tired} t={t + i} />
          </g>
        );
      })}
      <Toi pose={pose} x={BX} y={BY} s={S} costume={PRIS} mood={mood} look={look} heatShoulders={joints} />
      {joints > 0 && jPts.slice(2).map((p, i) => <circle key={i} cx={BX + p[0]} cy={BY + p[1]} r={60} fill="url(#heat)" opacity={joints} />)}
      {/* blessures en néon */}
      {wounds > 0 && (
        <g stroke={K.red} strokeWidth={9} strokeLinecap="round" filter="url(#glowS)" opacity={0.85 + 0.15 * Math.sin(t * 7)}>
          {[[-110, -540, -80, -520], [110, -540, 80, -520], [-30, -440, 20, -420], [-60, -150, -40, -110], [60, -150, 40, -110]].slice(0, Math.ceil(wounds * 5)).map(([a, b, c, d], i) => (
            <line key={i} x1={BX + a} y1={BY + b} x2={BX + c} y2={BY + d} />
          ))}
        </g>
      )}
      {extra}
    </g>
  );
};

const Pincers: React.FC<{x: number; y: number; open?: number; rot?: number}> = ({x, y, open = 0.3, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M0 0 L-30 260`} stroke="#3A3A3E" strokeWidth={18} strokeLinecap="round" transform={`rotate(${-open * 12})`} />
    <path d={`M0 0 L30 260`} stroke="#3A3A3E" strokeWidth={18} strokeLinecap="round" transform={`rotate(${open * 12})`} />
    <circle r={14} fill="#5A5A60" />
    <path d={`M-14 -10 Q-30 -60 -4 -80 M14 -10 Q30 -60 4 -80`} stroke="#FF8A2A" strokeWidth={16} fill="none" strokeLinecap="round" filter="url(#glowS)" />
  </g>
);

export const Paris: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="#F0D8B0" />
    <circle cx={760} cy={700} r={180} fill="#FFF0CC" />
    {/* Notre-Dame */}
    <g fill="#8A7460" transform="translate(300 1250)">
      <rect x={-160} y={-360} width={110} height={360} />
      <rect x={50} y={-360} width={110} height={360} />
      <rect x={-50} y={-260} width={100} height={260} />
      <circle cx={0} cy={-190} r={36} fill="#5A4636" />
    </g>
    {/* façades */}
    {Array.from({length: 5}).map((_, i) => (
      <g key={i} transform={`translate(${480 + i * 130} 1250)`}>
        <rect x={0} y={-300 - (i % 2) * 60} width={120} height={300 + (i % 2) * 60} fill={['#C8B090', '#B8A080', '#D0BC98'][i % 3]} stroke="#7A6450" strokeWidth={4} />
        {Array.from({length: 3}).map((_, j) => <rect key={j} x={20} y={-260 - (i % 2) * 60 + j * 90} width={30} height={50} fill="#4A3A2E" />)}
        {Array.from({length: 3}).map((_, j) => <rect key={j} x={70} y={-260 - (i % 2) * 60 + j * 90} width={30} height={50} fill="#4A3A2E" />)}
      </g>
    ))}
    <rect y={1250} width={1080} height={670} fill="#BCA888" />
    <rect y={1250} width={1080} height={670} fill="url(#cobbles)" opacity={0.4} />
    {Array.from({length: 5}).map((_, i) => <Person key={i} x={150 + i * 200 + Math.sin(t + i) * 12} y={1700 + (i % 2) * 60} s={0.6} robe={['#3A4A6A', '#6A3A2A', '#4A4A3A'][i % 3]} hat="tricorne" hatColor="#1A1A1E" walk={t * 5 + i} flip={i % 2 === 0} />)}
  </g>
);

export const Facade: React.FC<{t: number; full?: number}> = ({t, full = 0}) => (
  <g>
    <rect width={1080} height={1920} fill="#E8D4B0" />
    <rect x={0} y={300} width={1080} height={1200} fill="#C8B090" stroke="#7A6450" strokeWidth={6} />
    {Array.from({length: 4}).map((_, r) => Array.from({length: 4}).map((_, c) => {
      const x = 90 + c * 250;
      const y = 380 + r * 280;
      const on = full > (r * 4 + c) / 16;
      return (
        <g key={`${r}-${c}`}>
          <rect x={x} y={y} width={150} height={200} fill="#3A2E26" stroke="#7A6450" strokeWidth={5} />
          {on && [0, 1, 2].map((k) => (
            <g key={k} transform={`translate(${x + 30 + k * 45} ${y + 120 + Math.sin(t * 3 + k + r) * 4})`}>
              <circle r={22} fill={['#E0B090', '#C89070', '#D8A880'][k]} />
              <path d="M-26 -8 Q0 -40 26 -8" fill={['#1A1A1E', '#5A3A1A', '#2A2A3A'][k]} />
              <rect x={-26} y={18} width={52} height={60} fill={['#3A4A6A', '#6A3A2A', '#4A5A3A'][k]} />
            </g>
          ))}
        </g>
      );
    }))}
    <rect y={1500} width={1080} height={420} fill="#BCA888" />
  </g>
);

export const SCENES_ECART: Record<string, (p: SceneProps) => Out> = {
  // HOOK (clair) : les 4 chevaux tirent d'un coup sec à chaque impact ; articulations rouges, cri, corps qui se cambre
  eHook: ({t, d}) => {
    const hits = [0.6, 1.2, 2.0, d - 0.6];
    const dt = lastHit(t, hits);
    const n = hits.filter((x) => x <= t).length;
    const pull = n === 0 ? 0.2 : dt < 0.25 ? 0.4 + easeOut(dt / 0.25) * 0.6 : 1 - clamp01((dt - 0.25) / 0.5) * 0.4;
    return {
      el: (
        <g>
          <Rack t={t} pull={pull} mood="pain" joints={dt < 0.7 ? 1 : 0.5} flash={dt < 0.3 ? 1 : 0} look={[0, -0.5]}
            extra={
              <g>
                <circle cx={BX} cy={BY - 380} r={420} fill="url(#heat)" opacity={dt < 0.6 ? 0.7 * (1 - dt / 0.6) + 0.15 : 0.15} />
                {dt < 0.7 && <Waves x={BX + 100} y={HEADY} t={t % 0.6} side={1} />}
                {dt < 0.7 && <Waves x={BX - 100} y={HEADY} t={t % 0.6} side={-1} />}
                {dt < 0.25 && n > 0 && (
                  <g transform={`translate(${BX + (n % 2 ? 190 : -190)} ${BY - 520}) rotate(${n % 2 ? 12 : -12}) scale(${pop(dt / 0.2)})`}>
                    <text textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={90} fill={K.red} stroke="#000" strokeWidth={10} paintOrder="stroke">CRAC</text>
                  </g>
                )}
              </g>
            } />
          {dt < 0.08 && <rect x={-300} y={-300} width={1680} height={2520} fill={K.red} opacity={0.3} />}
        </g>
      ),
      zoom: [BX, BY - 380, 1.1, 1.1],
      shake: dt < 0.25 ? 18 : 0,
    };
  },

  paris: ({t}) => ({el: <Paris t={t} />, zoom: [540, 1200, 1.12, 1.0]}),

  // Damiens frappe le roi avec un petit canif
  damiens: ({t, m}) => {
    const fr = m.frappe ?? 3.2;
    const can = m.canif ?? 4.8;
    const lunge = t > fr - 0.3 ? easeOut(clamp01((t - fr + 0.3) / 0.3)) : 0;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#E6D0A8" />
          {/* galerie de Versailles : colonnes dorées */}
          {Array.from({length: 5}).map((_, i) => <rect key={i} x={40 + i * 240} y={400} width={60} height={1200} fill="#D8B870" stroke="#8A6A30" strokeWidth={4} />)}
          <rect y={1600} width={1080} height={320} fill="#8A5A3A" />
          <Person x={720} y={1700} s={1} robe="#2A3A8A" hat="crown" hatColor={K.gold} flip lean={lunge * -6} />
          <Toi pose={walkPose(lunge * 2)} x={lerp(300, 520, lunge)} y={1720} s={0.95} costume={{torso: '#5A4A3A', legs: '#3A3028'}} mood={lunge > 0.5 ? 'defiant' : 'fear'} look={[1, 0]} />
          {lunge > 0.5 && <path d={`M${lerp(300, 520, lunge) + 80} 1300 L${lerp(300, 520, lunge) + 150} 1280`} stroke="#D8DCE2" strokeWidth={10} strokeLinecap="round" />}
          {t > fr && t < fr + 0.15 && <rect width={1080} height={1920} fill="#fff" opacity={0.6} />}
          {t > can - 0.2 && (
            <g transform={`translate(540 900) rotate(-20) scale(${pop((t - can + 0.2) / 0.4)})`}>
              <rect x={-30} y={-20} width={140} height={40} rx={12} fill={K.woodDark} />
              <path d="M-30 -14 L-170 0 L-30 14Z" fill="#D8DCE2" stroke="#7A8088" strokeWidth={4} />
              <circle r={190} fill="none" stroke={K.red} strokeWidth={8} filter="url(#glowS)" />
            </g>
          )}
        </g>
      ),
      zoom: t > can - 0.3 ? [540, 1000, 1.0, 1.1] : [600, 1350, 1.0, 1.1],
      shake: t > fr && t < fr + 0.2 ? 10 : 0,
    };
  },

  // une égratignure d'un centimètre… mais toucher au roi
  egrat: ({t, m}) => {
    const roi = m.roi ?? 2.5;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#F2E6D4" />
          {t < roi ? (
            <g>
              {/* peau en gros plan + règle */}
              <rect x={140} y={700} width={800} height={600} rx={40} fill="#E8C0A0" />
              <path d="M490 1000 L570 990" stroke={K.red} strokeWidth={6} strokeLinecap="round" />
              <circle cx={530} cy={995} r={90} fill="none" stroke={K.red} strokeWidth={6} filter="url(#glowS)" opacity={clamp01((t - 0.8) / 0.3)} />
              <g transform="translate(200 1180)">
                <rect width={680} height={70} fill="#F4E07A" stroke="#8A7A30" strokeWidth={4} />
                {Array.from({length: 18}).map((_, i) => <line key={i} x1={20 + i * 38} y1={0} x2={20 + i * 38} y2={i % 2 ? 22 : 40} stroke={K.ink} strokeWidth={4} />)}
              </g>
            </g>
          ) : (
            <g transform={`translate(540 1100) scale(${pop((t - roi) / 0.4) * 2.2})`}>
              <path d="M-140 60 L-160 -110 L-80 -40 L0 -140 L80 -40 L160 -110 L140 60Z" fill={K.gold} stroke="#8A6A20" strokeWidth={8} />
              <circle cx={0} cy={-10} r={24} fill={K.red} />
              <rect x={-150} y={60} width={300} height={40} fill="#B8902A" />
            </g>
          )}
        </g>
      ),
      zoom: t < roi ? [530, 1000, 1.0, 1.25] : [540, 1100, 1.0, 1.08],
      shake: t > roi && t < roi + 0.2 ? 12 : 0,
    };
  },

  // place de Grève : fenêtres louées, pleines ; on t'allonge sur l'estrade
  greve: ({t, m}) => {
    const fen = m.fenetres ?? 2.1;
    const all = m.allonge ?? 2.8;
    if (t > all - 0.2) {
      const k = ease(clamp01((t - all + 0.2) / 0.6));
      return {
        el: <Rack t={t} horses={null} ropes={0} mood="fear" look={[0, -1]} extra={<rect width={1080} height={1920} fill="#fff" opacity={(1 - k) * 0.4} />} />,
        zoom: [BX, BY - 380, 1.25, 1.1],
      };
    }
    return {el: <Facade t={t} full={clamp01((t - 0.6) / Math.max(0.5, fen - 0.6))} />, zoom: [540, 900, 1.0, 1.1]};
  },

  // étape 1 : la main brûlée au soufre
  e1: ({t, m}) => {
    const br = m.brule ?? 0.8;
    const sou = m.soufre ?? 2.8;
    const hand = limb(stretched(0), 'haR');
    return {
      el: (
        <Rack t={t} horses={null} ropes={0} mood={t > br ? 'pain' : 'fear'} look={[1, -0.6]} joints={0}
          extra={
            <g>
              {t > br && <Flame x={hand[0]} y={hand[1] + 30} t={t} s={1.6 + (t > sou ? 0.6 : 0)} />}
              {t > br && <circle cx={hand[0]} cy={hand[1]} r={90} fill="url(#heat)" opacity={0.9} />}
              {t > sou && Array.from({length: 4}).map((_, i) => {
                const k = (t * 0.8 + i / 4) % 1;
                return <circle key={i} cx={hand[0] + Math.sin(i * 2 + t) * 40} cy={hand[1] - 60 - k * 260} r={30 + k * 40} fill="#E8E0A0" opacity={0.4 * (1 - k)} filter="url(#blur6)" />;
              })}
              {t > br && <Waves x={BX + 100} y={HEADY} t={t % 0.6} side={1} />}
            </g>
          } />
      ),
      zoom: [lerp(BX, hand[0], 0.6), lerp(BY - 400, hand[1], 0.6), 1.5, 1.65],
      shake: t > br && t < br + 0.2 ? 10 : 0,
    };
  },

  // étape 2 : les tenailles brûlantes — bras, poitrine, cuisses
  e2: ({t, m}) => {
    const bras = m.bras ?? 3.2;
    const poit = m.poitrine ?? 3.8;
    const cui = m.cuisses ?? 4.6;
    const tgt: P = t < bras ? [BX + 250, BY - 650] : t < poit ? [BX - 120, BY - 540] : t < cui ? [BX, BY - 440] : [BX - 50, BY - 140];
    const w = t > cui ? 1 : t > poit ? 0.6 : t > bras ? 0.4 : 0;
    const bite = [bras, poit, cui].some((x) => t > x && t < x + 0.3);
    return {
      el: (
        <Rack t={t} horses={null} ropes={0} mood={w > 0 ? 'pain' : 'fear'} look={[0.4, -0.4]} wounds={w}
          extra={
            <g>
              <Pincers x={tgt[0] + 40} y={tgt[1] - 40} open={bite ? 0 : 0.5} rot={200} />
              {bite && <Waves x={BX + 100} y={HEADY} t={t % 0.6} side={1} />}
              {bite && <Waves x={BX - 100} y={HEADY} t={t % 0.6} side={-1} />}
            </g>
          } />
      ),
      zoom: [BX, BY - 420, 1.3, 1.4],
      shake: bite ? 10 : 0,
    };
  },

  // étape 3 : plomb fondu et huile bouillante ; tu hurles, la foule se tait
  e3: ({t, m}) => {
    const pl = m.plomb ?? 2.2;
    const hu = m.hurles ?? 4.1;
    const tait = m.tait ?? 5.0;
    const pour = t > pl && t < hu + 0.4;
    const sx = BX - 30;
    const sy = BY - 440;
    if (t > tait - 0.3) {
      return {
        el: (
          <g>
            <Facade t={0} full={1} />
            <rect width={1080} height={1920} fill="#000" opacity={0.15} />
            <g transform={`translate(540 1700) scale(${pop((t - tait + 0.3) / 0.4)})`}>
              <rect x={-260} y={-70} width={520} height={120} rx={14} fill={K.night} stroke={K.red} strokeWidth={5} />
              <text x={0} y={20} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={64} fill="#fff">SILENCE</text>
            </g>
          </g>
        ),
        zoom: [540, 1000, 1.0, 1.08],
      };
    }
    return {
      el: (
        <Rack t={t} horses={null} ropes={0} mood={t > pl ? 'pain' : 'fear'} look={[0, -0.8]} wounds={1} joints={t > pl ? 0.7 : 0}
          extra={
            <g>
              {/* louche */}
              <g transform={`translate(${sx + 160} ${sy - 300}) rotate(${pour ? 40 : 0})`}>
                <line x1={0} y1={0} x2={220} y2={-160} stroke="#3A3A3E" strokeWidth={14} strokeLinecap="round" />
                <path d="M-60 -20 Q0 70 60 -20Z" fill="#4A4A50" />
              </g>
              {pour && <path d={`M${sx + 120} ${sy - 300} Q${sx + 40} ${sy - 150} ${sx} ${sy}`} stroke="#FFB43A" strokeWidth={22} fill="none" filter="url(#glowS)" strokeDasharray="30 10" strokeDashoffset={-t * 200} />}
              {pour && <circle cx={sx} cy={sy} r={80} fill="url(#heat)" />}
              {t > pl && Array.from({length: 4}).map((_, i) => {
                const k = (t * 0.9 + i / 4) % 1;
                return <circle key={i} cx={sx + Math.sin(i * 3 + t) * 50} cy={sy - k * 300} r={30 + k * 50} fill="#DDD" opacity={0.35 * (1 - k)} filter="url(#blur6)" />;
              })}
              {t > hu - 0.1 && <Waves x={BX + 100} y={HEADY} t={t % 0.6} side={1} s={1.4} />}
              {t > hu - 0.1 && <Waves x={BX - 100} y={HEADY} t={t % 0.6} side={-1} s={1.4} />}
            </g>
          } />
      ),
      zoom: t > hu - 0.1 ? [BX, HEADY + 60, 1.6, 1.75] : [BX, BY - 440, 1.3, 1.45],
      shake: t > hu && t < hu + 0.3 ? 14 : 0,
    };
  },

  // étape 4 : une corde à chaque membre ; quatre chevaux
  e4: ({t, m}) => {
    const cor = m.corde ?? 1.4;
    const ch = m.chevaux ?? 4.0;
    const ropes = clamp01((t - cor) / 1.2);
    const hIn = ease(clamp01((t - ch + 0.4) / 0.8));
    const hs = H4.map((h) => ({...h, x: h.x + h.dir * (1 - hIn) * 600}));
    return {
      el: <Rack t={t} horses={hs} ropes={t > ch - 0.4 ? 1 : ropes * 0.35} mood="fear" look={[0, -0.6]} wounds={1} />,
      zoom: t > ch - 0.4 ? [540, 1250, 1.0, 1.05] : [BX, BY - 400, 1.25, 1.3],
    };
  },

  // le signal, les chevaux tirent, les épaules craquent, le corps ne cède pas, muscles tendus
  tirent: ({t, m}) => {
    const sig = m.signal ?? 0.9;
    const tir = m.tirent ?? 1.8;
    const crq = m.craquent ?? 2.7;
    const tendu = m.tendu ?? 5.5;
    const pull = t < tir ? 0.1 : 0.6 + 0.3 * Math.abs(Math.sin((t - tir) * 2.2));
    const crack = t > crq && t < crq + 0.35;
    return {
      el: (
        <g>
          <Rack t={t} pull={pull} mood={t > tir ? 'pain' : 'fear'} joints={t > crq ? 1 : t > tir ? 0.5 : 0} wounds={1} flash={crack ? 1 : 0} look={[0, -0.6]}
            extra={
              <g>
                {t < tir + 0.5 && <Person x={900} y={1640} s={0.7} robe="#2A1A1A" hat="hood" hatColor="#1A1A1A" armL={t > sig ? 170 : 20} flip />}
                {crack && <text x={BX} y={BY - 640} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={110} fill={K.red} stroke="#000" strokeWidth={12} paintOrder="stroke">CRAC</text>}
                {t > tendu - 0.3 && (
                  <g stroke={K.red} strokeWidth={6} fill="none" filter="url(#glowS)" opacity={0.6 + 0.4 * Math.sin(t * 14)}>
                    <path d={`M${BX - 70} ${BY - 470} L${BX - 260} ${BY - 680}`} />
                    <path d={`M${BX + 70} ${BY - 470} L${BX + 260} ${BY - 680}`} />
                    <path d={`M${BX - 40} ${BY - 260} L${BX - 190} ${BY + 10}`} />
                    <path d={`M${BX + 40} ${BY - 260} L${BX + 190} ${BY + 10}`} />
                  </g>
                )}
              </g>
            } />
        </g>
      ),
      zoom: t > crq - 0.2 && t < tendu - 0.3 ? [BX, BY - 440, 1.3, 1.45] : [540, 1250, 1.0, 1.06],
      shake: crack ? 16 : t > tir ? 3 : 0,
    };
  },

  // une heure passe ; 6 chevaux ; rien ; épuisés ; toujours vivant, tu tournes la tête
  heure: ({t, m}) => {
    const six = m.six ?? 1.0;
    const rien = m.rien ?? 2.7;
    const epu = m.epuises ?? 3.6;
    const tete = m.tete ?? 6.4;
    const horses = t > six - 0.2 ? H6.map((h, i) => (i < 4 ? h : {...h, x: h.x + h.dir * (1 - ease(clamp01((t - six + 0.2) / 0.6))) * 500})) : H4;
    const tired = clamp01((t - epu + 0.3) / 0.8);
    return {
      el: (
        <Rack t={t} pull={0.85 - tired * 0.3} horses={horses} mood="sad" joints={0.6} wounds={1} tired={tired} look={t > tete - 0.3 ? [1, 0.3] : [0, -0.3]}
          extra={t > rien - 0.1 && t < epu ? <text x={540} y={1720} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={100} fill="#fff" stroke="#000" strokeWidth={12} paintOrder="stroke">RIEN.</text> : null} />
      ),
      zoom: t > tete - 0.3 ? [BX + 40, HEADY + 40, 1.7, 1.85] : [540, 1260, 1.0, 1.04],
    };
  },

  // le bourreau coupe lui-même les tendons
  tendons: ({t, m}) => {
    const cou = m.couteau ?? 1.0;
    const cp = m.coupe ?? 1.6;
    const aid = m.chevaux ?? 3.3;
    const cuts = [cp, cp + 0.5, cp + 1.0, cp + 1.4].filter((x) => t > x).length;
    const pts: P[] = [[BX - 75, BY - 465], [BX + 75, BY - 465], [BX - 40, BY - 265], [BX + 40, BY - 265]];
    const kx = cuts < 4 ? pts[cuts][0] : pts[3][0];
    const ky = cuts < 4 ? pts[cuts][1] : pts[3][1];
    return {
      el: (
        <Rack t={t} pull={t > aid ? 1 : 0.7} mood="pain" joints={1} wounds={1} look={[0, -0.6]} flash={t > aid ? 1 : 0}
          extra={
            <g>
              {pts.slice(0, cuts).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={36} fill="none" stroke={K.red} strokeWidth={9} filter="url(#glowS)" />)}
              {t > cou - 0.2 && (
                <g transform={`translate(${kx + 60} ${ky - 60}) rotate(-140)`}>
                  <rect x={-14} y={0} width={28} height={90} rx={6} fill={K.woodDark} />
                  <path d="M-14 0 L-8 -160 Q20 -140 14 0Z" fill="#D8DCE2" stroke="#7A8088" strokeWidth={4} />
                </g>
              )}
            </g>
          } />
      ),
      zoom: t > aid - 0.2 ? [540, 1250, 1.0, 1.05] : [BX, BY - 380, 1.35, 1.5],
      shake: [cp, cp + 0.5, cp + 1.0, cp + 1.4].some((x) => t > x && t < x + 0.15) ? 10 : t > aid ? 6 : 0,
    };
  },

  // le dernier écartelé de l'histoire de France
  dernier: ({t}) => ({
    el: (
      <g>
        <rect width={1080} height={1920} fill="#3A1A16" />
        <Parchment x={540} y={1050} w={720} h={640} rot={-2} reveal={1}>
          <text x={0} y={-180} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={52} fill={K.ink}>DERNIER</text>
          <text x={0} y={-90} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={70} fill={K.red}>ÉCARTELÉ</text>
          <text x={0} y={0} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={52} fill={K.ink}>DE FRANCE</text>
          <text x={0} y={120} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={110} fill={K.ink}>1757</text>
        </Parchment>
      </g>
    ),
    zoom: [540, 1050, 1.0, 1.12],
  }),

  // et le roi ? au lit, une égratignure, dix jours
  roi: ({t, m}) => {
    const lit = m.lit ?? 2.6;
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#E6D0A8" />
          <rect x={120} y={500} width={840} height={600} fill="#8A2A3A" />
          <path d="M120 500 Q540 380 960 500" fill="#A83A4A" />
          {/* lit vu de face : tête-de-lit, oreiller, le roi, couverture */}
          <rect x={200} y={900} width={680} height={260} rx={30} fill="#D8B870" stroke="#8A6A30" strokeWidth={6} />
          <ellipse cx={540} cy={1170} rx={260} ry={80} fill="#F8F4EA" stroke="#C8BCA8" strokeWidth={5} />
          <g transform={`translate(540 1130) rotate(${Math.sin(t * 1.2) * 3}) scale(1.4)`}>
            <path d="M-80 -10 Q-90 -90 0 -90 Q90 -90 80 -10 L84 40 Q60 30 50 -20 L-50 -20 Q-60 30 -84 40Z" fill="#E8E4DC" />
            <circle cx={0} cy={-8} r={62} fill="#E6B896" stroke="#B88A6A" strokeWidth={3} />
            <path d="M-34 -14 q12 8 24 0 M10 -14 q12 8 24 0" stroke="#3A2A20" strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d="M-16 24 Q0 36 16 24" stroke="#8A4A3A" strokeWidth={5} fill="none" strokeLinecap="round" />
            <circle cx={-36} cy={12} r={10} fill="#E89A8A" opacity={0.6} /><circle cx={36} cy={12} r={10} fill="#E89A8A" opacity={0.6} />
            <path d="M-56 -60 L-60 -130 L-30 -100 L4 -140 L38 -100 L68 -130 L64 -60Z" fill={K.gold} stroke="#8A6A20" strokeWidth={4} />
            <rect x={30} y={30} width={44} height={16} rx={5} fill="#F8F4EA" stroke="#B8A888" strokeWidth={3} transform="rotate(-20 52 38)" />
          </g>
          <path d="M140 1240 Q540 1180 940 1240 L960 1600 L120 1600Z" fill="#2A3A8A" stroke="#1A2A6A" strokeWidth={6} />
          <path d="M140 1240 Q540 1180 940 1240 L940 1300 Q540 1250 140 1300Z" fill="#F4ECDC" />
          {t > 0.8 && <text x={760} y={980} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={70} fill={K.ink} opacity={0.6 + 0.4 * Math.sin(t * 3)}>Zzz</text>}
          {t > lit - 0.2 && (
            <g transform={`translate(540 1700) scale(${pop((t - lit + 0.2) / 0.4)})`}>
              <rect x={-280} y={-70} width={560} height={120} rx={14} fill={K.night} stroke={K.red} strokeWidth={5} />
              <text x={0} y={20} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={64} fill="#fff">10 JOURS AU LIT</text>
            </g>
          )}
        </g>
      ),
      zoom: [540, 1250, 1.0, 1.1],
    };
  },
};
