// Carte d'Allemagne découpée en Landkreise : tirage au sort, zoom sur le Landkreis, épingles et trajets.
import React from 'react';
import dataDE from './data/kreise.json';
import dataUK from './data/uk_counties.json';
import {C, F, W} from './theme';
import {clamp, eInOut, eOut, prog, rnd, spring} from './lib';

type K = {n: string; t: string; l: string; d: string; x: number; y: number; a: number};
// carte du pays en cours (Allemagne = Landkreise, Royaume-Uni = comtés) : setMap() la change
export let KREISE: K[] = [];
export let MAP_W = 0;
export let MAP_H = 0;
let OUTLINE = '';
let PROJ = {lat0: 51.2, minlon: 5.85, maxlon: 15.05, maxlat: 55.1};
let cur = '';
export const setMap = (country: string) => {
  if (country === cur) return;
  const d: any = country === 'uk' ? dataUK : dataDE;
  KREISE = d.kreise; MAP_W = d.w; MAP_H = d.h; OUTLINE = d.outline; cur = country;
  PROJ = d.proj ?? {lat0: 51.2, minlon: 5.85, maxlon: 15.05, maxlat: 55.1};
};
setMap('de');

const clean = (s: string) => s.toLowerCase().replace(/ city.*$/, '').replace(/[^a-zäöüß]/g, '');
export const findKreis = (name: string, type?: string) => {
  const n = clean(name);
  const all = KREISE.map((k, i) => ({k, i})).filter(({k}) => clean(k.n) === n);
  const typed = all.filter(({k}) => !type || (type === 'Stadt' ? /city|Städte/.test(k.n) || k.t === 'Stadt' : !/city/.test(k.n)));
  return (typed[0] ?? all[0] ?? {i: -1}).i;
};
// coordonnées carte d'un point géographique (lon, lat) — même projection que tools/akte_map.py
export const geo = (lon: number, lat: number) => {
  const K0 = Math.cos((PROJ.lat0 * Math.PI) / 180);
  const minx = PROJ.minlon * K0, maxx = PROJ.maxlon * K0, S = 1000 / (maxx - minx);
  return {x: (lon * K0 - minx) * S, y: (PROJ.maxlat - lat) * S};
};

export type MapView = {cx: number; cy: number; scale: number};
export const fullView = (w = 900): MapView => ({cx: MAP_W / 2, cy: MAP_H / 2, scale: w / MAP_W});
export const kreisView = (i: number, px = 300, max = 9): MapView => {
  const k = KREISE[i];
  return {cx: k.x, cy: k.y, scale: Math.min(max, px / Math.sqrt(Math.max(k.a, 30)))};
};
export const mixView = (a: MapView, b: MapView, t: number): MapView => {
  // interpolation logarithmique du zoom (mouvement de caméra naturel)
  const s = Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * t);
  // la cible (centre de b) glisse en ligne droite vers le centre de l'écran : elle ne sort jamais du cadre,
  // même pour un Landkreis tout au bord de la carte
  const k = (a.scale * (1 - t)) / s;
  return {cx: b.cx - (b.cx - a.cx) * k, cy: b.cy - (b.cy - a.cy) * k, scale: s};
};

