import React from 'react';
import {interpolate, Easing} from 'remotion';
import {C, FONT, FONT_UI, FPS} from './theme';
import {Char, CAST} from './Char';
import {DDRFlag} from './Sets';

// Roulette « casino » reprise des 5 vidéos de référence (Dictateur ROULETTE) :
// rangée de cellules de prison qui défile, aiguille jaune au centre, ralentit, fausse cellule barrée,
// relance, cellule cible + tampon « ÉVADÉ », puis révélation glitch sur fond rouge.
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.2, 0.8, 0.2, 1);
const CW = 340, GAP = 28, STEP = CW + GAP, ROW_Y = 700, CH = 500;
const FAKE = 26, TARGET = 28;

// position de la bande (en cellules) selon le temps — minutage mesuré sur les refs
export function stripPos(t: number) {
  // départ déjà lancé (pas d'image statique), vitesse constante, puis freinage continu jusqu'au faux choix
  if (t < 3.8) return interpolate(t, [0, 3.8], [0, 22.7], clamp);
  if (t < 5.0) return interpolate(t, [3.8, 5.0], [22.7, FAKE], {...clamp, easing: Easing.out(Easing.quad)});
  if (t < 7.9) return FAKE;
  return interpolate(t, [7.9, 8.7], [FAKE, TARGET], {...clamp, easing: Easing.inOut(Easing.cubic)});
}
const speed = (t: number) => Math.abs(stripPos(t + 0.02) - stripPos(t)) / 0.02;

const Cell: React.FC<{x: number; name: string; cast: string; f: number; open?: number; blur?: number; hot?: boolean}> = ({x, name, cast, f, open = 0, blur = 0, hot}) => (
  <g transform={`translate(${x},${ROW_Y})`}>
    {/* étiquette du nom + triangle d'alerte */}
    <rect x={-110} y={-74} width={220} height={48} rx={8} fill="#1A0306" stroke={hot ? C.acc : '#5a1a20'} strokeWidth={3} />
    <text y={-41} fontFamily={FONT_UI} fontWeight={900} fontSize={27} fill="#fff" textAnchor="middle">{name}</text>
    {/* cellule */}
    <rect x={-CW / 2} y={0} width={CW} height={CH} rx={10} fill="#2B2326" stroke="#111" strokeWidth={6} />
    <rect x={-CW / 2 + 8} y={8} width={CW - 16} height={CH - 16} rx={6} fill="#3A3034" />
    <g transform={`translate(0,${CH - 18}) scale(1.08)`}><Char s={{...CAST[cast], mood: CAST[cast].mood}} t={f} anim={blur > 2 ? 'none' : 'bob'} /></g>
    {/* barreaux (montent quand la porte s'ouvre) */}
    <g transform={`translate(0,${-open * 140})`} opacity={1 - open}>
      {Array.from({length: 8}).map((_, i) => <rect key={i} x={-CW / 2 + 14 + i * 43} y={4} width={14} height={CH - 8} rx={7} fill="#9AA0A8" stroke="#2a2a2a" strokeWidth={3} />)}
      <rect x={-CW / 2 + 4} y={CH * 0.42} width={CW - 8} height={18} rx={6} fill="#8A9098" stroke="#2a2a2a" strokeWidth={3} />
      <g transform={`translate(0,${CH * 0.5})`}><rect x={-26} y={0} width={52} height={44} rx={8} fill={C.gold} stroke="#3a2a00" strokeWidth={4} /><path d="M-15,0 L-15,-16 Q0,-34 15,-16 L15,0" fill="none" stroke="#7a7a7a" strokeWidth={7} /><circle cx={0} cy={20} r={6} fill="#3a2a00" /></g>
    </g>
    <rect x={-CW / 2} y={0} width={CW} height={CH} rx={10} fill="none" stroke="#111" strokeWidth={6} />
  </g>
);

