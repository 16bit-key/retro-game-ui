import { Breadcrumbs } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 40 };

export default function BreadcrumbsCell() {
  return (
    <Cell name="Breadcrumbs">
      <Breadcrumbs
        items={[{ label: 'Home', href: '#layout' }, { label: 'Town', onClick: () => undefined }, { label: 'Inn' }]}
      />
    </Cell>
  );
}
