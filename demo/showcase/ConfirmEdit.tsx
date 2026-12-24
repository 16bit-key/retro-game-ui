import { useState } from 'react';
import { ConfirmEdit } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 210 };

export default function ConfirmEditCell() {
  const [heroName, setHeroName] = useState('Hero');
  return (
    <Cell name="ConfirmEdit">
      <ConfirmEdit label="Hero's name" value={heroName} onConfirm={setHeroName} />
    </Cell>
  );
}
