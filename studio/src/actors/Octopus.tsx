import React from 'react';
import {C, STROKE} from '../brand';
import {chain, smooth, tube} from '../kit/geom';
import {Brow, Eye, FaceP, MouthV2, Sweat} from '../kit/face2';
import type {Params} from '../engine/rig';

// Pieuvre V2.1 — caricature : grosse tête-manteau, gros yeux à paupières lourdes,
// sourcils épais, siphon. Deux tentacules « bras » pilotables (lever, pointer,
// se gratter), les autres ondulent à peine. Mode nage (le manteau mène) et
// mode radiographie (organes visibles via les ancres).

export const octopusDefaults: Params = {
  lean: 0, tilt: 0, squash: 1, lookX: 0, lookY: 0, lid: 0.15, brow: 0, browTilt: 0, mouth: 'smile', open: 0.2, pupil: 1,
  armL: 0, armR: 0, point: 0, scratch: 0, swim: 0, xray: 0, shades: 0, sweat: 0, spread: 1,
};

export const octopusAnchors: Record<string, [number, number]> = {
  mantle: [0, -480], gillL: [-104, -478], gillR: [104, -478], heartL: [-40, -452], heartR: [40, -452], heartC: [0, -578],
  body: [0, -250], arms: [0, -120], tentL: [-230, -50], tentR: [230, -50], tentML: [-110, -30], tentMR: [110, -30], armTipR: [300, -330], eyes: [0, -300], head: [0, -600], mouth: [0, -245],
};

const BODY = '#F2694B', SHADE = '#CF4B33', BACK = '#D9553C', SUCK = '#FFD5C2', INNER = '#FFE7DC';

const MANTLE = [
  [0, -655], [92, -640], [150, -585], [172, -500], [166, -410], [146, -330], [118, -262], [70, -214], [0, -200], [-70, -214], [-118, -262], [-146, -330], [-166, -410], [-172, -500], [-150, -585], [-92, -640],
].map(([x, y]) => ({x, y}));

