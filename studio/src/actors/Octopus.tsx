import React from 'react';
import {C, STROKE} from '../brand';
import {chain, smooth, tube} from '../kit/geom';
import {Brows, Cheeks, Eye, Mouth, Mood, blinkAmount} from '../kit/face';
import {Heart} from '../kit/props';

// Pieuvre PAS SI BÊTE — entièrement procédurale : tentacules animées en continu.
// Origine (0,0) = sol, sous le personnage. Hauteur ~560 px à l'échelle 1.

export type OctopusProps = {
  t: number; // temps en secondes (pour les ondulations)
  mood?: Mood;
  pose?: 'idle' | 'cheer' | 'puzzled' | 'wave';
  body?: string;
  shade?: string;
  hearts?: number[]; // progression 0..1 de l'apparition de chaque cœur interne
  heartBeat?: number[]; // échelle de battement par cœur
  flow?: number; // 0..1 : sang bleu qui circule
  talk?: number;
};

const HEAD: [number, number][] = [
  [0, -560], [108, -532], [160, -448], [166, -350], [142, -262], [84, -206], [0, -192], [-84, -206], [-142, -262], [-166, -350], [-160, -448], [-108, -532],
];

export const Octopus: React.FC<OctopusProps> = ({t, mood = 'happy', pose = 'idle', body = '#FF7B6B', shade = '#E5574F', hearts = [], heartBeat = [], flow = 0, talk = 0}) => {
  const back = '#E0605A';
  const sucker = '#FFD9CF';
  const breathe = 1 + Math.sin(t * 2.4) * 0.018;

  const tentacles = Array.from({length: 8}).map((_, i) => {
    const s = (i - 3.5) / 3.5; // -1 .. 1
    const sg = s < 0 ? 1 : -1;
    const outer = Math.abs(s) > 0.6;
    let base = {x: s * 112, y: -216};
    let a0 = Math.PI / 2 - s * 0.95;
    let len = outer ? 236 : 205;
    let curl = outer ? 0.5 : 0.3;
    let wavePhase = t * 2.6 + i * 1.3;
    let waveAmp = 0.07;
    let raised = false;
    if ((pose === 'cheer' && outer) || (pose === 'wave' && i === 7) || (pose === 'puzzled' && i === 7)) {
      raised = true;
      base = {x: s * 150, y: -260};
      a0 = -Math.PI / 2 + s * (pose === 'puzzled' ? 0.15 : 0.55);
      len = 230;
      curl = pose === 'puzzled' ? 0.5 : 0.28;
      waveAmp = pose === 'wave' || pose === 'cheer' ? 0.16 : 0.1;
      wavePhase = t * (pose === 'puzzled' ? 9 : 5) + i;
    }
    const segs = 18;
    const pts = chain(base, a0, len, segs, (u) => {
      const c = raised ? (pose === 'puzzled' ? -sg : sg) * curl * u * u * 0.9 : sg * (0.01 + curl * Math.pow(u, 2.2));
      return c + Math.sin(wavePhase - u * 4) * waveAmp * u;
    });
    return {i, s, outer, pts, raised, sg};
  });

  const order = [...tentacles].sort((a, b) => Number(a.outer) - Number(b.outer));
  const width = (u: number) => 82 * (1 - u * 0.84);

  const blink = blinkAmount(t, 1);

  const headPts = HEAD.map(([x, y]) => ({x, y}));
  const headPath = smooth(headPts, true);

  const heartPos = [
    {x: -64, y: -430, s: 0.3},
    {x: 64, y: -430, s: 0.3},
    {x: 0, y: -470, s: 0.36},
  ];

  return (
    <g>
      {/* ombre au sol */}
      <ellipse cx={0} cy={4} rx={230} ry={30} fill="rgba(30,27,58,0.18)" />
      {order.map(({i, outer, pts, raised}) => (
        <g key={i}>
          <path d={tube(pts, width)} fill={outer || raised ? body : back} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
          {(outer || raised) &&
            pts.slice(6, 17).filter((_, k) => k % 2 === 0).map((p, k) => (
              <circle key={k} cx={p.x} cy={p.y} r={12 - k * 1.4} fill={sucker} stroke={C.ink} strokeWidth={3} />
            ))}
        </g>
      ))}
      <g transform={`translate(0,-200) scale(${2 - breathe},${breathe}) translate(0,200)`}>
        <defs>
          <clipPath id="octo-head">
            <path d={headPath} />
          </clipPath>
        </defs>
        <path d={headPath} fill={body} />
        <g clipPath="url(#octo-head)">
          <ellipse cx={130} cy={-300} rx={110} ry={260} fill={shade} />
          <circle cx={-90} cy={-410} r={14} fill={shade} opacity={0.6} />
          <circle cx={-118} cy={-380} r={9} fill={shade} opacity={0.6} />
          <circle cx={96} cy={-486} r={12} fill={shade} opacity={0.6} />
        </g>
        <path d={headPath} fill="none" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
        <ellipse cx={-84} cy={-478} rx={36} ry={20} fill="white" opacity={0.75} transform="rotate(-38 -84 -478)" />
        <circle cx={-44} cy={-516} r={9} fill="white" opacity={0.75} />

        {/* fenêtre « radio » pour montrer les cœurs */}
        {hearts.some((h) => h > 0) && (
          <g opacity={Math.min(1, Math.max(...hearts) * 1.5)}>
            <ellipse cx={0} cy={-448} rx={122} ry={78} fill="#FFE9E2" stroke={C.ink} strokeWidth={5} strokeDasharray="14 12" />
            {flow > 0 && (
              <g fill="none" stroke={C.blue} strokeWidth={16} strokeLinecap="round" strokeDasharray="1 28" strokeDashoffset={-t * 140} opacity={Math.min(1, flow)}>
                <path d="M-64,-430 C-120,-420 -150,-360 -146,-290" />
                <path d="M64,-430 C120,-420 150,-360 146,-290" />
                <path d="M0,-470 C-40,-520 -110,-520 -130,-470" />
              </g>
            )}
            {heartPos.map((p, k) =>
              (hearts[k] ?? 0) > 0 ? (
                <g key={k} transform={`translate(${p.x},${p.y}) scale(${p.s * (hearts[k] ?? 0) * (heartBeat[k] ?? 1)})`}>
                  <Heart color={C.blue} />
                </g>
              ) : null
            )}
          </g>
        )}

        <Cheeks x={104} y={-262} />
        <Eye x={-58} y={-318} blink={blink} mood={mood} />
        <Eye x={58} y={-318} blink={blink} mood={mood} />
        <Brows x={58} y={-372} mood={mood} />
        <Mouth y={-262} mood={mood} talk={talk} />
      </g>
    </g>
  );
};
