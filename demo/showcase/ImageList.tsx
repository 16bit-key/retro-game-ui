import { ImageList } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell, swatch } from './shared';

const GALLERY = [
  { src: swatch('#c0504d', 120, 120), alt: 'Red', caption: 'Red' },
  { src: swatch('#4f81bd', 120, 120), alt: 'Blue', caption: 'Blue' },
  { src: swatch('#9bbb59', 120, 120), alt: 'Green', caption: 'Green' },
  { src: swatch('#f79646', 120, 120), alt: 'Orange', caption: 'Orange' },
  { src: swatch('#8064a2', 120, 120), alt: 'Purple', caption: 'Purple' },
  { src: swatch('#4bacc6', 120, 120), alt: 'Light blue', caption: 'Light blue' },
];

export const meta: ShowcaseCellMeta = { category: 'data', order: 30 };

export default function ImageListCell() {
  return (
    <Cell name="ImageList">
      <ImageList aria-label="Gallery" items={GALLERY} columns={3} />
    </Cell>
  );
}
