import { Checkbox, Fieldset } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 140 };

export default function FieldsetCell() {
  return (
    <Cell name="Fieldset">
      <Fieldset legend="How to play">
        <div className="sc-stack">
          <Checkbox label="Show hint" defaultChecked />
          <Checkbox label="Tremble" />
        </div>
      </Fieldset>
    </Cell>
  );
}
