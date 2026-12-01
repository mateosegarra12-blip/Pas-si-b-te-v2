import React from 'react';
import {C, FONT, STROKE} from '../brand';

// Objets de décor interactifs. Origine : au sol (ou au point d'accroche pour la lampe).

export const Lamp: React.FC<{on: number; t: number; cord?: number}> = ({on, t, cord = 260}) => {
  const sway = Math.sin(t * 1.3) * 2;
  return (
    <g transform={`rotate(${sway})`}>
      {on > 0 && (
        <g opacity={on}>
          <path d={`M-70,${cord + 70} L70,${cord + 70} L330,${cord + 760} L-330,${cord + 760} Z`} fill="rgba(255,240,170,0.28)" />
          <circle cx={0} cy={cord + 90} r={160} fill="rgba(255,236,150,0.35)" />
        </g>
      )}
      <line x1={0} y1={-400} x2={0} y2={cord} stroke={C.ink} strokeWidth={8} />
      <path d={`M-110,${cord + 70} Q-90,${cord} 0,${cord} Q90,${cord} 110,${cord + 70} Z`} fill="#FF6B5E" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
      <circle cx={0} cy={cord + 88} r={34} fill={on > 0.5 ? '#FFF3A8' : '#E8E3D0'} stroke={C.ink} strokeWidth={STROKE} />
      {on > 0.5 && <circle cx={-10} cy={cord + 80} r={10} fill="white" />}
    </g>
  );
};

export const Table: React.FC<{food?: string; t: number}> = ({food = 'pasta', t}) => (
  <g>
    <ellipse cx={0} cy={6} rx={300} ry={26} fill="rgba(30,27,58,0.2)" />
    <rect x={-250} y={-150} width={26} height={150} rx={8} fill="#A0623A" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={224} y={-150} width={26} height={150} rx={8} fill="#A0623A" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-300} y={-190} width={600} height={46} rx={14} fill="#C47A47" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-290} y={-186} width={580} height={12} rx={6} fill="#E09A63" />
    {/* assiette */}
    <ellipse cx={-90} cy={-196} rx={110} ry={26} fill="white" stroke={C.ink} strokeWidth={STROKE} />
    {food === 'pasta' && (
      <g>
        <ellipse cx={-90} cy={-212} rx={66} ry={26} fill="#FFD36B" stroke={C.ink} strokeWidth={5} />
        <path d="M-130,-214 q10,-12 20,0 t20,0 t20,0 t20,0" fill="none" stroke="#E8A93A" strokeWidth={6} strokeLinecap="round" />
        <circle cx={-90} cy={-226} r={13} fill="#E8453C" stroke={C.ink} strokeWidth={4} />
      </g>
    )}
    {/* verre */}
    <path d="M120,-196 L112,-292 L176,-292 L168,-196 Z" fill="rgba(170,225,255,0.6)" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M116,-250 L172,-250 L168,-200 L120,-200 Z" fill="rgba(80,180,255,0.6)" />
    {/* vapeur */}
    {[0, 1].map((k) => (
      <path key={k} d={`M${-110 + k * 40},${-250 - ((t * 40 + k * 30) % 60)} q12,-16 0,-32 q-12,-16 0,-32`} fill="none" stroke="white" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
    ))}
  </g>
);

// ---------- Bibliothèque V2.4 : objets scientifiques génériques ----------

export const Molecule: React.FC<{t: number; center?: string; atom?: string; label?: string}> = ({t, center = '#F08A3C', atom = '#9FD8FF', label}) => {
  const pts = Array.from({length: 6}).map((_, k) => {
    const a = (k / 6) * Math.PI * 2 + t * 0.6;
    return {x: Math.cos(a) * 120, y: Math.sin(a) * 120};
  });
  return (
    <g>
      {pts.map((q, k) => <line key={'l' + k} x1={0} y1={0} x2={q.x} y2={q.y} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />)}
      {pts.map((q, k) => (
        <g key={k}>
          <circle cx={q.x} cy={q.y} r={36} fill={atom} stroke={C.ink} strokeWidth={STROKE} />
          <circle cx={q.x - 10} cy={q.y - 12} r={9} fill="white" opacity={0.8} />
        </g>
      ))}
      <circle r={62} fill={center} stroke={C.ink} strokeWidth={STROKE} />
      <circle cx={-18} cy={-20} r={14} fill="white" opacity={0.7} />
      {label && <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={50} fill="white" stroke={C.ink} strokeWidth={8} paintOrder="stroke">{label}</text>}
    </g>
  );
};

export const Ingot: React.FC<{color?: string; label?: string}> = ({color = '#E0853D', label = 'Cu'}) => (
  <g>
    <ellipse cx={0} cy={70} rx={170} ry={18} fill="rgba(30,27,58,0.2)" />
    <path d="M-160,60 L-110,-50 L110,-50 L160,60 Z" fill={color} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M-110,-50 L110,-50 L96,-20 L-96,-20 Z" fill="white" opacity={0.35} />
    <text y={42} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={86} fill="white" stroke={C.ink} strokeWidth={10} paintOrder="stroke">{label}</text>
  </g>
);

