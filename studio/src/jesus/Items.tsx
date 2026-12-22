// Objets qui illustrent ce que dit la voix (repère : centre 0,0 ; environ 400 px de haut).
import React from 'react';
import {Jonas} from './People';
import {back, clamp} from './types';
const F = "'Poppins', sans-serif", INK = '#6b3218', RIM = '#ffeccb';
const Pc: React.FC<{d: string; c: string; s?: number}> = ({d, c, s = 7}) => <g strokeLinejoin="round" strokeLinecap="round"><path d={d} fill={RIM} stroke={RIM} strokeWidth={24} /><path d={d} fill={c} stroke={INK} strokeWidth={s} /><path d={d} fill="url(#papier)" /></g>;
const Schleife: React.FC<{y: number; c: string}> = ({y, c}) => <g fill={c} stroke={INK} strokeWidth={6}><path d={`M0,${y} Q-90,${y - 80} -84,${y - 8} Q-60,${y + 26} 0,${y}Z`} /><path d={`M0,${y} Q90,${y - 80} 84,${y - 8} Q60,${y + 26} 0,${y}Z`} /><circle cy={y} r={17} /></g>;

/** feuille de calendrier ; text = "DEZEMBER|24" (« ? » accepté) */
const Kalender: React.FC<{text: string; t: number; u: number}> = ({text, t, u}) => {
  const [m, d] = text.split('|'); const q = d === '?';
  return <g><Pc d="M-190,-200 L190,-200 L190,200 L-190,200Z" c="#fffaf0" /><path d="M-190,-200 L190,-200 L190,-100 L-190,-100Z" fill="#e2473c" stroke={INK} strokeWidth={7} />
    {[-100, 100].map((x) => <rect key={x} x={x - 13} y={-232} width={26} height={62} rx={13} fill="#3b3d4c" stroke={INK} strokeWidth={4} />)}
    <text y={-130} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={m.length > 9 ? 46 : 56} fill="#fff">{m}</text>
    <text y={d.length > 3 ? 86 : 120} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={d.length > 3 ? 112 : 230} letterSpacing={-6} fill={q ? '#e2473c' : '#22202a'} transform={q ? `rotate(${Math.sin(t * 6) * 9},0,40)` : undefined}>{d}</text>
    {!q ? <ellipse cx={0} cy={42} rx={166} ry={122} fill="none" stroke="#17918f" strokeWidth={15} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp((u - .3) / .45)} transform="rotate(-7)" /> : null}</g>;
};
/** le collègue qui se moque, cadré comme un souvenir */
const Kollege: React.FC<{text?: string; t: number; amp: number}> = ({text, t, amp}) => <g>
  <Pc d="M-300,-205 L300,-205 L300,205 L-300,205Z" c="#fffaf0" /><clipPath id="kol"><rect x={-280} y={-185} width={560} height={370} /></clipPath>
  <g clipPath="url(#kol)"><rect x={-280} y={-185} width={560} height={370} fill="#d8794f" />{Array.from({length: 9}, (_, i) => <g key={i}><circle cx={-270 + i * 68} cy={-150 + Math.sin(i / 8 * Math.PI) * 42} r={13} fill={['#ffe08a', '#8ff0dc', '#ff8a6b'][i % 3]} opacity={.6 + .4 * Math.sin(t * 8 + i * 2)} /></g>)}
    {[-190, 190].map((x, i) => <g key={x} transform={`translate(${x},${395 + Math.abs(Math.sin(t * 11 + i * 2)) * -16}) scale(.52)`}><Jonas kollege={i + 1} t={t} seed={5 + i} talk={.75} mood="froh" lookX={i ? -.6 : .6} lookY={0} armL={20} armR={-20} tilt={Math.sin(t * 11 + i) * 6} bob={0} /></g>)}
    <g transform={`translate(0,${470 + Math.abs(Math.sin(t * 10)) * -18}) scale(.7)`}><Jonas kollege={3} muetze c="#3d6fa8" t={t} seed={4} talk={Math.max(.45, amp)} mood="froh" lookX={0} lookY={.2} armL={48 + Math.sin(t * 10) * 10} armR={-48 - Math.sin(t * 10) * 10} tilt={Math.sin(t * 10) * 7} bob={0} /></g></g>
  <rect x={-280} y={-185} width={560} height={370} fill="none" stroke={INK} strokeWidth={6} />
  {text ? <g transform={`translate(0,214) rotate(-3) scale(${1 + Math.sin(t * 9) * .02})`}><rect x={-text.length * 18 - 34} y={-46} width={text.length * 36 + 68} height={92} rx={24} fill="#e2473c" stroke="#fff" strokeWidth={8} /><text y={19} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={54} fill="#fff">{text}</text></g> : null}</g>;
