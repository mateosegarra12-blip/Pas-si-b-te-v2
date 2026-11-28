import React from 'react';
import type {FaceP} from '../kit/face2';
import type {Params} from '../engine/rig';

// =====================================================================
// Personnages V2.6 — trois directions artistiques proposées (look.style)
//  A « Moderne »    : proportions adultes, contour fin régulier, ombrage en aplat (cel-shading)
//  B « Graphique »  : formes géométriques, contour de la teinte (pas de noir), couleurs en blocs
//  C « Caricature » : grosse tête, gros nez, traits épais, expressions très marquées
// Même squelette, mêmes paramètres de pose et d'expression que le moteur actuel.
// Origine (0,0) = sol entre les pieds. Hauteur ≈ 750 (A, B) / 700 (C).
// =====================================================================

const INK = '#1E1B3A';

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};

type Style = {
  key: 'A' | 'B' | 'C' | 'M';
  face?: 'A' | 'B' | 'C';
  line: number; // épaisseur du contour
  ink: (fill: string) => string; // couleur du contour
  head: number; // échelle de la tête
  headY: number; // position du centre de la tête
  shoulderY: number;
  hipY: number;
  limb: number; // épaisseur des membres
};
const STYLES: Record<string, Style> = {
  A: {key: 'A', line: 5, ink: () => INK, head: 1.3, headY: -660, shoulderY: -498, hipY: -300, limb: 46},
  B: {key: 'B', line: 4, ink: (f) => shade(f, 0.62), head: 1.25, headY: -670, shoulderY: -500, hipY: -300, limb: 44},
  // M = mélange retenu : finition et proportions de A, tête agrandie pour la lisibilité sur téléphone
  M: {key: 'M', face: 'A', line: 5, ink: () => INK, head: 1.5, headY: -650, shoulderY: -455, hipY: -255, limb: 58},
  C: {key: 'C', line: 7, ink: () => INK, head: 1.65, headY: -610, shoulderY: -430, hipY: -260, limb: 50},
};

const rad = (d: number) => (d * Math.PI) / 180;

export type LookV3 = {
  style?: string; skin?: string; hair?: string; hairStyle?: string; shirt?: string; pants?: string; shoes?: string;
  eyes?: string; build?: string; sex?: string; age?: string; glasses?: boolean;
};

