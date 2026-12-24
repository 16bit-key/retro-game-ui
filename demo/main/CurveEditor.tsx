import { useState } from 'react';
import { CurveEditor, Window } from '../../src/index';
import type { CurvePoint } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 300 };

export default function CurveEditorSection() {
  const [curve, setCurve] = useState<CurvePoint[]>([
    { x: 0, y: 0 },
    { x: 50, y: 70 },
    { x: 100, y: 100 },
  ]);
  return (
    <section className="demo-section">
      <h2>Curve editor</h2>
      <Window title="Curve">
        <div className="demo-stack">
          <CurveEditor label="Brightness (move points; add in empty spots; Delete removes)" value={curve} onValueChange={setCurve} />
          <CurveEditor label="Disabled curve" defaultValue={[{ x: 0, y: 10 }, { x: 100, y: 90 }]} disabled />
        </div>
      </Window>
    </section>
  );
}
