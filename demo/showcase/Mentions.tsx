import { useState } from 'react';
import { Mentions } from '../../src/index';
import type { MentionsValue } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell, PARTY_OPTIONS } from './shared';

export const meta: ShowcaseCellMeta = { category: 'select', order: 70 };

export default function MentionsCell() {
  const [mention, setMention] = useState<MentionsValue>({ text: '', mentions: [] });
  return (
    <Cell name="Mentions">
      <div className="sc-stack">
        <Mentions label="Comment (@ calls a party member)" options={PARTY_OPTIONS} value={mention} onValueChange={setMention} rows={3} />
        <span>Called party members: {mention.mentions.map((m) => m.label).join(', ') || 'None'}</span>
      </div>
    </Cell>
  );
}
