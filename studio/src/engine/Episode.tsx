import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../brand';
import {ConceptBg, FrontDecor, GardenBg, RoomBg, UnderwaterBg} from '../scenes/backgrounds';
import {SlumBg, BeachBg, MicroBg, MicroLens, RoomStyled, SeaBg, SeaSurface, ShoreBg, StreetBg, waterOf} from '../scenes/sets';
import {ease, clamp01, toSec, lerp} from './anim';
import {easeInOut} from './rig';
import {directorOffset} from './director';
import {Ambient} from '../scenes/ambient';
import {CrayonDefs, CrayonHatch, isCrayon, LOOK} from './look';
import {planSfx, SFX_LEN} from './sfx';
import {ElementView, placeOf, anchorPos, ACTOR_H, Ctx} from './registry';
import {HookTitle, RibbonTitle, Subtitles, SubtitlesWord, Title, buildTokens, chunk} from './Text';
import type {Shot, Storyboard, Word} from './types';

const WH = 2; // demi-durée du glissement « whip » (images)
const normTr = (t?: string) => (t === 'punch' ? 'push' : t === 'slideUp' || !t ? 'cut' : t);
const overlapOf = (t?: string) => (['whip', 'whipL', 'whipUp'].includes(normTr(t)) ? WH : 0);

const Background: React.FC<{shot: Shot; t: number}> = ({shot, t}) => {
  const b = shot.bg;
  if (b.type === 'underwater') return <UnderwaterBg t={t} floorY={b.floorY} />;
  if (b.type === 'room' && b.style) return <RoomStyled t={t} night={b.night} floorY={b.floorY} style={b.style} seed={b.seed} />;
  if (b.type === 'room') return <RoomBg t={t} night={b.night} floorY={b.floorY} wall={b.wall} />;
  if (b.type === 'micro') return <MicroBg t={t} texture={b.texture} />;
  if (b.type === 'street') return <StreetBg t={t} seed={b.seed} floorY={b.floorY} />;
  if (b.type === 'slum') return <SlumBg t={t} floorY={b.floorY} dusk={b.dusk} />;
  if (b.type === 'sea') return <SeaBg t={t} surface={b.surface} />;
  if (b.type === 'shore') return <ShoreBg t={t} seed={b.seed} shoreX={b.shoreX} shoreY={b.shoreY} slope={b.slope} />;
  if (b.type === 'beach') return <BeachBg t={t} seed={b.seed} seaY={b.seaY} sandY={b.sandY} />;
  if (b.type === 'garden') return <GardenBg t={t} floorY={b.floorY} dusk={b.dusk} />;
  return <ConceptBg t={t} mood={b.mood} />;
};

