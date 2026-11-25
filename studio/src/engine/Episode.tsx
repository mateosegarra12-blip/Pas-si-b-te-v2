import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../brand';
import {ConceptBg, Foreground, UnderwaterBg} from '../scenes/backgrounds';
import {ease, clamp01, toSec, lerp} from './anim';
import {ElementView} from './registry';
import {Subtitles, Title, buildTokens, chunk} from './Text';
import type {Shot, Storyboard, Word} from './types';

const TR = 3; // demi-durée de la transition « fouettée » (images)

const Background: React.FC<{shot: Shot; t: number}> = ({shot, t}) => {
  if (shot.bg.type === 'underwater') return <UnderwaterBg t={t} floorY={shot.bg.floorY} />;
  return <ConceptBg t={t} mood={shot.bg.mood} />;
};

const ShotView: React.FC<{shot: Shot; i: number; n: number; words: Word[]; from: number}> = ({shot, i, n, words, from}) => {
  const lf = useCurrentFrame();
  const frame = lf + from;
  const t = frame / FPS;
  const startF = Math.round(shot.start * FPS);
  const endF = Math.round(shot.end * FPS);

  // transition fouettée : glissement + flou de mouvement horizontal, sans fondu
  let x = 0, blur = 0;
  if (i > 0 && frame < startF + TR) {
    const p = ease(clamp01((frame - (startF - TR)) / (2 * TR)));
    x = (1 - p) * W * 0.55;
    blur = (1 - p) * 70;
  }
  if (i < n - 1 && frame >= endF - TR) {
    const p = ease(clamp01((frame - (endF - TR)) / (2 * TR)));
    x = -p * W * 0.55;
    blur = p * 70;
  }

  // caméra : recul/avancée lente + secousses sur les impacts
  const cam = shot.camera ?? {};
  const k = ease(clamp01((t - shot.start) / Math.max(0.1, shot.end - shot.start)));
  const z = lerp(cam.from?.zoom ?? 1.08, cam.to?.zoom ?? 1.0, k);
  const cx = lerp(cam.from?.x ?? 0, cam.to?.x ?? 0, k);
  const cy = lerp(cam.from?.y ?? 0, cam.to?.y ?? 0, k);
  let shx = 0, shy = 0;
  for (const s of cam.shakes ?? []) {
    const f = frame - Math.round(toSec(s, words) * FPS);
    if (f >= 0 && f < 12) {
      const a = (1 - f / 12) * 22;
      shx += Math.sin(f * 2.7) * a;
      shy += Math.cos(f * 3.1) * a;
    }
  }
  const pivotY = H * 0.5;
  const ctx = {frame, t, words};
  const els = [...shot.elements].sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
  const fg = shot.bg.type === 'underwater' ? 'underwater' : 'concept';

  return (
    <AbsoluteFill style={{transform: `translateX(${x}px)`, filter: blur > 0.5 ? `blur(${(blur / 3.5).toFixed(1)}px)` : undefined, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <defs>
          <filter id="fgblur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <g transform={`translate(${W / 2 + shx - cx},${pivotY + shy - cy}) scale(${z}) translate(${-W / 2},${-pivotY})`}>
          <Background shot={shot} t={t} />
          {els.map((el, j) => (
            <ElementView key={el.id ?? j} el={el} c={ctx} />
          ))}
        </g>
        <g transform={`translate(${shx * 1.4},${shy})`}>
          <Foreground t={t} kind={fg} />
        </g>
        {/* léger vignettage */}
        <defs>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#1E1B3A" stopOpacity="0.28" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#vig)" />
      </svg>
      {shot.title && <Title text={shot.title.text} hl={shot.title.hl} color={shot.title.color} localFrame={frame - startF + (i === 0 ? 20 : 2)} />}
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
            <ShotView shot={shot} i={i} n={n} words={sb.words} from={from} />
          </Sequence>
        );
      })}
      <Subtitles chunks={chunks} t={frame / FPS} />
      <Audio src={staticFile(sb.audio)} />
    </AbsoluteFill>
  );
};
