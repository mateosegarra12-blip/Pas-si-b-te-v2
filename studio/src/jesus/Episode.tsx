// Montage automatique : tout est déduit des répliques (mise en scène relevée sur les 7 vidéos de référence).
import '@fontsource/poppins/800.css'; import '@fontsource/poppins/900.css'; import '@fontsource/poppins/600.css';
import '@fontsource/lora/600.css'; import '@fontsource/lora/700.css';
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Item, ITEMS} from './Items';
import {Defs, HaloDefs, Hund, Jesus, Jonas, talkOf} from './People';
import {back, clamp, ease, Ep, Extra, lerp, Mood, out, rnd} from './types';

const F = "'Poppins', sans-serif", W = 1080, H = 1920, HOR = .6 * H;
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');

// ---------- plan de réalisation ----------
type Cam = {x: number; z: number; y: number};
type Key = {t: number; c: Cam; d: number}; // à t, glisse vers c en d secondes (d=0 : coupe)
const PX = 262;
const TWO = (z = 1): Cam => ({x: 0, z, y: 0}), ONE = (who: string, z = 1.6): Cam => ({x: who === 'J' ? PX : -PX, z, y: 0});
export function plan(ep: Ep) {
  const L = ep.lines, vi = L.findIndex((l) => l.who === 'V'), a2 = vi - 1, sw = ep.story.wechsel ?? [vi - 3, a2]; // répliques où le décor change (défaut : « Die Antwort… » et « Dann zeige… »)
  const cam: Key[] = []; const push = (t: number, c: Cam, d: number) => cam.push({t, c, d});
  const tr = sw.map((i) => L[i].start - .12);
  push(0, {x: -PX * .72, z: 1.42, y: 0}, 0); push(.02, TWO(1.0), 1.15); push(1.2, TWO(1.12), L[0].end - 1.2);
  for (let i = 1; i < L.length; i++) {
    const l = L[i], n = l.end - l.start, w = l.who;
    if (sw.includes(i)) { // changement de décor : recul, le décor s'effondre et se reconstruit, puis gros plan
      push(l.start - .16, TWO(.86), .3); push(l.start + .2, TWO(.92), .75); if (n < 2) { push(l.start + .95, TWO(1.0), n); continue; } push(l.start + 1.0, ONE(w, 1.55), .42);
      const e = i === a2 ? l.words[l.words.length - 2].s : l.end; const m = l.start + 1.42 + (e - l.start - 1.42) * .5;
      push(l.start + 1.42, ONE(w, 1.72), m - l.start - 1.42); push(m, ONE(w, 1.84), e - m);
    } else if (w === 'V') push(l.words[0].s - .3, {x: -PX * .12, z: 1.06, y: 0}, .3);
    else if (i === vi + 1) { push(l.start - .05, ONE('M', 1.5), .42); push(l.start + .4, ONE('M', 1.8), n); }
    else if (w === 'M' && n > 3 && i !== vi - 2) { // confidence : plan à deux, puis gros plan, relance au milieu
      push(l.start - .1, TWO(1.04), .3); push(l.start + .85, ONE('M', 1.5), .4); const m = l.start + n * .56;
      push(l.start + 1.25, ONE('M', 1.66), m - l.start - 1.25); push(m, ONE('M', 1.78), .3); push(m + .3, ONE('M', 1.88), l.end - m - .3);
    } else if (i === L.length - 1) { const h = (ep.story.extras ?? []).some((e) => e.typ === 'hundhimmel'); push(l.start - .1, h ? {x: PX * .5, z: 1.3, y: 0} : ONE(w, 1.45), .38); push(l.start + .3, h ? {x: PX * .56, z: 1.46, y: 0} : ONE(w, 1.78), ep.duration - l.start - .3); }
    else if (n < 1.75 && i > vi) { push(l.start - .1, TWO(1.06), .3); push(l.start + .2, {x: PX * (w === 'J' ? .3 : -.3), z: 1.24, y: 0}, n); }
    else { push(l.start - .1, ONE(w, 1.5), .32); push(l.start + .22, ONE(w, i === vi - 2 ? 1.72 : 1.7), Math.max(.4, n - .3)); }
  }
  return {cam, tr, vi, a2};
}
function camAt(keys: Key[], t: number): Cam & {v: number} {
  const at = (q: number) => { let c = keys[0].c; for (const k of keys) { if (q < k.t) break; const p = k.d ? (k.d < .6 ? out((q - k.t) / k.d) : k.d < 1.3 ? ease((q - k.t) / k.d) : clamp((q - k.t) / k.d)) : 1; c = {x: lerp(c.x, k.c.x, p), z: lerp(c.z, k.c.z, p), y: lerp(c.y, k.c.y, p)}; } return c; };
  const c = at(t), b = at(t - 1 / 30); return {...c, v: Math.abs(c.x * c.z - b.x * b.z) + Math.abs(c.z - b.z) * 260};
}

