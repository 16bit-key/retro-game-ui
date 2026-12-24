import { Badge, NavLink } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 140 };

export default function NavLinkCell() {
  return (
    <Cell name="NavLink">
      <nav aria-label="Nav">
        <NavLink href="#layout" label="Home" active />
        <NavLink href="#layout" label="Items" append={<Badge>3</Badge>}>
          <NavLink href="#layout" label="Weapon" />
          <NavLink href="#layout" label="Armor" />
        </NavLink>
        <NavLink href="#layout" label="Map" disabled />
      </nav>
    </Cell>
  );
}
