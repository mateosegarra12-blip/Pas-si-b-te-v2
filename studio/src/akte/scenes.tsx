// Bibliothèque de scènes du style AKTE. Chaque plan du storyboard choisit une scène + ses paramètres.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, F} from './theme';
import {clamp, eInOut, eOut, lerp, noise1, prog, rnd, spring} from './lib';
import {Cone} from './bg';
import {GermanyMap, KREISE, findKreis, fullView, geo, kreisView, lotteryState, mixView, type MapView} from './map';
import {Lines, Paper, Polaroid, Prop, Silhouette, StampMark, Typed} from './props';
import {SetSvg} from './sets';
import {Theo} from './theo';
import {T, money} from './locale';
import type {Shot, Story} from './types';

export type Ctx = {t: number; lt: number; d: number; shot: Shot; story: Story; at: (p?: string, d?: number) => number};

const center: React.CSSProperties = {position: 'absolute', left: '50%', top: '50%'};
const imgSrc = (story: Story, f: string) => (/^https?:/.test(f) ? f : staticFile(`${(story as any).imgBase ?? ''}${f}`));
const kIndex = (story: Story) => findKreis(story.kreis.name, story.kreis.type);

// plaque d'immatriculation allemande
export const Plate: React.FC<{code: string; s?: number}> = ({code, s = 1}) => (
  <div style={{display: 'flex', alignItems: 'stretch', height: 110 * s, background: T.plateBg, border: `${6 * s}px solid #111`, borderRadius: 12 * s, boxShadow: '0 20px 40px rgba(0,0,0,.6)', overflow: 'hidden'}}>
    <div style={{width: 50 * s, background: '#1d3fa8', color: '#fff', fontFamily: F.title, fontSize: 30 * s, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 8 * s}}>{T.plateBand}</div>
    <div style={{padding: `0 ${30 * s}px`, fontFamily: F.title, fontWeight: 600, fontSize: 86 * s, color: '#111', display: 'flex', alignItems: 'center', letterSpacing: 6 * s}}>{code}</div>
  </div>
);

// ---------- Débuts de vidéo (variantes) ----------
const settleOf = (c: Ctx) => (c.story as any).tm.settle as number;
export const Arrow: React.FC<{x: number; y: number; p: number; t: number; rot?: number}> = ({x, y, p, t, rot = 45}) => (
  <g transform={`translate(${x + 160 * (1 - eOut(p)) + Math.sin(t * 9) * 8},${y}) rotate(${rot})`} opacity={p}>
    <path d="M0 0 L36 -26 L36 -12 L120 -12 L120 12 L36 12 L36 26Z" fill={C.red} stroke="#fff" strokeWidth={4} />
  </g>
);
// rectangle rouge qui se dessine (périmètre animé)
export const DrawRect: React.FC<{x: number; y: number; w: number; h: number; p: number; sw?: number}> = ({x, y, w, h, p, sw = 8}) => {
  const per = 2 * (w + h);
  return <rect x={x} y={y} width={w} height={h} fill="none" stroke={C.red} strokeWidth={sw} strokeDasharray={per} strokeDashoffset={per * (1 - clamp(p))} style={{filter: `drop-shadow(0 0 14px ${C.red})`}} />;
};

// position lissée du Landkreis « en cours » du tirage (pour faire glisser loupe / caméra sans à-coups)
const smoothPick = (lt: number, i: number, seed: number, end: number, v: MapView) => {
  let mx = 0, my = 0, n = 0;
  for (const d of [0, 0.04, 0.08, 0.12, 0.16]) {
    const st = lotteryState(Math.max(0, lt - d), i, seed, end);
    const cur = st.settled ? [String(i), 1] : Object.entries(st.lit).sort((a, b) => b[1] - a[1])[0];
    const k = cur ? +cur[0] : i;
    mx += KREISE[k].x; my += KREISE[k].y; n++;
  }
  mx /= n; my /= n;
  return {mx, my, x: 540 + (mx - v.cx) * v.scale, y: 930 + (my - v.cy) * v.scale};
};
// anneau + flèche rouge sur le Landkreis choisi (fin de tirage)
const Lock: React.FC<{c: Ctx; i: number; t0: number; ringless?: boolean}> = ({c, i, t0, ringless}) => {
  const ring = prog(c.lt, t0 + 0.02, 0.3);
  if (ring <= 0) return null;
  const v = fullView(900);
  const X = 540 + (KREISE[i].x - v.cx) * v.scale, Y = 930 + (KREISE[i].y - v.cy) * v.scale;
  return <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    {!ringless && <circle cx={X} cy={Y} r={lerp(140, 52, eOut(ring))} fill="none" stroke="#fff" strokeWidth={5} opacity={0.4 + 0.6 * ring} />}
    <Arrow x={X + 70} y={Y + 70} p={ring} t={c.lt} />
  </svg>;
};

