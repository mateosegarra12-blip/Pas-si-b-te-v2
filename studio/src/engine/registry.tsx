import React from 'react';
import {interpolate, spring} from 'remotion';
import {C, FPS} from '../brand';
import {Octopus, octopusAnchors, octopusDefaults} from '../actors/Octopus';
import {Human, humanAnchors, humanDefaults, normalizeHuman} from '../actors/Human';
import {HumanV3, humanV3Anchors, handV3} from '../actors/HumanV3';
import {HumanV4, humanV4Anchors, handV4} from '../actors/HumanV4';
import {Mosquito, mosquitoAnchors, mosquitoDefaults} from '../actors/Mosquito';
import {Burst, Check, Cross, Drop, Glyph, Heart, Pill, Sparkle, Stamp} from '../kit/props';
import {BigNum, Flow, Gill, Label, Lungs, Split} from '../kit/diagram';
import {Pyramid, Arrow, Box, Shack, Tap, Bulb, Toilet, Coin, Bowl, Pills, Calendar, Shirt, Suitcase, Cycle} from '../kit/wealth';
import {Soap, SkinTones, Phone, Pillow, Thermometer, BatteryCut, Shield, Smoke, Charger, DNA, Fertilizer, HairSection, Razor, SunIcon, Buoy, Pain, Welts, Capsule, Cup, Flames, Medkit, Tower, WaterFront, Antennae, BedBack, Blanket, Brain, Cookie, Gamepad, Ingot, Lamp, Magnifier, Melon, Molecule, Neuron, Paper, Pizza, Stopwatch, Swatch, Table, Ufo, Waves, Web} from '../kit/objects';
import {Jellyfish, jellyAnchors, jellyDefaults, Microbe, microbeAnchors, microbeDefaults, Spider, spiderAnchors, spiderDefaults} from '../actors/Critters';
import {blinkAt, FaceP} from '../kit/face2';
import {applyActions, pop, toSec, clamp01} from './anim';
import {wadeLine} from '../scenes/sets';
import {orbitAt, poseAt, positionAt, velocityAt, Params, Moved} from './rig';

// hauteur de référence des personnages (pour le cadrage automatique et le contrôle qualité)
const V4K = 0.93;
export const ACTOR_H: Record<string, number> = {human4: 600, human3: 820, human: 560, octopus: 660, spider: 300, microbe: 190, mosquito: 320, jellyfish: 420};
import type {Element, Word} from './types';

export type Ctx = {frame: number; t: number; words: Word[]; byId: Record<string, Element>};

type ActorDef = {
  defaults: Params;
  anchors: Record<string, [number, number]>;
  normalize?: (p: Params) => Params;
  draw: (p: Params, t: number, f: FaceP, el: Element) => React.ReactNode;
};

