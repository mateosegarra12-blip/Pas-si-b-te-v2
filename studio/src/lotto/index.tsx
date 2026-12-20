import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FPS, H, W} from './theme';
import {Lotto, Story} from './Lotto';

const Root: React.FC = () => (
  <Composition
    id="Lotto"
    component={Lotto as any}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={30}
    defaultProps={{story: {duration: 1, shots: [], words: [], sfx: [], keywords: []} as unknown as Story}}
    calculateMetadata={({props}: any) => ({durationInFrames: Math.max(1, Math.round(props.story.duration * FPS))})}
  />
);
registerRoot(Root);
