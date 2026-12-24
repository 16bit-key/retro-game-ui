import { useState } from 'react';
import { Button, VideoPlayer, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 280 };

export default function VideoPlayerSection() {
  const [videoPlaying, setVideoPlaying] = useState(false);
  return (
    <section className="demo-section">
      <h2>Video player</h2>
      <Window title="Video">
        <div className="demo-stack">
          <VideoPlayer aria-label="Recording" playing={videoPlaying} onPlayingChange={setVideoPlaying} />
          <span>Playing: {videoPlaying ? 'Yes' : 'No'}</span>
          <VideoPlayer aria-label="Live" live actions={<Button>Speak</Button>} />
          <VideoPlayer aria-label="Disabled player" disabled />
        </div>
      </Window>
    </section>
  );
}
