import { useState } from 'react';
import { Checkbox, Fieldset, PasswordInput, RadioGroup, Switch, Textarea, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 90 };

export default function FormControlsSection() {
  const [level, setLevel] = useState('normal');
  return (
    <section className="demo-section">
      <h2>Form controls (checkbox, radio, switch, multiline, password)</h2>
      <Window title="Options">
        <div className="demo-stack">
          <Fieldset legend="How to play">
            <div className="demo-stack">
              <Checkbox label="Show the description" defaultChecked />
              <Checkbox label="Multiple items (indeterminate state)" indeterminate />
              <Checkbox label="Disabled item" disabled />
              <Switch label="Music" defaultChecked />
              <Switch label="Tremble" />
              <Switch label="Disabled switch" disabled />
            </div>
          </Fieldset>
          <Fieldset legend="Difficulty">
            <RadioGroup
              aria-label="Difficulty"
              name="level"
              value={level}
              onValueChange={setLevel}
              options={[
                { value: 'easy', label: 'Easy' },
                { value: 'normal', label: 'Normal' },
                { value: 'hard', label: 'Hard' },
                { value: 'secret', label: 'Secret', disabled: true },
              ]}
            />
          </Fieldset>
          <Textarea label="Comment" rows={3} defaultValue={'Write the travel log\nhere.'} />
          <Textarea label="Comment (invalid)" rows={2} error="Up to 200 characters" />
          <PasswordInput label="Password" defaultValue="hiragana" />
        </div>
      </Window>
    </section>
  );
}
