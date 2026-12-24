import { useState } from 'react';
import { Segmented } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 200 };

export default function SegmentedCell() {
  const [view, setView] = useState('list');
  return (
    <Cell name="Segmented">
      <Segmented
        aria-label="Display"
        value={view}
        onValueChange={setView}
        options={[
          { value: 'list', label: 'List' },
          { value: 'grid', label: 'Grid' },
          { value: 'map', label: 'Map' },
          { value: 'off', label: 'None', disabled: true },
        ]}
      />
    </Cell>
  );
}
