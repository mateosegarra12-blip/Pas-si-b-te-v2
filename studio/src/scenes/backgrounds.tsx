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

// ---------- V2.1 : décors contextualisés (chambre jour/nuit, jardin) ----------
const Win: React.FC<{x: number; y: number; night: boolean; t: number}> = ({x, y, night, t}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-10} y={-10} width={300} height={300} rx={14} fill="#F4F1EA" stroke={C.ink} strokeWidth={STROKE} />
    <rect x={14} y={14} width={252} height={252} fill={night ? '#2E3666' : '#9FE3FF'} stroke={C.ink} strokeWidth={5} />
    {night ? (
      <g>
        <circle cx={190} cy={80} r={34} fill="#FFF3B0" />
        <circle cx={206} cy={70} r={30} fill="#2E3666" />
        {[[60, 60], [110, 150], [230, 190], [70, 210]].map(([a, b], k) => <circle key={k} cx={a} cy={b} r={4 + (k % 2) * 2} fill="white" opacity={0.6 + Math.sin(t * 3 + k) * 0.3} />)}
      </g>
    ) : (
      <g>
        <ellipse cx={90 + Math.sin(t * 0.3) * 10} cy={90} rx={50} ry={20} fill="white" />
        <path d="M14,200 Q100,150 266,190 L266,266 L14,266 Z" fill="#6FD38A" />
      </g>
    )}
    <line x1={140} y1={14} x2={140} y2={266} stroke={C.ink} strokeWidth={8} />
    <line x1={14} y1={140} x2={266} y2={140} stroke={C.ink} strokeWidth={8} />
  </g>
);

export const RoomBg: React.FC<{t: number; night?: boolean; floorY?: number; wall?: string}> = ({t, night = false, floorY = 1090, wall}) => {
  const wallC = wall ?? (night ? '#4E5891' : '#BFEBDD');
  const floorC = night ? '#6E4C66' : '#E8A66B';
  const plank = night ? '#5E3F57' : '#D4925A';
  const vp = {x: W / 2, y: floorY - 420};
  return (
    <g>
      <rect x={-M} y={-M} width={W + 2 * M} height={floorY + M} fill={wallC} />
      {/* motif mural discret */}
      {Array.from({length: 8}).map((_, i) => <rect key={i} x={-M + i * 220} y={-M} width={90} height={floorY + M} fill="white" opacity={night ? 0.03 : 0.12} />)}
      <Win x={70} y={floorY - 560} night={night} t={t} />
      <g transform={`translate(760,${floorY - 520})`}>
        <rect x={0} y={0} width={190} height={140} rx={10} fill="#FFE29A" stroke={C.ink} strokeWidth={STROKE} />
        <path d="M20,120 L80,50 L120,95 L150,70 L172,120 Z" fill="#59C27D" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={140} cy={40} r={14} fill="#FF9F43" />
      </g>
      <rect x={-M} y={floorY - 30} width={W + 2 * M} height={34} fill={night ? '#3B4372' : '#F7F3EC'} stroke={C.ink} strokeWidth={STROKE} />
      <rect x={-M} y={floorY} width={W + 2 * M} height={H - floorY + M} fill={floorC} />
      {Array.from({length: 15}).map((_, i) => {
        const bx = -M + i * ((W + 2 * M) / 14);
        const k = (H + M - vp.y) / (floorY - vp.y);
        return <line key={i} x1={vp.x + (bx - vp.x) / k} y1={floorY} x2={bx} y2={H + M} stroke={plank} strokeWidth={6} />;
      })}
      {[floorY + 90, floorY + 250, floorY + 500].map((y, i) => <line key={i} x1={-M} y1={y} x2={W + M} y2={y} stroke={plank} strokeWidth={5} />)}
      <line x1={-M} y1={floorY} x2={W + M} y2={floorY} stroke={C.ink} strokeWidth={STROKE} />
    </g>
  );
};

