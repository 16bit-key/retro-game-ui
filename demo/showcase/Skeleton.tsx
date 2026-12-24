import { Skeleton } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'feedback', order: 60 };

export default function SkeletonCell() {
  return (
    <Cell name="Skeleton">
      <div className="sc-stack">
        <Skeleton variant="text" lines={3} />
        <div className="sc-row">
          <Skeleton variant="circle" />
          <Skeleton width={160} height={24} />
        </div>
      </div>
    </Cell>
  );
}