// ---------- Registre des personnages (articulés) ----------
export const ACTORS: Record<string, ActorDef> = {
  octopus: {defaults: octopusDefaults, anchors: octopusAnchors, draw: (p, t, f) => <Octopus p={p} t={t} f={f} />},
  // Personnage officiel (V2.7, style P1 « Rond doux ») ; échelle 0.93 = même taille à l'écran que l'ancien
  human: {defaults: humanDefaults, anchors: Object.fromEntries(Object.entries(humanV4Anchors).map(([k, [x, y]]) => [k, [x * V4K, y * V4K]])) as any, normalize: normalizeHuman, draw: (p, t, f, el) => <g transform={`scale(${V4K})`}><HumanV4 p={p} t={t} f={f} look={{style: 'P1', ...(el.look ?? {})}} uid={`h-${el.id ?? Math.round(el.x)}`} /></g>},
  human_v1: {defaults: humanDefaults, anchors: humanAnchors, normalize: normalizeHuman, draw: (p, t, f, el) => <Human p={p} t={t} f={f} look={el.look ?? {}} />},
  human4: {defaults: humanDefaults, anchors: humanV4Anchors, normalize: normalizeHuman, draw: (p, t, f, el) => <HumanV4 p={p} t={t} f={f} look={el.look ?? {}} uid={`h4-${el.id ?? Math.round(el.x)}`} />},
  human3: {defaults: humanDefaults, anchors: humanV3Anchors, normalize: normalizeHuman, draw: (p, t, f, el) => <HumanV3 p={p} t={t} f={f} look={el.look ?? {}} uid={`h3-${el.id ?? Math.round(el.x)}`} />},
  jellyfish: {defaults: jellyDefaults, anchors: jellyAnchors, draw: (p, t, f, el) => <Jellyfish p={p} t={t} f={f} color={el.color} />},
  spider: {defaults: spiderDefaults, anchors: spiderAnchors, draw: (p, t, f, el) => <Spider p={p} t={t} f={f} color={el.color} />},
  microbe: {defaults: microbeDefaults, anchors: microbeAnchors, draw: (p, t, f, el) => <Microbe p={p} t={t} f={f} color={el.color} seed={el.seed ?? el.x ?? 0} />},
  mosquito: {defaults: mosquitoDefaults, anchors: mosquitoAnchors, draw: (p, t, f, el) => <Mosquito p={p} t={t} f={f} variant={el.variant} />},
};

// ---------- Position d'un élément (déplacement, orbite, accroche) ----------
export const placeOf = (el: Element, c: Ctx, depth = 0): Moved => {
  if (el.attach && depth < 4) {
    const a = anchorPos(el.attach, c, depth + 1);
    if (a) return {x: a.x + (el.dx ?? 0), y: a.y + (el.dy ?? 0), dir: el.facing ?? 1, moving: 0, phase: 0, style: 'idle', lift: 0, spin: 0, landT: null};
  }
  const m = positionAt(el, c.words, c.t);
  const o = orbitAt(el, c.words, c.t, m.x, m.y);
  return {...m, x: o.x, y: o.y - m.lift, dir: o.dir || m.dir};
};

export const anchorPos = (ref: string | {x: number; y: number}, c: Ctx, depth = 0): {x: number; y: number} | null => {
  if (typeof ref !== 'string') return ref;
  const [id, name] = ref.split('.');
  const el = c.byId[id];
  if (!el) return null;
  const pl = placeOf(el, c, depth);
  const def = ACTORS[el.type];
  let an = (el.anchors ?? def?.anchors ?? {})[name] ?? [0, 0];
  if (el.type === 'human' && (name === 'handR' || name === 'handL')) {
    const p = poseAt(el, c.words, c.t, def.defaults, def.normalize);
    const [hx, hy] = handV4(p, {style: 'P1', ...(el.look ?? {})}, name === 'handR' ? 1 : -1, c.t);
    an = [hx * V4K, hy * V4K];
  }
  if (el.type === 'human4' && (name === 'handR' || name === 'handL')) {
    const p = poseAt(el, c.words, c.t, def.defaults, def.normalize);
    an = handV4(p, el.look ?? {}, name === 'handR' ? 1 : -1, c.t);
  }
  if (el.type === 'human3' && (name === 'handR' || name === 'handL')) {
    const p = poseAt(el, c.words, c.t, def.defaults, def.normalize);
    an = handV3(p, el.look ?? {}, name === 'handR' ? 1 : -1, c.t);
  }
  const s = el.scale ?? 1;
  // la pieuvre qui nage pivote : ses ancres pivotent avec elle
  if (el.type === 'octopus') {
    const p = poseAt(el, c.words, c.t, def.defaults);
    const sw = Math.max(p.swim ?? 0, pl.style === 'swim' ? pl.moving * 0.9 : 0);
    if (sw > 0) {
      const a = (sw * 82 * Math.PI) / 180, px = 0, py = -400;
      const dx = an[0] - px, dy = an[1] - py;
      an = [px + dx * Math.cos(a) - dy * Math.sin(a), py + dx * Math.sin(a) + dy * Math.cos(a)];
    }
  }
  // rotation propre de l'élément (personnage couché, penché…) appliquée à l'ancre
  const r = ((el.rot ?? 0) * Math.PI) / 180;
  const ax = an[0] * s * pl.dir, ay = an[1] * s;
  return {x: pl.x + ax * Math.cos(r) - ay * Math.sin(r), y: pl.y + ax * Math.sin(r) + ay * Math.cos(r)};
};