export const GardenBg: React.FC<{t: number; floorY?: number; dusk?: boolean}> = ({t, floorY = 1120, dusk = false}) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={dusk ? '#FFB27A' : '#7FD3FF'} />
        <stop offset="1" stopColor={dusk ? '#FFE0A8' : '#D8F4FF'} />
      </linearGradient>
    </defs>
    <rect x={-M} y={-M} width={W + 2 * M} height={H + 2 * M} fill="url(#sky)" />
    <circle cx={840} cy={300} r={90} fill="#FFE27A" opacity={0.9} />
    {[[200, 260, 1], [700, 180, 0.8]].map(([x, y, s], k) => (
      <g key={k} transform={`translate(${x + Math.sin(t * 0.2 + k) * 20},${y}) scale(${s})`} fill="white">
        <ellipse rx={90} ry={34} />
        <ellipse cx={-50} cy={10} rx={50} ry={26} />
        <ellipse cx={50} cy={8} rx={60} ry={28} />
      </g>
    ))}
    <path d={`M${-M},${floorY - 160} C 200,${floorY - 300} 480,${floorY - 220} 700,${floorY - 170} C 860,${floorY - 140} 980,${floorY - 260} ${W + M},${floorY - 200} L ${W + M},${floorY} L ${-M},${floorY} Z`} fill="#8EDC9A" />
    {[[60, 1.1], [980, 1.25]].map(([x, s], k) => (
      <g key={k} transform={`translate(${x},${floorY - 10}) scale(${s})`}>
        <rect x={-18} y={-260} width={36} height={260} rx={10} fill="#9A6440" stroke={C.ink} strokeWidth={STROKE} />
        <circle cx={0} cy={-330} r={130} fill="#3DBE6B" stroke={C.ink} strokeWidth={STROKE} />
        <circle cx={-40} cy={-370} r={40} fill="#5BD584" />
      </g>
    ))}
    <g stroke={C.ink} strokeWidth={5} fill="#FFFFFF">
      {Array.from({length: 14}).map((_, i) => <rect key={i} x={-M + 40 + i * 110} y={floorY - 120} width={30} height={120} rx={8} />)}
      <rect x={-M} y={floorY - 92} width={W + 2 * M} height={18} rx={8} />
    </g>
    <rect x={-M} y={floorY} width={W + 2 * M} height={H - floorY + M} fill="#62CF72" />
    <path d={`M${W / 2 - 120},${floorY} L${W / 2 + 120},${floorY} L${W / 2 + 420},${H + M} L${W / 2 - 420},${H + M} Z`} fill="#EBD7A8" />
    <line x1={-M} y1={floorY} x2={W + M} y2={floorY} stroke={C.ink} strokeWidth={STROKE} />
  </g>
);

export const FrontDecor: React.FC<{t: number; kind: string; seed?: number}> = ({t, kind, seed = 0}) => {
  if (kind === 'room') {
    // premier plan varié selon le lieu (seed) pour éviter de répéter la même plante
    const v = seed % 4;
    if (v === 1)
      return (
        <g filter="url(#fgblur)">
          <rect x={860} y={1480} width={300} height={480} rx={50} fill="#C47A47" />
          <rect x={900} y={1440} width={220} height={60} rx={20} fill="#A0623A" />
        </g>
      );
    if (v === 2)
      return (
        <g filter="url(#fgblur)">
          <circle cx={60} cy={1750} r={150} fill="#FFB23F" />
          <circle cx={1060} cy={1820} r={120} fill="#3D7BFF" opacity={0.8} />
        </g>
      );
    if (v === 3) return null;
    return (
      <g filter="url(#fgblur)">
        <path d={`M-40,${H} C-20,1600 40,1480 120,1440 C60,1540 80,1640 100,${H} Z`} fill="#3DA864" />
        <path d={`M20,${H} C60,1560 160,1500 220,1500 C150,1580 130,1680 140,${H} Z`} fill="#2F9456" />
        <rect x={880} y={1560} width={260} height={400} rx={40} fill="#4F7BD9" />
      </g>
    );
  }
  if (kind === 'garden')
    return (
      <g filter="url(#fgblur)">
        {Array.from({length: 7}).map((_, i) => {
          const x = i < 4 ? -30 + i * 50 : 860 + (i - 4) * 60;
          return <path key={i} d={`M${x},${H + 40} Q${x + 10 + Math.sin(t + i) * 10},${1500 - (i % 3) * 80} ${x + 30},${H + 40} Z`} fill="#2FA351" />;
        })}
      </g>
    );
  if (kind === 'none') return null;
  return <Foreground t={t} kind={kind} />;
};