export const RouletteHook: React.FC<{t: number; story: any}> = ({t, story}) => {
  const f = t * FPS;
  const h = story.hook;
  const pool: {name: string; cast: string}[] = h.pool ?? [
    {name: 'STALIN', cast: 'stalin'}, {name: 'MAO', cast: 'mao'}, {name: 'AMIN', cast: 'amin'}, {name: 'FRANCO', cast: 'franco'},
    {name: 'PINOCHET', cast: 'pinochet'}, {name: 'CEAUȘESCU', cast: 'ceausescu'}, {name: 'HONECKER', cast: 'honecker'},
  ];
  const cellAt = (i: number) => i === FAKE ? {name: h.fake.label, cast: h.fake.cast} : i === TARGET ? {name: h.name2, cast: h.cast} : pool[((i % pool.length) + pool.length) % pool.length];
  const p = stripPos(t);
  const v = speed(t);
  const blur = Math.min(40, v * 3);
  // caméra : zoom sur la cellule au centre quand ça s'arrête (comme les refs)
  const z = t < 7.6 ? interpolate(t, [4.9, 5.5], [1, 1.22], {...clamp, easing: ease}) : t < 8.7 ? interpolate(t, [7.6, 7.9], [1.22, 1], clamp) : interpolate(t, [8.7, 9.15], [1, 1.35], {...clamp, easing: Easing.in(Easing.quad)});
  const xk = interpolate(t, [6.0, 6.15], [0, 1], clamp);
  const open = interpolate(t, [8.75, 9.0], [0, 1], {...clamp, easing: ease});
  const ring = interpolate(t, [8.7, 8.85], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const lamp = (i: number) => ((Math.floor(f / 3) + i) % 3 === 0 ? '#FF3B30' : i % 2 ? '#FF8A3D' : '#B3121C');
  const cells = [];
  for (let i = Math.floor(p) - 3; i <= Math.floor(p) + 4; i++) cells.push(i);
  return (
    <g>
      <defs>
        <radialGradient id="cas" cx="50%" cy="40%" r="75%"><stop offset="0" stopColor="#8E1622" /><stop offset="0.6" stopColor={C.casino} /><stop offset="1" stopColor={C.casino2} /></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.32" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#cas)" />
      {[0.2, 0.5, 0.8].map((k, i) => <polygon key={i} points={`${k * 1080 - 30},0 ${k * 1080 + 30},0 ${k * 1080 + 260 + Math.sin(f * 0.04 + i) * 90},1500 ${k * 1080 - 260 + Math.sin(f * 0.04 + i) * 90},1500`} fill="url(#beam)" />)}
      {Array.from({length: 8}).map((_, i) => <g key={i}><rect x={50 + i * 140} y={28} width={36} height={22} rx={4} fill={lamp(i)} /><rect x={44 + i * 140} y={48} width={48} height={8} fill="#2a0a0a" /></g>)}
      <g transform={`translate(540,${ROW_Y + CH / 2}) scale(${z}) translate(-540,${-(ROW_Y + CH / 2)})`}>
        {/* titre */}
        <rect x={150} y={ROW_Y - 290} width={780} height={120} rx={20} fill="#140205" opacity={0.85} /><text x={540} y={ROW_Y - 205} fontFamily={FONT_UI} fontWeight={900} fontSize={80} textAnchor="middle" fill="#fff">{(h.title ?? 'Diktator ROULETTE').split(' ')[0]} <tspan fill="#FF2B3A">{(h.title ?? 'Diktator ROULETTE').split(' ')[1]}</tspan></text>
        <rect x={0} y={ROW_Y - 100} width={1080} height={CH + 140} fill="#1A0306" opacity={0.55} />
        {/* bande de cellules (+ traînées de flou en vitesse) */}
        <filter id="mblur" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${blur * 0.9} 0`} /></filter>
        <g filter={blur > 2 ? 'url(#mblur)' : undefined}>
          {cells.map((i) => <Cell key={i} x={540 + (i - p) * STEP} {...cellAt(i)} f={f} blur={blur} open={i === TARGET ? open : 0} hot={i === TARGET && t > 8.7} />)}
        </g>
        {blur > 2 && <rect x={0} y={ROW_Y - 80} width={1080} height={CH + 100} fill="#2a0a0e" opacity={Math.min(0.35, blur / 100)} />}
        {/* croix rouge sur la fausse cellule */}
        {xk > 0 && t < 7.9 && <g stroke={C.acc} strokeWidth={30} strokeLinecap="round" opacity={xk}><line x1={420} y1={ROW_Y + 120} x2={420 + 240 * xk} y2={ROW_Y + 120 + 280 * xk} /><line x1={660} y1={ROW_Y + 120} x2={660 - 240 * xk} y2={ROW_Y + 120 + 280 * xk} /></g>}
        {/* cible + ÉVADÉ */}
        {ring > 0 && <g transform={`translate(540,${ROW_Y + 230}) scale(${ring})`}><circle r={150} fill="none" stroke="#fff" strokeWidth={8} /><circle r={175} fill="none" stroke={C.acc} strokeWidth={5} strokeDasharray="22 14" transform={`rotate(${f * 5})`} />{[0, 90, 180, 270].map((a) => <rect key={a} x={-5} y={-200} width={10} height={40} fill="#fff" transform={`rotate(${a})`} />)}</g>}
        {t > 8.9 && <g transform={`translate(540,${ROW_Y + 420}) rotate(-6) scale(${interpolate(t, [8.9, 9.05], [2.2, 1], {...clamp, easing: Easing.out(Easing.back(2))})})`}><rect x={-190} y={-48} width={380} height={96} rx={10} fill="#fff" stroke={C.acc} strokeWidth={9} /><text y={26} fontFamily={FONT} fontSize={66} textAnchor="middle" fill={C.acc}>{h.escaped ?? 'AUSGEBROCHEN'}</text></g>}
        {/* aiguille jaune */}
        <g><polygon points={`520,${ROW_Y - 118} 560,${ROW_Y - 118} 540,${ROW_Y - 82}`} fill={C.gold} stroke="#5a3a00" strokeWidth={4} /><rect x={535} y={ROW_Y - 90} width={10} height={CH + 150} fill={C.gold} /><circle cx={540} cy={ROW_Y + CH + 64} r={12} fill={C.gold} /></g>
        {/* pastille du bas */}
        <g transform={`translate(540,${ROW_Y + CH + 170})`}>
          <rect x={-330} y={-46} width={660} height={92} rx={14} fill="#1A0306" stroke="#6a1a22" strokeWidth={3} />
          <text y={14} fontFamily={FONT_UI} fontWeight={900} fontSize={36} textAnchor="middle" fill="#fff" letterSpacing={2}>{h.tagline}</text>
          {Array.from({length: 9}).map((_, i) => <circle key={i} cx={-120 + i * 30} cy={70} r={7} fill={i === Math.floor(t * 2.2) % 9 ? C.acc : '#ffffff44'} />)}
        </g>
      </g>
      {t > 6.25 && t < 7.7 && (
        <g transform={`translate(540,1640) scale(${interpolate(t, [6.25, 6.4], [1.6, 1], clamp)}) rotate(-4)`}>
          <text fontFamily={FONT} fontSize={104} textAnchor="middle" fill="#fff" stroke="#111" strokeWidth={14} paintOrder="stroke">{h.noText.split('|')[0]}</text>
          <text y={118} fontFamily={FONT} fontSize={120} textAnchor="middle" fill={C.acc} stroke="#111" strokeWidth={14} paintOrder="stroke">{h.noText.split('|')[1]}</text>
        </g>
      )}
    </g>
  );
};

export const RouletteReveal: React.FC<{t: number; t0: number; story: any; nameAt: number}> = ({t, t0, story, nameAt}) => {
  const f = (t - t0) * FPS;
  const h = story.hook;
  const g = f < 7 ? (f % 2 ? 22 : -22) : 0;
  const nf = (t - nameAt) * FPS;
  const ns = interpolate(nf, [0, 5], [1.5, 1], {...clamp, easing: ease});
  return (
    <g>
      <defs><radialGradient id="rv" cx="50%" cy="45%" r="70%"><stop offset="0" stopColor="#7A1220" /><stop offset="1" stopColor={C.casino2} /></radialGradient></defs>
      <rect width={1080} height={1920} fill="url(#rv)" />
      <polygon points="470,120 610,120 860,1560 220,1560" fill="#FF2A3A" opacity={0.28} />
      <polygon points="500,120 580,120 700,1560 380,1560" fill="#FF5A66" opacity={0.18} />
      <ellipse cx={540} cy={1560} rx={290} ry={46} fill="none" stroke={C.acc} strokeWidth={6} />
      {h.flag === 'ddr' && <g transform="translate(470,150)"><DDRFlag x={0} y={0} s={1.0} t={f} /></g>}
      <g transform={`translate(${540 + g},1560) scale(${interpolate(f, [0, 8], [3.1, 2.55], {...clamp, easing: ease})})`}>
        <Char s={{...CAST[h.cast], eyes: 'spiral', eyeColor: C.acc, mood: 'happy'}} t={f} anim="bob" />
      </g>
      {f < 7 && <rect width={1080} height={1920} fill={f % 2 ? '#FF2D55' : '#00E5FF'} opacity={0.2} />}
      {f < 7 && [0, 1, 2].map((k) => <rect key={k} x={0} y={((f * 137 + k * 400) % 1800)} width={1080} height={40 + k * 20} fill="#fff" opacity={0.12} />)}
      {nf >= 0 && (
        <g transform={`translate(540,1250) scale(${ns})`}>
          <text y={0} fontFamily={FONT} fontSize={120} textAnchor="middle" fill="#fff" stroke="#111" strokeWidth={16} paintOrder="stroke">{h.name1}</text>
          <text y={120} fontFamily={FONT} fontSize={120} textAnchor="middle" fill={C.acc} stroke="#111" strokeWidth={16} paintOrder="stroke">{h.name2}</text>
          <text y={175} fontFamily={FONT} fontSize={40} textAnchor="middle" fill="#fff" stroke="#111" strokeWidth={8} paintOrder="stroke">{h.country}</text>
        </g>
      )}
    </g>
  );
};
