import React from 'react';
import {Composition, Still, registerRoot} from 'remotion';
import {JesusEpisode} from './Episode';
import {Logo} from './Logo';
registerRoot(() => <><Still id="Logo" component={Logo as any} width={1080} height={1080} defaultProps={{fond: 'tuerkis'}} /><Composition id="Jesus" component={JesusEpisode as any} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={{ep: null as any}} calculateMetadata={({props}: any) => ({durationInFrames: Math.ceil(props.ep.duration * 30)})} /></>);
