// Personnages « papier découpé » : bord crème, trait brun, membres détachés (style des références).
import React from 'react';
import {staticFile} from 'remotion';
import {clamp, Mood, rnd} from './types';

const INK = '#6b3218', RIM = '#ffeccb';
const tex = (id: string, f: string, s: number) => (
  <pattern key={id} id={id} width={s} height={s} patternUnits="userSpaceOnUse"><image href={staticFile(`jesus/${f}.png`)} width={s} height={s} /></pattern>
);
export const Defs: React.FC = () => <defs>{tex('papier', 'papier', 256)}{tex('tissu', 'tissu', 200)}{tex('haar', 'cheveux', 190)}</defs>;

/** pièce découpée : bord crème + trait + couleur + matière */
const P: React.FC<{d: string; c: string; t?: string; s?: number; rim?: number; children?: React.ReactNode}> = ({d, c, t = 'papier', s = 5, rim = 16, children}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {rim ? <path d={d} fill={RIM} stroke={RIM} strokeWidth={rim} /> : null}
    <path d={d} fill={c} stroke={INK} strokeWidth={s} /><path d={d} fill={`url(#${t})`} />{children}
  </g>
);
const circ = (x: number, y: number, r: number, ry = r) => `M${x - r},${y}a${r},${ry} 0 1,0 ${2 * r},0a${r},${ry} 0 1,0 ${-2 * r},0z`;

const Hand: React.FC<{skin: string}> = ({skin}) => (
  <g><P d={circ(0, 22, 27, 30)} c={skin} s={4.5} rim={13} />
    {[-20, -7, 6, 19].map((x, i) => <path key={i} d={circ(x, 44 - Math.abs(x) * .22, 8.5, 10)} fill={skin} stroke={INK} strokeWidth={3.5} />)}</g>
);
const Arm: React.FC<{x: number; y: number; rot: number; c: string; skin: string; cuff: string}> = ({x, y, rot, c, skin, cuff}) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <g transform="translate(0,186)"><Hand skin={skin} /></g>
    <P d="M-33,-4 Q-31,-20 -14,-20 L14,-20 Q31,-20 33,-4 L38,188 L-38,188 Z" c={c} t="tissu">
      <path d="M-37,166 L37,166" stroke={cuff} strokeWidth={12} /><path d="M-8,30 Q-14,90 -6,140 M12,60 Q9,100 14,135" fill="none" stroke="#fff" strokeOpacity={.22} strokeWidth={3.5} />
    </P>
  </g>
);

export type Face = {talk: number; mood: Mood; lookX: number; lookY: number; t: number; seed: number};
const Eyes: React.FC<Face> = ({lookX, lookY, t, seed, mood}) => {
  // clignement : toutes les 2,4 à 3,6 s
  const per = 2.4 + rnd(seed) * 1.2, ph = ((t + seed * 1.7) % per); const b = ph < .16 ? 1 - Math.abs(ph - .08) / .08 : 0;
  const o = 1 - .94 * b; const wide = mood === 'staunen' ? 1.1 : 1;
  const j = Math.floor((t + seed) / 1.3); const jx = (rnd(j + seed * 9) - .5) * 5, jy = (rnd(j * 3 + seed) - .5) * 4;
  return <g>{[-42, 42].map((x) => (
    <g key={x} transform={`translate(${x},-14) scale(${wide},${o * wide})`}>
      <ellipse rx={35} ry={39} fill="#fffaf0" stroke="#2a1710" strokeWidth={6.5} />
      <g transform={`translate(${lookX * 12 + jx - x * .04},${lookY * 12 + jy + 3})`}><circle r={17.5} fill="#1b1012" /><circle cx={-6} cy={-7} r={6} fill="#fff" /><circle cx={6} cy={6} r={2.6} fill="#fff" opacity={.7} /></g>
    </g>))}</g>;
};
const Brows: React.FC<{mood: Mood; talk: number; c: string}> = ({mood, talk, c}) => {
  const s = {normal: -3, traurig: -15, verlegen: -11, froh: -6, staunen: -5}[mood]; const y = {normal: 0, traurig: -2, verlegen: -4, froh: -5, staunen: -16}[mood] - talk * 7;
  return <g stroke={c} strokeWidth={12} strokeLinecap="round" fill="none">
    <path d={`M-70,${-67 + y - s} Q-46,${-80 + y} -20,${-69 + y + s}`} /><path d={`M70,${-67 + y - s} Q46,${-80 + y} 20,${-69 + y + s}`} /></g>;
};
const Mouth: React.FC<{talk: number; mood: Mood; y: number}> = ({talk, mood, y}) => {
  const sad = mood === 'traurig' || mood === 'verlegen';
  if (talk < .16) return <path d={sad ? `M-19,${y + 7} Q0,${y - 9} 19,${y + 7}` : mood === 'staunen' ? circ(0, y + 3, 9, 11) : `M-19,${y - 2} Q0,${y + 10} 19,${y - 2}`} fill={mood === 'staunen' ? '#5a1016' : 'none'} stroke="#2a1710" strokeWidth={6} strokeLinecap="round" />;
  const h = 9 + talk * 33, w = 20 + talk * 9;
  const d = sad ? `M${-w},${y + h * .55} Q${-w},${y - h * .5} 0,${y - h * .5} Q${w},${y - h * .5} ${w},${y + h * .55} Q0,${y + h * .75} ${-w},${y + h * .55}Z`
    : `M${-w},${y - h * .35} Q0,${y - h * .5} ${w},${y - h * .35} Q${w * .95},${y + h * .85} 0,${y + h * .85} Q${-w * .95},${y + h * .85} ${-w},${y - h * .35}Z`;
  return <g><clipPath id={`m${Math.round(y)}`}><path d={d} /></clipPath><path d={d} fill="#560d14" stroke="#2a1710" strokeWidth={5} strokeLinejoin="round" />
    <g clipPath={`url(#m${Math.round(y)})`}><ellipse cx={0} cy={y + h * .8} rx={w * .7} ry={h * .42} fill="#f0555c" />{talk > .45 && !sad ? <rect x={-w} y={y - h * .5} width={2 * w} height={h * .22} fill="#fff7ea" /> : null}</g></g>;
};

