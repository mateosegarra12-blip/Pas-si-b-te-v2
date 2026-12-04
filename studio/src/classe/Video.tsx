// Monteur du style « Classe sociale » : lit une fiche (spec) et produit la vidéo.
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {CAPTION_MAX, CAPTION_Y, FONT, FPS, H, K, W, isKeyword} from './theme';
import {PROPS as P1, Person, Cross} from './draw';
import {PROPS2} from './draw2';
import {PROPS3} from './draw3';
const PROPS: Record<string, React.FC<any>> = {...P1, ...PROPS2, ...PROPS3};
import {SETS, floorY} from './sets';

export type Word = {w: string; s: number; e?: number; k?: boolean; cap?: boolean};
type CamKey = {t: number; level?: number | 'all'; x?: number; y?: number; s?: number; d?: number};
type Item = {type: string; at: number; until?: number; x: number; y: number; s?: number; rot?: number; [k: string]: any};
type Actor = {react?: boolean; look?: any; x: number; y: number; s?: number; at?: number; until?: number; pose?: any; mood?: any; moods?: {t: number; mood?: any; pose?: any}[]; flip?: boolean; screen?: boolean};
export type Scene = {t0: number; t1: number; set: string; setProps?: any; cam?: CamKey[]; captionY?: number; actors?: Actor[]; items?: Item[]};
export type Spec = {audio?: string; duration: number; words: Word[]; scenes: Scene[]};

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeInOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOutBack = (u: number) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};
// apparition « pop » : 0 → 1 avec léger rebond
const pop = (age: number, dur = 0.22) => (age < 0 ? 0 : age >= dur ? 1 : easeOutBack(clamp(age / dur)));

// ------------------------------------------------------------- caméra
const camOf = (k: CamKey) => {
  if (k.level === 'all') return {x: W / 2, y: H / 2, s: 1};
  if (typeof k.level === 'number') return {x: W / 2, y: k.y ?? floorY(k.level), s: k.s ?? 2.3};
  return {x: k.x ?? W / 2, y: k.y ?? H / 2, s: k.s ?? 1};
};
// « coup de zoom » : la caméra réagit (+2,5 %) à chaque nouvel élément, puis se repose
const punch = (t: number, times: number[]) => {
  let k = 0;
  for (const a of times) if (t >= a && t - a < 0.45) k = Math.max(k, Math.sin(Math.PI * clamp((t - a) / 0.45)));
  return 1 + 0.025 * k;
};
const camera = (keys: CamKey[] | undefined, t: number, sc: Scene) => {
  const items = (sc.items ?? []).filter((it) => it.at !== undefined && it.at > sc.t0 + 0.2 && it.at <= t);
  const pk = punch(t, items.map((it) => it.at));
  if (!keys || !keys.length) {
    // mouvement continu : poussée lente sur tout le plan + la caméra glisse vers le dernier objet apparu
    const u = easeInOut(clamp((t - sc.t0) / Math.max(0.5, sc.t1 - sc.t0)));
    const settle = 1 - clamp((t - sc.t0) / 0.35);
    const world = items.filter((it) => !it.screen && !['ribbon', 'text', 'subscribe'].includes(it.type));
    let fx = W / 2;
    let fy = H / 2;
    if (world.length) {
      // moyenne glissante des positions des objets récents (pas de saut)
      let sw = 0;
      fx = 0;
      fy = 0;
      for (const it of world) {
        const w = clamp((t - it.at) / 0.8);
        fx += (it.x ?? W / 2) * w;
        fy += (it.y ?? H / 2) * w;
        sw += w;
      }
      fx = sw ? fx / sw : W / 2;
      fy = sw ? fy / sw : H / 2;
      const g = clamp(sw);
      fx = W / 2 + (fx - W / 2) * 0.14 * g;
      fy = H / 2 + (fy - H / 2) * 0.08 * g;
    }
    return {x: fx, y: fy, s: (1 + 0.1 * u + 0.07 * settle * settle) * pk};
  }
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const cur = camOf(keys[i]);
  // après le dernier mouvement prévu, la caméra continue de pousser doucement (jamais figée)
  const since = Math.max(0, t - keys[i].t - (keys[i].d ?? 0.3));
  const drift = 1 + Math.min(0.06, since * 0.018);
  if (i === 0 || keys[i].d === 0) return {...cur, s: cur.s * drift * pk};
  const prev = camOf(keys[i - 1]);
  const u = easeInOut(clamp((t - keys[i].t) / (keys[i].d ?? 0.3)));
  // interpolation en échelle logarithmique (zoom naturel)
  const s = Math.exp(Math.log(prev.s) + (Math.log(cur.s) - Math.log(prev.s)) * u);
  return {x: prev.x + (cur.x - prev.x) * u, y: prev.y + (cur.y - prev.y) * u, s: s * drift * pk};
};

