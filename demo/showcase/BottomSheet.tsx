import { useState } from 'react';
import { BottomSheet, Button } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 100 };

export default function BottomSheetCell() {
  const [sheetOpen, setSheetOpen] = useState(false);
  return (
    <Cell name="BottomSheet">
      <Button onClick={() => setSheetOpen(true)}>Open the sheet</Button>
      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Command">
        <p>A sheet that rises from the bottom.</p>
        <Button onClick={() => setSheetOpen(false)}>Close</Button>
      </BottomSheet>
    </Cell>
  );
}
