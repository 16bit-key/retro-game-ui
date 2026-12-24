import { ScrollArea } from '../../src/index';
import type { DemoSectionMeta } from './shared';

const LONG_TEXT = [
  'The start of a long journey was a morning in a small village.',
  'The hero drew water from the well, greeted the still-sleepy family, and headed for the hill at the edge of the village.',
  'From the top of the hill, I could see the distant mountains and a forest wrapped in mist.',
  'Deep in the forest stands an old tower, and it has long been said that you must not go near it.',
  'Even so, the light that now and then glowed in the tower window had stayed on their mind.',
  'Preparing for the journey was simple: bread and water, a little money, and an old map handed down from my grandfather.',
  'The map marks a narrow path through the forest and the location of the bridge over the river.',
  "\"Let's get to the bridge before nightfall\" -- with that decided, the hero started down the hill.",
  'Along the way, I pass traveling merchants and people working in the fields.',
  'Everyone was kind and told me a shortcut to the entrance of the forest.',
];

export const meta: DemoSectionMeta = { order: 70 };

export default function ScrollAreaSection() {
  return (
    <section className="demo-section">
      <h2>ScrollArea</h2>
      <ScrollArea label="Synopsis of the journey" style={{ height: 220 }}>
        {LONG_TEXT.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </ScrollArea>
    </section>
  );
}
