import React from 'react';
import {C, H, MOODS, STROKE, W} from '../brand';
import {chain, tube} from '../kit/geom';

// Les décors sont plus grands que l'écran (marge) pour permettre les mouvements de caméra.
const M = 260;

// ---------- Fond « concept » : dégradé + confettis signature + sol doux ----------
export const ConceptBg: React.FC<{t: number; mood?: string}> = ({t, mood = 'violet'}) => {
  const m = MOODS[mood] ?? MOODS.violet;
  const id = `cg-${mood}`;
  const dots = Array.from({length: 34}).map((_, i) => {
    const r1 = Math.sin(i * 91.7) * 0.5 + 0.5, r2 = Math.sin(i * 47.3 + 1) * 0.5 + 0.5;
    const x = -M + r1 * (W + 2 * M);
    const y = -M + ((r2 * (H * 0.62) + t * (14 + (i % 5) * 6)) % (H * 0.62 + M));
    const kind = i % 3;
    const s = 10 + (i % 4) * 5;
    return {x, y, kind, s, rot: t * 30 + i * 40};
  });
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={m.top} />
          <stop offset="1" stopColor={m.bottom} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.42" r="0.5">
          <stop offset="0" stopColor="white" stopOpacity="0.45" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={-M} y={-M} width={W + 2 * M} height={H + 2 * M} fill={`url(#${id})`} />
      <ellipse cx={W / 2} cy={H * 0.45} rx={W * 0.9} ry={H * 0.42} fill={`url(#${id}-glow)`} />
      {dots.map((d, i) =>
        d.kind === 0 ? (
          <circle key={i} cx={d.x} cy={d.y} r={d.s * 0.55} fill={m.dots} opacity={0.55} />
        ) : d.kind === 1 ? (
          <g key={i} transform={`translate(${d.x},${d.y}) rotate(${d.rot})`} opacity={0.5}>
            <rect x={-d.s * 0.6} y={-d.s * 0.18} width={d.s * 1.2} height={d.s * 0.36} rx={d.s * 0.18} fill={m.dots} />
            <rect x={-d.s * 0.18} y={-d.s * 0.6} width={d.s * 0.36} height={d.s * 1.2} rx={d.s * 0.18} fill={m.dots} />
          </g>
        ) : (
          <circle key={i} cx={d.x} cy={d.y} r={d.s * 0.5} fill="none" stroke={m.dots} strokeWidth={4} opacity={0.5} />
        )
      )}
      {/* sol */}
      <path d={`M${-M},${H * 0.6} Q${W / 2},${H * 0.57} ${W + M},${H * 0.6} L${W + M},${H + M} L${-M},${H + M} Z`} fill={m.floor} />
      <ellipse cx={W / 2} cy={H * 0.62} rx={420} ry={70} fill="white" opacity={0.16} />
    </g>
  );
};

// ---------- Fond marin lumineux ----------
const Seaweed: React.FC<{x: number; y: number; h: number; t: number; color: string; phase: number; w?: number}> = ({x, y, h, t, color, phase, w = 46}) => {
  const pts = chain({x, y}, -Math.PI / 2, h, 14, (u) => Math.sin(t * 1.6 + phase - u * 3) * 0.06);
  return <path d={tube(pts, (u) => w * (1 - u * 0.75))} fill={color} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />;
};