// ---------- décor ----------
const SetView: React.FC<{ep: Ep; t: number; tr: number[]; c: Cam & {v: number}}> = ({ep, t, tr, c}) => {
  const S = ep.story.sets, k = tr.filter((x) => t >= x).length; const url = (s: string, f: string) => staticFile(`jesus/sets/${s}/${f}`);
  const u = k ? t - tr[k - 1] : 9; const moving = k > 0 && u < 1.02;
  const st: React.CSSProperties = {position: 'absolute', width: W * 1.1, height: H * 1.1, left: -W * .05, top: -H * .05};
  const z = 1 + (c.z - 1) * .5 + .06; const blur = clamp((c.v - 26) / 30, 0, 3.2);
  return <div style={{position: 'absolute', inset: 0, transformOrigin: `50% ${HOR}px`, transform: `scale(${z}) translateX(${-c.x * .42}px)`, filter: `saturate(1.12) contrast(1.05) brightness(1.06)${blur > .4 ? ` blur(${blur.toFixed(1)}px)` : ''}`}}>
    {!moving ? <Img src={url(S[k], 'full.jpg')} style={st} /> : <>
      <Img src={url(S[k - 1], 'base.jpg')} style={st} />
      <Img src={url(S[k], 'base.jpg')} style={{...st, opacity: ease((u - .2) / .16)}} />
      {ep.pieces[S[k - 1]].map((_, i, a) => { // ancien décor : bascule et tombe
        const p = clamp((u - rnd(i) * .12) / .42); if (p >= 1) return null; const s = rnd(i + 5) > .5 ? 1 : -1;
        return <Img key={'o' + i} src={url(S[k - 1], `o${i}.png`)} style={{...st, transformOrigin: `${50 + s * 25}% 62%`, transform: `translate(${s * p * p * 520}px,${p * p * 900 - Math.sin(p * 3) * 90}px) rotate(${s * p * p * 62}deg) scale(${1 - p * .35})`, opacity: 1 - ease((p - .7) / .3)}} />;
      })}
      {ep.pieces[S[k]].map((_, i, a) => { // nouveau décor : monte du sol et se pose avec rebond
        const p = (u - .24 - (i / a.length) * .3) / .44; if (p <= 0) return null; const b = back(p, 1.5), s = i % 2 ? 1 : -1;
        return <Img key={'n' + i} src={url(S[k], `o${i}.png`)} style={{...st, transformOrigin: '50% 62%', transform: `translate(${s * (1 - b) * 240}px,${(1 - b) * -640}px) rotate(${s * (1 - b) * 26}deg) scale(${lerp(.7, 1, b)})`, opacity: clamp(p * 5)}} />;
      })}
      <Img src={url(S[k], 'full.jpg')} style={{...st, opacity: clamp((u - .9) / .12)}} /></>}
  </div>;
};