// ---------------- Visage ----------------
const Face: React.FC<{st: Style; f: FaceP; p: Params; look: LookV3; skin: string; hair: string; uid: string}> = ({st, f, p, look, skin, hair, uid}) => {
  const S = st.face ?? (st.key as 'A' | 'B' | 'C');
  const lw = st.line;
  const ink = st.ink(skin);
  const skinD = shade(skin, 0.86);
  const lid = Math.min(1, Math.max(f.lid, f.blink));
  const open = f.open ?? 0;
  const old = look.age === 'old';
  const female = look.sex === 'f';

  // ---- géométrie de la tête (coordonnées locales, centre = 0,0) ----
  const W = S === 'C' ? 92 : S === 'B' ? 74 : 80;
  const top = S === 'B' ? -128 : -132;
  const chin = S === 'B' ? 92 : S === 'C' ? 74 : 78;
  const jaw = female ? 0.86 : 1;
  const headPath = S === 'B'
    ? `M${-W},-40 Q${-W},${top} 0,${top} Q${W},${top} ${W},-40 L${W * 0.9 * jaw},30 Q${W * 0.55},${chin} 0,${chin} Q${-W * 0.55},${chin} ${-W * 0.9 * jaw},30 Z`
    : `M${-W},-36 C${-W - 2},-108 ${-W * 0.6},${top} 0,${top} C${W * 0.6},${top} ${W + 2},-108 ${W},-36 C${W * 0.98},12 ${W * 0.7 * jaw},${chin - 16} 0,${chin} C${-W * 0.7 * jaw},${chin - 16} ${-W * 0.98},12 ${-W},-36 Z`;

  // ---- yeux ----
  const ex = S === 'C' ? 38 : 34, ey = S === 'C' ? -18 : -22;
  const eyeW = S === 'C' ? 26 : S === 'B' ? 12 : 21;
  const big = f.pupil < 0.8 ? 1.25 : 1;
  const eyeH = (S === 'C' ? 22 : S === 'B' ? 17 : 13) * big;
  const lookX = f.lookX * eyeW * 0.35, lookY = f.lookY * eyeH * 0.35;
  const irisCol = look.eyes ?? '#5B3A29';
  const eye = (side: 1 | -1) => {
    const cx = side * ex;
    const upper = -eyeH * (1 - lid * 1.05);
    const lower = eyeH * (S === 'B' ? 1 : 0.62) - (f.mouth === 'grin' || f.mouth === 'smirk' ? eyeH * 0.25 : 0);
    const id = `${uid}-eye${side}`;
    if (S === 'B') {
      // œil plein (ovale sombre) avec paupière de couleur peau
      return (
        <g key={side}>
          <defs><clipPath id={id}><rect x={cx - 30} y={ey + upper} width={60} height={60} /></clipPath></defs>
          <g clipPath={`url(#${id})`}>
            <ellipse cx={cx + lookX * 0.4} cy={ey + lookY * 0.4} rx={eyeW * big * (f.pupil < 0.8 ? 0.8 : 1)} ry={eyeH} fill={INK} />
            <circle cx={cx + lookX * 0.4 + 4} cy={ey + lookY * 0.4 - 6} r={4} fill="white" />
          </g>
          {lid > 0.05 && <line x1={cx - eyeW - 4} y1={ey + upper} x2={cx + eyeW + 4} y2={ey + upper} stroke={ink} strokeWidth={lw} strokeLinecap="round" />}
        </g>
      );
    }
    const almond = `M${cx - eyeW},${ey} Q${cx},${ey + upper * 1.25} ${cx + eyeW},${ey} Q${cx},${ey + lower * 1.3} ${cx - eyeW},${ey} Z`;
    const irisR = (S === 'C' ? 9 : 10) * (f.pupil < 0.8 ? 0.7 : 1);
    return (
      <g key={side}>
        <defs><clipPath id={id}><path d={almond} /></clipPath></defs>
        <path d={almond} fill="white" />
        <g clipPath={`url(#${id})`}>
          {S === 'A' && <circle cx={cx + lookX} cy={ey + lookY + 1} r={irisR} fill={irisCol} />}
          <circle cx={cx + lookX} cy={ey + lookY + 1} r={S === 'A' ? irisR * 0.5 : irisR * 0.72} fill={INK} />
          <circle cx={cx + lookX + 3} cy={ey + lookY - 3} r={S === 'A' ? 3 : 3.5} fill="white" />
          {/* ombre de la paupière sur le blanc de l'œil */}
          <path d={`M${cx - eyeW},${ey} Q${cx},${ey + upper * 1.25} ${cx + eyeW},${ey} L${cx + eyeW},${ey - 30} L${cx - eyeW},${ey - 30} Z`} fill={skinD} opacity={0.5} transform={`translate(0,${eyeH * 0.35})`} />
        </g>
        {/* paupière supérieure : trait épais qui suit la courbe, petit cil à l'extérieur */}
        <path d={`M${cx - eyeW - 2},${ey + 1} Q${cx},${ey + upper * 1.25 - 1} ${cx + eyeW + 2},${ey + 1}`} fill="none" stroke={INK} strokeWidth={S === 'C' ? 6 : 4.5} strokeLinecap="round" />
        <path d={`M${cx + side * (eyeW + 1)},${ey + 1} l${side * 6},-5`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        {/* paupière inférieure discrète */}
        <path d={`M${cx - eyeW * 0.7},${ey + lower * 0.95} Q${cx},${ey + lower * 1.22} ${cx + eyeW * 0.7},${ey + lower * 0.95}`} fill="none" stroke={skinD} strokeWidth={3} strokeLinecap="round" />
        {lid > 0.9 && <path d={`M${cx - eyeW},${ey + 2} Q${cx},${ey + 8} ${cx + eyeW},${ey + 2}`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />}
      </g>
    );
  };

  // ---- sourcils (forme effilée : épais côté nez, fin à l'extérieur) ----
  const brow = (side: 1 | -1) => {
    const raise = f.brow * 13 + (side === 1 ? f.browTilt * 12 : -f.browTilt * 3);
    const ang = side * f.brow * 12 + (side === 1 ? -f.browTilt * 8 : 0);
    const by = ey - (S === 'C' ? 34 : 30) - raise;
    const len = S === 'C' ? 34 : S === 'B' ? 24 : 27;
    const th = S === 'C' ? 12 : S === 'B' ? 10 : 7;
    const inner = side * (ex - len * 0.75), outer = side * (ex + len * 0.85);
    const d = S === 'B'
      ? `M${inner},${by - th / 2} L${outer},${by - th / 2} L${outer},${by + th / 2} L${inner},${by + th / 2} Z`
      : `M${inner},${by + th * 0.35} Q${(inner + outer) / 2},${by - th * 1.0} ${outer},${by + th * 0.25} Q${(inner + outer) / 2},${by - th * 0.1} ${inner},${by - th * 0.55} Z`;
    return <path key={side} d={d} fill={old ? '#B8B8C4' : shade(hair, 0.85)} stroke={S === 'B' ? 'none' : shade(hair, 0.6)} strokeWidth={1.5} strokeLinejoin="round" transform={`rotate(${ang} ${side * ex} ${by})`} />;
  };

  // ---- nez ----
  const nose = S === 'C'
    ? <g><ellipse cx={4} cy={14} rx={24} ry={20} fill={skinD} stroke={INK} strokeWidth={lw - 1} /><ellipse cx={-4} cy={8} rx={7} ry={5} fill="white" opacity={0.5} /></g>
    : S === 'B'
      ? <path d="M0,-6 L14,22 L-6,22 Z" fill={skinD} />
      : <g><path d="M2,-12 Q-6,10 -2,20 Q6,26 14,20" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /><path d="M6,0 Q12,12 10,18" fill="none" stroke={skinD} strokeWidth={5} strokeLinecap="round" /></g>;

  // ---- bouche ----
  const my = S === 'C' ? 50 : 44;
  const mw = S === 'C' ? 40 : 30;
  const mouth = (() => {
    const m = f.mouth;
    const sw = S === 'B' ? lw : 4.5;
    const col = S === 'B' ? shade(skin, 0.45) : INK;
    const lips = female && S !== 'B' ? <path d={`M${-mw * 0.7},${my} Q0,${my + 6} ${mw * 0.7},${my}`} fill="none" stroke="#C25B6A" strokeWidth={4} opacity={0.6} /> : null;
    if (m === 'o' || m === 'scream') {
      const rx = m === 'o' ? mw * 0.42 : mw * 0.85, ry = (m === 'o' ? 16 : 28) * (0.7 + open * 0.5);
      return (
        <g>
          <ellipse cx={0} cy={my + ry * 0.5} rx={rx} ry={ry} fill="#5A1E2E" stroke={col} strokeWidth={sw} />
          <ellipse cx={0} cy={my + ry * 1.1} rx={rx * 0.6} ry={ry * 0.35} fill="#E2687A" />
          {m === 'scream' && <rect x={-rx * 0.7} y={my - ry * 0.4} width={rx * 1.4} height={ry * 0.32} rx={4} fill="white" />}
        </g>
      );
    }
    if (m === 'grin' || m === 'grimace') {
      const h = m === 'grin' ? 18 + open * 10 : 14;
      return (
        <g>
          <path d={m === 'grin' ? `M${-mw},${my - 4} Q0,${my + 2} ${mw},${my - 4} Q${mw * 0.7},${my + h} 0,${my + h} Q${-mw * 0.7},${my + h} ${-mw},${my - 4} Z` : `M${-mw},${my - 6} L${mw},${my - 6} L${mw * 0.9},${my + h} L${-mw * 0.9},${my + h} Z`} fill="#5A1E2E" stroke={col} strokeWidth={sw} strokeLinejoin="round" />
          <path d={m === 'grin' ? `M${-mw * 0.85},${my - 2} Q0,${my + 4} ${mw * 0.85},${my - 2} L${mw * 0.8},${my + 4} Q0,${my + 9} ${-mw * 0.8},${my + 4} Z` : `M${-mw * 0.85},${my - 4} L${mw * 0.85},${my - 4} L${mw * 0.85},${my + h - 2} L${-mw * 0.85},${my + h - 2} Z`} fill="white" />
          {m === 'grimace' && <line x1={-mw * 0.85} y1={my + h * 0.45} x2={mw * 0.85} y2={my + h * 0.45} stroke={col} strokeWidth={2.5} />}
          {m === 'grin' && <path d={`M${-mw - 4},${my - 10} Q${-mw - 8},${my - 2} ${-mw - 2},${my + 4} M${mw + 4},${my - 10} Q${mw + 8},${my - 2} ${mw + 2},${my + 4}`} fill="none" stroke={skinD} strokeWidth={3.5} strokeLinecap="round" />}
        </g>
      );
    }
    if (m === 'smirk') return <g>{lips}<path d={`M${-mw * 0.8},${my + 4} Q0,${my + 8} ${mw * 0.9},${my - 8}`} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" /><path d={`M${mw * 0.85},${my - 12} q4,4 2,10`} fill="none" stroke={skinD} strokeWidth={3.5} strokeLinecap="round" /></g>;
    if (m === 'frown') return <path d={`M${-mw * 0.8},${my + 8} Q0,${my - 6} ${mw * 0.8},${my + 8}`} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" />;
    if (m === 'flat') return <path d={`M${-mw * 0.7},${my + 2} L${mw * 0.7},${my + 3}`} stroke={col} strokeWidth={sw} strokeLinecap="round" />;
    if (m === 'chew') return <ellipse cx={0} cy={my + 2} rx={mw * 0.4} ry={4 + open * 8} fill="#5A1E2E" stroke={col} strokeWidth={sw - 1} />;
    // smile (ouvert selon open)
    if (open > 0.35) return <g><path d={`M${-mw},${my - 2} Q0,${my + 4} ${mw},${my - 2} Q0,${my + 14 + open * 14} ${-mw},${my - 2} Z`} fill="#5A1E2E" stroke={col} strokeWidth={sw} strokeLinejoin="round" /><path d={`M${-mw * 0.8},${my} Q0,${my + 5} ${mw * 0.8},${my} L${mw * 0.7},${my + 4} Q0,${my + 9} ${-mw * 0.7},${my + 4} Z`} fill="white" /></g>;
    return <g>{lips}<path d={`M${-mw * 0.85},${my - 2} Q0,${my + 12} ${mw * 0.85},${my - 2}`} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" /></g>;
  })();

  // ---- cheveux ----
  const hs = look.hairStyle ?? 'short';
  const hairD = shade(hair, 0.78);
  const hairBack = hs === 'long'
    ? <path d={`M${-W - 14},-60 C${-W - 30},30 ${-W - 26},110 ${-W - 4},160 Q${-W * 0.7},170 ${-W * 0.5},150 C${-W * 0.6},90 ${-W * 0.7},40 ${-W * 0.7},0 L${W * 0.7},0 C${W * 0.7},40 ${W * 0.6},90 ${W * 0.5},150 Q${W * 0.7},170 ${W + 4},160 C${W + 26},110 ${W + 30},30 ${W + 14},-60 Z`} fill={hairD} stroke={st.ink(hair)} strokeWidth={lw} strokeLinejoin="round" />
    : hs === 'bun'
      ? <circle cx={0} cy={top - 22} r={38} fill={hair} stroke={st.ink(hair)} strokeWidth={lw} />
      : null;
  const hairFront = (() => {
    const s2 = st.ink(hair);
    if (hs === 'bald') return <g><path d={`M${-W + 2},-30 C${-W - 2},-56 ${-W + 4},-72 ${-W + 14},-78 M${W - 2},-30 C${W + 2},-56 ${W - 4},-72 ${W - 14},-78`} fill="none" stroke={old ? '#C9CCD6' : hair} strokeWidth={12} strokeLinecap="round" /><ellipse cx={-26} cy={top + 26} rx={26} ry={11} fill="white" opacity={0.45} transform={`rotate(-18 -26 ${top + 26})`} /></g>;
    if (hs === 'curly') return <g fill={hair} stroke={s2} strokeWidth={lw - 1}>{[[-60, -100], [-30, -124], [6, -132], [42, -122], [68, -96], [-78, -66], [80, -62]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={30} />)}</g>;
    if (hs === 'long' || hs === 'bun') return <g><path d={`M${-W - 6},-30 C${-W - 10},${top - 6} ${W + 10},${top - 6} ${W + 6},-30 C${W * 0.6},-70 ${W * 0.1},-92 ${-W * 0.3},-78 C${-W * 0.6},-70 ${-W * 0.9},-54 ${-W - 6},-30 Z`} fill={hair} stroke={s2} strokeWidth={lw} strokeLinejoin="round" /><path d={`M${-W * 0.2},${top + 18} Q${W * 0.3},${top + 10} ${W * 0.6},${top + 40}`} fill="none" stroke="white" strokeWidth={6} opacity={0.3} strokeLinecap="round" /></g>;
    if (hs === 'spiky') return <path d={`M${-W - 4},-40 L${-W - 14},-104 L${-W + 26},-112 L${-W + 18},-160 L${-20},-130 L${4},-176 L${30},-128 L${W - 4},-158 L${W - 12},-110 L${W + 14},-100 L${W + 4},-40 C${W * 0.5},-80 ${-W * 0.5},-80 ${-W - 4},-40 Z`} fill={hair} stroke={s2} strokeWidth={lw} strokeLinejoin="round" />;
    // short : coupe courte avec raie et mèche
    return (
      <g>
        <path d={`M${-W - 4},-32 C${-W - 8},${top - 10} ${-W * 0.2},${top - 22} ${W * 0.3},${top - 12} C${W + 8},${top - 2} ${W + 8},-80 ${W + 4},-32 C${W - 6},-70 ${W * 0.5},-86 ${W * 0.1},-84 C${-W * 0.3},-96 ${-W * 0.7},-74 ${-W - 4},-32 Z`} fill={hair} stroke={s2} strokeWidth={lw} strokeLinejoin="round" />
        <path d={`M${-W * 0.35},${top + 4} Q${-W * 0.05},-104 ${W * 0.45},-96`} fill="none" stroke={hairD} strokeWidth={4} strokeLinecap="round" />
        <path d={`M${W * 0.05},${top - 6} Q${W * 0.45},${top + 6} ${W * 0.75},-92`} fill="none" stroke="white" strokeWidth={5} opacity={0.25} strokeLinecap="round" />
      </g>
    );
  })();

  // ---- barbe ----
  const beard = p.beard ?? 0;
  const beardEl = beard > 0 ? (
    beard < 0.45 ? (
      <g opacity={0.25 + beard}>
        <path d={`M${-W * 0.95},0 C${-W * 0.9},40 ${-W * 0.5},${chin} 0,${chin} C${W * 0.5},${chin} ${W * 0.9},40 ${W * 0.95},0 C${W * 0.6},30 ${W * 0.3},28 0,30 C${-W * 0.3},28 ${-W * 0.6},30 ${-W * 0.95},0 Z`} fill={shade(hair, 0.9)} opacity={0.35} />
      </g>
    ) : (
      <path d={`M${-W - 2},-20 C${-W},60 ${-W * 0.5},${chin + 28} 0,${chin + 30} C${W * 0.5},${chin + 28} ${W},60 ${W + 2},-20 C${W * 0.7},24 ${W * 0.4},30 ${mw + 6},${my - 8} Q0,${my - 18} ${-mw - 6},${my - 8} C${-W * 0.4},30 ${-W * 0.7},24 ${-W - 2},-20 Z`} fill={old ? '#D8D8E0' : hair} stroke={st.ink(hair)} strokeWidth={lw} strokeLinejoin="round" opacity={Math.min(1, (beard - 0.4) * 2.5)} />
    )
  ) : null;

  // ---- oreilles ----
  const ear = (side: 1 | -1) => (
    <g key={side}>
      <ellipse cx={side * (W + 2)} cy={-12} rx={14} ry={24} fill={skin} stroke={ink} strokeWidth={lw} />
      {S !== 'B' && <path d={`M${side * (W + 4)},-24 q${side * 6},10 0,22`} fill="none" stroke={skinD} strokeWidth={4} strokeLinecap="round" />}
    </g>
  );

  return (
    <g>
      {hairBack}
      {ear(-1)}
      {ear(1)}
      <path d={headPath} fill={skin} stroke={ink} strokeWidth={lw} strokeLinejoin="round" />
      {/* ombrage en aplat côté droit (lumière venant de la gauche) */}
      <defs><clipPath id={`${uid}-head`}><path d={headPath} /></clipPath></defs>
      <g clipPath={`url(#${uid}-head)`}>
        <path d={`M${W * 0.45},${top} C${W * 0.95},-60 ${W * 0.9},20 ${W * 0.2},${chin + 10} L${W + 20},${chin + 20} L${W + 20},${top} Z`} fill={skinD} opacity={S === 'B' ? 0.9 : 0.55} />
        {(p.red ?? 0) > 0 && <ellipse cx={0} cy={10} rx={W} ry={50} fill="#E63946" opacity={0.22 * p.red} />}
      </g>
      {/* rides (âge) */}
      {old && S !== 'B' && <g fill="none" stroke={skinD} strokeWidth={3.5} strokeLinecap="round"><path d={`M${-ex - 30},${ey - 2} l-8,-6 M${-ex - 30},${ey + 6} l-9,2 M${ex + 30},${ey - 2} l8,-6 M${ex + 30},${ey + 6} l9,2`} /><path d="M-30,-86 Q0,-92 30,-86 M-24,-74 Q0,-79 24,-74" /><path d={`M${-mw - 6},${my - 20} Q${-mw - 12},${my} ${-mw - 4},${my + 14} M${mw + 6},${my - 20} Q${mw + 12},${my} ${mw + 4},${my + 14}`} /></g>}
      {beard < 0.45 && beardEl}
      {eye(-1)}
      {eye(1)}
      {brow(-1)}
      {brow(1)}
      {nose}
      {beard >= 0.45 && beardEl}
      {mouth}
      {hairFront}
      {look.glasses && (
        <g fill="rgba(200,235,255,0.25)" stroke={INK} strokeWidth={4.5}>
          <rect x={-ex - 26} y={ey - 20} width={52} height={38} rx={12} />
          <rect x={ex - 26} y={ey - 20} width={52} height={38} rx={12} />
          <path d={`M${-ex + 26},${ey - 4} Q0,${ey - 12} ${ex - 26},${ey - 4}`} fill="none" />
        </g>
      )}
      {(p.foam ?? 0) > 0 && (
        <g opacity={Math.min(1, p.foam * 2)} fill="white" stroke={INK} strokeWidth={3}>
          {[[-W * 0.9, 0, 22], [-W * 0.75, 30, 22], [-W * 0.45, 54, 20], [-W * 0.15, chin - 6, 18], [W * 0.15, chin - 6, 18], [W * 0.45, 54, 20], [W * 0.75, 30, 22], [W * 0.9, 0, 22], [-mw - 4, my + 14, 14], [mw + 4, my + 14, 14]].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r * Math.min(1, p.foam)} />)}
        </g>
      )}
      {(p.viking ?? 0) > 0 && (
        <g transform={`translate(0,${(1 - p.viking) * -160})`} opacity={Math.min(1, p.viking * 3)}>
          <path d={`M${-W - 8},-70 C${-W - 8},${top - 40} ${W + 8},${top - 40} ${W + 8},-70 Z`} fill="#9AA6C9" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
          <rect x={-W - 14} y={-84} width={2 * W + 28} height={24} rx={8} fill="#C79A4B" stroke={INK} strokeWidth={lw} />
          <path d={`M${-W},-100 C${-W - 50},-110 ${-W - 64},-160 ${-W - 44},-200 C${-W - 36},-158 ${-W - 18},-140 ${-W + 6},-132 Z M${W},-100 C${W + 50},-110 ${W + 64},-160 ${W + 44},-200 C${W + 36},-158 ${W + 18},-140 ${W - 6},-132 Z`} fill="#F4EBDD" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
        </g>
      )}
      {(p.sweat ?? 0) > 0.5 && <path d={`M${W - 6},-90 C${W + 4},-74 ${W + 12},-62 ${W + 12},-54 C${W + 12},-44 ${W + 4},-40 ${W - 2},-40 C${W - 10},-40 ${W - 16},-46 ${W - 14},-56 C${W - 12},-66 ${W - 8},-78 ${W - 6},-90 Z`} fill="#9FDCFF" stroke={INK} strokeWidth={3} />}
    </g>
  );
};

