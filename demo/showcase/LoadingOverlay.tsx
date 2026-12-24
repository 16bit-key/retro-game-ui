import { LoadingOverlay } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'feedback', order: 90 };

export default function LoadingOverlayCell() {
  return (
    <Cell name="LoadingOverlay">
      <div style={{ position: 'relative', minHeight: 96 }}>
        <p>This is the content of the covered area.</p>
        <LoadingOverlay>Loading…</LoadingOverlay>
      </div>
    </Cell>
  );
}