export const Brain: React.FC<{t: number; color?: string}> = ({t, color = '#FF9BC0'}) => (
  <g transform={`scale(${1 + Math.sin(t * 3) * 0.02})`}>
    <path d="M-110,10 C-140,-40 -110,-100 -60,-100 C-40,-130 20,-130 40,-104 C90,-110 130,-70 118,-20 C150,10 130,70 80,74 C60,104 0,104 -20,84 C-60,104 -120,80 -110,10 Z" fill={color} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M-60,-60 C-30,-40 -70,-10 -40,10 M10,-90 C0,-50 40,-40 20,0 M70,-40 C40,-20 80,20 50,40 M-70,40 C-40,30 -30,60 0,50" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
    <path d="M0,-110 L0,90" stroke={C.ink} strokeWidth={6} opacity={0.5} />
  </g>
);

export const Neuron: React.FC<{t: number; color?: string}> = ({t, color = '#FFD23F'}) => {
  const glow = 0.5 + Math.sin(t * 9) * 0.25;
  return (
    <g>
      <circle r={70} fill={color} opacity={0.25 * glow} />
      {[0, 1, 2, 3, 4].map((k) => {
        const a = (k / 5) * Math.PI * 2;
        return <path key={k} d={`M0,0 Q${Math.cos(a + 0.4) * 40},${Math.sin(a + 0.4) * 40} ${Math.cos(a) * 62},${Math.sin(a) * 62}`} fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />;
      })}
      {[0, 1, 2, 3, 4].map((k) => {
        const a = (k / 5) * Math.PI * 2;
        return <path key={'c' + k} d={`M0,0 Q${Math.cos(a + 0.4) * 40},${Math.sin(a + 0.4) * 40} ${Math.cos(a) * 62},${Math.sin(a) * 62}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />;
      })}
      <circle r={28} fill={color} stroke={C.ink} strokeWidth={STROKE} />
      <circle cx={-8} cy={-9} r={8} fill="white" />
    </g>
  );
};

export const Ufo: React.FC<{t: number; beam: number}> = ({t, beam}) => (
  <g transform={`translate(0,${Math.sin(t * 2.5) * 10})`}>
    {beam > 0 && <path d={`M-70,40 L70,40 L${260 * beam},${900 * beam} L${-260 * beam},${900 * beam} Z`} fill="rgba(170,255,200,0.35)" />}
    <ellipse cy={-30} rx={90} ry={70} fill="rgba(170,230,255,0.8)" stroke={C.ink} strokeWidth={STROKE} />
    <ellipse cy={10} rx={230} ry={56} fill="#9AA6C9" stroke={C.ink} strokeWidth={STROKE} />
    <ellipse cy={0} rx={230} ry={20} fill="white" opacity={0.25} />
    {[-150, -75, 0, 75, 150].map((x, k) => <circle key={k} cx={x} cy={26} r={13} fill={Math.sin(t * 8 + k) > 0 ? '#FFE27A' : '#FF8FB8'} stroke={C.ink} strokeWidth={4} />)}
  </g>
);

export const Antennae: React.FC<{t: number}> = ({t}) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s} transform={`rotate(${s * 18 + Math.sin(t * 4 + s) * 6})`}>
        <path d="M0,0 L0,-150" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <circle cy={-160} r={26} fill="#7CF29A" stroke={C.ink} strokeWidth={STROKE} />
      </g>
    ))}
  </g>
);

// ---------- Bibliothèque V2.5 : nourriture, objets du quotidien, chambre ----------
export const Pizza: React.FC = () => (
  <g>
    <path d="M0,110 L-120,-90 Q0,-130 120,-90 Z" fill="#FFD36B" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M-120,-90 Q0,-130 120,-90 L112,-72 Q0,-108 -112,-72 Z" fill="#E29A4A" stroke={C.ink} strokeWidth={5} />
    {[[-30, -50], [36, -40], [0, 20], [-50, -10]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={16} fill="#E8453C" stroke={C.ink} strokeWidth={4} />)}
    <path d="M-60,30 q8,20 0,40" fill="none" stroke="#FFD36B" strokeWidth={12} strokeLinecap="round" />
  </g>
);
export const Melon: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M-150,-10 A150,150 0 0 0 150,-10 Z" fill="#3DBE6B" stroke={C.ink} strokeWidth={STROKE} />
    <path d="M-130,-10 A130,130 0 0 0 130,-10 Z" fill="#FF6B7A" />
    {[[-60, 30], [0, 60], [60, 30], [-30, 90], [30, 90]].map(([x, y], k) => <ellipse key={k} cx={x} cy={y} rx={7} ry={11} fill={C.ink} />)}
    <line x1={-150} y1={-10} x2={150} y2={-10} stroke={C.ink} strokeWidth={STROKE} />
    {[0, 1].map((k) => <circle key={k} cx={-40 + k * 90} cy={-20 - ((t * 50 + k * 30) % 60)} r={9} fill="#9FD8FF" stroke={C.ink} strokeWidth={3} />)}
  </g>
);
export const Cookie: React.FC = () => (
  <g>
    <circle r={100} fill="#D9A25B" stroke={C.ink} strokeWidth={STROKE} />
    {[[-40, -30], [30, -50], [40, 30], [-20, 40], [0, -5]].map(([x, y], k) => <ellipse key={k} cx={x} cy={y} rx={14} ry={11} fill="#5A3A2A" />)}
  </g>
);
export const Stopwatch: React.FC<{sec: number; color?: string}> = ({sec, color = '#FF4D5E'}) => (
  <g>
    <rect x={-26} y={-150} width={52} height={30} rx={8} fill={color} stroke={C.ink} strokeWidth={STROKE} />
    <circle r={120} fill={color} stroke={C.ink} strokeWidth={STROKE} />
    <circle r={96} fill="white" stroke={C.ink} strokeWidth={5} />
    {Array.from({length: 12}).map((_, k) => {
      const a = (k / 12) * Math.PI * 2;
      return <line key={k} x1={Math.cos(a) * 78} y1={Math.sin(a) * 78} x2={Math.cos(a) * 90} y2={Math.sin(a) * 90} stroke={C.ink} strokeWidth={5} />;
    })}
    <line x1={0} y1={0} x2={Math.sin((sec / 60) * Math.PI * 2 * 6) * 70} y2={-Math.cos((sec / 60) * Math.PI * 2 * 6) * 70} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
    <circle r={10} fill={C.ink} />
  </g>
);
export const Paper: React.FC<{label?: string}> = ({label = 'ÉTUDE'}) => (
  <g>
    <rect x={-110} y={-140} width={220} height={280} rx={12} fill="white" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-80} y={-110} width={160} height={36} rx={6} fill="#9FD8FF" />
    <text y={-82} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.ink}>{label}</text>
    {[-40, -10, 20, 50, 80].map((y) => <rect key={y} x={-80} y={y} width={y === 80 ? 90 : 160} height={12} rx={6} fill="#D5D8E6" />)}
  </g>
);
export const Magnifier: React.FC = () => (
  <g>
    <line x1={70} y1={70} x2={170} y2={170} stroke={C.ink} strokeWidth={44} strokeLinecap="round" />
    <line x1={70} y1={70} x2={170} y2={170} stroke="#A0623A" strokeWidth={28} strokeLinecap="round" />
    <circle r={100} fill="rgba(190,235,255,0.45)" stroke={C.ink} strokeWidth={STROKE * 1.6} />
    <path d="M-60,-30 A70,70 0 0 1 -20,-68" fill="none" stroke="white" strokeWidth={12} strokeLinecap="round" />
  </g>
);
export const Gamepad: React.FC = () => (
  <g>
    <path d="M-150,-50 Q-150,-90 -100,-90 L100,-90 Q150,-90 160,-40 L190,60 Q200,110 150,110 Q120,110 90,60 L-90,60 Q-120,110 -150,110 Q-200,110 -190,60 Z" fill="#4F5A8C" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <rect x={-120} y={-30} width={60} height={20} rx={4} fill={C.ink} />
    <rect x={-100} y={-50} width={20} height={60} rx={4} fill={C.ink} />
    {[[90, -40, '#FF4D5E'], [120, -10, '#3DD68C'], [60, -10, '#FFD23F'], [90, 20, '#3D7BFF']].map(([x, y, c], k) => <circle key={k} cx={x as number} cy={y as number} r={14} fill={c as string} stroke={C.ink} strokeWidth={4} />)}
  </g>
);
export const Swatch: React.FC<{kind: string}> = ({kind}) => {
  const fill = kind === 'wood' ? '#C47A47' : kind === 'carpet' ? '#C86BB0' : '#E8F1F5';
  return (
    <g>
      <rect x={-130} y={-90} width={260} height={180} rx={16} fill={fill} stroke={C.ink} strokeWidth={STROKE} />
      {kind === 'tile' && <g stroke="#AFC2CC" strokeWidth={6}><line x1={0} y1={-90} x2={0} y2={90} /><line x1={-130} y1={0} x2={130} y2={0} /></g>}
      {kind === 'wood' && <g stroke="#A0623A" strokeWidth={6}>{[-45, 0, 45].map((y) => <line key={y} x1={-130} y1={y} x2={130} y2={y} />)}</g>}
      {kind === 'carpet' && <g fill="#A84E94">{Array.from({length: 24}).map((_, k) => <circle key={k} cx={-110 + (k % 6) * 44} cy={-70 + Math.floor(k / 6) * 46} r={7} />)}</g>}
    </g>
  );
};
// Lit vu de face : partie arrière (tête de lit, oreiller) et couverture (devant le dormeur)
export const BedBack: React.FC = () => (
  <g>
    <ellipse cx={0} cy={6} rx={430} ry={28} fill="rgba(30,27,58,0.2)" />
    <rect x={-420} y={-330} width={60} height={330} rx={20} fill="#A0623A" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-400} y={-170} width={800} height={110} rx={30} fill="#F4F1EA" stroke={C.ink} strokeWidth={STROKE} />
    <ellipse cx={-280} cy={-190} rx={110} ry={50} fill="white" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={380} y={-230} width={40} height={230} rx={16} fill="#A0623A" stroke={C.ink} strokeWidth={STROKE} />
  </g>
);
export const Blanket: React.FC<{t: number; color?: string}> = ({t, color = '#7A8CFF'}) => {
  const b = Math.sin(t * 1.6) * 6;
  return (
    <g>
      <path d={`M-180,-120 Q-100,${-170 - b} 40,${-160 - b} Q250,${-160 - b} 400,-130 L400,-40 L-180,-40 Z`} fill={color} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
      <path d={`M-180,-120 Q-100,${-170 - b} 40,${-160 - b}`} fill="none" stroke="white" strokeWidth={10} opacity={0.4} />
      {[0, 120, 240].map((x) => <circle key={x} cx={x - 60} cy={-90} r={10} fill="white" opacity={0.5} />)}
    </g>
  );
};
export const Web: React.FC = () => (
  <g fill="none" stroke="white" strokeWidth={4} opacity={0.85}>
    {Array.from({length: 8}).map((_, k) => {
      const a = (k / 8) * Math.PI * 2;
      return <line key={k} x1={0} y1={0} x2={Math.cos(a) * 200} y2={Math.sin(a) * 200} />;
    })}
    {[50, 100, 150, 195].map((r) => <polygon key={r} points={Array.from({length: 8}).map((_, k) => `${Math.cos((k / 8) * Math.PI * 2) * r},${Math.sin((k / 8) * Math.PI * 2) * r}`).join(' ')} />)}
  </g>
);
export const Waves: React.FC<{t: number; color?: string}> = ({t, color = '#FFD23F'}) => (
  <g fill="none" strokeLinecap="round">
    {[0, 1, 2].map((k) => {
      const p = (t * 1.2 + k / 3) % 1;
      const r = 40 + p * 160;
      return (
        <g key={k} opacity={1 - p}>
          <path d={`M${-r},${-r * 0.3} A${r},${r} 0 0 1 ${r},${-r * 0.3}`} stroke={C.ink} strokeWidth={16} />
          <path d={`M${-r},${-r * 0.3} A${r},${r} 0 0 1 ${r},${-r * 0.3}`} stroke={color} strokeWidth={8} />
        </g>
      );
    })}
  </g>
);

// ---------- Bibliothèque V2.4b : plage, piqûre, secours ----------
// Cellule urticante (cnidocyte) : capsule avec fil enroulé, qui tire un dard (fired 0..1)
export const Capsule: React.FC<{fired: number; t: number; face?: boolean}> = ({fired, t, face}) => {
  const len = fired * 260;
  return (
    <g>
      {fired > 0 && (
        <g>
          <path d={`M0,40 L0,${40 + len}`} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
          <path d={`M0,40 L0,${40 + len}`} stroke="#B07BFF" strokeWidth={7} strokeLinecap="round" />
          <path d={`M-16,${30 + len} L0,${62 + len} L16,${30 + len} Z`} fill="#B07BFF" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        </g>
      )}
      <ellipse rx={56} ry={74} fill="#E9D8FF" stroke={C.ink} strokeWidth={STROKE} />
      {fired < 0.5 && <path d={`M0,-40 C40,-30 -40,-10 0,0 C40,10 -40,30 0,44`} fill="none" stroke="#B07BFF" strokeWidth={8} strokeLinecap="round" />}
      <ellipse cx={-18} cy={-38} rx={12} ry={8} fill="white" opacity={0.7} />
      {face && fired < 0.5 && (
        <g>
          <circle cx={-18} cy={-10} r={8} fill={C.ink} />
          <circle cx={18} cy={-10} r={8} fill={C.ink} />
          <path d={`M-14,14 Q0,${24 + Math.sin(t * 4) * 3} 14,14`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

export const Flames: React.FC<{t: number}> = ({t}) => (
  <g>
    {[[-50, 0.8], [0, 1.15], [50, 0.85]].map(([x, s], k) => {
      const w = Math.sin(t * 12 + k * 2) * 6;
      return (
        <g key={k} transform={`translate(${x},0) scale(${s as number},${(s as number) * (1 + Math.sin(t * 9 + k) * 0.08)})`}>
          <path d={`M0,0 C-46,-20 -40,-80 ${-8 + w},-150 C10,-100 50,-90 40,-40 C36,-10 20,0 0,0 Z`} fill="#FF6B3D" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M0,-6 C-20,-20 -16,-56 ${2 + w * 0.6},-90 C10,-60 26,-50 20,-24 C16,-10 10,-6 0,-6 Z`} fill="#FFD23F" />
        </g>
      );
    })}
  </g>
);