type Body = Face & {armL: number; armR: number; tilt: number; bob: number; c?: string; muetze?: boolean; ohneHalo?: boolean; nurKopf?: boolean; kollege?: number};
const BODY = 'M-112,330 Q-124,120 -106,56 Q-84,0 0,0 Q84,0 106,56 Q124,120 112,330 Z';

/** Jonas : notre personnage — houppette blond cuivré, taches de rousseur, pull à capuche, petit poisson cousu */
export const Jonas: React.FC<Body> = (p) => {
  const k = p.kollege ?? 0, skin = ['#f3b98b', '#d99a6c', '#f6c9a4', '#efb28a', '#f3c7a6', '#f3b98b', '#eeb189', '#c98f63'][k], c = p.c ?? ['#e8694a', '#4d9a6a', '#d9a13a', '#3d6fa8', '#8d6aa8', '#e0a030', '#b8557c', '#fbfaf4'][k], hc = ['#dd8f3a', '#3a2a22', '#a8542a', '#4a3326', '#e6e2da', '#b5612a', '#54301f', '#2b211d'][k];
  return <g>
    {[-46, 46].map((x) => <g key={x} transform={`translate(${x},-150)`}><P d="M-36,-10 L36,-10 L33,112 L-33,112 Z" c="#3f6487" t="tissu" /><P d="M-38,112 Q-40,146 -30,148 L46,148 Q50,126 22,116 L18,108 L-34,108 Z" c="#fff3dd" rim={12}><path d="M-34,138 L46,138" stroke="#e0a53c" strokeWidth={6} /></P></g>)}
    <g transform={`translate(0,${-476 + p.bob * .4})`}>
      <Arm x={-138} y={66} rot={p.armL} c={c} skin={skin} cuff="rgba(90,30,15,.35)" /><Arm x={138} y={66} rot={p.armR} c={c} skin={skin} cuff="rgba(90,30,15,.35)" />
      <P d={BODY} c={c} t="tissu">
        <path d="M-113,306 L113,306" stroke="rgba(90,30,15,.35)" strokeWidth={14} /><path d="M-62,190 L62,190 L82,282 L-82,282 Z" fill="rgba(90,30,15,.16)" stroke={INK} strokeOpacity={.7} strokeWidth={4} strokeDasharray="11 7" />
        <path d="M-60,60 Q-70,130 -66,170 M70,80 Q76,140 72,180" fill="none" stroke="#fff" strokeOpacity={.25} strokeWidth={4} />
        <g display={k ? "none" : undefined} transform="translate(58,112)"><path d="M-30,0 Q-6,-22 20,0 L34,-12 M-30,0 Q-6,22 20,0 L34,12" fill="none" stroke="#ffdf8a" strokeWidth={6} strokeLinecap="round" /></g>
        <path d="M-22,22 L-26,84 M22,22 L26,84" stroke="#fff3dd" strokeWidth={6} strokeLinecap="round" />
      </P>
      <P d="M-84,20 Q-60,-22 0,-22 Q60,-22 84,20 Q40,48 0,48 Q-40,48 -84,20Z" c={c} t="tissu" rim={0} />
    </g>
    <g transform={`translate(0,${-606 + p.bob}) rotate(${p.tilt},0,110)`}>
      <P d={circ(-130, 4, 21, 26)} c={skin} /><P d={circ(130, 4, 21, 26)} c={skin} />
      <P d={circ(0, 0, 133, 131)} c={skin}>
        <circle cx={-78} cy={42} r={27} fill="#f0714f" opacity={p.mood === 'verlegen' ? .5 : .24} /><circle cx={78} cy={42} r={27} fill="#f0714f" opacity={p.mood === 'verlegen' ? .5 : .24} />
        {[[-88, 30], [-70, 40], [-80, 52], [88, 30], [70, 40], [80, 52]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.4} fill="#a85a30" opacity={.75} />)}
      </P>
      <P d="M-134,-14 Q-146,-96 -98,-128 Q-110,-150 -84,-150 Q-62,-184 -22,-172 Q8,-206 44,-184 Q78,-196 92,-160 Q128,-150 122,-112 Q146,-70 134,-14 Q124,-58 100,-82 Q74,-66 52,-90 Q22,-66 -8,-92 Q-36,-64 -62,-88 Q-112,-70 -134,-14Z" c={hc} t="haar"><path d="M-60,-140 Q-40,-120 -44,-98 M0,-168 Q18,-130 6,-100 M60,-160 Q76,-126 66,-94" fill="none" stroke={k ? "#2a1710" : "#a65f1e"} strokeOpacity={k ? .3 : .7} strokeWidth={4.5} /></P>
      <Eyes {...p} /><Brows mood={p.mood} talk={p.talk} c={k === 4 ? "#b9b3a8" : k ? "#2f1f18" : "#8a4a18"} />{k === 3 || k === 4 ? <g fill="none" stroke="#22252f" strokeWidth={7}><circle cx={-42} cy={-14} r={46} /><circle cx={42} cy={-14} r={46} /></g> : null}{k === 3 ? <path d="M-46,56 Q-22,36 0,48 Q22,36 46,56 Q22,62 0,56 Q-22,62 -46,56Z" fill="#4a3326" /> : null}<path d="M-7,30 Q0,37 8,30" stroke="#b86a3c" strokeWidth={5} fill="none" strokeLinecap="round" /><Mouth talk={p.talk} mood={p.mood} y={k === 3 ? 82 : 72} />
      {p.muetze ? <g><P d={`M-122,-96 Q-104,-220 ${20 + p.tilt},-236 Q120,-232 ${166 + p.tilt * 2},-118 Q120,-170 100,-150 Q122,-120 122,-96Z`} c="#d8362f" t="tissu"><path d="M-60,-130 Q-40,-196 10,-212" fill="none" stroke="#fff" strokeOpacity={.3} strokeWidth={6} /></P><P d="M-132,-128 Q0,-172 132,-128 Q150,-108 134,-84 Q0,-126 -134,-84 Q-150,-108 -132,-128Z" c="#fffaf2" /><g transform={`translate(${168 + p.tilt * 2.5},${-104 + Math.abs(p.tilt)})`}><P d={circ(0, 0, 27)} c="#fffaf2" /></g></g> : null}
    </g>
  </g>;
};

