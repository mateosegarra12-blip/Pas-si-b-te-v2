// MAX : le personnage maison du style jaune. Pieds à (0,0), hauteur ≈ 600 à l'échelle 1.
import React from 'react';

export type Pose = 'point' | 'loupe' | 'shock' | 'idle' | 'think' | 'shrug' | 'phone' | 'cheer';
const K = '#141414', JEAN = '#3f73c4', JEAN_D = '#2c5698', SKIN = '#f0bc93', HAIR = '#3b2516';

const Limb: React.FC<{d: string; color: string; w?: number}> = ({d, color, w = 23}) => (
  <>
    <path d={d} stroke={K} strokeWidth={w + 9} fill="none" strokeLinecap="round" />
    <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
  </>
);
const Hand: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 14}) => <circle cx={x} cy={y} r={r} fill={SKIN} stroke={K} strokeWidth={5} />;

const Arms: React.FC<{pose: Pose; side: 'back' | 'front'}> = ({pose, side}) => {
  if (pose === 'shock') return side === 'front' ? (
    <>
      <Limb d="M-52 -386 Q-92 -400 -58 -456" color={JEAN} />
      <Limb d="M52 -386 Q92 -400 58 -456" color={JEAN} />
      <Hand x={-48} y={-466} r={15} /><Hand x={48} y={-466} r={15} />
    </>
  ) : null;
  if (pose === 'cheer') return side === 'front' ? (
    <>
      <Limb d="M-52 -386 Q-96 -440 -86 -520" color={JEAN} />
      <Limb d="M52 -386 Q96 -440 86 -520" color={JEAN} />
      <Hand x={-86} y={-534} r={15} /><Hand x={86} y={-534} r={15} />
    </>
  ) : null;
  if (pose === 'shrug') return side === 'front' ? (
    <>
      <Limb d="M-52 -386 Q-110 -330 -120 -380" color={JEAN} />
      <Limb d="M52 -386 Q110 -330 120 -380" color={JEAN} />
      <Hand x={-124} y={-394} /><Hand x={124} y={-394} />
    </>
  ) : null;
  // bras gauche (arrière)
  if (side === 'back') return (
    <>
      <Limb d="M-52 -386 Q-66 -320 -62 -258" color={JEAN} />
      <Hand x={-62} y={-244} />
    </>
  );
  if (pose === 'point') return (
    <>
      <Limb d="M52 -386 Q100 -380 142 -392" color={JEAN} />
      <Hand x={158} y={-394} />
      <path d="M168 -398 L194 -400" stroke={K} strokeWidth={15} strokeLinecap="round" />
      <path d="M168 -398 L194 -400" stroke={SKIN} strokeWidth={7} strokeLinecap="round" />
    </>
  );
  if (pose === 'loupe') return (
    <>
      <Limb d="M52 -386 Q104 -370 96 -446" color={JEAN} />
      <path d="M100 -470 L120 -530" stroke={K} strokeWidth={18} strokeLinecap="round" />
      <path d="M100 -470 L120 -530" stroke="#f08a1c" strokeWidth={10} strokeLinecap="round" />
      <Hand x={98} y={-458} />
      <circle cx={132} cy={-566} r={38} fill="#cfeeff" fillOpacity={0.85} stroke={K} strokeWidth={7} />
      <circle cx={132} cy={-566} r={32} fill="none" stroke="#f08a1c" strokeWidth={6} />
      <path d="M114 -584 Q124 -594 138 -592" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </>
  );
  if (pose === 'think') return (
    <>
      <Limb d="M52 -386 Q86 -350 40 -440" color={JEAN} />
      <Hand x={30} y={-448} />
    </>
  );
  if (pose === 'phone') return (
    <>
      <Limb d="M52 -386 Q96 -340 70 -330" color={JEAN} />
      <rect x={52} y={-372} width={34} height={58} rx={6} fill="#1d2230" stroke={K} strokeWidth={4} transform="rotate(-12 69 -343)" />
      <Hand x={70} y={-326} />
    </>
  );
  return (
    <>
      <Limb d="M52 -386 Q66 -320 62 -258" color={JEAN} />
      <Hand x={62} y={-244} />
    </>
  );
};

