// Style 2 de « 24h-Roulette » : la roulette est un personnage (Rouli), qui tourne au début puis sert d'horloge.
// Signature : grande roue ronde à visage, objets en autocollants (bord blanc), sol en colline, ouverture en rond.
import '@fontsource/baloo-2/800.css';
import React from 'react';
import {AbsoluteFill, interpolate, Easing} from 'remotion';
import {INK, TAG} from './theme';
import {DINGE} from './Dinge';
import {S} from './sprachen.mjs';
import {pop, radPos, Szene} from './Roulette';
const F2 = "'Baloo 2', 'Poppins', sans-serif", GELB = '#FFD43B', clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const O = {stroke: INK, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const BG2: Record<string, string> = {magenta: '#F2639F', lila: '#B9A0FF', pfirsich: '#FFB48C', mint: '#6EDDB6', himmel: '#7FCBFF', sonne: '#FFD766', rosa: '#FFA3C7', limette: '#B4E56C', blau: '#6292FF', koralle: '#FF8072', tuerkis: '#33C4CF', nacht: '#322D78'};
const FELD = ['#FF6B6B', '#FFD43B', '#4CC9F0', '#8B5CF0', '#5FD38D', '#FF9A3C', '#FF7DB8', '#3E8BF5', '#4DF2C2', '#C9A7FF'];
const pol = (r: number, a: number) => [r * Math.sin(a * Math.PI / 180), -r * Math.cos(a * Math.PI / 180)];

export const Pille2: React.FC<{text: string; bg: string; fg: string; size: number; x: number; y: number; rot?: number; s?: number; max?: number}> = ({text, bg, fg, size, x, y, rot = 0, s = 1, max = 1000}) => {
  if (bg === '#fff') { bg = INK; fg = '#fff'; } size *= 1.1; // bord blanc : une étiquette blanche devient foncée
  const f = Math.min(size, (max - 40) / (text.length * .58)), half = (text.length * f * .6 + f * .8) / 2 + 40; x = half * 2 > 1080 ? 540 : Math.min(1080 - half, Math.max(half, x));
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: bg, color: fg, border: '9px solid #fff', borderRadius: 26, boxShadow: '0 10px 0 rgba(42,21,70,.28)', padding: `${f * .1}px ${f * .4}px 0`, fontFamily: F2, fontWeight: 800, fontSize: f, lineHeight: 1.2, whiteSpace: 'nowrap'}}>{text}</div>;
};
export const Grund2: React.FC<{bg: string; t: number}> = ({bg, t}) => <AbsoluteFill style={{background: BG2[bg]}}><svg width={1080} height={1920}>
  <defs><pattern id="pkt" width={120} height={120} patternUnits="userSpaceOnUse" patternTransform={`translate(${t * 26} ${t * 26}) rotate(18)`}><circle cx={30} cy={30} r={17} fill="#fff" /><circle cx={90} cy={90} r={17} fill="#fff" /></pattern></defs>
  <rect width={1080} height={1920} fill="url(#pkt)" opacity={bg === 'nacht' ? .06 : .17} /><circle cx={540} cy={960} r={520} fill="#fff" opacity={bg === 'nacht' ? .09 : .2} />
  <ellipse cx={540} cy={2060} rx={1250} ry={720} fill={INK} opacity={bg === 'nacht' ? .42 : .17} /></svg></AbsoluteFill>;