export const Cup: React.FC<{label?: string; color?: string}> = ({label = 'PIPI', color = '#FFE066'}) => (
  <g>
    <path d="M-70,-110 L70,-110 L54,40 L-54,40 Z" fill="rgba(220,240,255,0.85)" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M-64,-60 L64,-60 L54,40 L-54,40 Z" fill={color} />
    <path d="M-70,-110 L70,-110 L54,40 L-54,40 Z" fill="none" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <text y={8} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={C.ink}>{label}</text>
  </g>
);

export const Tower: React.FC = () => (
  <g>
    <g stroke={C.ink} strokeWidth={STROKE} strokeLinecap="round">
      <line x1={-110} y1={0} x2={-70} y2={-360} />
      <line x1={110} y1={0} x2={70} y2={-360} />
      <line x1={-95} y1={-140} x2={95} y2={-140} />
    </g>
    <rect x={-120} y={-470} width={240} height={120} rx={12} fill="#FF4D5E" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-100} y={-450} width={200} height={40} rx={8} fill="white" />
    <path d="M-150,-470 L0,-560 L150,-470 Z" fill="#FFD23F" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M-40,-430 L40,-430 M0,-450 L0,-410" stroke="#FF4D5E" strokeWidth={12} />
  </g>
);

export const Medkit: React.FC = () => (
  <g>
    <rect x={-40} y={-140} width={80} height={36} rx={14} fill="none" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-120} y={-110} width={240} height={160} rx={22} fill="white" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-22} y={-90} width={44} height={120} rx={8} fill="#FF4D5E" />
    <rect x={-60} y={-52} width={120} height={44} rx={8} fill="#FF4D5E" />
  </g>
);

