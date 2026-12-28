import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FPS, H, W} from './brand';
import {Episode} from './engine/Episode';
import type {Storyboard} from './engine/types';
import {Akte, AkteThumb} from './akte/Akte';
import {totalDuration} from './akte/time';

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

const Root2: React.FC = () => (
  <>
    <Root />
    <Composition
      id="Akte"
      component={Akte as any}
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={30}
      defaultProps={{story: {name: '', audio: '', voiceDur: 1, words: [], kreis: {name: 'Heilbronn', plate: 'HN', label: 'HN'}, shots: []}}}
      calculateMetadata={({props}: any) => ({durationInFrames: Math.max(1, Math.round(totalDuration(props.story) * FPS))})}
    />
    <Composition id="AkteThumb" component={AkteThumb as any} width={W} height={H} fps={FPS} durationInFrames={1}
      defaultProps={{story: {name: '', audio: '', voiceDur: 1, words: [], kreis: {name: 'Heilbronn', plate: 'HN', label: 'HN'}, shots: []}}} />
  </>
);

registerRoot(Root2);
