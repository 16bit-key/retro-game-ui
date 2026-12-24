import { SpriteIcon, StatusPanel } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 225 };

export default function StatusPanelCell() {
  return (
    <Cell name="StatusPanel">
      <div className="sc-stack">
        <StatusPanel
          name="Hero"
          level={12}
          icon={<SpriteIcon name="hero-boy" scale={2} />}
          hp={34}
          maxHp={40}
          sub={8}
          maxSub={20}
          subLabel="MP"
          statuses={['Poison']}
        />
        <StatusPanel
          name="Mage"
          level={10}
          icon={<SpriteIcon name="girl" scale={2} />}
          hp={14}
          maxHp={40}
          sub={3}
          maxSub={30}
          statuses={['Paralysis', 'Sleep']}
        />
        <StatusPanel name="Near death" level={3} icon={<SpriteIcon name="slime" scale={2} />} hp={4} maxHp={40} />
      </div>
    </Cell>
  );
}
