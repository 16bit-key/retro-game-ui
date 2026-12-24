import { Markdown, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 310 };

export default function MarkdownSection() {
  return (
    <section className="demo-section">
      <h2>Markdown</h2>
      <Window title="Markdown">
        <Markdown>
          {[
            '# Adventure Log',
            '',
            'This is **Starting Town**. ~~Old map~~ is *no longer usable*.`Shrine` is the destination.',
            '',
            '- Items',
            '  - Medicinal Herb',
            '  - Copper Sword',
            '- See the [map](#map)',
            '',
            '> Head to the inn before nightfall.',
            '',
            '| Name | Level |',
            '| :-- | --: |',
            '| Hero | 12 |',
            '| Mage | 10 |',
            '',
            '```',
            'const hp = 30;',
            '```',
          ].join('\n')}
        </Markdown>
      </Window>
    </section>
  );
}
