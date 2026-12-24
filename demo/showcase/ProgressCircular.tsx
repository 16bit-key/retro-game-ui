import { ProgressCircular } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'feedback', order: 70 };

export default function ProgressCircularCell() {
  return (
    <Cell name="ProgressCircular">
      <div className="sc-row">
        <ProgressCircular value={65} showValue />
        <ProgressCircular value={90} tone="danger" showValue />
        <ProgressCircular value={40} half tone="warning" showValue />
        <ProgressCircular />
      </div>
    </Cell>
  );
}
