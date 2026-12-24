import { CopyButton } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 50 };

export default function CopyButtonCell() {
  return (
    <Cell name="CopyButton">
      <div className="sc-row">
        <CopyButton value="Revival spell" />
        <CopyButton value="Revival spell" label="Copy the spell" copiedLabel="Copied" />
      </div>
    </Cell>
  );
}
