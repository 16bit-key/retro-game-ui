import { Button, Card, Image } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell, swatch } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 140 };

export default function CardCell() {
  return (
    <Cell name="Card">
      <Card
        header="Notice"
        media={<Image src={swatch('#4f81bd')} alt="Blue picture" aspectRatio="16 / 6" />}
        actions={
          <>
            <Button>Later</Button>
            <Button>See</Button>
          </>
        }
      >
        A new map has arrived.
      </Card>
    </Cell>
  );
}
