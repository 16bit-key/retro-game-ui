import { Image } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell, swatch } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 130 };

export default function ImageCell() {
  return (
    <Cell name="Image">
      <div className="sc-row">
        <Image src={swatch('#4f81bd')} alt="Blue picture" aspectRatio="4 / 3" style={{ width: '8rem' }} />
        <Image src="sc-missing.png" alt="Picture that cannot be loaded" aspectRatio="4 / 3" style={{ width: '8rem' }} />
      </div>
    </Cell>
  );
}
