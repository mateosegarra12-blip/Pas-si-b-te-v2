import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FPS, H, W} from './brand';
import {Episode} from './engine/Episode';
import type {Storyboard} from './engine/types';
import {ArgentEpisode} from './argent/ArgentEpisode';

const empty: Storyboard = {audio: '', words: [], duration: 1, shots: []};

const Root: React.FC = () => (
  <>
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
  <Composition
    id="Argent"
    component={ArgentEpisode as any}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={30}
    defaultProps={{sb: {style: 'argent', audio: '', duration: 1, captions: [], shots: []}}}
    calculateMetadata={({props}: any) => ({durationInFrames: Math.max(1, Math.round(props.sb.duration * FPS))})}
  />
  </>
);

registerRoot(Root);
