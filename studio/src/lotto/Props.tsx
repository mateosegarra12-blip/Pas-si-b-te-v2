import React from 'react';
import {C} from './theme';

const O = C.ink;
// Accessoires. Origine = point de contact au sol (ou centre pour les objets tenus).
export const PROPS: Record<string, React.FC<{t: number; p?: any}>> = {
  tank: ({t}) => (
    <g>
      <rect x={-260} y={-120} width={520} height={110} rx={30} fill="#55663F" stroke={O} strokeWidth={8} />
      {Array.from({length: 6}).map((_, i) => <circle key={i} cx={-210 + i * 84} cy={-40} r={34} fill="#3A4429" stroke={O} strokeWidth={6} />)}
      <path d="M-170,-120 Q-160,-230 0,-232 Q140,-230 160,-120 Z" fill="#62754A" stroke={O} strokeWidth={8} />
      <rect x={-420} y={-200} width={300} height={34} rx={10} fill="#55663F" stroke={O} strokeWidth={7} />
      <polygon points="0,-205 9,-185 30,-185 13,-172 20,-152 0,-164 -20,-152 -13,-172 -30,-185 -9,-185" fill={C.red} stroke={O} strokeWidth={3} />
      {Array.from({length: 5}).map((_, i) => <circle key={i} cx={300 + ((t * 6 + i * 40) % 160)} cy={-60 - ((t * 3 + i * 30) % 120)} r={22 + i * 4} fill="#9A9A9A" opacity={0.35} />)}
    </g>
  ),
  trabant: ({t}) => (
    <g>
      <path d="M-200,-40 L-200,-110 Q-150,-120 -110,-190 L90,-190 Q140,-130 200,-115 L205,-40 Z" fill="#7FB3C9" stroke={O} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-95,-175 L-20,-175 L-20,-120 L-140,-120 Z M0,-175 L80,-175 L120,-120 L0,-120 Z" fill="#DDEFF6" stroke={O} strokeWidth={5} />
      <circle cx={-120} cy={-30} r={40} fill="#333" stroke={O} strokeWidth={6} /><circle cx={120} cy={-30} r={40} fill="#333" stroke={O} strokeWidth={6} />
      {Array.from({length: 4}).map((_, i) => <circle key={i} cx={-230 - ((t * 5 + i * 30) % 120)} cy={-50 - i * 6} r={14 + i * 5} fill="#8A8A8A" opacity={0.35} />)}
    </g>
  ),
  wire: ({t, p}) => {
    const prog = Math.min(1, p?.prog ?? 1);
    const w = p?.w ?? 1080;
    return (
      <g>
        {Array.from({length: Math.ceil(w / 120) + 1}).map((_, i) => i * 120 <= w * prog + 1 && <rect key={i} x={i * 120 - 6} y={-160} width={12} height={160} fill="#6B5A44" />)}
        <g clipPath="none">
          {[-140, -95, -50].map((y, k) => (
            <path key={k} d={Array.from({length: 60}).map((_, i) => `${i === 0 ? 'M' : 'L'}${(i / 59) * w * prog},${y + Math.sin(i * 1.7 + k) * 8}`).join(' ')} fill="none" stroke="#555" strokeWidth={5} />
          ))}
          {Array.from({length: Math.floor((w * prog) / 40)}).map((_, i) => <path key={i} d={`M${i * 40},${-140 + (i % 3) * 45} l10,-12 m-10,12 l-10,-12 m10,12 l10,12 m-10,-12 l-10,12`} stroke="#333" strokeWidth={4} />)}
        </g>
      </g>
    );
  },
  suitcase: () => (<g><rect x={-60} y={-90} width={120} height={90} rx={10} fill="#8A5A2B" stroke={O} strokeWidth={6} /><rect x={-24} y={-112} width={48} height={26} rx={8} fill="none" stroke={O} strokeWidth={6} /><rect x={-60} y={-55} width={120} height={10} fill="#5A3A1A" /></g>),
  radio: ({t}) => (<g><rect x={-90} y={-130} width={180} height={130} rx={18} fill="#C6463A" stroke={O} strokeWidth={7} /><circle cx={-35} cy={-65} r={38} fill="#333" stroke={O} strokeWidth={5} /><rect x={20} y={-100} width={52} height={22} fill="#F7E3B0" /><line x1={60} y1={-130} x2={110} y2={-230} stroke={O} strokeWidth={6} />{Array.from({length: 3}).map((_, i) => <text key={i} x={80 + i * 50} y={-180 - ((t * 3 + i * 40) % 140)} fontSize={60} fill={C.gold} stroke={O} strokeWidth={3} opacity={1 - ((t * 3 + i * 40) % 140) / 140}>♪</text>)}</g>),
  guitar: () => (<g transform="rotate(-35)"><ellipse cx={0} cy={0} rx={70} ry={85} fill="#E07B2B" stroke={O} strokeWidth={7} /><circle cx={0} cy={-5} r={22} fill="#333" /><rect x={-12} y={-260} width={24} height={190} fill="#7A4A26" stroke={O} strokeWidth={5} /></g>),
  megaphone: () => (<g><polygon points="0,-20 130,-60 130,60 0,20" fill="#E9E9E9" stroke={O} strokeWidth={6} /><rect x={-30} y={-22} width={34} height={44} fill="#C33" stroke={O} strokeWidth={5} /></g>),
  presstable: () => (<g><rect x={-330} y={-150} width={660} height={60} fill="#5A3B22" stroke={O} strokeWidth={6} /><rect x={-310} y={-90} width={620} height={90} fill="#6E4A2E" stroke={O} strokeWidth={6} />{[-120, -40, 40, 120].map((x) => <g key={x}><rect x={x - 4} y={-230} width={8} height={80} fill="#333" /><rect x={x - 14} y={-262} width={28} height={40} rx={12} fill="#222" /></g>)}</g>),
  net: () => (<g><path d="M-200,-120 Q0,-40 200,-120" fill="#F2E8D0" stroke={O} strokeWidth={7} /><path d="M-200,-120 L200,-120" stroke={O} strokeWidth={4} /></g>),
  globe: ({t}) => (<g><circle r={150} fill="#5AA9E6" stroke={O} strokeWidth={8} />{[0, 1, 2].map((i) => <path key={i} d={`M${-100 + ((t * 2 + i * 90) % 260) - 60},-60 q40,-40 80,0 q30,40 -10,80 q-50,10 -70,-80`} fill="#7CC36E" stroke={O} strokeWidth={5} />)}<ellipse rx={150} ry={50} fill="none" stroke="#ffffff66" strokeWidth={4} /></g>),
  frame: ({p}) => (<g><rect x={-130} y={-160} width={260} height={320} fill="#E9DFC8" stroke="#2A2A2A" strokeWidth={16} /><path d="M70,-170 L140,-100 L120,-80 L50,-150 Z" fill="#111" /></g>),
  crown: () => (<polygon points="-60,0 -60,-70 -30,-35 0,-90 30,-35 60,-70 60,0" fill={C.gold} stroke={O} strokeWidth={6} />),
  chair: () => (<g><rect x={-80} y={-260} width={160} height={160} rx={20} fill="#7A2E2E" stroke={O} strokeWidth={7} /><rect x={-90} y={-110} width={180} height={50} rx={14} fill="#8E3A3A" stroke={O} strokeWidth={7} /><rect x={-80} y={-60} width={20} height={60} fill="#3A2A20" /><rect x={60} y={-60} width={20} height={60} fill="#3A2A20" /></g>),
  bricks: () => (<g>{[0, 1].map((i) => <rect key={i} x={-50} y={-40 - i * 34} width={100} height={34} fill="#B5553A" stroke={O} strokeWidth={4} />)}</g>),
  camera: () => (<g><rect x={-60} y={-40} width={120} height={80} rx={10} fill="#333" stroke={O} strokeWidth={5} /><circle r={26} fill="#777" stroke={O} strokeWidth={5} /><rect x={-40} y={-60} width={40} height={22} fill="#333" /></g>),
  wallseg: () => (<g><rect x={-80} y={-340} width={160} height={340} fill="#D9D6D0" stroke="#999" strokeWidth={4} /><rect x={-80} y={-356} width={160} height={34} rx={17} fill="#E4E1DC" stroke="#999" strokeWidth={4} /></g>),
};
