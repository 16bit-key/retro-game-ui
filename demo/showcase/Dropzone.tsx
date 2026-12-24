import { useState } from 'react';
import { Dropzone } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 230 };

export default function DropzoneCell() {
  const [dropped, setDropped] = useState<string[]>([]);
  return (
    <Cell name="Dropzone">
      <div className="sc-stack">
        <Dropzone multiple onDrop={(files) => setDropped(files.map((f) => f.name))}>
          Drop a file here (or click to choose)
        </Dropzone>
        <span>Received file: {dropped.join(', ') || 'None'}</span>
      </div>
    </Cell>
  );
}