// Eau au premier plan (personnage dans la mer jusqu'à la taille)
export const WaterFront: React.FC<{t: number; width?: number}> = ({t, width = 1600}) => {
  const pts = Array.from({length: 21}).map((_, i) => {
    const x = -width / 2 + (i / 20) * width;
    return `${x.toFixed(0)},${(Math.sin(t * 2.4 + i * 0.9) * 12).toFixed(1)}`;
  });
  return (
    <g>
      {/* bande étroite : bord gauche en rivage incliné et écumeux (pas de bord vertical) */}
      <path d={`M${-width / 2},0 L${pts.join(' L')} L${width / 2},900 L${width < 1500 ? -width / 2 - 520 : -width / 2},900 ${width < 1500 ? `Q${-width / 2 - 150},300 ${-width / 2},0` : ''} Z`} fill="rgba(60,190,220,0.78)" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
      {width < 1500 && <path d={`M${-width / 2 - 520},900 Q${-width / 2 - 150},300 ${-width / 2},0`} fill="none" stroke="white" strokeWidth={14} opacity={0.75} transform="translate(14,0)" />}
      <path d={`M${pts.join(' L')}`} fill="none" stroke="white" strokeWidth={10} opacity={0.7} transform="translate(0,14)" />
    </g>
  );
};

