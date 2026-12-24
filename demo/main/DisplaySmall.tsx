import { useState } from 'react';
import { Burger, CloseButton, Code, CopyButton, Descriptions, Highlight, IconButton, Kbd, Statistic, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 180 };

export default function DisplaySmallSection() {
  const [burgerOpen, setBurgerOpen] = useState(false);
  const [closed, setClosed] = useState(false);
  return (
    <section className="demo-section">
      <h2>Small display items (indicators, pair table, keys, code, emphasis, small buttons)</h2>
      <Window title="Show">
        <div className="demo-stack">
          <Statistic label="Gold on hand" value={12800} format={(v) => `${Number(v).toLocaleString('en-US')} G`} trend="up" delta="+300" />
          <Statistic label="Damage" value={42} trend="down" delta="-5" />
          <Statistic label="Error count" value={3} trend="down" delta="-2" invertTone />
          <Statistic label="Steps" value={1024} trend="flat" />
          <Descriptions
            title="Status"
            columns={2}
            items={[
              { label: 'Name', value: 'Hero' },
              { label: 'Class', value: 'Warrior' },
              { label: 'Level', value: 12 },
              { label: 'Place', value: 'Village of Beginnings' },
            ]}
          />
          <span>
            Confirm: <Kbd>Enter</Kbd> / Cancel: <Kbd>Esc</Kbd> / Move: <Kbd>←</Kbd> <Kbd>→</Kbd>
          </span>
          <span>
            Run the command <Code>npm test</Code>
          </span>
          <Code block>{'const hp = 100;\nconsole.log(hp);'}</Code>
          <Highlight query={['Potion', 'Medicinal Herb']}>Medicinal Herb, Potion, and Hi-Potion</Highlight>
          <div className="demo-row">
            <Burger aria-label="Menu toggle" onOpenChange={setBurgerOpen} />
            <span>{burgerOpen ? 'Open' : 'Closed'}</span>
            <Burger aria-label="Disabled toggle" disabled />
            <CloseButton onClick={() => setClosed(true)} />
            <span>{closed ? 'Closed' : '—'}</span>
            <IconButton icon="+" aria-label="Add" />
            <IconButton icon="?" aria-label="Help" disabled />
            <CopyButton value="Revival spell" />
            <CopyButton value="Revival spell" label="Copy the spell" copiedLabel="Copied" />
          </div>
        </div>
      </Window>
    </section>
  );
}