// ------------------------------------------------------------- textes
const Outlined: React.FC<{text: string; x: number; y: number; size: number; fill: string; sc?: number; weight?: number; stroke?: number}> = ({
  text,
  x,
  y,
  size,
  fill,
  sc = 1,
  weight = 900,
  stroke,
}) => (
  <g transform={`translate(${x},${y}) scale(${sc})`}>
    <text
      textAnchor="middle"
      fontFamily="Montserrat"
      fontWeight={weight}
      fontSize={size}
      fill={fill}
      stroke={K.ink}
      strokeWidth={stroke ?? size * 0.17}
      strokeLinejoin="round"
      paintOrder="stroke"
      letterSpacing={-1}
      style={{filter: 'drop-shadow(0 4px 0 rgba(0,0,0,.35))'}}
    >
      {text.toUpperCase()}
    </text>
  </g>
);

const COLORS: Record<string, string> = {white: K.white, yellow: K.yellow, red: K.red, green: '#4CC35A'};

const Caption: React.FC<{words: Word[]; t: number; y: number}> = ({words, t, y}) => {
  const list = words.filter((w) => w.cap !== false);
  let idx = -1;
  for (let i = 0; i < list.length; i++) if (list[i].s <= t) idx = i;
  if (idx < 0) return null;
  const w = list[idx];
  const next = list[idx + 1];
  if (next && t >= next.s) return null;
  if (w.e !== undefined && t > w.e + 0.6) return null;
  const yellow = w.k ?? isKeyword(w.w);
  const sc = 0.55 + 0.45 * pop(t - w.s, 0.12);
  // mots longs (allemand…) : la taille baisse pour que le mot tienne toujours dans l'écran
  const size = Math.min(92, Math.floor(960 / (w.w.length * 0.78)));
  return <Outlined text={w.w} x={W / 2} y={y} size={size} fill={yellow ? K.yellow : K.white} sc={sc} />;
};

// bandeau (ruban) — texte blanc sur couleur, extrémités repliées
const Ribbon: React.FC<{text: string; color?: string; x: number; y: number; rot?: number; size?: number; sc: number}> = ({text, color = 'navy', x, y, rot = -1.5, size = 34, sc}) => {
  const c = K.ribbon[color] ?? color;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div style={{width: 34, height: size * 1.35, background: c, filter: 'brightness(.62)', marginRight: -12, marginTop: 16, clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%,35% 50%)'}} />
      <div
        style={{
          position: 'relative',
          background: c,
          color: '#fff',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          padding: `${size * 0.22}px ${size * 0.8}px`,
          whiteSpace: 'nowrap',
          textTransform: 'uppercase',
          letterSpacing: 0.5,
          boxShadow: '0 3px 0 rgba(0,0,0,.25)',
        }}
      >
        {text}
      </div>
      <div style={{width: 34, height: size * 1.35, background: c, filter: 'brightness(.62)', marginLeft: -12, marginTop: 16, clipPath: 'polygon(0 0,100% 0,65% 50%,100% 100%,0 100%)'}} />
    </div>
  );
};

