import React from 'react';
import {C} from './theme';

// Personnage cartoon « chibi » des références : grosse tête, gros yeux blancs, petit corps.
// Origine (0,0) = entre les pieds. Hauteur ≈ 360 à scale 1.
export type CharSpec = {
  skin?: string; hair?: 'short' | 'side' | 'bald' | 'bob' | 'bun' | 'cap' | 'none' | 'comb' | 'long';
  hairColor?: string; beard?: 'goatee' | 'mustache' | 'none'; glasses?: 'round' | 'square' | 'none';
  hat?: 'none' | 'officer' | 'soviet' | 'flatcap' | 'helmet' | 'beanie';
  top?: string; pants?: string; tie?: string; suit?: boolean; overall?: boolean; label?: string;
  pose?: 'idle' | 'wave' | 'armsUp' | 'point' | 'fist' | 'carry' | 'ears' | 'jump' | 'mic' | 'hold' | 'plane' | 'push' | 'cheer';
  mood?: 'happy' | 'angry' | 'scared' | 'smug' | 'sad' | 'neutral' | 'shout';
  eyes?: 'normal' | 'spiral'; eyeColor?: string;
};

const O = C.ink, SW = 7;

export const Char: React.FC<{s: CharSpec; t: number; flip?: boolean; anim?: string}> = ({s, t, flip, anim = 'bob'}) => {
  const skin = s.skin ?? C.skin, top = s.top ?? '#5B6B8C', pants = s.pants ?? '#2E3650', hc = s.hairColor ?? '#3A2A20';
  const pose = s.pose ?? 'idle', mood = s.mood ?? 'neutral';
  const ph = t * 0.12;
  let dy = 0, rot = 0, legA = 0;
  if (anim === 'bob') dy = Math.sin(ph) * 4;
  if (anim === 'walk') { dy = -Math.abs(Math.sin(ph * 1.6)) * 10; legA = Math.sin(ph * 1.6) * 18; rot = Math.sin(ph * 1.6) * 2; }
  if (anim === 'shake') rot = Math.sin(t * 1.3) * 3;
  if (anim === 'jumpy') dy = -Math.abs(Math.sin(ph * 1.4)) * 26;
  const wave = Math.sin(t * 0.35) * 20;
  // bras : angle en degrés depuis la verticale (0 = pendant), côté gauche (-) / droit (+)
  let aL = 12, aR = -12;
  if (pose === 'wave') { aR = -150 + wave * 0.6; }
  if (pose === 'armsUp' || pose === 'cheer') { aL = 150 + wave * 0.4; aR = -150 - wave * 0.4; }
  if (pose === 'point') { aR = -95; }
  if (pose === 'fist') { aR = -165; aL = 20; }
  if (pose === 'carry') { aL = 120; aR = -120; }
  if (pose === 'ears') { aL = 160; aR = -160; }
  if (pose === 'jump') { aL = 120 + wave * 0.3; aR = -120 - wave * 0.3; }
  if (pose === 'mic') { aR = -70; }
  if (pose === 'hold') { aL = 70; aR = -70; }
  if (pose === 'plane') { aL = 80 + Math.sin(t * 0.4) * 25; aR = -80 - Math.sin(t * 0.4) * 25; }
  if (pose === 'push') { aL = 95; aR = 95; }
  const arm = (side: number, a: number) => (
    <g transform={`translate(${side * 58},-165) rotate(${a})`}>
      <rect x={-15} y={-6} width={30} height={92} rx={15} fill={s.suit || s.overall ? top : top} stroke={O} strokeWidth={SW} />
      <circle cx={0} cy={92} r={17} fill={skin} stroke={O} strokeWidth={SW} />
    </g>
  );
  const brow = mood === 'angry' || mood === 'shout' ? 1 : mood === 'scared' || mood === 'sad' ? -1 : 0;
  const eye = (x: number) => (
    <g>
      <circle cx={x} cy={-262} r={24} fill="#fff" stroke={O} strokeWidth={SW - 1} />
      {s.eyes === 'spiral' ? (
        <g fill="none" stroke={s.eyeColor ?? C.gold} strokeWidth={5}>
          <circle cx={x} cy={-262} r={16} /><circle cx={x} cy={-262} r={8} /><circle cx={x} cy={-262} r={3} fill={O} stroke="none" />
        </g>
      ) : (
        <circle cx={x + (mood === 'smug' ? 4 : 0)} cy={-260 + (mood === 'scared' ? -2 : 0)} r={mood === 'scared' ? 7 : 10} fill={O} />
      )}
    </g>
  );
  const mouth = () => {
    if (mood === 'happy' || mood === 'smug') return <path d="M-30,-212 Q0,-185 30,-212" fill="#fff" stroke={O} strokeWidth={6} strokeLinejoin="round" />;
    if (mood === 'shout') return <ellipse cx={0} cy={-205} rx={22} ry={18} fill="#5a1d1d" stroke={O} strokeWidth={6} />;
    if (mood === 'scared') return <ellipse cx={0} cy={-207} rx={13} ry={16} fill="#5a1d1d" stroke={O} strokeWidth={6} />;
    if (mood === 'angry') return <path d="M-26,-203 Q0,-218 26,-203" fill="none" stroke={O} strokeWidth={7} strokeLinecap="round" />;
    if (mood === 'sad') return <path d="M-22,-202 Q0,-216 22,-202" fill="none" stroke={O} strokeWidth={6} strokeLinecap="round" />;
    return <path d="M-20,-210 Q0,-200 20,-210" fill="none" stroke={O} strokeWidth={6} strokeLinecap="round" />;
  };
  return (
    <g transform={`scale(${flip ? -1 : 1},1) translate(0,${dy}) rotate(${rot})`}>
      <ellipse cx={0} cy={4} rx={70} ry={14} fill="#000" opacity={0.18} />
      {/* jambes */}
      <g transform={`rotate(${legA},-22,-60)`}><rect x={-40} y={-62} width={34} height={62} rx={10} fill={pants} stroke={O} strokeWidth={SW} /><rect x={-46} y={-14} width={44} height={18} rx={9} fill={O} /></g>
      <g transform={`rotate(${-legA},22,-60)`}><rect x={6} y={-62} width={34} height={62} rx={10} fill={pants} stroke={O} strokeWidth={SW} /><rect x={2} y={-14} width={44} height={18} rx={9} fill={O} /></g>
      {arm(-1, aL)}
      {/* torse */}
      <path d="M-62,-178 Q-66,-60 -56,-52 L56,-52 Q66,-60 62,-178 Q0,-195 -62,-178 Z" fill={top} stroke={O} strokeWidth={SW} />
      {s.suit && <><path d="M-18,-182 L0,-130 L18,-182 Z" fill="#fff" stroke={O} strokeWidth={4} /><path d="M-7,-170 L7,-170 L10,-110 L0,-98 L-10,-110 Z" fill={s.tie ?? C.red} stroke={O} strokeWidth={4} /><path d="M-18,-182 L-6,-120 M18,-182 L6,-120" stroke={O} strokeWidth={5} /></>}
      {s.overall && <><rect x={-40} y={-150} width={80} height={98} rx={8} fill={top} stroke={O} strokeWidth={5} /><rect x={-12} y={-135} width={24} height={20} rx={3} fill="none" stroke={O} strokeWidth={4} /></>}
      {s.label && <g><rect x={-46} y={-150} width={92} height={34} rx={6} fill="#fff" stroke={O} strokeWidth={4} /><text x={0} y={-124} fontFamily='"Anton"' fontSize={24} textAnchor="middle" fill={O}>{s.label}</text></g>}
      {arm(1, aR)}
      {/* tête */}
      <g>
        {s.hair === 'long' || s.hair === 'bob' ? <path d="M-96,-250 Q-100,-170 -70,-175 L70,-175 Q100,-170 96,-250 Z" fill={hc} stroke={O} strokeWidth={SW} /> : null}
        <circle cx={-92} cy={-252} r={18} fill={skin} stroke={O} strokeWidth={SW} />
        <circle cx={92} cy={-252} r={18} fill={skin} stroke={O} strokeWidth={SW} />
        <ellipse cx={0} cy={-258} rx={92} ry={86} fill={skin} stroke={O} strokeWidth={SW} />
        {s.hair === 'short' && <path d="M-90,-275 Q-88,-352 0,-350 Q88,-352 90,-275 Q60,-318 0,-312 Q-60,-318 -90,-275 Z" fill={hc} stroke={O} strokeWidth={SW} strokeLinejoin="round" />}
        {s.hair === 'comb' && <path d="M-90,-270 Q-92,-356 10,-350 Q92,-346 90,-270 Q70,-312 30,-318 Q-20,-300 -90,-270 Z" fill={hc} stroke={O} strokeWidth={SW} strokeLinejoin="round" />}
        {s.hair === 'side' && <><path d="M-91,-250 Q-96,-300 -70,-312 L-62,-268 Z" fill={hc} stroke={O} strokeWidth={6} /><path d="M91,-250 Q96,-300 70,-312 L62,-268 Z" fill={hc} stroke={O} strokeWidth={6} /></>}
        {s.hair === 'bob' && <path d="M-92,-250 Q-95,-350 0,-350 Q95,-350 92,-250 Q80,-300 0,-305 Q-80,-300 -92,-250 Z" fill={hc} stroke={O} strokeWidth={SW} />}
        {s.hair === 'bun' && <><circle cx={0} cy={-352} r={30} fill={hc} stroke={O} strokeWidth={SW} /><path d="M-90,-262 Q-90,-345 0,-342 Q90,-345 90,-262 Q60,-305 0,-305 Q-60,-305 -90,-262 Z" fill={hc} stroke={O} strokeWidth={SW} /></>}
        {s.hair === 'long' && <path d="M-92,-250 Q-95,-350 0,-350 Q95,-350 92,-250 Q70,-310 0,-308 Q-70,-310 -92,-250 Z" fill={hc} stroke={O} strokeWidth={SW} />}
        {brow !== 0 && <><path d={`M-58,${-300 - brow * 8} L-14,${-290 + brow * 6}`} stroke={O} strokeWidth={9} strokeLinecap="round" /><path d={`M58,${-300 - brow * 8} L14,${-290 + brow * 6}`} stroke={O} strokeWidth={9} strokeLinecap="round" /></>}
        {eye(-36)}{eye(36)}
        {s.glasses === 'round' && <g fill="none" stroke={O} strokeWidth={6}><circle cx={-36} cy={-262} r={31} /><circle cx={36} cy={-262} r={31} /><path d="M-5,-264 L5,-264" /></g>}
        {s.glasses === 'square' && <g fill="none" stroke={O} strokeWidth={7}><rect x={-68} y={-290} width={62} height={52} rx={10} /><rect x={6} y={-290} width={62} height={52} rx={10} /></g>}
        {s.beard === 'goatee' && <path d="M-20,-196 Q0,-150 20,-196 Q0,-186 -20,-196 Z" fill={hc} stroke={O} strokeWidth={5} />}
        {s.beard === 'mustache' && <path d="M-30,-222 Q0,-238 30,-222 Q0,-214 -30,-222 Z" fill={hc} stroke={O} strokeWidth={4} />}
        {mouth()}
        {s.hat === 'officer' && <g><path d="M-80,-318 Q0,-410 80,-318 Z" fill="#5E6B4E" stroke={O} strokeWidth={SW} /><rect x={-84} y={-326} width={168} height={22} rx={6} fill="#3B4431" stroke={O} strokeWidth={5} /><path d="M-70,-306 Q0,-284 70,-306 L60,-296 Q0,-276 -60,-296 Z" fill={O} /><circle cx={0} cy={-344} r={10} fill={C.gold} stroke={O} strokeWidth={3} /></g>}
        {s.hat === 'soviet' && <g><path d="M-80,-318 Q0,-410 80,-318 Z" fill="#4F6B3A" stroke={O} strokeWidth={SW} /><rect x={-84} y={-326} width={168} height={22} rx={6} fill={C.red} stroke={O} strokeWidth={5} /><path d="M-70,-306 Q0,-284 70,-306 L60,-296 Q0,-276 -60,-296 Z" fill={O} /><polygon points="0,-362 6,-348 20,-348 9,-340 13,-326 0,-334 -13,-326 -9,-340 -20,-348 -6,-348" fill={C.red} stroke={O} strokeWidth={2} /></g>}
        {s.hat === 'flatcap' && <path d="M-88,-300 Q-60,-370 40,-360 Q100,-350 104,-300 Q20,-318 -88,-300 Z" fill="#4A4A55" stroke={O} strokeWidth={SW} />}
        {s.hat === 'helmet' && <path d="M-96,-288 Q-96,-372 0,-374 Q96,-372 96,-288 Z" fill="#55603F" stroke={O} strokeWidth={SW} />}
        {s.hat === 'beanie' && <path d="M-88,-286 Q-90,-365 0,-368 Q90,-365 88,-286 Z" fill={C.orange} stroke={O} strokeWidth={SW} />}
      </g>
    </g>
  );
};