// ---------------- Corps ----------------
const Limb: React.FC<{pts: number[][]; color: string; w: number; ink: string; lw: number}> = ({pts, color, w, ink, lw}) => {
  const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L');
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={ink} strokeWidth={w + lw * 2} />
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
};

const Hand: React.FC<{x: number; y: number; ang: number; skin: string; ink: string; lw: number; side: number; fist?: boolean}> = ({x, y, ang, skin, ink, lw, side}) => (
  <g transform={`translate(${x},${y}) rotate(${(ang * 180) / Math.PI - 90})`}>
    {/* paume + 4 doigts groupés + pouce */}
    <path d="M-15,-6 C-17,8 -16,22 -12,30 Q-8,38 -2,34 Q2,40 8,35 Q14,38 16,30 C18,20 17,6 15,-6 Z" fill={skin} stroke={ink} strokeWidth={lw - 1} strokeLinejoin="round" />
    <path d="M-2,34 L-3,20 M8,35 L7,21" stroke={ink} strokeWidth={2} opacity={0.5} strokeLinecap="round" />
    <path d={`M${side * 14},4 q${side * 14},4 ${side * 12},18 q${-side * 2},6 ${-side * 8},2`} fill={skin} stroke={ink} strokeWidth={lw - 1} strokeLinejoin="round" />
  </g>
);

