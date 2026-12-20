import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Dossier, DFPS, DH, DW} from './Dossier';

const Root: React.FC = () => (
  <Composition
    id="Dossier"
    component={Dossier as any}
    width={DW}
    height={DH}
    fps={DFPS}
    durationInFrames={30}
    defaultProps={{sb: {audio: '', duration: 1, shots: [], dir: ''}}}
    calculateMetadata={({props}: any) => ({durationInFrames: Math.max(1, Math.round(props.sb.duration * DFPS))})}
  />
);
registerRoot(Root);