export const UnderwaterBg: React.FC<{t: number; floorY?: number}> = ({t, floorY = 1255}) => {
  const rays = [0.12, 0.3, 0.52, 0.7, 0.88];
  const bubbles = Array.from({length: 16}).map((_, i) => {
    const r1 = Math.sin(i * 12.9) * 0.5 + 0.5;
    const x = -M / 2 + r1 * (W + M) + Math.sin(t * 2 + i) * 10;
    const speed = 60 + (i % 4) * 30;
    const y = floorY - ((t * speed + i * 157) % (floorY + M));
    return {x, y, r: 8 + (i % 4) * 5};
  });
  return (
    <g>
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9CF0F2" />
          <stop offset="0.55" stopColor="#4CC9DB" />
          <stop offset="1" stopColor="#2AA7C4" />
        </linearGradient>
        <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.5" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE2A3" />
          <stop offset="1" stopColor="#F4C778" />
        </linearGradient>
      </defs>
      <rect x={-M} y={-M} width={W + 2 * M} height={H + 2 * M} fill="url(#sea)" />
      {rays.map((r, i) => {
        const x = -M + r * (W + 2 * M) + Math.sin(t * 0.7 + i) * 40;
        return <path key={i} d={`M${x - 50},${-M} L${x + 50},${-M} L${x + 220},${floorY} L${x - 40},${floorY} Z`} fill="url(#ray)" opacity={0.55} />;
      })}
      {/* rochers lointains */}
      <g fill="#7FD6E2" opacity={0.8}>
        <path d={`M${-M},${floorY - 80} C 60,${floorY - 240} 260,${floorY - 220} 380,${floorY - 60} L 380,${floorY + 20} L ${-M},${floorY + 20} Z`} />
        <path d={`M 700,${floorY - 40} C 820,${floorY - 260} 1080,${floorY - 300} ${W + M},${floorY - 120} L ${W + M},${floorY + 20} L 700,${floorY + 20} Z`} />
      </g>
      <Seaweed x={90} y={floorY + 10} h={420} t={t} color="#3DCB7A" phase={0} />
      <Seaweed x={150} y={floorY + 10} h={300} t={t} color="#2FB36A" phase={1.4} w={38} />
      <Seaweed x={960} y={floorY + 10} h={380} t={t} color="#3DCB7A" phase={2.1} />
      <Seaweed x={1010} y={floorY + 10} h={250} t={t} color="#2FB36A" phase={0.6} w={36} />
      {/* sable */}
      <path
        d={`M${-M},${floorY} C 200,${floorY - 30} 420,${floorY + 18} 600,${floorY - 6} C 780,${floorY - 28} 960,${floorY + 10} ${W + M},${floorY - 14} L ${W + M},${H + M} L ${-M},${H + M} Z`}
        fill="url(#sand)"
        stroke={C.ink}
        strokeWidth={STROKE}
      />
      {[[160, 90], [420, 160], [760, 110], [930, 220], [300, 300], [620, 380]].map(([x, dy], i) => (
        <ellipse key={i} cx={x} cy={floorY + dy} rx={14} ry={6} fill="#E7B061" />
      ))}
      {/* coquillage + étoile de mer */}
      <g transform={`translate(250,${floorY + 70}) rotate(-12)`}>
        <path d="M0,-34 L10,-10 36,-8 16,8 22,34 0,20 -22,34 -16,8 -36,-8 -10,-10 Z" fill="#FF9F68" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      </g>
      <g transform={`translate(860,${floorY + 60})`}>
        <path d="M-30,10 C-30,-24 30,-24 30,10 Z" fill="#FFC2D6" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-14,8 L-6,-16 M0,8 L0,-20 M14,8 L6,-16" stroke={C.ink} strokeWidth={3} />
      </g>
      {bubbles.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y} r={b.r} fill="rgba(255,255,255,0.25)" stroke="white" strokeWidth={3} opacity={0.85} />
          <circle cx={b.x - b.r * 0.35} cy={b.y - b.r * 0.35} r={b.r * 0.25} fill="white" />
        </g>
      ))}
    </g>
  );
};

// Premier plan flou (profondeur), indépendant du décor
export const Foreground: React.FC<{t: number; kind: string}> = ({t, kind}) => {
  if (kind === 'underwater')
    return (
      <g filter="url(#fgblur)">
        <Seaweed x={-20} y={H + 40} h={560} t={t} color="#2A9E5E" phase={0.3} w={90} />
        <Seaweed x={1120} y={H + 40} h={460} t={t} color="#2A9E5E" phase={1.9} w={80} />
        <circle cx={980} cy={1560 - ((t * 50) % 400)} r={40} fill="rgba(255,255,255,0.35)" />
        <circle cx={120} cy={1700 - ((t * 35) % 300)} r={28} fill="rgba(255,255,255,0.3)" />
      </g>
    );
  return (
    <g filter="url(#fgblur)" opacity={0.55}>
      <circle cx={90 + Math.sin(t) * 20} cy={1620} r={70} fill="white" opacity={0.35} />
      <circle cx={1000 + Math.cos(t * 0.8) * 20} cy={1480} r={50} fill="white" opacity={0.3} />
      <circle cx={940} cy={240 + Math.sin(t) * 15} r={40} fill="white" opacity={0.25} />
    </g>
  );
};
