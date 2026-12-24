import { FloatingWindow } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 50 };

export default function FloatingWindowCell() {
  return (
    <Cell name="FloatingWindow">
      <div style={{ position: 'relative', height: '10em' }}>
        <FloatingWindow title="Status" defaultPosition={{ x: 8, y: 8 }}>
          You can grab the heading and move it.
        </FloatingWindow>
      </div>
    </Cell>
  );
}
