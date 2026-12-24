import { ScrollArea } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 70 };

export default function ScrollAreaCell() {
  return (
    <Cell name="ScrollArea">
      <ScrollArea label="Synopsis of the journey" style={{ height: 120 }}>
        {['The start of a long journey was a morning in a small village.', 'From the top of the hill, I could see the distant mountains.', 'Deep in the forest stands an old tower.', 'Preparing for the journey was simple.', "Let's get to the bridge before nightfall."].map((l) => (
          <p key={l}>{l}</p>
        ))}
      </ScrollArea>
    </Cell>
  );
}
