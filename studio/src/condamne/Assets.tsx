// Visuels de la série (portrait du perso, logos) dessinés avec la même tête que dans les vidéos.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Defs, FONT, K} from './theme';
import {Head} from './Head';
import {POSES, Toi} from './Toi';
import {Cell} from './Sets';

const Bust: React.FC<{mood?: any}> = ({mood = 'defiant'}) => (
  <g>
    {/* épaules et haut du torse en radiographie */}
    <path d="M-200 330 Q-190 170 -70 140 L70 140 Q190 170 200 330Z" fill={K.red} filter="url(#glow)" />
    <path d="M-192 330 Q-182 176 -68 148 L68 148 Q182 176 192 330Z" fill="#6E1418" />
    <g stroke={K.bone} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.85}>
      <path d="M-130 190 L-14 176 M130 190 L14 176" />
      <path d="M0 225 Q-95 222 -105 280 M0 225 Q95 222 105 280" />
      <path d="M0 270 Q-90 268 -98 320 M0 270 Q90 268 98 320" />
    </g>
    <rect x={-22} y={86} width={44} height={74} rx={10} fill={K.bone} opacity={0.9} />
    <g transform="scale(1.6)"><Head mood={mood} /></g>
  </g>
);

export const LogoA: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <svg width={1080} height={1080} viewBox="0 0 1080 1080">
      <Defs />
      <radialGradient id="lg" cx=".5" cy=".6" r=".7">
        <stop offset="0" stopColor="#FF8A3A" /><stop offset=".35" stopColor="#B8402B" /><stop offset=".7" stopColor="#3A1626" /><stop offset="1" stopColor="#0B0508" />
      </radialGradient>
      <rect width={1080} height={1080} fill="url(#lg)" />
      <g stroke={K.red} strokeWidth={12} fill="none" strokeLinecap="round" filter="url(#glowS)" opacity={0.9}>
        <path d="M230 470 A130 130 0 0 0 230 610" /><path d="M185 440 A175 175 0 0 0 185 640" />
        <path d="M850 470 A130 130 0 0 1 850 610" /><path d="M895 440 A175 175 0 0 1 895 640" />
      </g>
      <g transform="translate(540 560) scale(1.5)"><Bust /></g>
    </svg>
  </AbsoluteFill>
);

export const LogoB: React.FC = () => (
  <AbsoluteFill style={{background: '#050303'}}>
    <svg width={1080} height={1080} viewBox="0 0 1080 1080" style={{position: 'absolute'}}>
      <Defs />
      <radialGradient id="lg" cx=".5" cy=".6" r=".7">
        <stop offset="0" stopColor="#FF8A3A" /><stop offset=".35" stopColor="#B8402B" /><stop offset=".7" stopColor="#3A1626" /><stop offset="1" stopColor="#0B0508" />
      </radialGradient>
      <circle cx={540} cy={460} r={390} fill="url(#lg)" />
      <g transform="translate(540 450) scale(1.12)"><Bust /></g>
      <rect y={790} width={1080} height={290} fill="#050303" />
    </svg>
    <div style={{position: 'absolute', top: 790, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#fff'}}>
      <div style={{fontSize: 190, letterSpacing: 6, lineHeight: 1}}>CONDAMN<span style={{color: K.red, textShadow: `0 0 24px ${K.red}`}}>É</span></div>
      <div style={{fontSize: 48, letterSpacing: 14, color: K.red, marginTop: 8}}>L'HISTOIRE QUI FAIT MAL</div>
    </div>
  </AbsoluteFill>
);

export const Perso: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Defs />
      <Cell t={0.3} />
      <Toi pose={POSES.stand} x={330} y={1700} s={1.35} costume={{torso: '#6E1418', legs: '#2A1412'}} mood="calm" />
      <g transform="translate(800 980) scale(1.25)">
        <circle r={170} fill="#050303" stroke={K.red} strokeWidth={6} filter="url(#glowS)" />
        <g transform="translate(0 20) scale(1.35)"><Head mood="pain" /></g>
      </g>
      <g transform="translate(800 1420)">
        <circle r={150} fill="#050303" stroke={K.red} strokeWidth={6} filter="url(#glowS)" />
        <g transform="translate(0 10) scale(1.3)"><Head mood="fear" look={[-1, 0]} /></g>
      </g>
    </svg>
    <div style={{position: 'absolute', top: 268, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 74, color: '#fff'}}>
      TU AS <span style={{color: K.red}}>43 ANS.</span>
    </div>
  </AbsoluteFill>
);