export const HumanV3: React.FC<{p: Params; t: number; f: FaceP; look: LookV3; uid: string}> = ({p, t, f, look, uid}) => {
  const st = STYLES[look.style ?? 'A'] ?? STYLES.A;
  const skin = look.skin ?? '#F2C3A0';
  const hair = look.hair ?? '#4A2E22';
  const shirt = look.shirt ?? '#2EC4B6';
  const pants = look.pants ?? '#3A3F6B';
  const female = look.sex === 'f';
  const heavy = look.build === 'heavy', slim = look.build === 'slim';
  const lw = st.line;
  const inkOf = st.ink;
  const walk = p.walk ?? 0, phase = p.phase ?? 0;
  const breathe = Math.sin(t * 2.1) * 2.5;

  const shW = (female ? 80 : 94) * (heavy ? 1.12 : slim ? 0.92 : 1) * (st.key === 'C' ? 1.05 : st.key === 'M' ? 1.18 : 1);
  const waist = (female ? 58 : 72) * (st.key === 'M' ? 1.15 : 1) * (heavy ? 1.45 : slim ? 0.9 : 1);
  const hipW = (female ? 76 : 70) * (heavy ? 1.3 : 1);
  const sy = st.shoulderY, hy = st.hipY;
  const limb = st.limb * (heavy ? 1.15 : slim ? 0.9 : 1);
  const upperA = st.key === 'C' ? 100 : st.key === 'M' ? 108 : 118, foreA = st.key === 'C' ? 92 : st.key === 'M' ? 100 : 108;
  const thigh = (hy * -1) * 0.5, shin = (hy * -1) * 0.5 - 26;

  const arm = (sg: 1 | -1) => {
    const key = sg === 1 ? 'armR' : 'armL';
    let sA = p[key + 'S'] ?? 8, eA = p[key + 'E'] ?? 8;
    if (p[key + 'Wave']) eA += Math.sin(t * 14) * 26 * p[key + 'Wave'];
    if (walk > 0 && sA < 20) sA += Math.sin(phase * Math.PI * 2 + (sg === 1 ? 0 : Math.PI)) * 22 * walk;
    const sx = sg * (shW - 12), syy = sy + 14;
    const a1 = Math.PI / 2 - sg * rad(sA);
    const ex = sx + Math.cos(a1) * upperA, ey = syy + Math.sin(a1) * upperA;
    const a2 = a1 - sg * rad(eA);
    const hx = ex + Math.cos(a2) * foreA, hy2 = ey + Math.sin(a2) * foreA;
    return {pts: [[sx, syy], [ex, ey], [hx, hy2]], hand: [hx, hy2], ang: a2};
  };
  const leg = (sg: 1 | -1) => {
    const hx = sg * hipW * 0.45;
    const sw = Math.sin(phase * Math.PI * 2 + (sg === 1 ? 0 : Math.PI)) * 0.42 * walk;
    const kx = hx + Math.sin(sw) * thigh, ky = hy + Math.cos(sw) * thigh;
    const lift = Math.max(0, -Math.sin(phase * Math.PI * 2 + (sg === 1 ? 0 : Math.PI))) * 24 * walk;
    return [[hx, hy], [kx, ky], [kx - Math.sin(sw) * 10, -24 - lift]];
  };
  const L = arm(-1), R = arm(1);
  const lL = leg(-1), lR = leg(1);
  const shoe = (sg: number, pts: number[][]) => {
    const [x, y] = pts[pts.length - 1];
    const c = look.shoes ?? '#F4F1EA';
    return (
      <g key={sg}>
        <path d={`M${x - 26},${y + 24} Q${x - 28},${y - 6} ${x},${y - 6} Q${x + 30},${y - 4} ${x + sg * 44},${y + 16} L${x + sg * 44},${y + 24} Z`} fill={c} stroke={inkOf(c)} strokeWidth={lw} strokeLinejoin="round" />
        <path d={`M${x - 26},${y + 18} L${x + sg * 44},${y + 18}`} stroke={shade(c, 0.75)} strokeWidth={5} />
      </g>
    );
  };
  const torso = `M${-shW},${sy + 10} C${-shW - 4},${sy - 6} ${-shW * 0.6},${sy - 14} 0,${sy - 14} C${shW * 0.6},${sy - 14} ${shW + 4},${sy - 6} ${shW},${sy + 10} C${shW * 0.95},${sy + 90} ${waist},${hy - 60} ${hipW},${hy + 6} L${-hipW},${hy + 6} C${-waist},${hy - 60} ${-shW * 0.95},${sy + 90} ${-shW},${sy + 10} Z`;
  const headY = st.headY;
  const ink = inkOf(shirt);

  return (
    <g>
      {!p.noShadow && <ellipse cx={0} cy={6} rx={shW * 1.3} ry={18} fill="rgba(30,27,58,0.22)" />}
      <g transform={`rotate(${p.lean ?? 0} 0 ${hy}) translate(0,${hy}) scale(${2 - (p.squash ?? 1)},${p.squash ?? 1}) translate(0,${-hy})`}>
        <Limb pts={lL} color={pants} w={limb + 6} ink={inkOf(pants)} lw={lw} />
        <Limb pts={lR} color={pants} w={limb + 6} ink={inkOf(pants)} lw={lw} />
        {shoe(-1, lL)}
        {shoe(1, lR)}
        <g transform={`translate(0,${-breathe * 0.3})`}>
          <Limb pts={L.pts} color={shirt} w={limb} ink={ink} lw={lw} />
          <Hand x={L.hand[0]} y={L.hand[1]} ang={L.ang} skin={skin} ink={inkOf(skin)} lw={lw} side={-1} />
          {/* bassin / ceinture */}
          <path d={`M${-hipW - 2},${hy - 30} L${hipW + 2},${hy - 30} L${hipW + 4},${hy + 14} L${-hipW - 4},${hy + 14} Z`} fill={pants} stroke={inkOf(pants)} strokeWidth={lw} strokeLinejoin="round" />
          <path d={torso} fill={shirt} stroke={ink} strokeWidth={lw} strokeLinejoin="round" />
          <defs><clipPath id={`${uid}-torso`}><path d={torso} /></clipPath></defs>
          <g clipPath={`url(#${uid}-torso)`}>
            <path d={`M${shW * 0.35},${sy - 20} C${shW * 0.7},${sy + 80} ${shW * 0.6},${hy - 40} ${hipW * 0.5},${hy + 10} L${shW + 30},${hy + 10} L${shW + 30},${sy - 20} Z`} fill={shade(shirt, 0.82)} />
            <path d={`M-30,${sy - 14} Q0,${sy + 18} 30,${sy - 14}`} fill={shade(shirt, 0.7)} />
          </g>
          {/* cou */}
          <path d={`M-20,${sy - 4} L-20,${headY + 60} L20,${headY + 60} L20,${sy - 4} Z`} fill={shade(skin, 0.88)} stroke={inkOf(skin)} strokeWidth={lw} />
          <path d={`M-30,${sy - 12} Q0,${sy + 14} 30,${sy - 12}`} fill="none" stroke={ink} strokeWidth={lw} strokeLinecap="round" />
          <Limb pts={R.pts} color={shirt} w={limb} ink={ink} lw={lw} />
          <Hand x={R.hand[0]} y={R.hand[1]} ang={R.ang} skin={skin} ink={inkOf(skin)} lw={lw} side={1} />
          <g transform={`translate(0,${headY - breathe * 0.4}) rotate(${p.tilt ?? 0} 0 60) scale(${st.head})`}>
            <Face st={st} f={f} p={p} look={look} skin={skin} hair={hair} uid={uid} />
          </g>
        </g>
      </g>
    </g>
  );
};

