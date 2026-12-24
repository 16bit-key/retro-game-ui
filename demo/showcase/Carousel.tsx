import { Carousel } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 20 };

export default function CarouselCell() {
  return (
    <Cell name="Carousel">
      <Carousel aria-label="Introduction" loop items={['First scene', 'Second scene', 'Third scene']} />
    </Cell>
  );
}
