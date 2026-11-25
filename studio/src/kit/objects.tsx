import React from 'react';
import {C, STROKE} from '../brand';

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