// ---------- habillage ----------
const Captions: React.FC<{ep: Ep; t: number; vi: number}> = ({ep, t, vi}) => {
  const red = ep.story.rot.map(norm);
  const li = ep.lines.findIndex((l, i) => t >= l.start - .04 && (i === ep.lines.length - 1 || t < ep.lines[i + 1].start - .04)); if (li < 0 || li === vi) return null;
  const G: {w: string; s: number; e: number}[][] = [[]]; let len = 0;
  for (const w of ep.lines[li].words) { const g = G[G.length - 1]; const end = g.length && /[.?!:,]$/.test(g[g.length - 1].w); if (g.length && (g.length >= 3 || len + w.w.length > 17 || end)) { G.push([w]); len = w.w.length; } else { g.push(w); len += w.w.length + 1; } }
  let gi = 0; G.forEach((g, i) => { if (t >= g[0].s - .04) gi = i; }); const g = G[gi];
  const p = back((t - g[0].s + .07) / .2, 2.2);
  return <div style={{position: 'absolute', top: H * .708, left: 40, right: 40, textAlign: 'center', transform: `scale(${lerp(.8, 1, p)})`, fontFamily: F, fontWeight: 800, fontSize: 68, lineHeight: 1.05, letterSpacing: -1.5, whiteSpace: 'nowrap'}}>
    {g.map((w, i) => { const on = t >= w.s - .03 && (i === g.length - 1 || t < g[i + 1].s - .03); const r = red.includes(norm(w.w));
      return <span key={i} style={{display: 'inline-block', margin: '0 9px', color: on ? (r ? '#ff5a4e' : '#5ff0dc') : '#fff', transform: on ? 'scale(1.06)' : 'none', WebkitTextStroke: '15px #15161f', paintOrder: 'stroke fill', filter: 'drop-shadow(0 5px 0 rgba(15,12,20,.55))'} as any}>{w.w}</span>; })}
  </div>;
};
const Title: React.FC<{ep: Ep; t: number}> = ({ep, t}) => {
  const L0 = ep.lines[0], T = [.75, Math.min(1.35, L0.end - .6)], off = ep.lines[1].end - .15; if (t < T[0] || t > off + .5) return null;
  const q = clamp((t - off) / .4), y = -q * q * 620;
  return <div style={{position: 'absolute', top: 128, left: 0, right: 0, textAlign: 'center', fontFamily: F, fontWeight: 900, transform: `translateY(${y}px)`}}>
    {ep.story.titel.map((s, i) => { const u = t - T[i]; if (u < 0) return <div key={i} style={{height: 150}} />; const b = back(u / .32, 2.6), c = i ? ['#ff4f47', '#8f1723'] : ['#fff', '#1c6f75']; const size = Math.min(i ? 116 : 98, 940 / (s.length * .66));
      const ring = clamp(u / .55);
      return <div key={i} style={{position: 'relative', height: 150}}>
        {ring < 1 ? <svg width={W} height={260} style={{position: 'absolute', left: 0, top: -58, overflow: 'visible'}}><ellipse cx={W / 2} cy={130} rx={160 + ring * 330} ry={40 + ring * 85} fill="none" stroke="#fff6d8" strokeWidth={13 * (1 - ring)} opacity={1 - ring} />{Array.from({length: 14}, (_, k) => { const a = k * .449 + i; const R = 170 + ring * 380; return <circle key={k} cx={W / 2 + Math.cos(a) * R} cy={130 + Math.sin(a) * R * .3} r={9 * (1 - ring) + 1} fill="#ffe9a8" opacity={1 - ring} />; })}</svg> : null}
        <span style={{display: 'inline-block', fontSize: size, lineHeight: '150px', letterSpacing: -3, color: c[0], transform: `scale(${b}) rotate(${(i ? 2.2 : -1.4) + Math.sin(t * 2.4 + i) * 1.1}deg)`, WebkitTextStroke: `16px ${i ? '#fff' : '#20222e'}`, paintOrder: 'stroke fill', textShadow: Array.from({length: 7}, (_, k) => `${-(k + 1) * .5}px ${(k + 1) * 3}px 0 ${c[1]}`).join(',')} as any}>{s}</span></div>; })}
  </div>;
};
const Bibel: React.FC<{t: number; p: number}> = ({t, p}) => {
  const pg = (t * .9) % 1, k = Math.cos(pg * Math.PI); const lines = (x: number, w: number, r?: boolean) => Array.from({length: 11}, (_, i) => <path key={i} d={`M${x + (r && i < 2 ? 46 : 0)},${-96 + i * 20} L${x + w - rnd(i + x) * 34},${-96 + i * 20}`} stroke="#4d3a33" strokeWidth={7} strokeDasharray={`${18 + rnd(i) * 20} 7 ${26 + rnd(i * 3) * 14} 7`} />);
  return <g transform={`translate(0,${Math.sin(t * 2.6) * 14}) rotate(${Math.sin(t * 1.7) * 3}) scale(${p})`}>
    <path d="M-214,-132 L-6,-120 L6,-120 L214,-132 L214,146 L6,152 L-6,152 L-214,146Z" fill="#17817f" stroke="#ffe3a0" strokeWidth={9} strokeLinejoin="round" />
    <path d="M-196,-128 Q-90,-142 0,-112 Q90,-142 196,-128 L196,126 Q90,112 0,136 Q-90,112 -196,126Z" fill="#fffaf0" stroke="#c79a4b" strokeWidth={4} /><path d="M0,-112 L0,136" stroke="#d9bd8b" strokeWidth={5} />
    {lines(-174, 150)}{lines(26, 150, true)}<rect x={26} y={-104} width={36} height={36} rx={5} fill="#d8413a" />
    <path d={`M0,-112 Q${k * 100},${-142 - (1 - Math.abs(k)) * 26} ${k * 192},${-126 - (1 - Math.abs(k)) * 20} L${k * 192},${124 - (1 - Math.abs(k)) * 20} Q${k * 100},${110 - (1 - Math.abs(k)) * 22} 0,136Z`} fill={k > 0 ? '#fff6e2' : '#f7e8c9'} stroke="#c79a4b" strokeWidth={3} />
    <path d="M30,140 L30,196 L43,182 L56,196 L56,138Z" fill="#d8413a" /></g>;
};
const Wecker: React.FC<{t: number}> = ({t}) => <g transform={`rotate(${Math.sin(t * 34) * 5})`}>
  {[-1, 1].map((s) => <g key={s}><path d={`M${s * 70},108 L${s * 104},160`} stroke="#7a2a1c" strokeWidth={22} strokeLinecap="round" /><path d={`M${s * 26},-150 A66,66 0 0 ${s > 0 ? 1 : 0} ${s * 132},-88Z`} fill="#f6c64e" stroke="#7a2a1c" strokeWidth={8} /></g>)}
  <circle r={138} fill="#e2513f" stroke="#ffeccb" strokeWidth={10} /><circle r={108} fill="#fffaf0" stroke="#7a2a1c" strokeWidth={8} />{Array.from({length: 12}, (_, i) => <path key={i} d="M0,-94 L0,-78" stroke="#2a1710" strokeWidth={i % 3 ? 6 : 11} transform={`rotate(${i * 30})`} />)}
  <path d="M0,10 L0,-54" stroke="#2a1710" strokeWidth={13} strokeLinecap="round" transform={`rotate(${t * 70})`} /><path d="M0,14 L0,-78" stroke="#e2513f" strokeWidth={8} strokeLinecap="round" transform={`rotate(${t * 620})`} /><circle r={11} fill="#2a1710" /></g>;
