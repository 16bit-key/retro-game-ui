import { useState } from 'react';
import { Button, Spotlight } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';
import { useSharedState } from '../useSharedState';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 150 };

export default function SpotlightCell() {
  const [, setPicked] = useSharedState('picked', 'None');
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  return (
    <Cell name="Spotlight">
      <Button onClick={() => setSpotlightOpen(true)}>Command search</Button>
      <Spotlight
        options={[
          { value: 'attack', label: 'Fight' },
          { value: 'magic', label: 'Magic' },
          { value: 'item', label: 'Items' },
          { value: 'flee', label: 'Run away', disabled: true },
        ]}
        open={spotlightOpen}
        onClose={() => setSpotlightOpen(false)}
        onSelect={(v) => setPicked(v)}
      />
    </Cell>
  );
}
