import React from 'react';
import type {FaceP} from '../kit/face2';
import type {Params} from '../engine/rig';
import {isCrayon} from '../engine/look';

// =====================================================================
// Personnages V2.7 — quatre propositions entre la V1 (enfantine) et la V2.6 (semi-réaliste)
//  P1 « Rond doux »     : tête ronde, grands yeux blancs + pupille ronde, traits doux, contour régulier
//  P2 « Pastille »      : yeux pleins (ovales sombres + reflet), traits minimalistes, très lisible
//  P3 « BD expressive » : contour épais, yeux blancs avec paupière marquée, nez rond, ombre en aplat
//  P4 « Flat moderne »  : contours colorés (pas de noir), formes arrondies, iris coloré, ombrage doux
// Même squelette et mêmes paramètres de pose / d'expression que le reste du moteur.
// Origine (0,0) = sol entre les pieds. Hauteur ≈ 600.
// =====================================================================

const INK = '#2A2540';
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  return `#${((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1)}`;
};
const rad = (d: number) => (d * Math.PI) / 180;

type St = {key: string; R: number; line: number; ink: (c: string) => string; shadeOn: boolean};
const ST: Record<string, St> = {
  P1: {key: 'P1', R: 118, line: 5, ink: () => INK, shadeOn: false},
  P2: {key: 'P2', R: 112, line: 4.5, ink: () => INK, shadeOn: false},
  P3: {key: 'P3', R: 128, line: 7, ink: () => INK, shadeOn: true},
  P4: {key: 'P4', R: 116, line: 4, ink: (c) => shade(c, 0.6), shadeOn: true},
};

export type LookV4 = {style?: string; skin?: string; hair?: string; hairStyle?: string; shirt?: string; pants?: string; shoes?: string; eyes?: string; build?: string; sex?: string; age?: string};

const geom = (look: LookV4) => {
  const st = ST[look.style ?? 'P1'] ?? ST.P1;
  const heavy = look.build === 'heavy', slim = look.build === 'slim', f = look.sex === 'f';
  return {
    st,
    hipY: -170, shoulderY: -330,
    shW: (f ? 66 : 76) * (heavy ? 1.15 : slim ? 0.9 : 1),
    hipW: (f ? 62 : 58) * (heavy ? 1.3 : 1),
    limb: 32 * (heavy ? 1.15 : slim ? 0.9 : 1),
    upper: 84, fore: 78,
    headY: -330 - st.R * 0.86,
  };
};

