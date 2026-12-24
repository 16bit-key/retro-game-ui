import { useState } from 'react';
import { SpeedDial } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';
import { useSharedState } from '../useSharedState';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 120 };

export default function SpeedDialCell() {
  const [, setLastAction] = useSharedState('lastAction', 'None');
  const [dialOpen, setDialOpen] = useState(false);
  return (
    <Cell name="SpeedDial">
      <SpeedDial
        label="Actions"
        open={dialOpen}
        onOpenChange={setDialOpen}
        onAction={setLastAction}
        actions={[
          { value: 'Copy', label: 'Copy', icon: '□' },
          { value: 'Print', label: 'Print', icon: '▤' },
        ]}
      />
    </Cell>
  );
}