const Baum: React.FC<{t: number}> = ({t}) => <g><Pc d="M-24,120 L24,120 L24,190 L-24,190Z" c="#8a4f2c" /><Pc d="M0,-170 L74,-60 L44,-60 L110,40 L70,40 L142,132 L-142,132 L-70,40 L-110,40 L-44,-60 L-74,-60Z" c="#2f8a5c" />
  {[[-30, -40], [36, 0], [-50, 36], [10, 60], [72, 96], [-86, 104], [-10, 110]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={15} fill={['#e2473c', '#ffd15c', '#8ff0dc'][i % 3]} stroke={INK} strokeWidth={4} opacity={.75 + .25 * Math.sin(t * 7 + i * 2)} />)}
  <path d="M0,-222 L16,-184 L56,-182 L25,-156 L36,-116 L0,-138 L-36,-116 L-25,-156 L-56,-182 L-16,-184Z" fill="#ffcf4a" stroke={INK} strokeWidth={6} /></g>;
const Geschenk: React.FC<{c?: string; b?: string}> = ({c = '#e2473c', b = '#ffd15c'}) => <g><Pc d="M-120,-50 L120,-50 L120,150 L-120,150Z" c={c} /><Pc d="M-138,-100 L138,-100 L138,-44 L-138,-44Z" c={c} /><path d="M-22,-100 L22,-100 L22,150 L-22,150Z" fill={b} stroke={INK} strokeWidth={5} /><Schleife y={-108} c={b} /></g>;
const Gans: React.FC<{t: number}> = ({t}) => <g><Pc d="M-190,96 Q0,50 190,96 Q170,150 0,154 Q-170,150 -190,96Z" c="#fffaf0" /><Pc d="M-130,96 Q-150,-40 -20,-60 Q120,-70 138,96 Q0,128 -130,96Z" c="#c9722e" /><path d="M-60,-10 Q0,-46 66,-20" fill="none" stroke="#f0ab62" strokeWidth={12} strokeLinecap="round" />
  {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 96},50) rotate(${s * 42})`}><Pc d="M-34,20 Q-40,-50 0,-60 Q40,-50 34,20 Q0,46 -34,20Z" c="#b9632a" /><path d="M-10,-56 L-10,-104 L10,-104 L10,-56Z" fill="#fff3dd" stroke={INK} strokeWidth={5} /></g>)}
  {[-60, 0, 60].map((x, i) => <path key={x} d={`M${x},-88 q-18,-26 0,-50 q18,-24 0,-50`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={.45 + .35 * Math.sin(t * 4 + i)} />)}</g>;
const Torte: React.FC<{t: number; text?: string}> = ({t, text}) => <g><Pc d="M-190,40 Q0,10 190,40 L190,150 Q0,190 -190,150Z" c="#f3a0a0" /><Pc d="M-130,-66 Q0,-90 130,-66 L130,40 Q0,66 -130,40Z" c="#fff3dd" /><path d="M-130,-62 Q-100,0 -70,-54 Q-40,10 0,-50 Q40,10 70,-54 Q100,0 130,-62 Q0,-90 -130,-62Z" fill="#e2473c" stroke={INK} strokeWidth={5} />
  {[-80, -27, 27, 80].map((x, i) => <g key={x}><rect x={x - 9} y={-150} width={18} height={76} rx={5} fill={['#17918f', '#ffd15c'][i % 2]} stroke={INK} strokeWidth={4} /><path d={`M${x},${-196 + Math.sin(t * 15 + i) * 5} Q${x + 21},-164 ${x},-152 Q${x - 21},-164 ${x},${-196 + Math.sin(t * 15 + i) * 5}Z`} fill="#ffb938" stroke="#e8742a" strokeWidth={4} /></g>)}
  {text ? <text y={124} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={62} fill="#7a1f1f">{text}</text> : null}</g>;
/** une personne seule à sa fenêtre, le téléphone sonne */
const Anruf: React.FC<{t: number}> = ({t}) => { const r = Math.sin(t * 38) * (Math.sin(t * 5) > -.2 ? 7 : 0); return <g><Pc d="M-250,-205 L250,-205 L250,205 L-250,205Z" c="#fffaf0" /><clipPath id="anr"><rect x={-230} y={-185} width={460} height={370} /></clipPath>
  <g clipPath="url(#anr)"><rect x={-230} y={-185} width={460} height={370} fill="#5b86ad" />{Array.from({length: 22}, (_, i) => <circle key={i} cx={-225 + (i * 83 % 450)} cy={-185 + ((i * 57 + t * (60 + i * 3)) % 370)} r={5 + i % 3} fill="#fff" opacity={.85} />)}<path d="M-230,110 L230,110 L230,190 L-230,190Z" fill="#a8683a" stroke={INK} strokeWidth={6} />
    <g transform="translate(-70,440) scale(.62)"><Jonas kollege={4} c="#8d6aa8" t={t} seed={8} talk={0} mood={t % 100 > 0 ? 'traurig' : 'normal'} lookX={.7} lookY={.4} armL={8} armR={-8} tilt={5} bob={0} /></g>
    <g transform={`translate(142,72) rotate(${r})`}><Pc d="M-62,40 Q-56,-14 0,-14 Q56,-14 62,40Z" c="#e2473c" /><circle cy={16} r={17} fill="#fff3dd" stroke={INK} strokeWidth={5} /><Pc d="M-78,-20 Q-80,-56 0,-58 Q80,-56 78,-20 L42,-18 Q36,-34 0,-34 Q-36,-34 -42,-18Z" c="#c93a30" />{[-1, 1].map((s) => <path key={s} d={`M${s * 84},-66 q${s * 24},-10 ${s * 22},-36 M${s * 66},-88 q${s * 12},-8 ${s * 10},-24`} fill="none" stroke="#ffe08a" strokeWidth={8} strokeLinecap="round" />)}</g></g>
  <rect x={-230} y={-185} width={460} height={370} fill="none" stroke={INK} strokeWidth={6} /></g>; };

export const Item: React.FC<{typ: string; text?: string; t: number; u: number; amp: number}> = ({typ, text, t, u, amp}) => {
  switch (typ) {
    case 'kalender': return <Kalender text={text ?? 'DEZEMBER|24'} t={t} u={u} />;
    case 'kollege': return <Kollege text={text} t={t} amp={amp} />;
    case 'baum': return <Baum t={t} />; case 'geschenk': return <Geschenk />; case 'gans': return <Gans t={t} />;
    case 'torte': return <Torte t={t} text={text} />; case 'anruf': return <Anruf t={t} />;
    case 'herz': { const b = 1 + Math.max(0, Math.sin(t * 7)) * .1; return <g transform={`scale(${b})`}><Pc d="M0,150 Q-190,20 -160,-80 Q-120,-170 0,-80 Q120,-170 160,-80 Q190,20 0,150Z" c="#e2473c" /><path d="M-110,-60 Q-100,-100 -64,-100" fill="none" stroke="#fff" strokeOpacity={.7} strokeWidth={14} strokeLinecap="round" /></g>; }
  }
  return null;
};
export const ITEMS = ['kalender', 'kollege', 'baum', 'geschenk', 'gans', 'torte', 'anruf', 'herz'];
export const pop = (u: number) => back(u / .34, 2);