// ---------------- Visage ----------------
const Face: React.FC<{st: St; f: FaceP; p: Params; look: LookV4; skin: string; hair: string; uid: string}> = ({st, f, p, look, skin, hair, uid}) => {
  const K = st.key, R = st.R, lw = st.line;
  const ink = st.ink(skin);
  const skinD = shade(skin, 0.86);
  const lid = Math.min(1, Math.max(f.lid, f.blink));
  const shocked = f.pupil < 0.8;

  // forme de la tête
  const head = K === 'P2'
    ? `M0,${-R} C${R * 0.62},${-R} ${R * 0.98},${-R * 0.62} ${R * 0.98},${-R * 0.05} C${R * 0.98},${R * 0.55} ${R * 0.6},${R * 0.92} 0,${R * 0.92} C${-R * 0.6},${R * 0.92} ${-R * 0.98},${R * 0.55} ${-R * 0.98},${-R * 0.05} C${-R * 0.98},${-R * 0.62} ${-R * 0.62},${-R} 0,${-R} Z`
    : K === 'P4'
      ? `M0,${-R} C${R * 0.8},${-R} ${R},${-R * 0.8} ${R},${-R * 0.1} C${R},${R * 0.6} ${R * 0.7},${R * 0.9} 0,${R * 0.9} C${-R * 0.7},${R * 0.9} ${-R},${R * 0.6} ${-R},${-R * 0.1} C${-R},${-R * 0.8} ${-R * 0.8},${-R} 0,${-R} Z`
      : `M0,${-R} C${R * 0.58},${-R} ${R},${-R * 0.6} ${R},${-R * 0.02} C${R},${R * 0.5} ${R * 0.62},${R * 0.9} 0,${R * 0.92} C${-R * 0.62},${R * 0.9} ${-R},${R * 0.5} ${-R},${-R * 0.02} C${-R},${-R * 0.6} ${-R * 0.58},${-R} 0,${-R} Z`;

  // ---------- yeux ----------
  const ex = R * 0.36, ey = -R * 0.02;
  const eye = (side: 1 | -1) => {
    const cx = side * ex;
    const id = `${uid}-e${side}`;
    const lx = f.lookX * 7, ly = f.lookY * 6;
    if (K === 'P2') {
      const rx = 13 * (shocked ? 1.1 : 1), ry = 19 * (shocked ? 1.15 : 1);
      const topY = ey - ry + lid * ry * 2;
      return (
        <g key={side}>
          <defs><clipPath id={id}><rect x={cx - 30} y={topY} width={60} height={60} /></clipPath></defs>
          <g clipPath={`url(#${id})`}>
            <ellipse cx={cx + lx * 0.5} cy={ey + ly * 0.5} rx={rx} ry={ry} fill={INK} />
            <circle cx={cx + lx * 0.5 + 4} cy={ey + ly * 0.5 - 7} r={4.5} fill="white" />
          </g>
          {lid > 0.15 && <path d={`M${cx - rx - 3},${topY} L${cx + rx + 3},${topY}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />}
        </g>
      );
    }
    const rx = K === 'P3' ? 25 : K === 'P4' ? 21 : 22;
    const ry = (K === 'P3' ? 27 : K === 'P4' ? 24 : 27) * (shocked ? 1.12 : 1);
    const happy = f.mouth === 'grin';
    const topY = ey - ry + lid * ry * 1.9;
    const botCut = happy ? ey + ry * 0.35 : ey + ry + 4; // yeux plissés quand on rit
    const pr = (K === 'P3' ? 9.5 : 10.5) * (shocked ? 0.7 : 1);
    if (happy && lid < 0.5) {
      // œil rieur : arc fermé « ^ »
      return <path key={side} d={`M${cx - rx},${ey + 6} Q${cx},${ey - ry * 1.1} ${cx + rx},${ey + 6}`} fill="none" stroke={INK} strokeWidth={K === 'P3' ? 8 : 6.5} strokeLinecap="round" />;
    }
    return (
      <g key={side}>
        <defs><clipPath id={id}><ellipse cx={cx} cy={ey} rx={rx} ry={ry} /></clipPath></defs>
        <g clipPath={`url(#${id})`}>
          <rect x={cx - rx} y={ey - ry} width={rx * 2} height={ry * 2} fill="white" />
          {K === 'P4' && <circle cx={cx + lx} cy={ey + ly + 3} r={pr + 5} fill={look.eyes ?? '#6B4A2E'} />}
          <circle cx={cx + lx} cy={ey + ly + 3} r={pr} fill={INK} />
          <circle cx={cx + lx + 4} cy={ey + ly - 2} r={4} fill="white" />
          {/* paupière supérieure (couleur peau) */}
          <rect x={cx - rx - 2} y={ey - ry - 40} width={rx * 2 + 4} height={topY - (ey - ry) + 40} fill={skin} />
          {/* joue qui remonte (rire) */}
          {happy && <ellipse cx={cx} cy={botCut + ry} rx={rx * 1.3} ry={ry} fill={skin} />}
        </g>
        <ellipse cx={cx} cy={ey} rx={rx} ry={ry} fill="none" stroke={K === 'P4' ? shade(skin, 0.6) : INK} strokeWidth={K === 'P3' ? 5 : K === 'P4' ? 3 : 4} />
        {(lid > 0.15 || K === 'P3') && (
          <path d={`M${cx - rx - 2},${Math.max(topY, ey - ry + 2) + 1} Q${cx},${Math.max(topY, ey - ry + 2) - (lid > 0.15 ? 3 : 5)} ${cx + rx + 2},${Math.max(topY, ey - ry + 2) + 1}`} fill="none" stroke={INK} strokeWidth={K === 'P3' ? 6 : 4.5} strokeLinecap="round" />
        )}
        {happy && <path d={`M${cx - rx},${botCut + 2} Q${cx},${botCut - 8} ${cx + rx},${botCut + 2}`} fill="none" stroke={K === 'P4' ? shade(skin, 0.6) : INK} strokeWidth={3.5} strokeLinecap="round" />}
      </g>
    );
  };

  // ---------- sourcils ----------
  const brow = (side: 1 | -1) => {
    const raise = f.brow * 14 + (side === 1 ? f.browTilt * 12 : -f.browTilt * 3);
    const ang = side * f.brow * 16 + (side === 1 ? -f.browTilt * 8 : 0);
    const by = ey - R * 0.33 - raise;
    const len = K === 'P3' ? 46 : 38;
    const th = K === 'P3' ? 12 : K === 'P2' ? 9 : 10;
    const col = shade(hair, 0.8);
    return (
      <g key={side} transform={`rotate(${ang} ${side * ex} ${by})`}>
        <path d={`M${side * ex - len / 2},${by + 3} Q${side * ex},${by - th * 0.9} ${side * ex + len / 2},${by + 3}`} fill="none" stroke={col} strokeWidth={th} strokeLinecap="round" />
      </g>
    );
  };

  // ---------- nez ----------
  const ny = R * 0.2;
  const nose = K === 'P2'
    ? <path d={`M-6,${ny - 4} Q0,${ny + 8} 6,${ny - 4}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    : K === 'P3'
      ? <g><ellipse cx={0} cy={ny} rx={17} ry={13} fill={skinD} stroke={INK} strokeWidth={4.5} /><ellipse cx={-5} cy={ny - 4} rx={5} ry={3.5} fill="white" opacity={0.6} /></g>
      : K === 'P4'
        ? <path d={`M-2,${ny - 18} Q12,${ny + 2} 2,${ny + 8} Q-6,${ny + 10} -10,${ny + 4}`} fill={skinD} />
        : <ellipse cx={0} cy={ny} rx={11} ry={8} fill={skinD} />;

  // ---------- bouche ----------
  const my = R * 0.46, mw = R * 0.24;
  const sw = K === 'P3' ? 5.5 : K === 'P4' ? 4 : 4.5;
  const mc = K === 'P4' ? shade(skin, 0.42) : INK;
  const inside = '#5C2233', tongue = '#E8707F';
  const mouth = (() => {
    const m = f.mouth, o = f.open ?? 0;
    if (m === 'o' || m === 'scream') {
      const rx = m === 'o' ? mw * 0.48 : mw * 0.9, ry = (m === 'o' ? 17 : 26) * (0.75 + o * 0.4);
      return (
        <g>
          <ellipse cx={0} cy={my + ry * 0.4} rx={rx} ry={ry} fill={inside} stroke={mc} strokeWidth={sw} />
          <ellipse cx={0} cy={my + ry * 1.0} rx={rx * 0.55} ry={ry * 0.32} fill={tongue} />
        </g>
      );
    }
    if (m === 'grin') {
      const h = 22 + o * 10;
      return (
        <g>
          <path d={`M${-mw * 1.1},${my - 6} Q0,${my} ${mw * 1.1},${my - 6} Q${mw * 0.9},${my + h} 0,${my + h} Q${-mw * 0.9},${my + h} ${-mw * 1.1},${my - 6} Z`} fill={inside} stroke={mc} strokeWidth={sw} strokeLinejoin="round" />
          <path d={`M${-mw * 0.95},${my - 3} Q0,${my + 3} ${mw * 0.95},${my - 3} L${mw * 0.85},${my + 5} Q0,${my + 10} ${-mw * 0.85},${my + 5} Z`} fill="white" />
          <ellipse cx={0} cy={my + h - 6} rx={mw * 0.45} ry={6} fill={tongue} />
        </g>
      );
    }
    if (m === 'grimace') {
      // colère : dents serrées
      return (
        <g>
          <path d={`M${-mw},${my - 2} L${mw},${my - 2} Q${mw + 4},${my + 16} ${mw * 0.8},${my + 18} L${-mw * 0.8},${my + 18} Q${-mw - 4},${my + 16} ${-mw},${my - 2} Z`} fill="white" stroke={mc} strokeWidth={sw} strokeLinejoin="round" />
          <line x1={-mw * 0.9} y1={my + 8} x2={mw * 0.9} y2={my + 8} stroke={mc} strokeWidth={2.5} />
        </g>
      );
    }
    if (m === 'frown') return <path d={`M${-mw * 0.8},${my + 10} Q0,${my - 6} ${mw * 0.8},${my + 10}`} fill="none" stroke={mc} strokeWidth={sw} strokeLinecap="round" />;
    if (m === 'smirk') return <path d={`M${-mw * 0.7},${my + 4} Q${mw * 0.1},${my + 10} ${mw * 0.9},${my - 6}`} fill="none" stroke={mc} strokeWidth={sw} strokeLinecap="round" />;
    if (m === 'flat') return <path d={`M${-mw * 0.6},${my + 2} L${mw * 0.6},${my + 2}`} stroke={mc} strokeWidth={sw} strokeLinecap="round" />;
    if (m === 'chew') return <ellipse cx={0} cy={my + 2} rx={mw * 0.4} ry={4 + o * 8} fill={inside} stroke={mc} strokeWidth={sw - 1} />;
    return <path d={`M${-mw * 0.75},${my - 1} Q0,${my + 14} ${mw * 0.75},${my - 1}`} fill="none" stroke={mc} strokeWidth={sw} strokeLinecap="round" />;
  })();

  // ---------- cheveux (stylisés, en mèches arrondies) ----------
  const hs = look.hairStyle ?? 'short';
  const hInk = st.ink(hair);
  const hairHi = shade(hair, 1.35);
  let hairFront: React.ReactNode = null, hairBack: React.ReactNode = null;
  if (hs === 'short') {
    hairFront = (
      <g>
        <path d={`M${-R * 1.02},${-R * 0.08} C${-R * 1.1},${-R * 0.85} ${-R * 0.5},${-R * 1.16} ${R * 0.1},${-R * 1.12} C${R * 0.75},${-R * 1.08} ${R * 1.1},${-R * 0.7} ${R * 1.02},${-R * 0.08} C${R * 0.92},${-R * 0.42} ${R * 0.72},${-R * 0.56} ${R * 0.45},${-R * 0.58} C${R * 0.3},${-R * 0.44} ${R * 0.05},${-R * 0.42} ${-R * 0.1},${-R * 0.6} C${-R * 0.35},${-R * 0.5} ${-R * 0.75},${-R * 0.5} ${-R * 1.02},${-R * 0.08} Z`} fill={hair} stroke={hInk} strokeWidth={lw} strokeLinejoin="round" />
        <path d={`M${-R * 0.45},${-R * 0.98} Q${-R * 0.05},${-R * 1.06} ${R * 0.35},${-R * 0.95}`} fill="none" stroke={hairHi} strokeWidth={8} strokeLinecap="round" opacity={0.6} />
      </g>
    );
  } else if (hs === 'long') {
    hairBack = <path d={`M${-R * 1.08},${-R * 0.3} C${-R * 1.2},${R * 0.5} ${-R * 1.1},${R * 1.1} ${-R * 0.8},${R * 1.3} L${R * 0.8},${R * 1.3} C${R * 1.1},${R * 1.1} ${R * 1.2},${R * 0.5} ${R * 1.08},${-R * 0.3} Z`} fill={shade(hair, 0.85)} stroke={hInk} strokeWidth={lw} strokeLinejoin="round" />;
    hairFront = <path d={`M${-R * 1.05},${R * 0.1} C${-R * 1.12},${-R * 0.9} ${R * 1.12},${-R * 0.9} ${R * 1.05},${R * 0.1} C${R * 0.9},${-R * 0.4} ${R * 0.4},${-R * 0.62} ${-R * 0.2},${-R * 0.5} C${-R * 0.6},${-R * 0.42} ${-R * 0.92},${-R * 0.2} ${-R * 1.05},${R * 0.1} Z`} fill={hair} stroke={hInk} strokeWidth={lw} strokeLinejoin="round" />;
  } else if (hs === 'curly') {
    hairFront = <g fill={hair} stroke={hInk} strokeWidth={lw - 1}>{[[-0.8, -0.55], [-0.5, -0.9], [-0.1, -1.04], [0.32, -0.98], [0.7, -0.72], [0.92, -0.3], [-0.95, -0.2]].map(([x, y], k) => <circle key={k} cx={x * R} cy={y * R} r={R * 0.32} />)}</g>;
  } else if (hs === 'spiky') {
    hairFront = <path d={`M${-R},${-R * 0.2} L${-R * 1.1},${-R * 0.8} L${-R * 0.6},${-R * 0.82} L${-R * 0.7},${-R * 1.25} L${-R * 0.2},${-R * 1.0} L${R * 0.05},${-R * 1.38} L${R * 0.3},${-R * 1.0} L${R * 0.78},${-R * 1.22} L${R * 0.68},${-R * 0.78} L${R * 1.1},${-R * 0.74} L${R},${-R * 0.2} C${R * 0.6},${-R * 0.6} ${-R * 0.6},${-R * 0.6} ${-R},${-R * 0.2} Z`} fill={hair} stroke={hInk} strokeWidth={lw} strokeLinejoin="round" />;
  } else if (hs === 'bald') {
    hairFront = <g><path d={`M${-R * 0.98},${-R * 0.05} Q${-R * 1.02},${-R * 0.4} ${-R * 0.82},${-R * 0.58} M${R * 0.98},${-R * 0.05} Q${R * 1.02},${-R * 0.4} ${R * 0.82},${-R * 0.58}`} fill="none" stroke={look.age === 'old' ? '#D0D2DC' : hair} strokeWidth={14} strokeLinecap="round" /><ellipse cx={-R * 0.3} cy={-R * 0.72} rx={R * 0.25} ry={R * 0.1} fill="white" opacity={0.5} transform={`rotate(-20 ${-R * 0.3} ${-R * 0.72})`} /></g>;
  }

  // ---------- barbe stylisée ----------
  const beard = p.beard ?? 0;
  const beardEl = beard > 0.05 ? (
    beard < 0.45
      ? <path d={`M${-R * 0.95},${R * 0.1} C${-R * 0.9},${R * 0.6} ${-R * 0.5},${R * 0.92} 0,${R * 0.92} C${R * 0.5},${R * 0.92} ${R * 0.9},${R * 0.6} ${R * 0.95},${R * 0.1} C${R * 0.6},${R * 0.38} ${R * 0.3},${R * 0.34} 0,${R * 0.36} C${-R * 0.3},${R * 0.34} ${-R * 0.6},${R * 0.38} ${-R * 0.95},${R * 0.1} Z`} fill={hair} opacity={0.18 + beard * 0.5} />
      : <path d={`M${-R * 0.99},${R * 0.0} C${-R * 1.0},${R * 0.75} ${-R * 0.55},${R * 1.2} 0,${R * 1.22} C${R * 0.55},${R * 1.2} ${R},${R * 0.75} ${R * 0.99},${R * 0.0} C${R * 0.7},${R * 0.3} ${R * 0.45},${R * 0.32} ${mw * 1.2},${my - 10} Q0,${my - 22} ${-mw * 1.2},${my - 10} C${-R * 0.45},${R * 0.32} ${-R * 0.7},${R * 0.3} ${-R * 0.99},${R * 0.0} Z`} fill={look.age === 'old' ? '#E1E2EA' : hair} stroke={hInk} strokeWidth={lw} strokeLinejoin="round" opacity={Math.min(1, (beard - 0.4) * 2.5)} />
  ) : null;

  const ear = (side: 1 | -1) => (
    <g key={side}>
      <ellipse cx={side * R * 0.97} cy={R * 0.08} rx={R * 0.16} ry={R * 0.2} fill={skin} stroke={ink} strokeWidth={lw} />
      <path d={`M${side * R * 0.97},${-R * 0.02} q${side * R * 0.06},${R * 0.1} 0,${R * 0.2}`} fill="none" stroke={skinD} strokeWidth={4} strokeLinecap="round" />
    </g>
  );

  return (
    <g>
      {hairBack}
      {ear(-1)}
      {ear(1)}
      <path d={head} fill={skin} stroke={ink} strokeWidth={lw} strokeLinejoin="round" />
      {st.shadeOn && (
        <g>
          <defs><clipPath id={`${uid}-h`}><path d={head} /></clipPath></defs>
          <g clipPath={`url(#${uid}-h)`}>
            <ellipse cx={R * 0.95} cy={R * 0.2} rx={R * 0.5} ry={R * 1.2} fill={skinD} opacity={K === 'P4' ? 0.7 : 0.55} />
          </g>
        </g>
      )}
      {isCrayon() && (
        <g fill="#B86FA8" opacity={0.45}>
          <ellipse cx={-R * 0.6} cy={R * 0.3} rx={R * 0.16} ry={R * 0.1} />
          <ellipse cx={R * 0.6} cy={R * 0.3} rx={R * 0.16} ry={R * 0.1} />
        </g>
      )}
      {(p.red ?? 0) > 0 && <ellipse cx={0} cy={R * 0.2} rx={R * 0.8} ry={R * 0.4} fill="#E63946" opacity={0.2 * p.red} />}
      {beard < 0.45 && beardEl}
      {eye(-1)}
      {eye(1)}
      {brow(-1)}
      {brow(1)}
      {nose}
      {beard >= 0.45 && beardEl}
      {mouth}
      {hairFront}
      {(p.foam ?? 0) > 0 && (
        <g opacity={Math.min(1, p.foam * 2)} fill="white" stroke={INK} strokeWidth={3}>
          {[[-0.85, 0.2, 0.2], [-0.7, 0.5, 0.2], [-0.4, 0.75, 0.18], [-0.1, 0.86, 0.17], [0.2, 0.84, 0.17], [0.45, 0.72, 0.18], [0.72, 0.48, 0.2], [0.86, 0.2, 0.2]].map(([x, y, r], k) => <circle key={k} cx={x * R} cy={y * R} r={r * R * Math.min(1, p.foam)} />)}
        </g>
      )}
      {(p.mask ?? 0) > 0.5 && (
        <g>
          <rect x={-R * 1.02} y={-R * 0.18} width={R * 2.04} height={R * 0.16} fill="#2B2E4A" />
          <rect x={-R * 0.78} y={-R * 0.36} width={R * 1.56} height={R * 0.62} rx={R * 0.24} fill="rgba(140,220,255,0.55)" stroke={INK} strokeWidth={lw} />
          <path d={`M${R * 0.98},${R * 0.2} L${R * 1.15},${R * 0.2} L${R * 1.15},${-R * 0.9} Q${R * 1.15},${-R * 1.05} ${R * 1.3},${-R * 1.05}`} fill="none" stroke="#FFB23F" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {(p.shades ?? 0) > 0 && (
        <g opacity={Math.min(1, p.shades * 3)} transform={`translate(0,${(1 - p.shades) * -R * 1.4})`}>
          <rect x={-R * 0.72} y={-R * 0.24} width={R * 0.62} height={R * 0.4} rx={R * 0.12} fill={INK} />
          <rect x={R * 0.1} y={-R * 0.24} width={R * 0.62} height={R * 0.4} rx={R * 0.12} fill={INK} />
          <rect x={-R * 0.12} y={-R * 0.14} width={R * 0.24} height={R * 0.07} fill={INK} />
          <path d={`M${-R * 0.6},${-R * 0.16} l${R * 0.18},0`} stroke="white" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        </g>
      )}
      {(p.viking ?? 0) > 0 && (
        <g transform={`translate(0,${(1 - p.viking) * -R * 1.3})`} opacity={Math.min(1, p.viking * 3)}>
          <path d={`M${-R * 1.05},${-R * 0.45} C${-R * 1.05},${-R * 1.35} ${R * 1.05},${-R * 1.35} ${R * 1.05},${-R * 0.45} Z`} fill="#9AA6C9" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
          <rect x={-R * 1.1} y={-R * 0.58} width={R * 2.2} height={R * 0.2} rx={8} fill="#C79A4B" stroke={INK} strokeWidth={lw} />
          <path d={`M${-R},${-R * 0.7} C${-R * 1.45},${-R * 0.8} ${-R * 1.55},${-R * 1.25} ${-R * 1.35},${-R * 1.55} C${-R * 1.28},${-R * 1.2} ${-R * 1.12},${-R * 1.05} ${-R * 0.88},${-R * 1.0} Z M${R},${-R * 0.7} C${R * 1.45},${-R * 0.8} ${R * 1.55},${-R * 1.25} ${R * 1.35},${-R * 1.55} C${R * 1.28},${-R * 1.2} ${R * 1.12},${-R * 1.05} ${R * 0.88},${-R * 1.0} Z`} fill="#F4EBDD" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
        </g>
      )}
      {(p.sweat ?? 0) > 0.5 && <path d={`M${R * 0.88},${-R * 0.62} C${R * 0.96},${-R * 0.48} ${R * 1.02},${-R * 0.38} ${R * 1.02},${-R * 0.3} C${R * 1.02},${-R * 0.2} ${R * 0.95},${-R * 0.16} ${R * 0.88},${-R * 0.16} C${R * 0.8},${-R * 0.16} ${R * 0.74},${-R * 0.22} ${R * 0.76},${-R * 0.32} C${R * 0.78},${-R * 0.42} ${R * 0.84},${-R * 0.52} ${R * 0.88},${-R * 0.62} Z`} fill="#9FDCFF" stroke={INK} strokeWidth={3} />}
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
// main simplifiée : paume arrondie + pouce
const Hand: React.FC<{x: number; y: number; ang: number; skin: string; ink: string; lw: number; side: number}> = ({x, y, ang, skin, ink, lw, side}) => (
  <g transform={`translate(${x},${y}) rotate(${(ang * 180) / Math.PI - 90})`}>
    <path d={`M${side * 12},-2 q${side * 14},2 ${side * 13},14 q${-side * 2},6 ${-side * 9},2`} fill={skin} stroke={ink} strokeWidth={lw - 1} strokeLinejoin="round" />
    <path d="M-15,-4 C-17,10 -15,22 -9,27 Q0,33 9,27 C15,22 17,10 15,-4 Z" fill={skin} stroke={ink} strokeWidth={lw - 1} strokeLinejoin="round" />
  </g>
);

const armPts = (g: ReturnType<typeof geom>, p: Params, sg: 1 | -1, t: number, walk: number, phase: number) => {
  const key = sg === 1 ? 'armR' : 'armL';
  let sA = p[key + 'S'] ?? 8, eA = p[key + 'E'] ?? 8;
  if (p[key + 'Wave']) eA += Math.sin(t * 14) * 26 * p[key + 'Wave'];
  if (walk > 0 && sA < 20) sA += Math.sin(phase * Math.PI * 2 + (sg === 1 ? 0 : Math.PI)) * (22 + 24 * (p.run ?? 0)) * walk;
  if (walk > 0 && (p.run ?? 0) > 0 && sA < 40) eA -= 70 * walk;
  if (sg === 1 && (p.eating ?? 0) > 0) {
    const k = (Math.sin(t * 5) + 1) / 2;
    sA = 28 - 3 * k;
    eA = -80 - 85 * k;
  }
  const tr = p.tread ?? 0;
  if (tr > 0) {
    sA += (78 + Math.sin(t * 4 + (sg === 1 ? 0 : 1.2)) * 16 - sA) * tr;
    eA += (25 + Math.sin(t * 4 + 1 + (sg === 1 ? 0 : 1.2)) * 30 - eA) * tr;
  }
  const sx = sg * (g.shW - 10), sy = g.shoulderY + 14 + (p.sit ?? 0) * 58 + (p.crouch ?? 0) * 70;
  const a1 = Math.PI / 2 - sg * rad(sA);
  const ex = sx + Math.cos(a1) * g.upper, ey = sy + Math.sin(a1) * g.upper;
  const a2 = a1 - sg * rad(eA);
  return {pts: [[sx, sy], [ex, ey], [ex + Math.cos(a2) * g.fore, ey + Math.sin(a2) * g.fore]], ang: a2};
};

export const handV4 = (p: Params, look: LookV4, side: 1 | -1, t = 0) => {
  const g = geom(look);
  const a = armPts(g, p, side, t, 0, 0); // armPts inclut déjà l'abaissement assis/accroupi
  const [hx, hy] = a.pts[2];
  return [hx + Math.cos(a.ang) * 16, hy + Math.sin(a.ang) * 16] as [number, number];
};

export const HumanV4: React.FC<{p: Params; t: number; f: FaceP; look: LookV4; uid: string}> = ({p, t, f, look, uid}) => {
  const g = geom(look);
  const walk = p.walk ?? 0, phase = p.phase ?? 0;
  const st = g.st;
  const skin = look.skin ?? '#F5C6A5';
  const hair = look.hair ?? '#5A3A26';
  const lifeguard = (look as any).outfit === 'lifeguard';
  const swim = !!(look as any).swim || lifeguard;
  const shorts = (look as any).shorts ?? look.shirt ?? '#3D7BFF';
  const shirt = swim && !lifeguard ? skin : lifeguard ? '#E63946' : look.shirt ?? '#FFB23F';
  const armCol = swim ? skin : shirt;
  const pants = swim ? skin : look.pants ?? '#3A4A7A';
  const sit = p.sit ?? 0, crouch = p.crouch ?? 0, tread = p.tread ?? 0, run = p.run ?? 0;
  const bob = sit * 58 + crouch * 70 - Math.abs(Math.sin(phase * Math.PI)) * 10 * walk;
  const lw = st.line;
  const breathe = Math.sin(t * 2.1) * 2;
  const L = armPts(g, p, -1, t, walk, phase), Rr = armPts(g, p, 1, t, walk, phase);
  const leg = (sg: 1 | -1) => {
    const hx = sg * g.hipW * 0.45;
    const hy0 = g.hipY + bob;
    // coup de pied (kickR / kickL : 0..1) — jambe tendue vers l'avant
    const kick = sg === 1 ? p.kickR ?? 0 : p.kickL ?? 0;
    if (kick > 0) {
      const ln = (a: number, b: number) => a + (b - a) * kick;
      return [[hx, hy0], [ln(hx, hx + sg * 70), ln(hy0 + 80, hy0 + 10)], [ln(hx, hx + sg * 150), ln(-18, hy0 - 40)]];
    }
    if (crouch > 0.5) return [[hx, hy0], [hx + sg * 52, hy0 + 10], [hx + sg * 30, -18]];
    if (sit > 0.5) return [[hx, hy0], [hx + sg * 10, hy0 + 40], [hx + sg * 14, -18]];
    if (tread > 0) {
      const k = Math.sin(t * 6 + (sg === 1 ? 0 : Math.PI)) * 0.45 * tread;
      const kx = hx + Math.sin(k) * 80 + sg * 8, ky = g.hipY + Math.cos(k) * 80;
      return [[hx, g.hipY], [kx, ky], [kx - Math.sin(k) * 22, -18 + Math.abs(Math.sin(t * 6)) * 12]];
    }
    const sw = Math.sin(phase * Math.PI * 2 + (sg === 1 ? 0 : Math.PI)) * (0.42 + 0.3 * run) * walk;
    const len = -g.hipY;
    const kx = hx + Math.sin(sw) * len * 0.5, ky = g.hipY + Math.cos(sw) * len * 0.5;
    const lift = Math.max(0, -Math.sin(phase * Math.PI * 2 + (sg === 1 ? 0 : Math.PI))) * 20 * walk;
    return [[hx, g.hipY], [kx, ky], [kx - Math.sin(sw) * 8, -18 - lift]];
  };
  const lL = leg(-1), lR = leg(1);
  const shoe = (sg: number, pts: number[][]) => {
    const [x, y] = pts[pts.length - 1];
    const c = look.shoes ?? '#FFFFFF';
    if (swim) return <ellipse key={sg} cx={x + sg * 6} cy={y + 8} rx={26} ry={15} fill={skin} stroke={st.ink(skin)} strokeWidth={lw} />;
    return <path key={sg} d={`M${x - 24},${y + 20} Q${x - 26},${y - 8} ${x + sg * 2},${y - 8} Q${x + sg * 28},${y - 6} ${x + sg * 38},${y + 12} L${x + sg * 38},${y + 20} Z`} fill={c} stroke={st.ink(c)} strokeWidth={lw} strokeLinejoin="round" />;
  };
  const shW = g.shW, hipW = g.hipW, sy = g.shoulderY, hy = g.hipY;
  const torso = `M${-shW},${sy + 14} C${-shW},${sy - 8} ${-shW * 0.6},${sy - 12} 0,${sy - 12} C${shW * 0.6},${sy - 12} ${shW},${sy - 8} ${shW},${sy + 14} C${shW + 4},${sy + 80} ${hipW + 6},${hy - 30} ${hipW},${hy + 10} L${-hipW},${hy + 10} C${-hipW - 6},${hy - 30} ${-shW - 4},${sy + 80} ${-shW},${sy + 14} Z`;
  const ink = st.ink(shirt);
  return (
    <g>
      {!p.noShadow && <ellipse cx={0} cy={6} rx={shW * 1.4} ry={16} fill="rgba(30,27,58,0.2)" opacity={1 - sit * 0.5} />}
      <g transform={`rotate(${p.lean ?? 0} 0 ${hy}) translate(0,${hy}) scale(${2 - (p.squash ?? 1)},${p.squash ?? 1}) translate(0,${-hy})`}>
        <Limb pts={lL} color={pants} w={g.limb + 6} ink={st.ink(pants)} lw={lw} />
        <Limb pts={lR} color={pants} w={g.limb + 6} ink={st.ink(pants)} lw={lw} />
        {shoe(-1, lL)}
        {shoe(1, lR)}
        <g transform={`translate(0,${bob - breathe * 0.3})`}>
          <Limb pts={L.pts.map(([x, y]) => [x, y - bob])} color={armCol} w={g.limb} ink={ink} lw={lw} />
          <Hand x={L.pts[2][0]} y={L.pts[2][1] - bob} ang={L.ang} skin={skin} ink={st.ink(skin)} lw={lw} side={-1} />
          <path d={`M${-hipW - 2},${hy - 22} L${hipW + 2},${hy - 22} L${hipW + 3},${hy + 14} L${-hipW - 3},${hy + 14} Z`} fill={swim ? (lifeguard ? '#E63946' : shorts) : pants} stroke={st.ink(pants)} strokeWidth={lw} strokeLinejoin="round" />
          <path d={torso} fill={shirt} stroke={ink} strokeWidth={lw} strokeLinejoin="round" />
          {st.shadeOn && (
            <g>
              <defs><clipPath id={`${uid}-t`}><path d={torso} /></clipPath></defs>
              <g clipPath={`url(#${uid}-t)`}><path d={`M${shW * 0.35},${sy - 20} C${shW * 0.65},${sy + 60} ${shW * 0.6},${hy - 20} ${hipW * 0.5},${hy + 12} L${shW + 20},${hy + 12} L${shW + 20},${sy - 20} Z`} fill={shade(shirt, 0.85)} /></g>
            </g>
          )}
          {swim && !lifeguard && <path d={`M${-hipW - 2},${hy - 30} L${hipW + 2},${hy - 30} L${hipW + 4},${hy + 16} Q0,${hy + 26} ${-hipW - 4},${hy + 16} Z`} fill={shorts} stroke={st.ink(shorts)} strokeWidth={lw} strokeLinejoin="round" />}
          {swim && !lifeguard && <path d={`M-22,${sy + 56} Q-12,${sy + 64} -2,${sy + 56} M2,${sy + 56} Q12,${sy + 64} 22,${sy + 56}`} fill="none" stroke={shade(skin, 0.75)} strokeWidth={4} strokeLinecap="round" />}
          {lifeguard && <g><rect x={-10} y={sy + 30} width={20} height={56} rx={4} fill="white" /><rect x={-28} y={sy + 48} width={56} height={20} rx={4} fill="white" /><path d={`M-26,${sy - 8} Q0,${sy + 50} 26,${sy - 8}`} fill="none" stroke="#FFD23F" strokeWidth={4} /></g>}
          {(p.bumps ?? 0) > 0 && [[-30, sy + 60], [26, sy + 90], [-10, sy + 120]].slice(0, Math.ceil(p.bumps * 3)).map(([x, y], k) => <circle key={k} cx={x} cy={y} r={10} fill="#FF6B6B" stroke={INK} strokeWidth={3} />)}
          <path d={`M-24,${sy - 10} Q0,${sy + 14} 24,${sy - 10}`} fill={shade(skin, 0.9)} stroke={ink} strokeWidth={lw} strokeLinejoin="round" />
          <Limb pts={Rr.pts.map(([x, y]) => [x, y - bob])} color={armCol} w={g.limb} ink={ink} lw={lw} />
          <Hand x={Rr.pts[2][0]} y={Rr.pts[2][1] - bob} ang={Rr.ang} skin={skin} ink={st.ink(skin)} lw={lw} side={1} />
          <g transform={`translate(0,${g.headY - breathe * 0.4}) rotate(${p.tilt ?? 0} 0 ${st.R * 0.8})`}>
            <Face st={st} f={f} p={p} look={look} skin={skin} hair={hair} uid={uid} />
          </g>
        </g>
      </g>
    </g>
  );
};

export const humanV4Anchors: Record<string, [number, number]> = {head: [0, -560], face: [0, -430], mouth: [0, -380], chest: [0, -270], heart: [22, -275], handL: [-90, -170], handR: [90, -170], legR: [28, -90], legL: [-28, -90], feet: [0, 0]};