type Laune = 'dreh' | 'treffer' | 'ok' | 'muede' | 'froh';
// Le visage de Rouli (rayon 100)
const Gesicht: React.FC<{t: number; laune: Laune; blick?: number[]}> = ({t, laune, blick = [0, 0]}) => { const blink = laune === 'ok' && t % 2.9 < .13;
  return <g><circle r={100} fill="#FFF6E0" {...O} strokeWidth={10} />{[-62, 62].map((x) => <ellipse key={x} cx={x} cy={24} rx={17} ry={11} fill="#FF8FA3" opacity={.75} />)}
    {[-34, 34].map((x) => laune === 'froh' || blink ? <path key={x} d={blink ? `M${x - 18} -12 H${x + 18}` : `M${x - 20} -6 Q${x} -38 ${x + 20} -6`} fill="none" {...O} strokeWidth={10} /> : <g key={x} transform={`translate(${x} -14)`}><ellipse rx={27} ry={laune === 'treffer' ? 34 : 30} fill="#fff" {...O} strokeWidth={8} />
      {laune === 'dreh' ? <path transform={`rotate(${t * 620 * Math.sign(x)})`} d="M0 0 Q8 -8 0 -13 Q-15 -12 -14 2 Q-10 18 6 16 Q18 10 17 -4" fill="none" stroke="#8B5CF0" strokeWidth={7} strokeLinecap="round" /> : laune === 'treffer' ? <path transform={`scale(${1 + .12 * Math.sin(t * 14)})`} d="M0 -21 L6 -7 L21 -6 L10 5 L13 20 L0 12 L-13 20 L-10 5 L-21 -6 L-6 -7 Z" fill={GELB} stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : <g transform={`translate(${blick[0]} ${blick[1]})`}><circle r={14} fill={INK} /><circle cx={5} cy={-5} r={5} fill="#fff" /></g>}
      {laune === 'muede' && <path d="M-27 -2 A27 30 0 0 1 27 -2 Z" fill="#FFE3B0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />}</g>)}
    {laune === 'dreh' ? <ellipse cy={48} rx={19} ry={15 + 5 * Math.sin(t * 16)} fill="#B3264B" {...O} strokeWidth={8} /> : laune === 'muede' ? <path d="M-14 50 H14" {...O} strokeWidth={9} /> : laune === 'ok' ? <path d="M-24 40 Q0 62 24 40" fill="none" {...O} strokeWidth={9} /> : <path d="M-42 34 Q0 46 42 34 Q36 80 0 80 Q-36 80 -42 34 Z" fill="#B3264B" {...O} strokeWidth={8} />}</g>; };

// La grande roue : même rythme (cran par cran) que la roulette d'origine, l'aiguille saute à chaque cran
const Rad2: React.FC<{t: number; frage: string; rad: string[][]; pos: number; cross: number[]; lock?: number; treffer?: string}> = ({t, frage, rad, pos, cross, lock, treffer}) => {
  const L = rad.length, W = 360 / L, R = 432, on = lock !== undefined && t >= lock, k = on ? pop(t, lock!) : 0, akt = ((Math.round(pos) % L) + L) % L;
  const letzter = cross.filter((c) => c <= t).at(-1) ?? -1, zack = Math.exp(-(t - letzter) * 13), auf = Math.min(1, .82 + pop(t, -.12) * .18);
  const wackel = on ? Math.sin((t - lock!) * 34) * 9 * Math.exp(-(t - lock!) * 6) : 0;
  return <AbsoluteFill><svg width={1080} height={1920}><g transform={`translate(${540 + wackel} 905) scale(${auf + .05 * k})`}>
    {[-1, 1].map((s) => <g key={s}><path d={`M${s * 170} 360 L${s * 200} 520`} stroke={INK} strokeWidth={56} strokeLinecap="round" /><path d={`M${s * 170} 360 L${s * 200} 520`} stroke="#FF6B6B" strokeWidth={36} strokeLinecap="round" /><path d={`M${s * 200 - 74} 566 Q${s * 200 - 74} 500 ${s * 200} 500 Q${s * 200 + 74} 500 ${s * 200 + 74} 566 Z`} fill="#fff" {...O} strokeWidth={12} strokeLinejoin="round" /></g>)}
    <circle r={R + 44} fill="#fff" /><circle r={R + 30} fill={INK} /><circle r={R + 18} fill="#FF6B6B" />
    {Array.from({length: 24}, (_, i) => { const [x, y] = pol(R + 9, i * 15), an = on ? Math.sin(t * 22) > 0 : (i + Math.floor(t * 9)) % 3 === 0; return <circle key={i} cx={x} cy={y} r={13} fill={an ? '#FFF3B8' : '#FFB02E'} stroke={INK} strokeWidth={5} />; })}
    <g transform={`rotate(${-pos * W})`}>{rad.map(([ic], i) => { const a = i * W, [x0, y0] = pol(R - 8, a - W / 2), [x1, y1] = pol(R - 8, a + W / 2), [ix, iy] = pol(292, a), Ic = DINGE[ic], mein = on && i === akt;
      return <g key={i}><path d={`M0 0 L${x0} ${y0} A${R - 8} ${R - 8} 0 0 1 ${x1} ${y1} Z`} fill={FELD[i % FELD.length]} {...O} /><g transform={`translate(${ix} ${iy}) rotate(${a}) scale(${mein ? .8 + .2 * k : .8 * Math.min(1, 9.5 / L)})`}><Ic t={t} /></g>{on && !mein && <path d={`M0 0 L${x0} ${y0} A${R - 8} ${R - 8} 0 0 1 ${x1} ${y1} Z`} fill={INK} opacity={.55 * Math.min(1, k)} />}</g>; })}</g>
    <g transform={`scale(${1.5 + .1 * k})`}><Gesicht t={t} laune={on ? 'treffer' : 'dreh'} /></g>
    <g transform={`translate(0 ${-R - 52}) rotate(${-26 * zack})`}><path d="M-46 -40 Q0 -76 46 -40 L0 84 Z" fill={GELB} stroke="#fff" strokeWidth={34} strokeLinejoin="round" /><path d="M-46 -40 Q0 -76 46 -40 L0 84 Z" fill={GELB} {...O} strokeWidth={13} /><circle cy={-26} r={13} fill={INK} /></g>
  </g></svg>
    <Pille2 text={frage} bg="#8B5CF0" fg="#fff" size={56} x={540} y={272} max={960} rot={Math.sin(t * 3) * 1.2} />
    {on && treffer ? <Pille2 text={treffer} bg={TAG.red.bg} fg="#fff" size={96} x={540} y={1356} rot={-3} s={k * (1 + .02 * Math.sin(t * 8))} max={900} /> : <Pille2 text={rad[akt][1]} bg="#fff" fg="#fff" size={60} x={540} y={1380} s={1 + .1 * zack} max={760} />}
  </AbsoluteFill>; };

// Horloge : petite Rouli, le bord se remplit sur la journée, le visage suit l'heure
const Uhr2: React.FC<{h: number; h0: number; h1: number; t: number; ende: boolean}> = ({h, h0, h1, t, ende}) => { const q = Math.min(.9999, Math.max(.0001, (h - h0) / (h1 - h0))), m = Math.floor((h % 1) * 60), nacht = h >= 20 && h < 30.5, R = 104;
  const [x, y] = pol(R, q * 360), txt = S.uhr(Math.floor(h) % 24, String(m).padStart(2, '0')), col = nacht ? '#8B5CF0' : h >= 12 && h < 20 ? '#3E8BF5' : '#FF9A3C';
  return <AbsoluteFill><svg width={1080} height={560}><g transform={`translate(296 392) rotate(${Math.sin(t * 2.2) * 5}) translate(0 ${-Math.abs(Math.sin(t * 2.2)) * 8})`}>
    <circle r={R + 30} fill="#fff" /><circle r={R} fill="none" stroke={INK} strokeWidth={44} /><circle r={R} fill="none" stroke="#fff" strokeWidth={26} /><path d={`M0 ${-R} A${R} ${R} 0 ${q > .5 ? 1 : 0} 1 ${x} ${y}`} fill="none" stroke={col} strokeWidth={26} />
    {Array.from({length: 12}, (_, i) => { const [a, b] = pol(R, i * 30); return <circle key={i} cx={a} cy={b} r={4} fill={INK} opacity={.55} />; })}
    <g transform="scale(.84)"><Gesicht t={t} laune={ende ? 'froh' : nacht && h % 24 < 23.9 && (h >= 22 || h < 20) ? 'muede' : 'ok'} blick={[7, 9]} /></g>
    <g transform={`translate(${x} ${y})`}>{nacht ? <path d="M6 -30 A30 30 0 1 0 30 12 A24 24 0 0 1 6 -30 Z" fill="#FFF3B8" stroke={INK} strokeWidth={8} strokeLinejoin="round" /> : <circle r={24} fill={GELB} stroke={INK} strokeWidth={8} />}</g></g></svg>
    <div style={{position: 'absolute', left: 460, top: 394, transform: 'translateY(-50%)', fontFamily: F2, fontWeight: 800, fontSize: 122, lineHeight: 1, color: '#fff', WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{txt[0]}<span style={{fontSize: 64}}>{txt[1] && ` ${txt[1]}`}</span></div></AbsoluteFill>; };

export const Untertitel2: React.FC<{caps: any[]; t: number; font?: string}> = ({caps, t, font}) => { const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return null; const n = c.words.map((w: any) => w.w).join(' ').length, f = font ? Math.min(68, 900 / (n * .74)) : Math.min(84, 930 / (n * .62)), k = Math.min(1, .88 + (t - c.s) * 2);
  let act = 0; c.words.forEach((w: any, i: number) => { if (t >= w.s) act = i; });
  return <div style={{position: 'absolute', left: 540, top: 1534, transform: `translate(-50%,-50%) scale(${k})`, display: 'flex', gap: f * .12, alignItems: 'center', fontFamily: font ?? F2, fontWeight: 800, fontSize: f, lineHeight: 1, color: '#fff', whiteSpace: 'nowrap'}}>{c.words.map((w: any, i: number) => { const an = i === act; return <span key={i} style={{padding: `${f * .16}px ${f * (an ? .17 : .06)}px ${f * (font ? .16 : .06)}px`, borderRadius: 20, background: an ? GELB : 'transparent', color: an ? INK : '#fff', boxShadow: an ? `0 0 0 7px ${INK}, 0 14px 0 ${INK}` : 'none', transform: an ? 'rotate(-2deg)' : 'none', WebkitTextStroke: an ? undefined : `16px ${INK}`, paintOrder: 'stroke fill'}}>{w.w.toUpperCase()}</span>; })}</div>; };

const Bild: React.FC<{job: any; t: number}> = ({job, t}) => { const L = job.rad.length, N = job.cross.length, ti = job.rad.findIndex((r: string[]) => r[1] === job.treffer);
  if (t < job.tStart) return <><Grund2 bg={job.bgStart} t={t} /><Rad2 t={t} frage={job.frage} rad={job.rad} pos={ti - N + L * 9 + radPos(t, job.cross, N)} cross={job.cross} lock={job.tStop} treffer={job.trefferText ?? job.treffer} /><AbsoluteFill style={{background: '#fff', opacity: interpolate(t, [job.tStop, job.tStop + .06, job.tStop + .3], [0, .45, 0], clamp)}} />
    {t > job.t24 && t < job.t24 + 1.1 && <Pille2 text="24 H" bg={GELB} fg={INK} size={84} x={860} y={470} rot={9} s={pop(t, job.t24)} />}</>;
  if (t >= job.tEnde) return <><Grund2 bg={job.bgEnde} t={t} /><Rad2 t={t - job.tEnde + 1} frage={job.endFrage} rad={job.rad} pos={L * 9 + 1 + radPos(t, job.crossEnde, 0)} cross={job.crossEnde.map((x: number) => x - job.tEnde + 1)} />{t > job.endTagAb && <Pille2 text={job.endTag} {...TAG.yellow} size={62} x={540} y={1250} rot={-3} s={pop(t, job.endTagAb)} max={940} />}</>;
  const sz = job.szenen.find((s: any) => t < s.t1) ?? job.szenen.at(-1), h = interpolate(t, [sz.t0, sz.t1], sz.uhr, clamp), h0 = job.szenen[0].uhr[0] - .2, hl = job.szenen.at(-1).uhr[1];
  return <><Grund2 bg={sz.bg} t={t} /><Szene sz={sz} t={t} Tag={Pille2} sticker /><Uhr2 h={h} h0={h0} h1={hl > 24 ? Math.max(h0 + 24, hl + .1) : 24} t={t} ende={sz === job.szenen.at(-1)} /></>; };

export const Stil2: React.FC<{job: any; t: number}> = ({job, t}) => { // coupe : le nouveau plan s'ouvre en rond, sans fondu
  const start = [job.tStart, ...job.szenen.slice(1).map((s: any) => s.t0), job.tEnde].filter((x) => x <= t).at(-1), u = start === undefined ? 9 : t - start, D = .26;
  const r = Easing.out(Easing.cubic)(Math.min(1, u / D)) * 1250;
  return <AbsoluteFill>{u < D && <Bild job={job} t={start - .001} />}<AbsoluteFill style={u < D ? {clipPath: `circle(${r}px at 540px 960px)`} : undefined}><Bild job={job} t={t} /></AbsoluteFill>
    {u < D && <svg width={1080} height={1920} style={{position: 'absolute'}}><circle cx={540} cy={960} r={r} fill="none" stroke={INK} strokeWidth={46} /><circle cx={540} cy={960} r={r} fill="none" stroke={GELB} strokeWidth={26} /></svg>}<Untertitel2 caps={job.caps} t={t} /></AbsoluteFill>; };
