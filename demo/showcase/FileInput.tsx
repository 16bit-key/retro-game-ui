import { FileInput } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 220 };

export default function FileInputCell() {
  return (
    <Cell name="FileInput">
      <FileInput label="File (multiple allowed)" multiple />
    </Cell>
  );
}
