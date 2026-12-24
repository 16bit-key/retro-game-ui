import { Footer } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 50 };

export default function FooterCell() {
  return (
    <Cell name="Footer">
      <Footer start="v1.0" center="Page 1 / 3" end="End" />
    </Cell>
  );
}
