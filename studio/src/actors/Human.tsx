import React from 'react';
import {C, STROKE} from '../brand';
import {Brows, Cheeks, Eye, Mouth, Mood, blinkAmount} from '../kit/face';

// Humain « chibi » PAS SI BÊTE : grosse tête, corps haricot, membres courts.
// Origine (0,0) = sol entre les pieds. Hauteur ~520 px.

export type HumanProps = {
  t: number;
  mood?: Mood;
  pose?: 'idle' | 'hips' | 'cheer' | 'shrug' | 'point';
  shirt?: string;
  pants?: string;
  hair?: string;
  skin?: string;
  seed?: number;
  talk?: number;
};

const Limb: React.FC<{d: string; color: string; w: number}> = ({d, color, w}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={C.ink} strokeWidth={w + STROKE * 2} />
    <path d={d} stroke={color} strokeWidth={w} />
  </g>
);

export const Human: React.FC<HumanProps> = ({t, mood = 'happy', pose = 'idle', shirt = '#2EC4B6', pants = '#3A3F6B', hair = '#5A3A2A', skin = C.skin, seed = 0, talk = 0}) => {
  const breathe = Math.sin(t * 2.4 + seed) * 4;
  const blink = blinkAmount(t, seed);
  const sway = Math.sin(t * 3 + seed) * 4;

  const arm = (side: 1 | -1) => {
    const sx = side * 62, sy = -214;
    let d: string;
    if (pose === 'hips') d = `M${sx},${sy} Q${side * 120},${sy + 36} ${side * 66},${sy + 86}`;
    else if (pose === 'cheer') d = `M${sx},${sy} Q${side * 120},${sy - 60 + sway} ${side * 110},${sy - 130 + sway}`;
    else if (pose === 'shrug') d = `M${sx},${sy} Q${side * 120},${sy + 30} ${side * 132},${sy - 30}`;
    else if (pose === 'point' && side === 1) d = `M${sx},${sy} Q${120},${sy - 20} ${170},${sy - 40}`;
    else d = `M${sx},${sy} Q${side * 96},${sy + 50 + sway * 0.4} ${side * 86},${sy + 104}`;
    const end = d.split(' ').pop()!.split(',').map(Number);
    return (
      <g key={side}>
        <Limb d={d} color={shirt} w={34} />
        <circle cx={end[0]} cy={end[1]} r={22} fill={skin} stroke={C.ink} strokeWidth={STROKE} />
      </g>
    );
  };

  return (
    <g>
      <ellipse cx={0} cy={4} rx={130} ry={22} fill="rgba(30,27,58,0.18)" />
      {/* jambes */}
      <Limb d="M-34,-120 L-38,-30" color={pants} w={40} />
      <Limb d="M34,-120 L38,-30" color={pants} w={40} />
      <g fill="#FFFFFF" stroke={C.ink} strokeWidth={STROKE}>
        <path d="M-74,-6 Q-74,-38 -40,-38 L-20,-38 Q-6,-38 -6,-20 L-6,-4 Q-6,4 -14,4 L-66,4 Q-74,4 -74,-6 Z" />
        <path d="M74,-6 Q74,-38 40,-38 L20,-38 Q6,-38 6,-20 L6,-4 Q6,4 14,4 L66,4 Q74,4 74,-6 Z" />
      </g>
      <g transform={`translate(0,${-breathe * 0.4})`}>
        {arm(-1)}
        {/* torse haricot */}
        <path
          d="M-70,-110 C-82,-170 -78,-230 -40,-246 L40,-246 C78,-230 82,-170 70,-110 C40,-96 -40,-96 -70,-110 Z"
          fill={shirt}
          stroke={C.ink}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        <path d="M30,-236 C56,-220 62,-160 54,-112" fill="none" stroke="rgba(30,27,58,0.16)" strokeWidth={18} strokeLinecap="round" />
        {arm(1)}
        {/* tête */}
        <g transform={`translate(0,${-breathe * 0.6})`}>
          <circle cx={-118} cy={-372} r={24} fill={skin} stroke={C.ink} strokeWidth={STROKE} />
          <circle cx={118} cy={-372} r={24} fill={skin} stroke={C.ink} strokeWidth={STROKE} />
          <ellipse cx={0} cy={-378} rx={122} ry={128} fill={skin} stroke={C.ink} strokeWidth={STROKE} />
          <path d="M70,-470 C112,-420 116,-330 70,-276" fill="none" stroke={C.skinShade} strokeWidth={22} strokeLinecap="round" opacity={0.7} />
          {/* cheveux */}
          <path
            d="M-124,-372 C-136,-470 -70,-520 0,-520 C80,-520 140,-470 124,-372 C110,-410 90,-430 60,-438 C40,-414 0,-404 -30,-430 C-60,-414 -100,-404 -124,-372 Z"
            fill={hair}
            stroke={C.ink}
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
          <ellipse cx={-40} cy={-488} rx={28} ry={12} fill="white" opacity={0.35} transform="rotate(-15 -40 -488)" />
          <Cheeks x={72} y={-332} rx={22} />
          <Eye x={-44} y={-370} r={20} blink={blink} mood={mood} />
          <Eye x={44} y={-370} r={20} blink={blink} mood={mood} />
          <Brows x={44} y={-414} mood={mood} w={26} />
          <Mouth y={-322} mood={mood} s={0.85} talk={talk} />
        </g>
      </g>
    </g>
  );
};