// ---------- V2.5 : douleur représentée de façon littérale (piqûre) ----------
// Traces de piqûre : stries rouges en zigzag sur la peau, qui pulsent
export const Welts: React.FC<{t: number}> = ({t}) => {
  const g = 0.75 + Math.sin(t * 6) * 0.25;
  return (
    <g>
      <ellipse rx={110} ry={60} fill="#FF4D5E" opacity={0.25 * g} />
      {[-34, 0, 34].map((y, k) => (
        <path key={k} d={`M-80,${y} l20,-12 l20,12 l20,-12 l20,12 l20,-12 l20,12 l20,-12`} fill="none" stroke="#E63946" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
      ))}
    </g>
  );
};
// Éclats de douleur (traits rayonnants courts autour d'un point)
export const Pain: React.FC<{t: number; color?: string}> = ({t, color = '#FF4D5E'}) => {
  const k = 1 + Math.sin(t * 10) * 0.12;
  return (
    <g transform={`scale(${k})`}>
      {Array.from({length: 7}).map((_, i) => {
        const a = (i / 7) * Math.PI * 2 + 0.3;
        return <line key={i} x1={Math.cos(a) * 70} y1={Math.sin(a) * 70} x2={Math.cos(a) * 115} y2={Math.sin(a) * 115} stroke={color} strokeWidth={13} strokeLinecap="round" />;
      })}
    </g>
  );
};
// Bouée de sauvetage (équipement du sauveteur)
export const Buoy: React.FC = () => (
  <g>
    <circle r={110} fill="#E63946" stroke={C.ink} strokeWidth={STROKE} />
    <circle r={58} fill="#9FE3FF" stroke={C.ink} strokeWidth={STROKE} />
    {[0, 1, 2, 3].map((k) => (
      <path key={k} d="M58,-20 L110,-34 L110,34 L58,20 Z" fill="white" stroke={C.ink} strokeWidth={4} transform={`rotate(${k * 90 + 45})`} />
    ))}
  </g>
);

