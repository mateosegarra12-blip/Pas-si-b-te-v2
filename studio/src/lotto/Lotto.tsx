import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import '@fontsource/anton';
import {C, FONT, FONT_UI, FPS, H, W} from './theme';
import {Char, CAST, CharSpec} from './Char';
import {SETS, DDRFlag} from './Sets';
import {PROPS} from './Props';
import {RouletteHook, RouletteReveal} from './Roulette';

export type Word = {s: number; e: number; w: string};
export type Story = {
  series: string; name: string; dir: string; duration: number;
  hook: {name1: string; name2: string; country: string; cast: string; fake: {cast: string; label: string}; flag?: string; tagline: string; noText: string};
  keywords: string[]; shots: any[]; words: Word[]; sfx: {f: string; t: number; v?: number}[]; music?: string; capStart?: number; storyStart?: number; musicVol?: number;
};

const ease = Easing.bezier(0.2, 0.8, 0.2, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');

// ---------- éléments d'habillage ----------
const Pills: React.FC<{lines: string[]}> = ({lines}) => (
  <g>
    {lines.filter(Boolean).map((l, i) => {
      const fs = i === 0 ? 30 : 24, w = l.length * fs * 0.62 + 50, h = fs + 22, y = 92 + i * 52;
      return <g key={i}><rect x={540 - w / 2} y={y} width={w} height={h} rx={h / 2} fill="#111" stroke="#ffffff40" strokeWidth={2} opacity={0.92} /><text x={540} y={y + h / 2 + fs * 0.36} fontFamily={FONT_UI} fontWeight={800} fontSize={fs} fill="#fff" textAnchor="middle" letterSpacing={1}>{l}</text></g>;
    })}
  </g>
);

const Calendar: React.FC<{top: string; big: string; f: number; x?: number; y?: number}> = ({top, big, f, x = 880, y = 330}) => {
  const k = interpolate(f, [0, 8], [0, 1], {...clamp, easing: ease});
  return (
    <g transform={`translate(${x},${y - (1 - k) * 200}) rotate(${(1 - k) * -20 + Math.sin(f * 0.08) * 2})`} opacity={k}>
      <rect x={-105} y={-10} width={210} height={220} rx={16} fill="#fff" stroke={C.ink} strokeWidth={6} />
      <rect x={-105} y={-10} width={210} height={62} rx={16} fill={C.acc} stroke={C.ink} strokeWidth={6} />
      <circle cx={-55} cy={-10} r={9} fill="#333" /><circle cx={55} cy={-10} r={9} fill="#333" />
      <text x={0} y={34} fontFamily={FONT} fontSize={34} fill="#fff" textAnchor="middle">{top}</text>
      <text x={0} y={170} fontFamily={FONT} fontSize={big.length > 2 ? 92 : 120} fill={C.ink} textAnchor="middle">{big}</text>
    </g>
  );
};

const Counter: React.FC<{label: string; from: number; to: number; f: number; dur: number}> = ({label, from, to, f, dur}) => {
  const k = interpolate(f, [0, Math.max(10, dur)], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const v = Math.round(from + (to - from) * k);
  const txt = v.toLocaleString('de-DE');
  const pop = interpolate(f, [0, 6], [0.6, 1], {...clamp, easing: ease});
  return (
    <g transform={`translate(540,1630) scale(${pop})`}>
      <rect x={-230} y={-80} width={460} height={170} rx={22} fill="#111" stroke="#ffffff40" strokeWidth={3} opacity={0.94} />
      <text x={0} y={-36} fontFamily={FONT_UI} fontWeight={800} fontSize={26} fill="#C9D3F0" textAnchor="middle" letterSpacing={2}>{label}</text>
      <text x={0} y={62} fontFamily={FONT} fontSize={96} fill={C.acc} textAnchor="middle">{txt}</text>
    </g>
  );
};

const Stamp: React.FC<{text: string; f: number; x?: number; y?: number; rot?: number; color?: string}> = ({text, f, x = 540, y = 560, rot = -8, color = C.acc}) => {
  const s = interpolate(f, [0, 5], [2.4, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const o = interpolate(f, [0, 3], [0, 1], clamp);
  const w = text.length * 34 + 60;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <rect x={-w / 2} y={-46} width={w} height={92} rx={10} fill="#fff" stroke={color} strokeWidth={9} />
      <text x={0} y={24} fontFamily={FONT} fontSize={64} fill={color} textAnchor="middle">{text}</text>
    </g>
  );
};

const Bubble: React.FC<{text: string; f: number; x?: number; y?: number; w?: number; tail?: number; strike?: number}> = ({text, f, x = 540, y = 520, w = 760, tail = 0, strike}) => {
  const s = interpolate(f, [0, 6], [0.3, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
  const words = text.split(' '); const lines: string[] = []; let cur = '';
  for (const wd of words) { if ((cur + ' ' + wd).trim().length > Math.floor(w / 30)) { lines.push(cur.trim()); cur = wd; } else cur += ' ' + wd; }
  lines.push(cur.trim());
  const h = lines.length * 62 + 50;
  const sk = strike !== undefined ? interpolate(f - strike, [0, 8], [0, 1], clamp) : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} fill="#fff" stroke={C.ink} strokeWidth={7} />
      <polygon points={`${tail - 30},${h / 2 - 4} ${tail + 30},${h / 2 - 4} ${tail - 10},${h / 2 + 60}`} fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      <rect x={tail - 26} y={h / 2 - 12} width={52} height={12} fill="#fff" />
      {lines.map((l, i) => <text key={i} x={0} y={-h / 2 + 70 + i * 62} fontFamily={FONT} fontSize={52} fill={C.ink} textAnchor="middle">{l}</text>)}
      {sk > 0 && <line x1={-w / 2 + 20} y1={0} x2={-w / 2 + 20 + (w - 40) * sk} y2={0} stroke={C.red} strokeWidth={16} strokeLinecap="round" />}
    </g>
  );
};

const Arrow: React.FC<{x: number; y: number; f: number; label?: string; dir?: 'down' | 'left' | 'right'}> = ({x, y, f, label, dir = 'down'}) => {
  const b = Math.sin(f * 0.35) * 14;
  const k = interpolate(f, [0, 6], [0, 1], {...clamp, easing: ease});
  const rot = dir === 'down' ? 0 : dir === 'left' ? 90 : -90;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) translate(0,${b - (1 - k) * 80})`} opacity={k}>
      <path d="M-26,-150 L26,-150 L26,-60 L70,-60 L0,10 L-70,-60 L-26,-60 Z" fill={C.gold} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      {label && <g transform={`rotate(${-rot})`}><rect x={-80} y={-250} width={160} height={74} rx={14} fill={C.gold} stroke={C.ink} strokeWidth={6} /><text x={0} y={-196} fontFamily={FONT} fontSize={50} textAnchor="middle" fill={C.ink}>{label}</text></g>}
    </g>
  );
};

// ---------- sous-titres ----------
function buildCaptions(words: Word[], startAt: number) {
  const out: {s: number; e: number; ws: string[]; ts: number[]}[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) out.push({s: cur[0].s, e: cur[cur.length - 1].e, ws: cur.map((w) => w.w), ts: cur.map((w) => w.s)}); cur = []; };
  for (const w of words) {
    if (w.s < startAt - 0.01) continue;
    cur.push(w);
    const len = cur.map((x) => x.w).join(' ').length;
    if (/[.!?,:;]$/.test(w.w) || cur.length >= 3 || len > 16) flush();
  }
  flush();
  for (let i = 0; i < out.length; i++) out[i].e = i + 1 < out.length ? Math.min(out[i + 1].s, out[i].e + 0.6) : out[i].e + 1.2;
  return out;
}

const Captions: React.FC<{words: Word[]; t: number; startAt: number; keys: string[]; y?: number}> = ({words, t, startAt, keys, y = 1150}) => {
  const caps = React.useMemo(() => buildCaptions(words, startAt), [words, startAt]);
  const c = caps.find((x) => t >= x.s - 0.02 && t < x.e);
  if (!c) return null;
  const f = (t - c.s) * FPS;
  const s = interpolate(f, [0, 4], [0.86, 1], {...clamp, easing: ease});
  // karaoké : le mot en rouge est celui que la voix dit À CET INSTANT (suit la voix mot par mot)
  let keyIdx = 0;
  c.ts.forEach((ts, i) => { if (t >= ts - 0.04) keyIdx = i; });
  const text = c.ws.map((w) => w.replace(/[„“"]/g, '').toUpperCase());
  const fs = text.join(' ').length > 15 ? 76 : 88;
  return (
    <g transform={`translate(540,${y}) scale(${s})`}>
      <text x={0} y={0} fontFamily={FONT} fontSize={fs} textAnchor="middle" stroke={C.ink} strokeWidth={14} strokeLinejoin="round" paintOrder="stroke" fill="#fff" letterSpacing={1}>
        {text.map((w, i) => <tspan key={i} fill={i === keyIdx ? C.acc : '#fff'}>{w}{i < text.length - 1 ? ' ' : ''}</tspan>)}
      </text>
    </g>
  );
};

// ---------- utilitaires de temps ----------
export function findWord(words: Word[], phrase: string, after = 0): number {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    if (words[i].s < after - 0.05) continue;
    let ok = true;
    for (let k = 0; k < toks.length; k++) { const w = words[i + k]; if (!w || !norm(w.w).startsWith(toks[k])) { ok = false; break; } }
    if (ok) return words[i].s;
  }
  return -1;
}

// ---------- la roulette (machine de loto) ----------
const Ball: React.FC<{x: number; y: number; r: number; n: number; gold?: boolean; blur?: number}> = ({x, y, r, n, gold, blur = 0}) => (
  <g transform={`translate(${x},${y})`}>
    {blur > 0 && <ellipse rx={r + blur} ry={r} fill={gold ? C.gold : '#fff'} opacity={0.35} />}
    <circle r={r} fill={gold ? C.gold : '#fff'} stroke={C.ink} strokeWidth={5} />
    <circle r={r * 0.55} fill={gold ? '#fff' : C.navy} />
    <text y={r * 0.2} fontFamily={FONT} fontSize={r * 0.62} textAnchor="middle" fill={gold ? C.ink : '#fff'}>{n}</text>
    <circle cx={-r * 0.4} cy={-r * 0.45} r={r * 0.18} fill="#fff" opacity={0.8} />
  </g>
);

// angle cumulé de rotation des boules selon le temps (s)
function spinAngle(t: number) {
  let a = 0; const dt = 1 / 60;
  for (let x = 0; x < t; x += dt) {
    let w = 9;
    if (x > 4.3 && x < 7.9) w = interpolate(x, [4.3, 5.0, 7.9], [9, 0.6, 0.6], clamp);
    if (x >= 7.9) w = interpolate(x, [7.9, 8.1, 8.5, 9.0], [0.6, 12, 12, 1], clamp);
    a += w * dt;
  }
  return a;
}

const Hook: React.FC<{t: number; story: Story}> = ({t, story}) => {
  const f = t * FPS;
  const h = story.hook;
  const a = spinAngle(t);
  const speed = t < 4.3 ? 1 : t < 5 ? interpolate(t, [4.3, 5], [1, 0.1]) : t > 7.9 && t < 8.6 ? 1 : 0.1;
  const CX = 520, CY = 820, R = 390;
  const balls = Array.from({length: 24}).map((_, i) => {
    const ang = a * (0.8 + (i % 5) * 0.12) + i * 1.9;
    const rr = 90 + ((i * 53) % 250);
    return {x: CX + Math.cos(ang) * rr, y: CY + Math.sin(ang * 1.3) * rr * 0.85, n: (i * 7) % 49 + 1, gold: i % 4 === 0};
  });
  // boule tirée 1 (fausse) et 2 (la bonne)
  const chute = (k: number) => ({x: interpolate(k, [0, 0.4, 1], [CX + 300, 900, 880]), y: interpolate(k, [0, 0.4, 1], [CY + 260, 1250, 1400])});
  const k1 = interpolate(t, [5.0, 5.5], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const away = interpolate(t, [7.45, 7.85], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const k2 = interpolate(t, [8.55, 8.95], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const zoomIn = interpolate(t, [5.35, 5.8], [1, 1.75], {...clamp, easing: ease}) * (1 - away) + away * 1 + 0;
  const zoom2 = interpolate(t, [8.85, 9.15], [1, 1.8], {...clamp, easing: Easing.in(Easing.quad)});
  const zoom = t < 7.9 ? (t < 7.45 ? zoomIn : interpolate(t, [7.45, 7.85], [1.75, 1], clamp)) : zoom2;
  const fx = 880, fy = 1400;
  const open1 = interpolate(t, [5.7, 5.95], [0, 1], {...clamp, easing: ease});
  const xk = interpolate(t, [6.05, 6.2], [0, 1], clamp);
  const b1 = chute(k1);
  const b2 = chute(k2);
  return (
    <g>
      <SETS.stage t={f} />
      <g transform={`translate(${fx},${fy}) scale(${zoom}) translate(${-fx},${-fy})`}>
        {/* titre */}
        <g transform={`translate(540,290) scale(${1 + Math.sin(f * 0.12) * 0.02})`}>
          <text x={0} y={0} fontFamily={FONT_UI} fontWeight={900} fontSize={86} textAnchor="middle" fill="#fff" stroke={C.ink} strokeWidth={6} paintOrder="stroke">{story.series.split('-')[0]}-<tspan fill={C.gold}>{story.series.split('-')[1]}</tspan></text>
        </g>
        {/* machine */}
        <rect x={CX - 60} y={CY + R - 10} width={120} height={200} fill={C.goldDark} stroke={C.ink} strokeWidth={8} />
        <rect x={CX - 260} y={CY + R + 180} width={440} height={60} rx={20} fill={C.gold} stroke={C.ink} strokeWidth={8} />
        <path d={`M${CX + 290},${CY + 250} Q900,1150 900,1250 L880,1430`} fill="none" stroke="#ffffff55" strokeWidth={90} strokeLinecap="round" />
        <path d={`M${CX + 290},${CY + 250} Q900,1150 900,1250 L880,1430`} fill="none" stroke={C.gold} strokeWidth={8} />
        <ellipse cx={880} cy={1450} rx={120} ry={34} fill={C.goldDark} stroke={C.ink} strokeWidth={7} />
        <circle cx={CX} cy={CY} r={R} fill="#0B1430" stroke={C.gold} strokeWidth={18} />
        {balls.map((b, i) => <Ball key={i} x={b.x} y={b.y} r={52} n={b.n} gold={b.gold} blur={speed * 26} />)}
        <circle cx={CX} cy={CY} r={R - 8} fill="#ffffff" opacity={0.07} />
        <path d={`M${CX - 250},${CY - 120} A260,260 0 0 1 ${CX - 90},${CY - 270}`} stroke="#fff" strokeOpacity={0.6} strokeWidth={20} fill="none" strokeLinecap="round" />
        {/* boule 1 */}
        {t > 5.0 && t < 7.9 && (
          <g transform={`translate(${b1.x + away * 600},${b1.y - away * 500}) rotate(${away * 400})`}>
            <circle r={78} fill="#fff" stroke={C.ink} strokeWidth={6} />
            <g opacity={open1} transform="scale(0.36) translate(0,330)"><Char s={{...CAST[h.fake.cast], pose: 'idle'}} t={f} anim="none" /></g>
            {open1 < 1 && <text y={22} fontFamily={FONT} fontSize={60} textAnchor="middle" fill={C.navy} opacity={1 - open1}>?</text>}
            <g opacity={open1}><rect x={-60} y={-112} width={120} height={36} rx={8} fill="#0B1430" stroke={C.gold} strokeWidth={3} /><text y={-85} fontFamily={FONT_UI} fontWeight={800} fontSize={24} textAnchor="middle" fill="#fff">{h.fake.label}</text></g>
            {xk > 0 && <g stroke={C.red} strokeWidth={18} strokeLinecap="round" opacity={xk}><line x1={-60} y1={-60} x2={-60 + 120 * xk} y2={-60 + 120 * xk} /><line x1={60} y1={-60} x2={60 - 120 * xk} y2={-60 + 120 * xk} /></g>}
          </g>
        )}
        {/* boule 2 */}
        {t > 8.55 && (
          <g transform={`translate(${b2.x},${b2.y})`}>
            <circle r={78 + Math.sin(f * 0.6) * 3} fill={C.gold} stroke={C.ink} strokeWidth={6} />
            <text y={24} fontFamily={FONT} fontSize={66} textAnchor="middle" fill={C.ink}>?</text>
            <g transform={`rotate(${f * 6})`}><circle r={110} fill="none" stroke={C.gold} strokeWidth={6} strokeDasharray="30 18" /></g>
          </g>
        )}
        {/* flèche dorée dès la 1re seconde */}
        {t > 0.35 && t < 5.2 && <Arrow x={900} y={1180} f={f - 10} />}
        {/* pastille de bas */}
        <g transform="translate(540,1640)">
          <rect x={-380} y={-50} width={760} height={100} rx={50} fill="#0B1430" stroke={C.gold} strokeWidth={4} />
          <text y={16} fontFamily={FONT_UI} fontWeight={900} fontSize={40} textAnchor="middle" fill="#fff" letterSpacing={2}>{h.tagline}</text>
          {Array.from({length: 9}).map((_, i) => <circle key={i} cx={-120 + i * 30} cy={72} r={7} fill={i === Math.floor(t * 3) % 9 ? C.gold : '#ffffff55'} />)}
        </g>
      </g>
      {t > 6.25 && t < 7.6 && (
        <g transform={`translate(540,520) scale(${interpolate(t, [6.25, 6.4], [1.6, 1], clamp)}) rotate(-4)`}>
          <text fontFamily={FONT} fontSize={120} textAnchor="middle" fill="#fff" stroke={C.ink} strokeWidth={16} paintOrder="stroke">{h.noText.split('|')[0]}</text>
          <text y={130} fontFamily={FONT} fontSize={130} textAnchor="middle" fill={C.red} stroke={C.ink} strokeWidth={16} paintOrder="stroke">{h.noText.split('|')[1]}</text>
        </g>
      )}
      {t > 8.95 && <Stamp text="GEZOGEN!" f={f - 8.95 * FPS} x={540} y={1150} rot={-6} color={C.gold} />}
    </g>
  );
};

const Reveal: React.FC<{t: number; t0: number; story: Story; nameAt: number}> = ({t, t0, story, nameAt}) => {
  const f = (t - t0) * FPS;
  const h = story.hook;
  const g = f < 6 ? (f % 2 ? 18 : -18) : 0;
  const nf = (t - nameAt) * FPS;
  const ns = interpolate(nf, [0, 5], [1.5, 1], {...clamp, easing: ease});
  return (
    <g>
      <SETS.stage t={f} />
      <polygon points={`540,0 300,1700 780,1700`} fill={C.gold} opacity={0.18} />
      <ellipse cx={540} cy={1560} rx={300} ry={50} fill={C.gold} opacity={0.25} />
      <ellipse cx={540} cy={1560} rx={300} ry={50} fill="none" stroke={C.gold} strokeWidth={5} />
      {h.flag === 'ddr' && <DDRFlag x={470} y={250} s={1.0} t={f} />}
      <g transform={`translate(${540 + g},${1560}) scale(${interpolate(f, [0, 8], [3.1, 2.55], {...clamp, easing: ease})})`}>
        <Char s={{...CAST[h.cast], eyes: 'spiral', mood: 'happy'}} t={f} anim="bob" />
      </g>
      {f < 6 && <rect width={1080} height={1920} fill={f % 2 ? '#FF2D55' : '#00E5FF'} opacity={0.18} />}
      {nf >= 0 && (
        <g transform={`translate(540,1250) scale(${ns})`}>
          <text y={0} fontFamily={FONT} fontSize={120} textAnchor="middle" fill="#fff" stroke={C.ink} strokeWidth={16} paintOrder="stroke">{h.name1}</text>
          <text y={120} fontFamily={FONT} fontSize={120} textAnchor="middle" fill={C.gold} stroke={C.ink} strokeWidth={16} paintOrder="stroke">{h.name2}</text>
          <rect x={-120} y={148} width={240} height={52} rx={26} fill="#0B1430" stroke={C.gold} strokeWidth={3} />
          <text y={185} fontFamily={FONT_UI} fontWeight={800} fontSize={30} textAnchor="middle" fill="#fff">{h.country}</text>
        </g>
      )}
    </g>
  );
};

// ---------- un plan ----------
const Shot: React.FC<{sh: any; t: number; story: Story}> = ({sh, t, story}) => {
  const lt = t - sh.s; const f = lt * FPS; const dur = sh.e - sh.s;
  const Set = SETS[sh.set] ?? SETS.street;
  const z0 = sh.cam?.zoom?.[0] ?? 1, z1 = sh.cam?.zoom?.[1] ?? 1.07;
  const z = interpolate(lt, [0, dur], [z0, z1], clamp);
  const [cx, cy] = sh.cam?.focus ?? [540, 1150];
  const dx = (sh.cam?.pan ?? 0) * (lt / dur);
  const tAt = (a: any) => (typeof a === 'number' ? sh.s + a : a ? findWord(story.words, a, sh.s - 0.1) : sh.s);
  const fAt = (a: any) => (t - tAt(a)) * FPS;
  return (
    <g>
      <g transform={`translate(${cx + dx},${cy}) scale(${z}) translate(${-cx},${-cy})`}>
        <Set t={f} p={sh.setP} />
        {(sh.props ?? []).filter((p: any) => p.layer === 'back').map((p: any, i: number) => <PropEl key={i} p={p} f={fAt(p.at)} lt={lt} dur={dur} />)}
        {(sh.actors ?? []).map((a: any, i: number) => <ActorEl key={i} a={a} f={fAt(a.at)} gf={f} />)}
        {(sh.props ?? []).filter((p: any) => p.layer !== 'back').map((p: any, i: number) => <PropEl key={i} p={p} f={fAt(p.at)} lt={lt} dur={dur} />)}
      </g>
      {sh.flash !== undefined && fAt(sh.flash) >= 0 && fAt(sh.flash) < 6 && <rect width={1080} height={1920} fill="#fff" opacity={1 - fAt(sh.flash) / 6} />}
      {sh.cal && <Calendar top={sh.cal[0]} big={sh.cal[1]} f={fAt(sh.calAt)} />}
      {(sh.bubbles ?? []).map((b: any, i: number) => fAt(b.at) >= 0 && <Bubble key={i} text={b.text} f={fAt(b.at)} x={b.x} y={b.y} w={b.w} tail={b.tail} strike={b.strikeAt !== undefined ? (tAt(b.strikeAt) - tAt(b.at)) * FPS : undefined} />)}
      {(sh.stamps ?? []).map((s: any, i: number) => fAt(s.at) >= 0 && <Stamp key={i} text={s.text} f={fAt(s.at)} x={s.x} y={s.y} rot={s.rot} color={s.color} />)}
      {(sh.arrows ?? []).map((a: any, i: number) => fAt(a.at) >= 0 && <Arrow key={i} x={a.x} y={a.y} f={fAt(a.at)} label={a.label} dir={a.dir} />)}
      {sh.counter && fAt(sh.counter.at) >= 0 && <Counter label={sh.counter.label} from={sh.counter.from} to={sh.counter.to} f={fAt(sh.counter.at)} dur={(sh.counter.dur ?? 1.6) * FPS} />}
    </g>
  );
};

const ActorEl: React.FC<{a: any; f: number; gf: number}> = ({a, f, gf}) => {
  if (f < 0) return null;
  const spec: CharSpec = {...(CAST[a.c] ?? {}), ...(a.pose ? {pose: a.pose} : {}), ...(a.mood ? {mood: a.mood} : {})};
  let x = a.x, y = a.y, sc = a.s ?? 1, op = 1;
  if (a.enter === 'pop') sc *= interpolate(f, [0, 6], [0.3, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  if (a.enter === 'left') x += interpolate(f, [0, 10], [-700, 0], {...clamp, easing: ease});
  if (a.enter === 'right') x += interpolate(f, [0, 10], [700, 0], {...clamp, easing: ease});
  if (a.enter === 'drop') y += interpolate(f, [0, 8], [-900, 0], {...clamp, easing: Easing.out(Easing.bounce)});
  if (a.to) { const k = interpolate(f, [0, (a.toDur ?? 2.5) * FPS], [0, 1], clamp); x += (a.to[0] - a.x) * k; y += ((a.to[1] ?? a.y) - a.y) * k; }
  if (a.arc) { const k = interpolate(f, [0, (a.arcDur ?? 1.2) * FPS], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)}); x = a.x + (a.arc[0] - a.x) * k; y = a.y + (a.arc[1] - a.y) * k - Math.sin(k * Math.PI) * (a.arcH ?? 300); }
  if (a.exitAt !== undefined && gf / FPS > a.exitAt) { const k = interpolate(gf / FPS - a.exitAt, [0, 0.5], [0, 1], clamp); x += k * (a.exitDx ?? 900); op = 1 - k * 0.2; }
  return <g transform={`translate(${x},${y}) scale(${sc})`} opacity={op}><Char s={spec} t={gf + (a.ph ?? 0) * 7} flip={a.flip} anim={a.anim ?? 'bob'} /></g>;
};

const PropEl: React.FC<{p: any; f: number; lt: number; dur: number}> = ({p, f, lt, dur}) => {
  if (f < 0) return null;
  const P = PROPS[p.k]; if (!P) return null;
  let x = p.x, y = p.y, sc = p.s ?? 1, rot = p.rot ?? 0;
  if (p.from !== undefined) x = interpolate(f, [0, (p.dur ?? 1.2) * FPS], [p.from, p.x], {...clamp, easing: ease});
  if (p.pop) sc *= interpolate(f, [0, 6], [0.2, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  if (p.spin) rot += f * p.spin;
  const prm = {...p, prog: p.draw ? interpolate(f, [0, p.draw * FPS], [0, 1], clamp) : 1};
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${sc * (p.flip ? -1 : 1)},${sc})`}><P t={f} p={prm} /></g>;
};

export const Lotto: React.FC<{story: Story}> = ({story}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shots = story.shots;
  const nameAt = findWord(story.words, story.hook.name1);
  const revealAt = 9.15;
  const capStart = story.capStart ?? findWord(story.words, 'falsche');
  const sh = shots.find((s) => t >= s.s && t < s.e);
  const pillName = story.hook.name1 + ' ' + story.hook.name2;
  return (
    <AbsoluteFill style={{background: C.casino2}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {t < revealAt && ((story.hook as any).style === 'lotto' ? <Hook t={t} story={story} /> : <RouletteHook t={t} story={story} />)}
        {t >= revealAt && !sh && ((story.hook as any).style === 'lotto' ? <Reveal t={t} t0={revealAt} story={story} nameAt={nameAt} /> : <RouletteReveal t={t} t0={revealAt} story={story} nameAt={nameAt} />)}
        {sh && <Shot sh={sh} t={t} story={story} />}
        {sh && !sh.noPills && <Pills lines={[`${story.series.toUpperCase()} · ${pillName}`, sh.date ?? '', sh.place ?? '']} />}
        {t >= capStart && <Captions words={story.words} t={t} startAt={capStart} keys={story.keywords} y={sh ? (sh.capY ?? 1150) : 1560} />}
      </svg>
      <Audio src={staticFile(`${story.dir}/voice.wav`)} />
      {story.music && <Audio src={staticFile(story.music)} volume={(f) => (story.musicVol ?? 0.13) * interpolate(f, [story.duration * FPS - 30, story.duration * FPS], [1, 0], clamp)} />}
      {story.sfx.map((s, i) => <Sequence key={i} from={Math.max(0, Math.round(s.t * FPS))}><Audio src={staticFile(s.f)} volume={s.v ?? 0.6} /></Sequence>)}
    </AbsoluteFill>
  );
};