// ---------- Registre des objets / schémas ----------
const PROPS: Record<string, (el: Element, c: Ctx, p: Params, pos: {x: number; y: number}) => React.ReactNode> = {
  heart: (el, c, p) => <Heart color={p.color ?? el.color} />,
  drop: (el) => <Drop color={el.color} />,
  glyph: (el, c) => (
    <g transform={`rotate(${Math.sin(c.t * 4 + el.x) * 7})`}>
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
    const p = clamp01((c.frame - Math.round(toSec(el.enter, c.words) * FPS)) / 14);
    return (
      <g>
        <Burst p={p} r={330} color={el.burst ?? 'white'} />
        <Stamp text={el.text} color={el.color} />
      </g>
    );
  },
  cross: (el) => <Cross color={el.color} />,
  check: () => <Check />,
  gill: (el, c) => <Gill t={c.t} color={el.color} />,
  lungs: () => <Lungs />,
  lamp: (el, c, p) => <Lamp on={p.on ?? 1} t={c.t} cord={el.cord} />,
  table: (el, c) => <Table t={c.t} food={el.food} />,
  molecule: (el, c) => <Molecule t={c.t} center={el.center} atom={el.atom} label={el.label} />,
  ingot: (el) => <Ingot color={el.color} label={el.label} />,
  brain: (el, c) => <Brain t={c.t} color={el.color} />,
  neuron: (el, c) => <Neuron t={c.t + (el.x ?? 0)} color={el.color} />,
  ufo: (el, c, p) => <Ufo t={c.t} beam={p.beam ?? 0} />,
  antennae: (el, c) => <Antennae t={c.t} />,
  pizza: () => <Pizza />,
  melon: (el, c) => <Melon t={c.t} />,
  cookie: () => <Cookie />,
  stopwatch: (el, c, p) => <Stopwatch color={el.color} sec={p.sec ?? Math.max(0, c.t - toSec(el.runFrom ?? el.enter ?? 0, c.words)) * (el.speed ?? 1)} />,
  paper: (el) => <Paper label={el.label} />,
  magnifier: () => <Magnifier />,
  gamepad: () => <Gamepad />,
  swatch: (el) => <Swatch kind={el.kind} />,
  bed: () => <BedBack />,
  blanket: (el, c) => <Blanket t={c.t} color={el.color} />,
  web: () => <Web />,
  waves: (el, c) => <Waves t={c.t} color={el.color} />,
  capsule: (el, c, p) => <Capsule fired={Math.max(0, Math.min(1, p.fired ?? 0))} t={c.t} face={el.face} />,
  flames: (el, c) => <Flames t={c.t} />,
  cup: (el) => <Cup label={el.label} color={el.color} />,
  tower: () => <Tower />,
  medkit: () => <Medkit />,
  water: (el, c) => <WaterFront t={c.t} width={el.width} />,
  welts: (el, c) => <Welts t={c.t} />,
  pain: (el, c) => <Pain t={c.t} color={el.color} />,
  buoy: () => <Buoy />,
  razor: () => <Razor />,
  phone: (el, c, p) => <Phone t={c.t} charge={p.charge ?? el.charge} heat={p.heat ?? 0} charging={el.charging !== false} cable={el.cable !== false} face={el.face} />,
  pillow: (el) => <Pillow color={el.color} />,
  soap: (el, c) => <Soap t={c.t} />,
  pyramid: (el, c, p) => <Pyramid hi={p.hi ?? el.hi ?? 1} t={c.t} reveal={p.reveal ?? 1} />,
  arrow: (el, c) => <Arrow t={c.t} color={el.color} />,
  box: (el, c) => <Box w={el.w ?? 300} h={el.h ?? 200} color={el.color} p={Math.max(0, (c.t - toSec(el.enter ?? 0, c.words)) / 0.5)} />,
  shack: (el) => <Shack color={el.color} />,
  tap: (el, c) => <Tap dry={el.dry !== false} t={c.t} />,
  bulb: (el) => <Bulb on={!!el.on} />,
  toilet: () => <Toilet />,
  coin: () => <Coin />,
  bowl: (el, c, p) => <Bowl full={p.full ?? 1} />,
  pills: () => <Pills />,
  calendar: (el) => <Calendar n={el.n} />,
  shirt: (el) => <Shirt worn={el.worn !== false} />,
  suitcase: () => <Suitcase />,
  cycle: (el, c, p) => <Cycle t={c.t} labels={el.labels ?? []} lit={p.lit ?? 3} />,
  skintones: () => <SkinTones />,
  thermometer: (el, c, p) => <Thermometer level={p.level ?? 0.2} />,
  battery: (el, c, p) => <BatteryCut t={c.t} chain={p.chain ?? 0} swollen={p.swollen ?? 0} />,
  shield: (el, c) => <Shield t={c.t} />,
  smoke: (el, c) => <Smoke t={c.t} />,
  charger: (el) => <Charger broken={el.broken} />,
  hairsection: (el, c, p) => <HairSection t={c.t} tip={p.tip ?? el.tip} len={p.len ?? 1} dark={p.dark ?? 0} root={p.root ?? 0} blade={p.blade ?? 0} />,
  dna: (el, c) => <DNA t={c.t} />,
  fertilizer: () => <Fertilizer />,
  sun: (el, c) => <SunIcon t={c.t} />,
  zzz: (el, c) => (
    <g>
      {[0, 1, 2].map((k) => {
        const q = ((c.t * 0.6 + k / 3) % 1);
        return <g key={k} transform={`translate(${q * 60 + k * 10},${-q * 220}) scale(${0.5 + q * 0.7})`} opacity={q < 0.15 ? q / 0.15 : 1 - (q - 0.15) / 0.85}><Glyph ch="Z" color="#FFFFFF" size={110} /></g>;
      })}
    </g>
  ),
  label: (el, c, p, pos) => {
    const to = el.to ? anchorPos(el.to, c) : null;
    return <Label text={el.text} bg={el.bg} fg={el.fg} fs={el.fontSize} to={to ? {x: (to.x - pos.x) / (el.scale ?? 1), y: (to.y - pos.y) / (el.scale ?? 1)} : undefined} />;
  },
  bignum: (el, c) => <BigNum value={el.value} suffix={el.suffix} color={el.color} size={el.size} p={clamp01((c.t - toSec(el.enter, c.words)) / 0.6)} />,
};

