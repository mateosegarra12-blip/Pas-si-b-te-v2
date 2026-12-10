// Moteur du style jaune : décors qui défilent de côté, Max fixe à gauche, sous-titres calés mot à mot.
import '@fontsource/oswald/700.css';
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {easeInOut, prog} from './anim';
import {GROUND, Ground, Outdoor, Peach, Wall, F, RED} from './Kit';
import {Max, Pose} from './Max';
import {VIDEOS} from './videos';

export type Caption = {words: {w: string; hot: boolean}[]; s: number; e: number};
export type Token = {w: string; s: number; e: number};
export type Scene = {
  start: number;
  bg: 'out' | 'wall' | 'peach' | 'navy';
  ground?: 'road' | 'wood' | 'tiles';
  seed?: number;
  pose?: (t: number) => Pose;
  maxX?: number;
  hideMax?: boolean;
  draw: (t: number) => React.ReactNode;
  front?: (t: number) => React.ReactNode; // dessiné devant Max
  pops?: number[]; // petits sons « pop »
};
export type Props = {job: string; captions: Caption[]; tokens: Token[]; duration: number};

const FPS = 30;
const TR = 0.42; // durée du défilement entre deux décors

const Background: React.FC<{sc: Scene; t: number}> = ({sc, t}) => (
  <g>
    {sc.bg === 'out' && <Outdoor t={t} seed={sc.seed} />}
    {sc.bg === 'wall' && <Wall />}
    {sc.bg === 'peach' && <Peach />}
    {sc.bg === 'navy' && <rect width={1080} height={1920} fill="#1f2a6b" />}
    {sc.bg !== 'navy' && <Ground kind={sc.ground ?? (sc.bg === 'out' ? 'road' : 'wood')} t={t} />}
  </g>
);

const Captions: React.FC<{caps: Caption[]; t: number}> = ({caps, t}) => {
  const c = caps.find((x) => t >= x.s && t < x.e) ?? (t >= (caps.at(-1)?.s ?? 1e9) ? caps.at(-1) : undefined);
  if (!c) return null;
  const txt = c.words.map((w) => w.w).join(' ');
  const size = Math.min(104, 1010 / Math.max(1, txt.length * 0.57));
  const p = Math.min(1, (t - c.s) / 0.09);
  const s = 0.86 + 0.14 * p;
  return (
    <g transform={`translate(540 ${GROUND + 112}) scale(${s})`}>
      <text textAnchor="middle" fontFamily={F} fontWeight={700} fontSize={size} stroke="#141414" strokeWidth={size * 0.13} paintOrder="stroke" strokeLinejoin="round">
        {c.words.map((w, i) => (
          <tspan key={i} fill={w.hot ? RED : '#fff'}>{(i ? ' ' : '') + w.w}</tspan>
        ))}
      </text>
    </g>
  );
};

// ---------- CAMÉRA AUTOMATIQUE ----------
// Un nouveau cadrage à chaque sous-titre (au moins 0,45 s d'écart), glissement permanent, coup de zoom sur les mots en rouge.
type Framing = {z: number; x: number; y: number};
const FRAMINGS: Framing[] = [
  {z: 1.04, x: 540, y: 700}, // large
  {z: 1.12, x: 640, y: 520}, // vers la droite
  {z: 1.11, x: 540, y: 300}, // infos du haut
  {z: 1.13, x: 440, y: 640}, // vers Max
  {z: 1.09, x: 560, y: 420},
  {z: 1.12, x: 620, y: 360},
  {z: 1.1, x: 460, y: 380},
];
const ORDER = [0, 1, 2, 3, 5, 4, 6, 1, 2, 0, 3, 5];
type Shot = {t: number; f: Framing; dir: number; step: number};
const buildShots = (scenes: Scene[], caps: Caption[]): Shot[] => {
  const cuts: number[] = [];
  const starts = scenes.map((s) => s.start);
  const all = [...starts, ...caps.map((c) => c.s)].sort((a, b) => a - b);
  for (const c of all) {
    const isStart = starts.includes(c);
    if (isStart) { while (cuts.length && c - cuts[cuts.length - 1] < 0.3) cuts.pop(); cuts.push(c); continue; }
    if (!cuts.length || c - cuts[cuts.length - 1] >= 0.45) cuts.push(c);
  }
  // plans trop longs (> 1,1 s) : on en ajoute
  const out: number[] = [];
  cuts.forEach((c, i) => {
    out.push(c);
    const nx = cuts[i + 1] ?? c + 1;
    for (let u = c + 0.9; u < nx - 0.4; u += 0.9) out.push(u);
  });
  let n = 0, step = 0;
  return out.map((tt) => {
    const isStart = starts.some((st) => Math.abs(st - tt) < 1e-6);
    if (isStart) n = 0; else n++;
    const f = isStart ? FRAMINGS[0] : FRAMINGS[ORDER[(n + Math.round(tt * 7)) % ORDER.length]];
    if (!isStart && n % 3 === 0) step++;
    return {t: tt, f, dir: n % 2 ? 1 : -1, step};
  });
};
const camera = (shots: Shot[], caps: Caption[], t: number, scene: Scene) => {
  let i = 0;
  for (let k = 0; k < shots.length; k++) if (shots[k].t <= t) i = k;
  const cur = shots[i], prev = shots[i - 1] ?? cur;
  const p = easeInOut(prog(t, cur.t, 0.24));
  const dt = t - cur.t;
  let z = prev.f.z + (cur.f.z - prev.f.z) * p;
  let x = prev.f.x + (cur.f.x - prev.f.x) * p;
  let y = prev.f.y + (cur.f.y - prev.f.y) * p;
  // dérive permanente
  z *= 1 + 0.03 * Math.min(dt, 2);
  x += cur.dir * 14 * Math.min(dt, 2);
  y += Math.sin(t * 1.3) * 10;
  // coup de zoom sur un mot en rouge
  const hc = caps.find((c) => t >= c.s && t < c.s + 0.3 && c.words.some((w) => w.hot));
  if (hc) z *= 1 + 0.05 * Math.sin(Math.PI * prog(t, hc.s, 0.3));
  return {z: Math.max(1.01, z), x: Math.min(1060, Math.max(20, x)), y: Math.min(1900, Math.max(20, y)), shot: cur};
};

