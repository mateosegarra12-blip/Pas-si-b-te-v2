// =====================================================================
// Moteur du style « ARGENT & AIDES »
// Le storyboard (JSON) décrit des plans ; chaque plan contient des éléments
// qui apparaissent pile sur le mot prononcé (temps en secondes).
// Coupes franches (pas de fondu), tout bouge en permanence, sous-titres mot à mot.
// =====================================================================
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import {Box, Chat, Livret, Magnifier, Piggy, Zzz, Garland, Tree, Gift, Mairie, Payslip, Trash, Bed} from './kit';
import {A, FONT_A, Arrow, BigNum, Bill, Building, Calendar, Check, Coin, Cross, Crous, Doc, Envelope, FranceMap, Hourglass, Label, Monitor, MonthCard, Pastille, Phone, RectHL, ShareIcon, Sign, Stamp, Studio, Tray, Wallet} from './kit';
import {Person} from './person';

const FPS = 30;
const W = 1080;
const H = 1920;
const BAND = 1440; // haut de la bande des sous-titres
const CY = 720; // centre de la zone image (au-dessus de la bande)

export type Cap = {w: string; s: number; e: number};
export type El = {k: string; x: number; y: number; at: number; out?: number; fx?: string; s?: number; rot?: number; z?: number; move?: {at: number; x?: number; y?: number; dur?: number; s?: number}[]; still?: boolean; [p: string]: any};
export type ShotA = {start: number; end: number; bg?: string; tr?: 'cut' | 'slide' | 'slideUp'; cam?: {z0?: number; z1?: number; x?: number; y?: number; keys?: {at: number; x?: number; y?: number; z?: number; dur?: number}[]; shake?: number[]}; els: El[]};
export type SbA = {style: 'argent'; audio: string; duration: number; captions: Cap[]; hl?: Record<string, string>; capY?: number; shots: ShotA[]; sfx?: {t: number; name: string; vol?: number}[]};

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (p: number) => 1 - Math.pow(1 - clamp(p), 3);
const easeInOut = (p: number) => { const x = clamp(p); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const backOut = (p: number) => { const x = clamp(p); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const bounce = (p: number) => { const x = clamp(p); const n1 = 7.5625, d1 = 2.75; if (x < 1 / d1) return n1 * x * x; if (x < 2 / d1) { const y = x - 1.5 / d1; return n1 * y * y + 0.75; } if (x < 2.5 / d1) { const y = x - 2.25 / d1; return n1 * y * y + 0.9375; } const y = x - 2.625 / d1; return n1 * y * y + 0.984375; };

// ------------------------------------------------------------- registre des éléments
const render = (e: El, lt: number, t: number): React.ReactNode => {
  const p = e;
  switch (e.k) {
    case 'label': return <Label text={p.text} bg={p.bg ? (A as any)[p.bg] ?? p.bg : undefined} color={p.color ? (A as any)[p.color] ?? p.color : undefined} size={p.size} lt={lt} sub={p.sub} outline={p.outline} />;
    case 'pastille': return <Pastille n={p.n} size={p.size} bg={p.bg ? (A as any)[p.bg] ?? p.bg : undefined} lt={lt} />;
    case 'bill': return <Bill w={p.w} v={p.v} />;
    case 'coin': return <Coin size={p.size} v={p.v} />;
    case 'envelope': return <Envelope w={p.w} n={p.n} mystery={p.mystery} check={p.check !== undefined && t > p.check} lt={lt} revealAt={p.revealAt !== undefined ? p.revealAt - e.at : undefined} reveal={p.reveal} bills={p.bills ?? true} />;
    case 'check': return <Check size={p.size} lt={lt} />;
    case 'cross': return <Cross size={p.size} lt={lt} />;
    case 'stamp': return <Stamp text={p.text} color={p.color ? (A as any)[p.color] ?? p.color : undefined} size={p.size} lt={lt} />;
    case 'bignum': return <BigNum lt={lt} to={p.to} from={p.from} dur={p.dur} suffix={p.suffix} prefix={p.prefix} size={p.size} color={p.color ? (A as any)[p.color] ?? p.color : undefined} circleAt={p.circleAt !== undefined ? p.circleAt - e.at : undefined} plain={p.plain} />;
    case 'arrow': return <Arrow lt={lt} w={p.w} flip={p.flip} color={p.color ? (A as any)[p.color] ?? p.color : undefined} />;
    case 'rect': return <RectHL lt={lt} w={p.w} h={p.h} color={p.color ? (A as any)[p.color] ?? p.color : undefined} />;
    case 'calendar': {
      // le calendrier peut changer de mois en cours de plan (pages qui tournent)
      let month = p.month, circle = p.circle, head = p.head ? (A as any)[p.head] ?? p.head : undefined, circleAt = p.circleAt !== undefined ? p.circleAt - e.at : 0.3, mark = p.mark;
      for (const pg of p.pages ?? []) if (t >= pg.at) { month = pg.month; circle = pg.circle; head = pg.head ? (A as any)[pg.head] ?? pg.head : head; circleAt = (pg.circleAt ?? pg.at + 0.15) - e.at; mark = pg.mark ?? mark; }
      return <Calendar w={p.w} month={month} circle={circle} head={head} lt={lt} circleAt={circleAt} mark={mark} />;
    }
    case 'month': return <MonthCard w={p.w} month={p.month} head={p.head ? (A as any)[p.head] ?? p.head : undefined} lt={lt} />;
    case 'monitor': return <Monitor w={p.w} url={p.url} lt={lt} typeDur={p.typeDur} title={p.title} theme={p.theme ? (A as any)[p.theme] ?? p.theme : undefined} lines={p.lines} button={p.button} clickAt={p.clickAt !== undefined ? p.clickAt - e.at : undefined} checkAt={p.checkAt !== undefined ? p.checkAt - e.at : undefined} field={p.field} brand={p.brand} typeAt={p.typeAt !== undefined ? p.typeAt - e.at : 0} fieldAt={p.fieldAt !== undefined ? p.fieldAt - e.at : undefined} fieldDur={p.fieldDur} />;
    case 'phone': return <Phone w={p.w} lt={lt} screen={p.screen} text={p.text} />;
    case 'doc': return <Doc w={p.w} title={p.title} lt={lt} signAt={p.signAt !== undefined ? p.signAt - e.at : undefined} stamp={p.stamp} stampAt={p.stampAt !== undefined ? p.stampAt - e.at : 0} stampColor={p.stampColor ? (A as any)[p.stampColor] ?? p.stampColor : undefined} />;
    case 'building': return <Building w={p.w} label={p.label} sign={p.sign} color={p.color} />;
    case 'studio': return <Studio w={p.w} />;
    case 'crous': return <Crous w={p.w} />;
    case 'tray': return <Tray w={p.w} />;
    case 'wallet': return <Wallet w={p.w} lt={lt} />;
    case 'hourglass': return <Hourglass w={p.w} lt={lt} />;
    case 'france': return <FranceMap w={p.w} lt={lt} travelAt={p.travelAt !== undefined ? p.travelAt - e.at : 0.4} />;
    case 'share': return <ShareIcon size={p.size} />;
    case 'sign': return <Sign text={p.text} w={p.w} bg={p.bg ? (A as any)[p.bg] ?? p.bg : undefined} />;
    case 'person': {
      let pose = p.pose, face = p.face;
      for (const ps of p.poses ?? []) if (t >= ps.at) { pose = ps.pose ?? pose; face = ps.face ?? face; }
      return <Person who={p.who} pose={pose} lt={lt} h={p.h} face={face} flip={p.flip} />;
    }
    case 'piggy': return <Piggy w={p.w} lt={lt} tag={p.tag} sleep={p.wakeAt === undefined || t < p.wakeAt} />;
    case 'zzz': return <Zzz lt={lt} size={p.size} />;
    case 'livret': return <Livret w={p.w} title={p.title} year={p.year} />;
    case 'box': return <Box w={p.w} />;
    case 'magnifier': return <Magnifier w={p.w} />;
    case 'chat': return <Chat w={p.w} lt={lt} title={p.title} msgs={p.msgs} every={p.every} />;
    case 'garland': return <Garland w={p.w} lt={lt} />;
    case 'tree': return <Tree w={p.w} lt={lt} />;
    case 'gift': return <Gift w={p.w} color={p.color ? (A as any)[p.color] ?? p.color : undefined} />;
    case 'mairie': return <Mairie w={p.w} lt={lt} glow={p.glowAt !== undefined && t >= p.glowAt} />;
    case 'payslip': return <Payslip w={p.w} lt={lt} hlAt={p.hlAt !== undefined ? p.hlAt - e.at : undefined} name={p.name} brut={p.brut} />;
    case 'trash': return <Trash w={p.w} lt={lt} openAt={p.openAt !== undefined ? p.openAt - e.at : undefined} />;
    case 'bed': return <Bed w={p.w} lt={lt} cover={p.cover ? (A as any)[p.cover] ?? p.cover : undefined} />;
    case 'panel': return <div style={{width: p.w, height: p.h, background: p.color ? (A as any)[p.color] ?? p.color : A.cream, borderRadius: 18, filter: `drop-shadow(0px 8px 0px ${A.shadow})`}} />;
    case 'text': return <div style={{fontFamily: FONT_A, fontWeight: 900, fontSize: p.size ?? 60, color: p.color ? (A as any)[p.color] ?? p.color : A.navy, whiteSpace: 'nowrap', textAlign: 'center'}}>{p.text}</div>;
    default: return null;
  }
};

// ------------------------------------------------------------- un élément (entrée, mouvements, sortie, vie)
const Item: React.FC<{e: El; t: number; idx: number; start: number}> = ({e, t, idx, start}) => {
  // un élément prévu dès le début du plan arrive déjà à moitié animé : jamais d'image vide à la coupe
  const at = e.at <= start + 0.05 ? Math.min(e.at, start - 0.14) : e.at;
  if (t < at) return null;
  if (e.out !== undefined && t > e.out + 0.16) return null;
  const lt = t - at;
  let x = e.x, y = e.y, s = e.s ?? 1;
  for (const m of e.move ?? []) {
    if (t < m.at) break;
    const q = easeInOut((t - m.at) / (m.dur ?? 0.5));
    x = x + ((m.x ?? x) - x) * q; y = y + ((m.y ?? y) - y) * q; s = s + ((m.s ?? s) - s) * q;
  }
  const fx = e.fx ?? 'pop';
  let sc = 1, dx = 0, dy = 0, op = 1, rot = e.rot ?? 0;
  if (fx === 'pop') sc = backOut(lt / 0.3);
  else if (fx === 'drop') dy = -(1 - bounce(lt / 0.55)) * 700;
  else if (fx === 'slideL') dx = -(1 - easeOut(lt / 0.35)) * 900;
  else if (fx === 'slideR') dx = (1 - easeOut(lt / 0.35)) * 900;
  else if (fx === 'slideU') dy = (1 - easeOut(lt / 0.35)) * 900;
  else if (fx === 'stamp') { const q = clamp(lt / 0.16); sc = 2 - q; op = q; }
  else if (fx === 'grow') sc = easeOut(lt / 0.5);
  if (e.out !== undefined && t > e.out) sc *= 1 - clamp((t - e.out) / 0.16);
  // vie permanente : léger flottement / balancement (jamais d'image figée)
  if (!e.still) {
    dy += Math.sin(t * 2.6 + idx * 1.7) * 8;
    dx += Math.cos(t * 1.9 + idx * 2.3) * 4;
    rot += Math.sin(t * 2.1 + idx) * (e.k === 'label' || e.k === 'stamp' ? 2 : 1);
    if (e.k === 'label' || e.k === 'pastille' || e.k === 'sign') sc *= 1 + 0.025 * Math.sin(t * 4 + idx);
  }
  return (
    <div style={{position: 'absolute', left: x + dx, top: y + dy, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s * sc})`, opacity: op, zIndex: e.z ?? idx}}>
      {render(e, lt, t)}
    </div>
  );
};

// ------------------------------------------------------------- caméra du plan
const camAt = (sh: ShotA, t: number, punches: number[] = []) => {
  const c = sh.cam ?? {};
  const k = clamp((t - sh.start) / Math.max(0.1, sh.end - sh.start));
  let z = (c.z0 ?? 1.0) + ((c.z1 ?? 1.06) - (c.z0 ?? 1.0) + 0.04) * k;
  // élan à l'entrée du plan (l'image « arrive » vers nous)
  z *= 1 + 0.07 * (1 - easeOut((t - sh.start) / 0.35));
  // coups de zoom sur les mots clés
  for (const pt of punches) { const d = t - pt; if (d >= 0 && d < 0.3) z += 0.05 * Math.sin(Math.PI * Math.min(1, d / 0.3)) ; }
  let x = c.x ?? W / 2, y = c.y ?? CY;
  for (const kk of c.keys ?? []) {
    if (t < kk.at) break;
    const q = easeInOut((t - kk.at) / (kk.dur ?? 0.6));
    x += ((kk.x ?? x) - x) * q; y += ((kk.y ?? y) - y) * q; z += ((kk.z ?? z) - z) * q;
  }
  // dérive permanente (jamais d'image figée)
  let sx = Math.sin(t * 0.9) * 14, sy = Math.cos(t * 0.7) * 10;
  for (const s of c.shake ?? []) {
    const d = t - s;
    if (d >= 0 && d < 0.3) { const a = (1 - d / 0.3) * 16; sx += Math.sin(d * 90) * a; sy += Math.cos(d * 70) * a; z += (1 - d / 0.3) * 0.03; }
  }
  return {x, y, z, sx, sy};
};

const Burst: React.FC<{t: number; color: string}> = ({t, color}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <rect width={W} height={H} fill={color} />
    <g transform={`translate(${W / 2} ${CY}) rotate(${t * 12})`}>
      {Array.from({length: 18}, (_, i) => <path key={i} d="M0 0 L-120 -1600 L120 -1600 Z" transform={`rotate(${i * 20})`} fill="#fff" opacity={0.18} />)}
    </g>
  </svg>
);

const Shot: React.FC<{sh: ShotA; t: number; punches: number[]}> = ({sh, t, punches}) => {
  const c = camAt(sh, t, punches);
  const enter = t - sh.start;
  let ox = 0, oy = 0;
  if (sh.tr === 'slide') ox = (1 - easeOut(enter / 0.22)) * W;
  if (sh.tr === 'slideUp') oy = (1 - easeOut(enter / 0.22)) * H;
  return (
    <AbsoluteFill style={{transform: `translate(${ox}px,${oy}px)`}}>
      <Img src={staticFile('argent/paper.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H}} />
      {sh.bg === 'burst' ? <Burst t={t} color={A.yellow} /> : sh.bg === 'burstRed' ? <Burst t={t} color={A.red} /> : sh.bg === 'green' ? <AbsoluteFill style={{background: A.greenLight, opacity: 0.85}} /> : null}
      <AbsoluteFill style={{transformOrigin: `${c.x}px ${c.y}px`, transform: `translate(${W / 2 - c.x + c.sx}px, ${CY - c.y + c.sy}px) scale(${c.z})`}}>
        {sh.els.map((e, i) => <Item key={i} e={e} t={t} idx={i} start={sh.start} />)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------- sous-titres mot à mot avec surlignage
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9€]/g, '');
const chunks = (caps: Cap[]) => {
  const out: Cap[][] = [];
  let cur: Cap[] = [];
  for (const c of caps) {
    if (c.w === ':' || c.w === '?') { if (cur.length) cur[cur.length - 1] = {...cur[cur.length - 1], w: cur[cur.length - 1].w + ' ' + c.w}; continue; }
    cur.push(c);
    const len = cur.reduce((a, b) => a + b.w.length, 0);
    if (/[.,:?!]$/.test(c.w) || cur.length >= 4 || len > 20) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
};

const Captions: React.FC<{sb: SbA; t: number}> = ({sb, t}) => {
  const cs = React.useMemo(() => chunks(sb.captions), [sb.captions]);
  let idx = -1;
  for (let i = 0; i < cs.length; i++) if (t >= cs[i][0].s - 0.05) idx = i;
  if (idx < 0) return null;
  const ch = cs[idx];
  const next = cs[idx + 1];
  if (!next && t > ch[ch.length - 1].e + 0.6) return null;
  const hl = sb.hl ?? {};
  const COL: Record<string, string> = {yellow: A.yellow, green: A.green2, red: A.red, navy: A.navy};
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: sb.capY ?? 1560, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 16px', fontFamily: FONT_A, fontWeight: 900, fontSize: 66, lineHeight: 1.15}}>
      {ch.map((c, i) => {
        if (t < c.s - 0.04) return null;
        const key = norm(c.w.replace(/ /g, ''));
        const col = hl[key] ?? Object.entries(hl).find(([k]) => key.startsWith(k) && k.length > 3)?.[1];
        const pop = backOut((t - c.s + 0.04) / 0.18);
        const bg = col ? COL[col] ?? col : undefined;
        return (
          <span key={i} style={{display: 'inline-block', transform: `scale(${0.55 + 0.45 * pop}) translateY(${(1 - Math.min(1, pop)) * 18}px)`, color: bg ? (col === 'yellow' ? A.navy : '#fff') : A.navy, background: bg, padding: bg ? '0 12px' : 0, borderRadius: 8, whiteSpace: 'nowrap'}}>
            {c.w}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------- bruitages automatiques
type Sfx = {t: number; name: string; vol: number};
const planSfx = (sb: SbA): Sfx[] => {
  const raw: Sfx[] = [];
  const POPS = ['pop_1', 'pop_2', 'pop_3'];
  let k = 0;
  sb.shots.forEach((sh, i) => {
    if (i > 0 && sh.tr && sh.tr !== 'cut') raw.push({t: sh.start - 0.06, name: 'whoosh_' + (1 + (i % 3)), vol: 0.22});
    for (const s of sh.cam?.shake ?? []) raw.push({t: s, name: 'impact_1', vol: 0.3});
    for (const e of sh.els) {
      if (e.fx === 'stamp' || e.k === 'stamp') raw.push({t: e.at, name: 'impact_2', vol: 0.32});
      else if (e.k === 'bignum') { raw.push({t: e.at, name: 'tick_1', vol: 0.2}); raw.push({t: e.at + (e.dur ?? 0.9), name: 'sparkle_1', vol: 0.18}); }
      else if (e.fx === 'drop') raw.push({t: e.at + 0.2, name: 'thud_1', vol: 0.16});
      else if (e.fx !== 'none' && e.at > sh.start + 0.1) raw.push({t: e.at, name: POPS[k++ % 3], vol: 0.11});
      if (e.k === 'monitor' && e.clickAt !== undefined) raw.push({t: e.clickAt, name: 'tick_1', vol: 0.3});
    }
  });
  for (const s of sb.sfx ?? []) raw.push({t: s.t, name: s.name, vol: s.vol ?? 0.25});
  raw.sort((a, b) => a.t - b.t);
  const out: Sfx[] = [];
  for (const r of raw) if (!out.length || r.t - out[out.length - 1].t > 0.15) out.push(r);
  return out;
};

export const ArgentEpisode: React.FC<{sb: SbA}> = ({sb}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let sh = sb.shots[0];
  for (const s of sb.shots) if (t >= s.start) sh = s;
  const sfx = React.useMemo(() => planSfx(sb), [sb]);
  // mots surlignés = coups de zoom automatiques (au moins 0,6 s d'écart)
  const punches = React.useMemo(() => {
    const out: number[] = [];
    const hl = sb.hl ?? {};
    for (const c of sb.captions) {
      const key = norm(c.w.replace(/\u00a0/g, ''));
      const on = hl[key] ?? Object.entries(hl).find(([k]) => key.startsWith(k) && k.length > 3)?.[1];
      if (on && (!out.length || c.s - out[out.length - 1] > 0.6)) out.push(c.s);
    }
    return out;
  }, [sb]);
  return (
    <AbsoluteFill style={{background: A.paper, overflow: 'hidden'}}>
      {sh ? <Shot sh={sh} t={t} punches={punches} /> : null}
      {/* bande papier des sous-titres (comme les références) : rien ne passe derrière le texte */}
      <div style={{position: 'absolute', left: 0, right: 0, top: BAND, bottom: 0, overflow: 'hidden', filter: `drop-shadow(0px -6px 0px ${A.shadow})`}}>
        <Img src={staticFile('argent/paper.jpg')} style={{position: 'absolute', left: 0, top: -BAND, width: W, height: H}} />
        <div style={{position: 'absolute', inset: 0, background: '#E4DAC3', opacity: 0.55}} />
      </div>
      <Captions sb={sb} t={t} />
      {sb.audio ? <Audio src={staticFile(sb.audio)} /> : null}
      {sfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * FPS))} durationInFrames={20}>
          <Audio src={staticFile('sfx/' + s.name + '.wav')} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
