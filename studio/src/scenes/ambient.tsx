import React from 'react';
import {H, W} from '../brand';

// V2.9 — Particules d'ambiance contextuelles (le décor vit en permanence, sans voler l'attention)
//  intérieur : poussières dans la lumière ; rue / plage / jardin : petits oiseaux + reflets ;
//  microscope : particules qui dérivent ; mer : reflets qui scintillent.
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Ambient: React.FC<{t: number; bg: any}> = ({t, bg}) => {
  const type = bg?.type;
  if (type === 'room' || type === 'concept') {
    // poussières lumineuses qui montent lentement
    return (
      <g>
        {Array.from({length: 18}).map((_, i) => {
          const sp = 18 + rnd(i, 1) * 26;
          const x = rnd(i, 2) * W + Math.sin(t * 0.6 + i) * 30;
          const y = H * 0.95 - ((t * sp + rnd(i, 3) * H) % (H * 0.9));
          const o = 0.25 + 0.35 * Math.abs(Math.sin(t * 1.3 + i));
          return <circle key={i} cx={x} cy={y} r={2.5 + rnd(i, 4) * 4} fill="white" opacity={o} />;
        })}
      </g>
    );
  }
  if (type === 'micro') {
    return (
      <g>
        {Array.from({length: 22}).map((_, i) => {
          const x = ((rnd(i, 5) * W + t * (20 + rnd(i, 6) * 40)) % (W + 80)) - 40;
          const y = rnd(i, 7) * H + Math.sin(t * 1.4 + i) * 20;
          return <circle key={i} cx={x} cy={y} r={3 + rnd(i, 8) * 7} fill="#FFFFFF" opacity={0.25} />;
        })}
      </g>
    );
  }
  if (type === 'street' || type === 'beach' || type === 'shore' || type === 'garden' || type === 'sea') {
    // oiseaux au loin + scintillements
    return (
      <g>
        {[0, 1, 2].map((i) => {
          const x = ((t * (40 + i * 12) + i * 380) % (W + 300)) - 150;
          const y = 260 + i * 70 + Math.sin(t * 1.2 + i) * 14;
          const wing = Math.sin(t * 9 + i) * 10;
          return <path key={i} d={`M${x - 18},${y + wing * 0.3} Q${x - 9},${y - 8 - wing} ${x},${y} Q${x + 9},${y - 8 - wing} ${x + 18},${y + wing * 0.3}`} fill="none" stroke="#2A2540" strokeWidth={4} strokeLinecap="round" opacity={0.55} />;
        })}
        {(type === 'sea' || type === 'shore' || type === 'beach') &&
          Array.from({length: 10}).map((_, i) => {
            const o = Math.max(0, Math.sin(t * 2.2 + i * 1.7));
            return <path key={'s' + i} d="M-10,0 L0,-4 L10,0 L0,4 Z" transform={`translate(${rnd(i, 9) * W},${780 + rnd(i, 10) * 300})`} fill="white" opacity={o * 0.8} />;
          })}
      </g>
    );
  }
  return null;
};
