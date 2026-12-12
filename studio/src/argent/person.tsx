// Personnages du style « Argent & aides » : dessin plat, papier découpé, petits et lisibles.
// Distribution : Sami (étudiant, sweat vert, sac à dos), Nino (mascotte, sweat moutarde, bonnet vert),
// Mamie Jo (retraitée), Inès (maman solo), potes (figurants).
import React from 'react';
import {A, cut} from './kit';

export type Look = {top: string; pants: string; hair: string; skin: string; hat?: string; backpack?: string; hairStyle?: 'short' | 'bun' | 'curly' | 'long'; glasses?: boolean};

export const CAST: Record<string, Look> = {
  sami: {top: A.green, pants: A.navy, hair: '#2B1D14', skin: '#D9A177', backpack: A.mustard, hairStyle: 'curly'},
  nino: {top: A.mustard, pants: A.navy, hair: '#3B2A1E', skin: A.skin, hat: A.green, hairStyle: 'short'},
  jo: {top: '#B05C7A', pants: '#5B6478', hair: '#E8E4DC', skin: A.skin, hairStyle: 'bun', glasses: true},
  ines: {top: A.red, pants: A.navy, hair: '#1E1410', skin: '#B97A52', hairStyle: 'long'},
  pote1: {top: '#7C8798', pants: A.navy, hair: '#5A3A22', skin: A.skin, hairStyle: 'short'},
  papa: {top: '#E8792B', pants: '#3A4A5E', hair: '#8A8A8A', skin: '#B97A52', hairStyle: 'short'},
  pote2: {top: '#4F7CC0', pants: '#3A3A44', hair: '#1E1410', skin: '#8D5A3C', hairStyle: 'short'},
};

export type Pose = 'stand' | 'wave' | 'hold' | 'happy' | 'sad' | 'point' | 'holdUp';

