import { useState } from 'react';
import { CurveEditor } from '../../src/index';
import type { CurvePoint } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 190 };

export default function CurveEditorCell() {
  const [curve, setCurve] = useState<CurvePoint[]>([
    { x: 0, y: 0 },
    { x: 50, y: 70 },
    { x: 100, y: 100 },
  ]);
  return (
    <Cell name="CurveEditor">
      <CurveEditor label="Brightness (move points; Delete removes)" value={curve} onValueChange={setCurve} />
    </Cell>
  );
}