// éléments « plein écran » qui ne subissent pas de translation
const SCREEN: Record<string, (el: Element, c: Ctx, p: Params) => React.ReactNode> = {
  flow: (el, c, p) => {
    const pts = (el.pts as any[]).map((q) => anchorPos(q, c)).filter(Boolean) as {x: number; y: number}[];
    const reveal = clamp01((c.t - toSec(el.enter, c.words)) / (el.drawDur ?? 0.45));
    return <Flow pts={pts} t={c.t - toSec(el.enter, c.words)} reveal={reveal} colorA={el.colorA} colorB={el.colorB} speed={p.speed ?? el.speed} n={el.n} width={el.width} />;
  },
  split: (el, c) => <Split p={spring({frame: c.frame - Math.round(toSec(el.enter, c.words) * FPS), fps: FPS, config: {stiffness: 120, damping: 18}})} left={el.left} right={el.right} vs={el.vs} y0={el.y0} y1={el.y1} />,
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
  const actor = ACTORS[el.type];
  const p = poseAt(el, c.words, c.t, actor?.defaults ?? {}, actor?.normalize);

  if (SCREEN[el.type]) return <g opacity={outS}>{SCREEN[el.type](el, c, p)}</g>;

  const pl = placeOf(el, c);
  const fx = el.enterFx ?? (actor ? 'none' : 'pop');
  let s = 1, dy = 0, dx = 0, rot = 0;
  if (fx === 'pop') s = pop(c.frame, fIn);
  else if (fx === 'drop') {
    const sp = spring({frame: c.frame - fIn, fps: FPS, config: {stiffness: 260, damping: 13, mass: 0.6}});
    dy = (1 - sp) * -520;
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
  const a = applyActions(el.fx ?? el.actions, c.words, c.frame);
  // impact après une chute / un lancer : écrasement + nuage de poussière
  let dust: React.ReactNode = null;
  if (pl.landT !== null) {
    const fl = (c.t - pl.landT) * FPS;
    if (fl >= 0 && fl < 10) {
      const k = Math.sin((fl / 10) * Math.PI);
      a.sy *= 1 - 0.28 * k;
      a.sx *= 1 + 0.22 * k;
    }
    if (fl >= 0 && fl < 14 && el.dust !== false) {
      const q = fl / 14;
      dust = (
        <g transform={`translate(${pl.x},${pl.y + (el.dustY ?? 10)})`} opacity={1 - q}>
          {[-1, 1].map((sd) => [0, 1, 2].map((k2) => (
            <circle key={sd + '' + k2} cx={sd * (40 + q * (90 + k2 * 40)) * (el.scale ?? 1) * 1.6} cy={-k2 * 18 - q * 30} r={(16 + k2 * 6) * (1 - q * 0.4)} fill="#F4EBDD" stroke="#1E1B3A" strokeWidth={4} />
          )))}
        </g>
      );
    }
  }
  const sc = (el.scale ?? 1) * s * outS;

  let body: React.ReactNode;
  if (actor) {
    // mouvements secondaires : inclinaison dans le sens du déplacement, avec inertie
    const v = velocityAt(el, c.words, c.t, 0.12);
    const lean = Math.max(-16, Math.min(16, v.vx * 0.012 * pl.dir));
    const params: Params = {...p, lean: (p.lean ?? 0) + lean, walk: ['walk', 'crawl', 'run'].includes(pl.style) ? pl.moving : 0, run: pl.style === 'run' ? 1 : 0, phase: pl.phase};
    // dans l'eau : pas d'ombre au sol
    const wl0 = wadeLine((c as any).water, pl.x, pl.y, (ACTOR_H[el.type] ?? 300) * (el.scale ?? 1));
    if (wl0 !== null) params.noShadow = 1;
    // ---- V2.9 : vie secondaire permanente (personnages uniquement) ----
    if (['human', 'human3', 'human4', 'human_v1'].includes(el.type) && !el.still) {
      const sd = (el.x ?? 0) * 0.013 + (el.y ?? 0) * 0.007;
      // inclinaison de tête et transfert de poids lents
      params.tilt = (params.tilt ?? 0) + Math.sin(c.t * 0.9 + sd) * 2.6 + Math.sin(c.t * 2.3 + sd * 2) * 0.8;
      params.lean = (params.lean ?? 0) + Math.sin(c.t * 0.55 + sd) * 1.6;
      // saccades du regard (petits sauts toutes les ~1,3 s) si aucun regard imposé
      if (!(p.lookAt ?? el.lookAt)) {
        const step = Math.floor(c.t / 1.3 + sd);
        const r = Math.sin(step * 12.9898 + sd * 78.233) * 43758.5453;
        const jit = (r - Math.floor(r)) - 0.5;
        params.lookX = (params.lookX ?? 0) + jit * 0.5;
        params.lookY = (params.lookY ?? 0) + Math.sin(step * 3.7 + sd) * 0.12;
      }
    }
    // regard automatique vers un élément (lookAt)
    const la = p.lookAt ?? el.lookAt;
    if (la && c.byId[la.split('.')[0]]) {
      const tg = anchorPos(la.includes('.') ? la : la + '.body', c) ?? placeOf(c.byId[la], c);
      const eyeY = pl.y - (ACTOR_H[el.type] ?? 300) * (el.scale ?? 1) * 0.62;
      params.lookX = Math.max(-1, Math.min(1, ((tg.x - pl.x) / 260) * pl.dir));
      params.lookY = Math.max(-1, Math.min(1, (tg.y - eyeY) / 300));
    }
    if (pl.style === 'swim' && el.type === 'octopus') params.swim = Math.max(params.swim ?? 0, pl.moving * 0.9);
    // sommeil : yeux fermés, bouche ouverte qui respire ; manger : mastication
    if ((params.sleep ?? 0) > 0.5) {
      params.lid = 1;
      params.mouth = params.mouth === 'scream' ? 'scream' : 'o';
      params.open = 0.45 + Math.sin(c.t * 1.8) * 0.4;
    }
    if ((params.eating ?? 0) > 0.5) {
      params.mouth = 'chew';
      params.open = Math.abs(Math.sin(c.t * 10));
    }
    // la bouche bouge quand le personnage « parle » (option talk sur une plage de mots)
    if (el.talk) {
      const t0 = toSec(el.talk[0], c.words), t1 = toSec(el.talk[1], c.words);
      if (c.t >= t0 && c.t <= t1) params.open = 0.35 + Math.abs(Math.sin(c.t * 16)) * 0.6;
    }
    const face: FaceP = {
      lookX: params.lookX, lookY: params.lookY, lid: params.lid, brow: params.brow, browTilt: params.browTilt ?? 0,
      mouth: params.mouth, open: params.open, pupil: params.pupil ?? 1, blink: blinkAt(c.t, (el.x ?? 0) % 7),
    };
    body = actor.draw(params, c.t, face, el);
  } else {
    body = PROPS[el.type] ? PROPS[el.type](el, c, p, pl) : <Glyph ch="?" color={C.red} />;
  }
  const node = (
    <g transform={`translate(${pl.x + dx + a.dx},${pl.y + dy + a.dy}) rotate(${(el.rot ?? 0) + rot + a.rot + pl.spin}) scale(${sc * a.sx * (actor ? pl.dir : 1)},${sc * a.sy})`}>
      {body}
    </g>
  );
  // immersion : la partie sous la surface est translucide + ligne d'écume autour du corps
  const hh = (ACTOR_H[el.type] ?? 160) * (el.scale ?? 1);
  let wl = el.layer === 'screen' || el.dry ? null : wadeLine((c as any).water, pl.x, pl.y + dy + a.dy, hh);
  // un animal marin dans l'eau est entièrement immergé
  if (wl !== null && (el.type === 'jellyfish' || el.type === 'octopus')) wl = Math.min(wl, pl.y + dy + a.dy - hh - 10);
  if (wl !== null) {
    const id = `wade-${el.id ?? el.type}-${Math.round(el.x)}-${Math.round(el.y)}`;
    const half = Math.max(60, hh * 0.42);
    return (
      <>
        <defs>
          <clipPath id={id + 'a'}><rect x={-4000} y={-4000} width={8000} height={wl + 4000} /></clipPath>
          <clipPath id={id + 'b'}><rect x={-4000} y={wl} width={8000} height={8000} /></clipPath>
        </defs>
        <g clipPath={`url(#${id}a)`}>{node}</g>
        <g clipPath={`url(#${id}b)`} opacity={wl < pl.y + dy + a.dy - hh ? 0.9 : 0.6}>{node}</g>
        {wl < pl.y + dy + a.dy - 4 && wl > pl.y + dy + a.dy - hh && actor && (
          <ellipse cx={pl.x} cy={wl + 4} rx={half} ry={14 + Math.sin(c.t * 5) * 3} fill="none" stroke="white" strokeWidth={9} opacity={0.85} />
        )}
      </>
    );
  }
  return (
    <>
      {dust}
      {node}
    </>
  );
};
