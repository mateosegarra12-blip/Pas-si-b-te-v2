import React from 'react';
import {C} from './theme';

const O = C.ink;
// Décors plein cadre 1080x1920, style « pièce 3D douce » des références.
// Sol à partir de y=1250 ; les pieds des personnages vers y=1420-1520.

const Room: React.FC<{wall: string; wall2: string; floor: string; floor2: string; children?: React.ReactNode; lamp?: boolean; t: number}> = ({wall, wall2, floor, floor2, children, lamp = true, t}) => (
  <g>
    <defs>
      <linearGradient id={`w${wall}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wall2} /><stop offset="1" stopColor={wall} /></linearGradient>
      <linearGradient id={`f${floor}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={floor} /><stop offset="1" stopColor={floor2} /></linearGradient>
      <radialGradient id="lampglow" cx="50%" cy="20%" r="60%"><stop offset="0" stopColor="#FFF3C4" stopOpacity="0.55" /><stop offset="1" stopColor="#FFF3C4" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1250} fill={`url(#w${wall})`} />
    <rect y={1250} width={1080} height={670} fill={`url(#f${floor})`} />
    <rect y={1236} width={1080} height={18} fill="#000" opacity={0.18} />
    {children}
    {lamp && <g><line x1={540} y1={0} x2={540} y2={300} stroke="#222" strokeWidth={4} /><circle cx={540} cy={312} r={16} fill="#FFF6D8" /><rect width={1080} height={1920} fill="url(#lampglow)" opacity={0.85 + Math.sin(t * 0.05) * 0.05} /></g>}
  </g>
);

const Sky: React.FC<{top: string; bottom: string; ground: string; ground2: string; children?: React.ReactNode}> = ({top, bottom, ground, ground2, children}) => (
  <g>
    <defs>
      <linearGradient id={`s${top}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient>
      <linearGradient id={`g${ground}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={ground} /><stop offset="1" stopColor={ground2} /></linearGradient>
    </defs>
    <rect width={1080} height={1300} fill={`url(#s${top})`} />
    <rect y={1300} width={1080} height={620} fill={`url(#g${ground})`} />
    {children}
  </g>
);

const Plattenbau: React.FC<{x: number; w: number; h: number; c: string; lit?: boolean}> = ({x, w, h, c, lit}) => (
  <g>
    <rect x={x} y={1300 - h} width={w} height={h} fill={c} stroke="#00000033" strokeWidth={4} />
    {Array.from({length: Math.floor(h / 90)}).map((_, r) => Array.from({length: Math.floor(w / 70)}).map((__, k) => (
      <rect key={`${r}-${k}`} x={x + 18 + k * 70} y={1300 - h + 24 + r * 90} width={40} height={52} fill={lit && (r * 7 + k * 3) % 4 === 0 ? '#FFD36B' : '#3B4A63'} opacity={0.9} />
    )))}
  </g>
);

export const DDRFlag: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
  const wv = Math.sin(t * 0.15) * 6;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-6} y={0} width={10} height={300} fill="#777" />
      <path d={`M4,8 Q70,${8 + wv} 140,8 L140,58 Q70,${58 + wv} 4,58 Z`} fill="#111" />
      <path d={`M4,58 Q70,${58 + wv} 140,58 L140,108 Q70,${108 + wv} 4,108 Z`} fill="#D00" />
      <path d={`M4,108 Q70,${108 + wv} 140,108 L140,158 Q70,${158 + wv} 4,158 Z`} fill="#FFCE00" />
      <circle cx={72} cy={83 + wv / 2} r={22} fill="#FFCE00" stroke="#7a5" strokeWidth={4} />
    </g>
  );
};

const Banner: React.FC<{x: number; y: number; w: number; text: string; c?: string}> = ({x, y, w, text, c = '#B3261E'}) => (
  <g><rect x={x} y={y} width={w} height={70} fill={c} stroke={O} strokeWidth={5} /><text x={x + w / 2} y={y + 50} fontFamily='"Anton"' fontSize={40} fill="#fff" textAnchor="middle">{text}</text></g>
);

