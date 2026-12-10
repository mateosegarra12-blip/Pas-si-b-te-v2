// Kit du style jaune : décors, objets, étiquettes. Toutes les coordonnées en px (1080×1920).
import React from 'react';
import {backOut, clamp, easeOut, pop, prog} from './anim';

export const K = '#141414';
export const Y = '#f4c53d';
export const GROUND = 1150;
export const RED = '#ff3b30';
export const GREEN = '#1fa463';
export const BLUE = '#2f6fbd';
export const F = "'Oswald', 'Inter', sans-serif";
export const FI = "'Inter', sans-serif";

/* ---------------- DÉCORS ---------------- */
const Cloud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0 Q-6 -26 20 -30 Q30 -52 56 -42 Q78 -54 90 -30 Q114 -28 108 0 Z" fill="#fff" stroke={K} strokeWidth={5} strokeLinejoin="round" />
);
const House: React.FC<{x: number; w?: number; h?: number}> = ({x, w = 110, h = 80}) => (
  <g>
    <path d={`M${x} ${GROUND} L${x} ${GROUND - h} L${x + w / 2} ${GROUND - h - 46} L${x + w} ${GROUND - h} L${x + w} ${GROUND} Z`} fill="#f7d77a" stroke="#d9a72c" strokeWidth={4} />
    <rect x={x + w / 2 - 14} y={GROUND - 46} width={28} height={46} fill="#e9be4f" />
    <rect x={x + 14} y={GROUND - h + 16} width={22} height={22} fill="#e9be4f" />
  </g>
);
export const Outdoor: React.FC<{t: number; seed?: number}> = ({t, seed = 0}) => {
  const d = (t * 14) % 1400;
  return (
    <g>
      <rect width={1080} height={GROUND} fill={Y} />
      {[[60, 300], [520, 210], [860, 380], [300, 520]].map(([x, y], i) => (
        <Cloud key={i} x={((x + seed * 170 - d * (0.6 + i * 0.15)) % 1400 + 1400) % 1400 - 160} y={y} s={1.1} />
      ))}
      <path d={`M0 ${GROUND} L0 980 L70 980 L70 930 L150 930 L150 1000 L230 1000 L230 900 L320 900 L320 990 L420 990 L420 940 L520 940 L520 880 L610 880 L610 980 L700 980 L700 920 L820 920 L820 990 L900 990 L900 940 L1080 940 L1080 ${GROUND} Z`} fill="#efb52a" opacity={0.75} />
      {[0, 130, 290, 470, 640, 800, 960].map((x, i) => <House key={i} x={x - (seed % 2) * 60} h={70 + ((i + seed) % 3) * 14} />)}
      <circle cx={250} cy={GROUND - 40} r={34} fill="#8cc152" stroke="#5f9b2f" strokeWidth={4} />
      <circle cx={700} cy={GROUND - 36} r={30} fill="#8cc152" stroke="#5f9b2f" strokeWidth={4} />
    </g>
  );
};
export const Wall: React.FC<{color?: string; stripe?: string}> = ({color = '#f6c443', stripe = '#eab532'}) => (
  <g>
    <rect width={1080} height={GROUND} fill={color} />
    {Array.from({length: 14}, (_, i) => <rect key={i} x={i * 80 + 30} y={0} width={26} height={GROUND} fill={stripe} opacity={0.55} />)}
    <rect y={GROUND - 26} width={1080} height={26} fill="#fff7e0" stroke={K} strokeWidth={4} />
  </g>
);
export const Peach: React.FC = () => (
  <g>
    <rect width={1080} height={GROUND} fill="#f3c9a6" />
    <rect x={60} y={560} width={70} height={60} fill="#e9b48f" stroke="#d99d77" strokeWidth={4} />
    <rect x={950} y={600} width={60} height={60} fill="#e9b48f" stroke="#d99d77" strokeWidth={4} />
  </g>
);
export const Ground: React.FC<{kind: 'road' | 'wood' | 'tiles'; t: number}> = ({kind}) => {
  if (kind === 'road') return (
    <g>
      <rect y={GROUND} width={1080} height={1920 - GROUND} fill="#3a3c43" />
      <rect y={GROUND - 4} width={1080} height={10} fill={K} />
      {Array.from({length: 9}, (_, i) => <rect key={i} x={i * 130 + 20} y={1520} width={80} height={14} fill="#fff" />)}
    </g>
  );
  if (kind === 'wood') return (
    <g>
      <rect y={GROUND} width={1080} height={1920 - GROUND} fill="#b9773f" />
      {Array.from({length: 12}, (_, i) => <rect key={i} x={i * 95} y={GROUND} width={4} height={1920 - GROUND} fill="#9c5f2c" />)}
      <rect y={GROUND - 4} width={1080} height={10} fill={K} />
    </g>
  );
  return (
    <g>
      <rect y={GROUND} width={1080} height={1920 - GROUND} fill="#a9abb0" />
      {Array.from({length: 8}, (_, i) => <rect key={i} x={0} y={GROUND + i * 100} width={1080} height={3} fill="#8d8f95" />)}
      {Array.from({length: 10}, (_, i) => <rect key={i} x={i * 120} y={GROUND} width={3} height={1920 - GROUND} fill="#8d8f95" />)}
      <rect y={GROUND - 4} width={1080} height={10} fill={K} />
    </g>
  );
};