const intros: Record<string, React.FC<{c: Ctx}>> = {
  roulette: ({c}) => {
    const i = kIndex(c.story);
    const st = lotteryState(c.lt, i, 7, (c.story as any).tm.settle);
    const ring = prog(c.lt, st.tSettle + 0.02, 0.3);
    const k = KREISE[i];
    const v = fullView(900);
    const X = 540 + (k.x - v.cx) * v.scale, Y = 930 + (k.y - v.cy) * v.scale;
    return <>
      <GermanyMap view={v} centerY={930} lit={st.lit} target={i} targetA={st.settled ? 0.7 + 0.3 * Math.sin(c.lt * 12) : 0} />
      {ring > 0 && <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={X} cy={Y} r={lerp(140, 52, eOut(ring))} fill="none" stroke="#fff" strokeWidth={5} opacity={0.4 + 0.6 * ring} />
        {/* flèche rouge qui pointe le Landkreis */}
        <g transform={`translate(${X + 70 + 160 * (1 - eOut(ring)) + Math.sin(c.lt * 9) * 8},${Y + 70}) rotate(45)`} opacity={ring}>
          <path d="M0 0 L36 -26 L36 -12 L120 -12 L120 12 L36 12 L36 26Z" fill={C.red} stroke="#fff" strokeWidth={4} />
        </g>
      </svg>}
    </>;
  },


  // scanner : un rectangle rouge saute de Landkreis en Landkreis et se verrouille sur le bon
  scan: ({c}) => {
    const i = kIndex(c.story);
    const st = lotteryState(c.lt, i, 11, settleOf(c));
    const v = fullView(900);
    const pos = (k: number) => ({x: 540 + (KREISE[k].x - v.cx) * v.scale, y: 930 + (KREISE[k].y - v.cy) * v.scale});
    const cur = Object.entries(st.lit).sort((a, b) => b[1] - a[1])[0];
    const k = st.settled ? i : cur ? Number(cur[0]) : i;
    const P = pos(k);
    const lock = prog(c.lt, st.tSettle, 0.35);
    const w = lerp(190, 120, eOut(lock));
    const sweep = (c.lt * 900) % 2100 - 100;
    return <>
      <GermanyMap view={v} centerY={930} lit={st.lit} target={i} targetA={st.settled ? 0.7 + 0.3 * Math.sin(c.lt * 12) : 0} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        {!st.settled && <rect x={0} y={sweep} width={1080} height={8} fill={C.red} opacity={0.45} />}
        <line x1={0} y1={P.y} x2={1080} y2={P.y} stroke={C.red} strokeWidth={2} opacity={0.6} />
        <line x1={P.x} y1={0} x2={P.x} y2={1920} stroke={C.red} strokeWidth={2} opacity={0.6} />
        <rect x={P.x - w / 2} y={P.y - w / 2} width={w} height={w} fill="none" stroke={st.settled ? '#fff' : C.red} strokeWidth={7} style={{filter: `drop-shadow(0 0 12px ${C.red})`}} />
        {lock > 0 && <Arrow x={P.x + 80} y={P.y + 80} p={lock} t={c.lt} />}
      </svg>
      {lock > 0 && <div style={{position: 'absolute', left: P.x + 80, top: P.y - 150, fontFamily: F.type, fontSize: 34, color: '#fff', background: C.red, padding: '4px 14px', opacity: lock}}>{c.story.kreis.plate} ✓</div>}
    </>;
  },

  // épingles : des punaises rouges tombent sur la carte ; une seule reste, sur le bon Landkreis
  pins: ({c}) => {
    const i = kIndex(c.story), end = settleOf(c);
    const st = lotteryState(c.lt, i, 23, end);
    const v = fullView(900);
    const pins = Object.entries(st.lit).map(([k, a]) => ({x: KREISE[+k].x, y: KREISE[+k].y, a: +k === i && st.settled ? 1 : Math.min(1, a * 1.6)}));
    if (st.settled && !pins.some((p) => p.x === KREISE[i].x)) pins.push({x: KREISE[i].x, y: KREISE[i].y, a: 1});
    return <>
      <GermanyMap view={v} centerY={930} lit={st.lit} target={i} targetA={st.settled ? 0.7 + 0.3 * Math.sin(c.lt * 12) : 0} pins={pins} />
      <Lock c={c} i={i} t0={st.tSettle} />
    </>;
  },

  // loupe : une loupe glisse sur la carte, grossit chaque Landkreis tiré au sort et s'arrête sur le bon
  loupe: ({c}) => {
    const i = kIndex(c.story), end = settleOf(c);
    const v = fullView(900);
    const st = lotteryState(c.lt, i, 31, end);
    const P = smoothPick(c.lt, i, 31, end, v);
    const R = 190, zoom = 2.8;
    return <>
      <GermanyMap view={v} centerY={930} lit={st.lit} target={i} targetA={st.settled ? 0.7 + 0.3 * Math.sin(c.lt * 12) : 0} />
      <div style={{position: 'absolute', left: P.x - 540, top: P.y - 930, width: 1080, height: 1920, clipPath: `circle(${R}px at 540px 930px)`, background: '#1a0c0c'}}>
        <GermanyMap view={{cx: P.mx, cy: P.my, scale: v.scale * zoom}} centerY={930} lit={st.lit} target={i} targetA={st.settled ? 1 : 0} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={P.x + R * 0.72} y1={P.y + R * 0.72} x2={P.x + R * 1.45} y2={P.y + R * 1.45} stroke="#2a1f1f" strokeWidth={34} strokeLinecap="round" />
        <circle cx={P.x} cy={P.y} r={R} fill="rgba(255,255,255,0.05)" stroke="#e8e1d8" strokeWidth={14} />
        <circle cx={P.x} cy={P.y} r={R} fill="none" stroke={st.settled ? C.red : '#5a4b46'} strokeWidth={5} />
      </svg>
      <Lock c={c} i={i} t0={st.tSettle} ringless />
    </>;
  },

  // caméra : la caméra file de région en région (carte zoomée), puis recule et montre le bon Landkreis
  whip: ({c}) => {
    const i = kIndex(c.story), end = settleOf(c);
    const v = fullView(900);
    const st = lotteryState(c.lt, i, 41, end);
    const P = smoothPick(c.lt, i, 41, end, v);
    const back = eInOut(prog(c.lt, st.tSettle, 0.45));
    const near = {cx: P.mx, cy: P.my, scale: v.scale * 2.6};
    const view = back > 0 ? mixView(v, {cx: KREISE[i].x, cy: KREISE[i].y, scale: v.scale * 2.6}, 1 - back) : near;
    return <>
      <GermanyMap view={view} centerY={930} lit={st.lit} target={i} targetA={st.settled ? 0.7 + 0.3 * Math.sin(c.lt * 12) : 0} />
      {back <= 0 && <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}><DrawRect x={340} y={730} w={400} h={400} p={1} sw={6} /></svg>}
      {back >= 1 && <Lock c={c} i={i} t0={st.tSettle + 0.45} />}
    </>;
  },
};

