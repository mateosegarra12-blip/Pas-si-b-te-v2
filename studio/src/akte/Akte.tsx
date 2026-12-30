// Composition principale du style AKTE.
import React, {useMemo} from 'react';
import {T, setCountry} from './locale';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, F, FPS} from './theme';
import {clamp, eOut, noise1, prog} from './lib';
import {Base, Bokeh, Grain, Vignette} from './bg';
import {Captions, groupWords} from './captions';
import {Arrow, DrawRect, Overlays, Plate, Scene, type Ctx} from './scenes';
import {resolve, tAt} from './time';
import type {Shot, Story} from './types';

// bruitages automatiques : chaque événement visible a son son (volumes bas, la voix reste devant)
const planSfx = (story: Story) => {
  const out: {t: number; f: string; v: number}[] = [];
  const paper = ['doc', 'news', 'photos', 'wanted', 'files', 'evidence'];
  story.shots.forEach((sh, k) => {
    if (sh.scene === 'lottery') { const end = (story as any).tm.settle; let x = 0, st = 0.07 * end / 2.25; let j = 0; while (x < end) { if (j++ % 2 === 0) out.push({t: x, f: 'tick_1', v: 0.35}); x += st; st *= 1.12; } out.push({t: end + 0.05, f: 'impact_2', v: 0.35}); return; }
    if (sh.scene === 'mapzoom') out.push({t: sh.start!, f: 'whoosh_3', v: 0.3});
    else if (paper.includes(sh.scene)) out.push({t: sh.start!, f: k % 2 ? 'whoosh_1' : 'whoosh_2', v: 0.22});
    else if (['date', 'number', 'word'].includes(sh.scene)) out.push({t: sh.start!, f: 'thud_1', v: 0.35});
    const stamps = sh.stamp ? (Array.isArray(sh.stamp) ? sh.stamp : [sh.stamp]) : [];
    stamps.forEach((st, j) => out.push({t: st.t !== undefined ? sh.start! + st.t : tAt(story, sh, st.at, 0.6 + j * 0.5), f: 'impact_1', v: 0.4}));
    if (sh.sfx) (sh.sfx as any[]).forEach((x) => out.push({t: tAt(story, sh, x.at, x.d ?? 0), f: x.f, v: x.v ?? 0.3}));
  });
  return out.sort((a, b) => a.t - b.t).filter((x, i, arr) => i === 0 || x.t - arr[i - 1].t > 0.12 || x.f.startsWith('tick'));
};

const Title: React.FC<{shot: Shot; prev?: Shot; t: number; subT: number}> = ({shot, prev, t, subT}) => {
  if (!shot.title && !shot.sub) return null;
  const same = prev && prev.title === shot.title;
  const a = same ? 1 : eOut(prog(t, shot.start!, 0.3));
  const sa = prev && prev.sub === shot.sub && same ? 1 : eOut(prog(t, subT, 0.3));
  return (
    <div style={{position: 'absolute', top: 130, left: 40, right: 40, textAlign: 'center'}}>
      {shot.title && <div style={{fontFamily: F.title, fontWeight: 500, fontSize: shot.title.length > 22 ? 58 : 70, letterSpacing: 3, color: C.title, opacity: a, transform: `translateY(${(1 - a) * -16}px)`, textShadow: '0 3px 12px rgba(0,0,0,.8)'}}>{shot.title.toUpperCase()}</div>}
      {shot.sub && <div style={{fontFamily: F.title, fontWeight: 500, fontSize: 56, letterSpacing: 3, color: C.red, opacity: sa, marginTop: 4, textShadow: '0 3px 12px rgba(0,0,0,.8)'}}>{shot.sub.toUpperCase()}</div>}
    </div>
  );
};