/** Jésus : cheveux châtain, robe crème, écharpe turquoise à liseré or, vraie auréole pleine */
export const Jesus: React.FC<Body> = (p) => {
  const skin = '#f0b27d', c = '#fbf0dc', hair = '#7d4524';
  return <g>
    <g display={p.nurKopf ? 'none' : undefined}>
    {[-44, 44].map((x) => <g key={x} transform={`translate(${x},-62)`}><P d="M-17,-10 L17,-10 L17,34 L-17,34Z" c={skin} /><P d={circ(4, 44, 36, 17)} c="#9a5a30" rim={12} /></g>)}
    <g transform={`translate(0,${-476 + p.bob * .4})`}>
      <Arm x={-138} y={66} rot={p.armL} c={c} skin={skin} cuff="#e3b04a" /><Arm x={138} y={66} rot={p.armR} c={c} skin={skin} cuff="#e3b04a" />
      <P d="M-128,408 Q-122,120 -106,56 Q-84,0 0,0 Q84,0 106,56 Q122,120 128,408 Z" c={c} t="tissu">
        <path d="M-127,384 L127,384" stroke="#e3b04a" strokeWidth={12} /><path d="M-60,150 Q-76,260 -70,368 M-10,230 Q-14,300 -8,368 M88,120 Q92,190 90,240" fill="none" stroke="#c9ac82" strokeOpacity={.6} strokeWidth={5} />
      </P>
      <clipPath id="robe"><path d="M-128,408 Q-122,120 -106,56 Q-84,0 0,0 Q84,0 106,56 Q122,120 128,408 Z" /></clipPath>
      <g clipPath="url(#robe)"><path d="M-104,0 L-36,-20 L142,330 L112,410 Z" fill="#17918f" stroke={INK} strokeWidth={5} /><path d="M-90,8 L118,392 M-48,-10 L134,330" stroke="#f2c75c" strokeWidth={6} /><path d="M-104,0 L-36,-20 L142,330 L112,410 Z" fill="url(#tissu)" /></g>
    </g></g>
    <g transform={`translate(0,${-606 + p.bob}) rotate(${p.tilt},0,110)`}>
      <g display={p.ohneHalo ? 'none' : undefined} transform={`rotate(${p.t * 9})`}><circle r={214} fill="url(#halo)" /><circle r={184} fill="none" stroke="#ffd566" strokeWidth={13} opacity={1} />{Array.from({length: 16}, (_, i) => <path key={i} d="M0,-196 L0,-214" stroke="#ffe08a" strokeWidth={7} strokeLinecap="round" transform={`rotate(${i * 22.5})`} opacity={.55 + .45 * Math.sin(p.t * 3 + i)} />)}</g>
      <P d="M0,-160 Q104,-160 134,-66 Q150,10 148,90 Q152,150 134,172 Q104,186 84,164 L-84,164 Q-104,186 -134,172 Q-152,150 -148,90 Q-150,10 -134,-66 Q-104,-160 0,-160Z" c={hair} t="haar"><path d="M-120,20 Q-128,100 -112,160 M120,20 Q128,100 112,160 M-134,60 Q-136,110 -128,150 M134,60 Q136,110 128,150" fill="none" stroke="#4e2712" strokeOpacity={.6} strokeWidth={5} /></P>
      <P d="M0,-116 Q92,-104 104,-10 Q106,70 60,112 Q0,142 -60,112 Q-106,70 -104,-10 Q-92,-104 0,-116Z" c={skin} rim={0}><circle cx={-72} cy={36} r={22} fill="#f0714f" opacity={.22} /><circle cx={72} cy={36} r={22} fill="#f0714f" opacity={.22} /></P>
      <P d="M-105,14 Q-86,52 -44,48 Q-20,38 0,46 Q20,38 44,48 Q86,52 105,14 Q112,92 74,140 Q40,186 0,196 Q-40,186 -74,140 Q-112,92 -105,14Z" c={hair} t="haar" rim={0}><path d="M-60,90 Q-46,140 -20,168 M60,90 Q46,140 20,168 M0,120 L0,176" fill="none" stroke="#4e2712" strokeOpacity={.6} strokeWidth={4.5} /></P>
      <path d="M-104,-2 Q-100,-96 0,-120 Q100,-96 104,-2 Q88,-74 0,-112 Q-88,-74 -104,-2Z" fill={hair} stroke={INK} strokeWidth={4} />
      <path d="M-40,54 Q-20,38 0,48 Q20,38 40,54 Q20,60 0,57 Q-20,60 -40,54Z" fill="#5d3015" /><Eyes {...p} /><Brows mood={p.mood} talk={p.talk} c="#4e2712" /><path d="M-7,26 Q0,33 8,26" stroke="#a8622f" strokeWidth={5} fill="none" strokeLinecap="round" /><Mouth talk={p.talk} mood={p.mood} y={82} />
    </g>
  </g>;
};

