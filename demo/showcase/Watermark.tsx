import { Button, Watermark } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 60 };

export default function WatermarkCell() {
  return (
    <Cell name="Watermark">
      <Watermark text="Sample" count={60}>
        <p>An area where faint text overlaps.</p>
        <Button>Pressable</Button>
      </Watermark>
    </Cell>
  );
}