// position réelle de la main (même calcul que le dessin) : pour attacher un objet tenu
export const handV3 = (p: Params, look: LookV3, side: 1 | -1, t = 0) => {
  const st = STYLES[look.style ?? 'A'] ?? STYLES.A;
  const female = look.sex === 'f';
  const heavy = look.build === 'heavy', slim = look.build === 'slim';
  const shW = (female ? 80 : 94) * (heavy ? 1.12 : slim ? 0.92 : 1) * (st.key === 'C' ? 1.05 : st.key === 'M' ? 1.18 : 1);
  const upperA = st.key === 'C' ? 100 : st.key === 'M' ? 108 : 118, foreA = st.key === 'C' ? 92 : st.key === 'M' ? 100 : 108;
  const key = side === 1 ? 'armR' : 'armL';
  const sA = p[key + 'S'] ?? 8, eA = p[key + 'E'] ?? 8;
  const sx = side * (shW - 12), syy = st.shoulderY + 14;
  const a1 = Math.PI / 2 - side * rad(sA);
  const ex = sx + Math.cos(a1) * upperA, ey = syy + Math.sin(a1) * upperA;
  const a2 = a1 - side * rad(eA);
  return [ex + Math.cos(a2) * (foreA + 18), ey + Math.sin(a2) * (foreA + 18)] as [number, number];
};

export const humanV3Anchors: Record<string, [number, number]> = {head: [0, -760], face: [0, -640], mouth: [0, -596], chest: [0, -420], heart: [26, -430], handL: [-110, -260], handR: [110, -260], legR: [34, -120], legL: [-34, -120], feet: [0, 0]};
