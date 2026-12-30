import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {BG, FONT, HI, INK, TAG} from './theme';
import {DINGE} from './Dinge';
import {S, setLang} from './sprachen.mjs';
import {Grund2, Stil2, Untertitel2} from './Stil2';
const FPS = 30, clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const pop = (t: number, at: number) => t < at ? 0 : spring({frame: (t - at) * FPS, fps: FPS, config: {damping: 11, stiffness: 190, mass: .6}});
const step = (v: any, t: number, d: any) => { if (!Array.isArray(v)) return v ?? d; let r = v[0][0]; for (const [x, at] of v) if (at === undefined || t >= at) r = x; return r; };

const Pill: React.FC<{text: string; bg: string; fg: string; size: number; x: number; y: number; rot?: number; s?: number; max?: number; frei?: boolean}> = ({text, bg, fg, size, x, y, rot = 0, s = 1, max = 1000, frei}) => {
  const f = Math.min(size, (max - 60) / (text.length * .66));
  const half = (text.length * f * .68 + f * .84) / 2 + 40; if (!frei) x = half * 2 > 1080 ? 540 : Math.min(1080 - half, Math.max(half, x)); // jamais coupé au bord
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: bg, color: fg, border: `7px solid ${INK}`, borderRadius: 20, boxShadow: `6px 8px 0 ${INK}`, padding: `${f * .1}px ${f * .42}px`, fontFamily: FONT, fontWeight: 800, fontSize: f, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{text}</div>;
};
const Grund: React.FC<{bg: string; t: number}> = ({bg, t}) => { const [a, b] = BG[bg], w = bg === 'sonne' || bg === 'limette' ? .85 : .6;
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,.38), rgba(255,255,255,0) 46%), linear-gradient(${a}, ${b})`}}>
    <svg width={1080} height={1920}>{Array.from({length: 26}, (_, i) => { const x = (i * 397) % 1080, y = 1920 - ((i * 613 + t * (26 + (i % 4) * 14)) % 1960), k = i % 3; return <g key={i} transform={`translate(${x + Math.sin(t + i) * 12} ${y})`} opacity={w * (.5 + .5 * Math.sin(t * 2 + i))}>{k ? <path d="M-13 0 H13 M0 -13 V13" stroke="#fff" strokeWidth={4} /> : <circle r={6} fill="none" stroke="#fff" strokeWidth={4} />}</g>; })}</svg></AbsoluteFill>; };

// Roulette : positions par case, mouvement saccadé case par case (mesuré sur les vidéos de référence)
export const radPos = (t: number, cross: number[], n: number) => { let p = 0; for (let i = 0; i < cross.length; i++) { const c = cross[i], next = cross[i + 1] ?? c + .6, d = Math.min(.24, (next - c) * .9); if (t >= c) p = i + Easing.out(Easing.cubic)(Math.min(1, (t - c) / d)); } return p; };
const Rad: React.FC<{t: number; frage: string; rad: string[][]; pos: number; target: number; lock?: number; treffer?: string; neu?: boolean}> = ({t, frage, rad, pos, lock, treffer, neu}) => {
  const L = rad.length, on = lock !== undefined && t >= lock, k = on ? pop(t, lock!) : 0, base = Math.floor(pos);
  const cells = [-2, -1, 0, 1, 2, 3].map((d) => { const c = base + d; return {c, x: 540 + (c - pos) * 409, i: ((c % L) + L) % L}; });
  const br = on && !neu ? '#F0364F' : INK, j = on ? 14 * (1 - k) : 0;
  return <AbsoluteFill><svg width={1080} height={1920}>
    <defs><linearGradient id="kegel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity=".45" /></linearGradient></defs>
    {cells.map(({c, x, i}) => { const near = Math.max(0, 1 - Math.abs(x - 540) / 300), mine = on && Math.abs(x - 540) < 60; const Ic = DINGE[rad[i][0]];
      return <g key={c} transform={`translate(${x} 0)`} opacity={on && !mine ? .38 : 1}><rect x={-32} y={582} width={64} height={18} rx={9} fill={INK} />
        <path d="M-42 602 H42 L182 1068 Q0 1140 -182 1068 Z" fill="url(#kegel)" opacity={.18 + .82 * near} />
        <g transform={`translate(0 ${895 + Math.sin(t * 4 + c) * 5}) scale(${(1.02 + near * .12 + (mine ? .12 + .05 * Math.sin(t * 9) : 0)) * (mine ? .8 + .2 * k : 1)})`}><Ic t={t} /></g></g>; })}
    <path d={`M${334 - j} 662 V${596 - j} H${400 - j} M${680 + j} ${596 - j} H${746 + j} V662 M${746 + j} 1120 V${1182 + j} H${680 + j} M${400 - j} ${1182 + j} H${334 - j} V1120`} fill="none" stroke={br} strokeWidth={neu ? 26 : on ? 12 : 8} strokeLinecap={neu ? 'round' : undefined} strokeLinejoin={neu ? 'round' : undefined} />{neu && <path d={`M${334 - j} 662 V${596 - j} H${400 - j} M${680 + j} ${596 - j} H${746 + j} V662 M${746 + j} 1120 V${1182 + j} H${680 + j} M${400 - j} ${1182 + j} H${334 - j} V1120`} fill="none" stroke={on ? '#F0364F' : '#FFD43B'} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />}</svg>
    {cells.map(({c, x, i}) => { const mine = on && Math.abs(x - 540) < 60; return <div key={c} style={{opacity: on && !mine ? .4 : 1}}><Pill text={rad[i][1]} bg={mine ? (neu ? '#FFD43B' : HI) : neu && Math.abs(x - 540) < 200 ? '#FFD43B' : '#fff'} fg={INK} size={neu ? 36 : 32} x={x} y={668} max={330} frei /></div>; })}
    <Pill text={frage} bg="#fff" fg={INK} size={54} x={540} y={468} max={960} s={1 + .012 * Math.sin(t * 5)} />
    {on && treffer && <Pill text={treffer} bg={TAG.red.bg} fg="#fff" size={86} x={540} y={1318} rot={4} s={k * (1 + .02 * Math.sin(t * 8))} max={860} />}
  </AbsoluteFill>;
};
const Uhr: React.FC<{h: number; h0: number; h1: number; t: number}> = ({h, h0, h1, t}) => { const q = (h - h0) / (h1 - h0), x = 176 + 26 + 676 * q, abend = h >= 18 && h < 30, m = Math.floor((h % 1) * 60);
  const col = h < 12 ? '#FFB74A' : h < 18 ? '#5FA8F8' : abend ? '#7B5BE0' : '#FFB74A';
  return <AbsoluteFill><svg width={1080} height={560}><rect x={176} y={356} width={728} height={56} rx={28} fill={INK} transform="translate(5 8)" /><rect x={176} y={350} width={728} height={56} rx={28} fill="#fff" stroke={INK} strokeWidth={8} /><rect x={186} y={360} width={Math.max(36, x - 186)} height={36} rx={18} fill={col} />
    <g transform={`translate(${x} 378) rotate(${t * 40})`}>{!abend && Array.from({length: 8}, (_, i) => <path key={i} transform={`rotate(${i * 45})`} d="M32 0 H43" stroke={INK} strokeWidth={6} strokeLinecap="round" />)}</g>
    <g transform={`translate(${x} 378)`}>{abend ? <path d="M6 -30 A30 30 0 1 0 30 12 A24 24 0 0 1 6 -30 Z" fill="#FFF3B8" stroke={INK} strokeWidth={7} strokeLinejoin="round" /> : <circle r={23} fill="#FFD43B" stroke={INK} strokeWidth={7} />}</g></svg>
    <div style={{position: 'absolute', left: 540, top: 478, transform: 'translate(-50%,-50%)', background: INK, color: HI, borderRadius: 20, padding: '6px 34px', fontFamily: FONT, fontWeight: 800, fontSize: 58, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{S.uhr(Math.floor(h) % 24, String(m).padStart(2, '0'))[0]}<span style={{fontSize: 40}}>{S.uhr(0, '')[1] && ` ${S.uhr(0, '')[1]}`}</span></div></AbsoluteFill>; };
export const Szene: React.FC<{sz: any; t: number; Tag?: React.FC<any>; sticker?: boolean}> = ({sz, t, Tag = Pill, sticker}) => { const u = t - sz.t0, D = sz.t1 - sz.t0;
  const zoom = 1 + .05 * u / D, out = sz.raus !== undefined ? Math.max(0, t - sz.raus - .15) : 0;
  return <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '540px 980px'}}><svg width={1080} height={1920}>{sticker && <filter id="stk" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse"><feGaussianBlur in="SourceAlpha" stdDeviation="7" /><feComponentTransfer result="r"><feFuncA type="linear" slope="14" intercept="-1" /></feComponentTransfer><feFlood floodColor="#fff" /><feComposite in2="r" operator="in" result="w" /><feOffset in="r" dy="13" result="o" /><feFlood floodColor="#2A1546" floodOpacity=".26" /><feComposite in2="o" operator="in" result="s" /><feMerge><feMergeNode in="s" /><feMergeNode in="w" /><feMergeNode in="SourceGraphic" /></feMerge></filter>}<g filter={sticker ? 'url(#stk)' : undefined}>{sz.dinge.map((d: any, i: number) => { const at = d.ab ?? sz.t0 - .06 + i * .1, k = d.fest ? 1 : pop(t, at); if (!k) return null; const El = DINGE[d.el];
      const p: any = {...d}; for (const key of ['q', 'grow', 'riss', 'knubbel', 'sabber', 'schaum', 'herz', 'zitter']) if (Array.isArray(d[key])) p[key] = interpolate(t, d[key], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
      p.mood = step(d.mood, t, 'ok'); p.pose = step(d.pose, t, 'normal'); let rot = 0; if (d.kipp) { rot = d.kipp[0][0]; for (const [v, a] of d.kipp) if (a !== undefined && t >= a) rot += (v - rot) * Math.min(1, pop(t, a)); }
      delete p.x; delete p.y; delete p.s; const fall = out ? Math.pow(Math.max(0, out - i * .1), 2) * 2600 : 0;
      return <g key={i} transform={`translate(${d.x} ${d.y + fall + (d.fest ? 0 : Math.sin(t * 1.9 + i * 2) * 7)}) rotate(${rot}) scale(${(d.s ?? 1) * k})`}><El {...p} t={t} /></g>; })}</g></svg>
    {sz.tags.map((g: any, i: number) => { const k = pop(t, g.ab); return k ? <Tag key={i} text={g.text} {...TAG[g.farbe]} size={g.gross ? 74 : 50} x={g.x} y={Math.min(g.y, g.gross ? 1368 : 1392)} rot={(i % 2 ? -3.5 : 3) + Math.sin(t * 2.4 + i) * 1.1} s={k} max={g.gross ? 800 : 620} /> : null; })}</AbsoluteFill>; };
const Caption: React.FC<{caps: any[]; t: number}> = ({caps, t}) => { const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return null; const n = c.words.map((w: any) => w.w).join(' ').length, f = Math.min(66, 860 / (n * .69)), k = Math.min(1, .86 + (t - c.s) * 2);
  let act = 0; c.words.forEach((w: any, i: number) => { if (t >= w.s) act = i; });
  return <div style={{position: 'absolute', left: 540, top: 1530, transform: `translate(-50%,-50%) scale(${k})`, background: INK, borderRadius: 22, boxShadow: '5px 9px 0 rgba(20,8,40,.55)', padding: '12px 36px', fontFamily: FONT, fontWeight: 800, fontSize: f, lineHeight: 1.3, color: '#fff', whiteSpace: 'nowrap'}}>{c.words.map((w: any, i: number) => <span key={i} style={{color: i === act ? HI : '#fff'}}>{i ? ' ' : ''}{w.w.toUpperCase()}</span>)}</div>; };

export const Roulette: React.FC<{job: any}> = ({job}) => { const t = useCurrentFrame() / FPS; if (!job) return null; setLang(job.lang); const neu = job.stil === 3, Gr = neu ? Grund2 : Grund; if (job.stil === 2) return <AbsoluteFill><Stil2 job={job} t={t} />{job.audio && <Audio src={staticFile(job.audio)} />}</AbsoluteFill>;
  const L = job.rad.length, N = job.cross.length, ti = job.rad.findIndex((r: string[]) => r[1] === job.treffer); let body;
  if (t < job.tStart) body = <><Gr bg={job.bgStart} t={t} /><Rad neu={neu} t={t} frage={job.frage} rad={job.rad} pos={ti - N + L * 9 + radPos(t, job.cross, N)} target={ti} lock={job.tStop} treffer={job.trefferText ?? job.treffer} /><AbsoluteFill style={{background: '#fff', opacity: interpolate(t, [job.tStop, job.tStop + .06, job.tStop + .3], [0, .5, 0], clamp)}} />
    {t > job.t24 && t < job.t24 + 1.1 && <Pill text="24 H" bg={HI} fg={INK} size={62} x={540} y={1318} rot={3} s={pop(t, job.t24)} />}</>;
  else if (t >= job.tEnde) body = <><Gr bg={job.bgEnde} t={t} /><Rad neu={neu} t={t} frage={job.endFrage} rad={job.rad} pos={L * 9 + 1 + radPos(t, job.crossEnde, 0)} target={0} />{t > job.endTagAb && <Pill text={job.endTag} {...TAG.yellow} size={48} x={540} y={1330} rot={3} s={pop(t, job.endTagAb)} max={900} />}</>;
  else { const sz = job.szenen.find((s: any) => t < s.t1) ?? job.szenen.at(-1); const h = interpolate(t, [sz.t0, sz.t1], sz.uhr); body = <><Gr bg={sz.bg} t={t} /><Szene sz={sz} t={t} /><Uhr h={h} h0={job.szenen[0].uhr[0] - .2} h1={job.szenen.at(-1).uhr[1] > 24 ? Math.max(job.szenen[0].uhr[0] + 23.8, job.szenen.at(-1).uhr[1] + .1) : 24} t={t} /></>; }
  return <AbsoluteFill>{body}{neu ? <Untertitel2 caps={job.caps} t={t} font={FONT} /> : <Caption caps={job.caps} t={t} />}{job.audio && <Audio src={staticFile(job.audio)} />}</AbsoluteFill>; };