export const Person: React.FC<{who: string; pose?: Pose; lt: number; h?: number; face?: 'smile' | 'sad' | 'o' | 'neutral'; flip?: boolean}> = ({
  who, pose = 'stand', lt, h = 440, face = 'smile', flip,
}) => {
  const L = CAST[who] ?? CAST.pote1;
  const breathe = Math.sin(lt * 2.4) * 1.2;
  const blink = (lt % 3.1) > 2.95;
  const jump = pose === 'happy' ? Math.abs(Math.sin(lt * 6)) * -10 : 0;
  // bras : angle en degrés autour de l'épaule (0 = le long du corps)
  let aL = 6, aR = -6;
  if (pose === 'wave') aR = -150 + Math.sin(lt * 10) * 18;
  if (pose === 'hold') { aL = -55; aR = 55; }
  if (pose === 'holdUp') { aL = -160; aR = 160; }
  if (pose === 'happy') { aL = 150 + Math.sin(lt * 12) * 10; aR = -150 - Math.sin(lt * 12) * 10; }
  if (pose === 'point') aR = -100;
  if (pose === 'sad') { aL = 14; aR = -14; }
  const headTilt = pose === 'sad' ? 8 : Math.sin(lt * 1.6) * 2;
  const arm = (x: number, ang: number, key: string) => (
    <g key={key} transform={`rotate(${ang} ${x} 132)`}>
      <rect x={x - 8} y={128} width={16} height={64} rx={8} fill={L.top} />
      <circle cx={x} cy={194} r={9} fill={L.skin} />
    </g>
  );
  return (
    <svg width={h * 0.5} height={h} viewBox="0 0 150 300" style={{...cut, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      <g transform={`translate(0 ${jump})`}>
        {/* jambes */}
        <rect x={56} y={210} width={17} height={78} rx={6} fill={L.pants} />
        <rect x={77} y={210} width={17} height={78} rx={6} fill={L.pants} />
        <rect x={50} y={284} width={25} height={12} rx={6} fill="#22222A" />
        <rect x={75} y={284} width={25} height={12} rx={6} fill="#22222A" />
        {/* sac à dos (derrière) */}
        {L.backpack ? <rect x={40} y={128} width={70} height={74} rx={14} fill={L.backpack} /> : null}
        {/* bras arrière */}
        {arm(46, aL, 'l')}
        {/* buste */}
        <g transform={`translate(0 ${breathe})`}>
          <path d={`M48 128 Q75 116 102 128 L106 214 Q75 222 44 214 Z`} fill={L.top} />
          {L.backpack ? <rect x={56} y={130} width={6} height={60} rx={3} fill="#9C7417" /> : null}
          {L.backpack ? <rect x={88} y={130} width={6} height={60} rx={3} fill="#9C7417" /> : null}
          <path d="M64 130 Q75 140 86 130" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth={4} strokeLinecap="round" />
        </g>
        {arm(104, aR, 'r')}
        {/* tête */}
        <g transform={`translate(0 ${breathe}) rotate(${headTilt} 75 90)`}>
          <rect x={68} y={104} width={14} height={16} rx={4} fill={L.skin} />
          {L.hairStyle === 'long' ? <path d="M44 76 Q46 40 75 36 Q104 40 106 76 L108 124 L42 124 Z" fill={L.hair} /> : null}
          <ellipse cx={75} cy={80} rx={30} ry={32} fill={L.skin} />
          {L.hairStyle === 'curly' ? (
            <g fill={L.hair}>{[50, 60, 70, 80, 90, 100].map((x, i) => <circle key={i} cx={x} cy={i % 2 ? 52 : 56} r={11} />)}<circle cx={46} cy={68} r={9} /><circle cx={104} cy={68} r={9} /></g>
          ) : L.hairStyle === 'bun' ? (
            <g fill={L.hair}><path d="M45 74 Q47 46 75 46 Q103 46 105 74 Q90 58 75 60 Q60 58 45 74 Z" /><circle cx={75} cy={40} r={13} /></g>
          ) : (
            <path d="M45 76 Q46 46 75 46 Q104 46 105 76 Q92 60 75 62 Q58 60 45 76 Z" fill={L.hair} />
          )}
          {L.hat ? (
            <g><path d="M44 72 Q46 38 75 38 Q104 38 106 72 Z" fill={L.hat} /><rect x={42} y={66} width={66} height={12} rx={6} fill="#24794A" /><circle cx={75} cy={36} r={7} fill="#24794A" /></g>
          ) : null}
          {/* visage */}
          {blink ? (
            <g stroke={A.navy} strokeWidth={3} strokeLinecap="round"><path d="M60 84 L68 84" /><path d="M82 84 L90 84" /></g>
          ) : (
            <g fill={A.navy}><ellipse cx={64} cy={84} rx={4} ry={5} /><ellipse cx={86} cy={84} rx={4} ry={5} /></g>
          )}
          {L.glasses ? <g fill="none" stroke={A.navy} strokeWidth={2.5}><circle cx={64} cy={84} r={9} /><circle cx={86} cy={84} r={9} /><path d="M73 84 L77 84" /></g> : null}
          <ellipse cx={56} cy={95} rx={5} ry={3} fill="#E58A7A" opacity={0.5} />
          <ellipse cx={94} cy={95} rx={5} ry={3} fill="#E58A7A" opacity={0.5} />
          {face === 'smile' || pose === 'happy' ? <path d="M66 98 Q75 106 84 98" fill="none" stroke={A.navy} strokeWidth={3.2} strokeLinecap="round" />
            : face === 'sad' || pose === 'sad' ? <path d="M66 104 Q75 96 84 104" fill="none" stroke={A.navy} strokeWidth={3.2} strokeLinecap="round" />
            : face === 'o' ? <ellipse cx={75} cy={101} rx={5} ry={6} fill={A.navy} />
            : <path d="M68 101 L82 101" stroke={A.navy} strokeWidth={3.2} strokeLinecap="round" />}
        </g>
      </g>
    </svg>
  );
};