// bouton ABONNE-TOI + main
const Subscribe: React.FC<{x: number; y: number; sc: number; t: number; label?: string}> = ({x, y, sc, t, label = 'ABONNE-TOI'}) => {
  const press = Math.sin(t * 5) > 0.6 ? 0.94 : 1;
  return (
    <g transform={`translate(${x},${y}) scale(${sc * press})`}>
      <rect x={-200} y={-58} width={400} height={116} rx={22} fill="#E0332F" stroke={K.ink} strokeWidth={5} />
      <path d="M-160,-18 L-132,0 L-160,18 Z" fill="#fff" />
      <text x={20} y={18} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={52} fill="#fff">
        {label}
      </text>
      <path
        transform="translate(40,40)"
        d="M0,0 L0,70 Q0,92 22,92 L62,92 Q84,92 84,70 L84,30 Q84,18 72,18 Q60,18 60,30 Q60,10 46,10 Q34,10 34,24 Q34,4 20,4 Q12,4 12,14 L12,-40 Q12,-54 0,-54 Q-12,-54 -12,-40 L-12,40 L-26,26 Q-36,18 -44,28 Q-50,36 -42,46 Z"
        fill="#fff"
        stroke={K.ink}
        strokeWidth={5}
        strokeLinejoin="round"
      />
    </g>
  );
};


