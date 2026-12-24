import { Button, Result } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'feedback', order: 50 };

export default function ResultCell() {
  return (
    <Cell name="Result">
      <div className="sc-stack">
        <Result tone="success" title="Saved" description="Saved the adventure log." actions={<Button>Continue</Button>} />
        <Result tone="danger" title="Failed to save" />
      </div>
    </Cell>
  );
}