export const Jaune: React.FC<Props> = ({job, captions, tokens, duration}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const scenes = VIDEOS[job] ?? [];
  let k = 0;
  for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].start) k = i;
  const sc = scenes[k];
  const inTr = k > 0 && t < sc.start + TR;
  const p = inTr ? easeInOut(prog(t, sc.start, TR)) : 1;
  const shots = React.useMemo(() => buildShots(scenes, captions), [scenes, captions]);
  const cam = camera(shots, captions, t, sc);
  // Max avance par petits pas pendant la scène
  const sceneShots = shots.filter((x) => x.t >= sc.start && x.t <= t);
  const stepN = sceneShots.filter((x, i) => i > 0 && x.step !== sceneShots[i - 1].step).length;
  const lastStep = [...sceneShots].reverse().find((x, i, arr) => i < arr.length - 1 && x.step !== arr[i + 1].step);
  const stepP = lastStep ? prog(t, lastStep.t, 0.4) : 1;
  const stepWalking = stepP > 0 && stepP < 1;
  const maxDx = stepN % 2 ? 60 * easeInOut(stepP) : stepN > 0 ? 60 * (1 - easeInOut(stepP)) : 0;
  const tok = tokens.find((x) => t >= x.s && t < x.e - 0.02);
  const talk = !!tok && Math.floor(t * 9) % 2 === 0;
  const prev = k > 0 ? scenes[k - 1] : undefined;
  const layer = (s: Scene, dx: number) => (
    <g transform={`translate(${dx} 0)`}>
      <Background sc={s} t={t} />
      {s.draw(t)}
    </g>
  );
  const maxScene = inTr && p < 0.5 && prev ? prev : sc;
  const pose: Pose = inTr ? 'idle' : maxScene.pose ? maxScene.pose(t) : 'point';
  const sfx: {t: number; name: string; vol: number}[] = [];
  scenes.forEach((s, i) => {
    if (i > 0) sfx.push({t: s.start - 0.05, name: i % 2 ? 'whoosh_1' : 'whoosh_2', vol: 0.32});
    (s.pops ?? []).forEach((pt, j) => sfx.push({t: pt, name: ['pop_1', 'pop_2', 'pop_3'][j % 3], vol: 0.28}));
  });
  return (
    <AbsoluteFill style={{backgroundColor: '#f4c53d'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(${cam.x} ${cam.y}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
        {inTr && prev ? (
          <>
            {layer(prev, -1080 * p)}
            {layer(sc, 1080 * (1 - p))}
          </>
        ) : (
          layer(sc, 0)
        )}
        {!(maxScene.hideMax) && (
          <Max x={(maxScene.maxX ?? 220) + (inTr ? 0 : maxDx)} y={GROUND} s={0.82} pose={stepWalking ? 'idle' : pose} walk={inTr || stepWalking ? t * 2.6 : 0} talk={talk} t={t} />
        )}
        {inTr && prev ? (
          <>
            <g transform={`translate(${-1080 * p} 0)`}>{prev.front?.(t)}</g>
            <g transform={`translate(${1080 * (1 - p)} 0)`}>{sc.front?.(t)}</g>
          </>
        ) : (
          sc.front?.(t)
        )}
        </g>
        <Captions caps={captions} t={t} />
      </svg>
      <Audio src={staticFile(`jobs/${job}/voix.mp3`)} />
      {sfx.filter((e) => e.t >= 0 && e.t < duration).map((e, i) => (
        <Sequence key={i} from={Math.round(e.t * FPS)} durationInFrames={30}>
          <Audio src={staticFile(`sfx/${e.name}.wav`)} volume={e.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
