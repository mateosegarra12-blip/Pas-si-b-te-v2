import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../brand';
import {ConceptBg, FrontDecor, GardenBg, RoomBg, UnderwaterBg} from '../scenes/backgrounds';
import {ease, clamp01, toSec, lerp} from './anim';
import {easeInOut} from './rig';
import {ElementView, placeOf, Ctx} from './registry';
import {Subtitles, Title, buildTokens, chunk} from './Text';
import type {Shot, Storyboard, Word} from './types';

const TR = 3; // demi-durée des transitions (images)

const Background: React.FC<{shot: Shot; t: number}> = ({shot, t}) => {
  const b = shot.bg;
  if (b.type === 'underwater') return <UnderwaterBg t={t} floorY={b.floorY} />;
  if (b.type === 'room') return <RoomBg t={t} night={b.night} floorY={b.floorY} wall={b.wall} />;
  if (b.type === 'garden') return <GardenBg t={t} floorY={b.floorY} dusk={b.dusk} />;
  return <ConceptBg t={t} mood={b.mood} />;
};

// Caméra : suite de cadrages (point visé + zoom), éventuellement accrochée à un élément.
const cameraAt = (shot: Shot, c: Ctx) => {
  const cam: any = shot.camera ?? {};
  const keys: any[] = [{at: shot.start, x: W / 2, y: H / 2, zoom: 1, ...(cam.start ?? {})}, ...(cam.keys ?? [])];
  const resolve = (k: any) => {
    if (k.follow) {
      const el = c.byId[k.follow];
      if (el) {
        const p = placeOf(el, c);
        return {x: p.x + (k.dx ?? 0), y: p.y + (k.dy ?? -250), zoom: k.zoom ?? 1};
      }
    }
    return {x: k.x ?? W / 2, y: k.y ?? H / 2, zoom: k.zoom ?? 1};
  };
  let cur = resolve(keys[0]);
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const t0 = toSec(k.at, c.words);
    if (c.t < t0) break;
    const p = easeInOut(Math.min(1, (c.t - t0) / (k.dur ?? 0.7)));
    const nx = resolve(k);
    cur = {x: lerp(cur.x, nx.x, p), y: lerp(cur.y, nx.y, p), zoom: lerp(cur.zoom, nx.zoom, p)};
  }
  // respiration de caméra très légère (pas un zoom de compensation)
  const k = clamp01((c.t - shot.start) / Math.max(0.1, shot.end - shot.start));
  cur.zoom *= 1 + 0.012 * k;
  let sx = 0, sy = 0, punch = 0;
  for (const s of cam.shakes ?? []) {
    const f = c.frame - Math.round(toSec(s, c.words) * FPS);
    if (f >= 0 && f < 12) {
      const a = (1 - f / 12) * 22;
      sx += Math.sin(f * 2.7) * a;
      sy += Math.cos(f * 3.1) * a;
    }
  }
  for (const s of cam.punches ?? []) {
    const f = c.frame - Math.round(toSec(s, c.words) * FPS);
    if (f >= 0 && f < 14) punch += Math.sin((f / 14) * Math.PI) * 0.07 * (f < 4 ? 1 : 1 - (f - 4) / 10);
  }
  return {x: cur.x + sx, y: cur.y + sy, zoom: cur.zoom * (1 + punch)};
};

const layerTf = (cam: {x: number; y: number; zoom: number}, par: number) => {
  const z = 1 + (cam.zoom - 1) * par;
  const fx = W / 2 + (cam.x - W / 2) * par, fy = H / 2 + (cam.y - H / 2) * par;
  return `translate(${W / 2},${H / 2}) scale(${z}) translate(${-fx},${-fy})`;
};

