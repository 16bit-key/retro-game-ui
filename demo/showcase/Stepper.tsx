import { useState } from 'react';
import { Button, Stepper } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 100 };

export default function StepperCell() {
  const [stepNo, setStepNo] = useState(1);
  return (
    <Cell name="Stepper">
      <div className="sc-stack">
        <Stepper
          steps={[{ label: 'Name', description: 'Decide a name' }, { label: 'Equipment' }, { label: 'Confirm' }, { label: 'Depart' }]}
          current={stepNo}
        />
        <div className="sc-row">
          <Button onClick={() => setStepNo((v) => Math.max(v - 1, 0))}>Go back</Button>
          <Button onClick={() => setStepNo((v) => Math.min(v + 1, 4))}>Advance</Button>
        </div>
      </div>
    </Cell>
  );
}
