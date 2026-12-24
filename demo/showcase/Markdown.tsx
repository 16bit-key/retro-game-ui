import { Markdown } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 180 };

export default function MarkdownCell() {
  return (
    <Cell name="Markdown">
      <Markdown>
        {['# Adventure Log', '', 'This is **Starting Town**. *No longer usable* ~~Old map~~.`Shrine` is the destination.', '', '- Medicinal Herb', '- Copper Sword', '', '> Head to the inn before nightfall.'].join('\n')}
      </Markdown>
    </Cell>
  );
}
