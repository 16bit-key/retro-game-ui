import { useState } from 'react';
import { VideoPlayer } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 210 };

export default function VideoPlayerCell() {
  const [videoPlaying, setVideoPlaying] = useState(false);
  return (
    <Cell name="VideoPlayer">
      <div className="sc-stack">
        <VideoPlayer aria-label="Recording" playing={videoPlaying} onPlayingChange={setVideoPlaying} />
        <span>Playing: {videoPlaying ? 'Yes' : 'No'}</span>
      </div>
    </Cell>
  );
}