export const Akte: React.FC<{story: Story}> = ({story: raw}) => {
  setCountry((raw as any).country);
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const story = useMemo(() => resolve(raw), [raw]);
  const groups = useMemo(() => groupWords(story.words), [story]);
  const sfx = useMemo(() => planSfx(story), [story]);
  const k = story.shots.findIndex((s) => t >= s.start! && t < s.end!);
  const shot = story.shots[Math.max(0, k)];
  const prev = story.shots[k - 1];
  const at = (p?: string, d = 0) => tAt(story, shot, p, d);
  const c: Ctx = {t, lt: t - shot.start!, d: shot.end! - shot.start!, shot, story, at};
  // caméra : zoom lent + dérive + léger tremblé ; « punch » à l'arrivée d'un tampon
  const lt = c.lt, d = Math.max(c.d, 0.5);
  const z0 = shot.zoomFrom ?? 1.0, z1 = shot.zoom ?? 1.13;
  const z = z0 + (z1 - z0) * clamp(lt / d);
  const stamps = shot.stamp ? (Array.isArray(shot.stamp) ? shot.stamp : [shot.stamp]) : [];
  const punch = stamps.reduce((m, s) => { const ts = s.t !== undefined ? shot.start! + s.t : at(s.at, 0.6); const u = t - ts; return u >= 0 && u < 0.25 ? Math.max(m, (1 - u / 0.25) * 0.035) : m; }, 0);
  const shake = shot.scene === 'lottery' ? 0 : 7;
  const dx = noise1(t * 0.7, 3) * shake + ((shot.pan ?? (k % 2 ? 0.6 : -0.6)) * (lt / d - 0.5) * 70);
  const dy = noise1(t * 0.6, 8) * shake;
  const subT = at(shot.subAt, 0.35);
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Base />
      <Bokeh t={t} seed={3 + Math.max(0, k) % 4} strength={shot.scene === 'lottery' || shot.scene === 'mapzoom' ? 1.3 : 1} />
      <AbsoluteFill style={{transform: `translate(${dx}px,${dy}px) scale(${z + punch})`, transformOrigin: `50% ${shot.origin ?? 48}%`}}>
        <Scene c={c} />
        <Overlays c={c} />
      </AbsoluteFill>
      <Vignette />
      <Grain frame={frame} />
      <Title shot={shot.scene === 'lottery' ? {...shot, title: T.series1, sub: T.series2} : shot} prev={prev} t={t} subT={subT} />
      {!story.noCaptions && <Captions words={story.words} t={t} groups={groups} />}
      {story.tm.hasIntro
        ? <Audio src={staticFile(story.audio)} />
        : <Sequence from={Math.round(story.tm.intro * FPS)}><Audio src={staticFile(story.audio)} /></Sequence>}
      <Audio src={staticFile('sfx/akte_drone.wav')} volume={0.32} loop />
      {sfx.map((s, j) => <Sequence key={j} from={Math.max(0, Math.round(s.t * FPS))} durationInFrames={45}><Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v} /></Sequence>)}
    </AbsoluteFill>
  );
};

