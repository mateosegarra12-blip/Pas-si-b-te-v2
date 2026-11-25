import React from 'react';
import {interpolate, spring} from 'remotion';
import {C, FPS} from '../brand';
import {Octopus} from '../actors/Octopus';
import {Human} from '../actors/Human';
import {Burst, Check, Cross, Drop, Glyph, Heart, Pill, Sparkle, Stamp} from '../kit/props';
import {activeState, applyActions, pop, toSec, clamp01} from './anim';
import type {Element, Word} from './types';

export type Ctx = {frame: number; t: number; words: Word[]};

// Registre : chaque type d'élément sait se dessiner. Ajouter un type ici le rend
// disponible pour toutes les vidéos.
const draw: Record<string, (el: Element, c: Ctx) => React.ReactNode> = {
  octopus: (el, c) => {
    const mood = activeState(el.actions, c.words, c.frame, 'mood', el.mood ?? 'happy');
    const pose = activeState(el.actions, c.words, c.frame, 'pose', el.pose ?? 'idle');
    const hearts = (el.heartsAt ?? []).map((h: any) => pop(c.frame, Math.round(toSec(h, c.words) * FPS), 240, 10));
    const heartBeat = (el.heartsAt ?? []).map((h: any, k: number) => {
      const f = c.frame - Math.round(toSec(h, c.words) * FPS) - 12 - k * 4;
      if (f < 0) return 1;
      const p = (f % 18) / 18;
      return 1 + (p < 0.2 ? Math.sin((p / 0.2) * Math.PI) * 0.16 : 0);
    });
    const flow = el.flowAt !== undefined ? clamp01((c.t - toSec(el.flowAt, c.words)) * 3) : 0;
    return <Octopus t={c.t} mood={mood} pose={pose} hearts={hearts} heartBeat={heartBeat} flow={flow} />;
  },
  human: (el, c) => {
    const mood = activeState(el.actions, c.words, c.frame, 'mood', el.mood ?? 'happy');
    const pose = activeState(el.actions, c.words, c.frame, 'pose', el.pose ?? 'idle');
    return <Human t={c.t} mood={mood} pose={pose} shirt={el.shirt} hair={el.hair} seed={el.seed ?? 0} />;
  },
  heart: (el) => <Heart color={el.color} />,
  drop: (el) => <Drop color={el.color} />,
  glyph: (el, c) => (
    <g transform={`rotate(${Math.sin(c.t * 5 + (el.x ?? 0)) * 8})`}>
      <Glyph ch={el.ch} color={el.color} size={el.size} />
    </g>
  ),
  sparkle: (el, c) => (
    <g transform={`rotate(${c.t * 40}) scale(${1 + Math.sin(c.t * 8 + el.x) * 0.12})`}>
      <Sparkle color={el.color} />
    </g>
  ),
  pill: (el) => <Pill text={el.text} bg={el.bg} fg={el.fg} fontSize={el.fontSize} />,
  stamp: (el, c) => {
    const f0 = Math.round(toSec(el.enter, c.words) * FPS);
    const p = clamp01((c.frame - f0) / 14);
    return (
      <g>
        <Burst p={p} r={330} color={el.burst ?? 'white'} />
        <Stamp text={el.text} color={el.color} />
      </g>
    );
  },
  cross: (el) => <Cross color={el.color} />,
  check: () => <Check />,
};

export const ElementView: React.FC<{el: Element; c: Ctx}> = ({el, c}) => {
  const fIn = Math.round(toSec(el.enter, c.words, -10) * FPS);
  if (c.frame < fIn) return null;
  const fOut = el.exit !== undefined ? Math.round(toSec(el.exit, c.words) * FPS) : Infinity;
  let outS = 1;
  if (c.frame >= fOut) {
    outS = 1 - clamp01((c.frame - fOut) / 6);
    if (outS <= 0) return null;
  }
  const fx = el.enterFx ?? 'pop';
  let s = 1, dy = 0, dx = 0, rot = 0;
  if (fx === 'pop') s = pop(c.frame, fIn);
  else if (fx === 'drop') {
    const sp = spring({frame: c.frame - fIn, fps: FPS, config: {stiffness: 260, damping: 13, mass: 0.6}});
    dy = (1 - sp) * -420;
    s = interpolate(sp, [0, 0.9, 1], [1.1, 0.92, 1]);
  } else if (fx === 'slideL' || fx === 'slideR') {
    const sp = spring({frame: c.frame - fIn, fps: FPS, config: {stiffness: 170, damping: 16}});
    dx = (1 - sp) * (fx === 'slideL' ? -900 : 900);
  }
  if (el.type === 'stamp') {
    const sp = spring({frame: c.frame - fIn, fps: FPS, config: {stiffness: 420, damping: 15, mass: 0.7}});
    s = interpolate(sp, [0, 1], [2.6, 1]);
    rot = -7;
  }
  const a = applyActions(el.actions, c.words, c.frame);
  const sc = (el.scale ?? 1) * s * outS;
  // les transformations d'action s'appliquent depuis le sol (pieds) : écrasement naturel
  return (
    <g transform={`translate(${el.x + dx + a.dx},${el.y + dy + a.dy}) rotate(${(el.rot ?? 0) + rot + a.rot}) scale(${sc * a.sx},${sc * a.sy})`}>
      {draw[el.type] ? draw[el.type](el, c) : <Glyph ch="?" color={C.red} />}
    </g>
  );
};
