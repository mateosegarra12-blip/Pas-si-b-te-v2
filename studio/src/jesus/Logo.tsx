// Logo / photo de profil : la tête de Jésus, lisible en tout petit et cadrée pour un rond.
import React from 'react';
import {Defs, HaloDefs, Jesus} from './People';
export const Logo: React.FC<{fond: 'tuerkis' | 'koralle' | 'keiner'}> = ({fond}) => {
  const [a, b, rim] = fond === 'koralle' ? ['#ff8a6b', '#e2573f', '#ffeccb'] : ['#2bb5ae', '#0f7f80', '#ffeccb'];
  const S = 2.02, cy = 548;
  return <svg width={1080} height={1080} viewBox="0 0 1080 1080"><Defs /><HaloDefs />
    {fond !== 'keiner' ? <g><radialGradient id="bg"><stop offset="0%" stopColor={a} /><stop offset="100%" stopColor={b} /></radialGradient><rect width={1080} height={1080} fill="url(#bg)" />
      <g transform={`translate(540,${cy - 10})`}>{Array.from({length: 16}, (_, i) => <path key={i} d="M0,0 L-86,-900 L86,-900Z" fill="#fff" opacity={.1} transform={`rotate(${i * 22.5})`} />)}</g><rect width={1080} height={1080} fill="url(#papier)" /></g> : null}
    <g transform={`translate(540,${cy})`}><circle r={424} fill={rim} /><circle r={406} fill="#ffc93f" stroke="#6b3218" strokeWidth={11} /><circle r={352} fill="#ffe07d" /></g>
    <g transform={`translate(540,${cy + 606 * S}) scale(${S})`}><Jesus t={1} seed={2} talk={0} mood="froh" lookX={0} lookY={0} armL={14} armR={-14} tilt={0} bob={0} ohneHalo nurKopf={fond === 'keiner'} /></g>
  </svg>;
};
