import { Parallax } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

const parallaxImage =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='640'><rect width='64' height='640' fill='%23778'/><rect y='0' width='64' height='32' fill='%23556'/><rect y='128' width='64' height='32' fill='%23556'/><rect y='256' width='64' height='32' fill='%23556'/><rect y='384' width='64' height='32' fill='%23556'/><rect y='512' width='64' height='32' fill='%23556'/></svg>";

export const meta: ShowcaseCellMeta = { category: 'data', order: 50 };

export default function ParallaxCell() {
  return (
    <Cell name="Parallax">
      <Parallax src={parallaxImage}>
        <p>A band whose background moves slower than the scroll.</p>
      </Parallax>
    </Cell>
  );
}
