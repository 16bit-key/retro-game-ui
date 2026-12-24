import { useState } from 'react';
import { Gauge, Menu, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

/** Items of the selection grid (3×3; the center is a frame that cannot be chosen). */
const STAGES = [
  { value: 'fire', label: 'Fire', mark: 'Fi' },
  { value: 'ice', label: 'Ice', mark: 'Ic' },
  { value: 'bolt', label: 'Electric', mark: 'Bo' },
  { value: 'wind', label: 'Wind', mark: 'Wi' },
  { value: 'center', label: '???', mark: '?', disabled: true },
  { value: 'water', label: 'Water', mark: 'Wa' },
  { value: 'rock', label: 'Rock', mark: 'Ro' },
  { value: 'wood', label: 'Forest', mark: 'Fo' },
  { value: 'steel', label: 'Steel', mark: 'St' },
];

/** Items and remaining counts of the equipment menu. */
const GEAR = [
  { value: 'buster', label: 'Normal', energy: 100 },
  { value: 'flame', label: 'Fire shot', energy: 64 },
  { value: 'frost', label: 'Ice shot', energy: 28 },
  { value: 'spark', label: 'Electric shield', energy: 9 },
];

const energyTone =(energy: number) => (energy <= 15 ? 'danger' : energy <= 30 ? 'warning' : undefined);

export const meta: DemoSectionMeta = { order: 80 };

export default function SelectGridSection() {
  const [stage, setStage] = useState('fire');
  const [gear, setGear] = useState('buster');
  const currentGear = GEAR.find((g) => g.value === gear) ?? GEAR[0]!;
  return (
    <section className="demo-section">
      <h2>Selection grid and equipment menu</h2>
      <p className="demo-note">
        Giving Menu a column count (grid-template-columns) turns it into a selection grid. The border and gap of each item are determined by theme tokens, and in mecha-8 each item gets a border.
      </p>
      <div className="demo-stack">
        <Window title="Stage">
          <Menu
            aria-label="Stage"
            className="demo-select-grid"
            value={stage}
            onValueChange={setStage}
            items={STAGES.map((s) => ({
              value: s.value,
              disabled: s.disabled,
              label: (
                <span className="demo-tile">
                  <span className="demo-portrait" aria-hidden="true">
                    {s.mark}
                  </span>
                  {s.label}
                </span>
              ),
            }))}
          />
        </Window>
        <Window title="Equipment">
          <div className="demo-stack">
            <Menu
              aria-label="Equipment"
              value={gear}
              onValueChange={setGear}
              items={GEAR.map((g) => ({ value: g.value, label: g.label }))}
            />
            <Gauge
              label={`Remaining (${currentGear.label})`}
              value={currentGear.energy}
              max={100}
              tone={energyTone(currentGear.energy)}
            />
          </div>
        </Window>
      </div>
    </section>
  );
}
