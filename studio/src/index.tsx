import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FPS, H, W} from './brand';
import {Episode} from './engine/Episode';
import {Roulette} from './roulette/Roulette';
import {Profil} from './roulette/Profil';
import type {Storyboard} from './engine/types';

const empty: Storyboard = {audio: '', words: [], duration: 1, shots: []};

const Root: React.FC = () => (
  <>
  <Composition id="Profil" component={Profil} width={1080} height={1080} fps={FPS} durationInFrames={1} defaultProps={{v: 1}} />
  <Composition id="Roulette" component={Roulette as any} width={W} height={H} fps={FPS} durationInFrames={30} defaultProps={{job: null}}
    calculateMetadata={({props}: any) => ({durationInFrames: Math.max(1, Math.ceil((props.job?.dauer ?? 1) * FPS))})} />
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
  </>
);

registerRoot(Root);