export const SETS: Record<string, React.FC<{t: number; p?: any}>> = {
  workshop: ({t}) => (
    <Room wall="#7A5434" wall2="#A87A50" floor="#8C6A45" floor2="#5E4430" t={t}>
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 180} y={0} width={10} height={1250} fill="#00000022" />)}
      <rect x={120} y={700} width={840} height={30} fill="#5A3B22" />
      {[160, 260, 380, 520, 640, 780, 880].map((x, i) => <rect key={i} x={x} y={560 + (i % 3) * 20} width={18 + (i % 2) * 10} height={140 - (i % 3) * 20} fill="#3A3A3A" rx={4} />)}
      <rect x={90} y={1180} width={900} height={70} fill="#B98A57" stroke={O} strokeWidth={6} />
      <rect x={120} y={1250} width={40} height={200} fill="#7A5434" stroke={O} strokeWidth={5} /><rect x={920} y={1250} width={40} height={200} fill="#7A5434" stroke={O} strokeWidth={5} />
      {[0, 1, 2].map((i) => <rect key={i} x={200 + i * 30} y={1130 - i * 22} width={300} height={22} fill="#D9B17A" stroke={O} strokeWidth={4} />)}
      {Array.from({length: 14}).map((_, i) => <circle key={i} cx={560 + ((i * 53 + t * 3) % 200)} cy={1160 - ((i * 37 + t * 4) % 160)} r={5} fill="#E9C99A" opacity={0.8} />)}
    </Room>
  ),
  tribune: ({t}) => (
    <Room wall="#5C2A2A" wall2="#8A3B35" floor="#6E4A34" floor2="#3E2A1E" t={t}>
      <rect x={0} y={160} width={1080} height={70} fill="#B3261E" stroke={O} strokeWidth={5} />
      <text x={540} y={212} fontFamily='"Anton"' fontSize={44} fill="#FFE07A" textAnchor="middle">SOZIALISTISCHE EINHEITSPARTEI DEUTSCHLANDS</text>
      <DDRFlag x={130} y={300} s={1.6} t={t} /><DDRFlag x={760} y={300} s={1.6} t={t + 20} />
      <rect x={340} y={1050} width={400} height={260} fill="#7B2C22" stroke={O} strokeWidth={7} />
      <circle cx={540} cy={1180} r={58} fill="#FFCE00" stroke={O} strokeWidth={6} />
    </Room>
  ),
  street: ({t}) => (
    <Sky top="#AFC4D8" bottom="#E5E9EE" ground="#8E949C" ground2="#5D636B">
      <Plattenbau x={-40} w={420} h={760} c="#B7B1A8" />
      <Plattenbau x={400} w={300} h={560} c="#C9C2B6" />
      <Plattenbau x={720} w={420} h={820} c="#A9A39A" />
      <rect y={1300} width={1080} height={40} fill="#B9BCC0" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 260 - ((t * 2) % 260)} y={1600} width={140} height={14} fill="#E6E6E6" />)}
      {[160, 900].map((x) => <g key={x}><rect x={x} y={980} width={12} height={330} fill="#444" /><rect x={x - 30} y={970} width={72} height={18} rx={8} fill="#444" /></g>)}
    </Sky>
  ),
  construction: ({t}) => (
    <Sky top="#9EC1DE" bottom="#E8EEF3" ground="#A98F6B" ground2="#7A6448">
      <rect x={140} y={520} width={800} height={780} fill="#E7DDCB" stroke="#00000033" strokeWidth={4} />
      {Array.from({length: 7}).map((_, r) => Array.from({length: 8}).map((__, k) => <rect key={`${r}${k}`} x={170 + k * 96} y={560 + r * 100} width={46} height={64} fill="#6F7F99" />))}
      {Array.from({length: 9}).map((_, i) => <rect key={i} x={120 + i * 105} y={420} width={10} height={880} fill="#8B6A3E" />)}
      {Array.from({length: 7}).map((_, i) => <rect key={i} x={120} y={460 + i * 130} width={850} height={10} fill="#8B6A3E" />)}
      <g transform={`rotate(${Math.sin(t * 0.03) * 3},900,300)`}><rect x={880} y={120} width={20} height={600} fill="#F2B705" stroke={O} strokeWidth={4} /><rect x={560} y={120} width={540} height={20} fill="#F2B705" stroke={O} strokeWidth={4} /><line x1={600} y1={140} x2={600} y2={360 + Math.sin(t * 0.08) * 30} stroke="#333" strokeWidth={4} /></g>
      <Banner x={250} y={330} w={580} text="STALINALLEE" />
      {[0, 1, 2].map((i) => <rect key={i} x={760 + i * 8} y={1380 - i * 34} width={180} height={34} fill="#B5553A" stroke={O} strokeWidth={4} />)}
    </Sky>
  ),
  border: ({t}) => (
    <Sky top="#B9CDE0" bottom="#EEF1F4" ground="#9AA1A8" ground2="#6B7178">
      <Plattenbau x={-60} w={360} h={600} c="#B3ADA3" />
      <Plattenbau x={780} w={380} h={640} c="#D8CFC0" lit />
      <g transform="translate(360,620)">
        <rect x={0} y={0} width={420} height={250} fill="#fff" stroke={O} strokeWidth={8} />
        <text x={210} y={70} fontFamily='"Anton"' fontSize={46} textAnchor="middle" fill={O}>SIE VERLASSEN</text>
        <text x={210} y={130} fontFamily='"Anton"' fontSize={40} textAnchor="middle" fill={O}>DEN SOWJETISCHEN</text>
        <text x={210} y={190} fontFamily='"Anton"' fontSize={46} textAnchor="middle" fill={O}>SEKTOR</text>
        <rect x={190} y={250} width={40} height={430} fill="#555" />
      </g>
      <rect x={800} y={1180} width={200} height={70} fill={C.gold} stroke={O} strokeWidth={5} /><text x={900} y={1230} fontFamily='"Anton"' fontSize={38} textAnchor="middle" fill={O}>WEST →</text>
      <rect x={920} y={1250} width={16} height={60} fill="#555" />
    </Sky>
  ),
  press: ({t}) => (
    <Room wall="#3E4E78" wall2="#5B6E9E" floor="#6A5844" floor2="#433628" t={t}>
      <rect x={60} y={260} width={180} height={990} fill="#7A1F2B" /><rect x={840} y={260} width={180} height={990} fill="#7A1F2B" />
      <DDRFlag x={300} y={330} s={1.3} t={t} />
      <rect x={430} y={300} width={230} height={290} fill="#E9DFC8" stroke="#6E5A3A" strokeWidth={14} /><circle cx={545} cy={410} r={60} fill={C.skin} stroke={O} strokeWidth={5} />
      <text x={540} y={250} fontFamily='"Anton"' fontSize={44} textAnchor="middle" fill="#fff">PRESSEKONFERENZ</text>
    </Room>
  ),
  night: ({t}) => (
    <Sky top="#1E2F63" bottom="#3B4F8C" ground="#4A4F66" ground2="#2C3045">
      {Array.from({length: 30}).map((_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 71) % 600 + 60} r={2 + (i % 3)} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 0.1 + i)} />)}
      <circle cx={860} cy={240} r={70} fill="#FFF3C4" />
      <Plattenbau x={-40} w={400} h={700} c="#55618A" lit />
      <Plattenbau x={720} w={420} h={760} c="#4C5780" lit />
      {[200, 540, 880].map((x) => <g key={x}><rect x={x - 6} y={900} width={12} height={400} fill="#222" /><rect x={x - 36} y={890} width={72} height={20} rx={8} fill="#222" /><polygon points={`${x - 30},910 ${x + 30},910 ${x + 170},1320 ${x - 170},1320`} fill="#FFE9A8" opacity={0.28} /><circle cx={x} cy={914} r={12} fill="#FFF3C4" /></g>)}
    </Sky>
  ),
  map: ({t}) => (
    <g>
      <rect width={1080} height={1920} fill="#2A3A6A" />
      <g transform="translate(90,330)">
        <rect width={900} height={1000} rx={20} fill="#EADFC6" stroke={O} strokeWidth={8} />
        <path d="M80,180 Q300,60 520,140 Q760,90 840,300 Q880,560 760,760 Q560,930 340,880 Q120,820 80,560 Z" fill="#D6C9A6" stroke="#9C8A62" strokeWidth={6} />
        <path d="M120,500 Q300,470 420,540 Q560,620 800,560" fill="none" stroke="#7FB2D9" strokeWidth={22} />
        <text x={250} y={360} fontFamily='"Anton"' fontSize={70} fill="#6A5A3A">WEST</text>
        <text x={560} y={420} fontFamily='"Anton"' fontSize={70} fill="#6A5A3A">OST</text>
        <text x={450} y={960} fontFamily='"Anton"' fontSize={56} textAnchor="middle" fill="#6A5A3A">BERLIN 1961</text>
      </g>
    </g>
  ),
  facade: ({t}) => (
    <Sky top="#A9C3DC" bottom="#E8EDF2" ground="#8F959C" ground2="#62686F">
      <rect x={120} y={260} width={560} height={1040} fill="#C9B79C" stroke="#00000033" strokeWidth={5} />
      {Array.from({length: 4}).map((_, r) => Array.from({length: 3}).map((__, k) => <g key={`${r}${k}`}><rect x={170 + k * 170} y={330 + r * 230} width={110} height={150} fill="#5A6A85" stroke="#fff" strokeWidth={8} /></g>))}
      <rect x={30} y={1150} width={260} height={64} fill="#2F6A3A" stroke="#fff" strokeWidth={5} /><text x={160} y={1196} fontFamily='"Anton"' fontSize={36} textAnchor="middle" fill="#fff">BERNAUER STR.</text>
      <rect x={760} y={1180} width={220} height={60} fill={C.gold} stroke={O} strokeWidth={4} /><text x={870} y={1224} fontFamily='"Anton"' fontSize={36} textAnchor="middle" fill={O}>WESTEN</text>
    </Sky>
  ),
  youthroom: ({t}) => (
    <Room wall="#3F6E6A" wall2="#5E9A93" floor="#7A5A3E" floor2="#4D3826" t={t}>
      <rect x={110} y={380} width={250} height={340} fill="#F2E4C8" stroke={O} strokeWidth={6} transform="rotate(-4,235,550)" /><text x={235} y={560} fontFamily='"Anton"' fontSize={60} textAnchor="middle" fill="#B3261E" transform="rotate(-4,235,550)">BEAT!</text>
      <rect x={720} y={420} width={240} height={300} fill="#F7D046" stroke={O} strokeWidth={6} transform="rotate(5,840,570)" /><text x={840} y={590} fontFamily='"Anton"' fontSize={58} textAnchor="middle" fill={O} transform="rotate(5,840,570)">ROCK</text>
    </Room>
  ),
  office: ({t}) => (
    <Room wall="#6B4A35" wall2="#94694A" floor="#5A4232" floor2="#382A20" t={t}>
      <rect x={0} y={700} width={1080} height={40} fill="#4A3020" />
      <DDRFlag x={130} y={360} s={1.2} t={t} />
      <rect x={420} y={330} width={240} height={300} fill="#E9DFC8" stroke="#6E5A3A" strokeWidth={14} />
      <rect x={250} y={1180} width={580} height={70} fill="#7A4E2E" stroke={O} strokeWidth={6} /><rect x={280} y={1250} width={40} height={200} fill="#5A3A22" /><rect x={760} y={1250} width={40} height={200} fill="#5A3A22" />
    </Room>
  ),
  wall: ({t}) => (
    <Sky top="#B8CBDD" bottom="#EBEEF1" ground="#B9AE97" ground2="#8C826E">
      <Plattenbau x={-30} w={380} h={500} c="#C4BCB0" />
      <Plattenbau x={720} w={400} h={560} c="#D1C6B5" />
      <g transform="translate(830,560)"><rect x={0} y={0} width={120} height={70} fill="#C9C9C9" stroke={O} strokeWidth={5} /><rect x={20} y={70} width={80} height={480} fill="#BDBDBD" stroke={O} strokeWidth={5} /><rect x={-10} y={-20} width={140} height={22} fill="#888" /><rect x={14} y={14} width={92} height={36} fill="#3B4A63" /></g>
      {Array.from({length: 9}).map((_, i) => <g key={i}><rect x={i * 125 - 10} y={940} width={124} height={360} fill="#D9D6D0" stroke="#999" strokeWidth={4} /><rect x={i * 125 - 10} y={924} width={124} height={34} rx={17} fill="#E4E1DC" stroke="#999" strokeWidth={4} /></g>)}
    </Sky>
  ),
  memorial: ({t}) => (
    <Sky top="#9FB1C6" bottom="#DDE3EA" ground="#7E8C6E" ground2="#56614A">
      {Array.from({length: 9}).map((_, i) => <g key={i}><rect x={i * 125 - 10} y={900} width={124} height={400} fill="#D0CDC6" stroke="#999" strokeWidth={4} /><rect x={i * 125 - 10} y={884} width={124} height={34} rx={17} fill="#DAD7D1" stroke="#999" strokeWidth={4} /></g>)}
      {Array.from({length: 12}).map((_, i) => <g key={i} transform={`translate(${70 + i * 85},${1380 + (i % 3) * 60})`}><rect x={-7} y={-90} width={14} height={100} fill="#fff" stroke="#999" strokeWidth={3} /><rect x={-34} y={-70} width={68} height={14} fill="#fff" stroke="#999" strokeWidth={3} /></g>)}
    </Sky>
  ),
  newspaper: ({t}) => (
    <g>
      <rect width={1080} height={1920} fill="#2A3A6A" />
      <g transform={`translate(540,880) rotate(${-4 + Math.sin(t * 0.04) * 1.5})`}>
        <rect x={-420} y={-560} width={840} height={1100} fill="#F4EEDF" stroke={O} strokeWidth={8} />
        <text x={0} y={-450} fontFamily='"Anton"' fontSize={96} textAnchor="middle" fill={O}>DIE WELT SCHAUT</text>
        <rect x={-380} y={-420} width={760} height={8} fill={O} />
        <text x={0} y={-330} fontFamily='"Anton"' fontSize={64} textAnchor="middle" fill="#B3261E">SPRUNG IN DIE FREIHEIT</text>
        <rect x={-360} y={-280} width={720} height={500} fill="#CFC8B8" stroke={O} strokeWidth={6} />
        {Array.from({length: 8}).map((_, i) => <rect key={i} x={-360} y={260 + i * 34} width={i % 3 === 2 ? 480 : 720} height={14} fill="#8A8478" />)}
      </g>
    </g>
  ),
  stage: ({t}) => (
    <g>
      <defs><radialGradient id="stg" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#2E4590" /><stop offset="1" stopColor="#0E1A3A" /></radialGradient></defs>
      <rect width={1080} height={1920} fill="url(#stg)" />
      {[-1, 1].map((d) => <polygon key={d} points={`${540 + d * 420},0 ${540 + d * 250 + Math.sin(t * 0.05) * 60},1700 ${540 + d * 520 + Math.sin(t * 0.05) * 60},1700`} fill={C.gold} opacity={0.12} />)}
      {Array.from({length: 14}).map((_, i) => <circle key={i} cx={60 + i * 74} cy={60} r={14} fill={(i + Math.floor(t / 4)) % 2 ? C.gold : '#FFF3C4'} opacity={0.95} />)}
      {Array.from({length: 14}).map((_, i) => <circle key={i} cx={60 + i * 74} cy={1860} r={14} fill={(i + Math.floor(t / 4)) % 2 ? '#FFF3C4' : C.gold} opacity={0.95} />)}
    </g>
  ),
};
