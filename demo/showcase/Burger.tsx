import { useState } from 'react';
import { Burger } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 180 };

export default function BurgerCell() {
  // layout
  const [burgerOpen, setBurgerOpen] = useState(false);
  return (
    <Cell name="Burger">
      <div className="sc-row">
        <Burger aria-label="Menu toggle" onOpenChange={setBurgerOpen} />
        <span>{burgerOpen ? 'Open' : 'Closed'}</span>
      </div>
    </Cell>
  );
}