// Miniature (couverture du compte) : image-choc de l'histoire, plaque, grosse question, tampon, rectangle + flèche rouges.
// Texte : story.thumb.title (sinon la dernière question du script) ; image : story.thumb.at (sinon 1er plan avec objet/décor fort).
export const AkteThumb: React.FC<{story: Story}> = ({story: raw}) => {
  setCountry((raw as any).country);
  const story = useMemo(() => resolve(raw), [raw]);
  const th = (raw as any).thumb ?? {};
  const pick = story.shots.find((s) => th.at && s.at === th.at)
    ?? story.shots.find((s) => s.teaser)
    ?? story.shots.find((s) => ['place', 'evidence'].includes(s.scene) && (s.prop || s.voice || s.beam || s.fire))
    ?? story.shots.find((s) => s.scene === 'place') ?? story.shots[2];
  const shot = {...pick, stamp: undefined, title: undefined, sub: undefined} as Shot;
  const c: Ctx = {t: (pick.start ?? 0) + 1.6, lt: 1.6, d: 3, shot, story, at: (p?: string, d = 0) => tAt(story, shot, p, d)};
  const title: string = (th.title ?? (raw as any).thumbText ?? story.kreis.label).toUpperCase();
  const ws = title.split(' ');
  const red = th.red ? String(th.red).toUpperCase() : ws[ws.length - 1];
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Base />
      <AbsoluteFill style={{transform: `scale(${th.zoom ?? 1.3})`, transformOrigin: th.origin ?? '50% 55%', filter: 'brightness(1.5) contrast(1.1) saturate(1.15)'}}><Scene c={c} /></AbsoluteFill>
      <Vignette />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 52%, rgba(0,0,0,.85) 78%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <DrawRect x={110} y={480} w={860} h={720} p={1} sw={10} />
        <Arrow x={900} y={1250} p={1} t={0} rot={-135} />
      </svg>
      <div style={{position: 'absolute', top: 280, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 24, alignItems: 'center'}}>
        <Plate code={story.kreis.plate} s={0.9} />
        <div style={{fontFamily: F.title, fontSize: 64, color: '#fff', letterSpacing: 4, textShadow: '5.0px 0.0px 0 #000, 4.6px 1.9px 0 #000, 3.5px 3.5px 0 #000, 1.9px 4.6px 0 #000, 0.0px 5.0px 0 #000, -1.9px 4.6px 0 #000, -3.5px 3.5px 0 #000, -4.6px 1.9px 0 #000, -5.0px 0.0px 0 #000, -4.6px -1.9px 0 #000, -3.5px -3.5px 0 #000, -1.9px -4.6px 0 #000, -0.0px -5.0px 0 #000, 1.9px -4.6px 0 #000, 3.5px -3.5px 0 #000, 4.6px -1.9px 0 #000'}}>{(story.kreis.label.split('·')[1] ?? '').trim()}</div>
      </div>
      <div style={{position: 'absolute', top: 1280, left: 50, right: 50, textAlign: 'center', fontFamily: F.title, fontWeight: 700, fontSize: title.length > 26 ? 120 : 140, lineHeight: 1.0, color: '#fff', letterSpacing: 2, textShadow: '9.0px 0.0px 0 #000, 8.6px 2.8px 0 #000, 7.3px 5.3px 0 #000, 5.3px 7.3px 0 #000, 2.8px 8.6px 0 #000, 0.0px 9.0px 0 #000, -2.8px 8.6px 0 #000, -5.3px 7.3px 0 #000, -7.3px 5.3px 0 #000, -8.6px 2.8px 0 #000, -9.0px 0.0px 0 #000, -8.6px -2.8px 0 #000, -7.3px -5.3px 0 #000, -5.3px -7.3px 0 #000, -2.8px -8.6px 0 #000, -0.0px -9.0px 0 #000, 2.8px -8.6px 0 #000, 5.3px -7.3px 0 #000, 7.3px -5.3px 0 #000, 8.6px -2.8px 0 #000, 4.5px 0.0px 0 #000, 3.6px 2.6px 0 #000, 1.4px 4.3px 0 #000, -1.4px 4.3px 0 #000, -3.6px 2.6px 0 #000, -4.5px 0.0px 0 #000, -3.6px -2.6px 0 #000, -1.4px -4.3px 0 #000, 1.4px -4.3px 0 #000, 3.6px -2.6px 0 #000, 0 12px 30px rgba(0,0,0,.9)'}}>
        {ws.map((w, i) => <span key={i} style={{color: w.replace(/[?!.,]/g, '') === red.replace(/[?!.,]/g, '') ? C.red : '#fff'}}>{w}{i < ws.length - 1 ? ' ' : ''}</span>)}
      </div>
      <div style={{position: 'absolute', left: 540, top: 1700, transform: 'translate(-50%,-50%) rotate(-7deg)', border: `9px solid ${C.red}`, color: C.red, fontFamily: F.title, fontWeight: 700, fontSize: 76, padding: '2px 30px', letterSpacing: 6, background: 'rgba(0,0,0,.55)'}}>{(th.stamp ?? T.unsolved).toUpperCase()}</div>
    </AbsoluteFill>
  );
};