/** Bello, assis, vu de face ; ange = auréole et ailes */
export const Hund: React.FC<{t: number; ange?: boolean; froh?: boolean}> = ({t, ange, froh = true}) => {
  const f = '#c98242', d = '#8a4f28', w = Math.sin(t * (froh ? 17 : 4)) * (froh ? 24 : 6), ear = Math.sin(t * 5) * 4, fl = Math.sin(t * 7) * 13;
  const bl = (t % 2.7) < .14 ? .1 : 1;
  return <g>
    {ange ? [-1, 1].map((s) => <g key={s} transform={`translate(${s * 62},-190) scale(${s},1) rotate(${fl})`}><P d="M0,20 Q40,-90 150,-96 Q140,-60 154,-40 Q132,-22 138,4 Q112,10 108,34 Q50,60 0,40Z" c="#fffaf0"><path d="M40,-20 Q80,-50 120,-56 M44,6 Q84,-16 116,-16" fill="none" stroke="#e3c48f" strokeWidth={5} /></P></g>) : null}
    <g transform={`translate(70,-60) rotate(${40 + w})`}><P d="M-16,10 Q-30,-70 6,-104 Q30,-90 22,-50 Q16,-10 16,10Z" c={f} t="haar" /></g>
    <P d="M-92,0 Q-104,-150 -48,-196 L48,-196 Q104,-150 92,0Z" c={f} t="haar" /><path d="M-40,-8 Q-52,-120 0,-150 Q52,-120 40,-8Z" fill="#fbe3bd" />
    {[-44, 44].map((x) => <P key={x} d={`M${x - 30},4 L${x - 24},-92 Q${x},-110 ${x + 24},-92 L${x + 30},4Z`} c={f} t="haar" rim={0}><path d={`M${x - 9},2 L${x - 9},-16 M${x + 9},2 L${x + 9},-16`} stroke={INK} strokeWidth={4} /></P>)}
    <path d="M-62,-186 Q0,-156 62,-186 L58,-160 Q0,-132 -58,-160Z" fill="#d8413a" stroke={INK} strokeWidth={5} /><P d={circ(0, -134, 18)} c="#f6c64e" rim={0} />
    <g transform={`translate(0,-272) rotate(${Math.sin(t * 2.6) * 5},0,80)`}>
      {ange ? <g transform={`translate(0,${-138 + Math.sin(t * 3) * 5})`}><ellipse rx={78} ry={20} fill="none" stroke="#fff0b8" strokeWidth={20} opacity={.5} /><ellipse rx={78} ry={20} fill="none" stroke="#ffcf4d" strokeWidth={11} /></g> : null}
      <P d="M0,-104 Q92,-104 102,-20 Q104,62 46,86 Q0,102 -46,86 Q-104,62 -102,-20 Q-92,-104 0,-104Z" c={f} t="haar" />
      <path d="M0,-100 Q28,-60 26,-10 Q70,20 52,66 Q0,100 -52,66 Q-70,20 -26,-10 Q-28,-60 0,-100Z" fill="#fbe3bd" />
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 84},-70) rotate(${s * (8 + ear)})`}><P d={s < 0 ? 'M14,-16 Q-50,-18 -48,60 Q-46,116 -16,112 Q14,90 18,20Z' : 'M-14,-16 Q50,-18 48,60 Q46,116 16,112 Q-14,90 -18,20Z'} c={d} t="haar" /></g>)}
      {[-40, 40].map((x) => <g key={x} transform={`translate(${x},-22) scale(1,${bl})`}><circle r={21} fill="#1b1012" /><circle cx={-6} cy={-7} r={7} fill="#fff" /><circle cx={6} cy={7} r={3} fill="#fff" /></g>)}
      <path d="M-24,14 Q0,4 24,14 Q18,38 0,40 Q-18,38 -24,14Z" fill="#2a1710" /><ellipse cx={-7} cy={17} rx={6} ry={3.5} fill="#fff" opacity={.7} />
      {froh ? <path d="M-14,56 L14,56 Q18,96 0,98 Q-18,96 -14,56Z" fill="#f0555c" stroke={INK} strokeWidth={4} transform={`scale(1,${1 + Math.sin(t * 13) * .1})`} /> : null}
      <path d="M0,38 L0,50 M-32,50 Q-16,66 0,50 Q16,66 32,50" fill="none" stroke="#2a1710" strokeWidth={6} strokeLinecap="round" />
    </g>
  </g>;
};
export const HaloDefs: React.FC = () => <defs><radialGradient id="halo"><stop offset="0%" stopColor="#fff0a0" stopOpacity={1} /><stop offset="70%" stopColor="#ffd03f" stopOpacity={.85} /><stop offset="100%" stopColor="#ffc93f" stopOpacity={0} /></radialGradient></defs>;
export const talkOf = (a: number) => clamp((a - .1) * 1.25);