// ---------- Bibliothèque : rasage, poils, génétique ----------
export const Razor: React.FC = () => (
  <g>
    <rect x={-14} y={0} width={28} height={190} rx={12} fill="#3D7BFF" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-8} y={40} width={16} height={110} rx={6} fill="white" opacity={0.35} />
    <rect x={-70} y={-40} width={140} height={46} rx={12} fill="#C0C6D8" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-62} y={-30} width={124} height={10} rx={4} fill="white" />
  </g>
);

// Coupe de la peau avec un poil : racine (bulbe) sous la peau, tige qui sort.
// tip : 'taper' (pointe fine naturelle) | 'cut' (bout coupé net) ; len : longueur au-dessus de la peau (0..1)
// dark : 0..1 (repousse plus foncée) ; root : met la racine en évidence (halo)
export const HairSection: React.FC<{t: number; tip?: string; len?: number; dark?: number; root?: number; blade?: number}> = ({t, tip = 'taper', len = 1, dark = 0, root = 0, blade = 0}) => {
  const above = 80 + len * 420;
  const col = dark > 0.5 ? '#2B1B12' : '#6B4423';
  const w = 34;
  const top = -above;
  const tipPath = tip === 'taper'
    ? `M${-w / 2},0 L${-w / 2},${top + 120} Q${-w / 2},${top + 30} 0,${top} Q${w / 2},${top + 30} ${w / 2},${top + 120} L${w / 2},0 Z`
    : `M${-w / 2},0 L${-w / 2},${top} L${w / 2},${top} L${w / 2},0 Z`;
  return (
    <g>
      {/* couches de peau */}
      <rect x={-500} y={0} width={1000} height={70} fill="#FFC9A8" stroke={C.ink} strokeWidth={STROKE} />
      <rect x={-500} y={70} width={1000} height={460} fill="#FFE1CF" stroke={C.ink} strokeWidth={STROKE} />
      {[[-380, 200], [-260, 380], [300, 260], [400, 440], [-120, 470]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={14} fill="#FFC9A8" />)}
      {/* follicule + racine */}
      <path d="M-34,0 L-40,330 Q0,370 40,330 L34,0" fill="#FFD6C0" stroke={C.ink} strokeWidth={5} />
      {root > 0 && <circle cx={0} cy={360} r={110 + Math.sin(t * 5) * 8} fill="#FFD23F" opacity={0.35 * root} />}
      <path d={`M${-w / 2},20 L${-w / 2},320 L${w / 2},320 L${w / 2},20 Z`} fill={col} />
      <ellipse cx={0} cy={350} rx={52} ry={44} fill={col} stroke={C.ink} strokeWidth={STROKE} />
      <ellipse cx={0} cy={372} rx={26} ry={18} fill="#FF8FA0" />
      {/* tige au-dessus de la peau */}
      <path d={tipPath} fill={col} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
      <path d={`M${-w / 2 + 8},-10 L${-w / 2 + 8},${top + (tip === 'taper' ? 140 : 20)}`} stroke="white" strokeWidth={6} opacity={0.35} strokeLinecap="round" />
      {tip === 'cut' && <line x1={-w / 2 - 4} y1={top} x2={w / 2 + 4} y2={top} stroke={C.ink} strokeWidth={STROKE + 3} strokeLinecap="round" />}
      {blade > 0 && (
        <g transform={`translate(${-420 + blade * 840},${top - 6})`}>
          <rect x={-120} y={-18} width={240} height={36} rx={8} fill="#C0C6D8" stroke={C.ink} strokeWidth={STROKE} />
          <rect x={-110} y={-6} width={220} height={8} fill="white" />
        </g>
      )}
    </g>
  );
};

