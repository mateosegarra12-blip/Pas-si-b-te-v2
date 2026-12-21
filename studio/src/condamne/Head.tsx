// Tête de « TOI » : radiographie réaliste comme dans les refs — silhouette de visage humain translucide
// (oreilles, cheveux courts, nez), vrai crâne dessous (orbites, pommettes, mâchoire séparée), yeux humains.
// Centre (0, 0), hauteur ≈ 190 px à l'échelle 1.
import React from 'react';
import {K} from './theme';

export type Mood = 'fear' | 'pain' | 'defiant' | 'calm' | 'sad';

const SKIN = 'M-60 -22 Q-64 -96 0 -100 Q64 -96 60 -22 Q61 26 47 58 Q32 92 0 98 Q-32 92 -47 58 Q-61 26 -60 -22Z';

export const Head: React.FC<{mood?: Mood; look?: [number, number]; back?: boolean; hair?: string; lids?: number}> = ({mood = 'calm', look = [0, 0], back, hair = '#140C0A', lids = 0}) => {
  const ex = look[0] * 4;
  const ey = look[1] * 3;
  // sourcils (sur la peau, au-dessus des orbites)
  const br: Record<Mood, [string, string]> = {
    calm: ['M-42 -36 Q-26 -42 -10 -37', 'M42 -36 Q26 -42 10 -37'],
    fear: ['M-42 -36 Q-28 -46 -10 -48', 'M42 -36 Q28 -46 10 -48'],
    sad: ['M-42 -38 Q-28 -44 -10 -48', 'M42 -38 Q28 -44 10 -48'],
    pain: ['M-44 -46 Q-26 -40 -8 -30', 'M44 -46 Q26 -40 8 -30'],
    defiant: ['M-44 -44 Q-26 -38 -8 -32', 'M44 -44 Q26 -38 8 -32'],
  };
  const eyeOpen = Math.max(0.6, (mood === 'pain' ? 2.5 : mood === 'defiant' ? 5 : mood === 'fear' ? 9 : 7) * (1 - lids)); // lids : 0 ouverts → 1 fermés
  const jaw = mood === 'pain' ? 9 : mood === 'fear' ? 4 : 0;
  return (
    <g>
      {/* oreilles */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={s * 62} cy={2} rx={13} ry={22} fill={K.red} filter="url(#glowS)" />
          <ellipse cx={s * 62} cy={2} rx={10} ry={19} fill={K.body} />
        </g>
      ))}
      {/* peau translucide + néon */}
      <path d={SKIN} fill={K.red} filter="url(#glow)" />
      <path d={SKIN} fill="#4A2A26" transform="scale(0.965)" />
      <path d="M-40 -60 Q-50 0 -30 60" stroke="#fff" strokeWidth={10} opacity={0.06} fill="none" strokeLinecap="round" />
      {/* cheveux courts */}
      <path d="M-61 -30 Q-66 -100 0 -103 Q66 -100 61 -30 Q54 -62 30 -70 Q0 -78 -30 -70 Q-54 -62 -61 -30Z" fill={hair} opacity={0.92} />
      {back ? (
        <g>
          <path d="M-50 -10 Q-52 -82 0 -84 Q52 -82 50 -10 Q50 40 24 62 L-24 62 Q-50 40 -50 -10Z" fill="url(#boneGrad)" opacity={0.85} />
          <path d="M-62 -26 Q-66 -102 0 -105 Q66 -102 62 -26 Q40 -40 0 -42 Q-40 -40 -62 -26Z" fill={hair} opacity={0.95} />
        </g>
      ) : (
        <g>
          <g transform="translate(0 4) scale(0.8)">
          {/* crâne */}
          <path d="M-49 -14 Q-52 -82 0 -84 Q52 -82 49 -14 Q50 8 43 22 L37 44 Q20 52 0 52 Q-20 52 -37 44 L-43 22 Q-50 8 -49 -14Z" fill="url(#boneGrad)" stroke={K.boneShade} strokeWidth={2.5} opacity={0.88} />
          {/* pommettes */}
          <path d="M-46 14 Q-34 8 -20 18 M46 14 Q34 8 20 18" stroke={K.boneShade} strokeWidth={3} fill="none" />
          {/* mâchoire (descend quand il a mal) */}
          <g transform={`translate(0 ${jaw})`}>
            <path d="M-39 46 Q-42 74 -20 87 Q0 94 20 87 Q42 74 39 46 Q20 58 0 58 Q-20 58 -39 46Z" fill="url(#boneGrad)" stroke={K.boneShade} strokeWidth={2.5} />
            <g fill="#fff" stroke="#A89A8A" strokeWidth={1.5}>
              {[-21, -12, -3, 6, 15].map((x) => <rect key={x} x={x - 1} y={55} width={9} height={11} rx={2} />)}
            </g>
          </g>
          <g fill="#fff" stroke="#A89A8A" strokeWidth={1.5}>
            {[-21, -12, -3, 6, 15].map((x) => <rect key={x} x={x - 1} y={42} width={9} height={12} rx={2} />)}
          </g>
          {/* orbites + yeux humains */}
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M${s * 7} -24 Q${s * 24} -32 ${s * 40} -24 Q${s * 44} -8 ${s * 36} 4 Q${s * 22} 10 ${s * 9} 2 Q${s * 3} -12 ${s * 7} -24Z`} fill="#24120F" />
              <ellipse cx={s * 23 + ex} cy={-10 + ey} rx={11} ry={eyeOpen} fill="#F4EEE6" />
              {eyeOpen > 3 && <circle cx={s * 23 + ex * 1.6} cy={-10 + ey} r={Math.min(5.5, eyeOpen - 0.5)} fill="#3A2214" />}
              {eyeOpen > 3 && <circle cx={s * 23 + ex * 1.6} cy={-10 + ey} r={2.5} fill="#000" />}
              {eyeOpen > 3 && <circle cx={s * 23 + ex * 1.6 + 2} cy={-12 + ey} r={1.3} fill="#fff" />}
            </g>
          ))}
          {/* cavité nasale */}
          <path d="M0 10 Q-9 26 -7 32 Q0 29 0 26 Q0 29 7 32 Q9 26 0 10Z" fill="#24120F" />
          </g>
          {/* traits du visage sur la peau (nez, lèvres, sourcils) */}
          <path d="M-18 56 Q0 52 18 56" stroke="#FF8A7A" strokeWidth={2.5} fill="none" opacity={0.45} />
          <path d="M-3 -18 Q-14 20 -13 28 Q-2 36 9 30" stroke="#FF8A7A" strokeWidth={3} fill="none" opacity={0.6} />
          <g stroke="#1E0E0C" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.9}>
            <path d={br[mood][0]} />
            <path d={br[mood][1]} />
          </g>
        </g>
      )}
    </g>
  );
};