// Préréglages des personnages de l'épisode (réutilisables)
export const CAST: Record<string, CharSpec> = {
  ulbricht: {hair: 'side', hairColor: '#8A8A8A', beard: 'goatee', glasses: 'round', top: '#6E7378', pants: '#4A4E55', suit: true, tie: '#7A1F1F', mood: 'smug'},
  ulbrichtYoung: {hair: 'short', hairColor: '#4A3424', beard: 'none', glasses: 'none', top: '#B9935E', pants: '#5B4630', overall: true, mood: 'happy'},
  honecker: {hair: 'comb', hairColor: '#9A9A9A', glasses: 'square', top: '#5E646B', pants: '#3F444B', suit: true, tie: '#2B3A66', mood: 'smug'},
  du: {hair: 'short', hairColor: '#5A3A22', top: '#2BB3A3', pants: '#33415C', mood: 'neutral'},
  oma: {hair: 'bun', hairColor: '#C9C9C9', glasses: 'round', top: '#9C5A7A', pants: '#5B3A4A', mood: 'happy'},
  journalist: {hair: 'bob', hairColor: '#7A4A26', top: '#C8A98A', pants: '#4A3F36', mood: 'neutral'},
  worker: {hair: 'short', hat: 'flatcap', top: '#3C6FB0', pants: '#2C4F80', overall: true, mood: 'neutral'},
  worker2: {hair: 'short', hairColor: '#A0652F', top: '#4B83C4', pants: '#2C4F80', overall: true, mood: 'neutral'},
  soldier: {hair: 'short', hat: 'officer', top: '#6B7556', pants: '#4E563F', mood: 'neutral'},
  soviet: {hair: 'short', hat: 'soviet', top: '#5D7A46', pants: '#46603A', mood: 'angry'},
  youth: {hair: 'long', hairColor: '#C88A3A', top: '#D9534F', pants: '#2F3F66', mood: 'happy'},
  youth2: {hair: 'short', hairColor: '#222', hat: 'beanie', top: '#F2C14E', pants: '#333', mood: 'happy'},
  citizen: {hair: 'short', hairColor: '#333', top: '#8E7CC3', pants: '#3B3B55', mood: 'neutral'},
  citizen2: {hair: 'bob', hairColor: '#B05A2A', top: '#6AA84F', pants: '#3D4F33', mood: 'neutral'},
  fireman: {hair: 'short', hat: 'helmet', top: '#B83A2E', pants: '#2C2C2C', mood: 'shout'},
  stalin: {hair: 'comb', hairColor: '#333', beard: 'mustache', top: '#8A8F6A', pants: '#5E624A', mood: 'smug'},
  mao: {hair: 'comb', hairColor: '#222', top: '#7E8A7A', pants: '#5E6A5A', mood: 'neutral'},
  franco: {hair: 'bald', beard: 'mustache', hairColor: '#444', hat: 'officer', top: '#6B7556', pants: '#4E563F', mood: 'smug'},
  pinochet: {hair: 'side', hairColor: '#DDD', glasses: 'square', hat: 'officer', top: '#9A9A8A', pants: '#5E5E50', mood: 'angry'},
  ceausescu: {hair: 'comb', hairColor: '#5A4A3A', top: '#4A4A55', pants: '#2E2E38', suit: true, tie: '#333', mood: 'smug'},
  amin: {hair: 'bald', skin: C.skinDark, top: '#5D7A46', pants: '#46603A', hat: 'officer', mood: 'smug'},
};
