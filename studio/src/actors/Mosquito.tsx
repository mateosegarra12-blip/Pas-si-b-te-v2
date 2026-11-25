import React from 'react';
import {C, STROKE} from '../brand';
import {Brow, Eye, FaceP, MouthV2} from '../kit/face2';
import type {Params} from '../engine/rig';

// Moustique V2.1 — origine au centre du thorax, regarde vers +x.
export const mosquitoDefaults: Params = {lean: 0, tilt: 0, squash: 1, lookX: 0.4, lookY: 0, lid: 0.35, brow: -0.4, browTilt: 0, mouth: 'smirk', open: 0, pupil: 1, stab: 0, flap: 1};
export const mosquitoAnchors: Record<string, [number, number]> = {tip: [300, 52], head: [110, -20], body: [0, 0]};

const BODY = '#8E96BF', DARK = '#5D6590', SKIN = '#A9B0D6';

export const Mosquito: React.FC<{p: Params; t: number; f: FaceP; variant?: string}> = ({p, t, f, variant}) => {
  const moth = variant === 'moth';
  const flap = Math.sin(t * 70) * (p.flap ?? 1);
  const stab = p.stab ?? 0;
  const legs = [-40, -5, 30].map((x, k) => {
    const sw = Math.sin(t * 3 + k) * 6;
    return `M${x},34 L${x - 26 + sw},96 L${x - 40 + sw},150`;
  });
  return (
    <g transform={`rotate(${p.tilt ?? 0})`}>
      {/* ailes (battement rapide + traînée) */}
      {[0.35, 1].map((o, k) => (
        <g key={k} opacity={o * 0.85} transform={`translate(-10,-40) rotate(${-25 + flap * 28 - k * 12})`}>
          {moth ? (
            <g>
              <path d="M0,0 C-40,-120 -170,-110 -150,-20 C-140,20 -60,20 0,0 Z" fill="#F4D49B" stroke={C.ink} strokeWidth={STROKE * 0.7} />
              <circle cx={-95} cy={-50} r={18} fill="#C98B4B" />
            </g>
          ) : (
            <ellipse cx={-70} cy={-40} rx={95} ry={34} fill="rgba(220,240,255,0.75)" stroke={C.ink} strokeWidth={STROKE * 0.6} />
          )}
        </g>
      ))}
      <g fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
        {legs.map((d, k) => <path key={k} d={d} />)}
      </g>
      {/* abdomen rayé */}
      <g transform="translate(-120,22) rotate(14)">
        <ellipse rx={120} ry={44} fill={moth ? '#D9A86A' : BODY} stroke={C.ink} strokeWidth={STROKE} />
        {[-60, -20, 20, 60].map((x) => (
          <path key={x} d={`M${x},-40 Q${x + 10},0 ${x},40`} stroke={DARK} strokeWidth={14} fill="none" />
        ))}
        <ellipse rx={120} ry={44} fill="none" stroke={C.ink} strokeWidth={STROKE} />
      </g>
      <ellipse cx={0} cy={0} rx={68} ry={56} fill={BODY} stroke={C.ink} strokeWidth={STROKE} />
      <ellipse cx={-14} cy={-22} rx={26} ry={12} fill="white" opacity={0.5} />
      {/* trompe */}
      {!moth && <g>
      <path d={`M150,22 L${236 + stab * 70},${46 + stab * 8}`} stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
      <path d={`M150,22 L${236 + stab * 70},${46 + stab * 8}`} stroke="#3A3F6B" strokeWidth={5} strokeLinecap="round" />
      </g>}
      {/* tête */}
      <circle cx={108} cy={-6} r={66} fill={SKIN} stroke={C.ink} strokeWidth={STROKE} />
      <path d="M96,-70 Q80,-130 50,-150 M120,-70 Q130,-130 160,-150" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <Eye x={84} y={-14} rx={26} ry={30} f={f} skin={SKIN} mirror />
      <Eye x={136} y={-14} rx={26} ry={30} f={f} skin={SKIN} />
      <Brow x={84} y={-56} w={36} f={f} side={-1} />
      <Brow x={136} y={-56} w={36} f={f} side={1} />
      <MouthV2 x={118} y={34} w={44} f={f} />
    </g>
  );
};