// objet animé : bob (flotte), move [t0,t1,x1,y1], outAt (disparaît), crossAt (barré), spin
const ItemG: React.FC<{it: Item; t: number; sp: number; C: React.FC<any>; p?: number}> = ({it, t, sp, C, p}) => {
  let x = it.x;
  let y = it.y;
  if (it.move) {
    const [t0, t1, x1, y1] = it.move;
    const u = easeInOut(clamp((t - t0) / (t1 - t0)));
    x += (x1 - x) * u;
    y += (y1 - y) * u;
  }
  if (it.bob) y += Math.sin((t - it.at) * 5) * it.bob;
  if (it.from) {
    const k = 1 - easeInOut(clamp((t - it.at) / 0.3));
    const d = {left: [-700, 0], right: [700, 0], top: [0, -900], bottom: [0, 900]}[it.from as 'left'] ?? [0, 0];
    x += d[0] * k;
    y += d[1] * k;
  }
  const out = it.outAt !== undefined ? 1 - clamp((t - it.outAt) / 0.2) : 1;
  if (out <= 0) return null;
  const ph = ((it.x ?? 0) * 0.013 + (it.y ?? 0) * 0.007) % 6.28;
  const idle = it.bob || it.wiggle || it.move || it.noPop ? 0 : 1;
  const rot = (it.rot ?? 0) + (it.spin ? t * it.spin : 0) + (it.wiggle ? Math.sin(t * 8) * it.wiggle : 0) + idle * Math.sin(t * 2.1 + ph) * 1.2;
  y += idle * Math.sin(t * 1.7 + ph) * 4;
  const Inner = it.inner ? PROPS[it.inner] : undefined;
  const cp = it.crossAt !== undefined ? pop(t - it.crossAt, 0.18) : 0;
  return (
    <g transform={`translate(${x},${y})`}>
      <g transform={`rotate(${rot}) scale(${(it.s ?? 1) * sp * out})`}>
        <C {...it} p={p} t={t} Inner={Inner} />
      </g>
      {cp > 0 && (
        <g transform={`translate(0,${it.crossY ?? 0}) scale(${cp})`}>
          <Cross w={it.crossW ?? 170} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------- scène
const SceneView: React.FC<{sc: Scene; t: number; words: Word[]}> = ({sc, t, words}) => {
  const Set = SETS[sc.set] ?? SETS.living;
  const cam = camera(sc.cam, t, sc);
  const world = `translate(${W / 2},${H / 2}) scale(${cam.s}) translate(${-cam.x},${-cam.y})`;
  const live = (o: {at?: number; until?: number}) => t >= (o.at ?? sc.t0) && (o.until === undefined || t < o.until);
  const items = (sc.items ?? []).filter(live);
  const worldItems = items.filter((it) => !['ribbon', 'text', 'subscribe'].includes(it.type) && !it.screen);
  const screenItems = items.filter((it) => ['text', 'subscribe'].includes(it.type) || (it.screen && it.type !== 'ribbon'));
  const ribbons = items.filter((it) => it.type === 'ribbon');
  const renderActor = (a: Actor, i: number) => {
            let mood = a.mood;
            let pose = a.pose;
            for (const m of a.moods ?? []) if (t >= m.t) ((mood = m.mood ?? mood), (pose = m.pose ?? pose));
            const sp = pop(t - (a.at ?? sc.t0 - 1), 0.25);
            // réaction sur le dernier mot important (au plus un toutes les 0,7 s)
            let beat: {age: number; kind: number} | undefined;
            if (a.react !== false) {
              let last = -9;
              let n = 0;
              for (const w of words) {
                if (w.cap === false || w.s < Math.max(sc.t0, a.at ?? sc.t0) + 0.25 || w.s > t || w.s >= sc.t1) continue;
                if (!(w.k ?? isKeyword(w.w)) || w.s - last < 0.7) continue;
                last = w.s;
                n++;
              }
              if (last > 0 && t - last < 0.75) beat = {age: t - last, kind: (n + i) % 4};
            }
            return (
              <g key={i} transform={`translate(${a.x},${a.y}) scale(${(a.s ?? 1) * sp * (a.flip ? -1 : 1)},${(a.s ?? 1) * sp})`}>
                <Person look={a.look} pose={pose} mood={mood} t={t} seed={i * 3 + 1} beat={beat} />
              </g>
            );
          };
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <g transform={world}>
          <Set t={t} {...(sc.setProps ?? {})} />
          {(sc.actors ?? []).filter((a) => live(a) && !a.screen).map(renderActor)}
          {worldItems.map((it, i) => {
            const C = PROPS[it.type];
            if (!C) return null;
            const sp = it.noPop || it.type === 'box' ? 1 : pop(t - it.at);
            let p = it.p;
            if (it.fill) p = it.fill[2] + (it.fill[3] - it.fill[2]) * easeInOut(clamp((t - it.fill[0]) / (it.fill[1] - it.fill[0])));
            return <ItemG key={i} it={it} t={t} sp={sp} C={C} p={p} />;
          })}
        </g>
      </svg>
      {/* personnages fixés à l'écran (ex. héros devant la pyramide pendant le hook) */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        {(sc.actors ?? []).filter((a) => live(a) && a.screen).map(renderActor)}
      </svg>
      {/* texture crayon (sous les textes) */}
      {[0, 1, 2].map((k) => {
        // 3 textures en fondu continu : la matière « vit » à chaque image, sans saut
        const ph = (t * FPS) / 10 + (k * 2 * Math.PI) / 3;
        const wgt = (1 + Math.cos(ph)) / 2;
        return <Img key={k} src={staticFile(`classe/tex_${k}.png`)} style={{position: 'absolute', width: W, height: H, opacity: 0.75 * wgt, transform: `translate(${Math.sin(ph) * 2}px,0)`}} />;
      })}
      {ribbons.map((r, i) => (
        <Ribbon key={i} text={r.text} color={r.color} x={r.x} y={r.y} rot={r.rot} size={r.size} sc={pop(t - r.at, 0.2)} />
      ))}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        {screenItems.map((it, i) => {
          const sp = pop(t - it.at, 0.14);
          if (it.type === 'subscribe') return <Subscribe key={i} x={it.x} y={it.y} sc={sp} t={t} label={it.label} />;
          if (it.type === 'text') return <Outlined key={i} text={it.text} x={it.x} y={it.y} size={it.size ?? 70} fill={COLORS[it.color ?? 'white'] ?? it.color} sc={0.5 + 0.5 * sp} />;
          const C = PROPS[it.type];
          let p = it.p;
          if (it.fill) p = it.fill[2] + (it.fill[3] - it.fill[2]) * easeInOut(clamp((t - it.fill[0]) / (it.fill[1] - it.fill[0])));
          return C ? <ItemG key={i} it={it} t={t} sp={pop(t - it.at)} C={C} p={p} /> : null;
        })}
        <Caption words={words} t={t} y={Math.min(sc.captionY ?? CAPTION_Y, CAPTION_MAX)} />
      </svg>
    </AbsoluteFill>
  );
};

export const ClasseVideo: React.FC<{spec: Spec}> = ({spec}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const sc = spec.scenes.find((s) => t >= s.t0 && t < s.t1) ?? spec.scenes[spec.scenes.length - 1];
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      {sc && <SceneView sc={sc} t={t} words={spec.words} />}
      {spec.audio && <Audio src={staticFile(spec.audio)} />}
    </AbsoluteFill>
  );
};
