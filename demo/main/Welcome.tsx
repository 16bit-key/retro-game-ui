import { Button, Welcome } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 520 };

export default function WelcomeSection() {
  return (
    <section className="demo-section">
      <h2>Chat start screen</h2>
      <Welcome
        icon="☆"
        title="Welcome to the adventure log"
        description="Where would you like to start? Choose from below."
        items={[
          { key: 'talk', icon: '♪', title: 'Talk', description: 'Ask anything you are curious about.' },
          { key: 'search', icon: '?', title: 'Examine', description: 'Search for answers in the book of knowledge.' },
          { key: 'write', icon: '✎', title: 'Write down', description: 'Helps draft memos and letters.' },
          { key: 'locked', icon: '×', title: 'Secret door', description: 'Cannot be opened yet.', disabled: true },
        ]}
        onItemSelect={() => {}}
        actions={<Button>Begin</Button>}
      />
    </section>
  );
}
