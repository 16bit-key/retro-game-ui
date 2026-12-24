import { Button, Input, Select, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 40 };

export default function ButtonInputSelectSection() {
  return (
    <section className="demo-section">
      <h2>Button, Input, Select</h2>
      <Window title="Settings">
        <div className="demo-stack">
          <div className="demo-row">
            <Button>Confirm</Button>
            <Button disabled>Close</Button>
          </div>
          <Input label="Name" defaultValue="Traveler" />
          <Input label="Password" error="Enter at least 4 characters" defaultValue="ab" />
          <Select
            label="Speed"
            defaultValue="normal"
            options={[
              { value: 'slow', label: 'Slow' },
              { value: 'normal', label: 'Normal' },
              { value: 'fast', label: 'Fast' },
            ]}
          />
        </div>
      </Window>
    </section>
  );
}
