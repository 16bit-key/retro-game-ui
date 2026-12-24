import { Badge, Notification, Tabs } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 60 };

export default function BadgeNotificationTabsSection() {
  return (
    <section className="demo-section">
      <h2>Badge, Notification, Tabs</h2>
      <div className="demo-stack">
        <div className="demo-row">
          <Badge>Normal</Badge>
          <Badge tone="accent">NEW</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="warning">Caution</Badge>
          <Badge tone="danger">Danger</Badge>
        </div>
        <Notification title="Notice">Save complete.</Notification>
        <Notification tone="warning" title="Caution" onClose={() => undefined}>
          Your inventory is full.
        </Notification>
        <Tabs
          aria-label="Menu"
          defaultValue="items"
          items={[
            { value: 'items', label: 'Items', content: 'Healing Potion, Antidote, Old Map' },
            { value: 'equip', label: 'Equipment', content: 'Iron Sword, leather armor' },
            { value: 'skills', label: 'Special skill', content: 'Not learned yet', disabled: true },
          ]}
        />
      </div>
    </section>
  );
}
