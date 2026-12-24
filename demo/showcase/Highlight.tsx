import { Highlight } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 90 };

export default function HighlightCell() {
  return (
    <Cell name="Highlight">
      <Highlight query={['Potion', 'Medicinal Herb']}>Medicinal Herb, Potion, and Hi-Potion</Highlight>
    </Cell>
  );
}