const ShotView: React.FC<{shot: Shot; next?: Shot; i: number; words: Word[]; from: number}> = ({shot, next, i, words, from}) => {
  const lf = useCurrentFrame();
  const frame = lf + from;
  const t = frame / FPS;
  const startF = Math.round(shot.start * FPS);
  const endF = Math.round(shot.end * FPS);
  const byId: Record<string, any> = {};
  shot.elements.forEach((e) => e.id && (byId[e.id] = e));
  const ctx: Ctx = {frame, t, words, byId};

  // ---- transitions (sans fondu) ----
  let x = 0, y = 0, sc = 1, blur = 0;
  const tin = (shot as any).transition ?? 'whip';
  const tout = (next as any)?.transition ?? 'whip';
  if (i > 0 && frame < startF + TR * 2) {
    const p = ease(clamp01((frame - (startF - TR)) / (2 * TR)));
    if (tin === 'whip') { x = (1 - p) * W * 0.55; blur = (1 - p) * 20; }
    else if (tin === 'whipL') { x = -(1 - p) * W * 0.55; blur = (1 - p) * 20; }
    else if (tin === 'slideUp') { y = (1 - p) * H * 0.5; blur = (1 - p) * 16; }
    else if (tin === 'punch') { sc = 1 + (1 - p) * 0.35; blur = (1 - p) * 18; }
    else if (tin === 'cut') { const q = clamp01((frame - startF) / 7); sc = 1 + (1 - ease(q)) * 0.06; }
  }
  if (next && frame >= endF - TR) {
    const p = ease(clamp01((frame - (endF - TR)) / (2 * TR)));
    if (tout === 'whip') { x = -p * W * 0.55; blur = p * 20; }
    else if (tout === 'whipL') { x = p * W * 0.55; blur = p * 20; }
    else if (tout === 'slideUp') { y = -p * H * 0.5; blur = p * 16; }
    else if (tout === 'punch') { sc = 1 + p * 0.6; blur = p * 18; }
  }

  const cam = cameraAt(shot, ctx);
  const els = [...shot.elements].sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
  const layer = (l: string) => els.filter((e) => (e.layer ?? 'mid') === l);
  const kind = shot.bg.type === 'concept' ? 'concept' : shot.bg.type;

  return (
    <AbsoluteFill style={{transform: `translate(${x}px,${y}px) scale(${sc})`, filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <defs>
          <filter id="fgblur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#1E1B3A" stopOpacity="0.28" />
          </radialGradient>
        </defs>
        <g transform={layerTf(cam, 0.85)}>
          <Background shot={shot} t={t} />
          {layer('back').map((el, j) => <ElementView key={el.id ?? 'b' + j} el={el} c={ctx} />)}
        </g>
        <g transform={layerTf(cam, 1)}>
          {layer('mid').map((el, j) => <ElementView key={el.id ?? 'm' + j} el={el} c={ctx} />)}
        </g>
        <g transform={layerTf(cam, 1.2)}>
          {layer('front').map((el, j) => <ElementView key={el.id ?? 'f' + j} el={el} c={ctx} />)}
        </g>
        <g transform={layerTf(cam, 1.35)}>
          <FrontDecor t={t} kind={kind} />
        </g>
        {(shot.bg as any).night && <rect width={W} height={H} fill="#141a40" opacity={0.18} />}
        <rect width={W} height={H} fill="url(#vig)" />
      </svg>
      {shot.title && <Title text={shot.title.text} hl={shot.title.hl} color={shot.title.color} localFrame={frame - startF + (i === 0 ? 24 : 2)} />}
    </AbsoluteFill>
  );
};

export const Episode: React.FC<{sb: Storyboard}> = ({sb}) => {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([document.fonts.load('800 100px "Baloo 2"'), document.fonts.load('700 100px "Baloo 2"')]).then(() => continueRender(handle));
  }, [handle]);
  const chunks = useMemo(() => chunk(buildTokens(sb.words, sb.subtitleFix)), [sb]);
  const n = sb.shots.length;
  return (
    <AbsoluteFill style={{backgroundColor: '#1E1B3A'}}>
      {sb.shots.map((shot, i) => {
        const from = Math.max(0, Math.round(shot.start * FPS) - (i > 0 ? TR : 0));
        const to = Math.round(shot.end * FPS) + (i < n - 1 ? TR : 0);
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)} layout="none">
            <ShotView shot={shot} next={sb.shots[i + 1]} i={i} words={sb.words} from={from} />
          </Sequence>
        );
      })}
      <Subtitles chunks={chunks} t={frame / FPS} />
      {sb.audio && <Audio src={staticFile(sb.audio)} startFrom={Math.round(((sb as any).audioOffset ?? 0) * FPS)} />}
    </AbsoluteFill>
  );
};