const scenes: Record<string, React.FC<{c: Ctx}>> = {
  // ---------- 0. Tirage au sort (avant la voix) ----------
  // Le début change à chaque vidéo (story.intro, choisi automatiquement par scripts/akte.mjs) :
  // toujours un tirage au sort sur la carte, mais animé différemment : roulette (Landkreise qui clignotent),
  // scan (rectangle rouge qui saute), pins (punaises qui tombent), loupe (loupe qui glisse), whip (caméra qui file).
  lottery: ({c}) => {
    const v = (c.story as any).intro ?? 'roulette';
    const I = intros[v] ?? intros.roulette;
    return <I c={c} />;
  },

  // ---------- Plan RÉALISTE (nouveau concept) : image photo-réaliste plein écran, vivante ----------
  // "img": fichier de jobs/akte/<nom>/img/ ; "move": in | out | left | right | up | down (sinon alterné automatiquement)
  // "rain": pluie ; "flicker": lumière qui grésille ; "focus": [x, y] point (0..1) vers lequel on zoome
  real: ({c}) => {
    const s = c.shot as any;
    const idx = (c.story.shots as any[]).indexOf(c.shot);
    const moves = ['in', 'left', 'out', 'right', 'up', 'in', 'down'];
    const mv: string = s.move ?? moves[(idx < 0 ? 0 : idx) % moves.length];
    const p = eInOut(clamp(c.lt / Math.max(c.d, 0.5)));
    const [fx, fy] = s.focus ?? [0.5, 0.5];
    let sc = 1.12, tx = 0, ty = 0;
    if (mv === 'in') sc = lerp(1.06, 1.28, p);
    if (mv === 'out') sc = lerp(1.3, 1.08, p);
    if (mv === 'left') tx = lerp(50, -50, p);
    if (mv === 'right') tx = lerp(-50, 50, p);
    if (mv === 'up') ty = lerp(60, -60, p);
    if (mv === 'down') ty = lerp(-60, 60, p);
    // petite caméra à l'épaule
    const hx = noise1(c.t * 0.7) * 6, hy = noise1(c.t * 0.6 + 9) * 6, hr = noise1(c.t * 0.4 + 3) * 0.25;
    // punch d'entrée (zoom rapide sur les 0,25 premières secondes) : coupe franche mais dynamique
    const punch = 1 + 0.06 * (1 - eOut(clamp(c.lt / 0.25)));
    const fl = s.flicker ? 0.82 + 0.18 * Math.abs(Math.sin(c.t * 23) * Math.sin(c.t * 7.3)) : 1;
    const seed = Math.floor(c.t * 24) % 12;
    return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${tx + hx}px,${ty + hy}px) rotate(${hr}deg) scale(${sc * punch})`, transformOrigin: `${fx * 100}% ${fy * 100}%`, filter: `brightness(${(s.bright ?? 1.05) * fl}) contrast(1.06) saturate(0.92)`}}>
        <Img src={imgSrc(c.story, s.img)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {s.rain && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.35}}>{Array.from({length: 90}).map((_, i) => { const x = (rnd(i * 1.7) * 1180 + c.t * 120) % 1180 - 50; const y = (rnd(i * 3.1) * 2000 + c.t * (1500 + rnd(i) * 600)) % 2000 - 60; return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 46} stroke="#cfe3ff" strokeWidth={2} />; })}</svg>}
      {/* étalonnage : haut/bas assombris pour le texte, vignette, grain de pellicule */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.72) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,.78) 100%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.16, mixBlendMode: 'overlay'}}><filter id={`gr${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} /></filter><rect width="100%" height="100%" filter={`url(#gr${seed})`} /></svg>
    </AbsoluteFill>;
  },

  // ---------- 1. Zoom sur le Landkreis + plaque ----------
  mapzoom: ({c}) => {
    const i = kIndex(c.story);
    const p = eInOut(prog(c.lt, 0, 1.3));
    const v = mixView(fullView(900), kreisView(i, 520, 7), p);
    const pa = prog(c.lt, 0.7, 0.4);
    return <>
      <GermanyMap view={v} centerY={930} target={i} targetA={1} />
      <div style={{...center, top: 1000, transform: `translate(-50%,-50%) scale(${0.5 + 0.5 * spring(pa)})`, opacity: clamp(pa * 4)}}>
        <Plate code={c.story.kreis.plate} />
        {c.story.kreis.city && <div style={{textAlign: 'center', marginTop: 14, fontFamily: F.title, fontSize: 36, color: '#fff', letterSpacing: 4}}>{c.story.kreis.city.toUpperCase()}</div>}
      </div>
    </>;
  },

  // ---------- 2. Carte avec épingles / trajet ----------
  map: ({c}) => {
    const s = c.shot;
    const n = s.pins ?? 0; // nombre de points rouges aléatoires (ex. 40 scènes de crime)
    const named = (s.places ?? []) as {lon: number; lat: number; label?: string}[];
    const pins = [
      ...Array.from({length: n}).map((_, j) => { const k = KREISE[Math.floor(rnd(j * 3.7 + 11) * KREISE.length)]; return {x: k.x, y: k.y, a: prog(c.lt, 0.2 + j * ((c.d - 0.8) / Math.max(n, 1)) * 0.8, 0.25)}; }),
      ...named.map((p: any, j) => ({...geo(p.lon, p.lat), label: p.label, a: prog(c.lt, p.at ? c.at(p.at, 0.3 + j * 0.5) - c.shot.start! : 0.3 + j * 0.5, 0.3)})),
    ];
    const route = s.route ? {pts: named.map((p) => geo(p.lon, p.lat)), p: prog(c.lt, 0.3, c.d * 0.8)} : undefined;
    const kv = kreisView(kIndex(c.story), s.focusPx ?? 640, 9);
    // focus "places" : cadrage automatique sur les lieux cités (ex. Köln → Bad Honnef)
    const gp = named.map((p) => geo(p.lon, p.lat));
    const bx = gp.length ? [Math.min(...gp.map((p) => p.x)), Math.max(...gp.map((p) => p.x)), Math.min(...gp.map((p) => p.y)), Math.max(...gp.map((p) => p.y))] : [0, 0, 0, 0];
    const pv = {cx: (bx[0] + bx[1]) / 2, cy: (bx[2] + bx[3]) / 2, scale: Math.min(700 / (bx[1] - bx[0] + 40), 900 / (bx[3] - bx[2] + 40), 9)};
    const base = s.focus === 'places' ? pv : kv;
    const v = s.focus ? {...base, scale: base.scale * lerp(1, 1.08, c.lt / c.d)} : fullView(lerp(880, 940, c.lt / c.d));
    return <>
      <GermanyMap view={v} centerY={930} pins={pins} route={route} target={s.showKreis ? kIndex(c.story) : -1} targetA={0.8} />
      {(s.edges ?? []).map((e: any, j: number) => {
        const a = prog(c.lt, c.at(e.at, 0.4 + j * 0.6) - c.shot.start!, 0.3);
        return <div key={j} style={{position: 'absolute', left: e.x, top: e.y, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * spring(a)})`, opacity: clamp(a * 4), fontFamily: F.title, fontSize: 44, fontWeight: 600, color: '#fff', letterSpacing: 3, background: C.redDeep, padding: '6px 18px'}}>{e.text}</div>;
      })}
    </>;
  },

  // ---------- 3. Feuille de calendrier (MOIS / ANNÉE) ----------
  date: ({c}) => {
    const p = prog(c.lt, 0, 0.45);
    return <>
      <Cone x={540} y={-40} w={760} h={1450} a={0.16} t={c.t} sway={30} />
      <div style={{...center, top: 900, transform: `translate(-50%,-50%) rotate(${-3 + 3 * eOut(p)}deg) scale(${0.7 + 0.3 * spring(p, 11)})`, opacity: clamp(p * 4)}}>
        <div style={{width: 520, background: '#f3efe7', borderRadius: 10, boxShadow: '0 30px 60px rgba(0,0,0,.7)', overflow: 'hidden', textAlign: 'center'}}>
          <div style={{background: C.red, color: '#fff', fontFamily: F.title, fontSize: 56, fontWeight: 600, letterSpacing: 4, padding: '14px 0'}}>{(c.shot.month ?? '').toUpperCase()}</div>
          <div style={{fontFamily: F.title, fontWeight: 600, fontSize: c.shot.day ? 220 : 190, color: '#151212', lineHeight: 1.1, padding: '10px 0 24px'}}>{c.shot.day ?? c.shot.year}</div>
          {c.shot.day && <div style={{fontFamily: F.title, fontSize: 60, color: '#555', paddingBottom: 24}}>{c.shot.year}</div>}
        </div>
      </div>
    </>;
  },

  // ---------- 4. Grand chiffre qui compte ----------
  number: ({c}) => {
    const s = c.shot;
    const p = eOut(prog(c.lt, 0, s.count ?? 1.0));
    const val = s.from !== undefined ? Math.round(lerp(s.from, s.to, p)) : s.to;
    const txt = typeof val === 'number' && Math.abs(s.to) >= 10000 ? val.toLocaleString(T.numLocale) : val;
    const col = s.color === 'yellow' ? C.yellow : s.color === 'red' ? C.red : '#f1ece6';
    return <div style={{...center, top: s.y ?? 900, transform: `translate(-50%,-50%) scale(${1 + 0.04 * Math.sin(c.lt * 2)})`, fontFamily: F.title, fontWeight: 600, fontSize: s.size ?? 230, color: col, textShadow: `0 0 40px ${col}55`, whiteSpace: 'nowrap'}}>{s.prefix ?? ''}{txt}{s.suffix ?? ''}</div>;
  },

  // ---------- 5. Mot géant (RIEN, UNMÖGLICH…) dans un faisceau ----------
  word: ({c}) => {
    const p = prog(c.lt, 0, 0.3);
    return <>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>{[0, 1].map((j) => <polygon key={j} points={`${j ? 1100 : -20},${300 + j * 120} ${540},${900} ${j ? 1100 : -20},${560 + j * 100}`} fill="rgba(243,230,200,0.10)" transform={`rotate(${Math.sin(c.t * 0.7 + j) * 6} 540 900)`} />)}</svg>
      <div style={{...center, top: 920, transform: `translate(-50%,-50%) scale(${1.3 - 0.3 * eOut(p)})`, opacity: p, fontFamily: F.title, fontWeight: 600, fontSize: Math.min(c.shot.size ?? 190, 900 / Math.max(1, String(c.shot.text).length * 0.62)), letterSpacing: 8, color: c.shot.color === 'white' ? '#f1ece6' : C.red, whiteSpace: 'nowrap'}}>{c.shot.text}</div>
    </>;
  },

  // ---------- 6. Silhouettes sous la lampe ----------
  people: ({c}) => {
    const figs = (c.shot.figures ?? [{kind: 'man'}]) as any[];
    const n = figs.length;
    return <>
      {c.shot.lamp !== false && <Cone x={540} y={-60} w={300 + n * 220} h={1480} a={0.2} t={c.t} sway={20} />}
      {c.shot.lamp !== false && <div style={{position: 'absolute', left: 540 - 50, top: 520, width: 100, height: 100, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,240,210,.95), rgba(255,220,170,0) 70%)', opacity: 0.8 + 0.2 * Math.sin(c.t * 13) * (rnd(Math.floor(c.t * 4)) > 0.8 ? 1 : 0)}} />}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {figs.map((f, j) => {
          const x = f.x ?? 540 + (j - (n - 1) / 2) * Math.min(300, 820 / n);
          const a = prog(c.lt, c.at(f.at, j * 0.25) - c.shot.start!, 0.4);
          return <g key={j} opacity={clamp(a * 2)} transform={`translate(0,${(1 - eOut(a)) * 30})`}><Silhouette x={x} y={f.y ?? 1250} s={f.s ?? (n > 3 ? 0.9 : 1.15)} kind={f.kind} label={f.label} flip={f.flip} rim={0.7} /></g>;
        })}
      </svg>
      {c.shot.quote && (() => { const a = prog(c.lt, c.at(c.shot.quoteAt, 0.5) - c.shot.start!, 0.3); return <div style={{...center, top: 560, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * spring(a)})`, opacity: a, fontFamily: F.title, fontSize: 64, color: C.red, letterSpacing: 3, whiteSpace: 'nowrap'}}>« {c.shot.quote} »</div>; })()}
    </>;
  },

  // ---------- 7. Décor de nuit (lieu) + silhouettes ----------
  place: ({c}) => {
    const figs = (c.shot.figures ?? []) as any[];
    return <>
      <SetSvg set={c.shot.set ?? 'house'} t={c.t} lt={c.lt} windows={c.shot.windows ?? 0.4} police={c.shot.police} fire={c.shot.fire} snow={c.shot.snow} smoke={c.shot.smoke} attic={c.shot.attic} item={c.shot.item} ufo={c.shot.ufo} marks={c.shot.marks} voice={c.shot.voice} beam={c.shot.beam} cable={c.shot.cable} tracks={c.shot.tracks ? (c.shot.tracksDone ? 1 : clamp(c.lt / Math.max(0.8, c.d * 0.8))) : undefined} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {figs.map((f, j) => {
          const walk = f.walk ? c.lt * 1.4 : undefined;
          const x = (f.x ?? 300 + j * 200) + (f.walk ? f.walk * c.lt : 0);
          return <Silhouette key={j} x={x} y={f.y ?? 1370} s={f.s ?? 0.85} kind={f.kind} walk={walk} label={f.label} rim={0.4} flip={f.flip} />;
        })}
      </svg>
      {c.shot.prop && <div style={{position: 'absolute', left: c.shot.propX ?? 540, top: c.shot.propY ?? 1380, transform: 'translate(-50%,-80%)'}}><Prop name={c.shot.prop} size={c.shot.propSize ?? 480} t={c.t} /></div>}
    </>;
  },

  // ---------- 8. Caméra de surveillance ----------
  cctv: ({c}) => {
    const sec = Math.floor(c.lt);
    const ts = `${c.shot.date ?? '25/04/2007'}  ${c.shot.time ?? '14:0'}${(sec % 10)}`;
    return <>
      <div style={{position: 'absolute', inset: 0, filter: 'grayscale(.85) contrast(1.15) brightness(.9)'}}>{scenes.place({c})}</div>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.04) 0 2px, rgba(0,0,0,0) 2px 5px)'}} />
      <div style={{position: 'absolute', left: 60, top: 300, fontFamily: F.type, fontSize: 40, color: '#eee'}}>
        CAM 02 <span style={{color: C.red, opacity: Math.floor(c.t * 2) % 2 ? 1 : 0.2}}>● REC</span><br />{ts}<br /><span style={{fontSize: 30, opacity: 0.8}}>{(c.shot.where ?? '').toUpperCase()}</span>
      </div>
      <div style={{position: 'absolute', left: 50, top: 280, right: 50, bottom: 520, border: '3px solid rgba(255,255,255,.35)'}} />
    </>;
  },

  // ---------- 9. Document (PV, lettre, relevé, fiche) ----------
  doc: ({c}) => {
    const s = c.shot;
    const p = prog(c.lt, 0, 0.45);
    const tp = prog(c.lt, 0.35, s.typeDur ?? Math.max(1, c.d - 0.8));
    return <>
      <Cone x={540} y={-40} w={900} h={1500} a={0.13} t={c.t} sway={15} />
      <div style={{...center, top: s.y ?? 900, transform: `translate(-50%,-50%) translateY(${(1 - eOut(p)) * 260}px) rotate(${(s.rot ?? -2) * eOut(p)}deg)`, opacity: clamp(p * 3)}}>
        <Paper w={s.w ?? 720} h={s.h ?? 900}>
          <div style={{position: 'absolute', left: 60, right: 60, top: 50}}>
            {s.head && <div style={{fontFamily: F.title, fontWeight: 600, fontSize: 40, color: '#2a2520', letterSpacing: 2, textAlign: 'center'}}>{s.head.toUpperCase()}</div>}
            <div style={{fontFamily: F.type, fontSize: 20, color: '#7a7066', textAlign: 'center', marginBottom: 30}}>({T.recon})</div>
            {s.text ? <Typed text={s.text} p={tp} size={s.size ?? 32} hl={s.hl ?? []} /> : null}
            {s.rows && (s.rows as string[][]).map((r, j) => <div key={j} style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.type, fontSize: 38, color: r[2] === 'red' ? C.redDeep : '#2a2520', opacity: clamp(tp * s.rows.length - j), padding: '6px 0', borderBottom: '1px dashed rgba(0,0,0,.2)'}}><span>{r[0]}</span><span>{r[1]}</span></div>)}
          </div>
          {!s.text && !s.rows && <div style={{position: 'absolute', left: 60, right: 60, top: 170}}><Lines n={s.lines ?? 16} p={tp} w={600} gap={34} /></div>}
        </Paper>
      </div>
    </>;
  },

  // ---------- 10. Dossiers / fiches empilés ----------
  files: ({c}) => {
    const items = (c.shot.items ?? []) as {head: string; lines?: string[]; at?: string}[];
    return <>
      {items.map((it, j) => {
        const a = prog(c.lt, c.at(it.at, j * 0.5) - c.shot.start!, 0.35);
        const x = 540 + (j - (items.length - 1) / 2) * 260, y = 880 + (j % 2) * 120;
        return <div key={j} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${(j % 2 ? 5 : -4)}deg) scale(${0.6 + 0.4 * spring(a)})`, opacity: clamp(a * 4)}}>
          <div style={{width: 420, height: 360, background: '#d9b978', borderRadius: '0 10px 10px 10px', boxShadow: '0 24px 44px rgba(0,0,0,.7)', padding: 34, position: 'relative'}}>
            <div style={{position: 'absolute', top: -34, left: 0, width: 170, height: 40, background: '#d9b978', borderRadius: '10px 10px 0 0'}} />
            <div style={{fontFamily: F.type, fontWeight: 700, fontSize: 34, color: '#3a2a14'}}>{it.head}</div>
            {(it.lines ?? []).map((l, k) => <div key={k} style={{fontFamily: F.type, fontSize: 24, color: '#5a4426', marginTop: 10}}>{l}</div>)}
          </div>
        </div>;
      })}
    </>;
  },

  // ---------- 11. Une de journal ----------
  news: ({c}) => {
    const p = prog(c.lt, 0, 0.6);
    const s = c.shot;
    return <div style={{...center, top: 930, transform: `translate(-50%,-50%) rotate(${lerp(-200, -4, eOut(p))}deg) scale(${lerp(0.2, 1, eOut(p))})`}}>
      <Paper w={720} h={920} tone="#e9e4d8">
        <div style={{padding: '40px 50px', textAlign: 'center'}}>
          <div style={{fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 56, color: '#1a1a1a', borderBottom: '4px double #1a1a1a', paddingBottom: 12}}>{s.paper ?? T.paper}</div>
          <div style={{fontFamily: F.type, fontSize: 20, color: '#555', margin: '8px 0 24px'}}>{s.date ?? ''} · {T.recon}</div>
          <div style={{fontFamily: F.title, fontWeight: 600, fontSize: s.hsize ?? 92, lineHeight: 1.02, color: '#111', textTransform: 'uppercase'}}>{s.headline}</div>
          {s.kicker && <div style={{fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 30, color: C.redDeep, marginTop: 18}}>{s.kicker}</div>}
          <div style={{display: 'flex', gap: 24, marginTop: 30}}>
            <div style={{width: 260, height: 240, background: '#3a3330', position: 'relative', overflow: 'hidden'}}><svg width={260} height={240}><Silhouette x={130} y={300} s={0.55} kind={s.silKind ?? 'woman'} fill="#141010" rim={0} /></svg></div>
            <div style={{flex: 1, position: 'relative'}}><Lines n={7} p={1} w={300} gap={32} /></div>
          </div>
        </div>
      </Paper>
    </div>;
  },

  // ---------- 12. Polaroids punaisés + fil rouge ----------
  photos: ({c}) => {
    const items = (c.shot.items ?? []) as {kind: any; caption?: string; at?: string; img?: string}[];
    const n = items.length;
    const pos = items.map((_, j) => ({x: n === 1 ? 540 : 540 + (j - (n - 1) / 2) * (n > 2 ? 300 : 380), y: 900 + (n > 2 ? (j % 2) * 140 - 70 : 0)}));
    const as = items.map((it, j) => prog(c.lt, c.at(it.at, j * 0.45) - c.shot.start!, 0.4));
    return <>
      <Cone x={540} y={-40} w={900} h={1500} a={0.12} t={c.t} />
      {c.shot.string && n > 1 && <svg width={1080} height={1920} style={{position: 'absolute'}}>{pos.slice(1).map((p, j) => <line key={j} x1={pos[j].x} y1={pos[j].y - 200} x2={pos[j].x + (p.x - pos[j].x) * clamp(as[j + 1] * 2)} y2={pos[j].y - 200 + (p.y - pos[j].y) * clamp(as[j + 1] * 2)} stroke={C.red} strokeWidth={5} />)}</svg>}
      {items.map((it, j) => <div key={j} style={{position: 'absolute', left: pos[j].x, top: pos[j].y, transform: 'translate(-50%,-50%)'}}><Polaroid kind={it.kind} caption={it.caption} w={n > 2 ? 300 : n === 2 ? 380 : 460} rot={j % 2 ? 4 : -3} p={as[j]} src={it.img ? imgSrc(c.story, it.img) : undefined} /></div>)}
    </>;
  },

  // ---------- Vraie photo plein écran (zoom lent, étalonnage noir/rouge, crédit) ----------
  photo: ({c}) => {
    const s = c.shot;
    const z = (s.zoomFrom ?? 1.0) + ((s.zoomTo ?? 1.12) - (s.zoomFrom ?? 1.0)) * clamp(c.lt / Math.max(1, c.d));
    const ox = (s.panX ?? 0) * clamp(c.lt / Math.max(1, c.d));
    const a = prog(c.lt, 0, 0.25);
    return <>
      <div style={{position: 'absolute', left: 0, top: s.full ? 0 : 330, width: 1080, height: s.full ? 1920 : 1120, overflow: 'hidden', opacity: clamp(a * 3)}}>
        <Img src={imgSrc(c.story, s.img)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? 'center', transform: `scale(${z}) translateX(${ox}px)`, filter: `grayscale(${s.color ? 0.2 : 0.75}) sepia(.25) contrast(1.15) brightness(.85)`}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,4,4,.55) 0%, rgba(120,10,10,.12) 45%, rgba(10,4,4,.75) 100%)', mixBlendMode: 'multiply'}} />
        <AbsoluteFill style={{boxShadow: 'inset 0 0 220px rgba(0,0,0,.9)'}} />
      </div>
      {s.credit && <div style={{position: 'absolute', right: 40, top: s.full ? 1860 : 1420, fontFamily: F.type, fontSize: 22, color: 'rgba(255,255,255,.65)'}}>{s.credit}</div>}
    </>;
  },

  // ---------- 13. Avis de recherche / récompense ----------
  wanted: ({c}) => {
    const s = c.shot;
    const p = prog(c.lt, 0, 0.45);
    const cnt = 0.35 + 0.65 * eOut(prog(c.lt, 0.05, 0.8)); // le montant est lisible tout de suite
    const amount = s.amount ? money(Math.round(s.amount * cnt)) : '';
    return <div style={{...center, top: 900, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * spring(p)}) rotate(-2deg)`, opacity: clamp(p * 3)}}>
      <Paper w={680} h={940}>
        <div style={{background: '#1a1717', color: '#f1ece6', fontFamily: F.title, fontWeight: 600, fontSize: 84, textAlign: 'center', letterSpacing: 8, padding: '16px 0'}}>{s.head ?? T.wanted}</div>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 34}}><div style={{border: '4px solid #1a1717'}}><svg width={380} height={420} viewBox="0 0 300 330"><rect width={300} height={330} fill={s.kind === 'q' ? '#e9e3d8' : '#3a3330'} />{s.kind === 'q' ? <><ellipse cx={150} cy={160} rx={80} ry={100} fill="none" stroke="#3a3632" strokeWidth={3} strokeDasharray="10 8" /><text x={150} y={200} textAnchor="middle" fontFamily={F.title} fontSize={120} fill="#6a5e58">?</text></> : <g fill="#161212"><ellipse cx={150} cy={140} rx={62} ry={74} /><path d="M40 330 Q50 240 150 230 Q250 240 260 330Z" /></g>}</svg></div></div>
        <div style={{textAlign: 'center', fontFamily: F.type, fontSize: 30, color: '#3a342e', marginTop: 20}}>{s.who ?? ''}</div>
        {s.amount && <div style={{textAlign: 'center', fontFamily: F.title, fontWeight: 600, fontSize: 96, color: C.redDeep, marginTop: 6}}>{amount}</div>}
        <div style={{textAlign: 'center', fontFamily: F.title, fontSize: 34, color: '#3a342e', letterSpacing: 4}}>{s.amount ? T.reward : ''}</div>
      </Paper>
    </div>;
  },

  // ---------- 14. Base de données ADN (écran vert) ----------
  dna: ({c}) => {
    const s = c.shot;
    const res = prog(c.lt, c.at(s.resultAt, 1.0) - c.shot.start!, 0.2);
    const ok = s.result && !/kein/i.test(s.result);
    return <div style={{...center, top: 900, transform: 'translate(-50%,-50%)', width: 820, height: 900, background: '#060c08', border: `3px solid ${ok && res > 0 ? C.red : '#1f6b45'}`, boxShadow: `0 0 60px ${ok && res > 0 ? 'rgba(224,50,43,.35)' : 'rgba(57,217,138,.2)'}`, padding: 40, overflow: 'hidden'}}>
      <div style={{fontFamily: F.type, fontSize: 26, color: C.green}}>{T.dnaDb} {'>'} {s.query ?? 'SPUR W-01'}</div>
      <div style={{fontFamily: F.title, fontWeight: 600, fontSize: 150, color: '#e8f7ee', textAlign: 'center', margin: '30px 0'}}>{s.year ?? ''}</div>
      {Array.from({length: 9}).map((_, j) => <div key={j} style={{fontFamily: F.type, fontSize: 26, color: '#2fa36a', opacity: clamp(c.lt * 6 - j * 0.6), display: 'flex', justifyContent: 'space-between'}}><span>{Array.from({length: 18}).map((__, k) => 'ACGT'[Math.floor(rnd(j * 31 + k + Math.floor(c.lt * 8)) * 4)]).join('')}</span><span>{res > 0 && j === 4 && ok ? <b style={{color: C.red}}>{T.match}</b> : '…'}</span></div>)}
      {res > 0 && <div style={{marginTop: 30, textAlign: 'center', fontFamily: F.title, fontSize: 72, letterSpacing: 4, color: ok ? C.red : '#e8f7ee', opacity: Math.floor(c.lt * 3) % 2 ? 1 : 0.6}}>{s.result}</div>}
    </div>;
  },

  // ---------- 15. Pièce à conviction sous la lampe ----------
  evidence: ({c}) => {
    const p = prog(c.lt, 0, 0.5);
    return <>
      <Cone x={540} y={-60} w={700} h={1450} a={0.22} t={c.t} sway={20} />
      <div style={{...center, top: c.shot.y ?? 960, transform: `translate(-50%,-50%) scale(${0.75 + 0.25 * spring(p)}) rotate(${Math.sin(c.t) * 2}deg)`, opacity: clamp(p * 3)}}>
        <div style={{padding: 30, background: c.shot.bag === false ? 'none' : 'rgba(255,255,255,.07)', border: c.shot.bag === false ? 'none' : '2px solid rgba(255,255,255,.25)', borderRadius: 12, position: 'relative'}}>
          <Prop name={c.shot.prop} size={c.shot.size ?? 500} t={c.t} />
          {c.shot.tag && <div style={{position: 'absolute', right: -40, bottom: 10, background: C.paper, fontFamily: F.type, fontWeight: 700, fontSize: 28, padding: '10px 18px', transform: 'rotate(6deg)', boxShadow: '0 10px 20px rgba(0,0,0,.5)'}}>{c.shot.tag}</div>}
        </div>
      </div>
    </>;
  },

  // ---------- 16. Theo (le narrateur) ----------
  theo: ({c}) => {
    const s = c.shot;
    const open = s.action === 'open' ? eInOut(prog(c.lt, 0.2, 0.8)) : 0;
    const beam = s.action === 'light' ? Math.sin(c.lt * 1.3) * 18 : 0;
    return <>
      {s.prop && <div style={{position: 'absolute', left: 820, top: 980, transform: 'translate(-50%,-50%)', opacity: 0.35 + 0.65 * clamp(0.6 + Math.cos(c.lt * 1.3) * 0.6)}}><Prop name={s.prop} size={380} t={c.t} /></div>}
      <Theo x={s.x ?? 470} y={s.yy ?? 1560} s={s.s ?? 0.95} t={c.t} beam={beam} fileOpen={open} light={s.light ?? 1} />
    </>;
  },

  // ---------- 17. Barres de comptage (années perdues) ----------
  tally: ({c}) => {
    const n = c.shot.n ?? 15;
    const shown = Math.floor(n * prog(c.lt, 0.2, Math.min(2.2, c.d - 0.4)));
    return <svg width={1080} height={1920} style={{position: 'absolute'}}>{Array.from({length: shown}).map((_, j) => {
      const g = Math.floor(j / 5), k = j % 5, gx = 200 + (g % 3) * 240, gy = 820 + Math.floor(g / 3) * 260;
      return k < 4 ? <line key={j} x1={gx + k * 40} y1={gy} x2={gx + k * 40 + 6} y2={gy + 190} stroke="#cfc5bb" strokeWidth={12} strokeLinecap="round" /> : <line key={j} x1={gx - 20} y1={gy + 150} x2={gx + 160} y2={gy + 40} stroke={C.red} strokeWidth={12} strokeLinecap="round" />;
    })}</svg>;
  },

  // ---------- 18. Deux hypothèses (ligne rouge verticale) ----------
  split: ({c}) => {
    const a = prog(c.lt, 0, 0.5), b = prog(c.lt, c.at(c.shot.rightAt, 1) - c.shot.start!, 0.3);
    return <>
      <div style={{position: 'absolute', left: 538, top: 0, width: 4, height: 1920 * eOut(a), background: C.red, boxShadow: `0 0 20px ${C.red}`}} />
      <div style={{position: 'absolute', left: 60, width: 440, top: 760, textAlign: 'center', fontFamily: F.title, fontSize: 64, color: '#e8e1d8', opacity: a}}>{c.shot.left}</div>
      <div style={{position: 'absolute', left: 580, width: 440, top: 760, textAlign: 'center', fontFamily: F.title, fontSize: 64, color: '#e8e1d8', opacity: b}}>{c.shot.right}</div>
    </>;
  },

  // ---------- 19. Fin : carte + Kennzeichen + Theo éteint la lampe ----------
  outro: ({c}) => {
    const i = kIndex(c.story);
    const off = prog(c.lt, c.at(c.shot.offAt, c.d - 1.2) - c.shot.start!, 0.15);
    const plates = T.plates;
    return <>
      <GermanyMap view={fullView(760)} centerY={820} target={i} targetA={0.9 + 0.1 * Math.sin(c.t * 4)} dim={off * 0.6} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1170, height: 140, overflow: 'hidden', opacity: 1 - off}}>
        <div style={{display: 'flex', gap: 30, transform: `translateX(${-((c.lt * 160) % 1200)}px)`}}>{[...plates, ...plates].map((p, j) => <div key={j} style={{flex: '0 0 auto'}}><Plate code={p} s={0.8} /></div>)}</div>
      </div>
      <Theo x={880} y={1830} s={0.42} t={c.t} light={1 - off} beam={-30} />
      {off > 0 && <div style={{...center, top: 900, transform: `translate(-50%,-50%) rotate(-8deg) scale(${1.8 - 0.8 * spring(off)})`, fontFamily: F.title, fontWeight: 600, fontSize: 96, color: C.red, border: `8px solid ${C.red}`, padding: '4px 30px', letterSpacing: 6}}>{T.caseOpen}</div>}
    </>;
  },
};

