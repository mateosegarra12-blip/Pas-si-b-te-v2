// Décors plats de nuit (vue de face) : maison, immeuble, ferme, fête foraine, usine, route, forêt.
import React from 'react';
import {C} from './theme';
import {rnd} from './lib';

const Win: React.FC<{x: number; y: number; w: number; h: number; on: boolean; t: number; i: number}> = ({x, y, w, h, on, t, i}) => {
  const fl = on ? 0.85 + 0.15 * Math.sin(t * 3 + i * 1.7) : 0;
  return <rect x={x} y={y} width={w} height={h} fill={on ? `rgba(240,190,90,${fl})` : '#141012'} stroke="#2a1f1f" strokeWidth={3} />;
};

export const Sky: React.FC<{moon?: boolean; tone?: string}> = ({moon = true, tone = '#1b1018'}) => (
  <g>
    <rect width={1080} height={1920} fill={tone} />
    <rect width={1080} height={1920} fill="url(#skyfade)" />
    {moon && <circle cx={820} cy={420} r={46} fill="#d8cfc4" opacity={0.75} />}
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 99) * 900} r={1.6} fill="#fff" opacity={0.25 + rnd(i + 5) * 0.4} />)}
  </g>
);

export const Ground: React.FC<{y?: number}> = ({y = 1380}) => <rect x={0} y={y} width={1080} height={1920 - y} fill="#0a0707" />;

