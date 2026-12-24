import { BulletChart, Gauge, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 30 };

export default function GaugeSection() {
  return (
    <section className="demo-section">
      <h2>Gauge</h2>
      <Window title="Status">
        <div className="demo-stack">
          <Gauge label="HP" value={82} max={100} />
          <Gauge label="MP" value={35} max={100} tone="warning" />
          <Gauge label="EX" value={12} max={100} tone="danger" />
        </div>
      </Window>
      <Window title="Bullet graph">
        <div className="demo-stack">
          <BulletChart label="Sales" value={72} target={85} ranges={[40, 70, 100]} />
          <BulletChart label="Achieved" value={35} target={60} ranges={[50, 80, 100]} />
          <BulletChart label="Count" value={150} max={200} target={180} ranges={[80, 140, 200]} />
        </div>
      </Window>
    </section>
  );
}
