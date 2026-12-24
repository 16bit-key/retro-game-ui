import { useState } from 'react';
import { Badge, BottomNav, Button, Drawer, Fab, Pagination, SpeedDial, Stepper, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 220 };

export default function Layout2Section() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sideOpen, setSideOpen] = useState(true);
  const [tab, setTab] = useState('home');
  const [pageNo, setPageNo] = useState(10);
  const [stepNo, setStepNo] = useState(1);
  const [dialOpen, setDialOpen] = useState(false);
  const [lastAction, setLastAction] = useState('None');
  return (
    <section className="demo-section">
      <h2>Layout 2 (drawer, bottom nav, pager, steps, floating button)</h2>
      <Window title="Navigation">
        <div className="demo-stack">
          <div className="demo-row">
            <Button onClick={() => setSideOpen((v) => !v)}>Persistent drawer toggle</Button>
            <Button onClick={() => setDrawerOpen(true)}>Open the drawer with overlay</Button>
          </div>
          <div className="demo-row">
            <Drawer label="Persistent menu" open={sideOpen}>
              <div className="demo-stack">
                <span>Begin</span>
                <span>Continue</span>
                <span>Settings</span>
              </div>
            </Drawer>
            <span>Main area (expands when the persistent drawer is closed)</span>
          </div>
          <Drawer label="Menu with overlay" variant="overlay" side="right" open={drawerOpen} onOpenChange={setDrawerOpen}>
            <div className="demo-stack">
              <span>Begin</span>
              <span>Continue</span>
              <Button onClick={() => setDrawerOpen(false)}>Close</Button>
            </div>
          </Drawer>
          <BottomNav
            label="Bottom nav"
            value={tab}
            onValueChange={setTab}
            items={[
              { value: 'home', label: 'Home', icon: '■' },
              { value: 'mail', label: 'Arrived', icon: '✉', badge: <Badge tone="danger">3</Badge> },
              { value: 'map', label: 'Map', icon: '◆' },
              { value: 'off', label: 'Disabled', icon: '×', disabled: true },
            ]}
          />
          <span>Current location: {tab}</span>
        </div>
      </Window>
      <Window title="Pages and steps">
        <div className="demo-stack">
          <Pagination count={20} page={pageNo} onPageChange={setPageNo} showFirstLast />
          <Pagination count={5} defaultPage={2} label="Few pages" />
          <Pagination count={20} defaultPage={3} label="Disabled pager" disabled />
          <span>Current page: {pageNo}</span>
          <Stepper
            steps={[
              { label: 'Name', description: 'Decide a name' },
              { label: 'Equipment', description: 'Choose equipment' },
              { label: 'Confirm' },
              { label: 'Depart' },
            ]}
            current={stepNo}
          />
          <Stepper
            orientation="vertical"
            steps={[{ label: 'Name', description: 'Decide a name' }, { label: 'Equipment' }, { label: 'Confirm' }]}
            current={stepNo}
          />
          <div className="demo-row">
            <Button onClick={() => setStepNo((v) => Math.max(v - 1, 0))}>Go back</Button>
            <Button onClick={() => setStepNo((v) => Math.min(v + 1, 4))}>Advance</Button>
          </div>
        </div>
      </Window>
      <Window title="Floating button">
        <div className="demo-stack">
          <div className="demo-row">
            <Fab label="Add" onClick={() => setLastAction('Add')}>
              +
            </Fab>
            <Fab label="Disabled add" disabled>
              +
            </Fab>
          </div>
          <div className="demo-row">
            <SpeedDial
              label="Actions (expand upward)"
              open={dialOpen}
              onOpenChange={setDialOpen}
              onAction={setLastAction}
              actions={[
                { value: 'Copy', label: 'Copy', icon: '□' },
                { value: 'Share', label: 'Share', icon: '↗', disabled: true },
                { value: 'Print', label: 'Print', icon: '▤' },
              ]}
            />
            <SpeedDial
              label="Actions (expand downward)"
              direction="down"
              onAction={setLastAction}
              actions={[
                { value: 'Save', label: 'Save', icon: '■' },
                { value: 'Delete', label: 'Delete', icon: '×' },
              ]}
            />
          </div>
          <span>Last chosen action: {lastAction}</span>
        </div>
      </Window>
    </section>
  );
}
