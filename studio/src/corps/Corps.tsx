// Composition principale du style TON CORPS MENT (une seule voix, organes à visage).
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS} from './theme';
import {clamp, eOut, noise1, prog} from './lib';
import {Caption, Label, capWords} from './ui';
import {Scene, type Ctx} from './scenes';
import {resolve, tAt} from './time';
import type {Story} from './types';

// bruitages automatiques (volumes bas, la voix reste devant)
const planSfx = (story: Story) => {
  const out: {t: number; f: string; v: number}[] = [];
  story.shots.forEach((sh, k) => {
    if (k > 0) out.push({t: sh.start!, f: ['whoosh_1', 'whoosh_2', 'whoosh_3'][k % 3], v: 0.16});
    if (sh.label) out.push({t: sh.start! + 0.1, f: 'pop_1', v: 0.22});
    if (sh.label2) out.push({t: tAt(story, sh, sh.label2.at, 1), f: 'pop_2', v: 0.22});
    for (const L of sh.labels ?? []) out.push({t: tAt(story, sh, L.at, 1), f: 'pop_2', v: 0.22});
    (sh.sfx ?? []).forEach((x: any) => out.push({t: tAt(story, sh, x.at, x.d ?? 0) + (x.off ?? 0), f: x.f, v: x.v ?? 0.3}));
  });
  return out.sort((a, b) => a.t - b.t);
};

export const Corps: React.FC<{story: Story}> = ({story: raw}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const story = useMemo(() => resolve(raw), [raw]);
  const words = useMemo(() => capWords(story.words), [story]);
  const sfx = useMemo(() => planSfx(story), [story]);
  const k = Math.max(0, story.shots.findIndex((s) => t >= s.start! && t < s.end!));
  const shot = story.shots[k];
  const at = (p?: string, d = 0) => tAt(story, shot, p, d);
  const lt = t - shot.start!, d = Math.max(0.5, shot.end! - shot.start!);
  const c: Ctx = {t, lt, d, shot, story, at};
  // caméra : petit « punch » à la coupe (pas de fondu), puis poussée lente + dérive
  // "still": true = caméra immobile (ex. un test que le spectateur fait sur son écran)
  const still = !!shot.still;
  const punch = still ? 0 : 0.06 * (1 - eOut(prog(lt, 0, 0.25)));
  const z = still ? 1 : 1 + ((shot.zoom ?? 1.08) - 1) * clamp(lt / d) + punch;
  const dx = still ? 0 : noise1(t * 0.5, 2) * 10 + (k % 2 ? 1 : -1) * (lt / d - 0.5) * 40;
  const dy = still ? 0 : noise1(t * 0.45, 7) * 8;
  const l2 = shot.label2 ? at(shot.label2.at, 1) : 1e9;
  return (
    <AbsoluteFill style={{background: C.tileL, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${dx}px,${dy}px) scale(${z})`, transformOrigin: `50% ${shot.origin ?? 45}%`}}>
        <Scene c={c} />
      </AbsoluteFill>
      {shot.labels && (() => { let cur = {text: shot.label ?? '', t0: shot.start! + 0.05, i: -1}; shot.labels.forEach((L: any, i: number) => { const tt = at(L.at, 1 + i); if (t >= tt) cur = {text: L.text, t0: tt, i}; }); return cur.text ? <Label key={k + 'L' + cur.i} text={cur.text} t0={cur.t0} t={t} /> : null; })()}
      {shot.label && !shot.labels && (t < l2 ? <Label key={k + 'a'} text={shot.label} t0={shot.start! + 0.05} t={t} /> : <Label key={k + 'b'} text={shot.label2!.text} t0={l2} t={t} />)}
      <Caption words={words} t={t} />
      <Audio src={staticFile(story.audio)} />
      {sfx.map((s, j) => <Sequence key={j} from={Math.max(0, Math.round(s.t * FPS))} durationInFrames={45}><Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v} /></Sequence>)}
    </AbsoluteFill>
  );
};
