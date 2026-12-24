import { useState } from 'react';
import { Button, Snackbar } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'feedback', order: 30 };

export default function SnackbarCell() {
  // feedback
  const [snackOpen, setSnackOpen] = useState(false);
  return (
    <Cell name="Snackbar">
      <Button onClick={() => setSnackOpen(true)}>Send notification</Button>
      <Snackbar
        open={snackOpen}
        position="bottom"
        action={{ label: 'Put back', onClick: () => setSnackOpen(false) }}
        onClose={() => setSnackOpen(false)}
      >
        Obtained an item
      </Snackbar>
    </Cell>
  );
}
