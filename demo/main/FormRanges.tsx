import { useState } from 'react';
import { NumberInput, OtpInput, RangeSlider, Rating, Segmented, Slider, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 100 };

export default function FormRangesSection() {
  const [volume, setVolume] = useState(60);
  const [view, setView] = useState('list');
  const [code, setCode] = useState('');
  return (
    <section className="demo-section">
      <h2>Form controls (slider, rating, code, number, segmented)</h2>
      <Window title="Adjust">
        <div className="demo-stack">
          <Slider label="Volume" value={volume} onValueChange={setVolume} showValue />
          <Slider label="Disabled slider" defaultValue={30} disabled showValue />
          <RangeSlider label="Level range" defaultValue={[20, 70]} step={5} showValue />
          <div className="demo-row">
            <span>Rating</span>
            <Rating aria-label="Rating" defaultValue={3} />
            <Rating aria-label="Rating (display only)" value={4} readOnly />
          </div>
          <div className="demo-stack">
            <span>Confirmation code ({code.length} / 6)</span>
            <OtpInput aria-label="Confirmation code" value={code} onValueChange={setCode} cellLabel="Digits" />
          </div>
          <NumberInput label="Count" defaultValue={3} min={0} max={10} />
          <NumberInput label="Count (invalid)" defaultValue={12} max={10} error="Up to 10" />
          <Segmented
            aria-label="Display"
            value={view}
            onValueChange={setView}
            options={[
              { value: 'list', label: 'List' },
              { value: 'grid', label: 'Grid' },
              { value: 'map', label: 'Map' },
              { value: 'off', label: 'None', disabled: true },
            ]}
          />
        </div>
      </Window>
    </section>
  );
}