export const SetSvg: React.FC<{set: string; t: number; windows?: number; police?: boolean; fire?: boolean; lt?: number}> = ({set, t, windows = 0.4, police, fire}) => {
  const siren = police ? (Math.sin(t * 14) > 0 ? 'rgba(60,110,255,0.32)' : 'rgba(230,40,40,0.32)') : null;
  let body: React.ReactNode = null;
  if (set === 'house' || set === 'farm') {
    const farm = set === 'farm';
    body = <g>
      <path d={farm ? 'M140 1380 L140 980 L540 760 L940 980 L940 1380Z' : 'M250 1380 L250 1000 L540 790 L830 1000 L830 1380Z'} fill="#2a1d1d" stroke="#4a2c2a" strokeWidth={4} />
      <path d={farm ? 'M100 1000 L540 730 L980 1000' : 'M220 1020 L540 770 L860 1020'} stroke="#5a2420" strokeWidth={30} fill="none" />
      {[0, 1, 2].map((i) => <Win key={i} x={(farm ? 230 : 320) + i * (farm ? 230 : 170)} y={1080} w={110} h={130} on={rnd(i + 3) < windows} t={t} i={i} />)}
      <rect x={490} y={1240} width={100} height={140} fill="#120c0c" />
      {farm && <path d="M940 1380 L940 1080 L1080 1080 L1080 1380Z" fill="#1d1414" />}
    </g>;
  } else if (set === 'flats') {
    body = <g>
      <rect x={160} y={560} width={760} height={820} fill="#221a1d" stroke="#3a2a2a" strokeWidth={4} />
      {Array.from({length: 24}).map((_, i) => <Win key={i} x={210 + (i % 4) * 175} y={620 + Math.floor(i / 4) * 125} w={100} h={84} on={rnd(i * 3.3) < windows} t={t} i={i} />)}
    </g>;
  } else if (set === 'fair') {
    const r = 330, cx = 620, cy = 900;
    body = <g stroke="#5a3a36" fill="none">
      <circle cx={cx} cy={cy} r={r} strokeWidth={10} />
      {Array.from({length: 12}).map((_, i) => { const a = i / 12 * Math.PI * 2 + t * 0.05; return <g key={i}><line x1={cx} y1={cy} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r} strokeWidth={5} /><rect x={cx + Math.cos(a) * r - 26} y={cy + Math.sin(a) * r} width={52} height={44} fill="#2a1c1c" /><circle cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={9} fill={`rgba(255,200,110,${0.6 + 0.4 * Math.sin(t * 4 + i)})`} stroke="none" /></g>; })}
      <path d={`M${cx - 200} 1380 L${cx} ${cy} L${cx + 200} 1380`} strokeWidth={14} />
      <path d="M80 1380 L80 1200 L180 1120 L280 1200 L280 1380Z" fill="#1c1414" />
      <path d="M80 1200 L180 1120 L280 1200" stroke={C.redDeep} strokeWidth={10} />{Array.from({length: 7}).map((_, i) => <circle key={i} cx={90 + i * 30} cy={1200 - (i < 4 ? i : 6 - i) * 26} r={7} fill="#ffcf7a" opacity={0.6 + 0.4 * Math.sin(t * 5 + i)} stroke="none" />)}<circle cx={cx} cy={cy} r={r + 40} fill="url(#fairglow)" stroke="none" />
    </g>;
  } else if (set === 'factory') {
    body = <g>
      <path d="M90 1380 L90 980 L260 880 L260 980 L430 880 L430 980 L600 880 L600 980 L770 880 L770 980 L990 980 L990 1380Z" fill="#231b1d" stroke="#3a2a2a" strokeWidth={4} />
      <rect x={820} y={640} width={70} height={340} fill="#1c1517" />
      {Array.from({length: 5}).map((_, i) => <circle key={i} cx={855 + Math.sin(t + i) * 20} cy={600 - ((t * 40 + i * 60) % 300)} r={30 + i * 6} fill="rgba(120,100,100,0.18)" />)}
      {[0, 1, 2, 3].map((i) => <Win key={i} x={150 + i * 210} y={1060} w={130} h={90} on t={t} i={i} />)}
    </g>;
  } else if (set === 'road') {
    body = <g>
      <path d="M0 1380 L1080 1380 L1080 1920 L0 1920Z" fill="#1a1414" />
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={((i * 220 - t * 160) % 1320 + 1320) % 1320 - 120} y={1640} width={120} height={14} fill="#5a4a40" />)}
      <line x1={760} y1={760} x2={760} y2={1380} stroke="#2a2020" strokeWidth={12} />
      <path d="M760 760 Q760 730 700 730" stroke="#2a2020" strokeWidth={12} fill="none" />
      <path d="M690 735 L560 1380 L840 1380Z" fill="rgba(243,230,200,0.12)" />
    </g>;
  } else if (set === 'forest') {
    body = <g>{Array.from({length: 14}).map((_, i) => { const x = rnd(i * 2.2) * 1080, h = 500 + rnd(i) * 500; return <path key={i} d={`M${x} ${1380 - h} L${x + 90} 1380 L${x - 90} 1380Z`} fill={i % 2 ? '#120e0f' : '#1a1415'} />; })}</g>;
  }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <defs><radialGradient id="fairglow"><stop offset="0" stopColor="#ff9a50" stopOpacity={0.16} /><stop offset="1" stopColor="#ff9a50" stopOpacity={0} /></radialGradient><linearGradient id="skyfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.6} /><stop offset=".6" stopColor="#3a1414" stopOpacity={0.3} /><stop offset="1" stopColor="#000" stopOpacity={0.8} /></linearGradient></defs>
      <Sky moon={set !== 'factory'} />
      {body}
      <Ground />
      {fire && <g>{Array.from({length: 9}).map((_, i) => { const x = 330 + i * 50, h = 160 + Math.abs(Math.sin(t * 7 + i * 1.3)) * 140; return <path key={i} d={`M${x - 40} 1240 Q${x} ${1240 - h} ${x + 40} 1240Z`} fill={i % 2 ? '#e8701e' : '#f2b23a'} opacity={0.9} />; })}<rect width={1080} height={1920} fill="rgba(230,110,30,0.10)" /></g>}
      {siren && <rect width={1080} height={1920} fill={siren} style={{mixBlendMode: 'screen'}} />}
    </svg>
  );
};
