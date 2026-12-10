import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FPS, H, W} from './brand';
import {Episode} from './engine/Episode';
import type {Storyboard} from './engine/types';
import {Jaune} from './jaune/Jaune';

const empty: Storyboard = {audio: '', words: [], duration: 1, shots: []};

const Root: React.FC = () => (
  <Composition
    id="Episode"
    component={Episode as any}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={30}
    defaultProps={{sb: empty}}
    calculateMetadata={({props}: any) => ({durationInFrames: Math.max(1, Math.round(props.sb.duration * FPS))})}
  />
);
const JauneComp = Jaune as any;
const Root2: React.FC = () => (
  <>
    <Root />
    <Composition
      id="Jaune"
      component={JauneComp}
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={30}
      defaultProps={{job: '', captions: [], tokens: [], duration: 1}}
      calculateMetadata={({props}: any) => ({durationInFrames: Math.max(1, Math.round(props.duration * FPS))})}
    />
  </>
);

registerRoot(Root2);