export const DNA: React.FC<{t: number}> = ({t}) => (
  <g>
    {Array.from({length: 11}).map((_, k) => {
      const y = -150 + k * 30;
      const a = t * 2 + k * 0.6;
      const x1 = Math.sin(a) * 60, x2 = -x1;
      return (
        <g key={k}>
          <line x1={x1} y1={y} x2={x2} y2={y} stroke={k % 2 ? '#FF4FA3' : '#3D7BFF'} strokeWidth={8} />
          <circle cx={x1} cy={y} r={13} fill="#FFD23F" stroke={C.ink} strokeWidth={4} />
          <circle cx={x2} cy={y} r={13} fill="#2EC4B6" stroke={C.ink} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);

export const Fertilizer: React.FC = () => (
  <g>
    <path d="M-120,-170 L120,-170 L140,120 L-140,120 Z" fill="#7BC96F" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M-120,-170 Q0,-210 120,-170" fill="none" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-100} y={-90} width={200} height={70} rx={10} fill="white" stroke={C.ink} strokeWidth={5} />
    <text y={-42} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={C.ink}>DÜNGER</text>
    <path d="M-40,40 Q0,-20 40,40 M0,40 L0,100" fill="none" stroke="#2FA351" strokeWidth={12} strokeLinecap="round" />
  </g>
);

export const SunIcon: React.FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${t * 20})`}>
    {Array.from({length: 10}).map((_, k) => {
      const a = (k / 10) * Math.PI * 2;
      return <line key={k} x1={Math.cos(a) * 95} y1={Math.sin(a) * 95} x2={Math.cos(a) * 140} y2={Math.sin(a) * 140} stroke="#FFB23F" strokeWidth={16} strokeLinecap="round" />;
    })}
    <circle r={80} fill="#FFD23F" stroke={C.ink} strokeWidth={STROKE} />
  </g>
);

// ---------- Bibliothèque : téléphone, charge, chaleur, batterie ----------
// Téléphone vu de face : niveau de charge, éclair de charge, chaleur (0..1 : teinte rouge + vibration)
export const Phone: React.FC<{t: number; charge?: number; heat?: number; charging?: boolean; cable?: boolean; face?: boolean}> = ({t, charge = 0.6, heat = 0, charging = true, cable = true, face}) => {
  const jit = heat > 0.6 ? Math.sin(t * 40) * 3 * (heat - 0.6) : 0;
  return (
    <g transform={`translate(${jit},0)`}>
      {cable && <path d="M0,170 C0,260 -90,250 -110,340 L-110,600" fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />}
      {cable && <path d="M0,170 C0,260 -90,250 -110,340 L-110,600" fill="none" stroke="#F4F1EA" strokeWidth={7} strokeLinecap="round" />}
      {heat > 0 && <rect x={-110} y={-190} width={220} height={380} rx={44} fill="#FF4D5E" opacity={0.35 * heat} transform={`scale(${1 + heat * 0.12})`} />}
      <rect x={-90} y={-170} width={180} height={340} rx={30} fill="#2B2E4A" stroke={C.ink} strokeWidth={STROKE} />
      <rect x={-76} y={-150} width={152} height={300} rx={18} fill={heat > 0.5 ? '#FFB3A8' : '#9FD8FF'} />
      <rect x={-20} y={-162} width={40} height={8} rx={4} fill="#5D6590" />
      {/* jauge de batterie */}
      <rect x={-38} y={-60} width={76} height={120} rx={12} fill="white" stroke={C.ink} strokeWidth={5} />
      <rect x={-14} y={-72} width={28} height={12} rx={4} fill={C.ink} />
      <rect x={-30} y={52 - 104 * charge} width={60} height={104 * charge} rx={6} fill={heat > 0.5 ? '#FF4D5E' : '#3DD68C'} />
      {charging && <path d="M6,-40 L-14,6 L2,6 L-6,40 L16,-8 L0,-8 Z" fill="#FFD23F" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" opacity={0.6 + 0.4 * Math.sin(t * 5)} />}
      {face && (
        <g>
          <circle cx={-26} cy={-100} r={9} fill={C.ink} />
          <circle cx={26} cy={-100} r={9} fill={C.ink} />
          <path d={heat > 0.5 ? 'M-20,110 Q0,96 20,110' : 'M-20,100 Q0,116 20,100'} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

export const Pillow: React.FC<{color?: string}> = ({color = '#F4F1EA'}) => (
  <g>
    <path d="M-260,-60 Q-280,-110 -220,-118 Q0,-150 220,-118 Q280,-110 260,-60 Q270,0 260,60 Q280,110 220,118 Q0,150 -220,118 Q-280,110 -260,60 Q-270,0 -260,-60 Z" fill={color} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M-180,-60 Q-120,-20 -170,40 M180,-60 Q120,-20 170,40" fill="none" stroke="#D9D2C5" strokeWidth={8} strokeLinecap="round" />
  </g>
);

export const Thermometer: React.FC<{level: number}> = ({level}) => {
  const col = level > 0.7 ? '#FF4D5E' : level > 0.4 ? '#FFB23F' : '#3D7BFF';
  return (
    <g>
      <rect x={-30} y={-220} width={60} height={260} rx={30} fill="white" stroke={C.ink} strokeWidth={STROKE} />
      <circle cx={0} cy={60} r={52} fill={col} stroke={C.ink} strokeWidth={STROKE} />
      <rect x={-14} y={40 - 240 * level} width={28} height={240 * level + 10} rx={14} fill={col} />
      {[-180, -130, -80, -30].map((y) => <line key={y} x1={30} y1={y} x2={50} y2={y} stroke={C.ink} strokeWidth={5} />)}
      <circle cx={-14} cy={44} r={12} fill="white" opacity={0.6} />
    </g>
  );
};

// Batterie en coupe : 4 cellules ; chain (0..1) = emballement thermique qui se propage de cellule en cellule
export const BatteryCut: React.FC<{t: number; chain?: number; swollen?: number}> = ({t, chain = 0, swollen = 0}) => {
  const n = 4;
  return (
    <g>
      <rect x={-300} y={-150 - swollen * 40} width={600} height={300 + swollen * 80} rx={36 + swollen * 60} fill="#C0C6D8" stroke={C.ink} strokeWidth={STROKE} />
      <rect x={300} y={-50} width={40} height={100} rx={10} fill="#9AA6C9" stroke={C.ink} strokeWidth={STROKE} />
      {Array.from({length: n}).map((_, k) => {
        const hot = Math.max(0, Math.min(1, chain * n - k));
        const x = -255 + k * 130;
        const pulse = hot > 0 ? Math.sin(t * 12 + k) * 4 * hot : 0;
        return (
          <g key={k} transform={`translate(${x + 55},0) scale(${1 + hot * 0.08 + pulse * 0.005})`}>
            <rect x={-55} y={-110} width={110} height={220} rx={20} fill={hot > 0.5 ? '#FF6B3D' : hot > 0 ? '#FFB23F' : '#3DD68C'} stroke={C.ink} strokeWidth={5} />
            <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="white" stroke={C.ink} strokeWidth={6} paintOrder="stroke">Li</text>
            {hot > 0.6 && <circle r={70} fill="#FFD23F" opacity={0.25 + 0.15 * Math.sin(t * 15 + k)} />}
          </g>
        );
      })}
    </g>
  );
};

export const Shield: React.FC<{t: number}> = ({t}) => (
  <g transform={`scale(${1 + Math.sin(t * 3) * 0.02})`}>
    <path d="M0,-150 L120,-100 Q120,60 0,150 Q-120,60 -120,-100 Z" fill="#3D7BFF" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M0,-118 L92,-80 Q92,44 0,116 Z" fill="white" opacity={0.25} />
    <path d="M-46,0 L-12,34 L52,-34" fill="none" stroke="white" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export const Smoke: React.FC<{t: number}> = ({t}) => (
  <g>
    {Array.from({length: 7}).map((_, k) => {
      const q = (t * 0.5 + k / 7) % 1;
      return <circle key={k} cx={Math.sin(t * 1.5 + k) * 40 * q} cy={-q * 420} r={40 + q * 70} fill="#8E96A8" opacity={0.6 * (1 - q)} stroke={C.ink} strokeWidth={3} strokeOpacity={0.4 * (1 - q)} />;
    })}
  </g>
);

export const Charger: React.FC<{broken?: boolean}> = ({broken}) => (
  <g>
    <rect x={-70} y={-60} width={140} height={120} rx={22} fill="white" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-36} y={60} width={16} height={40} rx={4} fill="#9AA6C9" stroke={C.ink} strokeWidth={4} />
    <rect x={20} y={60} width={16} height={40} rx={4} fill="#9AA6C9" stroke={C.ink} strokeWidth={4} />
    {broken && <path d="M-60,-40 L-10,0 L-30,10 L30,50" fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />}
    {broken && <path d="M50,-80 L60,-110 M70,-70 L100,-90 M76,-46 L106,-46" stroke="#FFD23F" strokeWidth={8} strokeLinecap="round" />}
  </g>
);

// ---------- Savon, nuancier de teintes de peau ----------
export const Soap: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-120} y={-60} width={240} height={120} rx={46} fill="#FFB3D1" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={-90} y={-40} width={120} height={22} rx={11} fill="white" opacity={0.55} />
    {[0, 1, 2].map((k) => {
      const q = (t * 0.7 + k / 3) % 1;
      return <circle key={k} cx={-60 + k * 60 + Math.sin(t * 2 + k) * 10} cy={-80 - q * 160} r={14 + k * 4} fill="rgba(200,240,255,0.5)" stroke={C.ink} strokeWidth={3} opacity={1 - q} />;
    })}
  </g>
);
export const SkinTones: React.FC = () => (
  <g>
    {['#FCE0CB', '#F2C3A0', '#D9A27A', '#B07A52', '#7A4E30', '#4E2F1C'].map((c, k) => (
      <circle key={k} cx={-250 + k * 100} cy={0} r={44} fill={c} stroke={C.ink} strokeWidth={STROKE} />
    ))}
  </g>
);
