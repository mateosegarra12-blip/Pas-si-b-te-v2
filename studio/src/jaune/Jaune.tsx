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

export const Jaune: React.FC<Props> = ({job, captions, tokens, duration}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const scenes = VIDEOS[job] ?? [];
  let k = 0;
  for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].start) k = i;
  const sc = scenes[k];
  const inTr = k > 0 && t < sc.start + TR;
  const p = inTr ? easeInOut(prog(t, sc.start, TR)) : 1;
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
        {inTr && prev ? (
          <>
            {layer(prev, -1080 * p)}
            {layer(sc, 1080 * (1 - p))}
          </>
        ) : (
          layer(sc, 0)
        )}
        {!(maxScene.hideMax) && (
          <Max x={maxScene.maxX ?? 220} y={GROUND} s={0.82} pose={pose} walk={inTr ? t * 2.4 : 0} talk={talk} t={t} />
        )}
        {inTr && prev ? (
          <>
            <g transform={`translate(${-1080 * p} 0)`}>{prev.front?.(t)}</g>
            <g transform={`translate(${1080 * (1 - p)} 0)`}>{sc.front?.(t)}</g>
          </>
        ) : (
          sc.front?.(t)
        )}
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