const Bubble: React.FC<{text: string; t: number; p: number}> = ({text, t, p}) => <div style={{display: 'inline-block', background: '#fffdf7', color: '#22202a', fontFamily: F, fontWeight: 800, fontSize: 50, padding: '18px 34px', borderRadius: 26, whiteSpace: 'nowrap', transform: `scale(${p}) rotate(${-3 + Math.sin(t * 3) * 1.5}deg)`, boxShadow: '0 12px 0 rgba(60,25,10,.35)'}}>{text}</div>;
const AppIcon: React.FC<{s: number}> = ({s}) => <svg width={s} height={s} viewBox="0 0 100 100"><defs><linearGradient id="ic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f86f5" /><stop offset="1" stopColor="#b7c7ff" /></linearGradient></defs><rect width={100} height={100} rx={24} fill="url(#ic)" /><path d="M0,78 Q30,58 52,74 Q74,88 100,66 L100,100 L0,100Z" fill="#fff" opacity={.45} clipPath="inset(0 round 24px)" /><path d="M50,20 L50,76 M33,38 L67,38" stroke="#fff" strokeWidth={9} strokeLinecap="round" /></svg>;

const Phone: React.FC<{ep: Ep; t: number; vi: number; inT: number; outT: number}> = ({ep, t, vi, inT, outT}) => {
  if (t < inT || t > outT + .4) return null;
  const V = ep.lines[vi], a = back((t - inT) / .5, 1.1), b = clamp((t - outT) / .36), y = (1 - a) * 1250 + b * b * 1500 + Math.sin(t * 2.1) * 7;
  const key = ep.story.wichtig.split(' ').map(norm); const vw = V.words.map((w) => norm(w.w)); let k0 = -1; for (let i = 0; i + key.length <= vw.length; i++) if (key.every((q, j) => q === vw[i + j])) k0 = i;
  const done = V.words.filter((w) => t >= w.s - .03).length; const nCh = V.words.reduce((s, w) => s + w.w.length + 1, 0); const sil = (w: string) => ep.story.trennung?.[w] ?? w, lang = Math.max(...V.words.flatMap((w) => sil(w.w).split('|')).map((x) => x.length + 1)); const fs = Math.min(372 / (lang * .56), nCh > 190 ? 33 : nCh > 130 ? 38 : nCh > 85 ? 43 : 52);
  const skin = '#f3b98b', c = ep.story.pulli, ink = '#6b3218', rim = '#ffeccb';
  const hand = (s: number) => <g transform={`translate(${540 + s * 262},1150) scale(${s},1)`}>
    <path d="M-52,60 L92,60 L330,900 L90,900Z" fill={c} stroke={rim} strokeWidth={26} strokeLinejoin="round" /><path d="M-52,60 L92,60 L330,900 L90,900Z" fill={c} stroke={ink} strokeWidth={7} strokeLinejoin="round" /><path d="M-52,60 L92,60 L330,900 L90,900Z" fill="url(#tissu)" /><path d="M-40,100 L103,100" stroke="rgba(90,30,15,.4)" strokeWidth={14} />
    <circle cx={18} cy={-4} r={92} fill={skin} stroke={rim} strokeWidth={24} /><circle cx={18} cy={-4} r={92} fill={skin} stroke={ink} strokeWidth={7} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-58} y={-158 + i * 45} width={74} height={50} rx={25} fill={skin} stroke={ink} strokeWidth={6} />)}
    <rect x={-60} y={-66} width={52} height={128} rx={26} fill={skin} stroke={ink} strokeWidth={6} transform={`rotate(${36 + Math.sin(t * 5) * 3})`} /></g>;
  return <AbsoluteFill>
    <AbsoluteFill style={{background: 'rgba(38,16,10,.5)', opacity: a * (1 - b)}} />
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${y}px) rotate(${Math.sin(t * 1.3) * .5}deg)`}}>
      <div style={{position: 'absolute', left: 292, top: 250, width: 496, height: 960, borderRadius: 74, background: '#15161f', boxShadow: '0 30px 70px rgba(20,5,0,.6), 0 0 0 5px #3b3d4c'}} />
      <div style={{position: 'absolute', left: 310, top: 268, width: 460, height: 924, borderRadius: 58, overflow: 'hidden', background: 'linear-gradient(180deg,#1f8f95 0%,#4fb3a4 38%,#ffc27c 78%,#f4875a 100%)'}}>
        <div style={{position: 'absolute', left: -90, right: -90, top: 640, height: 420, borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(255,240,190,.75),rgba(255,240,190,0))'}} />
        <div style={{position: 'absolute', top: 20, left: 165, width: 130, height: 34, borderRadius: 20, background: '#15161f'}} />
        <div style={{textAlign: 'center', fontFamily: F, color: '#fff', marginTop: 74}}><div style={{fontWeight: 800, fontSize: 112, lineHeight: 1, letterSpacing: -4}}>09:41</div><div style={{fontWeight: 600, fontSize: 31, marginTop: 6}}>{ep.story.datum}</div></div>
        <div style={{margin: '20px 20px', background: 'rgba(255,253,247,.97)', borderRadius: 30, padding: '20px 24px 20px', fontFamily: "'Lora', serif", boxShadow: '0 10px 26px rgba(20,40,40,.25)'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: F, fontWeight: 800, fontSize: 23, color: '#17706f', marginBottom: 12}}>{ep.story.app ? <><AppIcon s={40} />{ep.story.app} · Bibelvers</> : <><svg width={44} height={34} viewBox="0 0 44 34"><path d="M22,6 Q12,-1 2,4 L2,29 Q12,25 22,32 Q32,25 42,29 L42,4 Q32,-1 22,6Z" fill="#fff8ea" stroke="#17706f" strokeWidth={3.4} strokeLinejoin="round" /><path d="M22,6 L22,31" stroke="#17706f" strokeWidth={3} /></svg>{ep.story.sprache === 'fr' ? 'Verset du jour' : 'Bibelvers'}</>}</div>
          <div style={{fontWeight: 700, fontSize: fs, lineHeight: 1.24}}>{V.words.map((w, i) => { const isK = k0 >= 0 && i >= k0 && i < k0 + key.length, on = i < done; return <span key={i} style={{color: on ? (isK ? '#0c8f55' : '#1f2d63') : '#b9b4ad', background: on && isK ? 'rgba(80,225,160,.22)' : 'none'}}>{i ? ' ' : ep.story.sprache === 'fr' ? '«\u00A0' : '„'}{sil(w.w).replace('|', '\u00AD')}{i === V.words.length - 1 ? (ep.story.sprache === 'fr' ? '\u00A0»' : '“') : ''}</span>; })}</div>
          <div style={{fontFamily: F, fontWeight: 800, fontSize: 26, color: '#d5603a', marginTop: 12}}>{ep.story.stelle}</div>
        </div>
      </div>
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>{hand(-1)}{hand(1)}</svg>
    </div>
  </AbsoluteFill>;
};

export const JesusEpisode: React.FC<{ep: Ep}> = ({ep}) => {
  const f = useCurrentFrame(), t = f / 30; const {cam, tr, vi, a2} = React.useMemo(() => plan(ep), [ep]); const c = camAt(cam, t), L = ep.lines;
  const li = Math.max(0, L.findIndex((l, i) => t < (L[i + 1]?.start ?? 1e9) - .06)), l = L[li]; const talk = t < l.end + .05 ? talkOf(ep.amp[f] ?? 0) : 0, sm = talkOf(((ep.amp[f - 1] ?? 0) + (ep.amp[f] ?? 0) + (ep.amp[f + 1] ?? 0)) / 3);
  const mTalk = l.who === 'M', jTalk = l.who === 'J'; const last = L.length - 1;
  const M = ep.story.stimmung ?? {}; // humeur de la réplique ; celui qui écoute compatit
  const sad = M[li] === 'traurig' || (li + 1 < L.length && l.who === 'J' && M[li + 1] === 'traurig' && li < 3);
  const mood: Mood = mTalk ? (M[li] ?? (li === vi + 1 ? 'staunen' : 'normal')) : li === last ? 'froh' : sad ? 'traurig' : 'normal';
  const jm: Mood = sad ? 'traurig' : jTalk && M[li] ? M[li] : li === last || li === a2 ? 'froh' : 'normal';
  const u = tr.map((x) => t - x).find((x) => x > 0 && x < 1) ?? -1, hop = u > 0 ? -Math.sin(clamp(u / .5) * Math.PI) * 55 : 0; // les persos sautent quand le décor change
  // gestes : bras qui ponctue chaque mot fort
  const gest = (on: boolean, s: number) => (on ? Math.sin(t * 4.3 + s) * 11 + sm * 16 : Math.sin(t * 1.7 + s) * 3);
  const wt = (e: Extra) => { const ws = L[e.zeile].words.filter((w) => norm(w.w) === norm(e.wort)); return (ws[(e.n ?? 1) - 1] ?? L[e.zeile].words[0]).s - .06; };
  const EX = (ep.story.extras ?? []).map((e) => { const s = wt(e), q = e.typ === 'hundhimmel' ? 0 : clamp((t - Math.min(s + e.bis, ...(ep.story.extras ?? []).filter((o) => o !== e && (o.x ?? 540) === (e.x ?? 540) && wt(o) > s + .2).map((o) => wt(o) - .16), e.bleibt ? 1e9 : (L[e.zeile + 1]?.start ?? 1e9) - .3)) / .22); return {...e, s0: s, p: t < s ? 0 : back((t - s) / .34, 2) * (1 - q)}; }).filter((e) => e.p > 0);
  const vb = vi - 2, bs = L[vb].words[1]?.s ?? L[vb].start, be = L[a2].start - .17, bp = t < bs || t > be ? 0 : back((t - bs) / .4, 1.5) * (1 - clamp((t - be + .2) / .2));
  const zw = L[vb].words.find((w) => /zeit|temps/i.test(w.w))?.s ?? L[vb].end - .8, zp = t < zw - .1 || t > be ? 0 : back((t - zw + .1) / .36, 1.4) * (1 - clamp((t - be + .2) / .2));
  const app = (ep.story.app && L[a2].words.find((w) => norm(w.w) === norm(ep.story.app!))?.s) || 1e9, lw = L[a2].words, inT = lw[lw.length - 2].s - .12, outT = L[vi].end + .1; const ap = t < app - .05 || t > inT + .1 ? 0 : back((t - app + .05) / .34, 1.9) * (1 - clamp((t - inT + .08) / .18));
  const snow = (ep.story.schnee ?? []).includes(ep.story.sets[tr.filter((x) => t >= x + .45).length]);
  const CY = 735; // point fixe du zoom sur les personnages
  const world = `translate(${W / 2},${CY}) scale(${c.z}) translate(${-c.x},${-CY})`;
  const feet = .775 * H, S = .98; const headM = feet - 760;
  const has = (k: string) => EX.find((e) => e.typ === k);
  const g = has('gedanke'), fo = has('foto'), bl = has('blase'), hh = has('hundhimmel');
  return <AbsoluteFill style={{background: '#f0c98a', overflow: 'hidden'}}>
    <SetView ep={ep} t={t} tr={tr} c={c} />
    {/* lumière dorée + rayons */}
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#ffd58c,#ffb978)', mixBlendMode: 'soft-light', opacity: .75}} />
    <svg width={W} height={H} style={{position: 'absolute'}}><defs><linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3c4" stopOpacity={.42} /><stop offset="1" stopColor="#fff3c4" stopOpacity={0} /></linearGradient><radialGradient id="glow"><stop offset="0" stopColor="#fff4b0" stopOpacity={.95} /><stop offset=".5" stopColor="#ffe069" stopOpacity={.5} /><stop offset="1" stopColor="#ffd84a" stopOpacity={0} /></radialGradient></defs>
      {[0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 330},-60 L${230 + i * 330},-60 L${i * 330 - 60 + Math.sin(t * .5 + i) * 60},1300 L${i * 330 - 300 + Math.sin(t * .5 + i) * 60},1300Z`} fill="url(#ray)" opacity={.45 + .2 * Math.sin(t * .9 + i * 2)} />)}
      {li === last ? <circle cx={W * .52} cy={760} r={900} fill="url(#glow)" opacity={.55 * ease((t - l.start) / .7)} /> : null}</svg>
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <Defs /><HaloDefs />
      <g transform={world}>
        {bp ? <circle cx={-PX} cy={headM - 230} r={480} fill="url(#glow)" opacity={bp * .95} /> : null}
        {[-PX, PX].filter((x) => x > 0 || t < inT + .2 || t > outT).map((x) => <ellipse key={x} cx={W / 2 + x - W / 2} cy={feet - 8} rx={170 + hop * .8} ry={26} fill="#3a1608" opacity={.36} />)}
        <g transform={`translate(${PX},${feet + hop}) scale(${S * (1 - Math.min(0, hop) * -.0003)},${S * (1 + Math.sin(t * 2.2 + 1) * .006)})`}><Jesus t={t} seed={2} talk={jTalk ? talk : 0} mood={jm} lookX={jTalk && li !== a2 ? -.55 : li === a2 ? -.35 : -.8} lookY={hh ? -.55 : .1} armL={jTalk ? 62 + gest(true, 0) : 16 + gest(false, 0)} armR={(jTalk ? -14 : -9) - gest(jTalk, 2) * .5 - (hh ? 26 : 0)} tilt={Math.sin(t * 1.9) * 2.2 + (jTalk ? sm * -3 : 0) - (hh ? 4 : 0)} bob={Math.sin(t * 2.3 + 1) * 4 - (jTalk ? sm * 9 : 0)} /></g>
        <g display={t > inT + .2 && t < outT ? 'none' : undefined} transform={`translate(${-PX},${feet + hop}) scale(${S},${S * (1 + Math.sin(t * 2.4) * .006)})`}><Jonas c={ep.story.pulli} t={t} seed={1} talk={mTalk ? talk : 0} mood={mood} lookX={bp ? .15 : zp ? .7 : mTalk ? .55 : .85} muetze={ep.story.muetze} lookY={hh ? -.6 : bp && !zp ? -.75 : mood === 'traurig' ? .45 : 0} armL={(mTalk ? 15 : 9) + gest(mTalk, 3) * .5} armR={mTalk ? -58 - gest(true, 0) : -14 - gest(false, 1)} tilt={Math.sin(t * 2.1 + 2) * 2.4 + (mTalk ? sm * 3 : 0) + (mood === 'traurig' ? 4 : 0)} bob={Math.sin(t * 2.4) * 4 - (mTalk ? sm * 9 : 0)} /></g>
        {/* objets dont on parle */}
        {g ? <g transform={`translate(0,${feet - 215 - 70 * ease((t - g.s0) / 1.6) + Math.sin(t * 3.2) * 12}) scale(${g.p * .66})`}><circle cy={-190} r={330} fill="url(#glow)" opacity={.9} /><Hund t={t} ange /></g> : null}
        {hh ? <g transform={`translate(35,${lerp(feet - 1250, feet - 800, out((t - hh.s0) / .9)) + Math.sin(t * 3.2) * 13}) scale(${hh.p * .84})`}><circle cy={-190} r={330} fill="url(#glow)" opacity={.8} /><Hund t={t} ange /></g> : null}
      </g>
        {fo ? <g transform={`translate(540,365) rotate(${-6 + Math.sin(t * 2.2) * 3}) scale(${fo.p * 1.12})`}><rect x={-190} y={-225} width={380} height={440} rx={14} fill="#fffaf0" stroke="#6b3218" strokeWidth={7} /><rect x={-160} y={-195} width={320} height={310} fill="#7cc7c0" stroke="#6b3218" strokeWidth={5} /><path d="M-157,60 Q-60,20 157,64 L157,112 L-157,112Z" fill="#8fae4a" /><g transform="translate(0,108) scale(.68)"><Hund t={t} /></g><text x={0} y={180} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={48} fill="#c8432f">{fo.text}</text></g> : null}
        {EX.filter((e) => ITEMS.includes(e.typ)).map((e, i) => <g key={i} transform={`translate(${e.x ?? 540},${(e.y ?? 365) + Math.sin(t * 2.4 + i) * 9}) rotate(${Math.sin(t * 2 + i * 2) * 2.4}) scale(${e.p * (e.s ?? 1.1)})`}><Item typ={e.typ} text={e.text} t={t} u={t - e.s0} amp={talk} pulli={ep.story.pulli} /></g>)}
        {bp ? <g transform={`translate(545,365)`}><Bibel t={t} p={bp * 1.25} /></g> : null}
        {zp ? <g transform={`translate(${905 + (1 - zp) * 420},770) scale(1.02)`}><Wecker t={t} /></g> : null}
      {/* neige (dehors) ou poussière dorée */}
      {snow ? Array.from({length: 70}, (_, i) => { const v = .07 + rnd(i + 9) * .1, y = (rnd(i) + t * v) % 1.06, x = rnd(i + 50) + Math.sin(t * .8 + i) * .025; return <circle key={'s' + i} cx={x * W} cy={y * H - 40} r={3 + rnd(i + 3) * 7} fill="#fff" opacity={.5 + .4 * rnd(i + 7)} />; }) : null}
      {Array.from({length: 26}, (_, i) => { const y = ((rnd(i) * 1.2 - t * (.015 + rnd(i + 9) * .03)) % 1.2 + 1.2) % 1.2, x = rnd(i + 50) + Math.sin(t * .7 + i) * .02; return <circle key={i} cx={x * W} cy={y * H} r={2.5 + rnd(i + 3) * 4.5} fill="#fff1b8" opacity={.25 + .5 * Math.abs(Math.sin(t * 1.3 + i))} />; })}
    </svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 78% 68% at 50% 47%,rgba(0,0,0,0) 58%,rgba(70,22,6,.5) 100%)'}} />
    {bl ? <div style={{position: 'absolute', top: bl.y ?? 500, left: 0, right: 0, textAlign: 'center'}}><Bubble text={bl.text ?? ''} t={t} p={bl.p} /></div> : null}
    {ap ? <div style={{position: 'absolute', top: 330, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><div style={{display: 'flex', alignItems: 'center', gap: 26, background: '#fffdf9', borderRadius: 34, padding: '24px 48px 24px 28px', transform: `scale(${ap}) rotate(${Math.sin(t * 2) * .8}deg)`, boxShadow: '0 16px 40px rgba(60,20,0,.4)', fontFamily: F}}><AppIcon s={118} /><div><div style={{fontWeight: 800, fontSize: 56, color: '#1b1c28', lineHeight: 1.1}}>{ep.story.app}</div><div style={{fontWeight: 600, fontSize: 31, color: '#7b7a86'}}>Bibelverse · App</div></div></div></div> : null}
    <Phone ep={ep} t={t} vi={vi} inT={inT} outT={outT} />
    <Title ep={ep} t={t} /><Captions ep={ep} t={t} vi={vi} />
    <Audio src={staticFile(`jesus/jobs/${ep.name}/voix.wav`)} />
    <Audio src={staticFile('jesus/sfx/musik_lang.mp3')} volume={(fr) => (ep.story.musik ?? .4) * clamp((ep.duration * 30 - fr) / 14)} />
    {([[.03, 'whoosh_2', .22], [.75, 'pop_1', .3], [Math.min(1.35, L[0].end - .6), 'pop_2', .34], ...tr.flatMap((x) => [[x, 'whoosh_1', .34], [x + .62, 'thud_1', .3]]), [bs, 'sparkle_1', .22], [zw - .1, 'tick_1', .4], [app - .05, 'pop_3', .34], [inT, 'whoosh_3', .3], [outT, 'whoosh_2', .24],
      ...(ep.story.extras ?? []).map((e) => [wt(e), e.typ === 'hundhimmel' ? 'sparkle_1' : 'pop_1', .3])] as [number, string, number][]).map(([s, n, v], i) => <Sequence key={i} from={Math.max(0, Math.round(s * 30))} durationInFrames={60}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>)}
  </AbsoluteFill>;
};
