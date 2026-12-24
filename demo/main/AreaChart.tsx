import { AreaChart, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

const chartLabels = ['1 day', '2d', '3d', '4d', '5d', '6d', '7d'];

const chartSeries = [
  { name: 'Number defeated', data: [12, 18, 15, 28, 34, 30, 42] },
  { name: 'Number collected', data: [8, 10, 22, 18, 20, 36, 31] },
  { name: 'Number used', data: [3, 6, 4, 9, 12, 8, 15] },
];

export const meta: DemoSectionMeta = { order: 360 };

export default function AreaChartSection() {
  return (
    <section className="demo-section">
      <h2>Chart (area chart)</h2>
      <Window title="Record">
        <div className="demo-stack">
          <AreaChart aria-label="Records of the week (overlaid)" labels={chartLabels} series={chartSeries} />
          <AreaChart
            aria-label="Records of the week (stacked, stepped)"
            labels={chartLabels}
            series={chartSeries}
            stacked
            curve="step"
            formatValue={(v) => `${v} foes`}
          />
          <AreaChart aria-label="Disabled record" labels={chartLabels} series={chartSeries.slice(0, 1)} disabled />
        </div>
      </Window>
    </section>
  );
}
