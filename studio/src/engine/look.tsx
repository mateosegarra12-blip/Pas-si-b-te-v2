// ===================================================================
// Habillage visuel global (« look ») — sélectionné par le storyboard : sb.look
//   'pasibete' (défaut) : rendu actuel
//   'crayon'            : style « crayon de couleur » inspiré des références :
//      - texture de hachures crayon qui « vit » (change toutes les 2 images)
//      - traits légèrement tremblés façon dessin à la main (ligne qui bouge)
//      - couleurs un peu adoucies, pas de vignettage ni de flou de premier plan
//      - sous-titres un mot à la fois, MAJUSCULES, bas de l'écran
//      - titres en bandeaux (rubans) ; gros titre jaune seulement pour l'accroche
// ===================================================================
import React from 'react';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import {H, W} from '../brand';

export const LOOK: {name: string} = {name: 'pasibete'};
export const isCrayon = () => LOOK.name === 'crayon';
export const FONT_CRAYON = "'Montserrat', 'Arial Black', sans-serif";

// graine qui change toutes les 2 images (effet « animation sur deux »)
export const boilSeed = (frame: number) => Math.floor(frame / 2) % 7;

export const CrayonDefs: React.FC<{frame: number}> = ({frame}) => {
  const s = boilSeed(frame);
  return (
    <defs>
      {/* trait tremblé + couleurs adoucies, appliqué à la scène */}
      <filter id="crayonLine" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={1} seed={s} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={4.5} xChannelSelector="R" yChannelSelector="G" result="d" />
        <feColorMatrix in="d" type="saturate" values="0.86" />
      </filter>
      {/* hachures de crayon : bruit très étiré dans une direction */}
      <filter id="crayonHatch" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.011" numOctaves={2} seed={s + 11} result="h" />
        <feColorMatrix in="h" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.6 0 0 0 -1.35" result="light" />
        <feColorMatrix in="h" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0 0.2  -2.6 0 0 0 1.25" result="dark" />
        <feMerge>
          <feMergeNode in="light" />
          <feMergeNode in="dark" />
        </feMerge>
      </filter>
    </defs>
  );
};

// couche de hachures posée sur toute l'image (sous les textes)
export const CrayonHatch: React.FC = () => {
  const D = Math.hypot(W, H) * 1.1;
  return (
    <g transform={`translate(${W / 2},${H / 2}) rotate(-62)`} opacity={0.42} style={{mixBlendMode: 'soft-light'}}>
      <rect x={-D / 2} y={-D / 2} width={D} height={D} filter="url(#crayonHatch)" />
    </g>
  );
};
