import { useState } from 'react';
import { AudioPlayer } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 220 };

export default function AudioPlayerCell() {
  const [audioTime, setAudioTime] = useState(60);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioRate, setAudioRate] = useState(1);
  return (
    <Cell name="AudioPlayer">
      <div className="sc-stack">
        <AudioPlayer
          title="Old tale, episode 3"
          duration={754}
          currentTime={audioTime}
          onSeek={setAudioTime}
          playing={audioPlaying}
          onPlayingChange={setAudioPlaying}
          playbackRate={audioRate}
          onPlaybackRateChange={setAudioRate}
        />
        <span>
          Position: {audioTime} s / {audioPlaying ? 'Playing' : 'Stopped'} / ×{audioRate}
        </span>
      </div>
    </Cell>
  );
}