export const Octopus: React.FC<{p: Params; t: number; f: FaceP}> = ({p, t, f}) => {
  const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
  const swim = p.swim ?? 0;
  const tentacles = Array.from({length: 8}).map((_, i) => {
    const s = ((i - 3.5) / 3.5) * (p.spread ?? 1); // -1..1
    const sg = s < 0 ? 1 : -1;
    const outer = i === 0 || i === 7;
    const base = {x: s * 108, y: -222};
    let a0 = Math.PI / 2 - s * 0.95;
    let len = outer ? 250 : 215;
    let curl = outer ? 0.48 : 0.3;
    let amp = 0.03, speed = 1.3;
    let curlFn = (u: number) => sg * (0.01 + curl * Math.pow(u, 2.2));
    const arm = i === 0 ? p.armL : i === 7 ? p.armR : 0;
    if (outer && (arm > 0 || (i === 7 && (p.point > 0 || p.scratch > 0)))) {
      const up = -Math.PI / 2 + s * 0.55;
      let a = lerp(a0, up, arm);
      let c = lerp(curl, 0.3, arm);
      if (i === 7 && p.point > 0) {
        a = lerp(a, -0.25, p.point);
        c = lerp(c, -0.35, p.point);
        len = lerp(len, 280, p.point);
      }
      if (i === 7 && p.scratch > 0) {
        a = lerp(a, -Math.PI / 2 - 0.1, p.scratch);
        c = lerp(c, -1.1, p.scratch);
        amp = 0.09 * p.scratch;
        speed = 14;
      }
      a0 = a;
      base.x = s * lerp(108, 150, Math.max(arm, p.point, p.scratch));
      base.y = lerp(-222, -270, Math.max(arm, p.point, p.scratch));
      curlFn = (u: number) => (i === 0 ? -1 : 1) * c * u * u;
    }
    if (swim > 0) {
      // nage : tentacules regroupées qui traînent derrière
      a0 = lerp(a0, Math.PI / 2 + s * 0.18, swim);
      amp = lerp(amp, 0.09, swim);
      speed = lerp(speed, 7, swim);
      const cf = curlFn;
      curlFn = (u: number) => cf(u) * (1 - swim);
    }
    const pts = chain(base, a0, len, 18, (u) => curlFn(u) + Math.sin(t * speed * 2 + i * 1.7 - u * 4) * amp * u);
    return {i, outer, pts, raised: outer && arm > 0.4};
  });
  const isPosed = (i: number) => (i === 0 && p.armL > 0.3) || (i === 7 && (p.armR > 0.3 || p.point > 0.3 || p.scratch > 0.3));
  const order = [...tentacles].sort((a, b) => Number(a.outer) - Number(b.outer));
  const width = (u: number) => 84 * (1 - u * 0.84);
  const mantle = smooth(MANTLE, true);
  const xr = p.xray ?? 0;
  const breathe = 1 + Math.sin(t * 2.1) * 0.012;

  return (
    <g transform={`rotate(${swim * 82} 0 -400)`}>
      <ellipse cx={0} cy={-18} rx={230 * (1 - swim)} ry={26} fill="rgba(30,27,58,0.2)" />
      <g transform={`translate(0,-220) scale(${2 - (p.squash ?? 1)},${p.squash ?? 1}) translate(0,220)`}>
        {order.filter((o) => !isPosed(o.i)).map(({i, outer, pts}) => (
          <g key={i}>
            <path d={tube(pts, width)} fill={outer ? BODY : BACK} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
            {outer &&
              pts.slice(7, 17).filter((_, k) => k % 2 === 0).map((q, k) => <circle key={k} cx={q.x} cy={q.y} r={12 - k * 1.5} fill={SUCK} stroke={C.ink} strokeWidth={3} />)}
          </g>
        ))}
        <g transform={`rotate(${p.tilt ?? 0} 0 -230) translate(0,-220) scale(${2 - breathe},${breathe}) translate(0,220)`}>
          <defs>
            <clipPath id="octo-mantle">
              <path d={mantle} />
            </clipPath>
          </defs>
          <path d={mantle} fill={BODY} />
          <g clipPath="url(#octo-mantle)">
            <ellipse cx={140} cy={-420} rx={110} ry={300} fill={SHADE} />
            {[[-96, -560, 15], [-122, -500, 10], [104, -600, 13], [-60, -610, 8]].map(([x, y, r], k) => (
              <circle key={k} cx={x} cy={y} r={r} fill={SHADE} opacity={0.55} />
            ))}
            {xr > 0 && (
              <g opacity={xr}>
                <ellipse cx={0} cy={-480} rx={150} ry={160} fill={INNER} />
                <ellipse cx={0} cy={-480} rx={150} ry={160} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="16 12" />
              </g>
            )}
          </g>
          <path d={mantle} fill="none" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
          {xr < 0.6 && (
            <g opacity={1 - xr / 0.6}>
              <ellipse cx={-80} cy={-590} rx={40} ry={20} fill="white" opacity={0.7} transform="rotate(-35 -80 -590)" />
              <circle cx={-38} cy={-625} r={9} fill="white" opacity={0.7} />
            </g>
          )}
          {/* siphon */}
          <path d="M150,-330 C190,-330 205,-300 200,-280 L178,-284 C176,-300 166,-306 146,-304 Z" fill={BODY} stroke={C.ink} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
          {/* visage */}
          <ellipse cx={-96} cy={-252} rx={24} ry={13} fill={C.blush} opacity={0.55} />
          <ellipse cx={96} cy={-252} rx={24} ry={13} fill={C.blush} opacity={0.55} />
          <Eye x={-60} y={-305} rx={40} ry={46} f={f} skin={BODY} mirror />
          <Eye x={60} y={-305} rx={40} ry={46} f={f} skin={BODY} />
          <Brow x={-62} y={-372} w={62} f={f} side={-1} />
          <Brow x={62} y={-372} w={62} f={f} side={1} />
          <MouthV2 x={0} y={-238} w={92} f={f} />
          {p.shades > 0 && (
            <g transform={`translate(0,${(1 - p.shades) * -260})`} opacity={Math.min(1, p.shades * 3)}>
              <rect x={-118} y={-336} width={104} height={62} rx={20} fill={C.ink} />
              <rect x={14} y={-336} width={104} height={62} rx={20} fill={C.ink} />
              <rect x={-20} y={-322} width={40} height={12} rx={6} fill={C.ink} />
              <path d="M-100,-326 L-70,-326" stroke="white" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
              <path d="M32,-326 L62,-326" stroke="white" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
            </g>
          )}
          {p.sweat > 0.5 && <Sweat x={150} y={-420} t={t} />}
        </g>
        {order.filter((o) => isPosed(o.i)).map(({i, pts}) => (
          <g key={'p' + i}>
            <path d={tube(pts, width)} fill={BODY} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
            {pts.slice(7, 17).filter((_, k) => k % 2 === 0).map((q, k) => <circle key={k} cx={q.x} cy={q.y} r={12 - k * 1.5} fill={SUCK} stroke={C.ink} strokeWidth={3} />)}
          </g>
        ))}
      </g>
    </g>
  );
};
