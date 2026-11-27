import React from 'react';
import {C, STROKE} from '../brand';
import {Brow, Eye, FaceP, MouthV2} from '../kit/face2';
import {smooth} from '../kit/geom';
import type {Params} from '../engine/rig';

// ---------- Araignée (vue de face) : 8 pattes articulées, marche, fil de suspension ----------
export const spiderDefaults: Params = {lean: 0, tilt: 0, squash: 1, lookX: 0, lookY: 0, lid: 0.3, brow: -0.2, browTilt: 0, mouth: 'smirk', open: 0, pupil: 1, thread: 0};
export const spiderAnchors: Record<string, [number, number]> = {head: [0, -110], body: [0, -80], mouth: [0, -60]};

export const Spider: React.FC<{p: Params; t: number; f: FaceP; color?: string}> = ({p, t, f, color = '#6E5A7E'}) => {
  const dark = '#4E3F5C';
  const walk = p.walk ?? 0, ph = p.phase ?? 0;
  const legs = [-1, 1].flatMap((s) =>
    [0, 1, 2, 3].map((k) => {
      const lift = Math.max(0, Math.sin(ph * Math.PI * 2 + k * 1.6 + (s > 0 ? Math.PI : 0))) * 30 * walk;
      const idle = Math.sin(t * 2 + k + s) * 3;
      const hx = s * 46, hy = -96 + k * 14;
      const kx = s * (118 + k * 14), ky = -170 + k * 26 - lift * 0.5 + idle;
      const fx = s * (150 + k * 22), fy = -4 - lift + (k === 0 ? -20 : 0);
      return `M${hx},${hy} Q${kx},${ky - 30} ${kx},${ky} L${fx},${fy}`;
    })
  );
  return (
    <g>
      {p.thread > 0 && <line x1={0} y1={-260} x2={0} y2={-260 - p.thread} stroke="white" strokeWidth={5} opacity={0.9} />}
      <ellipse cx={0} cy={2} rx={170} ry={18} fill="rgba(30,27,58,0.18)" opacity={p.thread > 0 ? 0 : 1} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {legs.map((d, i) => <path key={'o' + i} d={d} stroke={C.ink} strokeWidth={24} />)}
        {legs.map((d, i) => <path key={'c' + i} d={d} stroke={dark} strokeWidth={11} />)}
      </g>
      <g transform={`translate(0,-100) scale(${2 - (p.squash ?? 1)},${p.squash ?? 1}) rotate(${p.tilt ?? 0})`}>
        <ellipse cx={0} cy={-70} rx={96} ry={84} fill={dark} stroke={C.ink} strokeWidth={STROKE} />
        <ellipse cx={-30} cy={-110} rx={22} ry={12} fill="white" opacity={0.25} />
        {[[-40, -80], [38, -100], [0, -40]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={11} fill={color} opacity={0.8} />)}
        <circle cx={0} cy={20} r={74} fill={color} stroke={C.ink} strokeWidth={STROKE} />
        {/* petits yeux supplémentaires */}
        {[-34, -12, 12, 34].map((x, k) => <circle key={k} cx={x} cy={-30} r={8} fill={C.ink} />)}
        <Eye x={-28} y={8} rx={22} ry={25} f={f} skin={color} mirror />
        <Eye x={28} y={8} rx={22} ry={25} f={f} skin={color} />
        <Brow x={-28} y={-24} w={30} f={f} side={-1} />
        <Brow x={28} y={-24} w={30} f={f} side={1} />
        <MouthV2 x={0} y={52} w={44} f={f} />
        <path d="M-16,72 L-10,92 L-4,74 M4,74 L10,92 L16,72" fill="white" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      </g>
    </g>
  );
};

// ---------- Microbe / bactérie : corps gélatineux, cils qui ondulent ----------
export const microbeDefaults: Params = {lean: 0, tilt: 0, squash: 1, lookX: 0, lookY: 0, lid: 0.3, brow: -0.5, browTilt: 0, mouth: 'grin', open: 0.4, pupil: 1};
export const microbeAnchors: Record<string, [number, number]> = {head: [0, -150], body: [0, -80]};

export const Microbe: React.FC<{p: Params; t: number; f: FaceP; color?: string; seed?: number}> = ({p, t, f, color = '#7BD66B', seed = 0}) => {
  const n = 12;
  const pts = Array.from({length: n}).map((_, k) => {
    const a = (k / n) * Math.PI * 2;
    const r = 1 + Math.sin(t * 3 + k * 1.7 + seed) * 0.05;
    return {x: Math.cos(a) * 92 * r, y: -80 + Math.sin(a) * 74 * r};
  });
  const cilia = Array.from({length: 14}).map((_, k) => {
    const a = (k / 14) * Math.PI * 2;
    const w = Math.sin(t * 8 + k + seed) * 0.3;
    const x0 = Math.cos(a) * 92, y0 = -80 + Math.sin(a) * 74;
    return `M${x0},${y0} q${Math.cos(a + w) * 18},${Math.sin(a + w) * 18} ${Math.cos(a - w) * 30},${Math.sin(a - w) * 30}`;
  });
  return (
    <g transform={`rotate(${p.tilt ?? 0} 0 -80)`}>
      <ellipse cx={0} cy={2} rx={80} ry={12} fill="rgba(30,27,58,0.15)" />
      <g stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none">{cilia.map((d, k) => <path key={k} d={d} />)}</g>
      <g transform={`translate(0,-80) scale(${2 - (p.squash ?? 1)},${p.squash ?? 1}) translate(0,80)`}>
        <path d={smooth(pts, true)} fill={color} stroke={C.ink} strokeWidth={STROKE} />
        <circle cx={-46} cy={-120} r={12} fill="white" opacity={0.5} />
        <circle cx={50} cy={-50} r={9} fill="rgba(30,27,58,0.15)" />
        <circle cx={-56} cy={-46} r={6} fill="rgba(30,27,58,0.15)" />
        <Eye x={-26} y={-96} rx={20} ry={23} f={f} skin={color} mirror />
        <Eye x={26} y={-96} rx={20} ry={23} f={f} skin={color} />
        <Brow x={-26} y={-126} w={28} f={f} side={-1} />
        <Brow x={26} y={-126} w={28} f={f} side={1} />
        <MouthV2 x={0} y={-52} w={50} f={f} />
      </g>
    </g>
  );
};
