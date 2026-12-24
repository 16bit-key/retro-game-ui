import { Gauge } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 100 };

export default function GaugeCell() {
  return (
    <Cell name="Gauge">
      <div className="sc-stack">
        <Gauge label="HP" value={82} max={100} />
        <Gauge label="MP" value={35} max={100} tone="warning" />
        <Gauge label="EX" value={12} max={100} tone="danger" />
      </div>
    </Cell>
  );
}
