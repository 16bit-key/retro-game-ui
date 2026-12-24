import { useState } from 'react';
import { Button, Tour } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 140 };

export default function TourCell() {
  const [tourOpen, setTourOpen] = useState(false);
  return (
    <Cell name="Tour">
      <div className="sc-row">
        <Button id="sc-tour-a" onClick={() => setTourOpen(true)}>
          Start the guide
        </Button>
        <Button id="sc-tour-b">Another guide</Button>
      </div>
      <Tour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        steps={[
          { target: 'sc-tour-a', title: 'Introduction', content: 'The guide starts here.' },
          { target: 'sc-tour-b', content: 'Next is this button.', placement: 'top' as const },
        ]}
      />
    </Cell>
  );
}
