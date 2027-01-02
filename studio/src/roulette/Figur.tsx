// « Flo », notre personnage : cheveux en nuage, sweat à capuche mandarine.
import React from 'react';
import {INK} from './theme';
type Mood = 'ok' | 'froh' | 'schmerz' | 'schock' | 'uebel' | 'muede' | 'schlaf' | 'weint' | 'grinsen' | 'halten';
export type FigurProps = {t: number; mood?: Mood; pose?: string; look?: string; blush?: boolean; seed?: number; sweat?: boolean; knubbel?: number; sabber?: number; herz?: number; zitter?: number; bust?: boolean; flach?: boolean; heiss?: number};
const LOOK: Record<string, {hair: string; top: string; skin: string; coat?: boolean; style: string}> = {
  flo: {hair: '#4A2C6B', top: '#FF9A3C', skin: '#FFD0AE', style: 'wolke'},
  arzt: {hair: '#8E96A8', top: '#FFFFFF', skin: '#F2BE98', coat: true, style: 'glatt'},
  a: {hair: '#33251F', top: '#49C2A6', skin: '#E2A67C', style: 'glatt'}, b: {hair: '#D9793A', top: '#F272A8', skin: '#FFD9BD', style: 'lang'},
  grau: {hair: '#6E6786', top: '#CFC9E2', skin: '#FFDCC4', style: 'glatt'},
};
const ARM: Record<string, [number[], number[]]> = { // [coude+main gauche, coude+main droite]
  handlinks: [[-190, 300, 44, 226], [128, 250, 122, 330]], handrechts: [[-128, 250, -122, 330], [190, 300, -44, 226]], // vu de face : sa gauche = notre droite
  normal: [[-128, 250, -122, 330], [128, 250, 122, 330]], bauch: [[-150, 250, -42, 285], [150, 250, 42, 300]],
  ruecken: [[-128, 250, -122, 330], [185, 235, 96, 312]], kopf: [[-190, 150, -120, 40], [128, 250, 122, 330]],
  jubel: [[-190, 130, -205, 20], [190, 130, 205, 20]], trinken: [[-128, 250, -122, 330], [180, 220, 92, 108]], zeigen: [[-128, 250, -122, 330], [180, 220, 230, 150]],
};
export const Figur: React.FC<FigurProps> = ({t, mood = 'ok', pose = 'normal', look = 'flo', seed = 0, sweat, bust, flach, heiss = 0, knubbel = 0, sabber = 0, herz = 0, zitter = 0}) => {
  const L = LOOK[look] ?? LOOK.flo, T = t + seed * 1.7, S = 9;
  const pain = mood === 'schmerz', shake = zitter ? Math.sin(t * 58) * 7 * zitter : pain ? Math.sin(t * 42) * 2.5 : 0;
  const br = Math.sin(T * 2.6) * 4, tilt = Math.sin(T * 1.5) * 2.2 + (mood === 'uebel' ? 5 : 0);
  const blink = (T % 2.7) < 0.12 && mood !== 'schock';
  const A = ARM[pose] ?? ARM.normal, wob = pose === 'jubel' ? Math.sin(t * 9) * 16 : Math.sin(T * 2.6) * 4;
  const arm = (a: number[], s: number) => { const d = `M${s * 84} 178 Q${a[0]} ${a[1] + br} ${a[2] + wob * s * .5} ${a[3] + wob}`;
    return <g key={s}><path d={d} stroke={INK} strokeWidth={62} fill="none" strokeLinecap="round" /><circle cx={a[2] + wob * s * .5} cy={a[3] + wob} r={31} fill={INK} /><circle cx={a[2] + wob * s * .5} cy={a[3] + wob} r={22} fill={L.skin} /><path d={d} stroke={L.top} strokeWidth={44} fill="none" strokeLinecap="round" strokeDasharray="1000" pathLength={1180} /></g>; };
  const eye = (x: number) => {
    if (mood === 'schmerz') return <path key={x} d={x < 0 ? 'M-68 -22 L-32 -4 L-68 14' : 'M68 -22 L32 -4 L68 14'} fill="none" stroke={INK} strokeWidth={S + 1} strokeLinecap="round" strokeLinejoin="round" />;
    if (mood === 'schlaf' || blink) return <path key={x} d={`M${x - 22} 0 Q${x} 16 ${x + 22} 0`} fill="none" stroke={INK} strokeWidth={S} strokeLinecap="round" />;
    if (mood === 'froh') return <path key={x} d={`M${x - 24} 8 Q${x} -30 ${x + 24} 8`} fill="none" stroke={INK} strokeWidth={S + 1} strokeLinecap="round" />;
    const r = mood === 'schock' || mood === 'grinsen' ? 35 : 30, lid = mood === 'muede' || mood === 'uebel';
    const px = Math.sin(T * .9) * 5;
    return <g key={x}><circle cx={x} cy={-4} r={r} fill="#fff" stroke={INK} strokeWidth={7} /><circle cx={x + px} cy={-2} r={mood === 'schock' || mood === 'grinsen' ? 9 : 16} fill="#3B2160" /><circle cx={x + px + 5} cy={-8} r={5} fill="#fff" />
      {lid && <path d={`M${x - r} -4 A${r} ${r} 0 0 1 ${x + r} -4 Z`} fill={L.skin} stroke={INK} strokeWidth={7} />}</g>;
  };
  const mouth = {ok: <path d="M-22 52 Q0 68 22 52" />, froh: <path d="M-32 44 Q0 100 32 44 Z" fill="#B3264B" />, schmerz: <path d="M-36 60 L-18 46 L0 60 L18 46 L36 60" />, schock: <ellipse cy={64} rx={19} ry={26} fill="#B3264B" />,
    grinsen: <g><path d="M-62 40 Q0 58 62 40 Q56 98 0 100 Q-56 98 -62 40 Z" fill="#fff" /><path d="M-56 70 Q0 82 56 70 M-34 48 V90 M-11 51 V98 M11 51 V98 M34 48 V90" strokeWidth={6} /><path d="M-74 32 Q-66 34 -62 44 M74 32 Q66 34 62 44" /></g>,
    halten: <g><path d="M-16 56 Q-8 48 0 56 T16 56" /><path d="M-104 34 Q-118 62 -88 78 M104 34 Q118 62 88 78" strokeWidth={7} /></g>,
    uebel: <path d="M-32 60 Q-16 44 0 58 T32 56" />, muede: <path d="M-20 60 L20 58" />, schlaf: <ellipse cy={58} rx={11} ry={9 + br} fill="#B3264B" />, weint: <path d="M-26 68 Q0 40 26 68" />}[mood];
  return (
    <g transform={`translate(${shake} 0)`}>
      {!bust && <g>{!flach && <ellipse cx={0} cy={520} rx={150} ry={22} fill={INK} opacity={.16} />}
        {[-44, 44].map((x) => <g key={x}><rect x={x - 34} y={370} width={68} height={120} rx={20} fill="#4B5BD0" stroke={INK} strokeWidth={S} /><path d={`M${x - 46} 512 Q${x - 46} 470 ${x} 470 Q${x + 46} 470 ${x + 46} 512 Z`} fill="#fff" stroke={INK} strokeWidth={S} strokeLinejoin="round" /></g>)}</g>}
      <g transform={`translate(0 ${br * .5})`}>
        <path d="M-104 210 Q-104 132 -30 126 L30 126 Q104 132 104 210 L104 370 Q104 402 72 402 L-72 402 Q-104 402 -104 370 Z" fill={L.top} stroke={INK} strokeWidth={S} />
        <path d="M58 134 Q100 150 100 210 L100 370 Q98 396 70 396 L50 396 Q74 300 58 134 Z" fill={INK} opacity={.1} />
        {L.coat ? <g><path d="M-26 128 L0 230 L26 128 Z" fill="#6CB8F5" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M0 230 V398" stroke={INK} strokeWidth={7} /><path d="M-58 140 Q-62 236 -20 246 M58 140 Q60 210 44 238" stroke="#555A78" strokeWidth={9} fill="none" /><circle cx={42} cy={250} r={16} fill="#C9CFDD" stroke={INK} strokeWidth={7} /></g>
          : <g><path d="M-62 138 Q0 196 62 138" fill="none" stroke={INK} strokeWidth={8} /><path d="M-18 172 V222 M18 172 V212" stroke="#fff" strokeWidth={8} strokeLinecap="round" /><path d="M-54 330 L-40 292 H40 L54 330" fill="none" stroke={INK} strokeWidth={7} opacity={.55} strokeLinejoin="round" /></g>}
        {herz > 0 && <g transform={`translate(-46 222) scale(${.62 * herz * (1 + .16 * Math.pow(Math.max(0, Math.sin(t * 7.5)), 3))})`}>{[0, 1].map((i) => { const k = (t * 1.2 + i * .5) % 1; return <circle key={i} r={70 + k * 90} fill="none" stroke="#F0364F" strokeWidth={9} opacity={1 - k} />; })}<path d="M0 74 C-110 0 -92 -84 -40 -80 C-16 -78 -4 -58 0 -44 C4 -58 16 -78 40 -80 C92 -84 110 0 0 74 Z" fill="#F0364F" stroke={INK} strokeWidth={13} strokeLinejoin="round" /></g>}
        {arm(A[0], -1)}{arm(A[1], 1)}
        <g transform={`rotate(${tilt}) translate(0 ${-br * .6})`}>
          {L.style === 'lang' && <path d="M-138 -30 Q-160 130 -118 176 L118 176 Q160 130 138 -30 Z" fill={L.hair} stroke={INK} strokeWidth={S} />}
          {[-134, 134].map((x) => <circle key={x} cx={x} cy={14} r={25} fill={L.skin} stroke={INK} strokeWidth={S} />)}
          <path d="M0 -140 C98 -140 140 -72 138 6 C136 92 78 138 0 138 C-78 138 -136 92 -138 6 C-140 -72 -98 -140 0 -140 Z" fill={mood === 'uebel' ? '#D5E3A0' : L.skin} stroke={INK} strokeWidth={S} />{heiss > 0 && <path d="M0 -136 C96 -136 136 -70 134 6 C132 90 76 134 0 134 C-76 134 -132 90 -134 6 C-136 -70 -96 -136 0 -136 Z" fill="#FF4B3A" opacity={.42 * heiss} />}
          {[-84, 84].map((x) => <ellipse key={x} cx={x} cy={42} rx={25} ry={16} fill="#FF6F86" opacity={mood === 'halten' ? .9 : pain || mood === 'schock' ? .55 : .35} />)}
          {L.style === 'wolke' ? <path d="M-140 -14 C-178 -48 -162 -108 -118 -112 C-116 -164 -52 -184 -22 -158 C6 -196 78 -186 90 -142 C142 -146 172 -82 140 -14 C124 -40 116 -56 96 -66 C70 -44 44 -46 26 -64 C2 -42 -30 -42 -48 -66 C-74 -44 -112 -52 -140 -14 Z" fill={L.hair} stroke={INK} strokeWidth={S} strokeLinejoin="round" />
            : <path d="M-140 -10 C-150 -110 -84 -166 4 -164 C94 -164 150 -104 140 -10 C118 -34 104 -62 92 -80 C40 -46 -40 -52 -84 -84 C-104 -62 -122 -36 -140 -10 Z" fill={L.hair} stroke={INK} strokeWidth={S} strokeLinejoin="round" />}
          {L.style === 'wolke' && <path d="M-92 -122 Q-62 -146 -30 -134" stroke="#fff" opacity={.35} strokeWidth={12} strokeLinecap="round" fill="none" />}
          {[-50, 50].map(eye)}
          {(pain || mood === 'weint' || mood === 'uebel' || mood === 'grinsen' || mood === 'halten') && <path d="M-74 -52 L-34 -40 M74 -52 L34 -40" stroke={INK} strokeWidth={S} strokeLinecap="round" />}
          {look === 'arzt' && <g fill="none" stroke={INK} strokeWidth={7}><circle cx={-50} cy={-4} r={42} /><circle cx={50} cy={-4} r={42} /><path d="M-8 -6 H8" /></g>}
          <g fill="none" stroke={INK} strokeWidth={S} strokeLinecap="round" strokeLinejoin="round">{mouth}</g>
          {sabber > 0 && <g fill="#7CCBFF" stroke={INK} strokeWidth={6} strokeLinejoin="round"><path d={`M2 62 Q${-2} ${90 + 40 * sabber} 2 ${92 + (62 + 8 * Math.sin(t * 5)) * sabber} Q17 ${116 + (62 + 8 * Math.sin(t * 5)) * sabber} 32 ${92 + (62 + 8 * Math.sin(t * 5)) * sabber} Q36 ${90 + 40 * sabber} 32 60 Z`} /><path d={`M17 ${170 + ((t * 150) % 130)} q14 20 0 28 q-14 -8 0 -28 Z`} opacity={sabber > .6 ? 1 : 0} /></g>}
          {knubbel > 0 && [-92, 92].map((x) => <g key={x} transform={`translate(${x} 112) scale(${knubbel * (1 + .08 * Math.sin(t * 7))})`}><circle r={36} fill="#FF8C96" stroke={INK} strokeWidth={S} /><circle cx={-10} cy={-10} r={8} fill="#fff" opacity={.6} /></g>)}
          {(sweat || pain) && [0, 1].map((k) => { const q = (t * 1.1 + k * .5) % 1; return <path key={k} transform={`translate(${k ? 150 : -150} ${-60 + q * 90})`} opacity={1 - q} d="M0 -24 Q18 2 0 14 Q-18 2 0 -24 Z" fill="#6CC5FF" stroke={INK} strokeWidth={5} />; })}
        </g>
      </g>
    </g>);
};
