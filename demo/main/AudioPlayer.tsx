import { useState } from 'react';
import { AudioPlayer, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 290 };

export default function AudioPlayerSection() {
  const [audioTime, setAudioTime] = useState(60);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioRate, setAudioRate] = useState(1);
  return (
    <section className="demo-section">
      <h2>Audio player (play, skip, seek, speed)</h2>
      <Window title="Music player">
        <div className="demo-stack">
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
          <AudioPlayer title="(uncontrolled)" duration={3725} defaultCurrentTime={125} />
          <AudioPlayer title="Disabled player" duration={180} defaultCurrentTime={30} disabled />
        </div>
      </Window>
    </section>
  );
}
