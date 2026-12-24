import { WaterfallChart, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 470 };

export default function WaterfallChartSection() {
  return (
    <section className="demo-section">
      <h2>Chart (waterfall)</h2>
      <Window title="This month's income and expenses">
        <div className="demo-stack">
          <WaterfallChart
            aria-label="This month's income and expenses"
            items={[
              { label: 'Previous month', value: 120 },
              { label: 'Sales', value: 80 },
              { label: 'Purchases', value: -60 },
              { label: 'Rent', value: -90 },
              { label: 'Extra', value: 70 },
              { label: 'This month', total: true },
            ]}
          />
          <WaterfallChart
            aria-label="Income and expenses including a deficit"
            items={[
              { label: 'Start', value: 20 },
              { label: 'Expenses', value: -50 },
              { label: 'Income', value: 40 },
              { label: 'Total', total: true },
            ]}
            formatValue={(v) => `${v}G`}
          />
        </div>
      </Window>
    </section>
  );
}
