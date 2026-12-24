import { VirtualScroll, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 560 };

export default function VirtualScrollSection() {
  return (
    <section className="demo-section">
      <h2>Virtual scroll</h2>
      <Window title="Vast records">
        <VirtualScroll
          label="10,000 records"
          count={10000}
          itemHeight={32}
          height={192}
          renderItem={(i) => 'Record ' + String(i + 1).padStart(5, '0')}
        />
      </Window>
    </section>
  );
}
