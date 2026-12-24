import { Icon, Window, standardIconNames } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 160 };

export default function IconsSection() {
  return (
    <section className="demo-section">
      <h2>Icon</h2>
      <Window title="Index list">
        <div className="demo-stack">
          <div className="demo-row">
            {standardIconNames.map((name) => (
              <span key={name} className="demo-row" title={name}>
                <Icon name={name} size={24} />
                <span>{name}</span>
              </span>
            ))}
          </div>
          <div className="demo-row">
            <Icon name="check" title="Confirmed" size={32} />
            <span>Mark that follows the font size:<Icon name="search" /></span>
          </div>
        </div>
      </Window>
    </section>
  );
}
