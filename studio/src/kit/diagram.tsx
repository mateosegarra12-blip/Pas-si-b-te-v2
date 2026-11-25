import React from 'react';
import {C, FONT, H, STROKE, W} from '../brand';
import type {P} from './geom';

// Kit de démonstration : flux (circulation, trajets, signaux), organes, légendes
// reliées, comparaison côte à côte, gros chiffres. Générique pour tous les sujets.

// Échantillonnage d'une courbe Catmull-Rom (positions exploitables par les particules)
export const sampleCurve = (pts: P[], per = 16): P[] => {
  if (pts.length < 2) return pts;
  const out: P[] = [];
  const g = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};

const at = (poly: P[], u: number): P & {a: number} => {
  const f = Math.max(0, Math.min(0.9999, u)) * (poly.length - 1);
  const i = Math.floor(f), k = f - i;
  const a = poly[i], b = poly[i + 1] ?? a;
  return {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, a: Math.atan2(b.y - a.y, b.x - a.x)};
};

const mix = (c1: string, c2: string, k: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = h(c1), b = h(c2);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
};

export const Flow: React.FC<{pts: P[]; t: number; reveal: number; colorA?: string; colorB?: string; speed?: number; n?: number; width?: number; loop?: boolean}> = ({
  pts, t, reveal, colorA = C.blue, colorB, speed = 0.45, n = 7, width = 22,
}) => {
  const poly = sampleCurve(pts);
  const d = 'M' + poly.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' L');
  let len = 0;
  for (let i = 1; i < poly.length; i++) len += Math.hypot(poly[i].x - poly[i - 1].x, poly[i].y - poly[i - 1].y);
  const cb = colorB ?? colorA;
  const r = Math.max(0, Math.min(1, reveal));
  const arrow = at(poly, Math.min(0.55, r * 0.55));
  return (
    <g>
      <path d={d} fill="none" stroke={C.ink} strokeWidth={width + 8} strokeLinecap="round" strokeDasharray={`${len * r} ${len}`} opacity={0.3} />
      <path d={d} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={width} strokeLinecap="round" strokeDasharray={`${len * r} ${len}`} />
      {r > 0.98 &&
        Array.from({length: n}).map((_, k) => {
          const u = (t * speed + k / n) % 1;
          const q = at(poly, u);
          return <circle key={k} cx={q.x} cy={q.y} r={width * 0.42} fill={mix(colorA, cb, u)} stroke={C.ink} strokeWidth={3} />;
        })}
      {r > 0.3 && (
        <g transform={`translate(${arrow.x},${arrow.y}) rotate(${(arrow.a * 180) / Math.PI})`}>
          <path d="M-14,-18 L16,0 L-14,18 Z" fill={C.ink} />
        </g>
      )}
    </g>
  );
};

export const Gill: React.FC<{t: number; color?: string}> = ({t, color = '#FF8FA0'}) => (
  <g>
    {Array.from({length: 7}).map((_, k) => {
      const y = -90 + k * 30;
      const w = 70 - Math.abs(k - 3) * 9 + Math.sin(t * 4 + k) * 4;
      return <ellipse key={k} cx={0} cy={y} rx={w / 2} ry={17} fill={color} stroke={C.ink} strokeWidth={STROKE * 0.7} />;
    })}
    <path d="M0,-100 L0,100" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
  </g>
);

export const Lungs: React.FC = () => (
  <g fill="#FF9BB0" stroke={C.ink} strokeWidth={STROKE}>
    <path d="M-14,-90 L-14,-30 C-40,-60 -100,-40 -100,40 C-100,90 -40,100 -14,70 Z" />
    <path d="M14,-90 L14,-30 C40,-60 100,-40 100,40 C100,90 40,100 14,70 Z" />
  </g>
);

export const Label: React.FC<{text: string; bg?: string; fg?: string; to?: P; fs?: number}> = ({text, bg = C.yellow, fg = C.ink, to, fs = 50}) => {
  const w = text.length * fs * 0.56 + fs * 1.2, h = fs * 1.45;
  return (
    <g>
      {to && <line x1={0} y1={0} x2={to.x} y2={to.y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 14" />}
      {to && <circle cx={to.x} cy={to.y} r={10} fill={bg} stroke={C.ink} strokeWidth={4} />}
      <rect x={-w / 2} y={-h / 2 + 7} width={w} height={h} rx={h / 2} fill={C.ink} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} stroke={C.ink} strokeWidth={STROKE} />
      <text x={0} y={fs * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fs} fill={fg}>
        {text}
      </text>
    </g>
  );
};

// Comparaison : deux moitiés teintées + séparation + pastille VS
export const Split: React.FC<{p: number; left?: string; right?: string; vs?: string; y0?: number; y1?: number}> = ({p, left = '#FFE9A8', right = '#BFEFFF', vs = 'VS', y0 = 560, y1 = 1260}) => {
  const w = (W / 2) * p;
  return (
    <g>
      <rect x={W / 2 - w} y={y0} width={w} height={y1 - y0} rx={0} fill={left} opacity={0.55} />
      <rect x={W / 2} y={y0} width={w} height={y1 - y0} fill={right} opacity={0.55} />
      <line x1={W / 2} y1={y0} x2={W / 2} y2={y0 + (y1 - y0) * p} stroke="white" strokeWidth={10} strokeDasharray="30 20" strokeLinecap="round" />
      {p > 0.6 && (
        <g transform={`translate(${W / 2},${(y0 + y1) / 2}) scale(${Math.min(1, (p - 0.6) * 2.5)})`}>
          <circle r={62} fill={C.pink} stroke={C.ink} strokeWidth={STROKE} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={62} fill="white" stroke={C.ink} strokeWidth={8} paintOrder="stroke">
            {vs}
          </text>
        </g>
      )}
    </g>
  );
};

export const BigNum: React.FC<{value: number; p: number; suffix?: string; color?: string; size?: number}> = ({value, p, suffix = '', color = C.yellow, size = 240}) => (
  <text textAnchor="middle" y={size * 0.35} fontFamily={FONT} fontWeight={800} fontSize={size} fill={color} stroke={C.ink} strokeWidth={size * 0.08} paintOrder="stroke" strokeLinejoin="round">
    {p <= 0 ? '' : Math.max(1, Math.ceil(value * Math.min(1, p * 1.4)))}
    {suffix}
  </text>
);

export const fullScreen = {W, H};
