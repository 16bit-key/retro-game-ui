import { useState } from 'react';
import { Suggestion, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 480 };

export default function SuggestionSection() {
  const [slash, setSlash] = useState('');
  const [pickedCommand, setPickedCommand] = useState('None');
  const commandItems = [
    { value: 'help', label: 'Help', description: 'See how to use' },
    { value: 'heal', label: 'Recovery', description: 'Restore stamina' },
    { value: 'save', label: 'Save', description: 'Save a record' },
    { value: 'quit', label: 'Cancel', description: 'Unavailable right now', disabled: true },
  ];
  return (
    <section className="demo-section">
      <h2>Input suggestions (quick commands)</h2>
      <Window title="Choose a command">
        <div className="demo-stack">
          <Suggestion
            label="Command (/ for candidates)"
            items={commandItems}
            value={slash}
            onValueChange={setSlash}
            onSelect={(item) => setPickedCommand(item.value)}
            placeholder="Try typing /"
          />
          <span>Last chosen command: {pickedCommand}</span>
          <Suggestion label="Command (invalid)" items={commandItems} error="Unsupported command" />
          <Suggestion label="Disabled command" items={commandItems} disabled />
        </div>
      </Window>
    </section>
  );
}
