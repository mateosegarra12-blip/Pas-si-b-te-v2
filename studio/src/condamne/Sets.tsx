// Décors du style CONDAMNÉ (1080×1920). Le haut (0–420) reste sombre pour les sous-titres, comme dans les refs.
import React from 'react';
import {K} from './theme';

export const Flame: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => {
  const f = 1 + Math.sin(t * 17 + x) * 0.08 + Math.sin(t * 29 + y) * 0.05;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * f})`}>
      <path d="M0 -70 Q-28 -28 -14 0 L14 0 Q28 -28 0 -70Z" fill={K.fire} />
      <path d="M0 -44 Q-12 -20 -6 -2 L6 -2 Q12 -20 0 -44Z" fill={K.fireCore} />
    </g>
  );
};

export const Torch: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g>
    <circle cx={x} cy={y - 30} r={300 + Math.sin(t * 9 + x) * 10} fill="url(#torchLight)" />
    <path d={`M${x - 16} ${y} L${x + 16} ${y} L${x + 8} ${y + 90} L${x - 8} ${y + 90}Z`} fill="#2A1B12" />
    <rect x={x - 20} y={y - 6} width={40} height={14} rx={4} fill="#3A2A20" />
    <Flame x={x} y={y} t={t} s={1.1} />
  </g>
);

export const Candle: React.FC<{x: number; y: number; t: number; h?: number}> = ({x, y, t, h = 90}) => (
  <g>
    <circle cx={x} cy={y - h - 20} r={180} fill="url(#torchLight)" opacity={0.8} />
    <rect x={x - 16} y={y - h} width={32} height={h} rx={4} fill="#F3E6C8" />
    <rect x={x - 30} y={y - 6} width={60} height={12} rx={6} fill="#8A6A3A" />
    <Flame x={x} y={y - h} t={t} s={0.5} />
  </g>
);

const TopDark: React.FC = () => <rect width={1080} height={700} fill="url(#topFade)" />;

// cachot : briques chaudes, torches, fenêtre à barreaux, sol de terre
export const Cell: React.FC<{t: number; window?: boolean; straw?: boolean; pulley?: boolean}> = ({t, window = true, straw, pulley}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#bricks)" />
    <Torch x={130} y={860} t={t} />
    <Torch x={950} y={860} t={t} />
    {window && (
      <g transform="translate(470 520)">
        <rect width={140} height={160} rx={70} fill="#120C0A" />
        <rect y={70} width={140} height={90} fill="#120C0A" />
        <circle cx={98} cy={55} r={16} fill="#F3E6C8" opacity={0.9} />
        <g stroke="#3A2A22" strokeWidth={10}>
          <line x1={35} y1={10} x2={35} y2={160} />
          <line x1={70} y1={0} x2={70} y2={160} />
          <line x1={105} y1={10} x2={105} y2={160} />
        </g>
      </g>
    )}
    {pulley && (
      <g>
        <rect x={0} y={420} width={1080} height={56} fill={K.woodDark} />
        <rect x={0} y={420} width={1080} height={12} fill="#000" opacity={0.3} />
      </g>
    )}
    <rect y={1520} width={1080} height={400} fill="url(#floorGrad)" />
    <rect y={1520} width={1080} height={10} fill="#000" opacity={0.35} />
    {straw && (
      <g stroke="#C9A24A" strokeWidth={5} opacity={0.8}>
        {Array.from({length: 40}).map((_, i) => {
          const x = 200 + ((i * 97) % 700);
          const y = 1560 + ((i * 53) % 120);
          return <line key={i} x1={x} y1={y} x2={x + 40 - ((i * 13) % 80)} y2={y - 14} />;
        })}
      </g>
    )}
    <TopDark />
  </g>
);

// Florence au coucher du soleil : dôme, campanile, Palazzo Vecchio, Arno
export const Florence: React.FC<{t: number; flag?: number}> = ({t, flag = 0}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#sunset)" />
    <circle cx={720} cy={1150} r={380} fill="url(#sunGlow)" />
    <circle cx={720} cy={1150} r={90} fill="#FFE6A8" />
    {[[120, 760, 1.2], [640, 700, 1], [380, 830, 0.8]].map(([x, y, s], i) => (
      <ellipse key={i} cx={x + Math.sin(t * 0.3 + i) * 20} cy={y} rx={160 * s} ry={22 * s} fill="#3A1626" opacity={0.7} />
    ))}
    <g fill="#24101A">
      {/* dôme */}
      <path d="M300 1200 L300 1110 Q300 960 400 930 Q500 960 500 1110 L500 1200Z" />
      <rect x={382} y={880} width={36} height={56} />
      <path d="M392 880 L400 850 L408 880Z" />
      {/* campanile */}
      <rect x={560} y={900} width={70} height={300} />
      {/* Palazzo Vecchio */}
      <rect x={730} y={1050} width={220} height={150} />
      <rect x={810} y={860} width={56} height={200} />
      <path d="M800 860 L876 860 L876 830 L800 830Z" />
      {/* toits */}
      <path d="M0 1200 L0 1110 L80 1080 L160 1110 L160 1070 L240 1040 L300 1080 L300 1200Z" />
      <path d="M930 1200 L930 1090 L1000 1060 L1080 1090 L1080 1200Z" />
    </g>
    {flag > 0 && (
      <g transform={`translate(838 ${830 - 120 * flag})`}>
        <rect x={-3} y={0} width={6} height={130} fill="#1A0C10" />
        <path d={`M3 0 Q60 ${10 + Math.sin(t * 6) * 8} 110 0 L110 70 Q60 ${80 + Math.sin(t * 6) * 8} 3 70Z`} fill={K.gold} stroke="#A07A20" strokeWidth={3} />
        {[[30, 20], [55, 15], [80, 20], [40, 45], [70, 45], [55, 62]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={9} fill={i === 1 ? '#2A4AA0' : K.redDeep} />)}
      </g>
    )}
    {/* lumières */}
    <g fill={K.gold} opacity={0.9}>
      {[[60, 1140], [200, 1130], [760, 1100], [820, 1120], [900, 1150], [990, 1120], [600, 1000]].map(([x, y], i) => <rect key={i} x={x} y={y} width={12} height={16} />)}
    </g>
    {/* Arno */}
    <rect y={1200} width={1080} height={720} fill="#2A1420" />
    {Array.from({length: 9}).map((_, i) => (
      <path key={i} d={`M0 ${1230 + i * 34} Q270 ${1220 + i * 34 + Math.sin(t * 2 + i) * 6} 540 ${1230 + i * 34} T1080 ${1230 + i * 34}`} stroke="#C2502E" strokeWidth={2} fill="none" opacity={0.5 - i * 0.04} />
    ))}
    <rect x={620} y={1210} width={200} height={500} fill="#FFC66A" opacity={0.18} />
    {/* quai au premier plan */}
    <rect y={1600} width={1080} height={320} fill="url(#cobbles)" />
    <rect y={1600} width={1080} height={14} fill="#1A110C" />
    <TopDark />
  </g>
);

// façade de palais (porte), lumière chaude
export const Palace: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#dusk)" />
    <rect x={0} y={560} width={1080} height={1060} fill="url(#stones)" />
    <path d="M340 1620 L340 1140 Q540 960 740 1140 L740 1620Z" fill="#1A0E0A" />
    <path d="M360 1620 L360 1150 Q540 990 720 1150 L720 1620Z" fill={K.woodDark} />
    <line x1={540} y1={1060} x2={540} y2={1620} stroke="#2A1A10" strokeWidth={8} />
    <Torch x={250} y={1100} t={t} />
    <Torch x={830} y={1100} t={t} />
    {[160, 400, 680, 920].map((x) => <rect key={x} x={x - 40} y={700} width={80} height={140} rx={40} fill="#120C0A" />)}
    <rect y={1620} width={1080} height={300} fill="url(#cobbles)" />
    <TopDark />
  </g>
);

// rue de Florence (façades chaudes, pavés)
export const Street: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#sunset)" />
    <circle cx={540} cy={1000} r={300} fill="url(#sunGlow)" opacity={0.8} />
    {[
      [0, 640, 300, '#5A3428'], [300, 760, 240, '#6A3E2C'], [540, 700, 260, '#4E2E24'], [800, 620, 280, '#603826'],
    ].map(([x, y, w, c], i) => (
      <g key={i}>
        <rect x={x as number} y={y as number} width={w as number} height={1000} fill={c as string} stroke="#1A0E0A" strokeWidth={6} />
        <path d={`M${(x as number) - 14} ${y} L${(x as number) + (w as number) + 14} ${y} L${(x as number) + (w as number)} ${(y as number) - 40} L${x} ${(y as number) - 40}Z`} fill="#2A140E" />
        {[0, 1].map((r) => [0, 1].map((cc) => (
          <rect key={`${r}${cc}`} x={(x as number) + 40 + cc * ((w as number) / 2)} y={(y as number) + 80 + r * 220} width={60} height={110} rx={30} fill={(i + r + cc) % 3 === 0 ? K.gold : '#1A0E0A'} opacity={0.9} />
        )))}
      </g>
    ))}
    <rect y={1560} width={1080} height={360} fill="url(#cobbles)" />
    <rect y={1560} width={1080} height={12} fill="#120A08" />
    <TopDark />
  </g>
);

// tribunal : boiseries, damier, banc des juges
export const Court: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="#2A1810" />
    {Array.from({length: 7}).map((_, i) => <rect key={i} x={i * 160 + 10} y={520} width={140} height={700} rx={8} fill="#3E2416" stroke="#1E100A" strokeWidth={6} />)}
    <rect x={380} y={560} width={320} height={420} rx={10} fill="#FFE6A8" opacity={0.9} />
    <rect x={380} y={560} width={320} height={420} rx={10} fill="none" stroke="#5A3A1E" strokeWidth={14} />
    <Candle x={170} y={1260} t={t} />
    <Candle x={910} y={1260} t={t} />
    <rect y={1400} width={1080} height={520} fill="url(#checker)" />
    <TopDark />
  </g>
);

export const Bench: React.FC = () => (
  <g>
    <rect x={120} y={1180} width={840} height={260} rx={8} fill="url(#woodGrad)" stroke="#2A1A10" strokeWidth={8} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={160 + i * 200} y={1220} width={160} height={180} rx={6} fill="none" stroke="#4A2E1A" strokeWidth={6} />)}
  </g>
);

// extérieur de prison (Le Stinche) au crépuscule
export const PrisonExt: React.FC<{t: number; open?: number}> = ({t, open = 0}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#dusk)" />
    <circle cx={850} cy={760} r={46} fill="#F3E6C8" opacity={0.85} />
    <rect x={80} y={760} width={920} height={860} fill="url(#stones)" stroke="#120C0A" strokeWidth={8} />
    <rect x={80} y={740} width={920} height={30} fill="#1E1714" />
    {[180, 340, 740, 900].map((x) => (
      <g key={x}>
        <rect x={x - 30} y={860} width={60} height={90} fill="#0E0A08" />
        <g stroke="#3A3330" strokeWidth={6}><line x1={x - 10} y1={860} x2={x - 10} y2={950} /><line x1={x + 10} y1={860} x2={x + 10} y2={950} /></g>
      </g>
    ))}
    {/* porte */}
    <rect x={380} y={1140} width={320} height={480} fill={open > 0 ? '#FFE9B0' : '#0E0A08'} />
    {open > 0 && <rect x={380} y={1140} width={320} height={480} fill="url(#sunGlow)" />}
    <g transform={`translate(380 1140)`}>
      <rect width={160 * (1 - open * 0.85)} height={480} fill={K.woodDark} stroke="#1A0E08" strokeWidth={6} />
    </g>
    <g transform={`translate(700 1140) scale(-1 1)`}>
      <rect width={160 * (1 - open * 0.85)} height={480} fill={K.woodDark} stroke="#1A0E08" strokeWidth={6} />
    </g>
    <rect x={370} y={1020} width={340} height={84} rx={8} fill={K.paper} stroke="#5A3A1E" strokeWidth={6} />
    <text x={540} y={1078} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={46} fill={K.ink}>LE STINCHE</text>
    <Torch x={300} y={1180} t={t} />
    <Torch x={780} y={1180} t={t} />
    <rect y={1620} width={1080} height={300} fill="url(#cobbles)" />
    <TopDark />
  </g>
);

// place d'exécution (vue depuis la fenêtre de la cellule)
export const Square: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#sunset)" />
    <circle cx={300} cy={1080} r={300} fill="url(#sunGlow)" />
    <g fill="#24101A">
      <path d="M0 1200 L0 1060 L120 1030 L200 1060 L200 1000 L300 980 L360 1020 L360 1200Z" />
      <path d="M700 1200 L700 1040 L820 1000 L900 1040 L1080 1020 L1080 1200Z" />
      <rect x={480} y={900} width={70} height={300} />
    </g>
    <rect y={1200} width={1080} height={720} fill="url(#cobbles)" />
  </g>
);

// Rome / fumée blanche
export const Rome: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#sunset)" />
    <circle cx={540} cy={1180} r={420} fill="url(#sunGlow)" />
    <g fill="#24101A">
      <path d="M330 1260 L330 1080 Q330 880 540 840 Q750 880 750 1080 L750 1260Z" />
      <rect x={510} y={770} width={60} height={80} />
      <path d="M520 770 L540 720 L560 770Z" />
      <rect x={120} y={1100} width={210} height={160} />
      <rect x={750} y={1100} width={210} height={160} />
      {[150, 200, 250, 300, 780, 830, 880, 930].map((x) => <rect key={x} x={x} y={1060} width={14} height={40} />)}
    </g>
    <rect y={1260} width={1080} height={660} fill="#3A1A16" />
    <rect y={1260} width={1080} height={660} fill="url(#cobbles)" opacity={0.6} />
    <TopDark />
  </g>
);

// campagne toscane : collines, cyprès, ferme
export const Farm: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#sunset)" />
    <circle cx={760} cy={1050} r={420} fill="url(#sunGlow)" />
    <circle cx={760} cy={1050} r={100} fill="#FFE6A8" />
    <path d="M0 1150 Q270 1020 560 1110 T1080 1060 L1080 1920 L0 1920Z" fill="#5A2A22" />
    <path d="M0 1280 Q300 1170 600 1260 T1080 1220 L1080 1920 L0 1920Z" fill="#3E1C18" />
    {[[140, 1180], [200, 1200], [880, 1140], [960, 1160]].map(([x, y], i) => (
      <path key={i} d={`M${x} ${y} Q${x - 26} ${y - 120} ${x} ${y - 230} Q${x + 26} ${y - 120} ${x} ${y}Z`} fill="#1E0E0C" />
    ))}
    <g transform="translate(420 1060)">
      <rect width={300} height={190} fill="#7A4A30" stroke="#2A140E" strokeWidth={6} />
      <path d="M-30 0 L150 -100 L330 0Z" fill="#5A2A1A" stroke="#2A140E" strokeWidth={6} />
      <rect x={120} y={90} width={60} height={100} fill="#2A140E" />
      <rect x={40} y={50} width={50} height={50} fill={K.gold} />
      <rect x={210} y={50} width={50} height={50} fill={K.gold} />
    </g>
    <path d="M500 1920 Q520 1500 560 1250 L600 1250 Q640 1500 760 1920Z" fill="#7A5030" opacity={0.8} />
    <TopDark />
  </g>
);

// bureau du soir : fenêtre nuit + lune, étagère, bougie
export const Study: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#bricks)" />
    <g transform="translate(620 560)">
      <rect width={340} height={460} rx={10} fill="url(#nightSky)" stroke="#3A2416" strokeWidth={16} />
      <circle cx={240} cy={120} r={50} fill="#F3E6C8" />
      {[[60, 80], [120, 200], [280, 300], [80, 340], [200, 380]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3 + (i % 2)} fill="#fff" opacity={0.6 + 0.4 * Math.sin(t * 2 + i)} />)}
      <line x1={170} y1={0} x2={170} y2={460} stroke="#3A2416" strokeWidth={10} />
      <line x1={0} y1={230} x2={340} y2={230} stroke="#3A2416" strokeWidth={10} />
    </g>
    <g transform="translate(80 560)">
      <rect width={420} height={620} fill="#3A2416" />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x={0} y={190 + r * 200} width={420} height={18} fill="#5A3820" />
          {Array.from({length: 9}).map((_, i) => (
            <rect key={i} x={16 + i * 44} y={60 + r * 200 + (i % 3) * 10} width={36} height={130 - (i % 3) * 10} fill={['#7A1E1E', '#2A4A3A', '#8A6A2A', '#3A2A5A'][(i + r) % 4]} />
          ))}
        </g>
      ))}
    </g>
    <TopDark />
  </g>
);

// table en bois vue de près (pour les documents)
export const Table: React.FC<{t: number; candle?: boolean}> = ({t, candle = true}) => (
  <g>
    <rect width={1080} height={1920} fill="#1E120A" />
    <rect y={360} width={1080} height={1560} fill="url(#woodGrad)" />
    {Array.from({length: 14}).map((_, i) => <line key={i} x1={0} y1={420 + i * 110} x2={1080} y2={430 + i * 110} stroke="#4A2E1A" strokeWidth={4} opacity={0.6} />)}
    {candle && <Candle x={900} y={760} t={t} h={140} />}
    <TopDark />
  </g>
);
