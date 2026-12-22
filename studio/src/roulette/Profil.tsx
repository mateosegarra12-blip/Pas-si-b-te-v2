// Photo de profil du compte (carré, tout l'important tient dans le cercle de TikTok). v : 1 roue, 2 deux moitiés, 3 projecteur.
import React from 'react';
import {Figur} from './Figur';
import {INK} from './theme';
const COL = ['#F0364F', '#FFD43B', '#22B36B', '#3E8BF5', '#8B5CF0', '#FF8B3D', '#3CD3D8', '#FF7DB8'];
const P = (a: number, r: number) => `${Math.cos(a) * r} ${Math.sin(a) * r}`;
export const Profil: React.FC<{v: number}> = ({v}) => <svg width={1080} height={1080} viewBox="-540 -540 1080 1080">
  <defs><radialGradient id="g"><stop offset="0" stopColor="#8CF3EC" /><stop offset="1" stopColor="#138FBF" /></radialGradient><clipPath id="l"><rect x={-540} y={-540} width={540} height={1080} /></clipPath><clipPath id="r"><rect y={-540} width={540} height={1080} /></clipPath><clipPath id="c"><circle r={392} /></clipPath></defs>
  {v === 1 && <g><rect x={-540} y={-540} width={1080} height={1080} fill={INK} />
    {COL.map((c, i) => { const s = Math.PI / 4, a = -Math.PI / 2 - s / 2 + i * s; return <path key={c} d={`M0 0 L${P(a, 508)} A508 508 0 0 1 ${P(a + s, 508)} Z`} fill={c} stroke={INK} strokeWidth={14} strokeLinejoin="round" />; })}
    <circle r={400} fill="#FFF6E0" stroke={INK} strokeWidth={18} />
    <g clipPath="url(#c)"><g transform="translate(0 40) scale(1.95)"><Figur t={.5} mood="schock" bust /></g></g><circle r={400} fill="none" stroke={INK} strokeWidth={18} />
    <path d="M-62 -530 H62 L0 -385 Z" fill="#fff" stroke={INK} strokeWidth={18} strokeLinejoin="round" /></g>}
  {v === 2 && <g>{[['l', '#4DF2C2', 'froh', 0], ['r', '#F0364F', 'uebel', 1]].map(([c, bg, m, k]: any) => <g key={c} clipPath={`url(#${c})`}><rect x={-540} y={-540} width={1080} height={1080} fill={bg} /><g transform="translate(0 40) scale(2.35)"><g transform={k ? 'rotate(-5)' : undefined}><Figur t={.5} mood={m} bust knubbel={k} /></g></g></g>)}
    <path d="M0 -540 L0 540" stroke="#fff" strokeWidth={18} /></g>}
  {v === 3 && <g><rect x={-540} y={-540} width={1080} height={1080} fill="url(#g)" /><path d="M-130 -540 H130 L430 540 H-430 Z" fill="#fff" opacity={.35} />
    <g transform="translate(0 50) scale(1.9)"><Figur t={.5} mood="schock" bust /></g>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => { const d = `M${x * 335} ${y * 205} V${y * 335} H${x * 205}`; return <g key={x + ' ' + y} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={INK} strokeWidth={64} /><path d={d} stroke="#F0364F" strokeWidth={36} /></g>; })}</g>}
</svg>;
