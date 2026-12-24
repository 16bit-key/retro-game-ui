import { useState } from 'react';
import { Button, Drawer } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 70 };

export default function DrawerCell() {
  const [sideOpen, setSideOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  return (
    <Cell name="Drawer">
      <div className="sc-stack">
        <div className="sc-row">
          <Button onClick={() => setSideOpen((v) => !v)}>Persistent toggle</Button>
          <Button onClick={() => setDrawerOpen(true)}>Open with overlay</Button>
        </div>
        <div className="sc-row">
          <Drawer label="Persistent menu" open={sideOpen}>
            <div className="sc-stack">
              <span>Begin</span>
              <span>Continue</span>
            </div>
          </Drawer>
          <span>Main area</span>
        </div>
        <Drawer label="Menu with overlay" variant="overlay" side="right" open={drawerOpen} onOpenChange={setDrawerOpen}>
          <div className="sc-stack">
            <span>Begin</span>
            <Button onClick={() => setDrawerOpen(false)}>Close</Button>
          </div>
        </Drawer>
      </div>
    </Cell>
  );
}
