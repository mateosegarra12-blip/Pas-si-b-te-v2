import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FPS, H, W} from './brand';
import {Episode} from './engine/Episode';
import type {Storyboard} from './engine/types';
import {Corps} from './corps/Corps';
import {totalDuration as corpsDuration} from './corps/time';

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

const RootAll: React.FC = () => (
  <>
    <Root />
    <Composition
      id="Corps"
      component={Corps as any}
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={30}
      defaultProps={{story: {name: '', audio: '', voiceDur: 1, words: [], shots: []}}}
      calculateMetadata={({props}: any) => ({durationInFrames: Math.max(1, Math.round(corpsDuration(props.story) * FPS))})}
    />
  </>
);

registerRoot(RootAll);
