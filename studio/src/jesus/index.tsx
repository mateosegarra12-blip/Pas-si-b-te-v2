import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {JesusEpisode} from './Episode';
registerRoot(() => <Composition id="Jesus" component={JesusEpisode as any} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={{ep: null as any}} calculateMetadata={({props}: any) => ({durationInFrames: Math.ceil(props.ep.duration * 30)})} />);
