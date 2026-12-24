import { Code } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 80 };

export default function CodeCell() {
  return (
    <Cell name="Code">
      <div className="sc-stack">
        <span>
          Run the command <Code>npm test</Code>
        </span>
        <Code block>{'const hp = 100;\nconsole.log(hp);'}</Code>
      </div>
    </Cell>
  );
}