const Face: React.FC<{pose: Pose; talk: boolean; blink: boolean}> = ({pose, talk, blink}) => {
  const shock = pose === 'shock';
  const smart = pose === 'loupe' || pose === 'think';
  const eyeRy = blink ? 1.5 : shock ? 11 : 8;
  return (
    <g>
      {smart ? (
        <path d="M-30 -504 Q-20 -516 -8 -506 M8 -500 Q20 -502 30 -498" stroke={K} strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : (
        <path d={shock ? 'M-30 -512 Q-20 -520 -8 -512 M8 -512 Q20 -520 30 -512' : 'M-30 -500 Q-20 -508 -8 -502 M8 -502 Q20 -508 30 -500'} stroke={K} strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
      <ellipse cx={-18} cy={-486} rx={shock ? 9 : 7} ry={eyeRy} fill="#fff" stroke={K} strokeWidth={3} />
      <ellipse cx={18} cy={-486} rx={shock ? 9 : 7} ry={eyeRy} fill="#fff" stroke={K} strokeWidth={3} />
      {!blink && <><circle cx={-16} cy={-485} r={4} fill={K} /><circle cx={20} cy={-485} r={4} fill={K} /></>}
      <path d="M0 -480 Q4 -470 -2 -466" stroke={K} strokeWidth={3} fill="none" strokeLinecap="round" />
      {shock ? (
        <ellipse cx={0} cy={-452} rx={9} ry={12} fill="#5a1c1c" stroke={K} strokeWidth={4} />
      ) : talk ? (
        <path d="M-13 -456 Q0 -452 14 -456 Q12 -440 0 -438 Q-12 -440 -13 -456 Z" fill="#5a1c1c" stroke={K} strokeWidth={4} />
      ) : (
        <path d="M-14 -452 Q0 -442 16 -454" stroke={K} strokeWidth={4} fill="#fff" strokeLinecap="round" />
      )}
    </g>
  );
};

export const Max: React.FC<{x: number; y: number; s?: number; pose?: Pose; walk?: number; talk?: boolean; t: number}> = ({x, y, s = 0.8, pose = 'idle', walk = 0, talk = false, t}) => {
  const swing = walk ? Math.sin(walk * Math.PI * 2) * 20 : 0;
  const bob = walk ? Math.abs(Math.sin(walk * Math.PI * 2)) * -10 : Math.sin(t * 2.4) * 3;
  const blink = (t % 3.7) < 0.09;
  const Leg = (sx: number, a: number) => (
    <g transform={`rotate(${a} ${sx * 18} -228)`}>
      <Limb d={`M${sx * 18} -228 L${sx * 24} -22`} color="#2b2f3a" w={27} />
      <path d={sx < 0 ? 'M-52 -4 Q-52 -30 -30 -30 L-12 -30 Q-6 -16 -6 -4 Z' : 'M52 -4 Q52 -30 30 -30 L12 -30 Q6 -16 6 -4 Z'} fill="#fff" stroke={K} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s}) rotate(${walk ? 0 : Math.sin(t * 3.1) * 2.2} 0 0)`}>
      <ellipse cx={0} cy={0} rx={80} ry={12} fill="#000" opacity={0.15} />
      <Arms pose={pose} side="back" />
      {Leg(-1, swing)}
      {Leg(1, -swing)}
      {/* t-shirt */}
      <path d="M-30 -400 L30 -400 L34 -222 L-34 -222 Z" fill="#fff" stroke={K} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={0} cy={-330} r={15} fill="#e2463c" stroke={K} strokeWidth={3} />
      <text x={0} y={-323} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={20} fill="#fff">€</text>
      {/* veste */}
      <path d="M-58 -396 Q-64 -300 -50 -218 L-22 -218 L-24 -396 Z" fill={JEAN} stroke={K} strokeWidth={5} strokeLinejoin="round" />
      <path d="M58 -396 Q64 -300 50 -218 L22 -218 L24 -396 Z" fill={JEAN} stroke={K} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-52 -240 L-23 -240 M52 -240 L23 -240" stroke={JEAN_D} strokeWidth={5} />
      <path d="M-24 -398 L-8 -372 L-30 -380 Z M24 -398 L8 -372 L30 -380 Z" fill={JEAN_D} stroke={K} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-12} y={-428} width={24} height={30} fill="#e6ad83" stroke={K} strokeWidth={5} />
      <ellipse cx={-44} cy={-478} rx={10} ry={14} fill="#e6ad83" stroke={K} strokeWidth={5} />
      <ellipse cx={44} cy={-478} rx={10} ry={14} fill="#e6ad83" stroke={K} strokeWidth={5} />
      <path d="M-42 -500 Q-44 -436 -20 -424 Q0 -416 20 -424 Q44 -436 42 -500 Q40 -540 0 -540 Q-40 -540 -42 -500 Z" fill={SKIN} stroke={K} strokeWidth={5} />
      <path d="M-38 -470 Q-36 -432 -18 -424 Q0 -416 18 -424 Q36 -432 38 -470 Q30 -446 14 -446 Q0 -452 -14 -446 Q-30 -446 -38 -470 Z" fill="#4a2f1f" opacity={0.85} />
      <path d="M-46 -486 Q-56 -530 -30 -552 Q-20 -578 8 -570 Q30 -590 46 -566 Q62 -548 48 -520 Q50 -500 44 -486 Q40 -512 26 -522 Q8 -510 -12 -520 Q-30 -512 -38 -500 Z" fill={HAIR} stroke={K} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-10 -560 Q10 -548 30 -562" stroke="#5b3a22" strokeWidth={5} fill="none" strokeLinecap="round" />
      <Face pose={pose} talk={talk} blink={blink} />
      <Arms pose={pose} side="front" />
    </g>
  );
};

// Visage seul dans un rond (avatar de fin)
export const MaxAvatar: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#f4c53d" stroke="#fff" strokeWidth={10} />
    <clipPath id="avclip"><circle cx={x} cy={y} r={r - 5} /></clipPath>
    <g clipPath="url(#avclip)">
      <Max x={x} y={y + 490 * (r / 110)} s={r / 110} pose="idle" t={t} />
    </g>
  </g>
);
