import { ActionBar, AppBar, Breadcrumbs, Button, Footer, SystemBar, Toolbar } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 170 };

export default function Layout1Section() {
  return (
    <section className="demo-section">
      <h2>Layout 1 (bar, breadcrumbs, footer)</h2>
      <div className="demo-stack">
        <SystemBar start="12:00" end="★ 3" />
        <AppBar start="Title" center="Main" end={<Button>Settings</Button>} />
        <Toolbar title="Adventure Log" actions={<Button>Add</Button>} />
        <Breadcrumbs
          items={[
            { label: 'Home', href: '#' },
            { label: 'Town', onClick: () => undefined },
            { label: 'Inn' },
          ]}
        />
        <ActionBar inline count={3}>
          <Button>Delete</Button>
          <Button>Copy</Button>
        </ActionBar>
        <Footer start="v1.0" center="Page 1 / 3" end="End" />
      </div>
    </section>
  );
}
