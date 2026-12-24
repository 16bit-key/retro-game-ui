import { useState } from 'react';
import { Autocomplete, Combobox, MultiSelect, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 110 };

export default function SelectInputsSection() {
  const [item, setItem] = useState('herb');
  const [traits, setTraits] = useState<string[]>(['fire', 'wind']);
  const itemOptions = [
    { value: 'sword', label: 'Copper Sword' },
    { value: 'shield', label: 'Copper Shield' },
    { value: 'herb', label: 'Medicinal Herb' },
    { value: 'potion', label: 'Healing Potion' },
    { value: 'key', label: 'Old Key', disabled: true },
  ];
  const traitOptions = [
    { value: 'fire', label: 'Fire' },
    { value: 'ice', label: 'Ice' },
    { value: 'wind', label: 'Wind' },
    { value: 'earth', label: 'Earth' },
    { value: 'dark', label: 'Darkness', disabled: true },
  ];
  return (
    <section className="demo-section">
      <h2>Selection inputs (input with candidates, free input, multiple selection)</h2>
      <Window title="Choose">
        <div className="demo-stack">
          <Autocomplete label="Item (choose from candidates)" options={itemOptions} value={item} onValueChange={setItem} />
          <Combobox label="Name (free input also allowed)" options={itemOptions} defaultValue="" placeholder="Type and press Enter" />
          <MultiSelect label="Attributes (multiple selection)" options={traitOptions} value={traits} onValueChange={setTraits} />
          <Autocomplete label="Disabled input" options={itemOptions} disabled />
        </div>
      </Window>
    </section>
  );
}
