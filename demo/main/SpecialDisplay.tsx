import { useState } from 'react';
import { Button, CompareSlider, FloatingWindow, Parallax, PopupMenu, Scroller, Splitter, Watermark, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';
import { useSharedState } from '../useSharedState';

/** A background image for the demo (single-color stripes; no dependency on external files). */
const parallaxImage =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='640'><rect width='64' height='640' fill='%23778'/><rect y='0' width='64' height='32' fill='%23556'/><rect y='128' width='64' height='32' fill='%23556'/><rect y='256' width='64' height='32' fill='%23556'/><rect y='384' width='64' height='32' fill='%23556'/><rect y='512' width='64' height='32' fill='%23556'/></svg>";

export const meta: DemoSectionMeta = { order: 230 };

export default function SpecialDisplaySection() {
  const [picked, setPicked] = useSharedState('picked', 'None');
  const [split, setSplit] = useState(40);
  const [compare, setCompare] = useState(50);
  return (
    <section className="demo-section">
      <h2>Special displays (popup, split, floating window, and more)</h2>
      <Window title="Open, split, compare">
        <div className="demo-stack">
          <PopupMenu
            trigger="Items"
            menuLabel="Item list"
            onSelect={setPicked}
            items={[
              { value: 'use', label: 'Use' },
              { value: 'equip', label: 'Equipment', disabled: true },
              { separator: true },
              { value: 'drop', label: 'Discard' },
            ]}
          />
          <span>Chosen item: {picked || 'None'}</span>
          <div style={{ height: '8em' }}>
            <Splitter first="Left" second="Right" value={split} onValueChange={setSplit} />
          </div>
          <div style={{ height: '8em' }}>
            <Splitter orientation="vertical" first="Up" second="Down" />
          </div>
          <Watermark text="Sample" count={60}>
            <p>An area where faint text overlaps. The text does not interfere with interaction.</p>
            <Button>Pressable</Button>
          </Watermark>
          <Parallax src={parallaxImage}>
            <p>A band whose background moves slower than the scroll.</p>
          </Parallax>
          <div style={{ position: 'relative', height: '10em' }}>
            <FloatingWindow title="Status" defaultPosition={{ x: 16, y: 8 }}>
              You can grab the heading and move it.
            </FloatingWindow>
          </div>
          <CompareSlider
            value={compare}
            onValueChange={setCompare}
            before={<div style={{ padding: '2em' }}>Before</div>}
            after={<div style={{ padding: '2em', textAlign: 'right' }}>After</div>}
          />
          <Scroller label="Card list">
            {Array.from({ length: 12 }, (_, i) => (
              <Window key={i} style={{ minWidth: '8em' }}>
                Card{i + 1}
              </Window>
            ))}
          </Scroller>
        </div>
      </Window>
    </section>
  );
}
