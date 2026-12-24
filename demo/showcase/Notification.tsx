import { Notification } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'feedback', order: 10 };

export default function NotificationCell() {
  return (
    <Cell name="Notification">
      <div className="sc-stack">
        <Notification title="Notice">Save complete.</Notification>
        <Notification tone="warning" title="Caution" onClose={() => undefined}>
          Your inventory is full.
        </Notification>
      </div>
    </Cell>
  );
}
