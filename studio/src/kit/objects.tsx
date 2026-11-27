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
