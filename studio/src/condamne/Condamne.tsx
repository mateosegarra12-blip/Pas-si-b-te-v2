import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CFPS, CH, CW, Defs, FONT, K, clamp01, pop} from './theme';
import {SCENES as S1} from './Shots';
import {SCENES_CALAS} from './ShotsCalas';
import {SCENES_KONV} from './ShotsKonveyer';
import {SCENES_BROD} from './ShotsBrodequins';
import {SCENES_CAG} from './ShotsCagoules';
import {SCENES_TIG} from './ShotsTigres';
import {SCENES_LING} from './ShotsLingchi';
import {SCENES_ECART} from './ShotsEcartele';
import {SCENES_EAU} from './ShotsEau';
import {SCENES_FAWKES} from './ShotsFawkes';
const SCENES = {...S1, ...SCENES_CALAS, ...SCENES_KONV, ...SCENES_BROD, ...SCENES_CAG, ...SCENES_TIG, ...SCENES_LING, ...SCENES_ECART, ...SCENES_EAU, ...SCENES_FAWKES};

export type CShot = {scene: string; t: number; end: number; m: Record<string, number>; hook?: boolean};
export type CCap = {t: number; end: number; words: string[]; red: number[]; wt?: number[]};
export type CCount = {t: number; end: number; pre: string; num: string; post: string; y?: number; size?: number};
export type CSfx = {t: number; file: string; vol?: number};
export type CSB = {audio: string; voiceAt?: number; duration: number; shots: CShot[]; caps: CCap[]; counters: CCount[]; sfx: CSfx[]};

const Caption: React.FC<{c: CCap; t: number}> = ({c, t}) => {
  const k = pop((t - c.t) / 0.22);
  // le rouge avance mot par mot, au rythme de la voix (karaoké) ; le mot dit grossit un peu
  const cur = c.wt && c.wt.length === c.words.length ? c.wt.reduce((acc, w, i) => (t >= w - 0.03 ? i : acc), 0) : -1;
  return (
    <div style={{position: 'absolute', top: 400, left: 60, right: 60, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 74, lineHeight: 1.05, letterSpacing: 1, color: '#fff', textTransform: 'uppercase', textShadow: '0 4px 14px rgba(0,0,0,.9)', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', transform: `scale(${0.7 + 0.3 * k})`}}>
      {c.words.map((w, i) => (
        <React.Fragment key={i}>
          <span style={{color: (cur >= 0 ? i === cur : c.red.includes(i)) ? K.red : '#fff', display: 'inline-block', margin: '0 5px', transform: `scale(${cur === i ? 1.08 : 1})`}}>{w}</span>
          {i < c.words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </div>
  );
};

const Counter: React.FC<{c: CCount; t: number}> = ({c, t}) => {
  const k = pop((t - c.t) / 0.45);
  return (
    <div style={{position: 'absolute', top: c.y ?? 530, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: c.size ?? 170, color: '#F4EEE8', textShadow: '0 6px 30px rgba(0,0,0,.85)', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', transform: `scale(${k})`}}>
      {c.pre}
      <span style={{color: K.red, textShadow: `0 0 30px ${K.red}88, 0 6px 30px rgba(0,0,0,.85)`}}>{c.num}</span>
      {c.post}
    </div>
  );
};

// courbe de zoom du hook : [temps, échelle] reliés par des easeOut
const HOOK_KEYS: [number, number][] = [[0, 1.6], [0.45, 1.0], [0.6, 1.0], [0.9, 1.32], [1.15, 1.14], [1.45, 1.45], [2.1, 1.0]];
const hookZoom = (t: number, d: number) => {
  for (let i = 0; i < HOOK_KEYS.length - 1; i++) {
    const [ta, za] = HOOK_KEYS[i];
    const [tb, zb] = HOOK_KEYS[i + 1];
    if (t < tb) return za + (zb - za) * (1 - Math.pow(1 - clamp01((t - ta) / (tb - ta)), 3));
  }
  const t0 = HOOK_KEYS[HOOK_KEYS.length - 1][0];
  return 1 + 0.18 * clamp01((t - t0) / Math.max(0.5, d - t0));
};

export const Condamne: React.FC<{sb: CSB}> = ({sb}) => {
  const f = useCurrentFrame();
  const t = f / CFPS;
  const shot = sb.shots.find((s) => t >= s.t && t < s.end) ?? sb.shots[sb.shots.length - 1];
  const lt = t - shot.t;
  const d = shot.end - shot.t;
  const out = SCENES[shot.scene]({t: lt, d, m: shot.m});
  const [zx, zy, z0, z1] = out.zoom ?? [540, 960, 1, 1.05];
  // dynamisme (toutes les vidéos) : mouvement de caméra plus ample, « punch » à chaque coupe,
  // secousse quand un compteur tombe, caméra à l'épaule très légère pour qu'aucune image ne soit figée
  const drift = 1.6;
  // hook (1er plan, toutes les vidéos) : pas de flèche ni de rectangle, tout passe par la caméra :
  // dézoom violent, zooms « coups de poing » pendant le cri, dézoom quand la voix part, puis lente avancée
  const hook = shot.t === 0 || !!shot.hook;
  const z = hook ? hookZoom(lt, d) : z0 + (z1 - z0) * drift * clamp01(lt / d);
  const punch = hook ? 0 : 0.1 * Math.pow(1 - clamp01(lt / 0.3), 2);
  const cap = sb.caps.find((c) => t >= c.t && t < c.end);
  const cnt = sb.counters.find((c) => t >= c.t && t < c.end);
  const cntHit = cnt && t - cnt.t < 0.2 ? 14 * (1 - (t - cnt.t) / 0.2) : 0;
  const sh = Math.max(out.shake ?? 0, cntHit);
  const sx = (sh ? Math.sin(f * 2.3) * sh : 0) + Math.sin(t * 1.3) * 4;
  const sy = (sh ? Math.cos(f * 3.1) * sh : 0) + Math.cos(t * 1.1) * 4;
  return (
    <AbsoluteFill style={{background: K.night}}>
      <svg width={CW} height={CH} viewBox={`0 0 ${CW} ${CH}`} style={{position: 'absolute'}}>
        <Defs />
        <g transform={`translate(${sx} ${sy}) translate(${zx} ${zy}) scale(${z * (1 + punch)}) translate(${-zx} ${-zy})`}>{out.el}</g>
        {/* vignette légère */}
        <radialGradient id="vig" cx=".5" cy=".55" r=".75">
          <stop offset=".6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </radialGradient>
        <rect width={CW} height={CH} fill="url(#vig)" />
      </svg>
      {cnt && <Counter c={cnt} t={t} />}
      {cap && <Caption c={cap} t={t} />}
      {sb.audio && (
        <Sequence from={Math.round((sb.voiceAt ?? 0) * CFPS)}>
          <Audio src={staticFile(sb.audio)} />
        </Sequence>
      )}
      {sb.sfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * CFPS))}>
          <Audio src={staticFile(s.file)} volume={s.vol ?? 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
