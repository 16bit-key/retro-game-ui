import { CodeHighlight, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 540 };

export default function CodeHighlightSection() {
  return (
    <section className="demo-section">
      <h2>Code display (syntax highlighting, line numbers)</h2>
      <Window title="Code block">
        <div className="demo-stack">
          <CodeHighlight
            title="sample.ts"
            language="ts"
            lineNumbers
            copyable
            code={'// Hero name\nconst name = "Hero";\nfunction heal(hp: number) {\n  return hp + 30;\n}'}
          />
          <CodeHighlight
            language="python"
            code={'def level_up(lv):\n    # next level\n    return lv + 1'}
          />
          <CodeHighlight language="json" lineNumbers code={'{\n  "party": ["Hero", "Mage"],\n  "gold": 120,\n  "saved": true\n}'} />
        </div>
      </Window>
    </section>
  );
}