export const GermanyMap: React.FC<{
  view: MapView; centerY?: number; lit?: Record<number, number>; target?: number; targetA?: number;
  pins?: {x: number; y: number; label?: string; a: number}[]; route?: {pts: {x: number; y: number}[]; p: number};
  dim?: number; children?: React.ReactNode;
}> = ({view, centerY = 900, lit = {}, target = -1, targetA = 0, pins = [], route, dim = 0, children}) => {
  const tx = W / 2 - view.cx * view.scale, ty = centerY - view.cy * view.scale;
  const sw = 1 / view.scale;
  return (
    <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <filter id="mapglow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={6 * sw} result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <radialGradient id="mapfill" cx="40%" cy="30%" r="80%"><stop offset="0" stopColor="#4a2120" /><stop offset="1" stopColor="#2a1212" /></radialGradient>
      </defs>
      <g transform={`translate(${tx},${ty}) scale(${view.scale})`} opacity={1 - dim}>
        <path d={OUTLINE} fill="url(#mapfill)" />
        {KREISE.map((k, i) => {
          const a = Math.max(lit[i] ?? 0, i === target ? targetA : 0);
          return <path key={i} d={k.d} fill={a > 0 ? `rgba(214,38,32,${0.25 + 0.75 * a})` : 'none'} stroke="#9a5a52" strokeWidth={1.5 * sw} strokeOpacity={0.7} />;
        })}
        <path d={OUTLINE} fill="none" stroke={C.mapEdge} strokeWidth={2.4 * sw} strokeOpacity={0.85} />
        {target >= 0 && targetA > 0 && <path d={KREISE[target].d} fill="none" stroke="#ffd9d0" strokeWidth={2.2 * sw} strokeOpacity={targetA} filter="url(#mapglow)" />}
        {route && route.pts.length > 1 && (() => {
          const seg = route.pts.slice(1).map((p, i) => Math.hypot(p.x - route.pts[i].x, p.y - route.pts[i].y));
          let left = seg.reduce((a, b) => a + b, 0) * clamp(route.p);
          const pts = [route.pts[0]];
          for (let i = 0; i < seg.length && left > 0; i++) {
            const f = Math.min(1, left / seg[i]); left -= seg[i];
            const A = route.pts[i], B = route.pts[i + 1];
            pts.push({x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f});
          }
          const head = pts[pts.length - 1];
          return <g><path d={'M' + pts.map((p) => `${p.x},${p.y}`).join('L')} fill="none" stroke="#f0d8d0" strokeWidth={3.2 * sw} strokeDasharray={`${9 * sw} ${8 * sw}`} strokeLinecap="round" />
            <circle cx={head.x} cy={head.y} r={9 * sw} fill="#fff" /></g>;
        })()}
        {pins.map((p, i) => (
          <g key={i} transform={`translate(${p.x},${p.y}) scale(${sw * spring(p.a)})`} opacity={clamp(p.a * 3)}>
            <circle r={30} fill="rgba(224,50,43,0.25)" />
            <circle r={13} fill={C.red} stroke="#fff" strokeWidth={4} />
            {p.label && <text y={-28} textAnchor="middle" fontFamily={F.title} fontSize={34} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke" letterSpacing={1.5}>{p.label.toUpperCase()}</text>}
          </g>
        ))}
        {children}
      </g>
    </svg>
  );
};

// Tirage au sort : des Landkreise s'allument au hasard, ralentissent puis s'arrêtent sur le bon.
export const lotteryState = (t: number, target: number, seed: number, tEnd = 2.25) => {
  const lit: Record<number, number> = {};
  const T_END = tEnd;
  // instants des « tirages » : de plus en plus espacés
  const times: number[] = [];
  let x = 0, step = 0.07 * tEnd / 2.25;
  while (x < T_END) { times.push(x); x += step; step *= 1.12; }
  const tk = KREISE[target];
  times.forEach((t0, j) => {
    const age = t - t0;
    if (age < 0 || age > 0.55) return;
    const last = j === times.length - 1;
    const near = j / times.length; // les derniers tirages se rapprochent de la cible
    const count = last ? 1 : 1 + Math.floor(rnd(j + seed) * 3);
    for (let c = 0; c < count; c++) {
      let idx: number;
      if (last) idx = target;
      else {
        const cand = Math.floor(rnd(j * 7.3 + c * 3.1 + seed) * KREISE.length);
        if (near > 0.6) {
          // choisir un voisin de la cible
          const byDist = KREISE.map((k, i) => ({i, d: Math.hypot(k.x - tk.x, k.y - tk.y)})).sort((a, b) => a.d - b.d);
          idx = byDist[1 + Math.floor(rnd(j + c * 5 + seed) * 10)].i;
        } else idx = cand;
      }
      lit[idx] = Math.max(lit[idx] ?? 0, 1 - age / 0.55);
    }
  });
  const settled = t >= times[times.length - 1];
  return {lit, settled, tSettle: times[times.length - 1]};
};
