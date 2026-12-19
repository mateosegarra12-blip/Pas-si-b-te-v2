// Theo Brandt — personnage récurrent de la série (seul personnage avec un visage).
import {T} from './locale';
import React from 'react';
import {C} from './theme';
import {clamp} from './lib';

export const Theo: React.FC<{x: number; y: number; s?: number; t: number; light?: number; beam?: number; fileOpen?: number}> = ({x, y, s = 1, t, light = 1, beam = 0, fileOpen = 0}) => {
  const breathe = Math.sin(t * 2.2) * 4;
  const blink = (t % 3.4) < 0.12 ? 0.15 : 1;
  const ang = -10 + beam; // angle du faisceau (degrés)
  return (
    <svg width={1080} height={1350} viewBox="0 0 1080 1350" style={{position: 'absolute', left: x - 540 * s, top: y - 1300 * s, width: 1080 * s, height: 1350 * s, overflow: 'visible'}}>
      <defs>
        <linearGradient id="thbeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={C.light} stopOpacity={0.6 * light} /><stop offset="1" stopColor={C.light} stopOpacity={0} /></linearGradient>
        <linearGradient id="thcoat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2b2d33" /><stop offset=".7" stopColor="#3a3d45" /><stop offset="1" stopColor="#4a2a2a" /></linearGradient>
      </defs>
      {light > 0 && <polygon transform={`rotate(${ang} 768 738)`} points="768,738 1500,470 1500,1010" fill="url(#thbeam)" />}
      <ellipse cx={540} cy={1280} rx={230} ry={30} fill="rgba(0,0,0,.55)" />
      <rect x={440} y={1040} width={80} height={230} rx={18} fill="#1b1c20" />
      <rect x={560} y={1040} width={80} height={230} rx={18} fill="#1b1c20" />
      <ellipse cx={470} cy={1275} rx={62} ry={24} fill="#120d0b" /><ellipse cx={610} cy={1275} rx={62} ry={24} fill="#120d0b" />
      <g transform={`translate(0,${breathe * 0.4})`}>
        <path d="M395 560 Q540 520 685 560 L725 1110 Q540 1140 355 1110 Z" fill="url(#thcoat)" />
        <path d="M540 570 L540 1120" stroke="#1d1e22" strokeWidth={6} />
        <path d="M470 560 L540 700 L610 560" fill="#1f2025" />
        {[760, 860, 960].map((cy) => <circle key={cy} cx={560} cy={cy} r={9} fill="#111" />)}
        <rect x={380} y={930} width={320} height={16} fill="#25262b" />
        <path d="M455 520 Q540 585 625 520 L640 575 Q540 630 440 575 Z" fill="#c4221c" />
        <path d={`M585 575 L${620 + Math.sin(t * 1.7) * 6} 760 L${575 + Math.sin(t * 1.7) * 6} 765 L555 590 Z`} fill="#a81b16" />
        {/* bras gauche + dossier */}
        <path d="M400 575 Q330 700 370 860 L430 850 Q410 720 450 620 Z" fill="#2e3036" />
        <g transform={`rotate(${-8 - fileOpen * 6} 387 902)`}>
          <rect x={300} y={790} width={175} height={225} rx={6} fill="#9c733e" />
          {fileOpen > 0 && <rect x={300 - 150 * fileOpen} y={790} width={175} height={225} rx={4} fill={C.paper} transform={`skewY(${-6 * fileOpen})`} />}
          <g transform={`translate(${-160 * fileOpen},0)`}>
            <rect x={300} y={790} width={175} height={225} rx={6} fill={C.kraft} />
            <rect x={300} y={775} width={80} height={30} rx={6} fill={C.kraft} />
            <text x={330} y={880} fill="#3a2410" fontFamily="Courier Prime, monospace" fontSize={30} fontWeight="bold">{T.file}</text>
            <rect x={322} y={945} width={120} height={34} fill="none" stroke="#c4221c" strokeWidth={4} transform="rotate(-6 380 960)" />
            <text x={330} y={970} fill="#c4221c" fontFamily="Oswald, sans-serif" fontSize={22} transform="rotate(-6 380 960)">{T.unsolved}</text>
          </g>
        </g>
        <ellipse cx={452} cy={905} rx={28} ry={26} fill="#e0b48f" />
        {/* bras droit + lampe */}
        <g transform={`rotate(${beam * 0.35} 680 590)`}>
          <path d="M680 575 Q760 650 730 770 L680 760 Q690 680 640 620 Z" fill="#33353c" />
          <g transform={`rotate(${ang + 10} 725 750)`}>
            <rect x={690} y={730} width={70} height={38} rx={8} fill="#1a1a1a" transform="rotate(-20 725 750)" />
            <rect x={745} y={722} width={22} height={54} rx={5} fill="#2a2a2a" transform="rotate(-20 725 750)" />
            <circle cx={768} cy={738} r={12} fill={light > 0 ? C.light : '#444'} />
          </g>
          <ellipse cx={700} cy={770} rx={28} ry={24} fill="#e0b48f" />
        </g>
        {/* tête */}
        <g transform={`translate(0,${breathe * 0.6})`}>
          <rect x={512} y={470} width={56} height={70} fill="#c9987a" />
          <ellipse cx={540} cy={390} rx={112} ry={128} fill="#e3b693" />
          <ellipse cx={430} cy={400} rx={20} ry={30} fill="#d6a483" /><ellipse cx={650} cy={400} rx={20} ry={30} fill="#d6a483" />
          <path d="M645 330 Q660 400 630 470 Q648 400 645 330Z" fill="#e0322b" opacity={0.3} />
          <path d="M440 430 Q540 560 640 430 Q630 515 540 520 Q450 515 440 430Z" fill="#7a5a48" opacity={0.35} />
          <path d="M425 360 Q420 245 540 240 Q665 240 657 360 Q640 300 600 290 Q590 320 540 300 Q500 320 470 290 Q440 310 425 360Z" fill="#8a6a3e" />
          <path d="M470 255 Q530 200 600 240 Q570 230 540 250Z" fill="#a17d4a" />
          <path d="M470 352 Q495 340 520 350" stroke="#5a3f22" strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M562 350 Q588 340 612 352" stroke="#5a3f22" strokeWidth={9} fill="none" strokeLinecap="round" />
          <g transform={`translate(0,${385 * (1 - blink)}) scale(1,${blink})`}>
            <ellipse cx={495} cy={385} rx={17} ry={19} fill="#fff" /><ellipse cx={587} cy={385} rx={17} ry={19} fill="#fff" />
            <circle cx={499 + clamp(beam / 30, -1, 1) * 5} cy={388} r={9} fill="#2a1d14" /><circle cx={591 + clamp(beam / 30, -1, 1) * 5} cy={388} r={9} fill="#2a1d14" />
          </g>
          <rect x={465} y={362} width={62} height={46} rx={10} fill="none" stroke="#1d1d1d" strokeWidth={5} />
          <rect x={556} y={362} width={62} height={46} rx={10} fill="none" stroke="#1d1d1d" strokeWidth={5} />
          <path d="M527 380 L556 380" stroke="#1d1d1d" strokeWidth={5} />
          <path d="M540 395 Q532 440 548 445" stroke="#b9876a" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M510 475 Q540 468 572 476" stroke="#7a3f2e" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
};
