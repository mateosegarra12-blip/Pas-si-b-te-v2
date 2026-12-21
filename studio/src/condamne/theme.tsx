// Charte « CONDAMNÉ » — au plus près des références : néon rouge, radiographie, décors chauds.
import React from 'react';
import '@fontsource/roboto-condensed/800.css';
import '@fontsource/roboto-condensed/900.css';

export const CW = 1080;
export const CH = 1920;
export const CFPS = 30;
export const FONT = "'Roboto Condensed', 'Arial Narrow', sans-serif";

export const K = {
  red: '#FF3B2F', // rouge braise : néon, mot-clé, compteur
  redDeep: '#B3262A',
  body: '#3A2220', // peau translucide sombre
  bone: '#F2EBE2',
  boneShade: '#B8AA98',
  night: '#050303',
  brick: '#6B4C3A',
  brickDark: '#241812',
  wall: '#4A3428',
  wood: '#7A4F2E',
  woodDark: '#4A2E1A',
  fire: '#FFB43A',
  fireCore: '#FFF0B0',
  gold: '#F5C451',
  paper: '#F1E4C6',
  paperDark: '#D9C79F',
  ink: '#2B1D14',
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
// rebond (objet qui tombe / compteur qui claque)
export const pop = (x: number) => {
  const t = clamp01(x);
  return t === 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 12);
};

// filtres et dégradés partagés (à poser une fois dans chaque <svg>)
export const Defs: React.FC = () => (
  <defs>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="8" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="glowS" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="4" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="blur20"><feGaussianBlur stdDeviation="20" /></filter>
    <filter id="blur6"><feGaussianBlur stdDeviation="6" /></filter>
    <radialGradient id="torchLight" cx=".5" cy=".5" r=".5">
      <stop offset="0" stopColor="#FFB24A" stopOpacity=".8" />
      <stop offset="1" stopColor="#FF7A1A" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="sunGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stopColor="#FFF1C2" />
      <stop offset=".25" stopColor="#FFC45A" stopOpacity=".9" />
      <stop offset="1" stopColor="#FF6A2B" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="heat" cx=".5" cy=".5" r=".5">
      <stop offset="0" stopColor="#FFD08A" />
      <stop offset=".45" stopColor="#FF3B2F" stopOpacity=".85" />
      <stop offset="1" stopColor="#FF3B2F" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#140A10" />
      <stop offset=".25" stopColor="#3A1626" />
      <stop offset=".55" stopColor="#B8402B" />
      <stop offset=".78" stopColor="#FF8A3A" />
      <stop offset="1" stopColor="#FFC66A" />
    </linearGradient>
    <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#120A14" />
      <stop offset=".5" stopColor="#4A1E2E" />
      <stop offset="1" stopColor="#C2502E" />
    </linearGradient>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#07060C" />
      <stop offset="1" stopColor="#1E1830" />
    </linearGradient>
    <linearGradient id="topFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#050303" />
      <stop offset=".55" stopColor="#050303" stopOpacity=".85" />
      <stop offset="1" stopColor="#050303" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="woodGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8A5A34" />
      <stop offset="1" stopColor="#5A3820" />
    </linearGradient>
    <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#4A3226" />
      <stop offset="1" stopColor="#1A110C" />
    </linearGradient>
    <linearGradient id="paperGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#F7ECD2" />
      <stop offset="1" stopColor="#DCC9A0" />
    </linearGradient>
    <linearGradient id="boneGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#E3D9CC" />
      <stop offset=".5" stopColor="#FFFFFF" />
      <stop offset="1" stopColor="#CFC3B3" />
    </linearGradient>
    <pattern id="bricks" width="180" height="110" patternUnits="userSpaceOnUse">
      <rect width="180" height="110" fill="#3B2A22" />
      <g fill="#6B4C3A" stroke="#241812" strokeWidth="6">
        <rect x="4" y="4" width="172" height="48" rx="6" />
        <rect x="-86" y="58" width="172" height="48" rx="6" />
        <rect x="94" y="58" width="172" height="48" rx="6" />
      </g>
      <g fill="#FFFFFF" opacity=".05">
        <rect x="10" y="8" width="150" height="8" />
        <rect x="100" y="62" width="150" height="8" />
      </g>
    </pattern>
    <pattern id="stones" width="240" height="140" patternUnits="userSpaceOnUse">
      <rect width="240" height="140" fill="#2E2521" />
      <g fill="#5E5048" stroke="#1E1714" strokeWidth="6">
        <rect x="4" y="4" width="112" height="62" rx="10" />
        <rect x="124" y="4" width="112" height="62" rx="10" />
        <rect x="-56" y="74" width="112" height="62" rx="10" />
        <rect x="64" y="74" width="112" height="62" rx="10" />
        <rect x="184" y="74" width="112" height="62" rx="10" />
      </g>
    </pattern>
    <pattern id="cobbles" width="90" height="46" patternUnits="userSpaceOnUse">
      <rect width="90" height="46" fill="#2A1E18" />
      <g fill="#5A4436">
        <ellipse cx="22" cy="12" rx="19" ry="9" />
        <ellipse cx="66" cy="12" rx="19" ry="9" />
        <ellipse cx="0" cy="34" rx="19" ry="9" />
        <ellipse cx="44" cy="34" rx="19" ry="9" />
        <ellipse cx="88" cy="34" rx="19" ry="9" />
      </g>
    </pattern>
    <pattern id="checker" width="160" height="160" patternUnits="userSpaceOnUse">
      <rect width="160" height="160" fill="#2A1A14" />
      <rect width="80" height="80" fill="#6A3A2A" />
      <rect x="80" y="80" width="80" height="80" fill="#6A3A2A" />
    </pattern>
  </defs>
);
