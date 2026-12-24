import { Chart, Histogram, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 260 };

export default function HistogramSection() {
  return (
    <section className="demo-section">
      <h2>Distribution histogram</h2>
      <Window title="Distribution">
        <div className="demo-stack">
          <Histogram label="Brightness distribution" values={[2, 5, 9, 14, 20, 17, 11, 6, 3, 1]} />
          <Histogram
            label="Distribution of 3 series (overlaid)"
            series={[
              { name: 'A', values: [1, 4, 9, 14, 9, 4, 1, 0], tone: 'danger' },
              { name: 'B', values: [0, 2, 6, 11, 15, 10, 5, 1], tone: 'normal' },
              { name: 'C', values: [3, 8, 12, 9, 5, 2, 1, 0], tone: 'warning' },
            ]}
            binLabels={['0', '1', '2', '3', '4', '5', '6', '7']}
          />
        </div>
      </Window>
      <Window title="Chart">
        <div className="demo-stack">
          <Chart
            title="Cumulative income and expenses (line)"
            categories={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
            series={[
              { name: 'Income', data: [120, 150, 140, 180, 210, 260] },
              { name: 'Spending', data: [100, 130, null, 150, 170, 190] },
              { name: 'Difference', data: [20, 20, -10, 30, 40, 70] },
            ]}
            formatY={(v) => `${v}G`}
          />
          <Chart
            title="Count per weekday (bars)"
            kind="bar"
            categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
            series={[
              { name: 'Attack', data: [3, 5, 2, 8, 6] },
              { name: 'Defense', data: [4, 1, 6, 2, 5] },
            ]}
          />
          <Chart aria-label="Disabled graph" disabled series={[{ name: 'Data', data: [1, 3, 2, 4] }]} />
        </div>
      </Window>
    </section>
  );
}