/* ---------------- ÉTIQUETTES & INFOS ---------------- */
// apparition : pop centré sur (x,y)
export const Pop: React.FC<{t: number; t0: number; x: number; y: number; t1?: number; rot?: number; children: React.ReactNode}> = ({t, t0, x, y, t1, rot = 0, children}) => {
  if (t < t0) return null;
  let s = pop(t, t0);
  if (t1 !== undefined && t > t1) s *= 1 - easeOut(prog(t, t1, 0.18));
  if (s <= 0.001) return null;
  const ph = (x * 0.013 + y * 0.007) % 6.28;
  const fy = Math.sin(t * 3 + ph) * 7;
  const fr = Math.sin(t * 2.2 + ph) * 1.6;
  return <g transform={`translate(${x} ${y + fy}) rotate(${rot + fr}) scale(${s})`}>{children}</g>;
};
// mesure approximative d'un texte
const tw = (txt: string, size: number, k = 0.56) => txt.length * size * k;

export const Pill: React.FC<{text: string; bg?: string; fg?: string; size?: number}> = ({text, bg = K, fg = '#fff', size = 34}) => {
  const w = tw(text, size, 0.55) + 40;
  return (
    <g>
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.7} rx={14} fill={bg} stroke={K} strokeWidth={4} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FI} fontWeight={800} fontSize={size} fill={fg}>{text}</text>
    </g>
  );
};
export const BigNum: React.FC<{text: string; color?: string; size?: number; box?: boolean}> = ({text, color = '#fff', size = 130, box = false}) => {
  const w = tw(text, size, 0.6) + 60;
  return (
    <g>
      {box && <rect x={-w / 2} y={-size * 0.82} width={w} height={size * 1.15} rx={18} fill={GREEN} stroke={K} strokeWidth={7} />}
      <text x={0} y={size * 0.2} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={size} fill={box ? '#fff' : color} stroke={K} strokeWidth={box ? 0 : 12} paintOrder="stroke" letterSpacing={-2}>{text}</text>
    </g>
  );
};
export const Stamp: React.FC<{text: string; color?: string; size?: number}> = ({text, color = RED, size = 54}) => {
  const w = tw(text, size, 0.62) + 50;
  return (
    <g transform="rotate(-6)">
      <rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.6} rx={10} fill="#fff" stroke={color} strokeWidth={8} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={size} fill={color}>{text}</text>
    </g>
  );
};
// rectangle pointillé + flèche d'accroche (se dessine)
export const HookMark: React.FC<{t: number; t0: number; x: number; y: number; w: number; h: number}> = ({t, t0, x, y, w, h}) => {
  const p = easeOut(prog(t, t0, 0.35));
  const pa = easeOut(prog(t, t0 + 0.25, 0.25));
  if (p <= 0) return null;
  const per = 2 * (w + h);
  const blink = t > t0 + 0.6 ? (Math.floor((t - t0) * 4) % 2 === 0 ? 1 : 0.55) : 1;
  return (
    <g opacity={blink}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={16} fill="none" stroke={RED} strokeWidth={9} strokeDasharray={`${per * p} ${per}`} />
      <g opacity={pa} transform={`translate(${x - w / 2 - 30 - (1 - pa) * 60} ${y + h / 2 + 40})`}>
        <path d="M-70 60 Q-30 20 0 0" stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M-26 -4 L2 -2 L-6 26" stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};
// carte blanche à bandeau bleu (écran / document)
export type Row = {label: string; value?: string; t0: number; check?: number; valueColor?: string; strike?: number};
export const Card: React.FC<{t: number; title: string; w?: number; rows: Row[]; headColor?: string; rowH?: number}> = ({t, title, w = 620, rows, headColor = BLUE, rowH = 84}) => {
  const h = 86 + rows.length * rowH + 20;
  return (
    <g>
      <rect x={-w / 2 + 8} y={8} width={w} height={h} rx={18} fill="#000" opacity={0.18} />
      <rect x={-w / 2} y={0} width={w} height={h} rx={18} fill="#fff" stroke={K} strokeWidth={6} />
      <path d={`M${-w / 2} 18 Q${-w / 2} 0 ${-w / 2 + 18} 0 L${w / 2 - 18} 0 Q${w / 2} 0 ${w / 2} 18 L${w / 2} 70 L${-w / 2} 70 Z`} fill={headColor} stroke={K} strokeWidth={6} />
      <text x={-w / 2 + 28} y={48} fontFamily={FI} fontWeight={900} fontSize={32} fill="#fff">{title}</text>
      {rows.map((r, i) => {
        if (t < r.t0) return null;
        const p = easeOut(prog(t, r.t0, 0.25));
        const y = 86 + i * rowH;
        const checked = r.check !== undefined && t >= r.check;
        const cs = r.check !== undefined ? backOut(prog(t, r.check, 0.25)) : 0;
        return (
          <g key={i} opacity={p} transform={`translate(${(1 - p) * 40} 0)`}>
            {r.check !== undefined && (
              <g>
                <rect x={-w / 2 + 26} y={y + 14} width={46} height={46} rx={8} fill="#fff" stroke={K} strokeWidth={5} />
                {checked && <path transform={`translate(${-w / 2 + 49} ${y + 37}) scale(${cs})`} d="M-14 0 L-4 12 L16 -14" stroke={GREEN} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              </g>
            )}
            <text x={-w / 2 + (r.check !== undefined ? 92 : 30)} y={y + 50} fontFamily={FI} fontWeight={700} fontSize={36} fill={K}>{r.label}</text>
            {r.value && (
              <g transform={`translate(${w / 2 - 30} ${y + 37})`}>
                <rect x={-tw(r.value, 34, 0.6) - 26} y={-28} width={tw(r.value, 34, 0.6) + 26} height={56} rx={12} fill={r.valueColor ?? GREEN} stroke={K} strokeWidth={4} />
                <text x={-13} y={12} textAnchor="end" fontFamily={FI} fontWeight={900} fontSize={34} fill="#fff">{r.value}</text>
              </g>
            )}
            {r.strike !== undefined && t >= r.strike && (
              <path d={`M${-w / 2 + 20} ${y + 38} L${-w / 2 + 20 + (w - 40) * easeOut(prog(t, r.strike, 0.25))} ${y + 38}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
            )}
            {i < rows.length - 1 && <rect x={-w / 2 + 20} y={y + rowH - 2} width={w - 40} height={2} fill="#ddd" />}
          </g>
        );
      })}
    </g>
  );
};
export const Calendar: React.FC<{day: string; month: string; s?: number}> = ({day, month, s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-104} y={-94} width={216} height={216} rx={20} fill="#000" opacity={0.18} />
    <rect x={-110} y={-100} width={220} height={220} rx={20} fill="#fff" stroke={K} strokeWidth={7} />
    <path d="M-110 -80 Q-110 -100 -90 -100 L90 -100 Q110 -100 110 -80 L110 -36 L-110 -36 Z" fill={RED} stroke={K} strokeWidth={7} />
    <text x={0} y={-54} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={30} fill="#fff">{month}</text>
    <text x={0} y={86} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={120} fill={K}>{day}</text>
    <rect x={-70} y={-116} width={16} height={36} rx={6} fill="#ccc" stroke={K} strokeWidth={4} />
    <rect x={54} y={-116} width={16} height={36} rx={6} fill="#ccc" stroke={K} strokeWidth={4} />
  </g>
);

/* ---------------- OBJETS ---------------- */
export const Building: React.FC<{x: number; label?: string; flash?: boolean}> = ({x, label = 'FINANZAMT', flash}) => {
  const y = GROUND;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-230} y={-330} width={460} height={330} fill="#e8e2d2" stroke={K} strokeWidth={6} />
      <path d="M-260 -330 L0 -440 L260 -330 Z" fill="#cfc6b0" stroke={K} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-250} y={-344} width={500} height={22} fill="#d8cfb9" stroke={K} strokeWidth={5} />
      {[-170, -85, 85, 170].map((cx) => <rect key={cx} x={cx - 18} y={-300} width={36} height={300} fill="#f5f1e6" stroke={K} strokeWidth={5} />)}
      <rect x={-50} y={-150} width={100} height={150} fill="#5b7fb8" stroke={K} strokeWidth={6} />
      <path d="M-50 -150 Q0 -200 50 -150" fill="#5b7fb8" stroke={K} strokeWidth={6} />
      <rect x={-160} y={-300} width={320} height={64} rx={8} fill={flash ? '#fff' : '#1d2b4a'} stroke={K} strokeWidth={5} />
      <text x={0} y={-255} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={label.length > 10 ? 30 : 40} fill={flash ? '#1d2b4a' : '#fff'}>{label}</text>
      <g transform="translate(120 -470)">
        <rect x={0} y={0} width={6} height={110} fill={K} />
        <rect x={6} y={4} width={84} height={18} fill="#141414" /><rect x={6} y={22} width={84} height={18} fill="#dd0000" /><rect x={6} y={40} width={84} height={18} fill="#ffce00" />
      </g>
    </g>
  );
};
export const Desk: React.FC<{x: number; laptop?: boolean}> = ({x, laptop = true}) => (
  <g transform={`translate(${x} ${GROUND})`}>
    <rect x={-200} y={-190} width={400} height={34} rx={6} fill="#a8683a" stroke={K} strokeWidth={6} />
    <rect x={-180} y={-156} width={26} height={156} fill="#8d5429" stroke={K} strokeWidth={5} />
    <rect x={154} y={-156} width={26} height={156} fill="#8d5429" stroke={K} strokeWidth={5} />
    <rect x={40} y={-156} width={120} height={120} fill="#a8683a" stroke={K} strokeWidth={5} />
    {laptop && (
      <g>
        <path d="M-110 -190 L-90 -310 L70 -310 L60 -190 Z" fill="#c9ced8" stroke={K} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-80 -296 L58 -296 L50 -206 L-96 -206 Z" fill="#2f6fbd" />
        <rect x={-130} y={-198} width={230} height={14} rx={5} fill="#aeb4c0" stroke={K} strokeWidth={5} />
      </g>
    )}
  </g>
);
export const Cabinet: React.FC<{x: number; t: number; labels: string[]; openAt: number[]; hot?: number; hotAt?: number}> = ({x, t, labels, openAt, hot, hotAt = 0}) => (
  <g transform={`translate(${x} ${GROUND})`}>
    <rect x={-150} y={-560} width={300} height={560} rx={10} fill="#7b8a99" stroke={K} strokeWidth={7} />
    <rect x={-160} y={-570} width={320} height={26} rx={6} fill="#5f6d7b" stroke={K} strokeWidth={6} />
    {labels.map((lb, i) => {
      const y0 = -530 + i * 130;
      const o = openAt[i] !== undefined ? easeOut(prog(t, openAt[i], 0.25)) * 70 : 0;
      const isHot = hot === i && t >= hotAt;
      const pulse = isHot ? 1 + 0.06 * Math.sin((t - hotAt) * 14) : 1;
      return (
        <g key={i} transform={`translate(${-o * 0.5} 0)`}>
          <rect x={-130 - o} y={y0} width={260 + o} height={112} rx={8} fill={isHot ? '#ffdede' : '#9aa8b6'} stroke={isHot ? RED : K} strokeWidth={isHot ? 9 : 6} />
          <rect x={-40} y={y0 + 70} width={80} height={16} rx={6} fill="#5f6d7b" stroke={K} strokeWidth={4} />
          <g transform={`translate(0 ${y0 + 38}) scale(${pulse})`}>
            <rect x={-70} y={-26} width={140} height={48} rx={6} fill="#fff" stroke={K} strokeWidth={4} />
            <text x={0} y={12} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={34} fill={isHot ? RED : K}>{lb}</text>
          </g>
        </g>
      );
    })}
  </g>
);
// petit bonhomme générique (figurant gris ou perso en couleur)
export const Person: React.FC<{x: number; y?: number; s?: number; shirt?: string; pants?: string; hair?: string; skin?: string; walk?: number; grey?: boolean; long?: boolean; arms?: 'down' | 'up'}> = ({x, y = GROUND, s = 1, shirt = '#e2463c', pants = '#2b2f3a', hair = '#3b2516', skin = '#f0bc93', walk = 0, grey = false, long = false, arms = 'down'}) => {
  if (grey) { shirt = '#a9acb2'; pants = '#7d8086'; hair = '#5d6066'; skin = '#c4c6ca'; }
  const sw = walk ? Math.sin(walk * Math.PI * 2) * 18 : 0;
  const ol = grey ? '#3a3a3a' : K;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`rotate(${sw} -12 -190)`}><path d="M-12 -190 L-15 -12" stroke={ol} strokeWidth={30} strokeLinecap="round" /><path d="M-12 -190 L-15 -12" stroke={pants} strokeWidth={21} strokeLinecap="round" /></g>
      <g transform={`rotate(${-sw} 12 -190)`}><path d="M12 -190 L15 -12" stroke={ol} strokeWidth={30} strokeLinecap="round" /><path d="M12 -190 L15 -12" stroke={pants} strokeWidth={21} strokeLinecap="round" /></g>
      <path d="M-40 -320 Q-46 -250 -36 -180 L36 -180 Q46 -250 40 -320 Q0 -334 -40 -320 Z" fill={shirt} stroke={ol} strokeWidth={5} />
      {arms === 'up' ? (
        <g><path d="M-36 -310 L-70 -400 M36 -310 L70 -400" stroke={ol} strokeWidth={22} strokeLinecap="round" /><path d="M-36 -310 L-70 -400 M36 -310 L70 -400" stroke={shirt} strokeWidth={14} strokeLinecap="round" /></g>
      ) : (
        <g><path d="M-38 -310 L-46 -210 M38 -310 L46 -210" stroke={ol} strokeWidth={22} strokeLinecap="round" /><path d="M-38 -310 L-46 -210 M38 -310 L46 -210" stroke={shirt} strokeWidth={14} strokeLinecap="round" /></g>
      )}
      <rect x={-9} y={-352} width={18} height={26} fill={skin} stroke={ol} strokeWidth={4} />
      <circle cx={0} cy={-372} r={36} fill={skin} stroke={ol} strokeWidth={5} />
      <path d={long ? 'M-38 -372 Q-44 -420 0 -414 Q44 -420 38 -372 L42 -320 L28 -330 Q30 -380 0 -392 Q-30 -380 -28 -330 L-42 -320 Z' : 'M-36 -378 Q-34 -416 0 -414 Q34 -416 36 -378 Q22 -394 0 -392 Q-22 -394 -36 -378 Z'} fill={hair} stroke={ol} strokeWidth={4} />
      {!grey && <><circle cx={-12} cy={-372} r={4} fill={K} /><circle cx={14} cy={-372} r={4} fill={K} /><path d="M-10 -352 Q2 -344 14 -352" stroke={K} strokeWidth={4} fill="none" strokeLinecap="round" /></>}
    </g>
  );
};
export const Phone: React.FC<{w?: number; h?: number; children?: React.ReactNode}> = ({w = 440, h = 820, children}) => (
  <g>
    <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w} height={h} rx={56} fill="#000" opacity={0.2} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={56} fill="#1d2230" stroke={K} strokeWidth={7} />
    <rect x={-w / 2 + 22} y={-h / 2 + 22} width={w - 44} height={h - 44} rx={40} fill="#fff" />
    <rect x={-50} y={-h / 2 + 30} width={100} height={20} rx={10} fill="#1d2230" />
    {children}
  </g>
);
export const Car: React.FC<{x: number; t: number; label?: string}> = ({x, t, label = 'FAHRSCHULE'}) => {
  const wr = t * 600;
  return (
    <g transform={`translate(${x} ${GROUND + 10})`}>
      <path d="M-200 -60 L-190 -130 L-110 -140 L-60 -210 L90 -210 L150 -140 L210 -125 L215 -60 Z" fill="#2f6fbd" stroke={K} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-45 -195 L-90 -140 L0 -140 L0 -195 Z M20 -195 L20 -140 L125 -140 L80 -195 Z" fill="#cfeeff" stroke={K} strokeWidth={5} />
      <rect x={-200} y={-80} width={415} height={20} fill="#245a9c" />
      {[-120, 130].map((cx) => (
        <g key={cx} transform={`translate(${cx} -55) rotate(${wr})`}>
          <circle r={44} fill="#222" stroke={K} strokeWidth={6} /><circle r={18} fill="#bbb" />
          <rect x={-3} y={-30} width={6} height={60} fill="#888" />
        </g>
      ))}
      <rect x={-5} y={-130} width={6} height={0} />
    </g>
  );
};
export const Shredder: React.FC<{x: number; t: number; feedAt: number}> = ({x, t, feedAt}) => {
  const p = prog(t, feedAt, 1.0);
  const shake = t > feedAt && p < 1 ? Math.sin(t * 60) * 3 : 0;
  return (
    <g transform={`translate(${x + shake} ${GROUND})`}>
      {/* document qui descend */}
      {p < 1 && (
        <g transform={`translate(0 ${-470 + p * 200})`}>
          <clipPath id="shclip"><rect x={-200} y={-400} width={400} height={400 - p * 200 + 160} /></clipPath>
          <g clipPath="url(#shclip)">
            <rect x={-95} y={-130} width={190} height={250} rx={8} fill="#fff" stroke={K} strokeWidth={6} />
            <text x={0} y={-70} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={30} fill={K}>STEUER</text>
            <text x={0} y={10} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={62} fill={RED}>2022</text>
            <rect x={-60} y={40} width={120} height={10} fill="#ccc" /><rect x={-60} y={64} width={90} height={10} fill="#ccc" />
          </g>
        </g>
      )}
      <rect x={-140} y={-150} width={280} height={150} rx={12} fill="#4a4f5a" stroke={K} strokeWidth={6} />
      <rect x={-110} y={-136} width={220} height={122} rx={8} fill="#2b2f38" stroke={K} strokeWidth={4} />
      {/* lanières */}
      {t > feedAt && Array.from({length: 8}, (_, i) => (
        <rect key={i} x={-92 + i * 24} y={-136} width={13} height={Math.min(1, p * 1.3) * (90 + (i % 3) * 10)} fill="#fff" stroke={K} strokeWidth={3} />
      ))}
      <rect x={-150} y={-300} width={300} height={160} rx={14} fill="#6b7280" stroke={K} strokeWidth={6} />
      <rect x={-110} y={-308} width={220} height={18} rx={6} fill={K} />
      <circle cx={100} cy={-220} r={14} fill={t > feedAt && p < 1 ? '#4ade80' : '#555'} stroke={K} strokeWidth={4} />
    </g>
  );
};
export const Mailbox: React.FC<{x: number; label?: string}> = ({x, label = 'FINANZAMT'}) => (
  <g transform={`translate(${x} ${GROUND})`}>
    <rect x={-12} y={-260} width={24} height={260} fill="#555" stroke={K} strokeWidth={5} />
    <rect x={-100} y={-470} width={200} height={230} rx={20} fill="#ffcc00" stroke={K} strokeWidth={7} />
    <rect x={-70} y={-430} width={140} height={20} rx={8} fill={K} />
    <rect x={-80} y={-380} width={160} height={46} rx={8} fill="#fff" stroke={K} strokeWidth={4} />
    <text x={0} y={-347} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={label.length > 9 ? 22 : 28} fill={K}>{label}</text>
  </g>
);
export const Envelope: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-90} y={-58} width={180} height={116} rx={8} fill="#fff" stroke={K} strokeWidth={6} />
    <path d="M-90 -58 L0 12 L90 -58" fill="none" stroke={K} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
export const People10: React.FC<{t: number; t0: number; green: number}> = ({t, t0, green}) => (
  <g>
    {Array.from({length: 10}, (_, i) => {
      const ti = t0 + i * 0.07;
      const s = pop(t, ti, 0.22);
      const isG = i < green && t > t0 + 0.9 + i * 0.05;
      return (
        <g key={i} transform={`translate(${(i - 4.5) * 92} 0) scale(${s})`}>
          <circle cx={0} cy={-62} r={24} fill={isG ? GREEN : '#a9acb2'} stroke={K} strokeWidth={5} />
          <path d="M-34 10 Q-34 -32 0 -32 Q34 -32 34 10 Z" fill={isG ? GREEN : '#a9acb2'} stroke={K} strokeWidth={5} />
        </g>
      );
    })}
  </g>
);
export const Bubble: React.FC<{text: string; w?: number}> = ({text, w}) => {
  const ww = w ?? tw(text, 38, 0.55) + 60;
  return (
    <g>
      <rect x={-ww / 2} y={-50} width={ww} height={100} rx={40} fill="#fff" stroke={K} strokeWidth={6} />
      <path d="M-60 46 L-90 90 L-20 48" fill="#fff" stroke={K} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-58} y={40} width={36} height={12} fill="#fff" />
      <text x={0} y={14} textAnchor="middle" fontFamily={FI} fontWeight={800} fontSize={38} fill={K}>{text}</text>
    </g>
  );
};
export const Exclaim: React.FC = () => (
  <g>
    <circle r={46} fill={RED} stroke={K} strokeWidth={6} />
    <text y={24} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={70} fill="#fff">!</text>
  </g>
);
export const Button: React.FC<{text: string; bg?: string}> = ({text, bg = GREEN}) => {
  const w = tw(text, 40, 0.58) + 70;
  return (
    <g>
      <rect x={-w / 2 + 6} y={-38} width={w} height={84} rx={42} fill={K} />
      <rect x={-w / 2} y={-44} width={w} height={84} rx={42} fill={bg} stroke={K} strokeWidth={6} />
      <text x={0} y={12} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={40} fill="#fff">{text}</text>
    </g>
  );
};
export const clampT = clamp;
