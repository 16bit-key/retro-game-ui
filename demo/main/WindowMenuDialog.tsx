import { useState } from 'react';
import { Dialog, Menu, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 20 };

export default function WindowMenuDialogSection() {
  const [command, setCommand] = useState('attack');
  return (
    <section className="demo-section">
      <h2>Window, Menu, Dialog</h2>
      <div className="demo-stack">
        <Window title="Command">
          <Menu
            aria-label="Command"
            value={command}
            onValueChange={setCommand}
            items={[
              { value: 'attack', label: 'Fight' },
              { value: 'magic', label: 'Magic' },
              { value: 'item', label: 'Items' },
              { value: 'run', label: 'Run away', disabled: true },
            ]}
          />
        </Window>
        <Window>
          <Dialog text={'Reached the entrance of the forest.\nA strange sound can be heard from deep inside...'} speed={0} />
        </Window>
      </div>
    </section>
  );
}