// Caméra : suite de cadrages (point visé + zoom), éventuellement accrochée à un élément.
const cameraAt = (shot: Shot, c: Ctx, idx = 0) => {
  const cam: any = shot.camera ?? {};
  const keys: any[] = [{at: shot.start, ...(cam.start ?? {x: W / 2, y: H / 2, zoom: 1})}, ...(cam.keys ?? [])];
  // Cadrage automatique : shot = wide | full | medium | close | ecu, on = "id" ou "id.ancre",
  // side = left | right (composition asymétrique : le sujet sur un tiers de l'image)
  const resolve = (k: any) => {
    if (k.shot && k.on) {
      const [id, an] = String(k.on).split('.');
      const el = c.byId[id];
      if (el) {
        const pl = placeOf(el, c);
        const h = (ACTOR_H[el.type] ?? 260) * (el.scale ?? 1);
        const frac: Record<string, number> = {wide: 0.3, full: 0.42, medium: 0.52, close: 0.85, ecu: 1.8};
        const z = Math.max(1, Math.min(4.5, (H * (frac[k.shot] ?? 0.5)) / h));
        let fx = pl.x, fy = pl.y - h * (k.shot === 'full' || k.shot === 'wide' ? 0.5 : k.shot === 'medium' ? 0.56 : 0.74);
        if (an) {
          const a = anchorPos(k.on, c);
          if (a) { fx = a.x; fy = a.y; }
        }
        const sideOff = k.side === 'left' ? W * 0.14 : k.side === 'right' ? -W * 0.14 : 0;
        // le point d'intérêt est placé un peu sous le centre (le titre occupe le haut)
        const off = k.shot === 'close' || k.shot === 'ecu' ? 0.07 : 0.17; // laisser la bande du titre libre
        return {x: fx + sideOff / z, y: fy - (H * off) / z + (k.dy ?? 0), zoom: k.zoom ?? z};
      }
    }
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
  // couche du réalisateur automatique (mouvement permanent, punchs, relances)
  const dir = directorOffset(shot, idx, c.words, c.t, c.frame);
  cur = {x: cur.x - dir.dx / Math.max(0.5, cur.zoom), y: cur.y - dir.dy / Math.max(0.5, cur.zoom), zoom: cur.zoom * dir.zoom};
  let sx = dir.shx, sy = dir.shy, punch = 0;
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
  // plongée « microscope » vers le plan suivant
  const nx: any = (c as any).next;
  if (nx && nx.transition === 'zoomthrough' && c.t > shot.end - 0.45) {
    const q = Math.min(1, (c.t - (shot.end - 0.45)) / 0.45);
    const e = q * q * q;
    const tgt = nx.zoomFrom ? anchorPos(nx.zoomFrom, c) ?? {x: cur.x, y: cur.y} : {x: cur.x, y: cur.y};
    cur = {x: cur.x + (tgt.x - cur.x) * Math.min(1, q * 1.6), y: cur.y + (tgt.y - cur.y) * Math.min(1, q * 1.6), zoom: cur.zoom * (1 + e * 5)};
  }
  return {x: cur.x + sx, y: cur.y + sy, zoom: cur.zoom * (1 + punch)};
};

const layerTf = (cam: {x: number; y: number; zoom: number}, par: number) => {
  const z = 1 + (cam.zoom - 1) * par;
  const fx = W / 2 + (cam.x - W / 2) * par, fy = H / 2 + (cam.y - H / 2) * par;
  return `translate(${W / 2},${H / 2}) scale(${z}) translate(${-fx},${-fy})`;
};

const titlesOf = (shot: Shot): any[] => (shot as any).titles ?? (shot.title ? [{at: shot.start, ...shot.title}] : []);

const ShotView: React.FC<{shot: Shot; next?: Shot; i: number; words: Word[]; from: number}> = ({shot, next, i, words, from}) => {
  const lf = useCurrentFrame();
  const frame = lf + from;
  const t = frame / FPS;
  const startF = Math.round(shot.start * FPS);
  const endF = Math.round(shot.end * FPS);
  const byId: Record<string, any> = {};
  shot.elements.forEach((e) => e.id && (byId[e.id] = e));
  const ctx: Ctx = {frame, t, words, byId};
  (ctx as any).next = next;
  (ctx as any).water = waterOf(shot.bg);

  // ---- transitions V2.2 : coupe franche par défaut, aucun flou CSS (cause des bandes) ----
  // cut   : coupe sèche ; push : le nouveau plan arrive très légèrement agrandi (raccord dans l'axe)
  // whip  : glissement rapide des deux plans (4 images), sans flou
  let x = 0, y = 0, sc = 1;
  const tin = normTr((shot as any).transition);
  const tout = normTr((next as any)?.transition);
  if (i > 0 && tin === 'zoomthrough' && frame >= startF) {
    const q = clamp01((frame - startF) / 12);
    sc = 1 + 0.6 * Math.pow(1 - q, 3);
  }
  if (i > 0 && tin === 'reveal' && frame >= startF) {
    // dézoom révélateur : le plan démarre serré puis s'ouvre
    const q = clamp01((frame - startF) / 14);
    sc = 1 + 0.38 * Math.pow(1 - q, 3);
  }
  if (i > 0 && tin === 'whipUp' && frame < startF + WH) {
    const p = ease(clamp01((frame - (startF - WH)) / (2 * WH)));
    y = (1 - p) * H;
  }
  if (next && tout === 'whipUp' && frame >= endF - WH) {
    const p = ease(clamp01((frame - (endF - WH)) / (2 * WH)));
    y = -p * H;
  }
  if (i > 0 && tin === 'push' && frame >= startF) {
    const q = clamp01((frame - startF) / 8);
    sc = 1 + 0.07 * Math.pow(1 - q, 3);
  }
  if (i > 0 && (tin === 'whip' || tin === 'whipL') && frame < startF + WH) {
    const p = ease(clamp01((frame - (startF - WH)) / (2 * WH)));
    x = (tin === 'whip' ? 1 : -1) * (1 - p) * W;
  }
  if (next && (tout === 'whip' || tout === 'whipL') && frame >= endF - WH) {
    const p = ease(clamp01((frame - (endF - WH)) / (2 * WH)));
    x = (tout === 'whip' ? -1 : 1) * p * W;
  }

  const cam = cameraAt(shot, ctx, i);
  const els = [...shot.elements].sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
  const layer = (l: string) => els.filter((e) => (e.layer ?? 'mid') === l);
  const kind = shot.bg.type === 'concept' ? 'concept' : shot.bg.type === 'micro' ? 'none' : ['street', 'beach', 'sea', 'shore', 'slum'].includes(shot.bg.type) ? 'none' : shot.bg.type;

  return (
    <AbsoluteFill style={{transform: `translate(${x}px,${y}px) scale(${sc})`, overflow: 'hidden'}}>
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
        {isCrayon() && <CrayonDefs frame={frame} />}
        <g filter={isCrayon() ? 'url(#crayonLine)' : undefined}>
        <g transform={layerTf(cam, 0.85)}>
          <Background shot={shot} t={t} />
          {!isCrayon() && <Ambient t={t} bg={shot.bg} />}
          {layer('back').map((el, j) => <ElementView key={el.id ?? 'b' + j} el={el} c={ctx} />)}
        </g>
        <g transform={layerTf(cam, 1)}>
          {layer('mid').map((el, j) => <ElementView key={el.id ?? 'm' + j} el={el} c={ctx} />)}
          {shot.bg.type === 'sea' && <SeaSurface t={t} surface={(shot.bg as any).surface} />}
        </g>
        <g transform={layerTf(cam, 1.2)}>
          {layer('front').map((el, j) => <ElementView key={el.id ?? 'f' + j} el={el} c={ctx} />)}
        </g>
        {!isCrayon() && (
          <g transform={layerTf(cam, 1.35)}>
            <FrontDecor t={t} kind={kind} seed={(shot.bg as any).seed ?? 0} />
          </g>
        )}
        </g>
        {isCrayon() && <CrayonHatch />}
        {/* couche écran : tampons/étiquettes indépendants du zoom */}
        {(shot.bg as any).night && <rect width={W} height={H} fill="#141a40" opacity={0.18} />}
        {shot.bg.type === 'micro' && <MicroLens />}
        <g>{layer('screen').map((el, j) => <ElementView key={el.id ?? 's' + j} el={el} c={ctx} />)}</g>
        {!isCrayon() && <rect width={W} height={H} fill="url(#vig)" />}
      </svg>
      {titlesOf(shot).map((tt, j, arr) => {
        const tIn = j === 0 ? (i === 0 ? -0.08 : shot.start) : toSec(tt.at, words);
        // sortie : avant le titre suivant, ou avant la coupe vers le plan suivant
        const nextAt = arr[j + 1] ? toSec(arr[j + 1].at, words) - 0.2 : next ? shot.end - 0.2 : undefined;
        if (nextAt !== undefined && t > nextAt + 0.45) return null;
        const hits = [...(((shot as any).camera?.shakes ?? []) as any[]), ...(((shot as any).camera?.punches ?? []) as any[]),
          // réactions fortes des personnages (sursaut, saut) : le titre encaisse aussi
          ...shot.elements.flatMap((e: any) => (e.fx ?? []).filter((x: any) => x.type === 'take' || x.type === 'jump').map((x: any) => x.at))].map((h) => toSec(h, words));
        if (isCrayon()) {
          if (i === 0 && j === 0) return <HookTitle key={j} text={tt.text} t={t} tIn={tIn} tOut={nextAt} />;
          return <RibbonTitle key={j} text={tt.text} t={t} tIn={tIn} tOut={nextAt} idx={i + j} />;
        }
        return <Title key={j} spec={{...tt, sync: tt.sync ?? (i === 0 && j === 0 ? false : true)}} t={t} tIn={tIn} tOut={nextAt} words={words} hits={hits} hook={i === 0 && j === 0} />;
      })}
    </AbsoluteFill>
  );
};

export const Episode: React.FC<{sb: Storyboard}> = ({sb}) => {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([document.fonts.load('800 100px "Baloo 2"'), document.fonts.load('700 100px "Baloo 2"'), document.fonts.load('800 100px "Montserrat"'), document.fonts.load('900 100px "Montserrat"')]).then(() => continueRender(handle));
  }, [handle]);
  const toks = useMemo(() => buildTokens(sb.words, sb.subtitleFix), [sb]);
  const chunks = useMemo(() => chunk(toks), [toks]);
  // mots importants (colorés dans les sous-titres) : mots-clés des titres
  const hotWords = useMemo(() => {
    const n = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9œ]/g, '');
    const set = new Set<string>();
    for (const sh of sb.shots as any[]) for (const tt of sh.titles ?? (sh.title ? [sh.title] : [])) for (const h of tt.hl ?? []) set.add(n(h));
    return set;
  }, [sb]);
  const sfx = useMemo(() => planSfx(sb), [sb]);
  LOOK.name = (sb as any).look ?? 'pasibete';
  const n = sb.shots.length;
  return (
    <AbsoluteFill style={{backgroundColor: '#1E1B3A'}}>
      {sb.shots.map((shot, i) => {
        // plans jointifs : aucune image en double ni manquante (sauf glissement whip)
        const from = Math.max(0, Math.round(shot.start * FPS) - (i > 0 ? overlapOf((shot as any).transition) : 0));
        const to = i < n - 1 ? Math.round(sb.shots[i + 1].start * FPS) + overlapOf((sb.shots[i + 1] as any).transition) : Math.round(shot.end * FPS);
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)} layout="none">
            <ShotView shot={shot} next={sb.shots[i + 1]} i={i} words={sb.words} from={from} />
          </Sequence>
        );
      })}
      {isCrayon() ? <SubtitlesWord toks={toks} t={frame / FPS} keys={hotWords} color={(sb as any).subtitleColor ?? '#FF4FA3'} /> : <Subtitles chunks={chunks} t={frame / FPS} />}
      {sfx.map((e, k) => (
        <Sequence key={'sfx' + k} from={Math.max(0, Math.round(e.t * FPS))} durationInFrames={Math.max(2, Math.ceil((SFX_LEN[e.name] ?? 0.5) * FPS) + 2)} layout="none">
          <Audio src={staticFile(`sfx/${e.name}.wav`)} volume={e.vol} />
        </Sequence>
      ))}
      {sb.audio && <Audio src={staticFile(sb.audio)} startFrom={Math.round(((sb as any).audioOffset ?? 0) * FPS)} />}
    </AbsoluteFill>
  );
};
