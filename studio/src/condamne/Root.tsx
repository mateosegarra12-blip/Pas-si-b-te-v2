import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {CFPS, CH, CW} from './theme';
import {Condamne} from './Condamne';
import {LogoA, LogoB, Perso} from './Assets';

const Root: React.FC = () => (
  <Composition
    id="Condamne"
    component={Condamne as any}
    width={CW}
    height={CH}
    fps={CFPS}
    durationInFrames={30}
    defaultProps={{sb: {audio: '', duration: 1, shots: [{scene: 'hook', t: 0, end: 1, m: {}}], caps: [], counters: [], sfx: []}}}
    calculateMetadata={({props}: any) => ({durationInFrames: Math.max(1, Math.round(props.sb.duration * CFPS))})}
  />
);
const All: React.FC = () => (
  <>
    <Root />
    <Composition id="LogoA" component={LogoA} width={1080} height={1080} fps={30} durationInFrames={1} />
    <Composition id="LogoB" component={LogoB} width={1080} height={1080} fps={30} durationInFrames={1} />
    <Composition id="Perso" component={Perso} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
registerRoot(All);
