// Style « DOSSIER ROUGE » — affaires / scandales en bichromie rouge-noir, format 16:9.
// Toute modification ici s'applique à toutes les futures vidéos de ce style.
import '@fontsource/bebas-neue/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/800.css';
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame} from 'remotion';

export const DW = 1920;
export const DH = 1080;
export const DFPS = 30;

export const D = {
  red: '#C8102E', // rouge carmin (fond)
  redHi: '#E0213D', // centre plus clair du fond
  ink: '#120708', // noir encre
  cream: '#F2ECE4', // accent : chiffres choc, dates clés, coupures de presse
};
const TITLE = "'Bebas Neue', 'Oswald', sans-serif";
const BODY = "'Inter', sans-serif";

export type DWord = {
  t: number; // début (s)
  text: string;
  sub?: string;
  color?: 'ink' | 'cream';
  strike?: number; // instant où le mot est barré (s)
  glitch?: boolean;
  count?: number; // nombre qui défile jusqu'à cette valeur
  box?: number; // instant où un cadre se dessine autour du mot
  size?: number;
};
export type DShot = {
  t: number;
  end: number;
  layout: 'left' | 'right' | 'full' | 'split' | 'none' | 'grid';
  img?: string;
  img2?: string;
  silhouette?: number; // l'image est en silhouette noire, le visage se révèle à cet instant (s) ; -1 = reste silhouette
  words: DWord[];
  clip?: {t: number; head: string; body: string};
  grid?: {total: number; t: number};
  zoom?: 'in' | 'out';
  focus?: string; // object-position de la photo
  zoomFrom?: number; zoomTo?: number; pan?: number; // plans de coupe : recadrage serré qui bouge
  flash?: boolean; // image noire d'une frame à la coupe (changement de sujet)
  punch?: boolean; // carton texte qui revient en plus gros (saut de cadre)
};
export type DossierSB = {audio: string; music?: string; musicVolume?: number; musicStart?: number; beats?: number[]; duration: number; shots: DShot[]; dir: string};

const f2s = (f: number) => f / DFPS;

// fond rouge vivant : léger dégradé radial qui respire
const RedBg: React.FC = () => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 70) * 8;
  return <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% 45%, ${D.redHi} 0%, ${D.red} 55%, #9E0B22 100%)`}} />;
};

