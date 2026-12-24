import { Divider } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 40 };

export default function DividerCell() {
  return (
    <Cell name="Divider">
      <div className="sc-stack">
        <Divider />
        <Divider>Or</Divider>
        <div className="sc-row">
          <span>Left</span>
          <Divider orientation="vertical" />
          <span>Right</span>
        </div>
      </div>
    </Cell>
  );
}