export const Scene: React.FC<{c: Ctx}> = ({c}) => {
  const S = scenes[c.shot.scene] ?? scenes.word;
  return <S c={c} />;
};

// éléments communs à tous les plans : tampons, flèche, rectangle
export const Overlays: React.FC<{c: Ctx}> = ({c}) => {
  const stamps = c.shot.stamp ? (Array.isArray(c.shot.stamp) ? c.shot.stamp : [c.shot.stamp]) : [];
  const ar = c.shot.arrow, bx = c.shot.box;
  return <>
    {stamps.map((s, j) => {
      const t0 = s.t !== undefined ? c.shot.start! + s.t : c.at(s.at, 0.6 + j * 0.5);
      const col = s.color === 'green' ? C.green : s.color === 'white' ? '#eee' : C.red;
      return <StampMark key={j} text={s.text} p={prog(c.t, t0, 0.35)} x={s.x ?? 540} y={s.y ?? 1080} rot={s.rot ?? -8} size={s.size ?? 70} color={col} />;
    })}
    {ar && (() => {
      const a = prog(c.t, c.at(ar.at, 0.3), 0.3);
      const rot = {left: 180, right: 0, down: 90, up: -90}[ar.dir ?? 'down'];
      const wob = Math.sin(c.t * 9) * 10;
      return a > 0 && <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}><g transform={`translate(${ar.x},${ar.y}) rotate(${rot}) translate(${-60 - 120 * (1 - eOut(a)) + wob},0)`} opacity={a}><path d="M0 -14 L-90 -14 L-90 14 L0 14 L0 34 L44 0 L0 -34Z" fill={C.red} stroke="#fff" strokeWidth={5} /></g></svg>;
    })()}
    {bx && (() => {
      const a = prog(c.t, c.at(bx.at, 0.3), 0.35);
      return a > 0 && <div style={{position: 'absolute', left: bx.x, top: bx.y, width: bx.w * eOut(a), height: bx.h, border: `6px solid ${C.red}`, boxShadow: `0 0 18px ${C.red}`}} />;
    })()}
  </>;
};