// photo en bichromie : gris → multiplié sur le rouge (blancs = rouge, noirs = noir encre)
const Photo: React.FC<{src: string; dur: number; zoom?: 'in' | 'out'; silhouette?: number; mask?: string; focus?: string; seed: number; zf?: number; zt?: number; pan?: number}> = ({src, dur, zoom, silhouette, mask, focus, seed, zf, zt, pan}) => {
  const f = useCurrentFrame();
  const p = Math.min(1, f / (dur * DFPS));
  const s = zf !== undefined ? interpolate(p, [0, 1], [zf, zt ?? zf + 0.15]) : zoom === 'out' ? interpolate(p, [0, 1], [1.2, 1.06]) : interpolate(p, [0, 1], [1.06, 1.2]);
  const dx = interpolate(p, [0, 1], [0, pan ?? (random(seed) - 0.5) * 120]);
  // silhouette façon référence : fond clair → rouge, personnage → noir encre ; puis le visage se révèle
  let k = 0;
  if (silhouette !== undefined) k = silhouette < 0 ? 1 : interpolate(f2s(f), [silhouette, silhouette + 0.5], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bri = interpolate(k, [0, 1], [zf !== undefined ? 1.22 : 1.08, 0.7]);
  const con = interpolate(k, [0, 1], [1.35, 7]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', WebkitMaskImage: mask, maskImage: mask}}>
      <AbsoluteFill style={{background: D.red}}>
        <Img
          src={staticFile(src)}
          style={{
            width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus ?? 'center 30%',
            transform: `translateX(${dx}px) scale(${s})`,
            filter: `grayscale(1) brightness(${bri}) contrast(${con})`,
            mixBlendMode: 'multiply',
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const fmtCount = (n: number) => Math.round(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');

const Word: React.FC<{w: DWord; next: number; area: {left: number; width: number}; block?: boolean}> = ({w, next, area, block}) => {
  const f = useCurrentFrame(); // relatif au début du mot
  const t = f2s(f);
  const pop = interpolate(f, [0, 5], [1.12, 1], {extrapolateRight: 'clamp'}) * interpolate(t, [0, Math.max(0.5, next - w.t)], [1, 1.06]);
  const op = 1; // coupe franche : le mot est là dès la première image
  let text = w.text;
  if (w.count !== undefined) {
    const v = interpolate(t, [0, Math.min(1.2, (next - w.t) * 0.7)], [0, w.count], {extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3)});
    text = w.text.replace('#', fmtCount(v));
  }
  const color = w.color === 'cream' ? D.cream : D.ink;
  const size = w.size ?? (text.length > 14 ? 150 : text.length > 9 ? 190 : 240);
  const gl = w.glitch && f < 9 ? 1 : 0;
  const jitter = gl ? (random(`g${f}`) - 0.5) * 40 : 0;
  const strikeP = w.strike !== undefined ? interpolate(t, [w.strike - w.t, w.strike - w.t + 0.25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const boxP = w.box !== undefined ? interpolate(t, [w.box - w.t, w.box - w.t + 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const lines = text.split('|');
  const txtStyle: React.CSSProperties = {fontFamily: TITLE, fontSize: size, lineHeight: 0.92, letterSpacing: 2, textAlign: 'center', whiteSpace: 'nowrap'};
  return (
    <AbsoluteFill style={{left: area.left, width: area.width, justifyContent: 'center', alignItems: 'center'}}>
      <div style={{position: 'relative', transform: `scale(${pop}) translateX(${jitter}px)`, opacity: op, display: 'flex', flexDirection: 'column', alignItems: 'center', ...(block ? {background: D.red, padding: '26px 48px 22px', boxShadow: '0 18px 40px rgba(0,0,0,.4)'} : {})}}>
        <div style={{position: 'relative'}}>
          {gl ? (
            <>
              <div style={{...txtStyle, position: 'absolute', inset: 0, color: D.cream, transform: `translate(${-14 + jitter}px, 4px)`, clipPath: `inset(${random(`a${f}`) * 60}% 0 ${random(`b${f}`) * 30}% 0)`}}>{lines.map((l, i) => <div key={i}>{l}</div>)}</div>
              <div style={{...txtStyle, position: 'absolute', inset: 0, color: '#5A0010', transform: `translate(${12}px, -3px)`, clipPath: `inset(${random(`c${f}`) * 40}% 0 ${random(`d${f}`) * 50}% 0)`}}>{lines.map((l, i) => <div key={i}>{l}</div>)}</div>
            </>
          ) : null}
          <div style={{...txtStyle, color, position: 'relative'}}>{lines.map((l, i) => <div key={i}>{l}</div>)}</div>
          {strikeP > 0 ? <div style={{position: 'absolute', left: -10, top: '50%', height: size * 0.07, width: `calc(${strikeP * 100}% + 20px)`, background: D.ink, transform: 'translateY(-50%) rotate(-3deg)'}} /> : null}
          {boxP > 0 ? (
            <svg style={{position: 'absolute', left: -40, top: -30, width: 'calc(100% + 80px)', height: 'calc(100% + 50px)', overflow: 'visible'}} viewBox="0 0 100 100" preserveAspectRatio="none">
              <rect x="0" y="0" width="100" height="100" fill="none" stroke={D.ink} strokeWidth="10" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - boxP} style={{strokeWidth: 10}} />
            </svg>
          ) : null}
        </div>
        {w.sub ? <div style={{fontFamily: BODY, fontWeight: 500, fontSize: 26, color: D.ink, opacity: 0.85, marginTop: 18, letterSpacing: 1, textTransform: 'uppercase'}}>{w.sub}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

const Clip: React.FC<{head: string; body: string}> = ({head, body}) => {
  const f = useCurrentFrame();
  const y = interpolate(f, [0, 7], [80, 0], {extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3)});
  const r = interpolate(f, [0, 120], [-3, -1.5], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{left: 1010, top: 330, width: 780, height: 420}}>
      <div style={{transform: `translateY(${y}px) rotate(${r}deg)`, background: D.cream, padding: '34px 40px', boxShadow: '0 20px 50px rgba(0,0,0,.45)', opacity: interpolate(f, [0, 3], [0, 1], {extrapolateRight: 'clamp'})}}>
        <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 18, color: D.red, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12}}>{head}</div>
        <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 40, color: D.ink, lineHeight: 1.15}}>{body}</div>
        <div style={{marginTop: 18}}>{[0, 1, 2].map((i) => <div key={i} style={{height: 10, background: '#CFC6BB', marginTop: 10, width: `${92 - i * 18}%`}} />)}</div>
      </div>
    </AbsoluteFill>
  );
};

const Grid: React.FC<{total: number; start: number; fill?: number}> = ({total, start, fill}) => {
  const f = useCurrentFrame();
  const big = total <= 200; // peu de points : gros points (ex. 3 sur 100)
  const cols = big ? 10 : 50;
  const d = big ? 52 : 11;
  const filled = Math.round(interpolate(f2s(f), [start, start + (big ? 0.8 : 2.2)], [0, fill ?? total], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill style={{left: 1000, width: 820, justifyContent: 'center'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', width: cols * (d + 4), gap: 0}}>
        {Array.from({length: total}, (_, i) => (
          <div key={i} style={{width: d, height: d, margin: 2, borderRadius: d, background: i < filled ? (big ? D.cream : D.ink) : 'rgba(18,7,8,.22)'}} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Shot: React.FC<{s: DShot; idx: number}> = ({s: s0, idx}) => {
  const f = useCurrentFrame();
  const dur = s0.end - s0.t;
  // instants du plan rendus relatifs au début du plan
  const s = {...s0, silhouette: s0.silhouette !== undefined && s0.silhouette >= 0 ? s0.silhouette - s0.t : s0.silhouette};
  const fadeR = 'linear-gradient(90deg, #000 0%, #000 62%, transparent 98%)';
  const fadeL = 'linear-gradient(270deg, #000 0%, #000 62%, transparent 98%)';
  let area = {left: 0, width: DW};
  if (s.layout === 'left' || s.layout === 'grid') area = {left: 860, width: 1000};
  if (s.layout === 'right') area = {left: 60, width: 1000};
  if (s.layout === 'grid') area = {left: 60, width: 900};
  // petit mouvement de caméra permanent : jamais d'image figée
  const cam = interpolate(f, [0, dur * DFPS], [1, 1.035]);
  return (
    <AbsoluteFill style={{transform: `scale(${cam})`}}>
      <RedBg />
      {s.img && s.layout === 'left' ? <AbsoluteFill style={{width: 1240}}><Photo src={`${s.img}`} dur={dur} zoom={s.zoom} silhouette={s.silhouette} mask={fadeR} focus={s.focus} seed={idx} /></AbsoluteFill> : null}
      {s.img && s.layout === 'right' ? <AbsoluteFill style={{left: 680, width: 1240}}><Photo src={`${s.img}`} dur={dur} zoom={s.zoom} silhouette={s.silhouette} mask={fadeL} focus={s.focus} seed={idx} /></AbsoluteFill> : null}
      {s.img && s.layout === 'full' ? <Photo src={`${s.img}`} dur={dur} zoom={s.zoom} silhouette={s.silhouette} focus={s.focus} seed={idx} zf={s.zoomFrom} zt={s.zoomTo} pan={s.pan} /> : null}
      {s.layout === 'split' && s.img && s.img2 ? (
        <>
          <AbsoluteFill style={{width: DW / 2 - 6}}><Photo src={s.img} dur={dur} zoom="in" silhouette={s.silhouette} focus={s.focus} seed={idx} /></AbsoluteFill>
          <AbsoluteFill style={{left: DW / 2 + 6, width: DW / 2 - 6}}><Photo src={s.img2} dur={dur} zoom="out" focus={s.focus} seed={idx + 7} /></AbsoluteFill>
        </>
      ) : null}
      {s.grid ? <Grid total={s.grid.total} fill={(s.grid as any).fill} start={s.grid.t - s.t} /> : null}
      {s.words.map((w, i) => {
        const from = Math.round((w.t - s.t) * DFPS);
        const nextT = i + 1 < s.words.length ? s.words[i + 1].t : s.end;
        const len = Math.max(1, Math.round((nextT - w.t) * DFPS));
        return (
          <Sequence key={i} from={from} durationInFrames={len} layout="none">
            <Word w={w} next={nextT} area={area} block={s.layout === 'full' || s.layout === 'split'} />
          </Sequence>
        );
      })}
      {f < 4 ? <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, 4], [0.14, 0]), mixBlendMode: 'soft-light'}} /> : null}
      {s.flash && f < 1 ? <AbsoluteFill style={{background: '#000'}} /> : null}
      {s.clip ? (
        <Sequence from={Math.max(0, Math.round((s.clip.t - s.t) * DFPS))} layout="none">
          <Clip head={s.clip.head} body={s.clip.body} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

// grain film + vignettage (au-dessus de tout)
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('dossier/grain.png')})`, backgroundPosition: `${Math.floor(random(`x${f}`) * 512)}px ${Math.floor(random(`y${f}`) * 512)}px`, opacity: 0.1, mixBlendMode: 'overlay'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.38) 100%)'}} />
    </>
  );
};

// petite impulsion de caméra sur chaque temps fort de la musique
const Pulse: React.FC<{beats: number[]; children: React.ReactNode}> = ({beats, children}) => {
  const t = f2s(useCurrentFrame());
  const last = beats.filter((b) => b <= t).pop();
  const k = last === undefined ? 0 : Math.exp(-(t - last) * 10);
  return <AbsoluteFill style={{transform: `scale(${1 + 0.014 * k})`}}>{children}</AbsoluteFill>;
};

export const Dossier: React.FC<{sb: DossierSB}> = ({sb}) => (
  <AbsoluteFill style={{background: D.red}}>
    <Pulse beats={sb.beats ?? []}>
    {sb.shots.map((s, i) => (
      <Sequence key={i} from={Math.round(s.t * DFPS)} durationInFrames={Math.max(1, Math.round((s.end - s.t) * DFPS))}>
        <Shot s={s} idx={i} />
      </Sequence>
    ))}
    </Pulse>
    <Grain />
    {sb.audio ? <Audio src={staticFile(sb.audio)} /> : null}
    {sb.music ? <Audio src={staticFile(sb.music)} startFrom={Math.round((sb.musicStart ?? 0) * DFPS)} volume={(f) => (sb.musicVolume ?? 0.16) * interpolate(f, [0, 8, sb.duration * DFPS - 45, sb.duration * DFPS], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /> : null}
  </AbsoluteFill>
);
